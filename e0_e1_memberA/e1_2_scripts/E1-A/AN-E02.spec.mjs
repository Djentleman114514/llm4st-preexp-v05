import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员按车牌查询承运单并核对列表与明细一致性", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/order");

  // 1. 承运单管理页加载完成
  await expect(page).toHaveTitle("齐爱农后台管理系统");
  const keywordInput = page.getByPlaceholder("承运单号 / 车牌 / 农户 / 司机");
  await expect(keywordInput).toBeVisible();
  await expect(page.getByRole("group", { name: "收储点" })).toContainText("东昌府区运河粮库");
  await expect(page.getByRole("button", { name: "查询" })).toBeVisible();
  await expect(page.getByRole("button", { name: "重置" })).toBeVisible();

  const headers = page.locator(".el-table__header thead th .cell");
  await expect(headers).toHaveText([
    "排队号",
    "承运单号",
    "预约单号",
    "车牌号",
    "农户",
    "司机",
    "粮食品种",
    "来源",
    "状态",
    "当前环节",
    "前方车辆",
    "创建时间",
  ]);

  // 2. 输入目标车牌并查询
  await keywordInput.fill("鲁P12345");
  await page.getByRole("button", { name: "查询" }).click();

  await expect(page.locator(".el-pagination__total")).toHaveText("共 1 条");

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(1);

  // 3. 校验结果行车牌号、农户、承运单号、状态
  const row = rows.first();
  await expect(row.locator("td").nth(3)).toHaveText("鲁P12345");
  await expect(row.locator("td").nth(4)).toHaveText("张农场");
  await expect(row.getByRole("button", { name: "V05-E02-0001" })).toBeVisible();
  await expect(row.locator("td").nth(8)).toHaveText("已完成");

  // 4. 遍历所有行，确认无其他车牌混入
  const plateCells = page.locator(".el-table__body-wrapper tbody tr td:nth-child(4)");
  const plateCount = await plateCells.count();
  expect(plateCount).toBe(1);
  for (let i = 0; i < plateCount; i++) {
    await expect(plateCells.nth(i)).toHaveText("鲁P12345");
  }

  // 5. 点击承运单号进入明细页
  await row.getByRole("button", { name: "V05-E02-0001" }).click();
  await expect(page).toHaveURL(/#\/booking\/order\/1$/);
  await expect(page.getByRole("button", { name: "返回列表" })).toBeVisible();
  await expect(page.locator(".order-detail__no")).toHaveText("V05-E02-0001");
  await expect(page.locator(".order-detail__toolbar .el-tag")).toHaveText("已完成");

  // 6. 当事人区块：车牌号与农户姓名
  const partyCard = page.locator(".order-detail__section", { hasText: "当事人" });
  const partyTable = partyCard.locator(".el-descriptions__table");
  await expect(
    partyTable.locator("tr", { hasText: "农户姓名" }).locator("td").nth(1)
  ).toHaveText("张农场");
  await expect(
    partyTable.locator("tr", { hasText: "车牌号" }).locator("td").nth(3)
  ).toHaveText("鲁P12345");

  // 7. 作业记录区块：净重、毛重、皮重
  const workCard = page.locator(".order-detail__section", { hasText: "作业记录" });
  const workTable = workCard.locator(".el-descriptions__table");
  const grossText = await workTable
    .locator("tr", { hasText: "毛重（kg）" })
    .locator("td")
    .nth(1)
    .innerText();
  const tareText = await workTable
    .locator("tr", { hasText: "皮重（kg）" })
    .locator("td")
    .nth(3)
    .innerText();
  const netCell = workTable.locator("tr", { hasText: "净重（kg）" }).locator("td").nth(3);
  await expect(netCell).toHaveText("18560.00");
  expect(Number(grossText) - Number(tareText)).toBeCloseTo(Number("18560.00"), 2);

  // 8. 返回列表，状态保持
  await page.getByRole("button", { name: "返回列表" }).click();
  await expect(page).toHaveURL(/#\/booking\/order$/);
  await expect(page.getByPlaceholder("承运单号 / 车牌 / 农户 / 司机")).toHaveValue("鲁P12345");
  await expect(page.locator(".el-pagination__total")).toHaveText("共 1 条");
  const backRows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(backRows).toHaveCount(1);
  await expect(backRows.first().locator("td").nth(3)).toHaveText("鲁P12345");
  await expect(backRows.first().locator("td").nth(4)).toHaveText("张农场");
});
