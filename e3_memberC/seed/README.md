# AN-E11、AN-E12、AN-E13 的本地初态

使用齐爱农 `4632353f`、`Backend.settings.ci` 和本地专用库 `ainong_pr_ci_llm4st_v05`。先导入含库点管理员的 V0.5 基线，按团队夹具配置 `LLM4ST_ACCOUNTS_FILE`。本地验收使用成员 A 的种子快照。夹具中的 `depot_admin` 必须绑定到库点并具备预约管控和公告管理权限。

从齐爱农 Backend 目录，在本机的 CI 数据库环境下执行：

```sh
python manage.py shell < /path/to/llm4st-preexp-v05/e3_memberC/seed/seed_ainong.py
```

脚本使用同一库点创建三题的合成业务对象，按自然键重复运行可恢复这些对象的初始状态。执行后导出本地 SQL 快照，设置其路径和 SHA-256，再用共享夹具复位。凭据与 SQL 快照放在本机忽略目录。

| 任务 | 初始对象 |
|---|---|
| AN-E11 | 陆明远和蒋文博各有一条当前生效的预约限制。 |
| AN-E12 | 南仓小麦样品复核安排和北仓粮情巡查安排均为草稿，正文不同。 |
| AN-E13 | 周景川和沈立新各有一条待处置风险事件，初始均无预约限制。 |

从实验仓库根目录执行参考回放和页面采集：

```sh
node_modules/.bin/playwright test 'frozen/tasks/AN-E1[123]/reference.spec.mjs'
node e3_memberC/seed/capture-context.mjs AN-E11 frozen/tasks/AN-E11/page_context.md
node e3_memberC/seed/capture-context.mjs AN-E12 frozen/tasks/AN-E12/page_context.md
node e3_memberC/seed/capture-context.mjs AN-E13 frozen/tasks/AN-E13/page_context.md
```
