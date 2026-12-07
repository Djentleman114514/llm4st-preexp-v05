# AN-E07 页面上下文

### depot_admin /#/personnel/enterprise-customers
- URL: `http://127.0.0.1:4176/#/personnel/enterprise-customers`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 当前库点
- textbox "当前库点":
  - /placeholder: 当前账号未绑定库点
  - text: 聊城东昌府实验收储点
- text: 企业
- textbox "企业":
  - /placeholder: 企业名称 / 脱敏信用代码
- button "查询"
- button "新增企业"
- table:
  - rowgroup:
    - row "企业名称 统一社会信用代码 企业认证 预约限额 操作":
      - columnheader "企业名称"
      - columnheader "统一社会信用代码"
      - columnheader "企业认证"
      - columnheader "预约限额"
      - columnheader "操作"
- table:
  - rowgroup:
    - row "东昌府宏丰粮贸有限公司 913***********A001 待认证 已配置 查看及配置":
      - cell "东昌府宏丰粮贸有限公司"
      - cell "913***********A001"
      - cell "待认证"
      - cell "已配置"
      - cell "查看及配置":
        - button "查看及配置"
    - row "聊城润田农业发展有限公司 913***********B002 待认证 已配置 查看及配置":
      - cell "聊城润田农业发展有限公司"
      - cell "913***********B002"
      - cell "待认证"
      - cell "已配置"
      - cell "查看及配置":
        - button "查看及配置"
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container">
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <form class="el-form el-form--default el-form--label-right el-form--inline enterprise-customer-filter">
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">当前库点</label>
            <div class="el-form-item__content">
              <div class="el-input el-input--default">
                <div class="el-input__wrapper">
                  <input class="el-input__inner" type="text" placeholder="当前账号未绑定库点" aria-label="当前库点" readonly />
                </div>
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">企业</label>
            <div class="el-form-item__content">
              <div class="el-input el-input--default el-input--suffix">
                <div class="el-input__wrapper">
                  <input class="el-input__inner" type="text" placeholder="企业名称 / 脱敏信用代码" />
                </div>
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <div class="el-form-item__content">
              <button class="el-button el-button--primary el-button--default" type="submit">
                <span>查询</span>
              </button>
              <button class="el-button el-button--default" type="button">
                <span>新增企业</span>
              </button>
            </div>
          </div>
        </form>
        <div class="el-table--fit el-table--border el-table--enable-row-hover el-table--enable-row-transition ...">
          <div class="el-table__inner-wrapper">
            <div class="el-table__header-wrapper">
              <table class="el-table__header">
                <thead>
                  <tr>
                    <th class="el-table_1_column_1 is-leaf el-table__cell">
                      <div class="cell">企业名称</div>
                    </th>
                    <th class="el-table_1_column_2 is-leaf el-table__cell">
                      <div class="cell">统一社会信用代码</div>
                    </th>
                    <th class="el-table_1_column_3 is-leaf el-table__cell">
                      <div class="cell">企业认证</div>
                    </th>
                    <th class="el-table_1_column_4 is-leaf el-table__cell">
                      <div class="cell">预约限额</div>
                    </th>
                    <th class="el-table_1_column_5 is-leaf el-table__cell">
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
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">东昌府宏丰粮贸有限公司</div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">913***********A001</div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">待认证</div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell">已配置</div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--default is-link" type="button">
                                <span>查看及配置</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">聊城润田农业发展有限公司</div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">913***********B002</div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">待认证</div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell">已配置</div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--default is-link" type="button">
                                <span>查看及配置</span>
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
      </div>
    </div>
  </div>
</section>
```

### depot_admin /#/personnel/enterprise-customers [新增企业弹窗]
- URL: `http://127.0.0.1:4176/#/personnel/enterprise-customers`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 当前库点
- textbox "当前库点":
  - /placeholder: 当前账号未绑定库点
  - text: 聊城东昌府实验收储点
- text: 企业
- textbox "企业":
  - /placeholder: 企业名称 / 脱敏信用代码
- button "查询"
- button "新增企业"
- table:
  - rowgroup:
    - row "企业名称 统一社会信用代码 企业认证 预约限额 操作":
      - columnheader "企业名称"
      - columnheader "统一社会信用代码"
      - columnheader "企业认证"
      - columnheader "预约限额"
      - columnheader "操作"
