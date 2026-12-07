import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员按车牌查询承运单并核对明细", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/booking/order");

  // Step 1: 承运单管理页加载
  await expect(page).toHaveURL(/#\/booking\/order$/);
  await expect(page).toHaveTitle("齐爱农后台管理系统");
  await expect(
    page.getByPlaceholder("承运单号 / 车牌 / 农户 / 司机")
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "查询" })).toBeVisible();
  await expect(page.getByRole("button", { name: "重置" })).toBeVisible();
  await expect(page.getByText("东昌府区运河粮库")).toBeVisible();
  await expect(
    page.getByRole("columnheader", { name: "承运单号" })
  ).toBeVisible();
  await expect(
    page.getByRole("columnheader", { name: "车牌号" })
  ).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "农户" })).toBeVisible();

  // Step 2: 输入车牌并查询
  await page
    .getByPlaceholder("承运单号 / 车牌 / 农户 / 司机")
    .fill("鲁P12345");
  await page.getByRole("button", { name: "查询" }).click();
  await expect(page.getByText("共 1 条")).toBeVisible();

  // Step 3 & 4: 结果行车牌与农户，且不混入其他车牌
  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(1);

  const row = rows.first();
  const cells = row.locator("td");
  await expect(cells.nth(3)).toHaveText("鲁P12345");
  await expect(cells.nth(4)).toHaveText("张农场");

  const plateCells = page.locator(
    ".el-table__body-wrapper tbody tr td:nth-child(4)"
  );
  await expect(plateCells).toHaveCount(1);
  await expect(plateCells.first()).toHaveText("鲁P12345");

  // Step 5: 点击承运单号进入明细页
  await row.getByRole("button", { name: "V05-E02-0001" }).click();

  // 等待路由变化，确保跳转到正确的详情页
  await page.waitForURL(/#\/booking\/order\/\d+$/);

  await expect(page).toHaveURL(/#\/booking\/order\/\d+$/);
  await expect(page.getByText("V05-E02-0001")).toBeVisible();
  await expect(page.locator('.el-tag__content', { hasText: '已完成' })).toBeVisible();

  // Step 6: 当事人区块车牌号与农户姓名
  const partyCard = page
    .locator(".el-card")
    .filter({ has: page.locator(".el-card__header", { hasText: "当事人" }) });
  await expect(
    partyCard.locator("td", { hasText: "车牌号" }).locator("xpath=following-sibling::td[1]")
  ).toHaveText("鲁P12345");
  await expect(
    partyCard.locator("td", { hasText: "农户姓名" }).locator("xpath=following-sibling::td[1]")
  ).toHaveText("张农场");

  // Step 7: 作业记录净重
  const workCard = page
    .locator(".el-card")
    .filter({ has: page.locator(".el-card__header", { hasText: "作业记录" }) });
  const netCell = workCard
    .locator("td", { hasText: "净重（kg）" })
    .locator("xpath=following-sibling::td[1]");
  await expect(netCell).toHaveText("18560.00");

  const grossText = await workCard
    .locator("td", { hasText: "毛重（kg）" })
    .locator("xpath=following-sibling::td[1]")
    .innerText();
  const tareText = await workCard
    .locator("td", { hasText: "皮重（kg）" })
    .locator("xpath=following-sibling::td[1]")
    .innerText();
  const netText = await netCell.innerText();
  expect(Number(netText)).toBe(Number(grossText) - Number(tareText));
});
