# AN-E12 页面上下文

角色：depot_admin。合成对象 A / B 依次对应「南仓小麦样品复核安排」「北仓粮情巡查安排」。

### 起始列表 /#/config/announcement
- URL: `http://127.0.0.1:4176/#/config/announcement`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- link "齐爱农后台管理系统":
  - /url: "#/"
  - img
  - text: 齐爱农后台管理系统
- menubar:
  - link "数据大屏":
    - /url: "#/analysis/screen"
    - menuitem "数据大屏"
  - menuitem "业务办理":
    - text: 业务办理
    - img
  - menuitem "库点配置" [expanded]:
    - text: 库点配置
    - img
    - menu:
      - link "公告管理":
        - /url: "#/config/announcement"
        - menuitem "公告管理"
      - link "收购网点":
        - /url: "#/config/station"
        - menuitem "收购网点"
      - link "打卡规则":
        - /url: "#/config/checkin-rules"
        - menuitem "打卡规则"
      - link "摄像头配置":
        - /url: "#/config/cameras"
        - menuitem "摄像头配置"
  - menuitem "人员权限":
    - text: 人员权限
    - img
- navigation "面包屑":
  - link "库点配置"
  - text: /
  - link "公告管理"
- button "打开搜索面板": 搜索菜单 Ctrl K
- button "[合成账号已隐去]"
- text: 数据大屏 公告管理
- button "刷新当前":
  - img
- button "内容全屏"
- button "页签操作":
  - img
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
- text: 当前账号可发布范围：东昌府区运河粮库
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
    - row "北仓粮情巡查安排 服务信息 东昌府区运河粮库 草稿 0 是 [合成账号已隐去] 2026-12-07 09:21 详情 编辑 提交审核 删除":
      - cell "北仓粮情巡查安排"
      - cell "服务信息"
      - cell
      - cell "东昌府区运河粮库"
      - cell "草稿"
      - cell "0"
      - cell "是"
      - cell "[合成账号已隐去]"
      - cell "2026-12-07 09:21"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
    - row "南仓小麦样品复核安排 服务信息 东昌府区运河粮库 草稿 0 是 [合成账号已隐去] 2026-12-07 09:21 详情 编辑 提交审核 删除":
      - cell "南仓小麦样品复核安排"
      - cell "服务信息"
      - cell
      - cell "东昌府区运河粮库"
      - cell "草稿"
      - cell "0"
      - cell "是"
      - cell "[合成账号已隐去]"
      - cell "2026-12-07 09:21"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
    - row "V05-E14 测试公告 收购公告 东昌府区运河粮库 草稿 0 是 [合成账号已隐去] 2026-12-07 01:30 详情 编辑 提交审核 删除":
      - cell "V05-E14 测试公告"
      - cell "收购公告"
      - cell
      - cell "东昌府区运河粮库"
      - cell "草稿"
      - cell "0"
      - cell "是"
      - cell "[合成账号已隐去]"
      - cell "2026-12-07 01:30"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
    - row "冬季收购车辆进库指引 服务信息 新渠粮食收储库 草稿 0 是 3715991 2026-12-01 19:24 详情 编辑 提交审核 删除":
      - cell "冬季收购车辆进库指引"
      - cell "服务信息"
      - cell
      - cell "新渠粮食收储库"
      - cell "草稿"
      - cell "0"
      - cell "是"
      - cell "3715991"
      - cell "2026-12-01 19:24"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
    - row "入库安全须知 服务信息 新渠粮食收储库 草稿 0 是 3715991 2026-11-30 21:37 详情 编辑 提交审核 删除":
      - cell "入库安全须知"
      - cell "服务信息"
      - cell
      - cell "新渠粮食收储库"
      - cell "草稿"
      - cell "0"
      - cell "是"
      - cell "3715991"
      - cell "2026-11-30 21:37"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
    - row "秋粮收购安排 服务信息 新渠粮食收储库 草稿 0 是 3715991 2026-11-30 21:37 详情 编辑 提交审核 删除":
      - cell "秋粮收购安排"
      - cell "服务信息"
      - cell
      - cell "新渠粮食收储库"
      - cell "草稿"
      - cell "0"
      - cell "是"
      - cell "3715991"
      - cell "2026-11-30 21:37"
      - cell "详情 编辑 提交审核 删除":
        - button "详情"
        - button "编辑"
        - button "提交审核"
        - button "删除"