- table:
  - rowgroup:
    - row "东昌府宏丰粮贸有限公司 913***********A001 待认证 已配置 查看及配置":
      - cell "东昌府宏丰粮贸有限公司"
      - cell "913***********A001"
      - cell "待认证"
      - cell "已配置"
      - cell "查看及配置":
        - button "查看及配置"
    - row "聊城润田农业发展有限公司 913***********B002 待认证 已配置 查看及配置":
      - cell "聊城润田农业发展有限公司"
      - cell "913***********B002"
      - cell "待认证"
      - cell "已配置"
      - cell "查看及配置":
        - button "查看及配置"
- dialog "新增企业":
  - heading "新增企业" [level=2]
  - button "关闭此对话框":
    - img
  - text: 企业名称 *
  - textbox "企业名称 *"
  - text: 统一社会信用代码 *
  - textbox "统一社会信用代码 *":
    - /placeholder: 填写营业执照上的 18 位代码
  - text: 年度售粮上限（吨）
  - button "减少数值":
    - img
  - button "增加数值":
    - img
  - spinbutton "年度售粮上限（吨）"
  - text: 每日预约车次上限
  - button "减少数值":
    - img
  - button "增加数值":
    - img
  - spinbutton "每日预约车次上限"
  - text: 留空表示不限，已有用量继续累计。
  - button "关闭"
  - button "保存企业"
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container">
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <form class="el-form el-form--default el-form--label-right el-form--inline enterprise-customer-filter">
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">当前库点</label>
            <div class="el-form-item__content">
              <div class="el-input el-input--default">
                <div class="el-input__wrapper">
                  <input class="el-input__inner" type="text" placeholder="当前账号未绑定库点" aria-label="当前库点" readonly />
                </div>
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">企业</label>
            <div class="el-form-item__content">
              <div class="el-input el-input--default el-input--suffix">
                <div class="el-input__wrapper">
                  <input class="el-input__inner" type="text" placeholder="企业名称 / 脱敏信用代码" />
                </div>
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <div class="el-form-item__content">
              <button class="el-button el-button--primary el-button--default" type="submit">
                <span>查询</span>
              </button>
              <button class="el-button el-button--default" type="button">
                <span>新增企业</span>
              </button>
            </div>
          </div>
        </form>
        <div class="el-table--fit el-table--border el-table--enable-row-hover el-table--enable-row-transition ...">
          <div class="el-table__inner-wrapper">
            <div class="el-table__header-wrapper">
              <table class="el-table__header">
                <thead>
                  <tr>
                    <th class="el-table_1_column_1 is-leaf el-table__cell">
                      <div class="cell">企业名称</div>
                    </th>
                    <th class="el-table_1_column_2 is-leaf el-table__cell">
                      <div class="cell">统一社会信用代码</div>
                    </th>
                    <th class="el-table_1_column_3 is-leaf el-table__cell">
                      <div class="cell">企业认证</div>
                    </th>
                    <th class="el-table_1_column_4 is-leaf el-table__cell">
                      <div class="cell">预约限额</div>
                    </th>
                    <th class="el-table_1_column_5 is-leaf el-table__cell">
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
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">东昌府宏丰粮贸有限公司</div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">913***********A001</div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">待认证</div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell">已配置</div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--default is-link" type="button">
                                <span>查看及配置</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">聊城润田农业发展有限公司</div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">913***********B002</div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">待认证</div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell">已配置</div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--default is-link" type="button">
                                <span>查看及配置</span>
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
      </div>
    </div>
    <div class="el-overlay el-modal-dialog">
      <div class="el-overlay-dialog" role="dialog" aria-label="新增企业">
        <div class="el-dialog">
          <header class="el-dialog__header show-close">
            <span class="el-dialog__title" role="heading">新增企业</span>
            <button class="el-dialog__headerbtn" type="button" aria-label="关闭此对话框" />
          </header>
          <div class="el-dialog__body">
            <form class="el-form el-form--default el-form--label-left mt-4">
              <div class="el-form-item el-form-item--default is-required asterisk-right el-form-item--label-left">
                <label class="el-form-item__label">企业名称</label>
                <div class="el-form-item__content">
                  <div class="el-input el-input--default">
                    <div class="el-input__wrapper">
                      <input class="el-input__inner" type="text" />
                    </div>
                  </div>
                </div>
              </div>
              <div class="el-form-item el-form-item--default is-required asterisk-right el-form-item--label-left">
                <label class="el-form-item__label">统一社会信用代码</label>
                <div class="el-form-item__content">
                  <div class="el-input el-input--default">
                    <div class="el-input__wrapper">
                      <input class="el-input__inner" type="text" placeholder="填写营业执照上的 18 位代码" />
                    </div>
                  </div>
                </div>
              </div>
              <div class="el-form-item el-form-item--default asterisk-right el-form-item--label-left">
                <label class="el-form-item__label">年度售粮上限（吨）</label>
                <div class="el-form-item__content">
                  <div class="el-input-number el-input-number--default is-center">
                    <span class="el-input-number__decrease" role="button" aria-label="减少数值" />
                    <span class="el-input-number__increase" role="button" aria-label="增加数值" />
                    <div class="el-input el-input--default">
                      <div class="el-input__wrapper">
                        <input class="el-input__inner" role="spinbutton" type="number" placeholder="不限" aria-label="年度售粮上限（吨）" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="el-form-item el-form-item--default asterisk-right el-form-item--label-left">
                <label class="el-form-item__label">每日预约车次上限</label>
                <div class="el-form-item__content">
                  <div class="el-input-number el-input-number--default is-center">
                    <span class="el-input-number__decrease" role="button" aria-label="减少数值" />
                    <span class="el-input-number__increase" role="button" aria-label="增加数值" />
                    <div class="el-input el-input--default">
                      <div class="el-input__wrapper">
                        <input class="el-input__inner" role="spinbutton" type="number" placeholder="不限" aria-label="每日预约车次上限" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="el-form-item el-form-item--default asterisk-right el-form-item--label-left">
                <div class="el-form-item__content">
                  <span class="el-text el-text--info el-text--small">留空表示不限，已有用量继续累计。</span>
                </div>
              </div>
            </form>
          </div>
          <footer class="el-dialog__footer">
            <button class="el-button el-button--default" type="button">
              <span>关闭</span>
            </button>
            <button class="el-button el-button--primary el-button--default" type="button">
              <span>保存企业</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  </div>
