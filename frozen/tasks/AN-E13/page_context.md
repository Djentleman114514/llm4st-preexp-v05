# AN-E13 页面上下文

角色：depot_admin。合成对象 E1 对应 P1 / E2 对应 P2 依次对应「周景川」「沈立新」。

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
  - tab "风险事件" [selected]
  - tab "爽约记录"
  - tab "预约限制"
  - tab "行驶证材料"
- tabpanel "风险事件":
  - radiogroup "radio-group":
    - radio "待处置" [checked]
    - text: 待处置
    - radio "已确认"
    - text: 已确认
    - radio "已驳回"
    - text: 已驳回
    - radio "已冻结"
    - text: 已冻结
    - radio "全部"
    - text: 全部
  - combobox
  - text: 全部类型
  - img
  - table:
    - rowgroup:
      - row "类型 严重度 当事人 关联单据 收储点 状态 发生时间 处置 操作":
        - columnheader "类型"
        - columnheader "严重度"
        - columnheader "当事人"
        - columnheader "关联单据"
        - columnheader "收储点"
        - columnheader "状态"
        - columnheader "发生时间"
        - columnheader "处置"
        - columnheader "操作"
  - table:
    - rowgroup:
      - row "材料异常 2 沈立新 无关联单据 东昌府区运河粮库 待处置 2026-12-07 09:21 - 确认 驳回 冻结":
        - cell "材料异常"
        - cell "2"
        - cell "沈立新"
        - cell "无关联单据"
        - cell "东昌府区运河粮库"
        - cell "待处置"
        - cell "2026-12-07 09:21"
        - cell "-"
        - cell "确认 驳回 冻结":
          - button "确认"
          - button "驳回"
          - button "冻结"
      - row "材料异常 2 周景川 无关联单据 东昌府区运河粮库 待处置 2026-12-07 09:21 - 确认 驳回 冻结":
        - cell "材料异常"
        - cell "2"
        - cell "周景川"
        - cell "无关联单据"
        - cell "东昌府区运河粮库"
        - cell "待处置"
        - cell "2026-12-07 09:21"
        - cell "-"
        - cell "确认 驳回 冻结":
          - button "确认"
          - button "驳回"
          - button "冻结"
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
              <input class="el-range-input" role="combobox" placeholder="开始" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-154-27" />
              <span class="el-range-separator">至</span>
              <input class="el-range-input" role="combobox" placeholder="结束" aria-expanded="false" aria-haspopup="dialog" aria-controls="el-id-154-27" />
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
                <div id="tab-risk" class="el-tabs__item is-top is-active" role="tab" aria-controls="pane-risk">风险事件</div>
                <div id="tab-noshow" class="el-tabs__item is-top" role="tab" aria-controls="pane-noshow">爽约记录</div>
                <div id="tab-restriction" class="el-tabs__item is-top" role="tab" aria-controls="pane-restriction">预约限制</div>
                <div id="tab-material" class="el-tabs__item is-top" role="tab" aria-controls="pane-material">行驶证材料</div>
              </div>
            </div>
          </div>
        </div>
        <div class="el-tabs__content">
          <div id="pane-risk" class="el-tab-pane" role="tabpanel" aria-labelledby="tab-risk">
            <div class="risk-pane">
              <div class="risk-pane__head">
                <div class="el-radio-group" role="radiogroup" aria-label="radio-group">
                  <label class="el-radio-button is-active el-radio-button--small">
                    <input class="el-radio-button__original-radio" type="radio" name="el-id-154-29" />
                    <span class="el-radio-button__inner">待处置</span>
                  </label>
                  <label class="el-radio-button el-radio-button--small">
                    <input class="el-radio-button__original-radio" type="radio" name="el-id-154-29" />
                    <span class="el-radio-button__inner">已确认</span>
                  </label>
                  <label class="el-radio-button el-radio-button--small">
                    <input class="el-radio-button__original-radio" type="radio" name="el-id-154-29" />
                    <span class="el-radio-button__inner">已驳回</span>
                  </label>
                  <label class="el-radio-button el-radio-button--small">
                    <input class="el-radio-button__original-radio" type="radio" name="el-id-154-29" />
                    <span class="el-radio-button__inner">已冻结</span>
                  </label>
                  <label class="el-radio-button el-radio-button--small">
                    <input class="el-radio-button__original-radio" type="radio" name="el-id-154-29" />
                    <span class="el-radio-button__inner">全部</span>
                  </label>
                </div>
                <div class="el-select el-select--small risk-pane__type">
                  <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
                    <div class="el-select__selection">
                      <div class="el-select__selected-item el-select__input-wrapper is-hidden">
                        <input class="el-select__input is-small" role="combobox" type="text" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-154-30" readonly />
                      </div>
                      <div class="el-select__selected-item el-select__placeholder is-transparent">
                        <span>全部类型</span>
                      </div>
