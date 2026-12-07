import { test, expect } from "../../../shared/fixture.mjs";
import { readFileSync } from "node:fs";

// AN-E01（eval）：停用账号（is_active=False）不能登录，且受保护的深链会退回登录页。
// 金标 U1：提交停用账号的原正确密码 -> 登录被拒并提示失败，页面停留在 /login。
// 金标 U2：未取得有效登录态时直接访问 /#/booking/order -> 路由守卫重定向回 /login。
// 夹具的 openSession 会自动用账号登录，因此这里用 anonymous 会话手工填写停用账号凭据。

function account(role) {
  const path = process.env.LLM4ST_ACCOUNTS_FILE;
  if (!path) throw new Error("Set LLM4ST_ACCOUNTS_FILE to the local synthetic account fixture");
  const entry = JSON.parse(readFileSync(path, "utf8")).ainong?.[role];
  if (!entry?.username || !entry.password) throw new Error(`Missing synthetic account: ainong/${role}`);
  return entry;
}

async function storedAccessTokens(page) {
  return page.evaluate(() => {
    const hits = [];
    for (const store of [window.localStorage, window.sessionStorage]) {
      for (let i = 0; i < store.length; i += 1) {
        const key = store.key(i);
        if (key && key.endsWith("auth:access_token")) {
          const value = store.getItem(key);
          if (value) hits.push(`${key}=${value}`);
        }
      }
    }
    return hits;
  });
}

test("AN-E01 a disabled account cannot log in or reach guarded routes", async ({ openSession }) => {
  const user = account("disabled_user");
  const page = await openSession("anonymous", "/#/login");

  // U1：停用账号 + 原正确密码
  await page.getByPlaceholder("用户名").fill(user.username);
  await page.getByPlaceholder("密码").fill(user.password);
  await page.getByRole("button", { name: "登录", exact: true }).click();

  await expect(page.locator(".el-message--error").first()).toBeVisible();
  await expect(page.getByText("账号已停用，请联系管理员。")).toBeVisible();
  await expect(page).toHaveURL(/#\/login/);
  expect(await storedAccessTokens(page)).toEqual([]);

  // U2：登录态仍然无效时直接访问受保护深链
  await page.goto("/#/booking/order");
  await page.waitForURL(/#\/login/, { timeout: 15000 });
  await expect(page).toHaveURL(/#\/login/);
  expect(await storedAccessTokens(page)).toEqual([]);
});
