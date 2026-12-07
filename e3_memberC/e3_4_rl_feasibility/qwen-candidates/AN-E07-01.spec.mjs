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
  const enterpriseBAnnualLimit = await enterpriseBRow.locator("xpath=./td[4]").textContent();
  const enterpriseBDailyLimit = await enterpriseBRow.locator("xpath=./td[5]").textContent();
  await expect(enterpriseBAnnualLimit).toContain("已配置");
  await expect(enterpriseBDailyLimit).toContain("已配置");

  // 查看并修改企业A的限额
  await enterpriseBRow.getByRole("button", { name: "查看及配置" }).click();
  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();
  await expect(page.getByText("保存成功")).toBeVisible();

  // 刷新页面验证数据持久化
  await page.reload();
  await enterpriseBRow.getByRole("button", { name: "查看及配置" }).click();
  const annualLimitValue = await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).inputValue();
  const dailyLimitValue = await page.getByRole("spinbutton", { name: "每日预约车次上限" }).inputValue();
  await expect(annualLimitValue).toBe("500");
  await expect(dailyLimitValue).toBe("8");

  // 验证企业B的限额未改变
  await page.getByRole("button", { name: "关闭" }).click();
  const enterpriseARow = page.getByText("东昌府宏丰粮贸有限公司").locator("..");
  await enterpriseARow.getByRole("button", { name: "查看及配置" }).click();
  const annualLimitBValue = await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).inputValue();
  const dailyLimitBValue = await page.getByRole("spinbutton", { name: "每日预约车次上限" }).inputValue();
  await expect(annualLimitBValue).toBe("300");
  await expect(dailyLimitBValue).toBe("5");
});
