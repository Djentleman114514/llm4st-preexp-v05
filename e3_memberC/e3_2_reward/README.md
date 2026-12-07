# 四任务奖励侧回放与留出评分接口

本地 V0.5 齐爱农服务和 BookStack 使用各自的合成初态。每次回放前由共享夹具复位。四条任务的初态沿用 E3.4 正常版实验。AN-E06、AN-E08 用 B 的逐题种子，AN-E12 用 A 基线叠加 C 种子，BS-E01 用公开固定基线。准备本地配置后，用 JSON 映射给每条任务填写本地 `accounts` 路径以及齐爱农 `snapshot` 路径。路径对应本机忽略目录中的账号和 SQL 文件。

```sh
python3 e3_memberC/e3_2_reward/run_observations.py \
  --fixtures runtime/reproduction/task-fixtures.json \
  --runtime runtime/reproduction/reward \
  --specs e3_memberC/e3_2_reward/reward_run_plan.json

python3 e3_memberC/e3_2_reward/verify_reward.py \
  runtime/reproduction/reward/observations.json runtime/reproduction/reward-classified.json
```

奖励侧夹具对本地浏览器会话模拟业务缺陷，应用仓库源码保持原版本。AN-E12 通过编辑后读取的响应模拟 B 正文受到影响，校准信号来自页面可见行为。AN-E08 模拟撤回成功反馈和刷新后状态未持久化的组合。两条的原始和参考脚本直接通过共享 Playwright 夹具运行。

`ranking_freeze.json` 记录用正常版、DeepSeek E2-D 语义分和奖励侧信号计算的排序。以 SHA-256 标识冻结内容。独立评分环境读取已冻结的排序，在仓库外运行留出侧，只交回包含该 SHA-256 的候选裁决和参考校准计数。共用表通过 `candidate_table.py --heldout-summary <外部评分摘要>` 生成。原始 Playwright 日志、独立夹具和裁决实现由评分环境保存。

[四题校准摘要](../bug_patches/calibration_summary.json) · [冻结排序](ranking_freeze.json) · [共用候选表](shared_candidate_table.json)
