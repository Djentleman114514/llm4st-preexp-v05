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
