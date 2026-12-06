# LLM4ST Web 测试脚本生成意图对齐预实验（V0.5）

本仓库用于大创项目《面向 Web 端到端测试脚本生成的测试意图对齐方法研究》。V0.5 包含 6 条开发任务和 20 条评价任务。BookStack 的 5 条任务已有参考脚本、页面上下文和正常版回放结果。齐爱农的 21 条任务及 E1–E3 正式运行程序由三人并行准备。实验分组和指标定义见 [V0.5 实验方案](docs/V0.5_预实验设计与三人分工方案.md)，验收进度见 [PROGRESS.md](PROGRESS.md)。

## 现在开始

三人各自克隆仓库、切到自己的分支，并使用各自的本地数据库。以下以 A 为例，B、C 使用下表中的分支名，并把 `memberA` 替换为自己的成员代号。

```bash
git clone https://github.com/Djentleman114514/llm4st-preexp-v05.git
cd llm4st-preexp-v05
git fetch origin
git switch -c exp/member-a-e1 origin/main
python3 shared/doctor.py --owner memberA --app ainong
```

已克隆的成员在仓库根目录从 `git fetch origin` 开始，已有自己的分支时直接切回。任务归属以 [任务总表](frozen/tasks_frozen.json) 为准。`doctor.py` 会列出缺少参考脚本或页面上下文的任务，返回非零表示还有材料待补。

### 第一轮并行工作

| 成员 | 分支与实验目录 | 齐爱农认领 | 现在先做 |
|---|---|---|---|
| A | `exp/member-a-e1` · `e0_e1_memberA/` | 8 条。AN-D01、AN-D02、AN-E01、AN-E02、AN-E03、AN-E04、AN-E05、AN-E14 | 先跑通 **AN-D01 登录题**，协调三人种子合并，补核历史 E0 排除清单。同时用 BookStack 验证 E1 的生成、回放和日志入口。 |
| B | `exp/member-b-e2` · `e2_memberB/` | 7 条。AN-D03、AN-D05、AN-E06、AN-E07、AN-E08、AN-E09、AN-E16 | 先跑通 **AN-D03 打卡规则题**。用现有 BookStack 参考脚本准备 E2 受控样本和评价程序。 |
| C | `exp/member-c-e3` · `e3_memberC/` | 6 条。AN-D04、AN-E10、AN-E11、AN-E12、AN-E13、AN-E15 | 先跑通 **AN-E10 爽约题的参考脚本**。用已校准的 BookStack 评论题验证正常版和奖励变体的切换、回放与结果记录，然后接入 E3 修复和奖励流程。 |

A、B、C 各自负责认领任务从合成初态到正常版回放。BookStack 评价题可用于检查程序能否运行。提示词、评价规则和奖励权重在 `dev` 上确定，`eval` 用于冻结后的对照。

### BookStack 试跑

需要 Docker Compose、Node.js、npm 和本地 Chrome。启动脚本会获取固定版本的公开基准与种子。三个命令分别对应正常版基线、独立代理输入包和成员 C 的奖励变体校准。可选命令在同一台机器上串行运行，因为同一数据库会在回放前复位。

```bash
bash shared/bootstrap-bookstack.sh node_modules/.bin/playwright test 'frozen/tasks/BS-'
python3 shared/export_agent_inputs.py --app bookstack --bundle /tmp/llm4st-bookstack-agent
bash e3_memberC/bug_patches/calibrate-bookstack-comment.sh
```

## 齐爱农任务交付要求

1. **统一运行环境。** 被测代码固定为 `AiNong@4632353f`。三人各自启动本地前后端和隔离 MySQL，使用同一套复位入口和合成账号角色。启动参数、环境变量和终端命令见 [公共运行底座](shared/README.md)。
2. **准备合成种子。** 对照 `task_spec.json` 的 `seed_requirements`，补齐目标对象、初始状态、角色和用于区分对象的干扰记录。把可合并的种子脚本与初态说明放进对应任务目录。A 负责合并三人的种子，生成供大家复位的单库 SQL 和 SHA-256。账号凭据与实际复位文件通过团队私有渠道同步。
3. **编写参考脚本。** 在 `frozen/tasks/<task_id>/reference.spec.mjs` 实现题面要求。复用 `shared/fixture.mjs`，每次先复位，涉及多个角色时使用独立会话。断言覆盖必要业务结果，能够区分目标对象、错误取值和应保持不变的状态。
4. **采集页面上下文。** 用正常版采集起始页及必要的后续页面或弹窗，保存为 `frozen/tasks/<task_id>/page_context.md`。内容使用客观 DOM、ARIA 和合成测试数据。
5. **记录与互审。** 每道题在独立复位后连续两次通过参考回放，并由另一位成员核对题面、评分标注与实际断言。PR 写明任务 ID、种子入口、验收命令、两次回放结果及仍待解决的问题。涉及缺陷的任务另记录缺陷版连续两次命中的目标业务断言。环境错误、登录失败和定位超时单独记录。

