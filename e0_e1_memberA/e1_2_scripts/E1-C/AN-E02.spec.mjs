import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员按车牌查询承运单并核对明细页信息", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/order");

  // U1: 承运单管理页基础元素
  const keywordInput = page.getByPlaceholder("承运单号 / 车牌 / 农户 / 司机");
  await expect(keywordInput).toBeVisible();
  await expect(page.getByRole("button", { name: "查询" })).toBeVisible();
  await expect(page.getByRole("button", { name: "重置" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "车牌号" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "农户" })).toBeVisible();

  // U2: 按目标车牌查询
  await keywordInput.fill("鲁P12345");
  await page.getByRole("button", { name: "查询" }).click();

  await expect(page.getByText("共 1 条")).toBeVisible();

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(1);

  // U3: 目标行字段
  const targetRow = rows.first();
  await expect(targetRow.getByRole("button", { name: "V05-E02-0001" })).toBeVisible();
  await expect(targetRow.locator("td").nth(3)).toHaveText("鲁P12345");
  await expect(targetRow.locator("td").nth(4)).toHaveText("张农场");

  // U4: 结果集中不混入其他车牌
  const plateCells = targetRow.locator("td").nth(3);
  await expect(plateCells).toHaveText("鲁P12345");
  const allPlateTexts = await rows.locator("td:nth-child(4)").allInnerTexts();
  for (const text of allPlateTexts) {
    expect(text.trim()).toBe("鲁P12345");
  }

  // U5: 进入明细页
  await targetRow.getByRole("button", { name: "V05-E02-0001" }).click();
  await expect(page).toHaveURL(/#\/booking\/order\/1$/);
  await expect(page.getByText("V05-E02-0001")).toBeVisible();
  await expect(page.getByText("已完成")).toBeVisible();

  // U6: 明细页当事人信息
  const partyCard = page.locator(".order-detail__section", {
    has: page.getByText("当事人", { exact: true }),
  });
  await expect(partyCard.getByText("鲁P12345")).toBeVisible();
  await expect(partyCard.getByText("张农场")).toBeVisible();

  // U7: 明细页作业记录净重
  const workCard = page.locator(".order-detail__section", {
    has: page.getByText("作业记录", { exact: true }),
  });
  const netWeightRow = workCard.locator("tr", { has: page.getByText("净重（kg）") });
  await expect(netWeightRow.locator("strong")).toHaveText("18560.00");
});
