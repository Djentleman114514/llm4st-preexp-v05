# LLM4ST Web 测试脚本生成意图对齐：预实验协同仓库（V0.5）

本仓库用于大学生创新训练计划项目 **《面向 Web 端到端测试脚本生成的测试意图对齐方法研究》** 的预实验（E0 / E1 / E2 / E3 + E3.4）三人并行开发、进度同步与产物交接。

完整实验设计与机时排期见：[docs/V0.5_预实验设计与三人分工方案.md](docs/V0.5_预实验设计与三人分工方案.md)。

---

## 从这里开始

三人可以先复现公开 BookStack 正常版基线，并并行准备各自认领的 Gate 0 材料。V0.5 共 26 条任务。齐爱农种子、参考脚本和页面上下文，以及 E1–E3 的正式运行产物，按下方看板继续验收。

```bash
git clone https://github.com/Djentleman114514/llm4st-preexp-v05.git
cd llm4st-preexp-v05
bash shared/bootstrap-bookstack.sh node_modules/.bin/playwright test 'frozen/tasks/BS-'
```

BookStack 启动要求 Docker Compose、本地 Chrome、Node.js 和 npm。先从成员清单查自己的任务，准备完成后再切正式评测。

| 成员 | 入口 | 现在可开始的工作 |
|---|---|---|
| A | `python3 shared/doctor.py --owner memberA` | 补早期 E0 排除记录，建立齐爱农合成种子并准备 E1 输入 |
| B | `python3 shared/doctor.py --owner memberB` | 用已回放的参考脚本准备 E2 受控样本，按评价器契约落盘 |
| C | `python3 shared/doctor.py --owner memberC` | 准备奖励缺陷与复跑记录，留出评分在单独工作区完成 |

公开试跑时可用以下命令导出五条 BookStack 题的代理输入，或验证成员 C 的奖励变体。代理只需打开导出的独立目录。

```bash
python3 shared/export_agent_inputs.py --app bookstack --bundle /tmp/llm4st-bookstack-agent
bash e3_memberC/bug_patches/calibrate-bookstack-comment.sh
```

本地启动细节、白名单导出和算分入口见 [shared/README.md](shared/README.md)。

## 1. 三人分工与独占目录（防冲突设计）

为避免多人及各自 AI 助手同时改动同一路径造成 Git 合并冲突，**每人独占一个目录与一条开发分支**；共享契约与冻结数据在 Gate 0 封版后**只读不改**。

| 成员 | Git 分支 | 独占目录 | 主责实验（对应申报书） | Gate 1 核心交付物 | 交叉抽检 |
|---|---|---|---|---|---|
| **成员 A** | `exp/member-a-e1` | `e0_e1_memberA/` | **E0 + E1**（2.1、3.3.1 意图表征与下游生成） | `e0_e1_memberA/e1_2_scripts/`（全量真实生成脚本与错例池） | 抽检 B 的 E2 标签（20%） |
| **成员 B** | `exp/member-b-e2` | `e2_memberB/` | **E2**（3.3.2 多片段联合语义对齐 + 轻量模型对照） | `e2_memberB/evaluator/`（封版 `E2-D` 评价器，遵循契约输出） | 抽检 C 的 E3 结果（20%） |
| **成员 C** | `exp/member-c-e3` | `e3_memberC/` | **E3.1–E3.4**（3.3.3 反馈修复、双缺陷奖励与 RL 可行性） | `e3_memberC/bug_patches/`（10 条已校准双缺陷补丁与切换脚本） | 抽检 A 的 E1 标注（20%） |

---

## 2. 仓库目录结构

```text
preexp_v05/
├── README.md                          # 本文件：协作规范、分工与快速上手
├── PROGRESS.md                        # 三人实时进度看板（每完成一个小节勾选并 push）
├── docs/
│   └── V0.5_预实验设计与三人分工方案.md # V0.5 当日完赛版完整方案
├── contracts/                         # 4 个统一 JSON Schema 契约（代码只认契约）
│   ├── task_spec.schema.json          # 单条任务定义与共享页面上下文契约
│   ├── gold_intent.schema.json        # 标准意图单元契约（严禁泄露给被测模型！）
│   ├── evaluator_output.schema.json   # B -> C 唯一评价器输出契约
│   └── run_record.schema.json         # 三人统一实验运行与成本日志契约
├── frozen/                            # Gate 0 冻结数据集（封版后严禁修改）
│   ├── e0_excluded_tasks.json         # E0 历史任务排除清单（防止数据泄漏）
│   ├── tasks_frozen.json              # 26 条冻结任务总表（6 dev + 20 eval）
│   └── tasks/<task_id>/               # 每条任务的 spec、gold_intent、参考脚本、page_context
├── shared/                            # 公共 Playwright fixture、环境复位脚本与指标汇总脚本
├── e0_e1_memberA/                     # 成员 A 独占工作区
├── e2_memberB/                        # 成员 B 独占工作区
├── e3_memberC/                        # 成员 C 独占工作区
└── results_merged/                    # Gate 2 汇总总表与申报书图表
```

