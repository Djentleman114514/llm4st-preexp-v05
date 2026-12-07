import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员企业客户管理流程", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/enterprise-customers");

  // 第一步：新增企业并验证非法长度统一社会信用代码的警告
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByRole("textbox", { name: "企业名称 *" }).fill("企业A");
  await page.getByRole("textbox", { name: "统一社会信用代码 *" }).fill("12345678901234567");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 验证警告提示
  await expect(page.getByText("统一社会信用代码必须为18位")).toBeVisible();

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();

  // 第二步：查看并记录企业B的当前限额
  const enterpriseBRow = page.getByText("聊城润田农业发展有限公司").locator("xpath=..");
  const enterpriseBConfigButton = enterpriseBRow.getByRole("button", { name: "查看及配置" });
  await enterpriseBConfigButton.click();

  const enterpriseBAnnualLimit = await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).inputValue();
  const enterpriseBDailyLimit = await page.getByRole("spinbutton", { name: "每日预约车次上限" }).inputValue();

  await page.getByRole("button", { name: "关闭" }).click();

  // 第三步：修改企业A的限额
  const enterpriseARow = page.getByText("东昌府宏丰粮贸有限公司").locator("xpath=..");
  const enterpriseAConfigButton = enterpriseARow.getByRole("button", { name: "查看及配置" });
  await enterpriseAConfigButton.click();

  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();

  // 等待保存成功
  await expect(page.getByText("保存成功")).toBeVisible();

  // 刷新页面
  await page.reload();

  // 第四步：核对企业A的限额是否持久化
  await enterpriseAConfigButton.click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue("500");
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue("8");
  await page.getByRole("button", { name: "关闭" }).click();

  // 第五步：核对企业B的限额是否保持不变
  await enterpriseBConfigButton.click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue(enterpriseBAnnualLimit);
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue(enterpriseBDailyLimit);
  await page.getByRole("button", { name: "关闭" }).click();
});
