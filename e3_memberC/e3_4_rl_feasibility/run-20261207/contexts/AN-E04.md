合成种子按北京时间生成：D1 为今天 +2 天，D2 为今天 +3 天，D3 为今天 +4 天。以下界面快照的具体日期仅反映采集当天。

# AN-E04 页面上下文

### depot_admin /#/booking/quota
- URL: `http://127.0.0.1:4176/#/booking/quota`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 齐爱农 · 数据大屏 东昌府区运河粮库 聊城市 · 东昌府区 · 内部库点 2026 年第四季度 第 67 / 92 天 库点级 0s 前更新 20:32:47
- button "深色":
  - img
  - text: 深色
- button "全屏"
- article: 本季累计收购量 ? 0.0 吨 同比 — 去年同期无数据
- article: 本季完成车数 ? 0 车 同比 — 去年同期无数据
- article: 今日收购量 ? 0.0 吨 今日 0 车 环比昨日 — 昨日无数据
- article: 单车均重 ? 0.0 吨/车 与上月比 — 上月无数据
- article: 合格率 ? 0.0% 较上季 ▲ 0.0pp
- text: 日均收购 0.0 吨 最高单日 · 0.0 吨 连续收购 0 天 本季完成 0 车 · 单车均重 0.0 吨
- heading "今日实时" [level=3]
- text: 现场调度 ? 今日号源 利用率
- emphasis: —
- text: — 今日未放号 线上已用 0 现场已用 0 剩余 0 放号 0 · 爽约
- emphasis: "0"
- text: 6 阶段在途 合计 0 辆 — 签到登记 — 扦样质检 — 入库检斤 — 卸粮 — 出库检斤 — 离场 阶段停留 在途已等待 · P50 / P90（分钟） 签到登记
- emphasis: —
- text: / — 扦样质检
- emphasis: —
- text: / — 入库检斤
- emphasis: —
- text: / — 卸粮
- emphasis: —
- text: / — 出库检斤
- emphasis: —
- text: / — 离场
- emphasis: —
- text: / — 在途已等待 P90
- emphasis: 0 分
- text: 预计清空
- emphasis: 0 分
- text: 拥堵
- emphasis: 无
- heading "售粮地图" [level=3]
- text: L1 库点气泡 · 大小=本季收购量 ? L1 库点分布 L2 来源区县 内部库点 社会库点 本站 共 0 个库点 市外来源 TOP3 — 未登记 0.0 吨 / 0 单
- heading "来源与结构" [level=3]
- text: 本季 ? — 吨 — 暂无品种数据 预约渠道 按单数 · 线上占比 — — 小程序预约 0 现场 0 纸质 0 送粮 · — 客户结构 活跃 0 人 新客 0 回头客 0 TOP5 售粮人 吨 — 暂无排行
- heading "收购量趋势" [level=3]
- text: 柱=吨 · 线=合格率 ?
- button "日"
- button "周"
- button "月"
- text: — 暂无趋势数据（数据积累中） 共 0 个点 粒度：月
- heading "质量" [level=3]
- text: 本季 ? 等级分布 按车次 · 共 0 车 — 一等 0 二等 0 三等 0 等外 0 不合格原因 TOP 按车次 · 可叠加 — 暂无不合格记录
- heading "效率与服务" [level=3]
- text: 已完成单 · 近 7 日 ? 全流程时长 P50
- emphasis: 0 分
- text: P90
- emphasis: 0 分
- text: — 号源利用率 0.0% 放号是否过量 爽约率 0.0% 信用约束是否够 过号率 0.0% 现场叫号节奏 评价均分 — 逐单售粮体验 实时播报
- emphasis: 告警
- text: 合格率 0.0%，低于 90%
- emphasis: 告警
- text: 合格率 0.0%，低于 90%
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="screen fade-slide-leave-active fade-slide-leave-to">
    <div class="screen__canvas">
      <header class="screen__top">
        <div class="screen__brand">
          <span class="screen__title">齐爱农 · 数据大屏</span>
        </div>
        <div class="screen__depot">
          <span class="screen__depot-name">东昌府区运河粮库</span>
          <span class="screen__depot-meta">聊城市 · 东昌府区 · 内部库点</span>
        </div>
        <div class="screen__period">
          <span class="screen__period-label">2026 年第四季度</span>
          <span class="screen__period-day">第 67 / 92 天</span>
        </div>
        <div class="screen__tools">
          <span class="screen__scope">库点级</span>
          <span class="screen__fresh">0s 前更新</span>
          <span class="screen__clock">20:32:47</span>
          <button class="screen__theme" type="button">深色</button>
          <button class="screen__fs" type="button">全屏</button>
        </div>
      </header>
      <div class="kpi screen__kpi">
        <div class="kpi__cards">
          <article class="kpi__card">
            <header class="kpi__head">
              <span class="kpi__label">本季累计收购量</span>
              <span class="kpi__hint">?</span>
            </header>
            <div class="kpi__value">
              <span class="kpi__number">0.0</span>
              <span class="kpi__unit">吨</span>
            </div>
            <div class="kpi__foot">
              <span class="kpi__delta">
                <span class="kpi__delta-label">同比</span>
                <span class="kpi__delta-empty">— 去年同期无数据</span>
              </span>
            </div>
          </article>
          <article class="kpi__card">
            <header class="kpi__head">
              <span class="kpi__label">本季完成车数</span>
              <span class="kpi__hint">?</span>
            </header>
            <div class="kpi__value">
              <span class="kpi__number">0</span>
              <span class="kpi__unit">车</span>
            </div>
            <div class="kpi__foot">
              <span class="kpi__delta">
                <span class="kpi__delta-label">同比</span>
                <span class="kpi__delta-empty">— 去年同期无数据</span>
              </span>
            </div>
          </article>
          <article class="kpi__card">
            <header class="kpi__head">
              <span class="kpi__label">今日收购量</span>
              <span class="kpi__hint">?</span>
            </header>
            <div class="kpi__value">
              <span class="kpi__number">0.0</span>
              <span class="kpi__unit">吨</span>
              <span class="kpi__extra">今日 0 车</span>
            </div>
            <div class="kpi__foot">
              <span class="kpi__delta">
                <span class="kpi__delta-label">环比昨日</span>
                <span class="kpi__delta-empty">— 昨日无数据</span>
              </span>
            </div>
          </article>
          <article class="kpi__card">
            <header class="kpi__head">
              <span class="kpi__label">单车均重</span>
              <span class="kpi__hint">?</span>
            </header>
            <div class="kpi__value">
              <span class="kpi__number">0.0</span>
              <span class="kpi__unit">吨/车</span>
            </div>
            <div class="kpi__foot">
              <span class="kpi__delta">
                <span class="kpi__delta-label">与上月比</span>
                <span class="kpi__delta-empty">— 上月无数据</span>
              </span>
            </div>
          </article>
          <article class="kpi__card">
            <header class="kpi__head">
              <span class="kpi__label">合格率</span>
              <span class="kpi__hint">?</span>
            </header>
            <div class="kpi__value">
              <span class="kpi__number">0.0%</span>
            </div>
            <div class="kpi__foot">
              <span class="kpi__delta">
                <span class="kpi__delta-label">较上季</span>
                <span class="kpi__arrow is-up">▲</span>
                <span class="kpi__delta-value is-up">0.0pp</span>
              </span>
            </div>
          </article>
        </div>
        <div class="kpi__subline">
          <span>日均收购 0.0 吨</span>
          <span>最高单日 · 0.0 吨</span>
          <span>连续收购 0 天</span>
          <span>本季完成 0 车 · 单车均重 0.0 吨</span>
        </div>
      </div>
      <div class="screen__row screen__row--main">
        <section class="panel">
          <header class="panel__head">
            <h3 class="panel__title">今日实时</h3>
            <span class="panel__note">现场调度</span>
            <span class="panel__hint">?</span>
          </header>
          <div class="panel__body">
            <div class="realtime">
              <div class="quota">
                <div class="quota__head">
                  <span class="quota__title">今日号源</span>
                  <span class="quota__rate"> 利用率
                    <em>—</em>
                  </span>
                </div>
                <div class="quota__bar">
                  <span class="quota__empty">— 今日未放号</span>
                </div>
                <div class="quota__legend">
                  <span class="quota__item">线上已用 0</span>
                  <span class="quota__item">现场已用 0</span>
                  <span class="quota__item">剩余 0</span>
                  <span class="quota__item is-total"> 放号 0 · 爽约
                    <em class="is-warn">0</em>
                  </span>
                </div>
              </div>
              <div class="funnel">
                <div class="funnel__head">
                  <span class="funnel__title">6 阶段在途</span>
                  <span class="funnel__total">合计 0 辆</span>
                </div>
                <div class="funnel__row">
                  <div class="funnel__seg is-first">
                    <span class="funnel__count">—</span>
                    <span class="funnel__label">签到登记</span>
                  </div>
                  <div class="funnel__seg is-mid">
                    <span class="funnel__count">—</span>
                    <span class="funnel__label">扦样质检</span>
                  </div>
                  <div class="funnel__seg is-mid">
                    <span class="funnel__count">—</span>
                    <span class="funnel__label">入库检斤</span>
                  </div>
                  <div class="funnel__seg is-mid">
                    <span class="funnel__count">—</span>
                    <span class="funnel__label">卸粮</span>
                  </div>
                  <div class="funnel__seg is-mid">
                    <span class="funnel__count">—</span>
                    <span class="funnel__label">出库检斤</span>
                  </div>
                  <div class="funnel__seg is-last">
                    <span class="funnel__count">—</span>
                    <span class="funnel__label">离场</span>
                  </div>
                </div>
              </div>
              <div class="stay">
                <div class="stay__head">
                  <span class="stay__title">阶段停留</span>
                  <span class="stay__note">在途已等待 · P50 / P90（分钟）</span>
                </div>
                <div class="stay__row">
                  <span class="stay__label">签到登记</span>
                  <span class="stay__value"> —
                    <em>—</em>
                    <i>/</i>
                  </span>
                </div>
                <div class="stay__row">
                  <span class="stay__label">扦样质检</span>
                  <span class="stay__value"> —
                    <em>—</em>
                    <i>/</i>
                  </span>
                </div>
                <div class="stay__row">
                  <span class="stay__label">入库检斤</span>
                  <span class="stay__value"> —
                    <em>—</em>
                    <i>/</i>
                  </span>
                </div>
                <div class="stay__row">
                  <span class="stay__label">卸粮</span>
                  <span class="stay__value"> —
                    <em>—</em>
                    <i>/</i>
                  </span>
                </div>
                <div class="stay__row">
                  <span class="stay__label">出库检斤</span>
                  <span class="stay__value"> —
                    <em>—</em>
                    <i>/</i>
                  </span>
                </div>
                <div class="stay__row">
                  <span class="stay__label">离场</span>
                  <span class="stay__value"> —
                    <em>—</em>
                    <i>/</i>
                  </span>
                </div>
              </div>
              <div class="foot">
                <span class="foot__chip"> 在途已等待 P90
                  <em>0 分</em>
                </span>
                <span class="foot__chip"> 预计清空
                  <em>0 分</em>
                </span>
                <span class="foot__chip"> 拥堵
                  <em>无</em>
                </span>
              </div>
            </div>
          </div>
        </section>
        <section class="panel">
          <header class="panel__head">
            <h3 class="panel__title">售粮地图</h3>
            <span class="panel__note">L1 库点气泡 · 大小=本季收购量</span>
            <span class="panel__hint">?</span>
            <div class="panel__extra">
              <span class="layer">
                <span class="layer__item is-active">L1 库点分布</span>
                <span class="layer__item">L2 来源区县</span>
              </span>
            </div>
          </header>
          <div class="panel__body">
            <div class="map">
              <div class="map__legend">
                <span class="map__legend-item">内部库点</span>
                <span class="map__legend-item">社会库点</span>
                <span class="map__legend-item">本站</span>
                <span class="map__legend-note">共 0 个库点</span>
              </div>
              <div class="map__aside">
                <div class="map__aside-title">市外来源 TOP3</div>
                <div class="map__aside-empty">—</div>
                <div class="map__aside-foot">未登记 0.0 吨 / 0 单</div>
              </div>
            </div>
          </div>
        </section>
        <section class="panel">
          <header class="panel__head">
            <h3 class="panel__title">来源与结构</h3>
            <span class="panel__note">本季</span>
            <span class="panel__hint">?</span>
          </header>
          <div class="panel__body">
            <div class="grain">
              <div class="grain__chart">
                <div class="grain__center">
                  <span class="grain__center-value">—</span>
                  <span class="grain__center-unit">吨</span>
                </div>
              </div>
              <div class="grain__legend">
                <div class="grain__empty">— 暂无品种数据</div>
              </div>
            </div>
            <div class="channel">
              <div class="channel__head">
                <span class="channel__title">预约渠道</span>
                <span class="channel__note">按单数 · 线上占比 —</span>
              </div>
              <div class="channel__bar">
                <span class="channel__empty">—</span>
              </div>
              <div class="channel__legend">
                <span class="channel__item">小程序预约 0</span>
                <span class="channel__item">现场 0</span>
                <span class="channel__item">纸质 0</span>
                <span class="channel__delivery">送粮 · —</span>
              </div>
            </div>
            <div class="customer">
              <div class="customer__head">
                <span class="customer__title">客户结构</span>
                <span class="customer__note">活跃 0 人</span>
              </div>
              <div class="customer__bar">
                <span class="customer__seg is-new">新客 0</span>
