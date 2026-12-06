# AN-E08 页面上下文

### depot_admin_creator /#/config/announcement
- URL: `http://127.0.0.1:4176/#/config/announcement`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- img
- textbox "搜索标题、来源"
- combobox
- text: 全部状态
- img
- combobox
- text: 全部类型
- img
- button "刷新":
  - img
  - text: 刷新
- button "新建公告":
  - img
  - text: 新建公告
- text: 当前账号可发布范围：聊城东昌府实验收储点
- table:
  - rowgroup:
    - row "标题 类型 收购品种 范围 状态 排序 启用 创建人 创建时间 操作":
      - columnheader "标题"
      - columnheader "类型"
      - columnheader "收购品种"
      - columnheader "范围"
      - columnheader "状态"
      - columnheader "排序"
      - columnheader "启用"
      - columnheader "创建人"
      - columnheader "创建时间"
      - columnheader "操作"
- table:
  - rowgroup:
    - row "V05收储点冬季库容维护通知 服务信息 聊城东昌府实验收储点 草稿 50 是 19900050002 2026-12-06 18:19 详情 编辑 提交审核 删除":
      - cell "V05收储点冬季库容维护通知"
      - cell "服务信息"
      - cell
      - cell "聊城东昌府实验收储点"
      - cell "草稿"
      - cell "50"
      - cell "是"
      - cell "19900050002"
      - cell "2026-12-06 18:19"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
    - row "V05夏粮小麦集中收购公告 收购公告 小麦 聊城东昌府实验收储点 已发布 40 是 19900050001 2026-12-06 18:19 详情 撤回 删除":
      - cell "V05夏粮小麦集中收购公告"
      - cell "收购公告"
      - cell "小麦"
      - cell "聊城东昌府实验收储点"
      - cell "已发布"
      - cell "40"
      - cell "是"
      - cell "19900050001"
      - cell "2026-12-06 18:19"
      - cell "详情 撤回 删除":
        - button "详情"
        - button "撤回"
        - button "删除"
    - row "V05夏粮小麦收购草稿通知 收购公告 小麦 聊城东昌府实验收储点 草稿 30 是 19900050001 2026-12-06 18:19 详情 编辑 提交审核 删除":
      - cell "V05夏粮小麦收购草稿通知"
      - cell "收购公告"
      - cell "小麦"
      - cell "聊城东昌府实验收储点"
      - cell "草稿"
      - cell "30"
      - cell "是"
      - cell "19900050001"
      - cell "2026-12-06 18:19"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
    - row "V05夏粮托市收购政策信息 政策信息 小麦 聊城东昌府实验收储点 已发布 20 是 19900050001 2026-12-06 18:19 详情 撤回 删除":
      - cell "V05夏粮托市收购政策信息"
      - cell "政策信息"
      - cell "小麦"
      - cell "聊城东昌府实验收储点"
      - cell "已发布"
      - cell "20"
      - cell "是"
      - cell "19900050001"
      - cell "2026-12-06 18:19"
      - cell "详情 撤回 删除":
        - button "详情"
        - button "撤回"
        - button "删除"
    - row "V05秋粮玉米集中收购公告 收购公告 玉米 聊城东昌府实验收储点 已发布 10 是 19900050001 2026-12-06 18:19 详情 撤回 删除":
      - cell "V05秋粮玉米集中收购公告"
      - cell "收购公告"
      - cell "玉米"
      - cell "聊城东昌府实验收储点"
      - cell "已发布"
      - cell "10"
      - cell "是"
      - cell "19900050001"
      - cell "2026-12-06 18:19"
      - cell "详情 撤回 删除":
        - button "详情"
        - button "撤回"
        - button "删除"
- text: 共 5 条
- combobox
- text: 10条/页
- img
- button "上一页" [disabled]:
  - img
- list:
  - listitem "第 1 页": "1"
