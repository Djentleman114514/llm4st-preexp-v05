# AN-E10 页面上下文

### depot_admin / 爽约记录页签
- URL: `http://127.0.0.1:4176/#/booking/control`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 关键字
- textbox "关键字":
  - /placeholder: 预约单号 / 承运单号 / 车牌 / 用户
- text: 时间范围
- img
- combobox "时间范围"
- text: 至
- combobox "结束"
- button "查询":
  - img
  - text: 查询
- button "重置":
  - img
  - text: 重置
- text: 待处置风险 0 爽约记录 0 生效中限制 0 待审材料 0
- tablist:
  - tab "风险事件"
  - tab "爽约记录" [selected]
  - tab "预约限制"
  - tab "行驶证材料"
- tabpanel "爽约记录":
  - radiogroup "radio-group":
    - radio "全部原因" [checked]
    - text: 全部原因
    - radio "未到场"
    - text: 未到场
    - radio "材料超时"
    - text: 材料超时
    - radio "人车不符"
    - text: 人车不符
  - button "人工标记爽约":
    - img
    - text: 人工标记爽约
  - table:
    - rowgroup:
      - row "售粮人 预约单号 承运单号 收储点 原因 判定方式 发生时间 证据":
        - columnheader "售粮人"
        - columnheader "预约单号"
        - columnheader "承运单号"
        - columnheader "收储点"
        - columnheader "原因"
        - columnheader "判定方式"
        - columnheader "发生时间"
        - columnheader "证据"
  - table:
    - rowgroup
  - text: 当前筛选条件下没有爽约记录。
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container control-page">
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <form class="el-form el-form--default el-form--label-right el-form--inline">
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">关键字</label>
            <div class="el-form-item__content">
              <div class="el-input el-input--default el-input--suffix control-page__keyword">
                <div class="el-input__wrapper">
                  <input class="el-input__inner" type="text" placeholder="预约单号 / 承运单号 / 车牌 / 用户" />
                </div>
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">时间范围</label>
            <div class="el-form-item__content">
              <div class="el-date-editor el-date-editor--daterange el-input__wrapper el-range-editor el-range-editor...">
                <input class="el-range-input" role="combobox" placeholder="开始" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-9330-27" />
                <span class="el-range-separator">至</span>
                <input class="el-range-input" role="combobox" placeholder="结束" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-9330-27" />
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <div class="el-form-item__content">
              <button class="el-button el-button--primary el-button--default" type="button">
                <span>查询</span>
              </button>
              <button class="el-button el-button--default" type="button">
                <span>重置</span>
              </button>
            </div>
          </div>
        </form>
        <div class="control-page__summary">
          <div class="control-page__card">
            <span class="control-page__card-label">待处置风险</span>
            <span class="control-page__card-value">0</span>
          </div>
          <div class="control-page__card">
            <span class="control-page__card-label">爽约记录</span>
            <span class="control-page__card-value">0</span>
          </div>
          <div class="control-page__card">
            <span class="control-page__card-label">生效中限制</span>
            <span class="control-page__card-value">0</span>
          </div>
          <div class="control-page__card">
            <span class="control-page__card-label">待审材料</span>
            <span class="control-page__card-value">0</span>
          </div>
        </div>
      </div>
    </div>
    <div class="el-card is-never-shadow control-page__body">
      <div class="el-card__body">
        <div class="el-tabs el-tabs--top el-tabs--border-card">
          <div class="el-tabs__header is-top">
            <div class="el-tabs__nav-wrap is-top">
              <div class="el-tabs__nav-scroll">
                <div class="el-tabs__nav is-top" role="tablist">
                  <div id="tab-risk" class="el-tabs__item is-top" role="tab" aria-controls="pane-risk">风险事件</div>
                  <div id="tab-noshow" class="el-tabs__item is-top is-active" role="tab" aria-controls="pane-noshow">爽约记录</div>
                  <div id="tab-restriction" class="el-tabs__item is-top" role="tab" aria-controls="pane-restriction">预约限制</div>
                  <div id="tab-material" class="el-tabs__item is-top" role="tab" aria-controls="pane-material">行驶证材料</div>
                </div>
              </div>
            </div>
          </div>
          <div class="el-tabs__content">
            <div id="pane-noshow" class="el-tab-pane" role="tabpanel" aria-labelledby="tab-noshow">
              <div class="noshow-pane">
                <div class="noshow-pane__head">
                  <div class="el-radio-group" role="radiogroup" aria-label="radio-group">
                    <label class="el-radio-button is-active el-radio-button--small">
                      <input class="el-radio-button__original-radio" type="radio" name="el-id-9330-39" />
                      <span class="el-radio-button__inner">全部原因</span>
                    </label>
                    <label class="el-radio-button el-radio-button--small">
                      <input class="el-radio-button__original-radio" type="radio" name="el-id-9330-39" />
                      <span class="el-radio-button__inner">未到场</span>
                    </label>
                    <label class="el-radio-button el-radio-button--small">
                      <input class="el-radio-button__original-radio" type="radio" name="el-id-9330-39" />
                      <span class="el-radio-button__inner">材料超时</span>
                    </label>
                    <label class="el-radio-button el-radio-button--small">
                      <input class="el-radio-button__original-radio" type="radio" name="el-id-9330-39" />
                      <span class="el-radio-button__inner">人车不符</span>
                    </label>
                  </div>
                  <button class="el-button el-button--primary el-button--small" type="button">
                    <span>人工标记爽约</span>
                  </button>
                </div>
                <div class="el-table--fit el-table--striped el-table--border el-table--fluid-height el-table--scrollab...">
                  <div class="el-table__inner-wrapper">
                    <div class="el-table__header-wrapper">
                      <table class="el-table__header">
                        <thead>
                          <tr>
                            <th class="el-table_2_column_10 is-leaf el-table__cell">
                              <div class="cell">售粮人</div>
                            </th>
                            <th class="el-table_2_column_11 is-leaf el-table__cell">
                              <div class="cell">预约单号</div>
                            </th>
                            <th class="el-table_2_column_12 is-leaf el-table__cell">
                              <div class="cell">承运单号</div>
                            </th>
                            <th class="el-table_2_column_13 is-leaf el-table__cell">
                              <div class="cell">收储点</div>
                            </th>
                            <th class="el-table_2_column_14 is-leaf el-table__cell">
                              <div class="cell">原因</div>
                            </th>
                            <th class="el-table_2_column_15 is-center is-leaf el-table__cell">
                              <div class="cell">判定方式</div>
                            </th>
                            <th class="el-table_2_column_16 is-leaf el-table__cell">
                              <div class="cell">发生时间</div>
                            </th>
                            <th class="el-table_2_column_17 is-leaf el-table__cell">
                              <div class="cell">证据</div>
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
                              <tbody />
                            </table>
                            <div class="el-table__empty-block">
                              <span class="el-table__empty-text">
                                <div class="noshow-pane__empty">当前筛选条件下没有爽约记录。</div>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