<!-- truncated -->
```

### depot_admin 每日放号 · 设置放号弹窗（含两个时间段行）
- URL: `http://127.0.0.1:4176/#/booking/quota`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 东昌府区运河粮库
- img
- combobox "开始日期": 2026-12-06
- text: 至
- combobox "结束日期": 2026-12-12
- button "今天"
- button "明天"
- button "未来 7 天"
- button "未来 30 天"
- button "设置放号":
  - img
  - text: 设置放号
- button "批量开放预约"
- button "自动放号规则":
  - img
  - text: 自动放号规则
- button "通知管理":
  - img
  - text: 通知管理
- table:
  - rowgroup:
    - row "日期 放号状态 抢号开始 抢号截止 当日最大配额 线上号 已用/配额 现场号 已用/配额 时间段 操作":
      - columnheader "日期"
      - columnheader "放号状态"
      - columnheader "抢号开始"
      - columnheader "抢号截止"
      - columnheader "当日最大配额"
      - columnheader "线上号 已用/配额"
      - columnheader "现场号 已用/配额"
      - columnheader "时间段"
      - columnheader "操作"
- table:
  - rowgroup:
    - row "2026-12-09 抢号中 不限 2026-12-09 10:00 11 0 / 5 0 / 1 1 / 1 段启用 编辑":
      - cell "2026-12-09"
      - cell "抢号中"
      - cell "不限"
      - cell "2026-12-09 10:00"
      - cell "11"
      - cell "0 / 5"
      - cell "0 / 1"
      - cell "1 / 1 段启用"
      - cell "编辑":
        - button "编辑"
    - row "2026-12-08 抢号中 不限 2026-12-08 16:00 11 0 / 6 0 / 2 2 / 2 段启用 编辑":
      - cell "2026-12-08"
      - cell "抢号中"
      - cell "不限"
      - cell "2026-12-08 16:00"
      - cell "11"
      - cell "0 / 6"
      - cell "0 / 2"
      - cell "2 / 2 段启用"
      - cell "编辑":
        - button "编辑"
