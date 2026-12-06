# AN-E08 合成初态说明

- **任务 ID**：`AN-E08`（`eval` / `state_temporal` / E2 受控 + E3.2 双缺陷）
- **目标路由**：`/#/config/announcement`
- **种子脚本**：`frozen/tasks/AN-E08/seed.py`
- **合并安全性**：标题为 `V05收储点冬季库容维护通知`（`category="service"`、不含「夏粮」），与 `AN-E06` 的 4 条筛选公告零干扰。

## 合成初态对象

| 对象 | 标识 | 关键初始字段 |
|---|---|---|
| 创建人 (`depot_admin_creator`) | 凭据由 `LLM4ST_ACCOUNTS_FILE` 的 `ainong.depot_admin_creator` 提供 | `role="depot_admin"`（含 `announce:manage` + `announce:review`）、绑定 `V05-DEPOT-LC01` |
| 独立审核员 (`city_admin_reviewer`) | 凭据由 `LLM4ST_ACCOUNTS_FILE` 的 `ainong.city_admin_reviewer` 提供 | 独立用户 ID、`role="depot_admin"`（含 `announce:manage` + `announce:review`）、绑定同一 `V05-DEPOT-LC01` |
| 目标草稿公告 | `title="V05收储点冬季库容维护通知"` | `scope="depot"`、`status="draft"`、`category="service"`、`created_by=depot_admin_creator`、`sort_order=50` |

## 实测代码约束说明（供成员 A 合并种子时参考）

核查 `AiNong@4632353f` 的 `Backend/Backend/apps/Yard/views.py:1732-1754`（`AnnouncementViewSet._check_scope_permission`）确认：
- `scope="depot"` 公告的 `submit` / `approve` / `withdraw` 全部要求操作者 `profile.role.code == "depot_admin"` 且绑定同一 `depot`；若审核员 `role.code` 为 `city_admin`，调用 `approve` 会被后端返回 `403 市级管理员只能操作全市公告`。
- 因此在本地合成账号夹具中保留 `city_admin_reviewer` 作为会话键名（与 `task_spec.json` 一致），但在数据库角色映射中赋予其同库点 `depot_admin` 角色（内置包含 `announce:manage` 与 `announce:review`），与创建人保持不同用户 ID。此设置同时满足成员 A 认领的 `AN-E14`（创建人不能审自己 + 他人审核通过）。