- button "下一页" [disabled]:
  - img
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container">
    <div class="el-card is-never-shadow mb-4">
      <div class="el-card__body">
        <div class="filter-bar">
          <div class="el-input el-input--default el-input--prefix el-input--suffix w-240px!">
            <div class="el-input__wrapper">
              <input class="el-input__inner" type="text" placeholder="搜索标题、来源" />
            </div>
          </div>
          <div class="el-select el-select--default w-140px!">
            <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
              <div class="el-select__selection">
                <div class="el-select__selected-item el-select__input-wrapper is-hidden">
                  <input class="el-select__input is-default" role="combobox" type="text" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-9202-25" readonly />
                </div>
                <div class="el-select__selected-item el-select__placeholder is-transparent">
                  <span>全部状态</span>
                </div>
              </div>
            </div>
          </div>
          <div class="el-select el-select--default w-140px!">
            <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
              <div class="el-select__selection">
                <div class="el-select__selected-item el-select__input-wrapper is-hidden">
                  <input class="el-select__input is-default" role="combobox" type="text" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-9202-31" readonly />
                </div>
                <div class="el-select__selected-item el-select__placeholder is-transparent">
                  <span>全部类型</span>
                </div>
              </div>
            </div>
          </div>
          <button class="el-button el-button--default" type="button">
            <span>刷新</span>
          </button>
          <button class="el-button el-button--primary el-button--default" type="button">
            <span>新建公告</span>
          </button>
        </div>
        <div class="filter-tip"> 当前账号可发布范围：
          <b>聊城东昌府实验收储点</b>
        </div>
      </div>
    </div>
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <div class="el-table--fit el-table--border el-table--scrollable-x el-table--enable-row-transition el-t...">
          <div class="el-table__inner-wrapper">
            <div class="el-table__header-wrapper">
              <table class="el-table__header">
                <thead>
                  <tr>
                    <th class="el-table_1_column_1 is-leaf el-table__cell">
                      <div class="cell">标题</div>
                    </th>
                    <th class="el-table_1_column_2 is-center is-leaf el-table__cell">
                      <div class="cell">类型</div>
                    </th>
                    <th class="el-table_1_column_3 is-center is-leaf el-table__cell">
                      <div class="cell">收购品种</div>
                    </th>
                    <th class="el-table_1_column_4 is-center is-leaf el-table__cell">
                      <div class="cell">范围</div>
                    </th>
                    <th class="el-table_1_column_5 is-center is-leaf el-table__cell">
                      <div class="cell">状态</div>
                    </th>
                    <th class="el-table_1_column_6 is-center is-leaf el-table__cell">
                      <div class="cell">排序</div>
                    </th>
                    <th class="el-table_1_column_7 is-center is-leaf el-table__cell">
                      <div class="cell">启用</div>
                    </th>
                    <th class="el-table_1_column_8 is-center is-leaf el-table__cell">
                      <div class="cell">创建人</div>
                    </th>
                    <th class="el-table_1_column_9 is-center is-leaf el-table__cell">
                      <div class="cell">创建时间</div>
                    </th>
                    <th class="el-table_1_column_10 is-center el-table-fixed-column--right is-first-column is-leaf el-tab...">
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
                            <div class="cell el-tooltip">
                              <a class="el-link el-link--primary is-hover-underline">
                                <span class="el-link__inner">V05收储点冬季库容维护通知</span>
                              </a>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 is-center el-table__cell">
                            <div class="cell">服务信息</div>
                          </td>
                          <td class="el-table_1_column_3 is-center el-table__cell" />
                          <td class="el-table_1_column_4 is-center el-table__cell">
                            <div class="cell el-tooltip">聊城东昌府实验收储点</div>
                          </td>
                          <td class="el-table_1_column_5 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--info el-tag--default el-tag--light">
                                <span class="el-tag__content">草稿</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_6 is-center el-table__cell">
                            <div class="cell">50</div>
                          </td>
                          <td class="el-table_1_column_7 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--small el-tag--light">
                                <span class="el-tag__content">是</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_8 is-center el-table__cell">
                            <div class="cell">19900050002</div>
                          </td>
                          <td class="el-table_1_column_9 is-center el-table__cell">
                            <div class="cell">2026-12-06 18:19</div>
                          </td>
                          <td class="el-table_1_column_10 is-center el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>详情</span>
                              </button>
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>编辑</span>
                              </button>
                              <button class="el-button el-button--warning el-button--small is-link" type="button">
                                <span>提交审核</span>
                              </button>
                              <button class="el-button el-button--danger el-button--small is-link" type="button">
                                <span>删除</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">
                              <a class="el-link el-link--primary is-hover-underline">
                                <span class="el-link__inner">V05夏粮小麦集中收购公告</span>
                              </a>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 is-center el-table__cell">
                            <div class="cell">收购公告</div>
                          </td>
                          <td class="el-table_1_column_3 is-center el-table__cell">
                            <div class="cell">小麦</div>
                          </td>
                          <td class="el-table_1_column_4 is-center el-table__cell">
                            <div class="cell el-tooltip">聊城东昌府实验收储点</div>
                          </td>
                          <td class="el-table_1_column_5 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--default el-tag--light">
                                <span class="el-tag__content">已发布</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_6 is-center el-table__cell">
                            <div class="cell">40</div>
                          </td>
                          <td class="el-table_1_column_7 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--small el-tag--light">
                                <span class="el-tag__content">是</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_8 is-center el-table__cell">
                            <div class="cell">19900050001</div>
                          </td>
                          <td class="el-table_1_column_9 is-center el-table__cell">
                            <div class="cell">2026-12-06 18:19</div>
                          </td>
                          <td class="el-table_1_column_10 is-center el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>详情</span>
                              </button>
                              <button class="el-button el-button--warning el-button--small is-link" type="button">
                                <span>撤回</span>
                              </button>
                              <button class="el-button el-button--danger el-button--small is-link" type="button">
                                <span>删除</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">
                              <a class="el-link el-link--primary is-hover-underline">
                                <span class="el-link__inner">V05夏粮小麦收购草稿通知</span>
                              </a>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 is-center el-table__cell">
                            <div class="cell">收购公告</div>
                          </td>
                          <td class="el-table_1_column_3 is-center el-table__cell">
                            <div class="cell">小麦</div>
                          </td>
