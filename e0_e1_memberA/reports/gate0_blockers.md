# Gate 0 阻塞项与口径偏差（A 组，2026-12-06）

> 全部结论来自实际跑通环境（`AiNong@4632353f` + Playwright 真实回放），不是代码推测。

## 1. `AN-E04` / `AN-E05`：已按「换语义等价任务」处置（2026-12-06 20:30 关闭）

**证据**：`Frontend/src/views/booking/quota/index.vue:263`

```ts
/**
 * 「加号」与「流水」入口的开关，暂时关闭。
 * ...
 * 两处逻辑都保留未删，方案定了改回 true 即可。
 */
const SHOW_ADJUST_AND_LOG = false;
```

- 该常量同时门控「加号」按钮和「流水」抽屉（同文件 139–169 行），所以
  E04 依赖的「点加号 → online_delta=+5 → 打开流水看 +5 与原因」、E05 依赖的
  「-1 缺原因被拦 / -4 因低于已预约被拒 / online_quota 保持 8」两条链路，
  在 UI 上完全没有入口。
- 退路也不成立：`QuotaFormDialog.vue` 编辑态把线上/现场配额渲染成
  `el-descriptions` 只读展示（129–148 行），保存时按各时间段求和覆写总量
  （439 行注释「这里不再提交 online_quota / onsite_quota」），无法用「编辑」
  表达 ±delta 语义。
- 影响面：E04 与 E05 都在 `in_e2_controlled=true`，且 **E04 还在 `E3.2` 双缺陷子集**里（`in_e32_dual_bug_subset=true`），
  会连带影响 B 的 60 份受控样本与 C 的 10 条双缺陷任务分母。

**实际处置（方案 A，已提任务 owner 同意）**：两条任务改成同页面可执行的链路，语义分层仍为
`multi_condition_numeric`，`in_e2_controlled` 与 `in_e32_dual_bug_subset` 标记保持不变：

| 任务 | 新链路 | 新断言要点 |
|---|---|---|
| `AN-E04` | 「设置放号」新建 D3：当日最大 11，两段时间段 5/2 与 3/1 | D3 线上 0/8（求和）、现场 0/3、时间段 2/2 段启用、当日最大 11；相邻 D2 保持 0/5 与 0/1 |
| `AN-E05` | 「编辑」D1 的两段时间段 | 合计 16 > 11 时保存被拒（提示「各时间段合计 16 超过当日最大车辆配额 11」）且弹窗不关闭；改为合计 10 后保存成功，刷新后 D1 线上 0/8、现场 0/2、D2 仍 0/5 |

已同步更新：两条任务的 `task_spec.json`、`gold_intent.json`、`reference.spec.mjs`、`page_context.md`
与 `docs/测试集设计总表_26任务.md` 对应行；`tasks_frozen.json` 的 `semantic_type` 与子集标记未变，无需改动。

**对 B / C 的影响**：E04、E05 的题面、金标单元与偏差注入点都变了。B 的 60 份受控样本里这两条要按新的
`required_actions` 重新造变异；C 的 E3.2 双缺陷要改成瞄准「时间段求和」与「上限拒绝」两个核心意图。

## 2. `AN-E14` 的角色配对与后端范围校验冲突（已按可执行方案跑通，待确认口径）

`Backend/apps/Yard/views.py:1732` `_check_scope_permission`：

- `province_admin` 只能操作 `scope=province`
- `city_admin` 只能操作 `scope=city`
- `depot_admin` 只能操作 `scope=depot`，且必须是自己所属收储点

任务表写的是「创建人 `depot_admin_creator` + 审核人 `city_admin_reviewer` 审批**收储点**公告」，
但市级管理员对 depot 公告会被直接 `PermissionDenied`。实测流程：

1. 创建人角色键为 `depot_admin_creator`（后端 role.code 不在这三个常量里）→ 提交审核 403「您没有操作公告的权限」。
2. 把两个账号的后端角色都落成 `depot_admin`、绑定同一收储点后，**流程完整跑通**（提交 → 创建人看到「待他人审核」→ 另一账号通过 → 双会话刷新均为「已发布」）。

现状：`AN-E14` 参考脚本按「同库点两名库点管理员」实现，账号键名仍沿用
`depot_admin_creator` / `city_admin_reviewer`，脚本注释里写明了这一口径。
**若要求严格「市级审核」语义，应把公告范围改成 `scope=city` 并由两名市级管理员操作**——需要改 `task_spec`。

## 3. 附带发现：登录后落地页依赖权限

`/` 重定向到 `/analysis/screen`，该路由 `meta.perm = "depot:view_stats"`。只给
`announce:*` 权限的账号登录后会在路由守卫里反复回登录页，`fixture.openRole` 的
`waitForURL` 直接超时。种子账号要么带上 `depot:view_stats`，要么用 `openSession('anonymous')` 手工登录。
