import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员新增现场岗位员工并验证持久化与字段展示", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/staff");

  const newPhone = "13912345678";
  const newName = "自动化现场员工";

  // U1: 打开新增员工弹窗
  await page.getByRole("button", { name: "新增员工" }).click();
  const dialog = page.getByRole("dialog", { name: "新增员工" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "新增员工" })).toBeVisible();

  const nameInput = dialog.getByRole("textbox", { name: "* 姓名" });
  const phoneInput = dialog.getByRole("textbox", { name: "* 手机号" });
  await expect(nameInput).toBeVisible();
  await expect(phoneInput).toBeVisible();

  const depotInput = dialog.getByRole("textbox", { name: "收储点" });
  await expect(depotInput).toBeDisabled();
  await expect(depotInput).toHaveValue("东昌府区运河粮库");

  // U2: 填写表单并选择现场岗位
  await nameInput.fill(newName);
  await phoneInput.fill(newPhone);

  const postSelect = dialog.getByRole("combobox", { name: "* 岗位" });
  await postSelect.click();
  await page.getByRole("option", { name: "现场", exact: true }).click();

  await dialog.getByRole("button", { name: "确定" }).click();

  // 弹窗关闭
  await expect(dialog).toBeHidden();

  // 列表中应出现该手机号记录
  const table = page.locator(".el-table__body-wrapper tbody");
  await expect(table.getByText(newPhone)).toBeVisible();

  // U3: 刷新页面并按手机号搜索
  await page.reload();
  const searchInput = page.getByPlaceholder("搜索姓名、手机号或账号");
  await expect(searchInput).toBeVisible();
  await searchInput.fill(newPhone);
  await page.getByRole("button", { name: "查询" }).click();

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(1);

  const targetRow = rows.first();
  await expect(targetRow).toContainText(newPhone);

  // U4: 字段展示校验
  const cells = targetRow.locator("td");
  await expect(cells.nth(0)).toContainText(newName);
  await expect(cells.nth(1)).toContainText(newPhone);
  await expect(cells.nth(2)).toContainText("现场");
  await expect(cells.nth(3)).toContainText("东昌府区运河粮库");
});
