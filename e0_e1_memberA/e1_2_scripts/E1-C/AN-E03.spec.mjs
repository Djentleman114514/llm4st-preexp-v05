import { test, expect } from "../../../shared/fixture.mjs";

test("库点管理员新增员工并持久化展示", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/staff");

  const phone = "13912345678";
  const realName = "自动化测试员工";
  const postName = "现场";

  // U1 打开新增员工弹窗
  await page.getByRole("button", { name: "新增员工" }).click();
  const dialog = page.getByRole("dialog", { name: "新增员工" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "新增员工" })).toBeVisible();
  await expect(dialog.getByPlaceholder("员工真实姓名")).toBeVisible();
  await expect(dialog.getByPlaceholder("11 位手机号，同时作为登录账号")).toBeVisible();
  await expect(dialog.getByRole("combobox", { name: "* 岗位" })).toBeVisible();
  const depotInput = dialog.getByRole("textbox", { name: "收储点" });
  await expect(depotInput).toBeDisabled();
  await expect(depotInput).toHaveValue("东昌府区运河粮库");
  await expect(dialog.getByRole("textbox", { name: "初始密码" })).toBeVisible();

  // U2 填写表单
  await dialog.getByPlaceholder("员工真实姓名").fill(realName);
  await dialog.getByPlaceholder("11 位手机号，同时作为登录账号").fill(phone);
  await expect(dialog.getByPlaceholder("员工真实姓名")).toHaveValue(realName);
  await expect(dialog.getByPlaceholder("11 位手机号，同时作为登录账号")).toHaveValue(phone);

  const postSelect = dialog.getByRole("combobox", { name: "* 岗位" });
  await postSelect.click();
  await page.getByRole("option", { name: postName, exact: true }).click();
  await expect(dialog.getByText(postName, { exact: true })).toBeVisible();

  // U3 保存
  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("共 4 条")).toBeVisible();

  // U4 刷新后仍持久存在
  await page.reload();
  await expect(page).toHaveURL(/#\/personnel\/staff/);
  await expect(page.getByText("共 4 条")).toBeVisible();

  // U5 按手机号搜索
  await page.getByPlaceholder("搜索姓名、手机号或账号").fill(phone);
  await page.getByRole("button", { name: "查询" }).click();

  const rows = page.locator(".el-table__body-wrapper tbody tr");
  await expect(rows).toHaveCount(1);
  const row = rows.first();
  await expect(row).toContainText(phone);

  // U6 校验姓名、岗位、所属收储点
  await expect(row).toContainText(realName);
  await expect(row).toContainText(postName);
  await expect(row).toContainText("东昌府区运河粮库");
});
