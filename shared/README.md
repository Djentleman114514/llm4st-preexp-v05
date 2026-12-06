# shared/ 公共运行底座

Gate 0 打包阶段将下列公共文件统一放入本目录，供 A / B / C 三人直接复用：

1. `ainong_reset.sh` / 种子 SQL：把本地隔离 MySQL 复位到统一初态（对应 `AiNong@4632353f`）。
2. `bookstack_reset.sh`：复用 11.30 BookStack Docker 的数据库与会话复位脚本。
3. `fixture.mjs` 与 `playwright.config.mjs`：统一 Playwright 夹具与 JSON 报告输出格式。
4. `metrics_calc.py`：统一计算 GSR / ACR / RCR / ICR / FIAR / 严格有效检出率与成本汇总。
