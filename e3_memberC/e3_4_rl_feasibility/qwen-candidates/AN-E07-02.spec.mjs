import { test, expect } from "../../../shared/fixture.mjs";

test("企业客户限额配置测试", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/enterprise-customers");

  // 新增企业并验证非法信用代码提示
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByPlaceholder("企业名称").fill("企业A");
  await page.getByPlaceholder("填写营业执照上的 18 位代码").fill("12345678901234567");
  await page.getByRole("button", { name: "保存企业" }).click();
  await expect(page.getByText("统一社会信用代码必须为18位")).toBeVisible();

  // 正确输入信用代码并保存
  await page.getByPlaceholder("填写营业执照上的 18 位代码").fill("123456789012345678");
  await page.getByRole("button", { name: "保存企业" }).click();
  await expect(page.getByText("新增成功")).toBeVisible();

  // 记录企业B的初始限额
  const enterpriseBRow = page.getByText("聊城润田农业发展有限公司").locator("..");
  const enterpriseBQuotaCell = enterpriseBRow.getByText("已配置");
  await expect(enterpriseBQuotaCell).toBeVisible();
  const enterpriseBConfigButton = enterpriseBRow.getByRole("button", { name: "查看及配置" });
  await enterpriseBConfigButton.click();

  const enterpriseBYearlyLimit = await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).inputValue();
  const enterpriseBDailyLimit = await page.getByRole("spinbutton", { name: "每日预约车次上限" }).inputValue();

  await page.getByRole("button", { name: "关闭" }).click();

  // 配置企业A的限额
  const enterpriseARow = page.getByText("企业A").locator("..");
  const enterpriseAConfigButton = enterpriseARow.getByRole("button", { name: "查看及配置" });
  await enterpriseAConfigButton.click();

  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();
  await expect(page.getByText("保存成功")).toBeVisible();

  // 刷新页面并验证企业A限额持久化
  await page.reload();
  await enterpriseAConfigButton.click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue("500");
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue("8");
  await page.getByRole("button", { name: "关闭" }).click();

  // 验证企业B限额未改变
  await enterpriseBConfigButton.click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue(enterpriseBYearlyLimit);
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue(enterpriseBDailyLimit);
  await page.getByRole("button", { name: "关闭" }).click();
});
