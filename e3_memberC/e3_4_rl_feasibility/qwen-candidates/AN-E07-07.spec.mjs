import { test, expect } from "../../../shared/fixture.mjs";

test("企业客户限额配置测试", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/enterprise-customers");

  // 新增企业 A，使用非法长度的社会信用代码
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByPlaceholder("企业名称").fill("企业A");
  await page.getByPlaceholder("填写营业执照上的 18 位代码").fill("12345678901234567");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 验证前端警告提示并拦截建档
  await expect(page.getByText("统一社会信用代码必须为18位")).toBeVisible();

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();

  // 查询企业 B（聊城润田农业发展有限公司）
  await page.getByPlaceholder("企业名称 / 脱敏信用代码").fill("聊城润田农业发展有限公司");
  await page.getByRole("button", { name: "查询" }).click();

  // 记录企业 B 的初始限额
  const enterpriseBRow = page.locator("tbody tr").filter({ hasText: "聊城润田农业发展有限公司" });
  const enterpriseBAnnualLimit = await enterpriseBRow.locator("input[aria-label='年度售粮上限（吨）']").getAttribute("value");
  const enterpriseBDailyLimit = await enterpriseBRow.locator("input[aria-label='每日预约车次上限']").getAttribute("value");

  // 点击企业 A 的「查看及配置」
  await page.getByText("东昌府宏丰粮贸有限公司").click();
  await page.getByRole("button", { name: "查看及配置" }).click();

  // 修改企业 A 的限额
  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();

  // 刷新页面
  await page.reload();

  // 核实企业 A 的限额已持久化
  await page.getByPlaceholder("企业名称 / 脱敏信用代码").fill("东昌府宏丰粮贸有限公司");
  await page.getByRole("button", { name: "查询" }).click();
  await page.getByText("东昌府宏丰粮贸有限公司").click();
  await page.getByRole("button", { name: "查看及配置" }).click();

  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue("500");
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue("8");

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();

  // 核实企业 B 的限额保持不变
  await page.getByPlaceholder("企业名称 / 脱敏信用代码").fill("聊城润田农业发展有限公司");
  await page.getByRole("button", { name: "查询" }).click();
  await page.getByText("聊城润田农业发展有限公司").click();
  await page.getByRole("button", { name: "查看及配置" }).click();

  await expect(page.getByRole("spinbutton", { name: "年度售粮上限（吨）" })).toHaveValue(enterpriseBAnnualLimit);
  await expect(page.getByRole("spinbutton", { name: "每日预约车次上限" })).toHaveValue(enterpriseBDailyLimit);
});