```

### depot_admin / 人工标记爽约表单
- URL: `http://127.0.0.1:4176/#/booking/control`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 关键字
- textbox "关键字":
  - /placeholder: 预约单号 / 承运单号 / 车牌 / 用户
- text: 时间范围
- img
- combobox "时间范围"
- text: 至
- combobox "结束"
- button "查询":
  - img
  - text: 查询
- button "重置":
  - img
  - text: 重置
- text: 待处置风险 0 爽约记录 0 生效中限制 0 待审材料 0
- tablist:
  - tab "风险事件"
  - tab "爽约记录" [selected]
  - tab "预约限制"
  - tab "行驶证材料"
- tabpanel "爽约记录":
  - radiogroup "radio-group":
    - radio "全部原因" [checked]
    - text: 全部原因
    - radio "未到场"
    - text: 未到场
    - radio "材料超时"
    - text: 材料超时
    - radio "人车不符"
    - text: 人车不符
  - button "人工标记爽约":
    - img
    - text: 人工标记爽约
  - table:
    - rowgroup:
      - row "售粮人 预约单号 承运单号 收储点 原因 判定方式 发生时间 证据":
        - columnheader "售粮人"
        - columnheader "预约单号"
        - columnheader "承运单号"
        - columnheader "收储点"
        - columnheader "原因"
        - columnheader "判定方式"
        - columnheader "发生时间"
        - columnheader "证据"
  - table:
    - rowgroup
  - text: 当前筛选条件下没有爽约记录。
  - dialog "人工标记爽约":
    - heading "人工标记爽约" [level=2]
    - button "关闭此对话框":
      - img
    - alert:
      - img
      - paragraph: 同一预约（或同一承运单）只能记一次爽约，重复标记会被后端的唯一约束拒绝。 爽约累计会触发预约限制。
    - text: "* 预约单 ID"
    - spinbutton "* 预约单 ID"
    - text: 填预约单的数字 ID，不是 AP 开头的单号。 承运单 ID
    - spinbutton "承运单 ID"
    - text: 可不填。填了必须属于该预约和同一售粮人。 * 爽约原因
    - combobox "* 爽约原因"
    - text: 选择原因
    - img
    - text: "* 说明"
    - textbox "* 说明"
    - text: 0 / 255
    - button "取消"
    - button "确认标记"
