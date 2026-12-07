import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Page Template 评论树在新增评论后严格等于初始树且恰好新增一条目标评论", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();
  await expect(page.getByText("Page Description Template")).toBeVisible();

  // 收集初始评论树结构
  const collectTree = async () => {
    const comments = page.locator(".comment-box");
    const nodes = [];
    
    for (let i = 0; i < await comments.count(); i++) {
      const comment = comments.nth(i);
      const content = comment.locator(".content");
      const paragraphs = content.locator("p");
      const count = await paragraphs.count();
      
      // 只处理非回复类型的段落
      let text = "";
      for (let j = 0; j < count; j++) {
        const para = paragraphs.nth(j);
        const paraText = await para.textContent();
        if (!paraText.includes("In reply to")) {
          text = paraText;
          break;
        }
      }
      
      const depth = await comment.evaluate((el) => {
        let d = 0;
        let cur = el.parentElement;
        while (cur && cur.classList) {
          if (cur.classList.contains("comment-branch")) d++;
          cur = cur.parentElement;
        }
        return d;
      });
      
      if (text) {
        nodes.push({ text: text.trim(), depth });
      }
    }
    
    return nodes;
  };

  const t0 = await collectTree();

  // 点击添加评论按钮打开编辑器
  await page.getByRole("button", { name: "Add Comment" }).click();

  // 等待评论编辑器出现
  await expect(page.locator(".comment-box .tox-edit-area")).toBeVisible();

  // 获取富文本编辑器 iframe 并填充内容
  const iframe = page.frameLocator(".comment-box .tox-edit-area iframe");
  await iframe.locator("body").fill("I like this template");

  // 点击保存按钮
  await page.getByRole("button", { name: "Save Comment" }).click();

  // 刷新页面以确保更改生效
  await page.reload();

  // 验证页面标题仍然存在
  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  // 收集更新后的评论树
  const t1 = await collectTree();

  // 验证新增评论
  const targetText = "I like this template";
  const targetNodes = t1.filter((n) => n.text === targetText);
  const t1WithoutTarget = t1.filter((n) => n.text !== targetText);

  expect(targetNodes.length).toBe(1);
  expect(t1WithoutTarget).toEqual(t0);
  expect(t1.length).toBe(t0.length + 1);
});