</section>
```

### depot_admin /#/personnel/enterprise-customers [查看及配置弹窗]
- URL: `http://127.0.0.1:4176/#/personnel/enterprise-customers`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- text: 当前库点
- textbox "当前库点":
  - /placeholder: 当前账号未绑定库点
  - text: 聊城东昌府实验收储点
- text: 企业
- textbox "企业":
  - /placeholder: 企业名称 / 脱敏信用代码
- button "查询"
- button "新增企业"
- table:
  - rowgroup:
    - row "企业名称 统一社会信用代码 企业认证 预约限额 操作":
      - columnheader "企业名称"
      - columnheader "统一社会信用代码"
      - columnheader "企业认证"
      - columnheader "预约限额"
      - columnheader "操作"
- table:
  - rowgroup:
    - row "东昌府宏丰粮贸有限公司 913***********A001 待认证 已配置 查看及配置":
      - cell "东昌府宏丰粮贸有限公司"
      - cell "913***********A001"
      - cell "待认证"
      - cell "已配置"
      - cell "查看及配置":
        - button "查看及配置"
    - row "聊城润田农业发展有限公司 913***********B002 待认证 已配置 查看及配置":
      - cell "聊城润田农业发展有限公司"
      - cell "913***********B002"
      - cell "待认证"
      - cell "已配置"
      - cell "查看及配置":
        - button "查看及配置"