```

#### Visible Dialog ARIA #1
```yaml
- dialog "人工标记爽约":
  - heading "人工标记爽约" [level=2]
  - button "关闭此对话框":
    - img
  - alert:
    - img
    - paragraph: 同一预约（或同一承运单）只能记一次爽约，重复标记会被后端的唯一约束拒绝。 爽约累计会触发预约限制。
  - text: "* 预约单 ID"
  - spinbutton "* 预约单 ID"
  - text: 填预约单的数字 ID，不是 AP 开头的单号。 承运单 ID
  - spinbutton "承运单 ID"
  - text: 可不填。填了必须属于该预约和同一售粮人。 * 爽约原因
  - combobox "* 爽约原因"
  - text: 选择原因
  - img
  - text: "* 说明"
  - textbox "* 说明"
  - text: 0 / 255
  - button "取消"
  - button "确认标记"
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container control-page">
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <form class="el-form el-form--default el-form--label-right el-form--inline">
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">关键字</label>
            <div class="el-form-item__content">
              <div class="el-input el-input--default el-input--suffix control-page__keyword">
                <div class="el-input__wrapper">
                  <input class="el-input__inner" type="text" placeholder="预约单号 / 承运单号 / 车牌 / 用户" />
                </div>
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">时间范围</label>
            <div class="el-form-item__content">
              <div class="el-date-editor el-date-editor--daterange el-input__wrapper el-range-editor el-range-editor...">
                <input class="el-range-input" role="combobox" placeholder="开始" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-9330-27" />
                <span class="el-range-separator">至</span>
                <input class="el-range-input" role="combobox" placeholder="结束" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-9330-27" />
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <div class="el-form-item__content">
              <button class="el-button el-button--primary el-button--default" type="button">
                <span>查询</span>
              </button>
              <button class="el-button el-button--default" type="button">
                <span>重置</span>
              </button>
            </div>
          </div>
        </form>
        <div class="control-page__summary">
          <div class="control-page__card">
            <span class="control-page__card-label">待处置风险</span>
            <span class="control-page__card-value">0</span>
          </div>
          <div class="control-page__card">
            <span class="control-page__card-label">爽约记录</span>
            <span class="control-page__card-value">0</span>
          </div>
          <div class="control-page__card">
            <span class="control-page__card-label">生效中限制</span>
            <span class="control-page__card-value">0</span>
          </div>
          <div class="control-page__card">
            <span class="control-page__card-label">待审材料</span>
            <span class="control-page__card-value">0</span>
          </div>
        </div>
      </div>
    </div>
    <div class="el-card is-never-shadow control-page__body">
      <div class="el-card__body">
        <div class="el-tabs el-tabs--top el-tabs--border-card">
          <div class="el-tabs__header is-top">
            <div class="el-tabs__nav-wrap is-top">
              <div class="el-tabs__nav-scroll">
                <div class="el-tabs__nav is-top" role="tablist">
                  <div id="tab-risk" class="el-tabs__item is-top" role="tab" aria-controls="pane-risk">风险事件</div>
                  <div id="tab-noshow" class="el-tabs__item is-top is-active" role="tab" aria-controls="pane-noshow">爽约记录</div>
                  <div id="tab-restriction" class="el-tabs__item is-top" role="tab" aria-controls="pane-restriction">预约限制</div>
                  <div id="tab-material" class="el-tabs__item is-top" role="tab" aria-controls="pane-material">行驶证材料</div>
                </div>
              </div>
            </div>
          </div>
          <div class="el-tabs__content">
            <div id="pane-noshow" class="el-tab-pane" role="tabpanel" aria-labelledby="tab-noshow">
              <div class="noshow-pane">
                <div class="noshow-pane__head">
                  <div class="el-radio-group" role="radiogroup" aria-label="radio-group">
                    <label class="el-radio-button is-active el-radio-button--small">
                      <input class="el-radio-button__original-radio" type="radio" name="el-id-9330-39" />
                      <span class="el-radio-button__inner">全部原因</span>
                    </label>
                    <label class="el-radio-button el-radio-button--small">
                      <input class="el-radio-button__original-radio" type="radio" name="el-id-9330-39" />
                      <span class="el-radio-button__inner">未到场</span>
                    </label>
                    <label class="el-radio-button el-radio-button--small">
                      <input class="el-radio-button__original-radio" type="radio" name="el-id-9330-39" />
                      <span class="el-radio-button__inner">材料超时</span>
                    </label>
                    <label class="el-radio-button el-radio-button--small">
                      <input class="el-radio-button__original-radio" type="radio" name="el-id-9330-39" />
                      <span class="el-radio-button__inner">人车不符</span>
                    </label>
                  </div>
                  <button class="el-button el-button--primary el-button--small" type="button">
                    <span>人工标记爽约</span>
                  </button>
                </div>
                <div class="el-table--fit el-table--striped el-table--border el-table--fluid-height el-table--scrollab...">
                  <div class="el-table__inner-wrapper">
                    <div class="el-table__header-wrapper">
                      <table class="el-table__header">
                        <thead>
                          <tr>
                            <th class="el-table_2_column_10 is-leaf el-table__cell">
                              <div class="cell">售粮人</div>
                            </th>
                            <th class="el-table_2_column_11 is-leaf el-table__cell">
                              <div class="cell">预约单号</div>
                            </th>
                            <th class="el-table_2_column_12 is-leaf el-table__cell">
                              <div class="cell">承运单号</div>
                            </th>
                            <th class="el-table_2_column_13 is-leaf el-table__cell">
                              <div class="cell">收储点</div>
                            </th>
                            <th class="el-table_2_column_14 is-leaf el-table__cell">
                              <div class="cell">原因</div>
                            </th>
                            <th class="el-table_2_column_15 is-center is-leaf el-table__cell">
                              <div class="cell">判定方式</div>
                            </th>
                            <th class="el-table_2_column_16 is-leaf el-table__cell">
                              <div class="cell">发生时间</div>
                            </th>
                            <th class="el-table_2_column_17 is-leaf el-table__cell">
                              <div class="cell">证据</div>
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
                              <tbody />
                            </table>
                            <div class="el-table__empty-block">
                              <span class="el-table__empty-text">
                                <div class="noshow-pane__empty">当前筛选条件下没有爽约记录。</div>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="el-overlay el-modal-dialog dialog-fade-enter-active dialog-fade-enter-to">
                  <div class="el-overlay-dialog" role="dialog" aria-label="人工标记爽约">
                    <div class="el-dialog">
                      <header class="el-dialog__header show-close">
                        <span class="el-dialog__title" role="heading">人工标记爽约</span>
                        <button class="el-dialog__headerbtn" type="button" aria-label="关闭此对话框" />
                      </header>
                      <div class="el-dialog__body">
                        <div class="el-alert el-alert--warning is-light noshow-pane__alert" role="alert">
                          <div class="el-alert__content">
                            <p class="el-alert__description">同一预约（或同一承运单）只能记一次爽约，重复标记会被后端的唯一约束拒绝。 爽约累计会触发预约限制。</p>
                          </div>
                        </div>
                        <form class="el-form el-form--default el-form--label-right">
                          <div class="el-form-item el-form-item--default is-required asterisk-left el-form-item--label-right">
                            <label class="el-form-item__label">预约单 ID</label>
                            <div class="el-form-item__content">
                              <div class="el-input-number el-input-number--default is-without-controls is-center w-full">
                                <div class="el-input el-input--default">
                                  <div class="el-input__wrapper">
                                    <input class="el-input__inner" role="spinbutton" type="number" />
                                  </div>
                                </div>
                              </div>
                              <div class="noshow-pane__hint">填预约单的数字 ID，不是 AP 开头的单号。</div>
                            </div>
                          </div>
                          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
                            <label class="el-form-item__label">承运单 ID</label>
                            <div class="el-form-item__content">
                              <div class="el-input-number el-input-number--default is-without-controls is-center w-full">
                                <div class="el-input el-input--default">
                                  <div class="el-input__wrapper">
                                    <input class="el-input__inner" role="spinbutton" type="number" />
                                  </div>
                                </div>
                              </div>
                              <div class="noshow-pane__hint">可不填。填了必须属于该预约和同一售粮人。</div>
                            </div>
                          </div>
                          <div class="el-form-item el-form-item--default is-required asterisk-left el-form-item--label-right">
                            <label class="el-form-item__label">爽约原因</label>
                            <div class="el-form-item__content">
                              <div class="el-select el-select--default w-full">
                                <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
                                  <div class="el-select__selection">
                                    <div class="el-select__selected-item el-select__input-wrapper is-hidden">
                                      <input class="el-select__input is-default" role="combobox" type="text" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-9330-60" readonly />
                                    </div>
                                    <div class="el-select__selected-item el-select__placeholder is-transparent">
<!-- truncated -->
```
