import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员新增员工并验证持久化", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/staff");

  const STAFF_NAME = "测试新增员工甲";
  const STAFF_PHONE = "13900000099";
  const STAFF_POST = "现场管理员";
  const DEPOT = "东昌府区运河粮库";

  // 1. 页面加载完成，基线
  await expect(page.getByRole("button", { name: "新增员工" })).toBeVisible();
  await expect(page.getByPlaceholder("搜索姓名、手机号或账号")).toBeVisible();
  await expect(page.getByRole("button", { name: "查询" })).toBeVisible();
  await expect(page.getByRole("button", { name: "重置" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "姓名" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "手机号 / 账号" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "岗位" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "所属收储点" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "注册时间" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "操作" })).toBeVisible();
  await expect(page.getByText("共 3 条")).toBeVisible();
  await expect(page.getByText(STAFF_PHONE)).toHaveCount(0);

  // 2. 打开新增员工对话框
  await page.getByRole("button", { name: "新增员工" }).click();
  const dialog = page.getByRole("dialog", { name: "新增员工" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "新增员工" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "取消" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "确定" })).toBeVisible();

  // 3. 填写姓名
  const nameInput = dialog.getByRole("textbox", { name: "* 姓名" });
  await nameInput.fill(STAFF_NAME);
  await expect(nameInput).toHaveValue(STAFF_NAME);

  // 4. 填写手机号
  const phoneInput = dialog.getByRole("textbox", { name: "* 手机号" });
  await phoneInput.fill(STAFF_PHONE);
  await expect(phoneInput).toHaveValue(STAFF_PHONE);
  expect(STAFF_PHONE).toHaveLength(11);

  // 5. 选择岗位
  const postSelect = dialog.getByRole("combobox", { name: "* 岗位" });
  await postSelect.click();
  await page.getByRole("option", { name: STAFF_POST }).click();
  await expect(dialog.getByText(STAFF_POST)).toBeVisible();

  // 6. 收储点只读
  const depotInput = dialog.getByRole("textbox", { name: "收储点" });
  await expect(depotInput).toBeDisabled();
  await expect(depotInput).toHaveValue(DEPOT);

  // 7. 提交
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("共 4 条")).toBeVisible();

  const newRow = page.locator(".el-table__body-wrapper tbody tr").filter({ hasText: STAFF_PHONE });
  await expect(newRow).toHaveCount(1);
  await expect(newRow).toContainText(STAFF_NAME);
  await expect(newRow).toContainText(STAFF_POST);
  await expect(newRow).toContainText(DEPOT);

  // 8. 刷新后持久化
  await page.reload();
  await expect(page.getByText("共 4 条")).toBeVisible();
  const persistedRow = page.locator(".el-table__body-wrapper tbody tr").filter({ hasText: STAFF_PHONE });
  await expect(persistedRow).toHaveCount(1);
  await expect(persistedRow).toContainText(STAFF_NAME);

  // 9. 搜索
  await page.getByPlaceholder("搜索姓名、手机号或账号").fill(STAFF_PHONE);
  await page.getByRole("button", { name: "查询" }).click();
  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(1);
  const searchedRow = rows.first();
  await expect(searchedRow).toContainText(STAFF_NAME);
  await expect(searchedRow).toContainText(STAFF_PHONE);
  await expect(searchedRow).toContainText(STAFF_POST);
  await expect(searchedRow).toContainText(DEPOT);
  await expect(page.getByText("13900000006")).toHaveCount(0);
  await expect(page.getByText("13900000005")).toHaveCount(0);
  await expect(page.getByText("13900000001")).toHaveCount(0);

  // 10. 重置
  await page.getByRole("button", { name: "重置" }).click();
  await expect(page.getByPlaceholder("搜索姓名、手机号或账号")).toHaveValue("");
  await expect(page.getByText("共 4 条")).toBeVisible();
  await expect(page.locator(".el-table__body-wrapper tbody tr")).toHaveCount(4);
  await expect(page.getByText(STAFF_PHONE)).toBeVisible();
  await expect(page.getByText("13900000006")).toBeVisible();
  await expect(page.getByText("13900000005")).toBeVisible();
  await expect(page.getByText("13900000001")).toBeVisible();
});
