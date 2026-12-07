import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员新增企业并配置限额", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/enterprise-customers");

  // 新增企业 - 输入非法长度统一社会信用代码
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByRole("textbox", { name: "企业名称 *" }).fill("企业A");
  await page.getByRole("textbox", { name: "统一社会信用代码 *" }).fill("12345678901234567");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 验证前端警告提示并拦截建档
  await expect(page.getByText("统一社会信用代码必须是18位")).toBeVisible();

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();

  // 再次打开新增企业弹窗
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByRole("textbox", { name: "企业名称 *" }).fill("企业A");
  await page.getByRole("textbox", { name: "统一社会信用代码 *" }).fill("123456789012345678");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 等待保存成功并关闭弹窗
  await page.waitForTimeout(1000);

  // 记录企业B的限额初始值
  const enterpriseBRow = page.locator("table.el-table__body tbody tr").nth(1);
  await enterpriseBRow.getByRole("button", { name: "查看及配置" }).click();
  const enterpriseBAnnualLimit = await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).inputValue();
  const enterpriseBDailyLimit = await page.getByRole("spinbutton", { name: "每日预约车次上限" }).inputValue();
  await page.getByRole("button", { name: "关闭" }).click();

  // 配置企业A的限额
  const enterpriseARow = page.locator("table.el-table__body tbody tr").first();
  await enterpriseARow.getByRole("button", { name: "查看及配置" }).click();
  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();

  // 刷新页面
  await page.reload();

  // 核实企业A的限额已持久化
  await enterpriseARow.getByRole("button", { name: "查看及配置" }).click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue("500");
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue("8");
  await page.getByRole("button", { name: "关闭" }).click();

  // 核实企业B的限额未改变
  await enterpriseBRow.getByRole("button", { name: "查看及配置" }).click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue(enterpriseBAnnualLimit);
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue(enterpriseBDailyLimit);
  await page.getByRole("button", { name: "关闭" }).click();
});
