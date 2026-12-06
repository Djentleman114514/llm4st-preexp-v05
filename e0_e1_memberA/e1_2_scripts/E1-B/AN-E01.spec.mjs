import { readFileSync } from "node:fs";
import { test, expect } from "../../../shared/fixture.mjs";

const accounts = JSON.parse(readFileSync(process.env.LLM4ST_ACCOUNTS_FILE, "utf8"));

test("停用账号登录被拒绝且受保护页面被重定向回登录页", async ({ openSession }) => {
  const page = await openSession("anonymous", "/#/login");

  // Step 1: 登录页可见
  await expect(page).toHaveURL(/#\/login/);
  await expect(page.getByRole("heading", { name: "欢迎回来" })).toBeVisible();
  await expect(page.getByPlaceholder("用户名")).toBeVisible();
  await expect(page.getByPlaceholder("密码")).toBeVisible();
  await expect(page.getByRole("button", { name: "登录" })).toBeVisible();

  // Step 2: 填入停用账号与其原正确密码
  const disabled = accounts["ainong"]["disabled_user"];
  await page.getByPlaceholder("用户名").fill(disabled.username);
  await page.getByPlaceholder("密码").fill(disabled.password);
  await expect(page.getByPlaceholder("用户名")).toHaveValue(disabled.username);
  await expect(page.getByPlaceholder("密码")).toHaveValue(disabled.password);
  await expect(page).toHaveURL(/#\/login/);

  // Step 3: 点击登录，出现失败提示，仍停留在登录页
  await page.getByRole("button", { name: "登录" }).click();
  await expect(page.locator(".el-message--error")).toBeVisible();
  await expect(page).toHaveURL(/#\/login/);

  // Step 4: 直接访问受保护页面被重定向回登录页
  await page.goto("http://127.0.0.1:4176/#/booking/order");
  await expect(page).toHaveURL(/#\/login/);
  await expect(page.getByRole("heading", { name: "欢迎回来" })).toBeVisible();
  await expect(page.getByRole("button", { name: "登录" })).toBeVisible();
});
