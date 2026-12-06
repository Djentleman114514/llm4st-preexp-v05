# Gate 0 公共运行底座

从仓库根目录运行下列命令。需要 Docker Compose、Node.js、Python 3.10+，以及本地 Chrome 或已安装的 Playwright Chromium。Playwright 版本由仓库 lockfile 固定。

```bash
npm ci
cp .env.example .env
```

填写个人本地配置后用 `set -a; source .env; set +a` 导入。Linux 的本地 Docker context 通常是 `default`，macOS Docker Desktop 通常是 `desktop-linux`。缺少 Chrome 时可执行 `npx playwright install chromium`，运行时把 `LLM4ST_BROWSER_CHANNEL` 设成 `chromium`。

## 复位

`shared/compose.yaml` 提供独立的齐爱农 MySQL、BookStack MySQL 与 BookStack 25.2.1。复位命令只操作本地 Docker 中 `llm4st-v05` 项目的专用数据库。一个项目内的浏览器回放串行，避免共享库在用例运行中途被复位。

若本机已安装 MySQL 8.0，也可只对齐爱农启用 Docker-less 模式：创建专用数据库 `ainong_pr_ci_llm4st_v05` 和本地合成用户，将经过 SHA-256 校验的单库 SQL 配置到本地 `.env`，并设置 `LLM4ST_AINONG_LOCAL_MYSQL=1`、`LLM4ST_LOCAL_MYSQL_PORT`、`LLM4ST_LOCAL_MYSQL_USER` 与 `LLM4ST_LOCAL_MYSQL_PASSWORD`。`shared/ainong_reset.sh` 在该显式开关下只接受回环主机配置，通过本机管理员 Unix socket 复位固定命名的专用实验库。启动后端沿用本地端口和用户配置。此模式不启动 BookStack，BookStack 校准仍使用 Compose 服务。

- **齐爱农**使用应用提交 `4632353f`，单独启动前后端。Django 用 `Backend.settings.ci` 与 MySQL，主机 `127.0.0.1:43308`，库名 `ainong_pr_ci_llm4st_v05`，用户 `llm4st`，密码为 Compose 内的本地合成配置。将 V0.5 种子导出为不带建库语句的单库 SQL，配置其路径与 SHA-256。11.30 旧种子只覆盖旧题，V0.5 需要补齐任务清单涉及的数据。
- **BookStack**使用 WebTestPilot 提交 `26ed5ad8f4f4325bfb47c44e2c796ad2dd6cc559` 下的 `benchmark/bookstack/environment`。配置该目录、统一种子日期及本地生成的应用密钥，密钥可用 `printf 'base64:'; openssl rand -base64 32` 生成。复位会核对两份 SQL 的 SHA-256，再按统一日期应用种子。

```bash
docker --context "$LLM4ST_DOCKER_CONTEXT" compose -f shared/compose.yaml up -d --wait ainong-db bookstack-db
bash shared/ainong_reset.sh
bash shared/bookstack_reset.sh
docker --context "$LLM4ST_DOCKER_CONTEXT" compose -f shared/compose.yaml up -d bookstack
```

## 上下文与回放

`LLM4ST_ACCOUNTS_FILE` 指向评分及回放本机的合成账号 JSON。结构为应用、任务角色、`username` / `password` 三层，角色名与任务清单一致，例如 `bookstack.bookstack_admin` 或 `ainong.staff_register`。复位后的账号须与夹具一致。登录与未登录场景可用 `anonymous` 会话并由参考脚本完成操作。角色扮演使用各自的独立浏览器上下文。

```bash
node shared/crawl-context.mjs AN-E08
npx playwright test frozen/tasks/AN-E08/reference.spec.mjs
```

采集器从正常版的起始页读取可见 DOM 和 ARIA。也可在输出路径后传入站内路径，例如 `node shared/crawl-context.mjs BS-E01 - /books/book/page/page-template`。涉及额外浏览页或弹窗的题目，按任务需要补充观察证据并复核其中只含合成数据。参考脚本从仓库的 `shared/fixture.mjs` 导入 `test` 和 `expect`，通过 `openSession(role, route)` 打开页面，按需用 `test.use({ app: 'bookstack' })` 选应用。夹具在每个使用 `openSession` 的用例前复位，默认独立运行两次。缺陷切换由评分环境执行，参考脚本使用同一入口。

### 给代理的任务输入

```bash
python3 shared/export_agent_inputs.py
python3 shared/export_agent_inputs.py --bundle /tmp/llm4st-v05-agent-inputs
```

第一条刷新仓库内的白名单索引。第二条在所有 26 份上下文可用后导出独立目录，只复制白名单和页面上下文。把独立目录用作代理的可访问工作区。任务原始规格、金标、参考脚本、账号夹具、评分结果和缺陷清单由各自的运行与评分组件读取。

## 汇总

```bash
python3 shared/metrics_calc.py runtime/e1-final.jsonl
python3 shared/metrics_calc.py runtime/e3-final.jsonl --bug-plan /path/to/frozen-pairs.json
```

输入按 `contracts/run_record.schema.json`，每个实验、组、模型、思考模式和已启动任务提供一条最终裁决记录，失败任务也保留。可在 `obligation_observed` 提交同一次回放中已确认满足的 A/R ID；未评估时省略。覆盖率给出逐任务结果和已评估任务宏平均。严格缺陷检出的分母来自冻结任务缺陷对，分别报告各角色和不可评价数。冻结清单为对象数组，每项含 `task_id`、`bug_role`、`bug_id`。

## 从干净检出开始

- **公开 BookStack 基线**可用 `bash shared/bootstrap-bookstack.sh node_modules/.bin/playwright test frozen/tasks/BS-E03/reference.spec.mjs` 启动并回放。脚本从固定上游提交取得公开种子，自动准备本地 Docker 和 Playwright 环境。使用已安装的 Chrome，或先安装 Playwright Chromium 并配置 `LLM4ST_BROWSER_CHANNEL=chromium`。
- **齐爱农**把 `LLM4ST_AINONG_SOURCE` 指向有访问权限的 `4632353f` checkout。使用 Python 3.12 的独立虚拟环境安装 `Backend/requirements-ci.txt`，并在 `Frontend` 执行 `pnpm install --frozen-lockfile`。专用库导入团队 V0.5 种子后，在两个终端分别运行 `bash shared/start-ainong.sh backend` 和 `bash shared/start-ainong.sh frontend`。若使用虚拟环境外的终端，设置 `LLM4ST_AINONG_PYTHON` 为其 Python 路径。
- **成员任务**用 `python3 shared/doctor.py --owner memberA` 查看，B、C 分别用 `memberB`、`memberC`。这条命令报告参考脚本和页面上下文的文件状态。正式评测还需确认种子、回放结果与各实验入口。

成员 C 可运行 `bash e3_memberC/bug_patches/calibrate-bookstack-comment.sh`，自动验收评论题两次正常通过和两次奖励变体目标断言命中。
