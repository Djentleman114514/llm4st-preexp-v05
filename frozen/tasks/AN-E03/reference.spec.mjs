import { test, expect } from "../../../shared/fixture.mjs";

// AN-E03（eval）：/personnel/staff 新增员工 -> 刷新 -> 按手机号检索，核对持久化与字段回显。
// 金标 U1：填新 11 位手机号 + 真实姓名 + 现场岗位，提交成功无报错。
// 金标 U2：刷新页面按新手机号查询，列表中姓名/手机号/岗位/所属收储点与提交一致（时序依赖 D1）。
// 种子：库点管理员 13900000001（user:manage）绑定 东昌府区运河粮库；岗位含 登记员。

const NEW_PHONE = "13900001234";
const NEW_NAME = "测试新员工";
const NEW_ROLE = "登记员";
const DEPOT_NAME = "东昌府区运河粮库";

const rows = page => page.locator(".el-table__body-wrapper tbody tr");

test("AN-E03 create staff then verify persistence after reload", async ({ openSession }) => {
  const page = await openSession("depot_admin", "/#/personnel/staff");

  // U1：新增员工
  await expect(page.getByPlaceholder("搜索姓名、手机号或账号")).toBeVisible();
  await page.getByRole("button", { name: "新增员工" }).click();

  const dialog = page.locator(".el-dialog").filter({ hasText: "新增员工" });
  await expect(dialog).toBeVisible();
  await dialog.getByPlaceholder("员工真实姓名").fill(NEW_NAME);
  await dialog.getByPlaceholder("11 位手机号，同时作为登录账号").fill(NEW_PHONE);

  // 岗位是多选下拉：点开后勾选「登记员」，再点空白处收起
  await dialog.locator(".el-select").first().click();
  const roleOption = page
    .locator(".el-select-dropdown:visible .el-select-dropdown__item")
    .filter({ hasText: NEW_ROLE })
    .first();
  await expect(roleOption).toBeVisible();
  await roleOption.click();
  await dialog.locator(".el-dialog__title").click();

  await dialog.getByRole("button", { name: "确定" }).click();
  await expect(page.locator(".el-message--success").first()).toBeVisible();

  // U2：刷新后按手机号检索
  await page.reload();
  const keyword = page.getByPlaceholder("搜索姓名、手机号或账号");
  await expect(keyword).toBeVisible();
  await keyword.fill(NEW_PHONE);
  await page.getByRole("button", { name: "查询" }).click();

  await expect(rows(page)).toHaveCount(1);
  const rowText = await rows(page).first().innerText();
  expect(rowText).toContain(NEW_NAME);
  expect(rowText).toContain(NEW_PHONE);
  expect(rowText).toContain(NEW_ROLE);
  expect(rowText).toContain(DEPOT_NAME);
});