准备好齐爱农应用、种子和账号后，可按以下命令验收。用自己认领的任务 ID 替换示例。同一台机器上的回放串行执行，以免另一条用例在运行中复位同一数据库。

```bash
node shared/crawl-context.mjs AN-D01
LLM4ST_REPLAYS=2 LLM4ST_RESULT_JSON=runtime/AN-D01-clean.json \
  npx playwright test frozen/tasks/AN-D01/reference.spec.mjs
```

## 提交与交接

- **提交范围。** 三人提交自己认领的 `frozen/tasks/<task_id>/` 和各自的实验目录，向 `main` 提交 PR。共享契约、公共复位入口、总清单与 `PROGRESS.md` 由 A 汇总。成员在自己的 PR 里记录进度和阻塞，其他人可据此复核。每次合并后，各分支同步最新的 `origin/main`。
- **正式评价前的共同配置。** 统一应用版本、种子校验值、输入白名单及 Playwright 回放配置。主模型沿用 `deepseek-flash`，E1.1 和 E2-C 关闭思考模式。B、C 在开发集确定同一个轻量对照模型版本，模型与思考模式写入运行记录。运行结果使用 [RunRecord Schema](contracts/run_record.schema.json)，B 的评价结果使用 [EvaluatorOutput Schema](contracts/evaluator_output.schema.json)。
- **评分材料和公开仓库。** 被测代理打开独立导出的白名单工作区，只读题面和客观页面上下文。金标与参考脚本由评分和回放端使用。留出缺陷及其回放结果在独立评分包内保管，等奖励、反馈和候选选择固定后再评价。公开仓库提交合成种子代码与可公开的结果摘要，API Key、本地账号文件、数据库转储和原始回放产物留在本地。

| 交接 | 交付物 | 接收方 |
|---|---|---|
| A 交 E1 真实生成脚本 | `e0_e1_memberA/e1_2_scripts/` 中的生成结果、错例和运行记录，保留失败样本及原因 | B 接入 E2 真实集，C 选取 E3 修复样本 |
| B 交定版评价器 | `e2_memberB/evaluator/` 中的 E2-D 及符合 Schema 的样例输出 | C 接入 E3 反馈和奖励 |
| C 交已校准缺陷环境 | `e3_memberC/bug_patches/` 中可公开的奖励侧补丁、切换入口和校准摘要 | A 补测 E1 检出率，独立评分端执行留出验证 |

## 正式开跑验收

- [ ] **Gate 0 任务冻结**。补齐 E0 排除清单，确认 6 条开发与 20 条评价任务、E2 的 12 条受控任务、E3.2 的 10 条双缺陷任务和 4 条开发缺陷。26 条参考脚本及上下文齐全，正常版逐题通过两轮复位回放。合并统一种子和运行配置后，用 `v0.5-gate0-frozen` 标识冻结版本。
- [ ] **缺陷对照验收**。奖励侧与留出侧各自复位并重复回放两次，确认失败来自指定业务断言。依赖缺陷的正式组以已校准的任务缺陷对为分母。
- [ ] **Gate 1 实验交接**。核对 E1 真实脚本、E2 评价器和缺陷环境三个交付物，按冻结的任务 ID 和设置跑正式对照。
- [ ] **Gate 2 汇总**。A 抽查 B 的评价标签，B 抽查 C 的修复与回放结果，C 抽查 A 的意图标注，各抽查 20%。汇总到 `results_merged/`，报告分子、分母、不可评价数及 API 和机时成本。
