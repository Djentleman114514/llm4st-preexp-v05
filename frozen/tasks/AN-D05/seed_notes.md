# AN-D05 合成初态说明

- **任务 ID**：`AN-D05`（`dev` / `multi_condition_numeric`）
- **目标路由**：`/#/personnel/staff`
- **种子脚本**：`frozen/tasks/AN-D05/seed.py`
- **合并安全性**：全部使用自然键（`Depot.code` / `User.username`），不与 `AN-E09` 的 `staff_register` 账号（`孙立军`）关键字冲突。

## 合成初态对象

| 员工姓名 | 手机号 | 岗位 (`Role.code`) | 用途 |
|---|---|---|---|
| `张明远` | `19900050101` | 登记员 (`staff_register`) | 组合查询目标（岗位=`登记员` & 关键字=`张明`） |
| `张明涛` | `19900050102` | 打卡员 (`staff_checkin`) | 跨岗位同名干扰（满足关键字但不满足岗位） |
| `李华伟` | `19900050103` | 登记员 (`staff_register`) | 同岗位异名干扰（满足岗位但不满足关键字） |
| `王强峰` | `19900050104` | 扦样员 (`staff_sample`) | 其他岗位与姓名干扰 |