<!-- truncated -->
```

### city_admin_reviewer /#/config/announcement
- URL: `http://127.0.0.1:4176/#/config/announcement`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- img
- textbox "搜索标题、来源"
- combobox
- text: 全部状态
- img
- combobox
- text: 全部类型
- img
- button "刷新":
  - img
  - text: 刷新
- button "新建公告":
  - img
  - text: 新建公告
- text: 当前账号可发布范围：聊城东昌府实验收储点
- table:
  - rowgroup:
    - row "标题 类型 收购品种 范围 状态 排序 启用 创建人 创建时间 操作":
      - columnheader "标题"
      - columnheader "类型"
      - columnheader "收购品种"
      - columnheader "范围"
      - columnheader "状态"
      - columnheader "排序"
      - columnheader "启用"
      - columnheader "创建人"
      - columnheader "创建时间"
      - columnheader "操作"
- table:
  - rowgroup:
    - row "V05收储点冬季库容维护通知 服务信息 聊城东昌府实验收储点 草稿 50 是 19900050002 2026-12-06 18:19 详情 编辑 提交审核 删除":
      - cell "V05收储点冬季库容维护通知"
      - cell "服务信息"
      - cell
      - cell "聊城东昌府实验收储点"
      - cell "草稿"
      - cell "50"
      - cell "是"
      - cell "19900050002"
      - cell "2026-12-06 18:19"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
    - row "V05夏粮小麦集中收购公告 收购公告 小麦 聊城东昌府实验收储点 已发布 40 是 19900050001 2026-12-06 18:19 详情 撤回 删除":
      - cell "V05夏粮小麦集中收购公告"
      - cell "收购公告"
      - cell "小麦"
      - cell "聊城东昌府实验收储点"
      - cell "已发布"
      - cell "40"
      - cell "是"
      - cell "19900050001"
      - cell "2026-12-06 18:19"
      - cell "详情 撤回 删除":
        - button "详情"
        - button "撤回"
        - button "删除"
    - row "V05夏粮小麦收购草稿通知 收购公告 小麦 聊城东昌府实验收储点 草稿 30 是 19900050001 2026-12-06 18:19 详情 编辑 提交审核 删除":
      - cell "V05夏粮小麦收购草稿通知"
      - cell "收购公告"
      - cell "小麦"
      - cell "聊城东昌府实验收储点"
      - cell "草稿"
      - cell "30"
      - cell "是"
      - cell "19900050001"
      - cell "2026-12-06 18:19"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
    - row "V05夏粮托市收购政策信息 政策信息 小麦 聊城东昌府实验收储点 已发布 20 是 19900050001 2026-12-06 18:19 详情 撤回 删除":
      - cell "V05夏粮托市收购政策信息"
      - cell "政策信息"
      - cell "小麦"
      - cell "聊城东昌府实验收储点"
      - cell "已发布"
      - cell "20"
      - cell "是"
      - cell "19900050001"
      - cell "2026-12-06 18:19"
      - cell "详情 撤回 删除":
        - button "详情"
        - button "撤回"
        - button "删除"
    - row "V05秋粮玉米集中收购公告 收购公告 玉米 聊城东昌府实验收储点 已发布 10 是 19900050001 2026-12-06 18:19 详情 撤回 删除":
      - cell "V05秋粮玉米集中收购公告"
      - cell "收购公告"
      - cell "玉米"
      - cell "聊城东昌府实验收储点"
      - cell "已发布"
      - cell "10"
      - cell "是"
      - cell "19900050001"
      - cell "2026-12-06 18:19"
      - cell "详情 撤回 删除":
        - button "详情"
        - button "撤回"
        - button "删除"