- dialog "东昌府宏丰粮贸有限公司 · 聊城东昌府实验收储点":
  - heading "东昌府宏丰粮贸有限公司 · 聊城东昌府实验收储点" [level=2]
  - button "关闭此对话框":
    - img
  - table:
    - rowgroup:
      - row "2026 年累计检斤净重 0 吨":
        - cell "2026 年累计检斤净重"
        - cell "0 吨"
      - row "2026 年累计预约车次 0 车次":
        - cell "2026 年累计预约车次"
        - cell "0 车次"
  - text: 年度售粮上限（吨）
  - button "减少数值":
    - img
  - button "增加数值":
    - img
  - spinbutton "年度售粮上限（吨）": "300.00"
  - text: 每日预约车次上限
  - button "减少数值":
    - img
  - button "增加数值":
    - img
  - spinbutton "每日预约车次上限": "5"
  - text: 留空表示不限，已有用量继续累计。
  - button "关闭"
  - button "保存限额"
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container">
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <form class="el-form el-form--default el-form--label-right el-form--inline enterprise-customer-filter">
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">当前库点</label>
            <div class="el-form-item__content">
              <div class="el-input el-input--default">
                <div class="el-input__wrapper">
                  <input class="el-input__inner" type="text" placeholder="当前账号未绑定库点" aria-label="当前库点" readonly />
                </div>
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <label class="el-form-item__label">企业</label>
            <div class="el-form-item__content">
              <div class="el-input el-input--default el-input--suffix">
                <div class="el-input__wrapper">
                  <input class="el-input__inner" type="text" placeholder="企业名称 / 脱敏信用代码" />
                </div>
              </div>
            </div>
          </div>
          <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
            <div class="el-form-item__content">
              <button class="el-button el-button--primary el-button--default" type="submit">
                <span>查询</span>
              </button>
              <button class="el-button el-button--default" type="button">
                <span>新增企业</span>
              </button>
            </div>
          </div>
        </form>
        <div class="el-table--fit el-table--border el-table--enable-row-hover el-table--enable-row-transition ...">
          <div class="el-table__inner-wrapper">
            <div class="el-table__header-wrapper">
              <table class="el-table__header">
                <thead>
                  <tr>
                    <th class="el-table_1_column_1 is-leaf el-table__cell">
                      <div class="cell">企业名称</div>
                    </th>
                    <th class="el-table_1_column_2 is-leaf el-table__cell">
                      <div class="cell">统一社会信用代码</div>
                    </th>
                    <th class="el-table_1_column_3 is-leaf el-table__cell">
                      <div class="cell">企业认证</div>
                    </th>
                    <th class="el-table_1_column_4 is-leaf el-table__cell">
                      <div class="cell">预约限额</div>
                    </th>
                    <th class="el-table_1_column_5 is-leaf el-table__cell">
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
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">东昌府宏丰粮贸有限公司</div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">913***********A001</div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">待认证</div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell">已配置</div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--default is-link" type="button">
                                <span>查看及配置</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">聊城润田农业发展有限公司</div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">913***********B002</div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">待认证</div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell">已配置</div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--default is-link" type="button">
                                <span>查看及配置</span>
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
      </div>
    </div>
    <div class="el-overlay el-modal-dialog">
      <div class="el-overlay-dialog" role="dialog" aria-label="东昌府宏丰粮贸有限公司 · 聊城东昌府实验收储点">
        <div class="el-dialog">
          <header class="el-dialog__header show-close">
            <span class="el-dialog__title" role="heading">东昌府宏丰粮贸有限公司 · 聊城东昌府实验收储点</span>
            <button class="el-dialog__headerbtn" type="button" aria-label="关闭此对话框" />
          </header>
          <div class="el-dialog__body">
            <div>
              <div class="el-descriptions el-descriptions--default">
                <div class="el-descriptions__body">
                  <table class="el-descriptions__table is-bordered">
                    <tbody>
                      <tr>
                        <td class="el-descriptions__cell el-descriptions__label is-bordered-label">2026 年累计检斤净重</td>
                        <td class="el-descriptions__cell el-descriptions__content is-bordered-content">0 吨</td>
                      </tr>
                      <tr>
                        <td class="el-descriptions__cell el-descriptions__label is-bordered-label">2026 年累计预约车次</td>
                        <td class="el-descriptions__cell el-descriptions__content is-bordered-content">0 车次</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <form class="el-form el-form--default el-form--label-left mt-4">
                <div class="el-form-item el-form-item--default asterisk-right el-form-item--label-left">
                  <label class="el-form-item__label">年度售粮上限（吨）</label>
                  <div class="el-form-item__content">
                    <div class="el-input-number el-input-number--default is-center">
                      <span class="el-input-number__decrease" role="button" aria-label="减少数值" />
                      <span class="el-input-number__increase" role="button" aria-label="增加数值" />
                      <div class="el-input el-input--default">
                        <div class="el-input__wrapper">
                          <input class="el-input__inner" role="spinbutton" type="number" placeholder="不限" aria-label="年度售粮上限（吨）" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="el-form-item el-form-item--default asterisk-right el-form-item--label-left">
                  <label class="el-form-item__label">每日预约车次上限</label>
                  <div class="el-form-item__content">
                    <div class="el-input-number el-input-number--default is-center">
                      <span class="el-input-number__decrease" role="button" aria-label="减少数值" />
                      <span class="el-input-number__increase" role="button" aria-label="增加数值" />
                      <div class="el-input el-input--default">
                        <div class="el-input__wrapper">
                          <input class="el-input__inner" role="spinbutton" type="number" placeholder="不限" aria-label="每日预约车次上限" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="el-form-item el-form-item--default asterisk-right el-form-item--label-left">
                  <div class="el-form-item__content">
                    <span class="el-text el-text--info el-text--small">留空表示不限，已有用量继续累计。</span>
                  </div>
                </div>
              </form>
            </div>
          </div>
          <footer class="el-dialog__footer">
            <button class="el-button el-button--default" type="button">
              <span>关闭</span>
            </button>
            <button class="el-button el-button--primary el-button--default" type="button">
              <span>保存限额</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  </div>
</section>
```
