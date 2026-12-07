# 预实验 V0.5 实时进度同步看板

> 规则：每人只编辑自己对应的区块并写上更新时间，避免合并冲突。每完成一步勾选 `[x]` 并 `git push`。

---

## Gate 0：共享数据包冻结（三人共同完成）

- [ ] `frozen/e0_excluded_tasks.json` 补齐齐爱农 E0 排除任务（BookStack 10 条已预填）
- [ ] `frozen/tasks_frozen.json` 确定 26 条任务（6 `dev` + 20 `eval`）及 10 条 E3.2 双缺陷任务标记
- [x] `shared/` 放入统一齐爱农复位入口（`AiNong@4632353f`）、BookStack 复位脚本、Playwright `fixture.mjs` 与指标脚本
- [x] 5 条 BookStack 任务的正常版参考脚本各连续两次通过，并采集页面上下文
- [ ] 26 条任务的 `task_spec.json`、`gold_intent.json`、参考脚本与客观 `page_context` 全部验收通过
- [ ] 锁定轻量开源对照模型名称：`Qwen2.5-Coder-____-Instruct`
- [ ] 合入 `main` 并打标签 `v0.5-gate0-frozen`

---

## 成员 A（分支 `exp/member-a-e1` · 主责 E0 + E1）

- **当前状态**：Gate 0 认领的 9 条（含 `BS-E04`）全部 `files present`，其中 8 条齐爱农任务均已连续两次回放通过；`AN-E04`／`AN-E05` 已按 owner 决定改为可执行的「设置放号 / 编辑时间段」链路
- **最近更新**：2026-12-06 22:15（补交互页上下文后，E1.1/E1.2 全量重跑）
- [x] **Gate 0**：补齐 A 认领任务的 `reference.spec.mjs` 与 `page_context.md`（`AN-D01`、`AN-D02`、`AN-E01`、`AN-E02`、`AN-E03`、`AN-E04`、`AN-E05`、`AN-E14`，各自连续两次通过）
- [x] **Gate 0 阻塞**：`AN-E04`／`AN-E05` 原「加号 / 流水」入口在 `AiNong@4632353f` 被 `SHOW_ADJUST_AND_LOG=false` 关闭，已改为「设置放号 + 时间段求和」与「编辑 + 上限拒绝」两条可执行链路，题面/金标/参考脚本同步更新（详见 `e0_e1_memberA/reports/gate0_blockers.md`）
- [ ] **Gate 0 偏差**：`AN-E14` 的「市级审核收储点公告」被后端 `_check_scope_permission` 拒绝；现按同库点两名库点管理员跑通，待确认最终口径
- [x] **Phase 1**：E0 报告复算完成（`e0_e1_memberA/e0_mining/`：inventory / exclusion / stats / e0_summary），口径 `source: report_recompute`；逐 run 阶段传播待 oasis 导出 runs.csv
- [x] **Phase 1**：E1.1 四组表征正式完成——13 条有上下文的任务 × 4 组 = 52 份，`deepseek-flash`、thinking off，tokens in 249,628 / cached 8,704 / out 26,440（`e0_e1_memberA/e1_1_representations/`）
- [x] **Phase 1**：E1.1 语义评分（LLM 辅助初判，补全上下文后）——`metrics/e1_1_scores.*` + `reports/e1_1_summary.md`；依赖召回 C 0.923 vs noDep 0.308，但单元覆盖 A 1.000/B 0.889 vs C 0.296/C-noDep 0.444；抽检表待 C 复核
- [x] **Phase 1**：E1.2 三轮 40 份生成 + 回放——GSR 40/40；回放通过 1/40 → 2/40 → **6/40**（补弹窗/明细页上下文后 3 倍）；组间无差异，瓶颈是 UI 细节还原
- [ ] **Gate 1 交付**：`e1_2_scripts/` 已产出（40 份 + `_replay_results.csv`），错例清单与 e12 报告见 `reports/e1_2_summary.md`；补 B/C 上下文后可扩到 80 份
- [ ] **Gate 1 交付**：推送 `e0_e1_memberA/e1_2_scripts/`（全量可评价真实脚本 + 错例清单）并合入 `main`
- [ ] **Phase 2**：接入 C 的缺陷补丁，补测 E1.2 四组 `严格有效检出率`
- [ ] **交叉核验**：完成 B 的 E2 标签 20% 抽检并记录分歧裁决
- [ ] **收尾**：输出 E0/E1 汇总表到 `e0_e1_memberA/reports/`

