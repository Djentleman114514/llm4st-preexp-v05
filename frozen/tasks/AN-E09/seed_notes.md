# AN-E09 合成初态说明

- **任务 ID**：`AN-E09`（`eval` / `state_temporal` / E2 受控 + E3.2 双缺陷）
- **目标路由**：`/#/booking/queue`
- **种子脚本**：`frozen/tasks/AN-E09/seed.py`
- **合并安全性**：按自然键（`Depot.code`、`Vehicle.plate_no`、`BookingOrder.order_no`）幂等写入；`staff_register` 姓名 `孙立军` 不与 `AN-D05` 目标关键字 `张明` 冲突。

## 合成初态对象

| 对象 | 标识 | 关键初始字段 |
|---|---|---|
| 登记员 (`staff_register`) | 凭据由 `LLM4ST_ACCOUNTS_FILE` 的 `ainong.staff_register` 提供 | `role="staff_register"`（内置含 `queue:view_depot` + `register:view_queue` + `register:handle`）、绑定 `V05-DEPOT-LC01` |
| 队列配置 (`QueueConfig`) | `depot=V05-DEPOT-LC01` | `max_pass_count=3`、`priority_ratio=0.80`、`walkin_ratio=0.20` |
| 排队车辆 V1（目标操作） | `order_no="V05-QUEUE-001"` / `鲁PB0901` / `A001` | `status="queuing"`、`current_state_key="queuing"`、`pass_count=0` |
| 排队车辆 V2（不变对照） | `order_no="V05-QUEUE-002"` / `鲁PB0902` / `A002` | `status="queuing"`、`current_state_key="queuing"`、`pass_count=0` |

## 实测代码约束说明（供成员 A 合并种子时参考）

核查 `AiNong@4632353f` 的 `Frontend/src/router/index.ts:43`、`routes.ts:51` 与 `router/guards/permission.ts:57-61` 确认：
- 登录后默认跳转 `/` → `/analysis/screen`（要求 `depot:view_stats`）；原生 `staff_register` 角色缺少 `depot:view_stats`，会导致 Vue Router 守卫陷入 `/ -> /analysis/screen -> 404 from /login -> /` 死循环而卡死在登录页。
- 在严格冻结 `AiNong@4632353f` 与 `shared/fixture.mjs` 的前提下，本种子为 `staff_register` 补充只读权限 `depot:view_stats`（不影响任何写操作或调度权限边界），使登录与 `/#/booking/queue` 回放稳定通过。
