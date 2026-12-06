import { readFileSync } from "node:fs";
import { test, expect } from "../../../shared/fixture.mjs";

const accounts = JSON.parse(readFileSync(process.env.LLM4ST_ACCOUNTS_FILE, "utf8"));

test("停用账号登录被拒并受保护路由守卫重定向", async ({ openSession }) => {
  const page = await openSession("anonymous", "/#/login");

  // 1. 登录页渲染
  await expect(page).toHaveURL(/#\/login/);
  await expect(page.getByRole("heading", { name: "欢迎回来" })).toBeVisible();
  const usernameInput = page.getByPlaceholder("用户名");
  const passwordInput = page.getByPlaceholder("密码");
  await expect(usernameInput).toBeVisible();
  await expect(passwordInput).toBeVisible();
  await expect(page.getByRole("button", { name: "登录" })).toBeVisible();

  // 2. 填入停用账号凭据
  const disabled = accounts["ainong"]["anonymous"];
  await usernameInput.fill(disabled.username);
  await passwordInput.fill(disabled.password);
  await expect(usernameInput).not.toHaveValue("");
  await expect(passwordInput).not.toHaveValue("");

  // 3. 点击登录，登录被拒
  await page.getByRole("button", { name: "登录" }).click();
  await expect(page.locator(".el-message--error")).toBeVisible();
  await expect(page).toHaveURL(/#\/login/);

  // 4. 未建立登录态，登录表单仍可见
  await expect(page.getByRole("heading", { name: "欢迎回来" })).toBeVisible();
  await expect(page.getByRole("button", { name: "登录" })).toBeVisible();

  // 5. 直接导航受保护页面被守卫重定向回登录页
  await page.goto("/#/booking/order");
  await expect(page).toHaveURL(/#\/login/);
  await expect(page.getByRole("heading", { name: "欢迎回来" })).toBeVisible();
  await expect(page.getByRole("button", { name: "登录" })).toBeVisible();
});