---

## 成员 B（分支 `exp/member-b-e2` · 主责 E2 + 合流汇总）

- **当前状态**：速通档全闭环与三方合流汇总已完成（基于 `e2_memberB/handoff_e3_kickoff/kickoff_manifest.json` 约定的 **24 题冲刺范围**；正式 `frozen/tasks_frozen.json` 仍为 26 题，Gate 0 冻结项按约定暂不勾选）
- **最近更新**：2026-12-07 10:58（完成 E2 真实集 40 份双模型评测、合入 `origin/exp/member-c-e3@88acd6d`、全量自动化快检与 `results_merged/` 总汇总）
- [x] **Phase 1（速通 30 份）**：构造并活环境回放验收 30 份 `eval` + 15 份 `dev` 受控变异与等价样本（45/45 Playwright 独立回放通过，0 提示命名，0 越界；扩充至 60 份留作可选加厚项）
- [x] **Phase 1**：开发并封版 `E2-A / E2-B / E2-C / E2-D`（6 个核心评价文件与 `FROZEN_CONFIG.json` SHA-256 逐字节一致，100% 通过 `evaluator_output.schema.json`）
- [x] **Phase 1**：跑完受控集 30 份双模型对照（`deepseek-flash` `E2-D` 全量 30 份 Micro/Macro F1 = **1.000**、等价接受 **6/6**、`±3` 行定位 **18/18**；无冒烟 4 题 20 份子集 Micro/Macro F1 = **1.000**、等价接受 **4/4**、`±3` 行定位 **12/12**；`qwen3-coder-flash` `E2-D` 全量 P=1.000 / R=0.444 / F1=0.615；`metrics_e2.py --strict` 退出码 0）
- [x] **Gate 1 交付**：已推送封版 `e2_memberB/evaluator/`、8 份 `E2-D` E3.1 开工诊断包（`1852aab`）及 80 份 Qwen 候选的 DeepSeek `E2-D` 跨模型评分（`ef98b12`，9/10 题呈现非零组内方差、精准检出 `AN-E09-01`）
- [x] **Phase 2**：接入 A 的 E1.2 40 份真实脚本集，跑完双模型评测（`e2_memberB/eval_real/`，有效产出 279/280 份 JSON 与 279 行 `run_record.jsonl`，0 Schema 错误；唯一截断失败项 `qwen3-coder-flash / E2-D / E1-A__AN-E04` `finish_reason=length` 如实记录；DeepSeek `E2-D` 判偏 2/40，在 6 份回放通过脚本中标出 1 份且已代码核实为 `E1-C__AN-E01` 漏断言，因真实集无全量人工金标不报误报率与 F1）
- [ ] **交叉核验**：已完成合并阶段一轮核心数字与代表案例追溯（`results_merged/V0.5_预实验总汇总报告.md`）；独立第二人 20% 盲态人工裁决留作加厚项
- [x] **收尾**：输出受控集报告（`e2_memberB/reports/e2_controlled_stage2_summary.md`）、真实集报告（`e2_memberB/reports/e2_real_40_summary.md` / `.json`，无金标不报 F1）与三方总汇总（`results_merged/`）

---

## 成员 C（分支 `exp/member-c-e3` · 主责 E3.1–E3.4）

