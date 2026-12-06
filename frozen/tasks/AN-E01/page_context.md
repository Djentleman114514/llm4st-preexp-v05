# AN-E01 页面上下文

### anonymous /#/login
- URL: `http://127.0.0.1:4176/#/login`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- button:
  - img
- img
- text: 齐爱农后台管理系统
- heading "首个粮食交易AI智能体" [level=1]
- paragraph: 覆盖预约放号、门岗核验、扦样质检、检斤入仓的全流程管理，让每一车粮食都有迹可循。
- text: 全程留痕
- img
- text: 排队高效 数据可视
- heading "欢迎回来" [level=2]
- paragraph: 请使用管理员账号登录
- img
- textbox "用户名"
- img
- textbox "密码"
- checkbox "记住我"
- text: 记住我
- button "登录"
- text: 中储粮齐爱农平台
```

#### Simplified Interactive DOM
```html
<body>
  <div id="app">
    <div class="wh-full">
      <div class="login-page">
        <div class="login-toolbar">
          <div class="el-dropdown">
            <i class="el-icon el-tooltip__trigger" role="button" aria-expanded="false" aria-haspopup="menu" aria-controls="el-id-7634-1" />
          </div>
        </div>
        <div class="login-layout">
          <div class="login-brand">
            <div class="login-brand__header">
              <div class="login-brand__identity">
                <span class="login-brand__name">齐爱农后台管理系统</span>
              </div>
            </div>
            <div class="login-brand__hero">
              <div class="login-brand__main">
                <h1 class="login-brand__title">首个粮食交易AI智能体</h1>
                <p class="login-brand__desc">覆盖预约放号、门岗核验、扦样质检、检斤入仓的全流程管理，让每一车粮食都有迹可循。</p>
              </div>
              <div class="login-brand__features">
                <div class="login-brand__feature">
                  <span class="login-brand__feature-text">全程留痕</span>
                </div>
                <div class="login-brand__feature">
                  <span class="login-brand__feature-text">排队高效</span>
                </div>
                <div class="login-brand__feature">
                  <span class="login-brand__feature-text">数据可视</span>
                </div>
              </div>
            </div>
          </div>
          <div class="login-card">
            <div class="login-card__inner">
              <div class="login-card__form">
                <h2 class="login-card__title">欢迎回来</h2>
                <p class="login-card__desc">请使用管理员账号登录</p>
                <form class="el-form el-form--large el-form--label-right">
                  <div class="el-form-item el-form-item--large is-required asterisk-left el-form-item--label-right">
                    <div class="el-form-item__content">
                      <div class="el-input el-input--large el-input--prefix">
                        <div class="el-input__wrapper">
                          <input class="el-input__inner" type="text" placeholder="用户名" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="el-form-item el-form-item--large is-required asterisk-left el-form-item--label-right el-to...">
                    <div class="el-form-item__content">
                      <div class="el-input el-input--large el-input--prefix el-input--suffix">
                        <div class="el-input__wrapper">
                          <input class="el-input__inner" type="password" placeholder="密码" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="login-options">
                    <label class="el-checkbox el-checkbox--large">
                      <span class="el-checkbox__input">
                        <input class="el-checkbox__original" type="checkbox" />
                      </span>
                      <span class="el-checkbox__label">记住我</span>
                    </label>
                  </div>
                  <button class="el-button el-button--primary el-button--large login-btn" type="button">
                    <span>登录</span>
                  </button>
                </form>
              </div>
            </div>
            <div class="login-footer">中储粮齐爱农平台</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
```

### anonymous 登录页 · 停用账号提交失败后的提示
- URL: `http://127.0.0.1:4176/#/login`
- Title: `齐爱农后台管理系统`

#### Accessibility Snapshot (ARIA)
```yaml
- button:
  - img
- img
- text: 齐爱农后台管理系统
- heading "首个粮食交易AI智能体" [level=1]
- paragraph: 覆盖预约放号、门岗核验、扦样质检、检斤入仓的全流程管理，让每一车粮食都有迹可循。
- text: 全程留痕
- img
- text: 排队高效 数据可视
- heading "欢迎回来" [level=2]
- paragraph: 请使用管理员账号登录
- img
- textbox "用户名": "13900000002"
- img
- textbox "密码": ***REDACTED***
- img
- checkbox "记住我"
- text: 记住我
- button "登录"
- text: 中储粮齐爱农平台
```

#### Simplified Interactive DOM
```html
<body>
  <div id="app">
    <div class="wh-full">
      <div class="login-page">
        <div class="login-toolbar">
          <div class="el-dropdown">
            <i class="el-icon el-tooltip__trigger" role="button" aria-expanded="false" aria-haspopup="menu" aria-controls="el-id-7951-1" />
          </div>
        </div>
        <div class="login-layout">
          <div class="login-brand">
            <div class="login-brand__header">
              <div class="login-brand__identity">
                <span class="login-brand__name">齐爱农后台管理系统</span>
              </div>
            </div>
            <div class="login-brand__hero">
              <div class="login-brand__main">
                <h1 class="login-brand__title">首个粮食交易AI智能体</h1>
                <p class="login-brand__desc">覆盖预约放号、门岗核验、扦样质检、检斤入仓的全流程管理，让每一车粮食都有迹可循。</p>
              </div>
              <div class="login-brand__features">
                <div class="login-brand__feature">
                  <span class="login-brand__feature-text">全程留痕</span>
                </div>
                <div class="login-brand__feature">
                  <span class="login-brand__feature-text">排队高效</span>
                </div>
                <div class="login-brand__feature">
                  <span class="login-brand__feature-text">数据可视</span>
                </div>
              </div>
            </div>
          </div>
          <div class="login-card">
            <div class="login-card__inner">
              <div class="login-card__form">
                <h2 class="login-card__title">欢迎回来</h2>
                <p class="login-card__desc">请使用管理员账号登录</p>
                <form class="el-form el-form--large el-form--label-right">
                  <div class="el-form-item el-form-item--large is-success is-required asterisk-left el-form-item--label-...">
                    <div class="el-form-item__content">
                      <div class="el-input el-input--large el-input--prefix">
                        <div class="el-input__wrapper">
                          <input class="el-input__inner" type="text" placeholder="用户名" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="el-form-item el-form-item--large is-success is-required asterisk-left el-form-item--label-...">
                    <div class="el-form-item__content">
                      <div class="el-input el-input--large el-input--prefix el-input--suffix">
                        <div class="el-input__wrapper">
                          <input class="el-input__inner" type="password" placeholder="密码" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="login-options">
                    <label class="el-checkbox el-checkbox--large">
                      <span class="el-checkbox__input">
                        <input class="el-checkbox__original" type="checkbox" />
                      </span>
                      <span class="el-checkbox__label">记住我</span>
                    </label>
                  </div>
                  <button class="el-button el-button--primary el-button--large login-btn" type="button">
                    <span>登录</span>
                  </button>
                </form>
              </div>
            </div>
            <div class="login-footer">中储粮齐爱农平台</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
```
