import { readFileSync } from "node:fs";
import { test, expect } from "../../../shared/fixture.mjs";

const accounts = JSON.parse(readFileSync(process.env.LLM4ST_ACCOUNTS_FILE, "utf8"));

test("停用账号登录被拒绝且受保护路由被重定向回登录页", async ({ openSession }) => {
  const page = await openSession("anonymous", "/#/login");

  const disabled = accounts["ainong"]["disabled_user"];

  await page.getByPlaceholder("用户名").fill(disabled.username);
  await page.getByPlaceholder("密码").fill(disabled.password);
  await page.getByRole("button", { name: "登录" }).click();

  // U1: 登录被拒绝，仍停留在 /#/login，登录表单可见，并显示失败提示
  await expect(page).toHaveURL(/#\/login/);
  await expect(page.getByRole("heading", { name: "欢迎回来" })).toBeVisible();
  await expect(page.getByPlaceholder("用户名")).toBeVisible();
  await expect(page.getByPlaceholder("密码")).toBeVisible();
  // 添加对失败提示的断言
  await expect(page.locator(".el-message--error")).toBeVisible();

  // U2: 直接导航受保护页面被路由守卫重定向回 /#/login
  await page.goto("/#/booking/order");
  await expect(page).toHaveURL(/#\/login/);
  await expect(page.getByRole("heading", { name: "欢迎回来" })).toBeVisible();
  await expect(page.getByPlaceholder("用户名")).toBeVisible();
});