<!-- truncated -->
```

### 冻结弹窗
- URL: `http://127.0.0.1:4176/#/booking/control`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 冻结预约资格
- button "关闭此对话框":
  - img
- img
- text: 冻结后，该用户将无法在事件所属库点提交新预约。可在「预约限制」页解除。
- textbox "冻结后，该用户将无法在事件所属库点提交新预约。可在「预约限制」页解除。":
  - /placeholder: 填写处置说明
- button "取消"
- button "仍然冻结"
```

#### Simplified Interactive DOM
```html
<div class="el-message-box">
  <div class="el-message-box__header show-close">
    <div class="el-message-box__title">
      <span>冻结预约资格</span>
    </div>
    <button class="el-message-box__headerbtn" type="button" aria-label="关闭此对话框" />
  </div>
  <div class="el-message-box__content">
    <div class="el-message-box__container">
      <div class="el-message-box__message">
        <label>冻结后，该用户将无法在事件所属库点提交新预约。可在「预约限制」页解除。</label>
      </div>
    </div>
    <div class="el-message-box__input">
      <div class="el-input el-input--default">
        <div class="el-input__wrapper is-focus">
          <input class="el-input__inner" type="text" placeholder="填写处置说明" />
        </div>
      </div>
    </div>
  </div>
  <div class="el-message-box__btns">
    <button class="el-button el-button--default" type="button">
      <span>取消</span>
    </button>
    <button class="el-button el-button--primary el-button--default" type="button">
      <span>仍然冻结</span>
    </button>
  </div>
</div>
```

### 风险确认弹窗
- URL: `http://127.0.0.1:4176/#/booking/control`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 确认风险
- button "关闭此对话框":
  - img
- img
- text: 确认后该事件计入风控记录，但不会限制用户预约。
- textbox "确认后该事件计入风控记录，但不会限制用户预约。":
  - /placeholder: 填写处置说明
- button "取消"
- button "确认"
```

#### Simplified Interactive DOM
```html
<div class="el-message-box">
  <div class="el-message-box__header show-close">
    <div class="el-message-box__title">
      <span>确认风险</span>
    </div>
    <button class="el-message-box__headerbtn" type="button" aria-label="关闭此对话框" />
  </div>
  <div class="el-message-box__content">
    <div class="el-message-box__container">
      <div class="el-message-box__message">
        <label>确认后该事件计入风控记录，但不会限制用户预约。</label>
      </div>
    </div>
    <div class="el-message-box__input">
      <div class="el-input el-input--default">
        <div class="el-input__wrapper is-focus">
          <input class="el-input__inner" type="text" placeholder="填写处置说明" />
        </div>
      </div>
    </div>
  </div>
  <div class="el-message-box__btns">
    <button class="el-button el-button--default" type="button">
      <span>取消</span>
    </button>
    <button class="el-button el-button--primary el-button--default" type="button">
      <span>确认</span>
    </button>
  </div>
</div>
```

### 预约限制页签
- URL: `http://127.0.0.1:4176/#/booking/control`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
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
<div class="restriction-pane">
  <div class="restriction-pane__head">
    <div class="el-radio-group" role="radiogroup" aria-label="radio-group">
      <label class="el-radio-button is-active el-radio-button--small">
        <input class="el-radio-button__original-radio" type="radio" name="el-id-154-42" />
        <span class="el-radio-button__inner">生效中</span>
      </label>
      <label class="el-radio-button el-radio-button--small">
        <input class="el-radio-button__original-radio" type="radio" name="el-id-154-42" />
        <span class="el-radio-button__inner">全部（含已解除/已过期）</span>
      </label>
    </div>
    <div class="el-select el-select--small restriction-pane__type">
      <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
        <div class="el-select__selection">
          <div class="el-select__selected-item el-select__input-wrapper is-hidden">
            <input class="el-select__input is-small" role="combobox" type="text" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-154-43" readonly />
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
              <th class="el-table_3_column_20 is-leaf el-table__cell">
                <div class="cell">限制类型</div>
              </th>
              <th class="el-table_3_column_21 is-leaf el-table__cell">
                <div class="cell">状态</div>
              </th>
              <th class="el-table_3_column_22 is-leaf el-table__cell">
                <div class="cell">生效时间</div>
              </th>
              <th class="el-table_3_column_23 is-leaf el-table__cell">
                <div class="cell">结束时间</div>
              </th>
              <th class="el-table_3_column_24 is-center is-leaf el-table__cell">
                <div class="cell">触发爽约</div>
              </th>
<!-- truncated -->
```
