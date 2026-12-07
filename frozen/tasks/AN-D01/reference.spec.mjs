import { test, expect } from "../../../shared/fixture.mjs";
import { readFileSync } from "node:fs";

// AN-D01（dev）：/login 上密码必填校验与错误密码拦截。
// 金标 U1：空密码提交 -> 显示“请输入密码”，URL 停留在 /login。
// 金标 U2：错误密码提交 -> 登录失败提示，URL 停留在 /login，且未写入有效登录态。
// 需要一个有效合成账号作为“错误密码”对照，这里取 ainong/depot_admin。

function account(role) {
  const path = process.env.LLM4ST_ACCOUNTS_FILE;
  if (!path) throw new Error("Set LLM4ST_ACCOUNTS_FILE to the local synthetic account fixture");
  const entry = JSON.parse(readFileSync(path, "utf8")).ainong?.[role];
  if (!entry?.username || !entry.password) throw new Error(`Missing synthetic account: ainong/${role}`);
  return entry;
}

// 登录态只允许写在 localStorage/sessionStorage 的 *auth:access_token 上，任何非空值都算已登录。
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

function submitLogin(page) {
  return page.getByRole("button", { name: "登录", exact: true }).click();
}

test("AN-D01 empty and wrong passwords are rejected on /login", async ({ openSession }) => {
  const user = account("depot_admin");
  const page = await openSession("anonymous", "/#/login");

  await expect(page.getByPlaceholder("用户名")).toBeVisible();

  // U1：有效用户名 + 空密码
  await page.getByPlaceholder("用户名").fill(user.username);
  await page.getByPlaceholder("密码").fill("");
  await submitLogin(page);

  await expect(page.getByText("请输入密码", { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/#\/login/);
  expect(await storedAccessTokens(page)).toEqual([]);

  // U2：有效用户名 + 错误密码
  await page.getByPlaceholder("用户名").fill(user.username);
  await page.getByPlaceholder("密码").fill(`${user.password}-wrong`);
  await submitLogin(page);

  await expect(page.locator(".el-message--error").first()).toBeVisible();
  await expect(page.getByText("手机号或密码错误")).toBeVisible();
  await expect(page).toHaveURL(/#\/login/);
  expect(await storedAccessTokens(page)).toEqual([]);
});