- text: 共 6 条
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
<body>
  <div id="app">
    <div class="wh-full">
      <div class="layout-wrapper">
        <div class="layout-root is-sidebar-open layout--left">
          <div class="layout-sidebar">
            <div class="has-logo layout-sidebar__inner">
              <div class="layout-logo">
                <a class="wh-full flex-center">
                  <span class="layout-logo__title">齐爱农后台管理系统</span>
                </a>
              </div>
              <div class="el-scrollbar">
                <div class="el-scrollbar__wrap el-scrollbar__wrap--hidden-default">
                  <div class="el-scrollbar__view">
                    <ul class="el-menu el-menu--vertical" role="menubar">
                      <a>
                        <li class="el-menu-item submenu-title-noDropdown" role="menuitem">
                          <span class="ml-1">数据大屏</span>
                        </li>
                      </a>
                      <li class="el-sub-menu" role="menuitem" aria-expanded="false">
                        <div class="el-sub-menu__title">
                          <span class="ml-1">业务办理</span>
                        </div>
                      </li>
                      <li class="el-sub-menu is-active is-opened has-active-child" role="menuitem" aria-expanded="true">
                        <div class="el-sub-menu__title">
                          <span class="ml-1">库点配置</span>
                        </div>
                        <ul class="el-menu el-menu--inline" role="menu">
                          <a class="router-link-active router-link-exact-active">
                            <li class="el-menu-item is-active" role="menuitem">
                              <span class="ml-1">公告管理</span>
                            </li>
                          </a>
                          <a>
                            <li class="el-menu-item" role="menuitem">
                              <span class="ml-1">收购网点</span>
                            </li>
                          </a>
                          <a>
                            <li class="el-menu-item" role="menuitem">
                              <span class="ml-1">打卡规则</span>
                            </li>
                          </a>
                          <a>
                            <li class="el-menu-item" role="menuitem">
                              <span class="ml-1">摄像头配置</span>
                            </li>
                          </a>
                        </ul>
                      </li>
                      <li class="el-sub-menu" role="menuitem" aria-expanded="false">
                        <div class="el-sub-menu__title">
                          <span class="ml-1">人员权限</span>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="layout-main">
            <div class="layout-navbar">
              <div class="flex-y-center">
                <div class="el-breadcrumb flex-y-center" role="navigation" aria-label="面包屑">
                  <span class="el-breadcrumb__item">
                    <span class="el-breadcrumb__inner" role="link">
                      <a>库点配置</a>
                    </span>
                    <span class="el-breadcrumb__separator" role="presentation">/</span>
                  </span>
                  <span class="el-breadcrumb__item">
                    <span class="el-breadcrumb__inner" role="link">
                      <span class="color-gray-400">公告管理</span>
                    </span>
                  </span>
                </div>
              </div>
              <div class="layout-navbar__actions">
                <div class="layout-toolbar layout-toolbar--dark">
                  <div class="layout-toolbar__item layout-toolbar__item--search">
                    <div class="command-palette-trigger" role="button" aria-label="打开搜索面板">
                      <div class="command-palette-trigger__left">
                        <span class="command-palette-trigger__text">搜索菜单</span>
                      </div>
                      <kbd class="command-palette-trigger__kbd">Ctrl K</kbd>
                    </div>
                  </div>
                  <div class="layout-toolbar__item layout-toolbar__item--profile">
                    <div class="el-dropdown">
                      <div class="layout-user el-tooltip__trigger el-tooltip__trigger" role="button" aria-expanded="false" aria-haspopup="menu" aria-controls="el-id-1030-13">
                        <span class="layout-user__name">[合成账号已隐去]</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="layout-tabs layout-tabs--card">
              <div class="el-scrollbar layout-tabs__scroll">
                <div class="el-scrollbar__wrap el-scrollbar__wrap--hidden-default">
                  <div class="el-scrollbar__view">
                    <div class="layout-tabs__list">
                      <div class="layout-tabs__item">
                        <span class="layout-tabs__item-text">数据大屏</span>
                      </div>
                      <div class="layout-tabs__item is-active">
                        <span class="layout-tabs__item-text">公告管理</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="layout-tabs__actions">
                <button class="layout-tabs__action" type="button" aria-label="刷新当前" />
                <button class="layout-tabs__action" type="button" aria-label="内容全屏" />
                <div class="el-dropdown">
