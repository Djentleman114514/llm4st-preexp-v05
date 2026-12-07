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

  // 输入正确的18位统一社会信用代码并保存
  await page.getByRole("textbox", { name: "统一社会信用代码 *" }).fill("123456789012345678");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 等待保存成功后重新加载页面
  await page.waitForLoadState("networkidle");

  // 获取企业B的当前年度售粮上限和每日预约车次上限
  const enterpriseBRow = page.locator("table.el-table__body tbody tr").nth(1);
  const enterpriseBName = await enterpriseBRow.locator("td:nth-child(1) .cell").textContent();
  const enterpriseBYearlyLimit = await enterpriseBRow.locator("td:nth-child(5) .cell").textContent();
  const enterpriseBDailyLimit = await enterpriseBRow.locator("td:nth-child(6) .cell").textContent();

  // 点击企业A的「查看及配置」
  const enterpriseARow = page.locator("table.el-table__body tbody tr").first();
  await enterpriseARow.locator("button", { hasText: "查看及配置" }).click();

  // 修改年度售粮上限为500吨，每日预约车次上限为8车
  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();

  // 刷新页面验证更改持久化
  await page.reload();

  // 再次打开企业A的配置弹窗验证数据
  await enterpriseARow.locator("button", { hasText: "查看及配置" }).click();
  const yearlyLimitInput = page.getByRole("spinbutton", { name: "年度售粮上限（吨）" });
  const dailyLimitInput = page.getByRole("spinbutton", { name: "每日预约车次上限" });

  await expect(yearlyLimitInput).toHaveValue("500");
  await expect(dailyLimitInput).toHaveValue("8");

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();

  // 验证企业B的数据未被影响
  await enterpriseBRow.locator("button", { hasText: "查看及配置" }).click();
  await expect(yearlyLimitInput).toHaveValue("300");
  await expect(dailyLimitInput).toHaveValue("5");
});
