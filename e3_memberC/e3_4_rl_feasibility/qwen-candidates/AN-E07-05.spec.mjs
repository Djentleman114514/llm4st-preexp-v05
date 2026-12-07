import { test, expect } from "../../../shared/fixture.mjs";

test("企业客户限额配置测试", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/enterprise-customers");

  // 新增企业 A，使用非法长度统一社会信用代码
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByRole("textbox", { name: "企业名称 *" }).fill("企业A");
  await page.getByRole("textbox", { name: "统一社会信用代码 *" }).fill("12345678901234567");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 验证前端警告提示并拦截建档
  await expect(page.getByText("统一社会信用代码必须为18位")).toBeVisible();

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();

  // 再次打开新增企业弹窗，正确输入信息
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByRole("textbox", { name: "企业名称 *" }).fill("企业A");
  await page.getByRole("textbox", { name: "统一社会信用代码 *" }).fill("123456789012345678");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 查看并记录企业B的当前限额
  const enterpriseBRow = page.locator("table.el-table__body tbody tr").nth(1);
  const enterpriseBName = await enterpriseBRow.locator("td").first().textContent();
  await enterpriseBRow.locator("button", { hasText: "查看及配置" }).click();

  const enterpriseBAnnualLimit = await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).inputValue();
  const enterpriseBDailyLimit = await page.getByRole("spinbutton", { name: "每日预约车次上限" }).inputValue();

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();

  // 对企业A进行配置
  const enterpriseARow = page.locator("table.el-table__body tbody tr").first();
  await enterpriseARow.locator("button", { hasText: "查看及配置" }).click();

  // 修改年度售粮上限为500吨，每日预约车次上限为8车
  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();

  // 刷新页面，验证配置持久化
  await page.reload();

  // 重新打开企业A的配置弹窗，确认修改生效
  await enterpriseARow.locator("button", { hasText: "查看及配置" }).click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue("500");
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue("8");

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();

  // 重新打开企业B的配置弹窗，确认其限额未变
  await enterpriseBRow.locator("button", { hasText: "查看及配置" }).click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue(enterpriseBAnnualLimit);
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue(enterpriseBDailyLimit);

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();
});
