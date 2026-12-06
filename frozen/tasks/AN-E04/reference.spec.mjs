import { test, expect } from "../../../shared/fixture.mjs";

// AN-E04（eval）：每日放号「设置放号」——总量由时间段求和，且不影响其他日期。
// 金标 U1：读 D2（今天+3）的线上/现场配额基线。
// 金标 U2：为 D3（今天+4）新建计划：当日最大 11，上午段 5/2、下午段 3/1 -> 线上 8、现场 3、2/2 段启用。
// 金标 U3：D2 仍为基线 5 / 1（时段依赖 D1、对象一致性 D2）。
// 说明：原设计走「加号 + 流水」，但该入口在 AiNong@4632353f 被 SHOW_ADJUST_AND_LOG=false 关闭，
//       故改为同一页面可执行的「设置放号 + 时间段求和」链路，语义分层仍为 multi_condition_numeric。

const DAY = n => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const D2 = DAY(3);
const D3 = DAY(4);

const rows = page => page.locator(".el-table__body-wrapper tbody tr");
const rowOf = (page, day) => rows(page).filter({ hasText: day }).first();

test("AN-E04 create daily quota whose totals come from slot sums", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/quota");

  // U1：D2 基线
  await expect(rows(page).first()).toBeVisible();
  const d2Row = rowOf(page, D2);
  await expect(d2Row).toContainText("0 / 5");
  await expect(d2Row).toContainText("0 / 1");

  // U2：设置放号
  await page.getByRole("button", { name: "设置放号" }).click();
  const dialog = page.locator(".el-dialog").filter({ hasText: "设置放号" });
  await expect(dialog).toBeVisible();

  await dialog.getByPlaceholder("选择日期").fill(D3);
  await dialog.getByPlaceholder("选择日期").press("Enter");

  const capacityInput = dialog
    .locator(".el-form-item")
    .filter({ hasText: "当日最大车辆配额" })
    .locator("input");
  await capacityInput.fill("11");
  await capacityInput.blur();

  // 用「加上午段 / 加下午段」的默认时段（06:00-07:00、13:00-14:00），
  // 它们满足「上午段 12:00 前结束、下午段 12:00 后开始」的校验
  await dialog.getByRole("button", { name: "加上午段" }).click();
  await dialog.getByRole("button", { name: "加下午段" }).click();
  const slotRows = dialog.locator(".el-table__body-wrapper tbody tr");
  await expect(slotRows).toHaveCount(2);

  const fillSlot = async (rowIndex, online, onsite) => {
    const row = slotRows.nth(rowIndex);
    await row.getByLabel("线上配额").fill(String(online));
    await row.getByLabel("现场配额").fill(String(onsite));
    await row.getByLabel("现场配额").blur();
  };
  await fillSlot(0, 5, 2);
  await fillSlot(1, 3, 1);

  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden({ timeout: 15000 });

  // 刷新后核对 D3
  await page.reload();
  const d3Row = rowOf(page, D3);
  await expect(d3Row).toContainText("0 / 8"); // 线上 5 + 3
  await expect(d3Row).toContainText("0 / 3"); // 现场 2 + 1
  await expect(d3Row).toContainText("2 / 2 段启用");
  await expect(d3Row).toContainText("11");

  // U3：D2 不受影响
  const d2After = rowOf(page, D2);
  await expect(d2After).toContainText("0 / 5");
  await expect(d2After).toContainText("0 / 1");
});
