# E3.4 十任务正常版运行记录

实验应用为齐爱农 `4632353f` 和仓库固定的 WebTestPilot BookStack 本地基线。候选脚本位于同级的 [qwen-candidates](../qwen-candidates/)。逐样本结果记录 API 用量、请求与脚本哈希、正常版结果、已运行的奖励侧结果及 E2-D 分数。测试账号、原始 API 回复和 Playwright 原始日志保存在本机忽略目录。

AN-E04/E05 使用 A 的放号种子，AN-E06–E09 使用 B 的逐题种子，AN-E11–E13 用 A 基线叠加 C 的合成种子。BookStack 使用固定公开基线。实验记录保存了各齐爱农快照的 SHA-256 以核对实际使用的版本。

生成只读取任务白名单字段和页面上下文。从仓库根目录加载本地百炼配置后可复跑采样：

```sh
python3 e3_memberC/e3_4_rl_feasibility/sample_qwen.py \
  --runtime runtime/qwen-full-reproduction/api \
  --output e3_memberC/e3_4_rl_feasibility/qwen-reproduction \
  --contexts e3_memberC/e3_4_rl_feasibility/run-20261207/contexts
```

候选位于同样深度的目录时可直接通过仓库 Playwright 配置启动。每次回放前配置对应任务的初态 SQL、SHA-256 与账号夹具。每个库只运行一个 worker。

```sh
LLM4ST_REPLAYS=1 LLM4ST_RESULT_JSON=runtime/replay-AN-E11.json \
  node_modules/.bin/playwright test 'e3_memberC/e3_4_rl_feasibility/qwen-reproduction/AN-E11-'
```