<!-- truncated -->
```

### 公告编辑弹窗
- URL: `http://127.0.0.1:4176/#/config/announcement`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- dialog "编辑公告":
  - heading "编辑公告" [level=2]
  - button "关闭此对话框":
    - img
  - text: "* 公告标题"
  - textbox "* 公告标题":
    - /placeholder: 请输入公告标题
    - text: 南仓小麦样品复核安排
  - text: 10 / 256 公告类型
  - radiogroup "公告类型":
    - radio "收购公告"
    - text: 收购公告
    - radio "政策信息"
    - text: 政策信息
    - radio "拍卖信息"
    - text: 拍卖信息
    - radio "服务信息" [checked]
    - text: 服务信息
  - group "作用范围": 作用范围 东昌府区运河粮库 范围由账号角色决定，创建后不可修改
  - text: "* 公告内容"
  - textbox "* 公告内容":
    - /placeholder: 请输入公告正文，支持换行
    - text: 本周三上午复核南仓小麦留样，复核记录提交质检室。
  - text: 信息来源
  - textbox "信息来源":
    - /placeholder: 如：中储粮聊城直属库
    - text: 东昌府区运河粮库
  - text: 来源地址
  - textbox "来源地址":
    - /placeholder: 选填，需为完整链接
  - text: 生效时段
  - img
  - combobox "生效时段"
  - text: 至
  - combobox "失效时间"
  - text: 排序权重
  - button "减少数值":
    - img
  - button "增加数值":
    - img
  - spinbutton "排序权重": "0"
  - text: 数值越大越靠前 是否启用
  - switch "是否启用" [checked]
  - button "取消"
  - button "保存"
```

#### Simplified Interactive DOM
```html
<div class="el-overlay-dialog" role="dialog" aria-label="编辑公告">
  <div class="el-dialog">
    <header class="el-dialog__header show-close">
      <span class="el-dialog__title" role="heading">编辑公告</span>
      <button class="el-dialog__headerbtn" type="button" aria-label="关闭此对话框" />
    </header>
    <div class="el-dialog__body">
      <form class="el-form el-form--default el-form--label-right">
        <div class="el-form-item el-form-item--default is-required asterisk-left el-form-item--label-right">
          <label class="el-form-item__label">公告标题</label>
          <div class="el-form-item__content">
            <div class="el-input el-input--default">
              <div class="el-input__wrapper">
                <input class="el-input__inner" type="text" placeholder="请输入公告标题" />
                <span class="el-input__suffix">
                  <span class="el-input__suffix-inner">
                    <span class="el-input__count">
                      <span class="el-input__count-inner">10 / 256</span>
                    </span>
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
          <label class="el-form-item__label">公告类型</label>
          <div class="el-form-item__content">
            <div class="el-radio-group" role="radiogroup" aria-labelledby="el-id-1030-52">
              <label class="el-radio el-radio--default">
                <span class="el-radio__input">
                  <input class="el-radio__original" type="radio" name="el-id-1030-53" />
                </span>
                <span class="el-radio__label">收购公告</span>
              </label>
              <label class="el-radio el-radio--default">
                <span class="el-radio__input">
                  <input class="el-radio__original" type="radio" name="el-id-1030-53" />
                </span>
                <span class="el-radio__label">政策信息</span>
              </label>
              <label class="el-radio el-radio--default">
                <span class="el-radio__input">
                  <input class="el-radio__original" type="radio" name="el-id-1030-53" />
                </span>
                <span class="el-radio__label">拍卖信息</span>
              </label>
              <label class="el-radio is-checked el-radio--default">
                <span class="el-radio__input is-checked">
                  <input class="el-radio__original" type="radio" name="el-id-1030-53" />
                </span>
                <span class="el-radio__label">服务信息</span>
              </label>
            </div>
          </div>
        </div>
        <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right" role="group" aria-labelledby="el-id-1030-54">
          <div class="el-form-item__label">作用范围</div>
          <div class="el-form-item__content">
            <span class="el-tag el-tag--info el-tag--default el-tag--light">
              <span class="el-tag__content">东昌府区运河粮库</span>
            </span>
            <span class="form-tip">范围由账号角色决定，创建后不可修改</span>
          </div>
        </div>
        <div class="el-form-item el-form-item--default is-required asterisk-left el-form-item--label-right">
          <label class="el-form-item__label">公告内容</label>
          <div class="el-form-item__content">
            <div class="el-textarea el-input--default">
              <textarea class="el-textarea__inner" placeholder="请输入公告正文，支持换行" />
            </div>
          </div>
        </div>
        <div class="el-row">
          <div class="el-col el-col-12 is-guttered">
            <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
              <label class="el-form-item__label">信息来源</label>
              <div class="el-form-item__content">
                <div class="el-input el-input--default">
                  <div class="el-input__wrapper">
                    <input class="el-input__inner" type="text" placeholder="如：中储粮聊城直属库" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="el-col el-col-12 is-guttered">
            <div class="el-form-item el-form-item--default asterisk-left el-form-item--label-right">
              <label class="el-form-item__label">来源地址</label>
              <div class="el-form-item__content">
<!-- truncated -->
```