---

## 3. 统一实验红线（三人及各自 AI 必须严格遵守）

1. **严禁数据泄漏**：
   - `frozen/e0_excluded_tasks.json` 中的历史任务禁止进入 `tasks_frozen.json`（含开发集与评价集）；
   - `gold_intent.json` 与 `reference_script` **仅供最终独立评估使用**，严禁作为 Prompt 输入喂给生成模型、评价模型或修复模型；
   - `Bug_heldout`（留出缺陷）**严禁参与任何奖励或修复反馈计算**。
2. **统一环境与模型口径**：
   - **齐爱农被测版本**：锁死 `AiNong` 仓库 `test` 分支同一 commit（当前基准 `4632353f`）与 `shared/` 下的同一套本地隔离 MySQL 复位脚本，严禁连接线上或共享测试服；
   - **BookStack 被测版本**：沿用既有隔离 Docker 镜像与统一 `reset` 脚本；
   - **主力模型**：统一 `deepseek-flash`（固定系统指令放 Prompt 最前端以吃满自动缓存；`E1.1` 与 `E2-C` 关思考模式，其余按开发集校准固定并在 `run_record.json` 如实记录）；
   - **轻量开源模型对照（E2 与 E3.4）**：成员 B 与成员 C 统一使用同一托管模型版本（`Qwen2.5-Coder-7B-Instruct` 或 `14B`，Gate 0 写死）。
3. **严禁提交敏感信息与大体积二进制**：
   - API Key、`.env`、本地账号密码、MySQL 数据文件、`node_modules/`、Playwright 大体积视频/trace 均已加入 `.gitignore`，**提交前务必确认 `git status` 干净**。

---

## 4. 三步协同与 Git 工作流

### Step 0：克隆并切到自己的分支
```bash
git clone <仓库地址>
cd preexp_v05

# 按自己角色切分支（以成员 A 为例）：
git checkout -b exp/member-a-e1
# 成员 B: git checkout -b exp/member-b-e2
# 成员 C: git checkout -b exp/member-c-e3
```

### Step 1：Gate 0 冻结（合入 `main`，全员拉齐）
1. 打包并确认 `frozen/tasks_frozen.json`（26 条任务：6 `dev` + 20 `eval`）、`frozen/tasks/<task_id>/` 与 `shared/` 复位/回放脚本；
2. 合并进 `main` 并打标签 `git tag v0.5-gate0-frozen && git push origin main --tags`；
3. 三人各自 `git pull origin main` 后**立刻并行跑 Phase 1**。

### Step 2：Phase 1 → Gate 1 交接 → Phase 2
1. 每完成一个子任务，更新 `PROGRESS.md` 中自己名下的勾选状态并推送到自己分支：
   ```bash
   git add <自己目录> PROGRESS.md
   git commit -m "e1(memberA): finish E1.1 and E1.2 clean replay"
   git push origin exp/member-a-e1
   ```
2. **Gate 1 交接时**，三人将各自交付目录合入 `main`（因目录完全隔离，直接 fast-forward / 无冲突合并），然后各自 `git merge origin/main` 拿到队友的：
   - A 交付 → `e0_e1_memberA/e1_2_scripts/`
   - B 交付 → `e2_memberB/evaluator/`
   - C 交付 → `e3_memberC/bug_patches/`
3. 各自跑完 Phase 2 并完成 20% 交叉抽检后，合入 `main` 并在 `results_merged/` 生成最终汇总表与申报书图表。

---

## 5. 交接检查清单

- [ ] **Gate 0**：`frozen/tasks_frozen.json`、`e0_excluded_tasks.json`、26 条参考脚本与 `gold_intent.json`、`shared/` 复位与回放脚本已合入 `main` 并打 tag。
- [ ] **Gate 1**：A 的 `e1_2_scripts/`、B 的封版 `evaluator/`（已通过 `evaluator_output.schema.json` 校验）、C 的 `bug_patches/`（正常过、目标断言挂已复验）全部合入 `main`。
- [ ] **Gate 2**：三方交叉复核完成，所有表格同时报告分子、分母、不可评价数与 API/机时成本，合入 `results_merged/`。
