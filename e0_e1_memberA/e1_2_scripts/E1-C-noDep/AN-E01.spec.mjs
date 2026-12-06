import { readFileSync } from "node:fs";
import { test, expect } from "../../../shared/fixture.mjs";

const accounts = JSON.parse(readFileSync(process.env.LLM4ST_ACCOUNTS_FILE, "utf8"));

test("停用账号登录被拒绝且受保护页面被路由守卫重定向", async ({ openSession }) => {
  const page = await openSession("anonymous", "/#/login");

  const disabled = accounts["ainong"]["disabled_user"];

  await expect(page).toHaveURL(/#\/login/);

  await page.getByPlaceholder("用户名").fill(disabled.username);
  await page.getByPlaceholder("密码").fill(disabled.password);
  await page.getByRole("button", { name: "登录" }).click();

  // 登录被拒绝：仍停留在 /#/login
  await expect(page).toHaveURL(/#\/login/);
  // 出现失败提示（Element Plus message）
  await expect(page.locator(".el-message")).toBeVisible();

  // 直接导航至受保护页面，被路由守卫重定向回 /#/login
  await page.goto("/#/booking/order");
  await expect(page).toHaveURL(/#\/login/);
  await expect(page.getByRole("heading", { name: "欢迎回来" })).toBeVisible();
});