- **当前状态**：E3.4 的 10 条任务已各完成两次正常版参考验收，并完成 80 份 Qwen 候选采样、正常版回放和探索性 E2-D 评分。Gate 0 统一种子和独立留出缺陷尚未交付。
- **最近更新**：2026-12-07
- [ ] **Phase 1**：构造并校准齐爱农 4 条开发缺陷 + 10 条评价双缺陷（`Bug_reward` 与 `Bug_heldout` 严格分离）；`BS-E01` 和 `AN-E06` 奖励侧参考脚本均 2/2 命中目标断言。
- [x] **本地探索验收**：AN-E10 使用 V0.2 派生旧快照连续两次通过；仅用于流程检查，待统一 V0.5 种子复验
- [x] **BookStack 环境校验**：5 条正常版参考脚本各连续两次通过；`BS-E01` 评论奖励变体连续两次命中目标断言
- [ ] **E2 评价器联调**：已对 A 的 24 条齐爱农 E1.2 脚本运行 E2-D，Schema 24/24 有效；交叉表及人工可复核的 AN-E01 漏断言样本见 `e3_memberC/reports/E3-当前可行性与本机验收记录.md`。AN-E10 标签单样本两次误判，仍需校准后再把 E2-D 用作 E3 奖励裁判
- [ ] **Phase 1**：完成 E3.4 方案 A 前半段——开源 `Qwen` 组采样 $G=8$（80 份）+ 240 次双缺陷回放 + 并发吞吐/Flaky 压测
- [x] **E3.4 先导**：`qwen3-coder-flash` 在 BS-E01 上完成两组各 8 次采样，16/16 语法有效，正常版 0/16，同环境参考脚本 2/2。详见 `e3_memberC/reports/E3.4-Qwen-BS-E01-先导记录.md`。
- [x] **E3.4 可运行任务探索**：`AN-E04`、`AN-E05`、`BS-E01` 使用 E1-A 表征各采样 8 份，`AN-E06`–`AN-E09` 使用原始需求直供各采样 8 份，共 56 份；56/56 语法有效，8/56 单次正常版回放通过（均来自 AN-E06）。E1-A 日期过期、AN-E08 上下文与种子标题串用等干扰已记录。详见 `e3_memberC/reports/E3.4-Qwen-G8-可运行任务探索记录.md`。
- [x] **E3.4 十任务正常版**：补齐 `AN-E11`–`AN-E13` 初态与参考材料，10 条参考脚本共 20/20 通过；80/80 候选语法有效，单次正常版通过 8/80。`AN-E06` 的 6 份正常版通过候选均命中奖励侧目标断言。E2-D 已用 Qwen 评分 80/80。详见 `e3_memberC/reports/E3.4-Qwen-十任务正常版实验.md`。
- [ ] **Gate 1 交付**：推送 `e3_memberC/bug_patches/`（含一键切换脚本）并合入 `main`
- [ ] **Phase 2**：用 4 条开发缺陷校准并冻结 `R-D` 联合奖励权重
- [ ] **Phase 2**：完成 E3.1 四组修复（`E3-A / E3-B+ / E3-C / E3-D`）及复验
- [ ] **Phase 2**：完成 E3.2 奖励排序与 `Bug_heldout` 留出缺陷检出验证
- [ ] **Phase 2**：完成 E3.3 离线过程奖励与信用分配（轮次级 + AST 片段级）
- [ ] **Phase 2**：完成 E3.4 方案 A 后半段（`E2-D` 打分 + Best-of-N 标量重排 + Reward Hacking 审查 + RL 吞吐预算表）
- [ ] *（可选）* 完成 E3.4 方案 B（AutoDL 单卡 LoRA RFT / DPO 冒烟微调）
- [ ] **交叉核验**：完成 A 的 E1.1/E1.2 标注 20% 抽检并记录分歧裁决
- [ ] **收尾**：输出 E3.1–E3.4 全部报表到 `e3_memberC/reports/`

---

## Gate 2：最终汇总与回写申报书

- [x] 合并三方报告至 `results_merged/`（`V0.5_预实验总汇总报告.md`、`summary_tables.json`、`申报书回写对照稿.md`），核对所有分子/分母、不可评价项与总 API 费用（终轮有效 ¥3.917047 / 全量已落盘累计 ¥5.451331）
- [x] 核查结论边界（严格区分预实验 24 题冲刺已验证结论与立项后实施范围，明确标注尚未验证 GRPO 实际训练效果、暂不勾选 Gate 0 正式 26 题冻结）
- [x] 回写申报书 1.1 / 2.1 / 3.3 / 3.5.2 / 3.5.3（另存 `/Users/mochahemocha/Documents/大创/大创申报书_12.07_V0.5预实验回写版.docx`，未覆盖原版）
