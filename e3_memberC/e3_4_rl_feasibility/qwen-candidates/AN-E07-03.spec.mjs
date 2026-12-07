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

  // 输入合法的企业名和统一社会信用代码
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByRole("textbox", { name: "企业名称 *" }).fill("企业A");
  await page.getByRole("textbox", { name: "统一社会信用代码 *" }).fill("913***********A001");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 查看并记录企业B的当前限额
  const enterpriseBRow = page.locator("table.el-table__body tbody tr").nth(1);
  const enterpriseBName = await enterpriseBRow.locator("td:nth-child(1) .cell").textContent();
  await enterpriseBRow.locator("button", { hasText: "查看及配置" }).click();

  const enterpriseBAnnualLimit = await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).inputValue();
  const enterpriseBDailyLimit = await page.getByRole("spinbutton", { name: "每日预约车次上限" }).inputValue();

  await page.getByRole("button", { name: "关闭" }).click();

  // 对企业A进行配置
  const enterpriseARow = page.locator("table.el-table__body tbody tr").first();
  await enterpriseARow.locator("button", { hasText: "查看及配置" }).click();

  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();

  // 刷新页面
  await page.reload();

  // 核实企业A的限额已持久化
  await enterpriseARow.locator("button", { hasText: "查看及配置" }).click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue("500");
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue("8");
  await page.getByRole("button", { name: "关闭" }).click();

  // 核实企业B的限额保持不变
  await enterpriseBRow.locator("button", { hasText: "查看及配置" }).click();
  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue(enterpriseBAnnualLimit);
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue(enterpriseBDailyLimit);
  await page.getByRole("button", { name: "关闭" }).click();
});
