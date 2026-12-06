# AN-E16 合成初态说明

- **任务 ID**：`AN-E16`（`eval` / `state_temporal`）
- **目标路由**：`/#/personnel/permission`
- **种子脚本**：`frozen/tasks/AN-E16/seed.py`
- **合并安全性**：独立测试岗位 `code="staff_e16_test"`（`is_system=False`），无绑定员工账号，不干扰其他任务；管理员账号为 `province_admin`（内置含 `system:config`）。

## 合成初态对象

| 对象 | 自然键 / 标识 | 关键初始字段 |
|---|---|---|
| 省级管理员 (`province_admin`) | 凭据由 `LLM4ST_ACCOUNTS_FILE` 的 `ainong.province_admin` 提供 | `role="province_admin"`（内置含 `system:config`） |
| 独立测试岗位 (`Account.Role`) | `code="staff_e16_test"` / `E16权限测试岗` | `category="staff"`、`is_system=False`、初始仅勾选 2 项权限（`announce:view`、`station:view_public`），保留大量未勾选权限点 |
