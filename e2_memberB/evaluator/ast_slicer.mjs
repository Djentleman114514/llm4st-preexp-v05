#!/usr/bin/env node
/**
 * AST-based Fragment Extractor & Multi-Fragment Dependency Slicer for Playwright JS/TS Scripts.
 *
 * Shared identically by E2-C (atomic single-fragment evaluation) and E2-D (multi-fragment joint
 * semantic alignment). Uses the repository-pinned TypeScript compiler API (`typescript` 5.9.3)
 * with zero extra dependencies.
 *
 * CLI usage:
 *   node e2_memberB/evaluator/ast_slicer.mjs <script_path>
 * Outputs JSON to stdout:
 *   {
 *     script_path, total_lines, syntax_valid, parse_errors,
 *     helpers: [...],
 *     fragments: [...],
 *     edges: [...],
 *     candidate_groups: [...],
 *     slicing_stats: {...},
 *     slicing_missed_warning: boolean,
 *     slicing_warning_reasons: [...]
 *   }
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const STATE_READ_METHODS = new Set([
  'innerText',
  'allInnerTexts',
  'textContent',
  'allTextContents',
  'inputValue',
  'getAttribute',
  'count',
  'evaluate',
  'evaluateAll',
  'isVisible',
  'isChecked',
  'isDisabled',
  'isEnabled',
  'url',
  'title',
  'json',
  'text',
  'status',
  'ok',
]);

const ACTION_METHODS = new Set([
  'goto',
  'reload',
  'click',
  'dblclick',
  'fill',
  'type',
  'press',
  'pressSequentially',
  'check',
  'uncheck',
  'selectOption',
  'clear',
  'hover',
  'focus',
  'blur',
  'setInputFiles',
  'openSession',
  'newPage',
  'newContext',
  'close',
  'goBack',
  'goForward',
  'post',
  'put',
  'patch',
  'delete',
]);

const LOCATOR_METHODS = new Set([
  'locator',
  'getByRole',
  'getByText',
  'getByLabel',
  'getByPlaceholder',
  'getByTestId',
  'getByTitle',
  'frameLocator',
  'filter',
  'first',
  'last',
  'nth',
]);

const RELOAD_OR_NAV_METHODS = new Set(['reload', 'goto', 'goBack', 'goForward']);

const IGNORED_IDENTS = new Set([
  'expect',
  'test',
  'describe',
  'async',
  'await',
  'true',
  'false',
  'null',
  'undefined',
  'Number',
  'String',
  'Boolean',
  'Array',
  'Object',
  'Set',
  'Map',
  'Math',
  'Date',
  'URL',
  'RegExp',
  'Error',
  'JSON',
  'Promise',
  'console',
  'process',
  'window',
  'document',
  'sessionStorage',
  'localStorage',
  'openSession',
  'browser',
]);

function getLineSpan(sf, node) {
  const start = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  const end = sf.getLineAndCharacterOfPosition(node.getEnd()).line + 1;
  return { start_line: start, end_line: end };
}

function getNumberedCode(lines, startLine, endLine) {
  const out = [];
  for (let ln = startLine; ln <= endLine; ln++) {
    out.push(`${String(ln).padStart(3, ' ')} | ${lines[ln - 1] ?? ''}`);
  }
  return out.join('\n');
}

function collectCallNames(node, out = new Set()) {
  if (!node) return out;
  if (ts.isCallExpression(node)) {
    const expr = node.expression;
    if (ts.isIdentifier(expr)) {
      out.add(expr.text);
    } else if (ts.isPropertyAccessExpression(expr)) {
      out.add(expr.name.text);
    }
  }
  ts.forEachChild(node, child => collectCallNames(child, out));
  return out;
}

function collectDefsAndUses(node, sf) {
  const defs = new Set();
  const uses = new Set();
  const literals = new Set();

  function addBindingNames(nameNode) {
    if (!nameNode) return;
    if (ts.isIdentifier(nameNode)) {
      defs.add(nameNode.text);
    } else if (ts.isObjectBindingPattern(nameNode) || ts.isArrayBindingPattern(nameNode)) {
      for (const el of nameNode.elements) {
        if (ts.isBindingElement(el)) addBindingNames(el.name);
      }
    }
  }

  function visit(n, parent) {
    if (!n) return;
    if (ts.isVariableDeclaration(n)) {
      addBindingNames(n.name);
      if (n.initializer) visit(n.initializer, n);
      return;
    }
    if (ts.isParameter(n)) {
      addBindingNames(n.name);
      if (n.initializer) visit(n.initializer, n);
      return;
    }
    if (ts.isFunctionDeclaration(n) && n.name) {
      defs.add(n.name.text);
    }
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
      if (ts.isIdentifier(n.left)) defs.add(n.left.text);
      visit(n.right, n);
      return;
    }
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const val = n.text.trim();
      if (val.length >= 1 && val.length <= 120) literals.add(val);
    } else if (ts.isTemplateExpression(n)) {
      const head = n.head.text.trim();
      if (head) literals.add(head);
      for (const span of n.templateSpans) {
        visit(span.expression, n);
        const lit = span.literal.text.trim();
        if (lit) literals.add(lit);
      }
      return;
    } else if (ts.isNumericLiteral(n)) {
      literals.add(n.text);
    } else if (ts.isRegularExpressionLiteral(n)) {
      literals.add(n.text);
    } else if (ts.isIdentifier(n)) {
      const isPropName =
        (parent && ts.isPropertyAccessExpression(parent) && parent.name === n) ||
        (parent && ts.isPropertyAssignment(parent) && parent.name === n) ||
        (parent && ts.isMethodDeclaration(parent) && parent.name === n);
      if (!isPropName && !IGNORED_IDENTS.has(n.text)) {
        uses.add(n.text);
      }
    }
    ts.forEachChild(n, child => visit(child, n));
  }

  visit(node, null);
  for (const d of defs) uses.delete(d);
  return {
    defs: [...defs],
    uses: [...uses],
    literals: [...literals],
  };
}

function collectLocatorTokens(node) {
  const tokens = new Set();
  function visit(n) {
    if (!n) return;
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)) {
      const method = n.expression.name.text;
      if (LOCATOR_METHODS.has(method)) {
        for (const arg of n.arguments) {
          if (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg)) {
            const t = arg.text.trim();
            if (t) tokens.add(t);
          } else if (ts.isIdentifier(arg)) {
            tokens.add(arg.text);
          } else if (ts.isObjectLiteralExpression(arg)) {
            for (const prop of arg.properties) {
              if (ts.isPropertyAssignment(prop)) {
                const init = prop.initializer;
                if (ts.isStringLiteral(init) || ts.isNoSubstitutionTemplateLiteral(init)) {
                  const t = init.text.trim();
                  if (t) tokens.add(t);
                } else if (ts.isIdentifier(init)) {
                  tokens.add(init.text);
                }
              }
            }
          }
        }
      }
    }
    ts.forEachChild(n, visit);
  }
  visit(node);
  return [...tokens];
}

function collectDynamicRiskSignals(sf, sourceText) {
  const reasons = [];
  function visit(n) {
    if (!n) return;
    if (ts.isCallExpression(n)) {
      if (ts.isIdentifier(n.expression) && (n.expression.text === 'eval' || n.expression.text === 'Function')) {
        reasons.push(`dynamic_eval_call:${n.expression.text}`);
      }
      if (ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === 'evaluate') {
        const span = getLineSpan(sf, n);
        if (span.end_line - span.start_line >= 18) {
          reasons.push(`large_opaque_evaluate:L${span.start_line}-L${span.end_line}`);
        }
      }
    }
    if (ts.isNewExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Function') {
      reasons.push('dynamic_new_Function');
    }
    ts.forEachChild(n, visit);
  }
  visit(sf);
  return [...new Set(reasons)];
}

function classifyStatement(stmt, calls, helperNames, pageVarSet) {
  if (calls.has('expect')) return 'assertion';
  // Explicit throw-based guard/assertion
  if (ts.isIfStatement(stmt)) {
    let hasThrow = false;
    let hasExpect = false;
    function scan(n) {
      if (!n) return;
      if (ts.isThrowStatement(n)) hasThrow = true;
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'expect') hasExpect = true;
      ts.forEachChild(n, scan);
    }
    scan(stmt);
    if (hasExpect) return 'assertion';
    if (hasThrow) return 'assertion';
  }
  for (const m of calls) {
    if (ACTION_METHODS.has(m)) return 'action';
  }
  for (const m of calls) {
    if (STATE_READ_METHODS.has(m)) return 'state_read';
  }
  for (const m of calls) {
    if (helperNames.has(m)) return 'state_read';
  }
  if (ts.isVariableStatement(stmt)) {
    return 'state_read';
  }
  return 'action';
}

function detectAssertionKind(text) {
  const kinds = [];
  if (/\btoBe\s*\(/.test(text)) kinds.push('strict_eq');
  if (/\btoEqual\s*\(/.test(text) || /\btoStrictEqual\s*\(/.test(text)) kinds.push('deep_eq');
  if (/\bnot\./.test(text)) kinds.push('negated');
  if (/\btoHaveCount\s*\(/.test(text)) kinds.push('count');
  if (/\btoContainText\s*\(/.test(text) || /\btoContain\s*\(/.test(text)) kinds.push('contains');
  if (/\btoHaveText\s*\(/.test(text) || /\btoHaveValue\s*\(/.test(text)) kinds.push('exact_text_or_value');
  if (/\btoBeVisible\s*\(/.test(text) || /\btoBeHidden\s*\(/.test(text)) kinds.push('visibility');
  if (/\btoBeDisabled\s*\(/.test(text) || /\btoBeEnabled\s*\(/.test(text)) kinds.push('enabled_state');
  if (/\btoBeChecked\s*\(/.test(text) || /\btoHaveClass\s*\(/.test(text)) kinds.push('checked_or_class');
  if (/\btoBeGreaterThan(?:OrEqual)?\s*\(/.test(text) || /\btoBeLessThan(?:OrEqual)?\s*\(/.test(text)) kinds.push('inequality');
  if (/\btoBeTruthy\s*\(/.test(text) || /\btoBeDefined\s*\(/.test(text)) kinds.push('weak_truthy');
  return kinds;
}

export function sliceScript(scriptPath) {
  const absPath = resolve(scriptPath);
  const sourceText = readFileSync(absPath, 'utf8');
  const lines = sourceText.split(/\r?\n/);
  const sf = ts.createSourceFile(absPath, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

  // Extract parse diagnostics via lightweight compiler check
  const parseErrors = [];
  if (sf.parseDiagnostics && sf.parseDiagnostics.length > 0) {
    for (const d of sf.parseDiagnostics) {
      const pos = d.start != null ? sf.getLineAndCharacterOfPosition(d.start) : { line: 0, character: 0 };
      parseErrors.push(`L${pos.line + 1}:${pos.character + 1} ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`);
    }
  }

  // 1. Collect top-level constants and helper functions
  const topConstants = {};
  const helpers = [];
  const helperMap = new Map();
  const testBlocks = [];

  function findTestCallbacks(node) {
    if (ts.isCallExpression(node)) {
      const expr = node.expression;
      const isTestCall =
        (ts.isIdentifier(expr) && expr.text === 'test') ||
        (ts.isPropertyAccessExpression(expr) &&
          ts.isIdentifier(expr.expression) &&
          expr.expression.text === 'test' &&
          ['only', 'skip', 'fixme', 'slow'].includes(expr.name.text));
      if (isTestCall && node.arguments.length >= 2) {
        const titleArg = node.arguments[0];
        const fnArg = node.arguments[node.arguments.length - 1];
        if (ts.isArrowFunction(fnArg) || ts.isFunctionExpression(fnArg)) {
          const title = ts.isStringLiteral(titleArg) || ts.isNoSubstitutionTemplateLiteral(titleArg)
            ? titleArg.text
            : titleArg.getText(sf);
          testBlocks.push({ title, fn: fnArg, span: getLineSpan(sf, node) });
          return;
        }
      }
    }
    ts.forEachChild(node, findTestCallbacks);
  }

  for (const stmt of sf.statements) {
    if (ts.isFunctionDeclaration(stmt) && stmt.name) {
      const name = stmt.name.text;
      const span = getLineSpan(sf, stmt);
      const du = collectDefsAndUses(stmt, sf);
      const calls = [...collectCallNames(stmt)];
      const info = {
        name,
        ...span,
        calls,
        locators: collectLocatorTokens(stmt),
        literals: du.literals,
        code: getNumberedCode(lines, span.start_line, span.end_line),
      };
      helpers.push(info);
      helperMap.set(name, info);
    } else if (ts.isVariableStatement(stmt)) {
      const span = getLineSpan(sf, stmt);
      for (const decl of stmt.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && decl.initializer) {
          if (ts.isArrowFunction(decl.initializer) || ts.isFunctionExpression(decl.initializer)) {
            const name = decl.name.text;
            const du = collectDefsAndUses(decl.initializer, sf);
            const calls = [...collectCallNames(decl.initializer)];
            const info = {
              name,
              ...span,
              calls,
              locators: collectLocatorTokens(decl.initializer),
              literals: du.literals,
              code: getNumberedCode(lines, span.start_line, span.end_line),
            };
            helpers.push(info);
            helperMap.set(name, info);
          } else {
            topConstants[decl.name.text] = {
              name: decl.name.text,
              ...span,
              text: decl.initializer.getText(sf),
              literals: collectDefsAndUses(decl.initializer, sf).literals,
            };
          }
        }
      }
    }
  }

  findTestCallbacks(sf);

  // 2. Extract atomic fragments from test blocks (or top-level statements if no test() wrapper)
  const fragments = [];
  const pageVars = new Set(['page']);
  let fragSeq = 0;

  function extractFromStatements(statements, contextControl = null) {
    for (const stmt of statements) {
      if (ts.isEmptyStatement(stmt)) continue;

      // Expand loop statements while recording loop header context
      if (ts.isForOfStatement(stmt) || ts.isForInStatement(stmt) || ts.isForStatement(stmt)) {
        const span = getLineSpan(sf, stmt);
        const rawText = stmt.getText(sf);
        const calls = collectCallNames(stmt);
        const du = collectDefsAndUses(stmt, sf);
        const expandedLiterals = new Set(du.literals);
        const referencedConstants = [];
        for (const u of du.uses) {
          if (topConstants[u]) {
            referencedConstants.push(u);
            for (const lit of topConstants[u].literals) expandedLiterals.add(lit);
          }
        }
        const helperCalls = [...calls].filter(c => helperMap.has(c));
        const locators = new Set(collectLocatorTokens(stmt));
        for (const hc of helperCalls) {
          const h = helperMap.get(hc);
          for (const l of h.locators) locators.add(l);
        }
        for (const rc of referencedConstants) {
          locators.add(rc);
          for (const lit of topConstants[rc].literals) locators.add(lit);
        }
        const role = calls.has('expect') ? 'assertion' : classifyStatement(stmt, calls, helperMap, pageVars);
        const usedPages = du.uses.filter(u => pageVars.has(u));
        const defPages = du.defs.filter(d => pageVars.has(d));
        fragSeq += 1;
        fragments.push({
          fragment_id: `F${fragSeq}`,
          ...span,
          role,
          is_loop: true,
          is_reload: [...calls].some(c => RELOAD_OR_NAV_METHODS.has(c)),
          calls: [...calls],
          helper_calls: helperCalls,
          defs: du.defs,
          uses: du.uses,
          page_vars: [...new Set([...usedPages, ...defPages])],
          referenced_constants: referencedConstants,
          literals: [...expandedLiterals],
          locators: [...locators],
          assertion_kinds: role === 'assertion' ? detectAssertionKind(rawText) : [],
          control_context: contextControl,
          order_index: fragSeq,
          code: getNumberedCode(lines, span.start_line, span.end_line),
        });
        continue;
      }

      const span = getLineSpan(sf, stmt);
      const rawText = stmt.getText(sf);
      const calls = collectCallNames(stmt);
      const du = collectDefsAndUses(stmt, sf);

      // Track newly bound Playwright page/session variables (e.g., const creatorPage = await openSession(...))
      if (calls.has('openSession') || calls.has('newPage')) {
        for (const d of du.defs) pageVars.add(d);
      }

      // Inherit constant values referenced by this statement
      const expandedLiterals = new Set(du.literals);
      const referencedConstants = [];
      for (const u of du.uses) {
        if (topConstants[u]) {
          referencedConstants.push(u);
          for (const lit of topConstants[u].literals) expandedLiterals.add(lit);
        }
      }

      const helperCalls = [...calls].filter(c => helperMap.has(c));
      const locators = new Set(collectLocatorTokens(stmt));
      for (const hc of helperCalls) {
        const h = helperMap.get(hc);
        for (const l of h.locators) locators.add(l);
      }
      for (const rc of referencedConstants) {
        locators.add(rc);
        for (const lit of topConstants[rc].literals) locators.add(lit);
      }

      const role = classifyStatement(stmt, calls, helperMap, pageVars);
      const usedPages = du.uses.filter(u => pageVars.has(u));
      const defPages = du.defs.filter(d => pageVars.has(d));

      fragSeq += 1;
      fragments.push({
        fragment_id: `F${fragSeq}`,
        ...span,
        role,
        is_loop: false,
        is_reload: [...calls].some(c => RELOAD_OR_NAV_METHODS.has(c)),
        calls: [...calls],
        helper_calls: helperCalls,
        defs: du.defs,
        uses: du.uses,
        page_vars: [...new Set([...usedPages, ...defPages])],
        referenced_constants: referencedConstants,
        literals: [...expandedLiterals],
        locators: [...locators],
        assertion_kinds: role === 'assertion' ? detectAssertionKind(rawText) : [],
        control_context: contextControl,
        order_index: fragSeq,
        code: getNumberedCode(lines, span.start_line, span.end_line),
      });
    }
  }

  let testBodyExecutableLines = 0;
  if (testBlocks.length > 0) {
    for (const tb of testBlocks) {
      if (ts.isBlock(tb.fn.body)) {
        extractFromStatements(tb.fn.body.statements);
        for (let ln = tb.span.start_line + 1; ln < tb.span.end_line; ln++) {
          const t = (lines[ln - 1] ?? '').trim();
          if (t && !t.startsWith('//') && !t.startsWith('/*') && !t.startsWith('*') && t !== '{' && t !== '}' && t !== '});') {
            testBodyExecutableLines += 1;
          }
        }
      }
    }
  } else {
    extractFromStatements(sf.statements.filter(s => !ts.isImportDeclaration(s) && !ts.isFunctionDeclaration(s)));
    testBodyExecutableLines = lines.filter(l => {
      const t = l.trim();
      return t && !t.startsWith('//') && !t.startsWith('import ');
    }).length;
  }

  // 3. Build Program Dependence Graph (PDG) edges across atomic fragments
  const edges = [];
  const lastDefByVar = new Map(); // varName -> fragment_id
  const allDefsByVar = new Map(); // varName -> [fragment_id]

  for (const frag of fragments) {
    // 3a. Def-use data-flow edges
    for (const u of frag.uses) {
      if (pageVars.has(u)) continue; // handled via session/control edges so every line doesn't collapse into one giant clique
      const defIds = allDefsByVar.get(u);
      if (defIds && defIds.length > 0) {
        const srcId = defIds[defIds.length - 1];
        if (srcId !== frag.fragment_id) {
          edges.push({
            from: srcId,
            to: frag.fragment_id,
            type: 'def_use',
            label: u,
          });
        }
      }
    }
    for (const d of frag.defs) {
      lastDefByVar.set(d, frag.fragment_id);
      if (!allDefsByVar.has(d)) allDefsByVar.set(d, []);
      allDefsByVar.get(d).push(frag.fragment_id);
    }
  }

  // 3b. Shared business entity / constant / non-generic locator edges (connects non-contiguous operations on same entity)
  const GENERIC_LOCATORS = new Set([
    '.el-table__body',
    '.el-table__body tbody tr',
    '.el-dialog:visible',
    '.el-message-box:visible',
    '.el-select',
    'button',
    'option',
    '确定',
    '关闭',
    '取消',
  ]);
  const entityToFrags = new Map();
  for (const frag of fragments) {
    const entityKeys = new Set([
      ...frag.referenced_constants,
      ...frag.locators.filter(l => l.length >= 2 && !GENERIC_LOCATORS.has(l)),
    ]);
    for (const key of entityKeys) {
      if (!entityToFrags.has(key)) entityToFrags.set(key, []);
      entityToFrags.get(key).push(frag.fragment_id);
    }
  }
  for (const [entity, fids] of entityToFrags.entries()) {
    if (fids.length >= 2 && fids.length <= 12) {
      for (let i = 0; i < fids.length - 1; i++) {
        edges.push({
          from: fids[i],
          to: fids[i + 1],
          type: 'shared_entity',
          label: entity,
        });
      }
    }
  }

  // 3c. Reload / persistence temporal boundary edges
  for (let i = 0; i < fragments.length; i++) {
    const f = fragments[i];
    if (f.is_reload) {
      // Link nearest prior mutation action on same page & nearest subsequent state_read/assertion
      for (let j = i - 1; j >= 0; j--) {
        const prev = fragments[j];
        if (prev.role === 'action' && !prev.is_reload) {
          edges.push({ from: prev.fragment_id, to: f.fragment_id, type: 'temporal_reload', label: 'before_reload' });
          break;
        }
      }
      for (let j = i + 1; j < Math.min(fragments.length, i + 6); j++) {
        const next = fragments[j];
        if (next.role === 'state_read' || next.role === 'assertion') {
          edges.push({ from: f.fragment_id, to: next.fragment_id, type: 'temporal_reload', label: 'after_reload' });
        }
      }
    }
  }

  // 3d. Cross-session handoff edges (multi-role workflows like creatorPage -> reviewerPage -> creatorPage)
  for (let i = 1; i < fragments.length; i++) {
    const prevPages = fragments[i - 1].page_vars;
    const curPages = fragments[i].page_vars;
    if (prevPages.length > 0 && curPages.length > 0 && prevPages[0] !== curPages[0]) {
      edges.push({
        from: fragments[i - 1].fragment_id,
        to: fragments[i].fragment_id,
        type: 'cross_session',
        label: `${prevPages[0]}->${curPages[0]}`,
      });
    }
  }

  // 4. Form Candidate Multi-Fragment Groups for E2-D
  // Strategy:
  //   - Anchor each semantic phase / verification cluster around:
  //     (a) Every assertion (or contiguous assertion block) + its backward PDG slice (up to 2 hops:
  //         def_use + shared_entity + temporal_reload + immediate preceding action/state_read window), AND
  //     (b) Any standalone action phase not yet attached to an assertion (crucial so E2-D catches
  //         assertion_missing when actions run without any assertion!).
  const fragById = new Map(fragments.map(f => [f.fragment_id, f]));
  const incoming = new Map();
  const outgoing = new Map();
  for (const e of edges) {
    if (!incoming.has(e.to)) incoming.set(e.to, []);
    incoming.get(e.to).push(e);
    if (!outgoing.has(e.from)) outgoing.set(e.from, []);
    outgoing.get(e.from).push(e);
  }

  // Group contiguous assertions into assertion anchors
  const assertionClusters = [];
  let currentCluster = [];
  for (const f of fragments) {
    if (f.role === 'assertion') {
      currentCluster.push(f.fragment_id);
    } else {
      if (currentCluster.length > 0) {
        assertionClusters.push(currentCluster);
        currentCluster = [];
      }
    }
  }
  if (currentCluster.length > 0) assertionClusters.push(currentCluster);

  const candidateGroups = [];
  const coveredFragIds = new Set();
  let groupSeq = 0;

  for (const cluster of assertionClusters) {
    const memberIds = new Set(cluster);
    const groupEdges = [];

    // Backward BFS (2 hops) along def_use, shared_entity, temporal_reload
    let frontier = [...cluster];
    for (let depth = 0; depth < 2; depth++) {
      const nextFrontier = [];
      for (const fid of frontier) {
        for (const e of incoming.get(fid) ?? []) {
          groupEdges.push(e);
          if (!memberIds.has(e.from)) {
            memberIds.add(e.from);
            nextFrontier.push(e.from);
          }
        }
      }
      frontier = nextFrontier;
    }

    // Also attach immediately preceding action/state_read statements (up to 3 before cluster start)
    const firstAnchorIdx = fragments.findIndex(f => f.fragment_id === cluster[0]);
    for (let k = firstAnchorIdx - 1; k >= Math.max(0, firstAnchorIdx - 3); k--) {
      if (fragments[k].role === 'assertion') break;
      memberIds.add(fragments[k].fragment_id);
    }

    const orderedMembers = fragments.filter(f => memberIds.has(f.fragment_id));
    for (const m of orderedMembers) coveredFragIds.add(m.fragment_id);

    const helperNamesUsed = [...new Set(orderedMembers.flatMap(m => m.helper_calls))];
    const helperSpans = helperNamesUsed
      .map(name => helperMap.get(name))
      .filter(Boolean)
      .map(h => ({ name: h.name, start_line: h.start_line, end_line: h.end_line, code: h.code }));

    // Merge contiguous spans of same role for cleaner presentation, preserve non-contiguous spans explicitly
    const spans = orderedMembers.map(m => ({
      fragment_id: m.fragment_id,
      start_line: m.start_line,
      end_line: m.end_line,
      role: m.role,
    }));

    const isNonContiguous = spans.some((s, idx) => idx > 0 && s.start_line > spans[idx - 1].end_line + 2);

    groupSeq += 1;
    candidateGroups.push({
      group_id: `G${groupSeq}`,
      kind: 'verification_group',
      anchor_assertions: cluster,
      is_non_contiguous: isNonContiguous,
      member_fragment_ids: orderedMembers.map(m => m.fragment_id),
      fragment_spans: spans,
      dependency_edges: groupEdges.map(e => `${e.from} --[${e.type}:${e.label}]--> ${e.to}`),
      helpers: helperSpans,
      roles_present: [...new Set(orderedMembers.map(m => m.role))],
      has_reload: orderedMembers.some(m => m.is_reload),
      combined_code: orderedMembers.map(m => `// [${m.fragment_id} | ${m.role} | L${m.start_line}-${m.end_line}]\n${m.code}`).join('\n\n'),
    });
  }

  // Capture any uncovered action / state_read fragments (critical for detecting assertion_missing!)
  const uncovered = fragments.filter(f => !coveredFragIds.has(f.fragment_id));
  if (uncovered.length > 0) {
    // Partition uncovered fragments into contiguous windows
    let bucket = [uncovered[0]];
    const buckets = [];
    for (let i = 1; i < uncovered.length; i++) {
      if (uncovered[i].order_index <= uncovered[i - 1].order_index + 2) {
        bucket.push(uncovered[i]);
      } else {
        buckets.push(bucket);
        bucket = [uncovered[i]];
      }
    }
    buckets.push(bucket);

    for (const b of buckets) {
      groupSeq += 1;
      const helperNamesUsed = [...new Set(b.flatMap(m => m.helper_calls))];
      const helperSpans = helperNamesUsed
        .map(name => helperMap.get(name))
        .filter(Boolean)
        .map(h => ({ name: h.name, start_line: h.start_line, end_line: h.end_line, code: h.code }));
      candidateGroups.push({
        group_id: `G${groupSeq}`,
        kind: 'unasserted_action_group',
        anchor_assertions: [],
        is_non_contiguous: false,
        member_fragment_ids: b.map(m => m.fragment_id),
        fragment_spans: b.map(m => ({
          fragment_id: m.fragment_id,
          start_line: m.start_line,
          end_line: m.end_line,
          role: m.role,
        })),
        dependency_edges: [],
        helpers: helperSpans,
        roles_present: [...new Set(b.map(m => m.role))],
        has_reload: b.some(m => m.is_reload),
        combined_code: b.map(m => `// [${m.fragment_id} | ${m.role} | L${m.start_line}-${m.end_line}]\n${m.code}`).join('\n\n'),
      });
    }
  }

  // 5. Compute Slicing Coverage & Slicing Missed Warning
  const coveredLines = new Set();
  for (const f of fragments) {
    for (let ln = f.start_line; ln <= f.end_line; ln++) coveredLines.add(ln);
  }
  const warningReasons = [];
  if (parseErrors.length > 0) warningReasons.push(`parse_errors:${parseErrors.length}`);
  const dynamicRisks = collectDynamicRiskSignals(sf, sourceText);
  warningReasons.push(...dynamicRisks);
  if (testBodyExecutableLines > 0 && fragments.length === 0) {
    warningReasons.push('zero_fragments_extracted');
  }
  const lineCoverageRatio =
    testBodyExecutableLines > 0 ? Math.min(1, coveredLines.size / testBodyExecutableLines) : 1;
  if (testBodyExecutableLines >= 5 && lineCoverageRatio < 0.5) {
    warningReasons.push(`low_line_coverage:${lineCoverageRatio.toFixed(2)}`);
  }

  // Check if any assertion uses non-page variables whose definitions could not be resolved locally
  const knownGlobals = new Set([
    ...Object.keys(topConstants),
    ...helperMap.keys(),
    ...pageVars,
    ...fragments.flatMap(f => f.defs),
  ]);
  for (const f of fragments) {
    if (f.role === 'assertion') {
      const unresolved = f.uses.filter(u => !knownGlobals.has(u));
      if (unresolved.length > 0) {
        warningReasons.push(`unresolved_assertion_vars:${f.fragment_id}:${unresolved.join(',')}`);
      }
    }
  }

  return {
    script_path: scriptPath,
    total_lines: lines.length,
    syntax_valid: parseErrors.length === 0,
    parse_errors: parseErrors,
    test_titles: testBlocks.map(tb => tb.title),
    top_constants: Object.values(topConstants),
    helpers,
    fragments,
    edges,
    candidate_groups: candidateGroups,
    slicing_stats: {
      fragment_count: fragments.length,
      assertion_count: fragments.filter(f => f.role === 'assertion').length,
      action_count: fragments.filter(f => f.role === 'action').length,
      state_read_count: fragments.filter(f => f.role === 'state_read').length,
      edge_count: edges.length,
      group_count: candidateGroups.length,
      non_contiguous_group_count: candidateGroups.filter(g => g.is_non_contiguous).length,
      unasserted_group_count: candidateGroups.filter(g => g.kind === 'unasserted_action_group').length,
      test_body_executable_lines: testBodyExecutableLines,
      covered_line_count: coveredLines.size,
      line_coverage_ratio: Number(lineCoverageRatio.toFixed(4)),
    },
    slicing_missed_warning: warningReasons.length > 0,
    slicing_warning_reasons: warningReasons,
  };
}

// Run as CLI if executed directly
const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const target = process.argv[2];
  if (!target) {
    console.error('Usage: node e2_memberB/evaluator/ast_slicer.mjs <script_path>');
    process.exit(2);
  }
  const result = sliceScript(target);
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
}
