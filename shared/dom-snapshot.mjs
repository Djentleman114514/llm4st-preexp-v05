// Generic, framework-agnostic & business-agnostic DOM + Accessibility Snapshot extractor.
// Contains ZERO task-specific keywords, CSS class hints, or business domain references.

export async function captureObjectiveSnapshot(page, options = {}) {
  const { maxDomChars = 12000, includeDialogs = true, rootSelector = null } = options;

  const url = page.url();
  const title = await page.title();

  const mainLocator = rootSelector === '[role="dialog"]'
    ? page.getByRole('dialog').last()
    : rootSelector
      ? page.locator(rootSelector).last()
      : page.locator('section.layout-content, main, [role="main"], section').first();
  let aria = '';
  try {
    aria = await mainLocator.ariaSnapshot({ timeout: 4000 });
  } catch {
    try {
      aria = await page.locator('body').ariaSnapshot({ timeout: 4000 });
    } catch {
      aria = '(ariaSnapshot unavailable)';
    }
  }

  let dialogAria = [];
  if (includeDialogs && !rootSelector) {
    const dialogs = page.getByRole('dialog');
    const count = await dialogs.count().catch(() => 0);
    for (let i = 0; i < count; i++) {
      const dlg = dialogs.nth(i);
      if (await dlg.isVisible().catch(() => false)) {
        const snap = await dlg.ariaSnapshot({ timeout: 3000 }).catch(() => '');
        if (snap && !aria.includes(snap.trim().slice(0, 80))) dialogAria.push(snap);
      }
    }
  }

  const domTree = await page.evaluate(({ maxChars, rootSel }) => {
    const KEEP_ATTRS = [
      'id', 'class', 'role', 'type', 'name', 'placeholder',
      'aria-label', 'aria-labelledby', 'aria-expanded', 'aria-haspopup',
      'aria-controls', 'readonly', 'disabled', 'data-testid',
    ];
    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'SVG', 'PATH', 'NOSCRIPT', 'LINK', 'META', 'IMG']);
    const INTERACTIVE_TAGS = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A', 'LABEL', 'FORM', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD']);
    const INTERACTIVE_ROLES = new Set(['button', 'combobox', 'listbox', 'option', 'spinbutton', 'textbox', 'checkbox', 'radio', 'switch', 'tab', 'dialog', 'alertdialog', 'grid', 'row', 'cell']);

    function isVisible(el) {
      if (!el || el.nodeType !== 1) return false;
      if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkVisibilityCSS: true })) {
        return false;
      }
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      if (el.getAttribute('aria-hidden') === 'true' && !el.querySelector('input, button, [role]')) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0 && !INTERACTIVE_TAGS.has(el.tagName)) {
        if (!el.querySelector('input, button, select, textarea, table, [role]')) return false;
      }
      return true;
    }

    function directText(el) {
      const parts = [];
      for (const node of el.childNodes) {
        if (node.nodeType === 3) {
          const t = node.textContent.replace(/\s+/g, ' ').trim();
          if (t) parts.push(t);
        }
      }
      return parts.join(' ').slice(0, 80);
    }

    function isRelevant(el) {
      if (!el || el.nodeType !== 1 || SKIP_TAGS.has(el.tagName)) return false;
      if (!isVisible(el)) return false;
      if (INTERACTIVE_TAGS.has(el.tagName)) return true;
      const role = el.getAttribute('role');
      if (role && INTERACTIVE_ROLES.has(role)) return true;
      if (el.getAttribute('data-testid') || el.getAttribute('aria-label')) return true;
      if (directText(el)) return true;
      for (const child of el.children) {
        if (isRelevant(child)) return true;
      }
      return false;
    }

    function formatAttrs(el) {
      const out = [];
      for (const attr of KEEP_ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        let val = el.getAttribute(attr);
        if (attr === 'readonly' || attr === 'disabled') {
          out.push(attr);
          continue;
        }
        if (val === null || val === '') continue;
        if (attr === 'id' && /^el-id-/.test(val)) continue;
        if (attr === 'class') {
          val = val.trim().replace(/\s+/g, ' ');
          if (val.length > 90) val = val.slice(0, 90) + '...';
        }
        out.push(`${attr}="${val.replace(/"/g, '&quot;')}"`);
      }
      return out.length ? ' ' + out.join(' ') : '';
    }

    const lines = [];
    let total = 0;
    let truncated = false;

    function pushLine(line) {
      if (truncated) return;
      if (total + line.length + 1 > maxChars) {
        lines.push('<!-- truncated -->');
        truncated = true;
        return;
      }
      lines.push(line);
      total += line.length + 1;
    }

    function serialize(el, depth) {
      if (truncated || depth > 24) return;
      if (!isRelevant(el)) return;
      const tag = el.tagName.toLowerCase();
      const attrs = formatAttrs(el);
      const text = directText(el);
      const relevantChildren = Array.from(el.children).filter(isRelevant);
      const indent = '  '.repeat(depth);

      if ((tag === 'div' || tag === 'span') && !attrs && !text && relevantChildren.length === 1) {
        serialize(relevantChildren[0], depth);
        return;
      }

      if (relevantChildren.length === 0) {
        if (text) {
          pushLine(`${indent}<${tag}${attrs}>${text}</${tag}>`);
        } else {
          pushLine(`${indent}<${tag}${attrs} />`);
        }
        return;
      }

      pushLine(`${indent}<${tag}${attrs}>${text ? ' ' + text : ''}`);
      for (const child of relevantChildren) {
        serialize(child, depth + 1);
      }
      pushLine(`${indent}</${tag}>`);
    }

    let root;
    if (rootSel) {
      const all = Array.from(document.querySelectorAll(rootSel)).filter(isVisible);
      root = all[all.length - 1] || document.querySelector(rootSel) || document.body;
    } else {
      root = document.querySelector('main, [role="main"], section') || document.body;
    }
    serialize(root, 0);

    if (!rootSel) {
      const overlays = Array.from(
        document.querySelectorAll('body > [role="dialog"], body [role="dialog"], body > [role="listbox"], body [role="listbox"]'),
      ).filter((el) => !root.contains(el) && isVisible(el));
      const seen = new Set();
      for (const overlay of overlays) {
        if (seen.has(overlay)) continue;
        seen.add(overlay);
        pushLine('<!-- visible-overlay -->');
        serialize(overlay, 0);
      }
    }

    return lines.join('\n');
  }, { maxChars: maxDomChars, rootSel: rootSelector });

  return { url, title, aria, dialogAria, domTree };
}

export function formatSnapshotMarkdown(label, snapshot) {
  const parts = [
    `### ${label}`,
    `- URL: \`${snapshot.url}\``,
    `- Title: \`${snapshot.title}\``,
    '',
    '#### Accessibility Snapshot (ARIA)',
    '```yaml',
    snapshot.aria.trim(),
    '```',
  ];
  if (snapshot.dialogAria && snapshot.dialogAria.length > 0) {
    snapshot.dialogAria.forEach((snap, idx) => {
      parts.push('', `#### Visible Dialog ARIA #${idx + 1}`, '```yaml', snap.trim(), '```');
    });
  }
  parts.push(
    '',
    '#### Simplified Interactive DOM',
    '```html',
    snapshot.domTree.trim(),
    '```',
  );
  return parts.join('\n');
}
