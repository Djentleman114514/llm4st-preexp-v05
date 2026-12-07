import { test, expect } from "../../../shared/fixture.mjs";

test("解除预约限制并验证状态变更", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/control");

  // 确认初始状态下存在受限用户 U1 和 U2
  await expect(page.getByText("陆明远")).toBeVisible();
  await expect(page.getByText("蒋文博")).toBeVisible();

  // 点击 U1 的「解除」按钮
  const u1Row = page.getByText("陆明远").locator("xpath=..");
  await u1Row.getByRole("button", { name: "解除" }).click();

  // 填写解除原因并确认
  await page.getByPlaceholder("填写解除原因").fill("测试解除");
  await page.getByRole("button", { name: "确认解除" }).click();

  // 刷新页面后验证 U1 已消失，U2 仍在生效中
  await page.reload();
  await expect(page.getByText("陆明远")).not.toBeVisible();
  await expect(page.getByText("蒋文博")).toBeVisible();

  // 切换筛选为「全部（含已解除/已过期）」
  await page.getByRole("radio", { name: "全部（含已解除/已过期）" }).click();

  // 验证 U1 状态变为「已解除」
  await expect(page.getByText("陆明远").locator("xpath=..").getByText("已解除")).toBeVisible();
});
