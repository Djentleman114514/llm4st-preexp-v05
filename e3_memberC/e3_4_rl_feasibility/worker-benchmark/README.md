# 多 worker 回放

从实验仓库根目录加载本机配置并运行下列入口。需要正在运行的本机齐爱农 Vite 前端、MySQL Unix socket 管理员访问、可启动的 AiNong CI 后端和 Playwright 浏览器。使用 AN-E12 已验收的合成快照及测试账号。本批跑后端服务和按 worker 分配的本地代理，Vite 使用环境里已有的前端服务。

```sh
python3 e3_memberC/e3_4_rl_feasibility/worker-benchmark/run.py \
  --runtime runtime/worker-benchmark \
  --snapshot runtime/fixtures/AN-E12.sql \
  --accounts runtime/fixtures/accounts.json \
  --output e3_memberC/e3_4_rl_feasibility/worker-benchmark/results.json
```

测试入口使用原始脚本的临时副本，仅替换共享夹具的导入。夹具以 Playwright 的并行槽绑定独立实验库，通过专用用户连接本地后端。测试结束时清理本次创建的 schema 和用户，并关闭启动的后端及代理。结果记录秒表端到端耗时、单用例耗时、数据库复位耗时和重复结果。
