# AN-D03 页面上下文

### depot_admin /#/config/checkin-rules
- URL: `http://127.0.0.1:4176/#/config/checkin-rules`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- heading "打卡规则" [level=2]
- text: 当前库点
- textbox "当前库点":
  - /placeholder: 当前账号未绑定库点
  - text: 聊城东昌府实验收储点
- text: 摄像头自动打卡方式
- combobox "摄像头自动打卡方式"
- text: 仅预约车辆经过打卡
- img
- paragraph: 摄像头按车牌匹配本库当天有效预约。符合摄像头过滤条件的预约车辆自动打卡。
- button "保存打卡规则"
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container">
    <div class="el-card is-never-shadow">
      <div class="el-card__header">
        <h2 class="text-base font-semibold">打卡规则</h2>
      </div>
      <div class="el-card__body">
        <form class="el-form el-form--default el-form--label-top max-w-xl">
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-top">
            <label class="el-form-item__label">当前库点</label>
            <div class="el-form-item__content">
              <div class="el-input el-input--default">
                <div class="el-input__wrapper">
                  <input class="el-input__inner" type="text" placeholder="当前账号未绑定库点" aria-label="当前库点" readonly />
                </div>
              </div>
            </div>
          </div>
          <div>
            <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-top">
              <label class="el-form-item__label">摄像头自动打卡方式</label>
              <div class="el-form-item__content">
                <div class="el-select el-select--default">
                  <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
                    <div class="el-select__selection">
                      <div class="el-select__selected-item el-select__input-wrapper is-hidden">
                        <input class="el-select__input is-default" role="combobox" type="text" aria-label="摄像头自动打卡方式" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-7959-28" readonly />
                      </div>
                      <div class="el-select__selected-item el-select__placeholder">
                        <span>仅预约车辆经过打卡</span>
                      </div>
                    </div>
                  </div>
                </div>
                <p class="mt-2 leading-relaxed text-[var(--el-text-color-secondary)]">摄像头按车牌匹配本库当天有效预约。符合摄像头过滤条件的预约车辆自动打卡。</p>
              </div>
            </div>
            <button class="el-button el-button--primary el-button--default" type="submit">
              <span>保存打卡规则</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</section>
```
