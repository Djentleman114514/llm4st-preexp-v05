# AN-D03 合成初态说明

- **任务 ID**：`AN-D03`（`dev` / `state_temporal`）
- **目标路由**：`/#/config/checkin-rules`
- **种子脚本**：`frozen/tasks/AN-D03/seed.py`
- **合并安全性**：全部使用自然键（`Depot.code = "V05-DEPOT-LC01"`、`User.username` 从 `LLM4ST_ACCOUNTS_FILE` 读取），无硬编码数据库主键。

## 合成初态对象

| 对象 | 自然键 / 标识 | 关键初始字段 |
|---|---|---|
| 收储点 (`Yard.Depot`) | `code="V05-DEPOT-LC01"`（聊城东昌府实验收储点） | `is_purchase_station=True`、`camera_checkin_mode="booked_only"`、`is_delete=False` |
| 库点管理员 (`depot_admin`) | 凭据由本地 `LLM4ST_ACCOUNTS_FILE` 的 `ainong.depot_admin` 提供 | `role="depot_admin"`（内置权限含 `depot:manage`）、绑定上述收储点 |

## 初始与目标行为校验点

1. 页面加载后，`摄像头自动打卡方式` 初始选中 `仅预约车辆经过打卡`（`booked_only`），下方 `aria-live="polite"` 说明文案显示预约自动打卡说明。
2. 切换为 `所有车辆经过都不打卡`（`disabled`）并点击 `保存打卡规则` 后提示 `打卡规则已保存`。
3. `page.reload()` 后选中值持久化为 `所有车辆经过都不打卡`，说明文案展示 `本库暂停摄像头自动打卡，打卡员仍可手动录入车牌办理打卡。`。
