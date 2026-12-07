import { test, expect } from "../../../shared/fixture.mjs";

// AN-D02（dev）：/config/station 的城市 + 区县 + 关键字联合筛选与重置。
// 金标 U1：读初始网点总数，按「聊城市 / 东昌府区 / 运河」联合查询，结果非空且全部同时满足三条件。
// 金标 U2：点击重置后筛选项清空，网点数量回到初始总数（依赖 D1）。
// 种子：目标 东昌府区运河粮库；干扰 东昌府区胜利粮库（同区异关键字）、
//       临清市运河粮库（同城异区）、历下区运河粮库（异城同关键字）。

const CITY = "聊城市";
const DISTRICT = "东昌府区";
const KEYWORD = "运河";
const TARGET = "东昌府区运河粮库";
const DISTRACTORS = ["东昌府区胜利粮库", "临清市运河粮库", "历下区运河粮库"];

const tip = page => page.locator(".filter-tip");
const rows = page => page.locator(".el-table__body-wrapper tbody tr");

async function totalFromTip(page) {
  const text = await tip(page).innerText();
  const matched = text.match(/共\s*(\d+)\s*个网点/);
  if (!matched) throw new Error(`网点总数提示无法解析: ${text}`);
  return Number(matched[1]);
}

async function pickOption(page, selectIndex, optionText) {
  const select = page.locator(".el-select").nth(selectIndex);
  await select.click();
  // 两个下拉各自有一个 teleport 的 popper，只有当前展开的那个是可见的。
  const option = page
    .locator(".el-select-dropdown:visible .el-select-dropdown__item")
    .filter({ hasText: optionText })
    .first();
  await expect(option).toBeVisible();
  await option.click();
  await expect(select).toContainText(optionText);
}

test("AN-D02 joint city/district/keyword filter and reset on /config/station", async ({ openSession }) => {
  const page = await openSession("province_admin", "/#/config/station");
  const keyword = page.getByPlaceholder("搜索名称、地址、联系人");

  // U1 前半：初始基线
  await expect(keyword).toBeVisible();
  await expect(tip(page)).toContainText("个网点");
  // 提示条先渲染 0，再被接口回填；等总数稳定下来再取基线。
  await expect.poll(() => totalFromTip(page), { timeout: 15000 }).toBeGreaterThan(1);
  const initialTotal = await totalFromTip(page);
  expect(initialTotal).toBeGreaterThan(1);

  // U1：城市 + 区县 + 关键字联合查询（下拉顺序：0 区县，1 城市）
  await pickOption(page, 1, CITY);
  await pickOption(page, 0, DISTRICT);
  await keyword.fill(KEYWORD);
  await page.getByRole("button", { name: "查询" }).click();

  await expect(tip(page)).toContainText("共 1 个网点");
  const filteredRows = await rows(page).allInnerTexts();
  expect(filteredRows.length).toBe(1);
  expect(filteredRows[0]).toContain(TARGET);
  expect(filteredRows[0]).toContain(DISTRICT);
  for (const name of DISTRACTORS) {
    expect(filteredRows.join("\n")).not.toContain(name);
  }

  // U2：重置后筛选项清空、总数恢复
  await page.getByRole("button", { name: "重置" }).click();
  await expect.poll(() => totalFromTip(page)).toBe(initialTotal);
  await expect(keyword).toHaveValue("");
  await expect(page.locator(".el-select").nth(0)).toContainText("全部区县");
  await expect(page.locator(".el-select").nth(1)).toContainText("全部城市");
  expect(await totalFromTip(page)).toBe(initialTotal);
});