- text: 共 2 天，合计线上 11 号（已用 0）、现场 3 号（已用 0）
- dialog "设置放号":
  - heading "设置放号" [level=2]
  - button "关闭此对话框":
    - img
  - separator: 每日放号计划
  - text: 收储点 *
  - textbox "收储点 *" [disabled]: 东昌府区运河粮库
  - text: 当前账号只能设置本收储点的放号。 放号日期 *
  - img
  - combobox "放号日期 *"
  - text: 只能设置当天及以后的日期。 当日最大车辆配额
  - button "减少数值":
    - img
  - button "增加数值":
    - img
  - spinbutton "当日最大车辆配额": "30"
  - text: 各时间段配额合计不得超过此数，此数不得超过库点上限 30。
  - separator: 抢号窗口
  - text: 抢号开始时间
  - img
  - combobox "抢号开始时间"
  - text: 抢号截止时间
  - img
  - combobox "抢号截止时间"
  - text: 实际截止时间取此处与当天最晚启用时间段结束时间中较早的一个。 当前最晚时间段结束于 14:00。
  - separator: 时间段配额
  - alert:
    - img
    - text: 号数按时间段填写，计划总量由各段求和得出。上午批次须在 12:00 之前结束， 下午批次须在 12:00 之后开始，各段不得重叠。
  - button "加上午段":
    - img
    - text: 加上午段
  - button "加下午段":
    - img
    - text: 加下午段
  - button "填入标准时段"
  - text: 合计 0 / 30
  - table:
    - rowgroup:
      - row "批次 时间段 线上配额 线上已用 现场配额 现场已用 启用 操作":
        - columnheader "批次"
        - columnheader "时间段"
        - columnheader "线上配额"
        - columnheader "线上已用"
        - columnheader "现场配额"
        - columnheader "现场已用"
        - columnheader "启用"
        - columnheader "操作"
  - table:
    - rowgroup:
      - row "上午 06:00 至 07:00 减少数值 增加数值 0 0 减少数值 增加数值 0 0 启用时段 删除":
        - cell "上午":
          - combobox "批次"
          - text: 上午
          - img
        - cell "06:00 至 07:00":
          - img
          - combobox "开始时间": 06:00
          - text: 至
          - combobox "结束时间": 07:00
        - cell "减少数值 增加数值 0":
          - button "减少数值":
            - img
          - button "增加数值":
            - img
          - spinbutton "线上配额": "0"
        - cell "0"
        - cell "减少数值 增加数值 0":
          - button "减少数值":
            - img
          - button "增加数值":
            - img
          - spinbutton "现场配额": "0"
        - cell "0"
        - cell "启用时段":
          - switch "启用时段" [checked]
        - cell "删除":
          - button "删除"
      - row "下午 13:00 至 14:00 减少数值 增加数值 0 0 减少数值 增加数值 0 0 启用时段 删除":
        - cell "下午":
          - combobox "批次"
          - text: 下午
          - img
        - cell "13:00 至 14:00":
          - img
          - combobox "开始时间": 13:00
          - text: 至
          - combobox "结束时间": 14:00
        - cell "减少数值 增加数值 0":
          - button "减少数值":
            - img
          - button "增加数值":
            - img
          - spinbutton "线上配额": "0"
        - cell "0"
        - cell "减少数值 增加数值 0":
          - button "减少数值":
            - img
          - button "增加数值":
            - img
          - spinbutton "现场配额": "0"
        - cell "0"
        - cell "启用时段":
          - switch "启用时段" [checked]
        - cell "删除":
          - button "删除"
  - separator: 其他
  - group "放号提醒":
    - text: 放号提醒
    - checkbox "本次不通知已订阅的售粮人"
    - text: 本次不通知已订阅的售粮人 未设抢号开始时间，本次保存不会发提醒。
  - alert:
    - img
    - text: 保存后该日放号立即生效，无需再点激活。
  - button "取消"
  - button "确定"
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container quota-page">
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <div class="quota-search">
          <div class="quota-search__filters">
            <span class="el-tag el-tag--info el-tag--large el-tag--plain">
              <span class="el-tag__content">东昌府区运河粮库</span>
            </span>
            <div class="el-date-editor el-date-editor--daterange el-input__wrapper el-range-editor el-range-editor...">
              <input class="el-range-input" role="combobox" placeholder="开始日期" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-2951-27" />
              <span class="el-range-separator">至</span>
              <input class="el-range-input" role="combobox" placeholder="结束日期" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-2951-27" />
            </div>
            <div class="el-button-group el-button-group--horizontal">
              <button class="el-button el-button--small" type="button">
                <span>今天</span>
              </button>
              <button class="el-button el-button--small" type="button">
                <span>明天</span>
              </button>
              <button class="el-button el-button--small" type="button">
                <span>未来 7 天</span>
              </button>
              <button class="el-button el-button--small" type="button">
                <span>未来 30 天</span>
              </button>
            </div>
          </div>
          <div class="quota-search__actions">
            <button class="el-button el-button--primary el-button--default" type="button">
              <span>设置放号</span>
            </button>
            <button class="el-button el-button--primary el-button--default is-plain" type="button">
              <span>批量开放预约</span>
            </button>
            <button class="el-button el-button--success el-button--default is-plain" type="button">
              <span>自动放号规则</span>
            </button>
            <button class="el-button el-button--warning el-button--default is-plain" type="button">
              <span>通知管理</span>
            </button>
          </div>
        </div>
        <div class="el-table--fit el-table--striped el-table--border el-table--scrollable-x el-table--enable-r...">
          <div class="el-table__inner-wrapper">
            <div class="el-table__header-wrapper">
              <table class="el-table__header">
                <thead>
                  <tr>
                    <th class="el-table_1_column_2 is-leaf el-table__cell">
                      <div class="cell">日期</div>
                    </th>
                    <th class="el-table_1_column_3 is-leaf el-table__cell">
                      <div class="cell">放号状态</div>
                    </th>
                    <th class="el-table_1_column_4 is-leaf el-table__cell">
                      <div class="cell">抢号开始</div>
                    </th>
                    <th class="el-table_1_column_5 is-leaf el-table__cell">
                      <div class="cell">抢号截止</div>
                    </th>
                    <th class="el-table_1_column_6 is-center is-leaf el-table__cell">
                      <div class="cell">当日最大配额</div>
                    </th>
                    <th class="el-table_1_column_7 is-center is-leaf el-table__cell">
                      <div class="cell">线上号 已用/配额</div>
                    </th>
                    <th class="el-table_1_column_8 is-center is-leaf el-table__cell">
                      <div class="cell">现场号 已用/配额</div>
                    </th>
                    <th class="el-table_1_column_9 is-center is-leaf el-table__cell">
                      <div class="cell">时间段</div>
                    </th>
                    <th class="el-table_1_column_10 el-table-fixed-column--right is-first-column is-leaf el-table__cell">
                      <div class="cell">操作</div>
                    </th>
                  </tr>
                </thead>
              </table>
            </div>
            <div class="el-table__body-wrapper">
              <div class="el-scrollbar">
                <div class="el-scrollbar__wrap el-scrollbar__wrap--hidden-default">
                  <div class="el-scrollbar__view">
                    <table class="el-table__body">
                      <tbody>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">
                              <span>2026-12-09</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--small el-tag--light">
                                <span class="el-tag__content">抢号中</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell">
                              <span class="quota-page__blank el-tooltip__trigger el-tooltip__trigger">不限</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">
                              <span>2026-12-09 10:00</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_6 is-center el-table__cell">
                            <div class="cell">
                              <span>11</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_7 is-center el-table__cell">
                            <div class="cell">
                              <span>0 / 5</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_8 is-center el-table__cell">
                            <div class="cell">0 / 1</div>
                          </td>
                          <td class="el-table_1_column_9 is-center el-table__cell">
                            <div class="cell">
                              <span>1 / 1 段启用</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_10 el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>编辑</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row el-table__row--striped">
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">
                              <span>2026-12-08</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--small el-tag--light">
                                <span class="el-tag__content">抢号中</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell">
                              <span class="quota-page__blank el-tooltip__trigger el-tooltip__trigger">不限</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">
                              <span>2026-12-08 16:00</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_6 is-center el-table__cell">
                            <div class="cell">
                              <span>11</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_7 is-center el-table__cell">
                            <div class="cell">
                              <span>0 / 6</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_8 is-center el-table__cell">
                            <div class="cell">0 / 2</div>
                          </td>
                          <td class="el-table_1_column_9 is-center el-table__cell">
                            <div class="cell">
                              <span>2 / 2 段启用</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_10 el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>编辑</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="quota-page__summary">共 2 天，合计线上 11 号（已用 0）、现场 3 号（已用 0）</div>
      </div>
    </div>
    <div class="el-overlay el-modal-dialog">
      <div class="el-overlay-dialog" role="dialog" aria-label="设置放号">
        <div class="el-dialog">
          <header class="el-dialog__header show-close">
            <span class="el-dialog__title" role="heading">设置放号</span>
            <button class="el-dialog__headerbtn" type="button" aria-label="关闭此对话框" />
          </header>
          <div class="el-dialog__body">
            <form class="el-form el-form--default el-form--label-left quota-form">
              <div class="el-divider el-divider--horizontal" role="separator">
                <div class="el-divider__text is-left">每日放号计划</div>
              </div>
              <div class="el-form-item el-form-item--default is-required asterisk-right el-form-item--label-left">
                <label class="el-form-item__label">收储点</label>
                <div class="el-form-item__content">
                  <div class="el-input el-input--default is-disabled">
                    <div class="el-input__wrapper">
                      <input class="el-input__inner" type="text" disabled />
                    </div>
                  </div>
                  <div class="quota-form__hint">当前账号只能设置本收储点的放号。</div>
                </div>
              </div>
              <div class="el-form-item el-form-item--default is-required asterisk-right el-form-item--label-left">
                <label class="el-form-item__label">放号日期</label>
                <div class="el-form-item__content">
                  <div class="el-input el-input--default el-input--prefix el-input--suffix el-date-editor el-date-editor...">
                    <div class="el-input__wrapper">
                      <input class="el-input__inner" role="combobox" type="text" placeholder="选择日期" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-2951-46" />
                    </div>
                  </div>
                  <div class="quota-form__hint">只能设置当天及以后的日期。</div>
                </div>
              </div>
<!-- truncated -->
```
