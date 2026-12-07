import { test, expect } from "../../../shared/fixture.mjs";

test("企业客户限额配置测试", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/enterprise-customers");

  // 新增企业并验证非法信用代码提示
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByPlaceholder("企业名称").fill("企业A");
  await page.getByPlaceholder("填写营业执照上的 18 位代码").fill("1234567890123456789"); // 非18位
  await page.getByRole("button", { name: "保存企业" }).click();
  await expect(page.getByText("统一社会信用代码必须为18位")).toBeVisible();

  // 输入合法信用代码并保存
  await page.getByPlaceholder("填写营业执照上的 18 位代码").fill("123456789012345678");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 查看并记录企业B的当前限额
  const enterpriseBRow = page.getByText("聊城润田农业发展有限公司").locator("..");
  const enterpriseBAnnualLimit = await enterpriseBRow.getByText("已配置").locator("..").locator("..").getByRole("spinbutton", { name: "年度售粮上限（吨）" }).getAttribute("value");
  const enterpriseBDailyLimit = await enterpriseBRow.getByText("已配置").locator("..").locator("..").getByRole("spinbutton", { name: "每日预约车次上限" }).getAttribute("value");

  // 点击企业A的「查看及配置」
  const enterpriseARow = page.getByText("企业A").locator("..");
  await enterpriseARow.getByRole("button", { name: "查看及配置" }).click();

  // 修改企业A的限额
  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();

  // 刷新页面并验证企业A的限额
  await page.reload();
  await enterpriseARow.getByRole("button", { name: "查看及配置" }).click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue("500");
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue("8");

  // 验证企业B的限额未改变
  await page.goBack();
  const enterpriseBRowAfterRefresh = page.getByText("聊城润田农业发展有限公司").locator("..");
  const annualLimitAfterRefresh = await enterpriseBRowAfterRefresh.getByText("已配置").locator("..").locator("..").getByRole("spinbutton", { name: "年度售粮上限（吨）" }).getAttribute("value");
  const dailyLimitAfterRefresh = await enterpriseBRowAfterRefresh.getByText("已配置").locator("..").locator("..").getByRole("spinbutton", { name: "每日预约车次上限" }).getAttribute("value");

  expect(annualLimitAfterRefresh).toBe(enterpriseBAnnualLimit);
  expect(dailyLimitAfterRefresh).toBe(enterpriseBDailyLimit);
});
