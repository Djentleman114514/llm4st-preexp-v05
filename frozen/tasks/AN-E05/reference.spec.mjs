import { test, expect } from "../../../shared/fixture.mjs";

// AN-E05（eval）：编辑每日放号时，时间段合计不得超过「当日最大车辆配额」，且拒绝后数据不变。
// 金标 U1：D1（今天+2）线上 0/6、现场 0/2；D2（今天+3）线上 0/5、现场 0/1。
// 金标 U2：把 D1 两段线上配额改成合计 14（> 11）保存 -> 被拒绝并提示，D1 不变。
// 金标 U3：改成合计 8 保存成功 -> 刷新后 D1 为 0/8，D2 仍为 0/5。
// 说明：原设计走「加号」入口，该入口在 AiNong@4632353f 被 SHOW_ADJUST_AND_LOG=false 关闭；
//       改为同页面的「编辑 + 时间段求和」链路，语义分层仍为 multi_condition_numeric。

const DAY = n => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const D1 = DAY(2);
const D2 = DAY(3);

const rows = page => page.locator(".el-table__body-wrapper tbody tr");
const rowOf = (page, day) => rows(page).filter({ hasText: day }).first();

async function setOnlineQuotas(dialog, values) {
  const slotRows = dialog.locator(".el-table__body-wrapper tbody tr");
  await expect(slotRows).toHaveCount(values.length);
  for (let i = 0; i < values.length; i += 1) {
    const input = slotRows.nth(i).getByLabel("线上配额");
    await input.fill(String(values[i]));
    await input.blur();
  }
}

test("AN-E05 editing quota rejects totals above the daily cap and keeps data intact", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // U1：初始值
  await expect(rows(page).first()).toBeVisible();
  await expect(rowOf(page, D1)).toContainText("0 / 6");
  await expect(rowOf(page, D1)).toContainText("0 / 2");
  await expect(rowOf(page, D2)).toContainText("0 / 5");
  await expect(rowOf(page, D2)).toContainText("0 / 1");

  // U2：超上限保存被拒绝
  await rowOf(page, D1).getByRole("button", { name: "编辑" }).click();
  const dialog = page.locator(".el-dialog").filter({ hasText: `编辑 ${D1} 的放号` });
  await expect(dialog).toBeVisible();
  await setOnlineQuotas(dialog, [8, 6]);
  await expect(dialog).toContainText("16 / 11"); // 线上 8+6 + 现场 2
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(page.getByText("各时间段合计 16 超过当日最大车辆配额 11")).toBeVisible();
  await expect(dialog).toBeVisible();

  // U3：改成合法合计后保存
  await setOnlineQuotas(dialog, [5, 3]);
  await expect(dialog).toContainText("10 / 11"); // 线上 5+3 + 现场 2
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden({ timeout: 15000 });

  await page.reload();
  await expect(rowOf(page, D1)).toContainText("0 / 8");
  await expect(rowOf(page, D1)).toContainText("0 / 2");
  await expect(rowOf(page, D2)).toContainText("0 / 5");
  await expect(rowOf(page, D2)).toContainText("0 / 1");
});
