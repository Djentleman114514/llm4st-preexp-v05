# AN-E07 合成初态说明

- **任务 ID**：`AN-E07`（`eval` / `multi_condition_numeric` / E2 受控 + E3.2 双缺陷）
- **目标路由**：`/#/personnel/enterprise-customers`
- **种子脚本**：`frozen/tasks/AN-E07/seed.py`
- **合并安全性**：使用 `Account.v2.services.digest_identity` 与 `mask_identity` 按 `(depot, credit_code_digest)` 幂等写入；依赖收储点 `is_purchase_station=True`。

## 合成初态对象（2 家同库点企业客户）

| 角色 | 企业名称 | 合成信用代码（18 位） | 初始年度售粮上限（吨） | 初始每日预约车次上限 |
|---|---|---|---:|---:|
| 企业 A（目标更新） | `东昌府宏丰粮贸有限公司` | `91371500MA3U05A001` | `300.00` | `5` |
| 企业 B（不变对照） | `聊城润田农业发展有限公司` | `91371500MA3U05B002` | `420.00` | `6` |