- text: 共 5 条
- combobox
- text: 10条/页
- img
- button "上一页" [disabled]:
  - img
- list:
  - listitem "第 1 页": "1"
- button "下一页" [disabled]:
  - img
```

#### Simplified Interactive DOM
```html
<section class="layout-content">
  <div class="app-container">
    <div class="el-card is-never-shadow mb-4">
      <div class="el-card__body">
        <div class="filter-bar">
          <div class="el-input el-input--default el-input--prefix el-input--suffix w-240px!">
            <div class="el-input__wrapper">
              <input class="el-input__inner" type="text" placeholder="搜索标题、来源" />
            </div>
          </div>
          <div class="el-select el-select--default w-140px!">
            <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
              <div class="el-select__selection">
                <div class="el-select__selected-item el-select__input-wrapper is-hidden">
                  <input class="el-select__input is-default" role="combobox" type="text" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-2676-25" readonly />
                </div>
                <div class="el-select__selected-item el-select__placeholder is-transparent">
                  <span>全部状态</span>
                </div>
              </div>
            </div>
          </div>
          <div class="el-select el-select--default w-140px!">
            <div class="el-select__wrapper el-tooltip__trigger el-tooltip__trigger">
              <div class="el-select__selection">
                <div class="el-select__selected-item el-select__input-wrapper is-hidden">
                  <input class="el-select__input is-default" role="combobox" type="text" aria-expanded="false" aria-haspopup="listbox" aria-controls="el-id-2676-31" readonly />
                </div>
                <div class="el-select__selected-item el-select__placeholder is-transparent">
                  <span>全部类型</span>
                </div>
              </div>
            </div>
          </div>
          <button class="el-button el-button--default" type="button">
            <span>刷新</span>
          </button>
          <button class="el-button el-button--primary el-button--default" type="button">
            <span>新建公告</span>
          </button>
        </div>
        <div class="filter-tip"> 当前账号可发布范围：
          <b>聊城东昌府实验收储点</b>
        </div>
      </div>
    </div>
    <div class="el-card is-never-shadow">
      <div class="el-card__body">
        <div class="el-table--fit el-table--border el-table--scrollable-x el-table--enable-row-transition el-t...">
          <div class="el-table__inner-wrapper">
            <div class="el-table__header-wrapper">
              <table class="el-table__header">
                <thead>
                  <tr>
                    <th class="el-table_1_column_1 is-leaf el-table__cell">
                      <div class="cell">标题</div>
                    </th>
                    <th class="el-table_1_column_2 is-center is-leaf el-table__cell">
                      <div class="cell">类型</div>
                    </th>
                    <th class="el-table_1_column_3 is-center is-leaf el-table__cell">
                      <div class="cell">收购品种</div>
                    </th>
                    <th class="el-table_1_column_4 is-center is-leaf el-table__cell">
                      <div class="cell">范围</div>
                    </th>
                    <th class="el-table_1_column_5 is-center is-leaf el-table__cell">
                      <div class="cell">状态</div>
                    </th>
                    <th class="el-table_1_column_6 is-center is-leaf el-table__cell">
                      <div class="cell">排序</div>
                    </th>
                    <th class="el-table_1_column_7 is-center is-leaf el-table__cell">
                      <div class="cell">启用</div>
                    </th>
                    <th class="el-table_1_column_8 is-center is-leaf el-table__cell">
                      <div class="cell">创建人</div>
                    </th>
                    <th class="el-table_1_column_9 is-center is-leaf el-table__cell">
                      <div class="cell">创建时间</div>
                    </th>
                    <th class="el-table_1_column_10 is-center el-table-fixed-column--right is-first-column is-leaf el-tab...">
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
                            <div class="cell el-tooltip">
                              <a class="el-link el-link--primary is-hover-underline">
                                <span class="el-link__inner">V05收储点冬季库容维护通知</span>
                              </a>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 is-center el-table__cell">
                            <div class="cell">服务信息</div>
                          </td>
                          <td class="el-table_1_column_3 is-center el-table__cell" />
                          <td class="el-table_1_column_4 is-center el-table__cell">
                            <div class="cell el-tooltip">聊城东昌府实验收储点</div>
                          </td>
                          <td class="el-table_1_column_5 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--info el-tag--default el-tag--light">
                                <span class="el-tag__content">草稿</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_6 is-center el-table__cell">
                            <div class="cell">50</div>
                          </td>
                          <td class="el-table_1_column_7 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--small el-tag--light">
                                <span class="el-tag__content">是</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_8 is-center el-table__cell">
                            <div class="cell">19900050002</div>
                          </td>
                          <td class="el-table_1_column_9 is-center el-table__cell">
                            <div class="cell">2026-12-06 18:19</div>
                          </td>
                          <td class="el-table_1_column_10 is-center el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>详情</span>
                              </button>
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>编辑</span>
                              </button>
                              <button class="el-button el-button--warning el-button--small is-link" type="button">
                                <span>提交审核</span>
                              </button>
                              <button class="el-button el-button--danger el-button--small is-link" type="button">
                                <span>删除</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">
                              <a class="el-link el-link--primary is-hover-underline">
                                <span class="el-link__inner">V05夏粮小麦集中收购公告</span>
                              </a>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 is-center el-table__cell">
                            <div class="cell">收购公告</div>
                          </td>
                          <td class="el-table_1_column_3 is-center el-table__cell">
                            <div class="cell">小麦</div>
                          </td>
                          <td class="el-table_1_column_4 is-center el-table__cell">
                            <div class="cell el-tooltip">聊城东昌府实验收储点</div>
                          </td>
                          <td class="el-table_1_column_5 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--default el-tag--light">
                                <span class="el-tag__content">已发布</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_6 is-center el-table__cell">
                            <div class="cell">40</div>
                          </td>
                          <td class="el-table_1_column_7 is-center el-table__cell">
                            <div class="cell">
                              <span class="el-tag el-tag--success el-tag--small el-tag--light">
                                <span class="el-tag__content">是</span>
                              </span>
                            </div>
                          </td>
                          <td class="el-table_1_column_8 is-center el-table__cell">
                            <div class="cell">19900050001</div>
                          </td>
                          <td class="el-table_1_column_9 is-center el-table__cell">
                            <div class="cell">2026-12-06 18:19</div>
                          </td>
                          <td class="el-table_1_column_10 is-center el-table-fixed-column--right is-first-column el-table__cell">
                            <div class="cell">
                              <button class="el-button el-button--primary el-button--small is-link" type="button">
                                <span>详情</span>
                              </button>
                              <button class="el-button el-button--warning el-button--small is-link" type="button">
                                <span>撤回</span>
                              </button>
                              <button class="el-button el-button--danger el-button--small is-link" type="button">
                                <span>删除</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr class="el-table__row">
                          <td class="el-table_1_column_1 el-table__cell">
                            <div class="cell el-tooltip">
                              <a class="el-link el-link--primary is-hover-underline">
                                <span class="el-link__inner">V05夏粮小麦收购草稿通知</span>
                              </a>
                            </div>
                          </td>
                          <td class="el-table_1_column_2 is-center el-table__cell">
                            <div class="cell">收购公告</div>
                          </td>
                          <td class="el-table_1_column_3 is-center el-table__cell">
                            <div class="cell">小麦</div>
                          </td>
<!-- truncated -->
```
