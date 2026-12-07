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

  // 新增合法企业
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByRole("textbox", { name: "企业名称 *" }).fill("企业A");
  await page.getByRole("textbox", { name: "统一社会信用代码 *" }).fill("123456789012345678");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 等待保存成功并关闭弹窗
  await expect(page.getByText("保存成功")).toBeVisible();
  await page.getByRole("button", { name: "关闭" }).click();

  // 记录企业B的当前限额
  const enterpriseBRow = page.locator("tbody tr").filter({ hasText: "聊城润田农业发展有限公司" });
  const enterpriseBAnnualLimit = await enterpriseBRow.locator("input[aria-label='年度售粮上限（吨）']").getAttribute("value");
  const enterpriseBDailyLimit = await enterpriseBRow.locator("input[aria-label='每日预约车次上限']").getAttribute("value");

  // 点击企业A的「查看及配置」
  await enterpriseBRow.getByRole("button", { name: "查看及配置" }).click();

  // 修改企业A的限额
  await page.locator("input[aria-label='年度售粮上限（吨）']").fill("500");
  await page.locator("input[aria-label='每日预约车次上限']").fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();

  // 验证保存成功
  await expect(page.getByText("保存成功")).toBeVisible();

  // 刷新页面
  await page.reload();

  // 核实企业A的限额已持久化
  const enterpriseARow = page.locator("tbody tr").filter({ hasText: "东昌府宏丰粮贸有限公司" });
  await expect(enterpriseARow.locator("input[aria-label='年度售粮上限（吨）']")).toHaveAttribute("value", "500");
  await expect(enterpriseARow.locator("input[aria-label='每日预约车次上限']")).toHaveAttribute("value", "8");

  // 核实企业B的限额保持不变
  await expect(enterpriseBRow.locator("input[aria-label='年度售粮上限（吨）']")).toHaveAttribute("value", enterpriseBAnnualLimit);
  await expect(enterpriseBRow.locator("input[aria-label='每日预约车次上限']")).toHaveAttribute("value", enterpriseBDailyLimit);
});
