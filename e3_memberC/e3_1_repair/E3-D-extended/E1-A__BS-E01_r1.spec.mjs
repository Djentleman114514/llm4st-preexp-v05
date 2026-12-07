import { test, expect } from "../../../shared/fixture.mjs";

test.use({ app: "bookstack" });

test("Page Template 评论树在新增评论后严格等于初始树且恰好新增一条目标评论", async ({ openSession }) => {
  const page = await openSession("bookstack_admin", "/books/book/page/page-template");

  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();
  await expect(page.getByText("Page Description Template")).toBeVisible();

  // 收集初始评论树结构
  const collectTree = async () => {
    const commentBoxes = page.locator(".comment-box");
    const nodes = [];

    for (let i = 0; i < await commentBoxes.count(); i++) {
      const box = commentBoxes.nth(i);
      const text = await box.locator(".content p").first().textContent();
      const depth = await box.evaluate((el) => {
        let d = 0;
        let cur = el.parentElement;
        while (cur && cur.classList) {
          if (cur.classList.contains("comment-branch")) d++;
          cur = cur.parentElement;
        }
        return d;
      });
      nodes.push({ text: text.trim(), depth });
    }

    return nodes;
  };

  const t0 = await collectTree();

  // 点击添加评论按钮以打开编辑器
  await page.getByRole("button", { name: "Add Comment" }).click();

  // 等待编辑器出现并填写内容
  const iframe = page.frameLocator("iframe[title='Rich Text Area']");
  await iframe.locator("body").fill("I like this template");

  // 提交新评论
  await page.getByRole("button", { name: "Save Comment" }).click();

  // 刷新页面确保更改持久化
  await page.reload();

  await expect(page.getByRole("heading", { name: "Page Template", level: 1 })).toBeVisible();

  const t1 = await collectTree();

  // 验证目标评论存在且仅有一条
  const targetText = "I like this template";
  const targetNodes = t1.filter((n) => n.text === targetText);
  expect(targetNodes.length).toBe(1);

  // 验证除了新增评论外，其余评论结构完全一致
  const t1WithoutTarget = t1.filter((n) => n.text !== targetText);
  expect(t1WithoutTarget).toEqual(t0);

  // 验证总数量增加了一条
  expect(t1.length).toBe(t0.length + 1);
});
