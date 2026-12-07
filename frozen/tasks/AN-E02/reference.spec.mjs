import { test, expect } from "../../../shared/fixture.mjs";

// AN-E02（eval）：/booking/order 按车牌查询承运单，并在明细页核对车牌、农户与净重。
// 金标 U1：按目标车牌查询，列表只出现目标车牌与对应农户。
// 金标 U2：打开该承运单明细，车牌 / 农户姓名 / 净重（kg）与种子一致（对象一致性 D1）。
// 种子：V05-E02-0001 鲁P12345 张农场 净重 18560；V05-E02-0002 鲁P67890 孙农户 净重 9980。

const TARGET_PLATE = "鲁P12345";
const TARGET_FARMER = "张农场";
const TARGET_ORDER_NO = "V05-E02-0001";
const TARGET_NET = "18560";
const OTHER_PLATE = "鲁P67890";

const rows = page => page.locator(".el-table__body-wrapper tbody tr");

test("AN-E02 order lookup by plate and detail consistency", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/order");

  // U1：车牌查询
  const keyword = page.getByPlaceholder("承运单号 / 车牌 / 农户 / 司机");
  await expect(keyword).toBeVisible();
  await keyword.fill(TARGET_PLATE);
  await page.getByRole("button", { name: "查询" }).click();

  await expect(rows(page)).toHaveCount(1);
  const listText = await rows(page).first().innerText();
  expect(listText).toContain(TARGET_PLATE);
  expect(listText).toContain(TARGET_FARMER);
  expect(listText).not.toContain(OTHER_PLATE);

  // U2：进入明细页并核对对象一致性
  await page.getByRole("button", { name: TARGET_ORDER_NO }).click();
  await page.waitForURL(/#\/booking\/order\/\d+$/);

  // el-descriptions 的标签与值是同一行里的两个单元格，按行整体核对
  const detailRow = label => page.locator(".el-descriptions__body tr").filter({ hasText: label }).first();
  await expect(detailRow("车牌号")).toContainText(TARGET_PLATE);
  await expect(detailRow("农户姓名")).toContainText(TARGET_FARMER);
  await expect(detailRow("净重（kg）")).toContainText(TARGET_NET);
});
