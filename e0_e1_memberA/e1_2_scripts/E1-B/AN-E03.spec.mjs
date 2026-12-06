import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员新增员工并持久化展示", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/staff");

  // Step 1: 打开新增员工对话框
  await page.getByRole("button", { name: "新增员工" }).click();
  const dialog = page.getByRole("dialog", { name: "新增员工" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "新增员工" })).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "* 姓名" })).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "* 手机号" })).toBeVisible();
  await expect(dialog.getByRole("combobox", { name: "* 岗位" })).toBeVisible();
  const depotInput = dialog.getByRole("textbox", { name: "收储点" });
  await expect(depotInput).toBeDisabled();
  await expect(depotInput).toHaveValue("东昌府区运河粮库");

  // Step 2: 填写表单
  await dialog.getByRole("textbox", { name: "* 姓名" }).fill("测试新增员工甲");
  await dialog.getByRole("textbox", { name: "* 手机号" }).fill("13900000007");
  await dialog.getByRole("combobox", { name: "* 岗位" }).click();
  await page.getByRole("option", { name: "现场岗位" }).click();

  await expect(dialog.getByRole("textbox", { name: "* 姓名" })).toHaveValue("测试新增员工甲");
  await expect(dialog.getByRole("textbox", { name: "* 手机号" })).toHaveValue("13900000007");
  await expect(dialog.getByRole("combobox", { name: "* 岗位" })).toContainText("现场岗位");

  // Step 3: 保存
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden();

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(page.getByText("共 4 条")).toBeVisible();
  const newRow = rows.filter({ hasText: "13900000007" });
  await expect(newRow).toHaveCount(1);
  await expect(newRow).toContainText("测试新增员工甲");

  // Step 4: 刷新后仍存在
  await page.reload();
  await expect(page.getByText("共 4 条")).toBeVisible();
  await expect(page.locator(".el-table__body-wrapper tbody tr").filter({ hasText: "13900000007" })).toHaveCount(1);

  // Step 5: 按手机号搜索
  await page.getByPlaceholder("搜索姓名、手机号或账号").fill("13900000007");
  await page.getByRole("button", { name: "查询" }).click();

  const resultRows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(resultRows).toHaveCount(1);
  const targetRow = resultRows.first();
  await expect(targetRow).toContainText("13900000007");

  // Step 6: 校验四列内容与干扰记录不出现
  const cells = targetRow.locator("td");
  await expect(cells.nth(0)).toContainText("测试新增员工甲");
  await expect(cells.nth(1)).toContainText("13900000007");
  await expect(cells.nth(2)).toContainText("现场岗位");
  await expect(cells.nth(3)).toContainText("东昌府区运河粮库");

  await expect(page.locator(".el-table__body-wrapper tbody tr").filter({ hasText: "测试公告审核人" })).toHaveCount(0);
  await expect(page.locator(".el-table__body-wrapper tbody tr").filter({ hasText: "测试公告创建人" })).toHaveCount(0);
  await expect(page.locator(".el-table__body-wrapper tbody tr").filter({ hasText: "测试库点管理员" })).toHaveCount(0);
});
