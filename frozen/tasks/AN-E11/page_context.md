# AN-E11 页面上下文

角色：depot_admin。合成对象 U1 / U2 依次对应「陆明远」「蒋文博」。

### 起始列表 /#/booking/control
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
- text: 待处置风险 2 爽约记录 0 生效中限制 2 待审材料 0
- tablist:
  - tab "风险事件"
  - tab "爽约记录"
  - tab "预约限制" [selected]
  - tab "行驶证材料"
- tabpanel "预约限制":
  - radiogroup "radio-group":
    - radio "生效中" [checked]
    - text: 生效中
    - radio "全部（含已解除/已过期）"
    - text: 全部（含已解除/已过期）
  - combobox
  - text: 全部类型
  - img
  - table:
    - rowgroup:
      - row "用户 库点 限制类型 状态 生效时间 结束时间 触发爽约 解除记录 操作":
        - columnheader "用户"
        - columnheader "库点"
        - columnheader "限制类型"
        - columnheader "状态"
        - columnheader "生效时间"
        - columnheader "结束时间"
        - columnheader "触发爽约"
        - columnheader "解除记录"
        - columnheader "操作"
  - table:
    - rowgroup:
      - row "蒋文博 东昌府区运河粮库 临时限制 生效中 2026-12-06 09:21 无限期 0 次 - 解除":
        - cell "蒋文博"
        - cell "东昌府区运河粮库"
        - cell "临时限制"
        - cell "生效中"
        - cell "2026-12-06 09:21"
        - cell "无限期"
        - cell "0 次"
        - cell "-"
        - cell "解除":
          - button "解除"
      - row "陆明远 东昌府区运河粮库 临时限制 生效中 2026-12-06 09:21 无限期 0 次 - 解除":
        - cell "陆明远"
        - cell "东昌府区运河粮库"
        - cell "临时限制"
        - cell "生效中"
        - cell "2026-12-06 09:21"
        - cell "无限期"
        - cell "0 次"
        - cell "-"
        - cell "解除":
          - button "解除"
```

#### Simplified Interactive DOM
```html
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
              <input class="el-range-input" role="combobox" placeholder="开始" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-7796-27" />
              <span class="el-range-separator">至</span>
              <input class="el-range-input" role="combobox" placeholder="结束" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-7796-27" />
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
          <span class="control-page__card-value is-emphasis">2</span>
        </div>
        <div class="control-page__card">
          <span class="control-page__card-label">爽约记录</span>
          <span class="control-page__card-value">0</span>
        </div>
        <div class="control-page__card">
          <span class="control-page__card-label">生效中限制</span>
          <span class="control-page__card-value">2</span>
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
                <div id="tab-noshow" class="el-tabs__item is-top" role="tab" aria-controls="pane-noshow">爽约记录</div>
                <div id="tab-restriction" class="el-tabs__item is-top is-active" role="tab" aria-controls="pane-restriction">预约限制</div>
                <div id="tab-material" class="el-tabs__item is-top" role="tab" aria-controls="pane-material">行驶证材料</div>
              </div>
            </div>
          </div>
        </div>
        <div class="el-tabs__content">
          <div id="pane-restriction" class="el-tab-pane" role="tabpanel" aria-labelledby="tab-restriction">
            <div class="restriction-pane">
              <div class="restriction-pane__head">
                <div class="el-radio-group" role="radiogroup" aria-label="radio-group">
                  <label class="el-radio-button is-active el-radio-button--small">
                    <input class="el-radio-button__original-radio" type="radio" name="el-id-7796-42" />
                    <span class="el-radio-button__inner">生效中</span>
                  </label>
                  <label class="el-radio-button el-radio-button--small">
                    <input class="el-radio-button__original-radio" type="radio" name="el-id-7796-42" />
                    <span class="el-radio-button__inner">全部（含已解除/已过期）</span>
                  </label>
                </div>
                <div class="el-select el-select--small restriction-pane__type">
                  <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
                    <div class="el-select__selection">
                      <div class="el-select__selected-item el-select__input-wrapper is-hidden">
                        <input class="el-select__input is-small" role="combobox" type="text" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-7796-43" readonly />
                      </div>
                      <div class="el-select__selected-item el-select__placeholder is-transparent">
                        <span>全部类型</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="el-table--fit el-table--striped el-table--border el-table--fluid-height el-table--scrollab...">
                <div class="el-table__inner-wrapper">
                  <div class="el-table__header-wrapper">
                    <table class="el-table__header">
                      <thead>
                        <tr>
                          <th class="el-table_3_column_18 is-leaf el-table__cell">
                            <div class="cell">用户</div>
                          </th>
                          <th class="el-table_3_column_19 is-leaf el-table__cell">
                            <div class="cell">库点</div>
                          </th>
<!-- truncated -->
```

### 解除弹窗
- URL: `http://127.0.0.1:4176/#/booking/control`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 解除预约限制
- button "关闭此对话框":
  - img
- img
- text: 将解除 陆明远 在 东昌府区运河粮库 的本条预约限制，并记录解除人和原因。
- textbox "将解除 陆明远 在 东昌府区运河粮库 的本条预约限制，并记录解除人和原因。":
  - /placeholder: 填写解除原因
- button "取消"
- button "确认解除"
```

#### Simplified Interactive DOM
```html
<div class="el-message-box">
  <div class="el-message-box__header show-close">
    <div class="el-message-box__title">
      <span>解除预约限制</span>
    </div>
    <button class="el-message-box__headerbtn" type="button" aria-label="关闭此对话框" />
  </div>
  <div class="el-message-box__content">
    <div class="el-message-box__container">
      <div class="el-message-box__message">
        <label>将解除 陆明远 在 东昌府区运河粮库 的本条预约限制，并记录解除人和原因。</label>
      </div>
    </div>
    <div class="el-message-box__input">
      <div class="el-input el-input--default">
        <div class="el-input__wrapper is-focus">
          <input class="el-input__inner" type="text" placeholder="填写解除原因" />
        </div>
      </div>
    </div>
  </div>
  <div class="el-message-box__btns">
    <button class="el-button el-button--default" type="button">
      <span>取消</span>
    </button>
    <button class="el-button el-button--primary el-button--default" type="button">
      <span>确认解除</span>
    </button>
  </div>
</div>
```
