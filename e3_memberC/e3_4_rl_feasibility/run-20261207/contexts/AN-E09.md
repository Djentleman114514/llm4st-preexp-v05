# AN-E09 页面上下文

### staff_register /#/booking/queue
- URL: `http://127.0.0.1:4176/#/booking/queue`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 聊城东昌府实验收储点
- button "叫下一辆"
- button "排队大屏":
  - img
  - text: 排队大屏
- button "刷新":
  - img
  - text: 刷新
- text: 预约队列 2 A 号段，已叫号 0 散客队列 0 B 号段，已叫号 0 排队总车数 2 当前待叫号 库内车辆 0 已进场在流转 预计等待 - 无估算依据
- paragraph: 后端标记本次等待时间估算不可用，上方「预计等待」仅供参考。
- table:
  - rowgroup:
    - row "序号 排队号 车牌号 承运单号 农户 司机 粮食品种 状态 过号次数 打卡时间 操作":
      - columnheader "序号"
      - columnheader "排队号"
      - columnheader "车牌号"
      - columnheader "承运单号"
      - columnheader "农户"
      - columnheader "司机"
      - columnheader "粮食品种"
      - columnheader "状态"
      - columnheader "过号次数"
      - columnheader "打卡时间"
      - columnheader "操作"
- table:
  - rowgroup:
    - row "1 A001 鲁PB0901 V05-QUEUE-001 赵建军 赵建军 小麦 排队中 0 / 3 2026-12-07 01:11 叫号 过号 播报 调序":
      - cell "1"
      - cell "A001"
      - cell "鲁PB0901"
      - cell "V05-QUEUE-001":
        - button "V05-QUEUE-001"
      - cell "赵建军"
      - cell "赵建军"
      - cell "小麦"
      - cell "排队中"
      - cell "0 / 3"
      - cell "2026-12-07 01:11"
      - cell "叫号 过号 播报 调序":
        - button "叫号"
        - button "过号"
        - button "播报"
        - button "调序":
          - text: 调序
          - img
    - row "2 A002 鲁PB0902 V05-QUEUE-002 钱胜利 钱胜利 小麦 排队中 0 / 3 2026-12-07 01:21 叫号 过号 播报 调序":
      - cell "2"
      - cell "A002"
      - cell "鲁PB0902"
      - cell "V05-QUEUE-002":
        - button "V05-QUEUE-002"
      - cell "钱胜利"
      - cell "钱胜利"
      - cell "小麦"
      - cell "排队中"
      - cell "0 / 3"
      - cell "2026-12-07 01:21"
      - cell "叫号 过号 播报 调序":
        - button "叫号"
        - button "过号"
        - button "播报"
        - button "调序":
          - text: 调序
          - img
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container queue-page">
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <div class="queue-toolbar">
          <span class="el-tag el-tag--info el-tag--large el-tag--plain">
            <span class="el-tag__content">聊城东昌府实验收储点</span>
          </span>
          <div class="queue-toolbar__ops">
            <button class="el-button el-button--primary el-button--default" type="button">
              <span>叫下一辆</span>
            </button>
            <button class="el-button el-button--default" type="button">
              <span>排队大屏</span>
            </button>
            <button class="el-button el-button--default" type="button">
              <span>刷新</span>
            </button>
          </div>
        </div>
        <div class="queue-summary">
          <div class="queue-summary__grid">
            <div class="queue-summary__cell">
              <span class="queue-summary__label">预约队列</span>
              <span class="queue-summary__value">2</span>
              <span class="queue-summary__note">A 号段，已叫号 0</span>
            </div>
            <div class="queue-summary__cell">
              <span class="queue-summary__label">散客队列</span>
              <span class="queue-summary__value">0</span>
              <span class="queue-summary__note">B 号段，已叫号 0</span>
            </div>
            <div class="queue-summary__cell">
              <span class="queue-summary__label">排队总车数</span>
              <span class="queue-summary__value">2</span>
              <span class="queue-summary__note">当前待叫号</span>
            </div>
            <div class="queue-summary__cell">
              <span class="queue-summary__label">库内车辆</span>
              <span class="queue-summary__value">0</span>
              <span class="queue-summary__note">已进场在流转</span>
            </div>
            <div class="queue-summary__cell">
              <span class="queue-summary__label">预计等待</span>
              <span class="queue-summary__value">-</span>
              <span class="queue-summary__note">无估算依据</span>
            </div>
          </div>
          <p class="queue-summary__warn">后端标记本次等待时间估算不可用，上方「预计等待」仅供参考。</p>
        </div>
        <div class="el-table--fit el-table--striped el-table--border el-table--scrollable-x el-table--enable-r...">
          <div class="el-table__inner-wrapper">
            <div class="el-table__header-wrapper">
              <table class="el-table__header">
                <thead>
                  <tr>
                    <th class="el-table_1_column_1 is-center is-leaf el-table__cell">
                      <div class="cell">序号</div>
                    </th>
                    <th class="el-table_1_column_2 is-center is-leaf el-table__cell">
                      <div class="cell">排队号</div>
                    </th>
                    <th class="el-table_1_column_3 is-leaf el-table__cell">
                      <div class="cell">车牌号</div>
                    </th>
                    <th class="el-table_1_column_4 is-leaf el-table__cell">
                      <div class="cell">承运单号</div>
                    </th>
                    <th class="el-table_1_column_5 is-leaf el-table__cell">
                      <div class="cell">农户</div>
                    </th>
                    <th class="el-table_1_column_6 is-leaf el-table__cell">
                      <div class="cell">司机</div>
                    </th>
                    <th class="el-table_1_column_7 is-leaf el-table__cell">
                      <div class="cell">粮食品种</div>
                    </th>
                    <th class="el-table_1_column_8 is-leaf el-table__cell">
                      <div class="cell">状态</div>
                    </th>
                    <th class="el-table_1_column_9 is-center is-leaf el-table__cell">
                      <div class="cell">过号次数</div>
                    </th>
                    <th class="el-table_1_column_10 is-leaf el-table__cell">
                      <div class="cell">打卡时间</div>
                    </th>
                    <th class="el-table_1_column_11 el-table-fixed-column--right is-first-column is-leaf el-table__cell">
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
                          <td class="el-table_1_column_1 is-center el-table__cell">
                            <div class="cell">1</div>
                          </td>
                          <td class="el-table_1_column_2 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--small el-tag--light">
                                <span class="el-tag__content">A001</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">鲁PB0901</div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell el-tooltip">
                              <button class="el-button el-button--primary el-button--default is-link" type="button">
                                <span>V05-QUEUE-001</span>
                              </button>
                            </div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell el-tooltip">赵建军</div>
                          </td>
                          <td class="el-table_1_column_6 el-table__cell">
                            <div class="cell el-tooltip">赵建军</div>
                          </td>
                          <td class="el-table_1_column_7 el-table__cell">
                            <div class="cell el-tooltip">小麦</div>
                          </td>
                          <td class="el-table_1_column_8 el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--warning el-tag--small el-tag--light">
                                <span class="el-tag__content">排队中</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_9 is-center el-table__cell">
                            <div class="cell">
                              <span>0 / 3</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_10 el-table__cell">
                            <div class="cell">2026-12-07 01:11</div>
                          </td>
                          <td class="el-table_1_column_11 el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <div class="queue-actions">
                                <button class="el-button el-button--primary el-button--small is-link" type="button">
                                  <span>叫号</span>
                                </button>
                                <button class="el-button el-button--warning el-button--small is-link" type="button">
                                  <span>过号</span>
                                </button>
                                <button class="el-button el-button--info el-button--small is-link" type="button">
                                  <span>播报</span>
                                </button>
                                <div class="el-dropdown">
                                  <button class="el-button el-button--primary el-button--small is-link el-tooltip__trigger" role="button" type="button" aria-expanded="false" aria-haspopup="menu" aria-controls="el-id-6112-29">
                                    <span>调序</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row el-table__row--striped">
                          <td class="el-table_1_column_1 is-center el-table__cell">
                            <div class="cell">2</div>
                          </td>
                          <td class="el-table_1_column_2 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--small el-tag--light">
                                <span class="el-tag__content">A002</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">鲁PB0902</div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell el-tooltip">
                              <button class="el-button el-button--primary el-button--default is-link" type="button">
                                <span>V05-QUEUE-002</span>
                              </button>
                            </div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell el-tooltip">钱胜利</div>
                          </td>
                          <td class="el-table_1_column_6 el-table__cell">
                            <div class="cell el-tooltip">钱胜利</div>
                          </td>
                          <td class="el-table_1_column_7 el-table__cell">
                            <div class="cell el-tooltip">小麦</div>
                          </td>
                          <td class="el-table_1_column_8 el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--warning el-tag--small el-tag--light">
                                <span class="el-tag__content">排队中</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_9 is-center el-table__cell">
                            <div class="cell">
                              <span>0 / 3</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_10 el-table__cell">
                            <div class="cell">2026-12-07 01:21</div>
                          </td>
                          <td class="el-table_1_column_11 el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <div class="queue-actions">
                                <button class="el-button el-button--primary el-button--small is-link" type="button">
                                  <span>叫号</span>
                                </button>
                                <button class="el-button el-button--warning el-button--small is-link" type="button">
                                  <span>过号</span>
                                </button>
                                <button class="el-button el-button--info el-button--small is-link" type="button">
<!-- truncated -->
```
