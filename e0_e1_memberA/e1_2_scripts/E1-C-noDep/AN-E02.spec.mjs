import { test, expect } from "../../../shared/fixture.mjs";

test("按车牌查询承运单并核对明细页车牌、农户与净重", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/order");

  // U1: 按目标车牌号查询
  const keyword = page.getByPlaceholder("承运单号 / 车牌 / 农户 / 司机");
  await keyword.fill("鲁P12345");
  await page.getByRole("button", { name: "查询" }).click();

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(1);

  const row = rows.first();
  await expect(row).toContainText("鲁P12345");
  await expect(row).toContainText("张农场");
  await expect(row).toContainText("V05-E02-0001");

  // 不混入其他车牌：整表仅出现目标车牌
  const plateCells = page.locator(".el-table__body-wrapper tbody tr td:nth-child(4)");
  await expect(plateCells).toHaveCount(1);
  await expect(plateCells.first()).toHaveText("鲁P12345");

  await expect(page.getByText("共 1 条")).toBeVisible();

  // U2: 进入明细页
  await row.getByRole("button", { name: "V05-E02-0001" }).click();
  await expect(page).toHaveURL(/#\/booking\/order\/1$/);

  await expect(page.getByText("V05-E02-0001")).toBeVisible();

  // 当事人区域：车牌号与农户姓名
  const partyCard = page
    .locator(".el-card")
    .filter({ has: page.locator(".el-card__header", { hasText: "当事人" }) });
  await expect(partyCard).toContainText("鲁P12345");
  await expect(partyCard).toContainText("张农场");

  // U3: 作业记录净重
  const workCard = page
    .locator(".el-card")
    .filter({ has: page.locator(".el-card__header", { hasText: "作业记录" }) });
  await expect(workCard).toContainText("净重（kg）");
  await expect(workCard.locator("strong")).toHaveText("18560.00");
});
