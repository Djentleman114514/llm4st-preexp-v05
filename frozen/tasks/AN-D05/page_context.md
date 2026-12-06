# AN-D05 页面上下文

### depot_admin /#/personnel/staff
- URL: `http://127.0.0.1:4176/#/personnel/staff`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- img
- textbox "搜索姓名、手机号或账号"
- combobox
- text: 岗位
- img
- button "查询"
- button "重置"
- button "新增员工":
  - img
  - text: 新增员工
- table:
  - rowgroup:
    - row "姓名 手机号 / 账号 岗位 所属收储点 注册时间 操作":
      - columnheader "姓名"
      - columnheader "手机号 / 账号"
      - columnheader "岗位"
      - columnheader "所属收储点"
      - columnheader "注册时间"
      - columnheader "操作"
- table:
  - rowgroup:
    - row "孙立军 19900050004 登记员 聊城东昌府实验收储点 2026/12/6 编辑 删除":
      - cell "孙立军"
      - cell "19900050004"
      - cell "登记员"
      - cell "聊城东昌府实验收储点"
      - cell "2026/12/6"
      - cell "编辑 删除":
        - button "编辑"
        - button "删除"
    - row "王强峰 19900050104 扦样员 聊城东昌府实验收储点 2026/12/6 编辑 删除":
      - cell "王强峰"
      - cell "19900050104"
      - cell "扦样员"
      - cell "聊城东昌府实验收储点"
      - cell "2026/12/6"
      - cell "编辑 删除":
        - button "编辑"
        - button "删除"
    - row "李华伟 19900050103 登记员 聊城东昌府实验收储点 2026/12/6 编辑 删除":
      - cell "李华伟"
      - cell "19900050103"
      - cell "登记员"
      - cell "聊城东昌府实验收储点"
      - cell "2026/12/6"
      - cell "编辑 删除":
        - button "编辑"
        - button "删除"
    - row "张明涛 19900050102 打卡员 聊城东昌府实验收储点 2026/12/6 编辑 删除":
      - cell "张明涛"
      - cell "19900050102"
      - cell "打卡员"
      - cell "聊城东昌府实验收储点"
      - cell "2026/12/6"
      - cell "编辑 删除":
        - button "编辑"
        - button "删除"
    - row "张明远 19900050101 登记员 聊城东昌府实验收储点 2026/12/6 编辑 删除":
      - cell "张明远"
      - cell "19900050101"
      - cell "登记员"
      - cell "聊城东昌府实验收储点"
      - cell "2026/12/6"
      - cell "编辑 删除":
        - button "编辑"
        - button "删除"
- text: 共 5 条
- combobox
- text: 20条/页
- img
- button "上一页" [disabled]:
  - img
- list:
  - listitem "第 1 页": "1"
- button "下一页" [disabled]:
  - img
- text: 前往
- spinbutton "页": "1"
- text: 页
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container staff-page">
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <div class="staff-search">
          <div class="staff-search__filters">
            <div class="el-input el-input--default el-input--prefix el-input--suffix staff-search__input">
              <div class="el-input__wrapper">
                <input class="el-input__inner" type="text" placeholder="搜索姓名、手机号或账号" />
              </div>
            </div>
            <div class="el-select el-select--default w-40">
              <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
                <div class="el-select__selection">
                  <div class="el-select__selected-item el-select__input-wrapper is-hidden">
                    <input class="el-select__input is-default" role="combobox" type="text" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-9346-25" readonly />
                  </div>
                  <div class="el-select__selected-item el-select__placeholder is-transparent">
                    <span>岗位</span>
                  </div>
                </div>
              </div>
            </div>
            <button class="el-button el-button--default" type="button">
              <span>查询</span>
            </button>
            <button class="el-button el-button--default" type="button">
              <span>重置</span>
            </button>
          </div>
          <button class="el-button el-button--primary el-button--default" type="button">
            <span>新增员工</span>
          </button>
        </div>
        <div class="el-table--fit el-table--striped el-table--border el-table--enable-row-transition el-table-...">
          <div class="el-table__inner-wrapper">
            <div class="el-table__header-wrapper">
              <table class="el-table__header">
                <thead>
                  <tr>
                    <th class="el-table_1_column_1 is-leaf el-table__cell">
                      <div class="cell">姓名</div>
                    </th>
                    <th class="el-table_1_column_2 is-leaf el-table__cell">
                      <div class="cell">手机号 / 账号</div>
                    </th>
                    <th class="el-table_1_column_3 is-leaf el-table__cell">
                      <div class="cell">岗位</div>
                    </th>
                    <th class="el-table_1_column_4 is-leaf el-table__cell">
                      <div class="cell">所属收储点</div>
                    </th>
                    <th class="el-table_1_column_5 is-leaf el-table__cell">
                      <div class="cell">注册时间</div>
                    </th>
                    <th class="el-table_1_column_6 el-table-fixed-column--right is-first-column is-leaf el-table__cell">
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
                            <div class="cell">
                              <span>孙立军</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">
                              <div>19900050004</div>
                            </div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--primary el-tag--small el-tag--light mr-1 mb-1">
                                <span class="el-tag__content">登记员</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell el-tooltip">
                              <span>聊城东昌府实验收储点</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">2026/12/6</div>
                          </td>
                          <td class="el-table_1_column_6 el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>编辑</span>
                              </button>
                              <button class="el-button el-button--danger el-button--small is-link" type="button">
                                <span>删除</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row el-table__row--striped">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell">
                              <span>王强峰</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">
                              <div>19900050104</div>
                            </div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--primary el-tag--small el-tag--light mr-1 mb-1">
                                <span class="el-tag__content">扦样员</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell el-tooltip">
                              <span>聊城东昌府实验收储点</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">2026/12/6</div>
                          </td>
                          <td class="el-table_1_column_6 el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>编辑</span>
                              </button>
                              <button class="el-button el-button--danger el-button--small is-link" type="button">
                                <span>删除</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell">
                              <span>李华伟</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">
                              <div>19900050103</div>
                            </div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--primary el-tag--small el-tag--light mr-1 mb-1">
                                <span class="el-tag__content">登记员</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell el-tooltip">
                              <span>聊城东昌府实验收储点</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">2026/12/6</div>
                          </td>
                          <td class="el-table_1_column_6 el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>编辑</span>
                              </button>
                              <button class="el-button el-button--danger el-button--small is-link" type="button">
                                <span>删除</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row el-table__row--striped">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell">
                              <span>张明涛</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">
                              <div>19900050102</div>
                            </div>
                          </td>
                          <td class="el-table_1_column_3 el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--primary el-tag--small el-tag--light mr-1 mb-1">
                                <span class="el-tag__content">打卡员</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_4 el-table__cell">
                            <div class="cell el-tooltip">
                              <span>聊城东昌府实验收储点</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_5 el-table__cell">
                            <div class="cell">2026/12/6</div>
                          </td>
                          <td class="el-table_1_column_6 el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>编辑</span>
                              </button>
                              <button class="el-button el-button--danger el-button--small is-link" type="button">
                                <span>删除</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell">
                              <span>张明远</span>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 el-table__cell">
                            <div class="cell">
                              <div>19900050101</div>
                            </div>
                          </td>
<!-- truncated -->
```
