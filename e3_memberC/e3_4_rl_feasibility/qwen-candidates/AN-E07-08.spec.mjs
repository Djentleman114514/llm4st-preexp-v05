import { test, expect } from "../../../shared/fixture.mjs";

test("以库点管理员进入企业客户页：先点击「新增企业」输入企业名与非法长度（非 18 位）统一社会信用代码点击保存，验证前端警告提示并拦截建档；随后先查看并记录同库点企业 B 的当前年度售粮上限与每日预约车次上限，再对企业 A 点击「查看及配置」，将年度售粮上限改为 500 吨、每日预约车次上限改为 8 车并保存；刷新页面分别核对企业 A 两项限额精确持久化为 500 和 8，且企业 B 两项限额保持初始值不变", async ({
  openSession,
}) => {
  const page = await openSession("depot_admin", "/#/personnel/enterprise-customers");

  // 第一步：新增企业，输入非法长度的社会信用代码
  await page.getByRole("button", { name: "新增企业" }).click();
  await page.getByRole("textbox", { name: "企业名称 *" }).fill("企业A");
  await page.getByRole("textbox", { name: "统一社会信用代码 *" }).fill("12345678901234567");
  await page.getByRole("button", { name: "保存企业" }).click();

  // 验证前端警告提示
  await expect(
    page.getByText("统一社会信用代码必须为18位")
  ).toBeVisible();

  // 关闭弹窗
  await page.getByRole("button", { name: "关闭" }).click();

  // 第二步：查看并记录企业B的限额
  const enterpriseBRow = page.getByRole("row", {
    name: "聊城润田农业发展有限公司 913***********B002 待认证 已配置 查看及配置",
  });
  const enterpriseBAnnualLimit = await enterpriseBRow
    .getByRole("spinbutton", { name: "年度售粮上限（吨）" })
    .inputValue();
  const enterpriseBDailyLimit = await enterpriseBRow
    .getByRole("spinbutton", { name: "每日预约车次上限" })
    .inputValue();

  // 第三步：对A企业进行配置
  await enterpriseBRow.getByRole("button", { name: "查看及配置" }).click();
  await page.getByRole("spinbutton", { name: "年度售粮上限（吨）" }).fill("500");
  await page.getByRole("spinbutton", { name: "每日预约车次上限" }).fill("8");
  await page.getByRole("button", { name: "保存限额" }).click();

  // 刷新页面
  await page.reload();

  // 第四步：验证A企业的限额已持久化
  const enterpriseARow = page.getByRole("row", {
    name: "东昌府宏丰粮贸有限公司 913***********A001 待认证 已配置 查看及配置",
  });
  await expect(
    enterpriseARow.getByRole("spinbutton", { name: "年度售粮上限（吨）" })
  ).toHaveValue("500");
  await expect(
    enterpriseARow.getByRole("spinbutton", { name: "每日预约车次上限" })
  ).toHaveValue("8");

  // 第五步：验证B企业的限额未变
  await expect(
    enterpriseBRow.getByRole("spinbutton", { name: "年度售粮上限（吨）" })
  ).toHaveValue(enterpriseBAnnualLimit);
  await expect(
    enterpriseBRow.getByRole("spinbutton", { name: "每日预约车次上限" })
  ).toHaveValue(enterpriseBDailyLimit);
});
