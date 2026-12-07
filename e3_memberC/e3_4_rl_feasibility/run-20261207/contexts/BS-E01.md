### Page Template 评论区
- URL: `http://127.0.0.1:4180/books/book/page/page-template`
- Title: `Page Template | BookStack`

#### Accessibility Snapshot (ARIA)
```yaml
- region "Comments":
  - heading "5 Comments" [level=5]
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#1":
    - /url: "#comment1"
  - paragraph: Comment
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#3":
    - /url: "#comment3"
  - paragraph: Reply
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#4":
    - /url: "#comment4"
  - paragraph: Reply
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#5":
    - /url: "#comment5"
  - paragraph: Reply
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#2":
    - /url: "#comment2"
  - paragraph: Comment
  - button "Add Comment"
```

#### Simplified Interactive DOM
```html
<section class="comments-list" aria-label="Comments">
  <div class="grid half left-focus v-center no-row-gap">
    <h5>5 Comments</h5>
  </div>
  <div class="comment-container">
    <div class="comment-branch">
      <div class="mb-m">
        <div id="comment1" class="comment-box">
          <div class="header">
            <div class="flex-container-row wrap items-center gap-x-xs">
              <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                <a>Admin</a>
                <span>commented</span>
              </div>
              <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                <div class="actions mr-s">
                  <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                  <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                  <div class="dropdown-container">
                    <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                  </div>
                  <span class="text-muted">•</span>
                </div>
                <a class="bold text-muted text-small">#1</a>
              </div>
            </div>
          </div>
          <div class="content">
            <p>Comment</p>
          </div>
        </div>
      </div>
      <div class="flex-container-row">
        <div class="comment-branch-children flex">
          <div class="comment-branch">
            <div class="mb-m">
              <div id="comment3" class="comment-box">
                <div class="header">
                  <div class="flex-container-row wrap items-center gap-x-xs">
                    <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                      <a>Admin</a>
                      <span>commented</span>
                    </div>
                    <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                      <div class="actions mr-s">
                        <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                        <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                        <div class="dropdown-container">
                          <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                        </div>
                        <span class="text-muted">•</span>
                      </div>
                      <a class="bold text-muted text-small">#3</a>
                    </div>
                  </div>
                </div>
                <div class="content">
                  <p>Reply</p>
                </div>
              </div>
            </div>
            <div class="flex-container-row">
              <div class="comment-branch-children flex">
                <div class="comment-branch">
                  <div class="mb-m">
                    <div id="comment4" class="comment-box">
                      <div class="header">
                        <div class="flex-container-row wrap items-center gap-x-xs">
                          <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                            <a>Admin</a>
                            <span>commented</span>
                          </div>
                          <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                            <div class="actions mr-s">
                              <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                              <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                              <div class="dropdown-container">
                                <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                              </div>
                              <span class="text-muted">•</span>
                            </div>
                            <a class="bold text-muted text-small">#4</a>
                          </div>
                        </div>
                      </div>
                      <div class="content">
                        <p>Reply</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="comment-branch">
                  <div class="mb-m">
                    <div id="comment5" class="comment-box">
                      <div class="header">
                        <div class="flex-container-row wrap items-center gap-x-xs">
                          <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                            <a>Admin</a>
                            <span>commented</span>
                          </div>
                          <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                            <div class="actions mr-s">
                              <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                              <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                              <div class="dropdown-container">
                                <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                              </div>
                              <span class="text-muted">•</span>
                            </div>
                            <a class="bold text-muted text-small">#5</a>
                          </div>
                        </div>
                      </div>
                      <div class="content">
                        <p>Reply</p>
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
    <div class="comment-branch">
      <div class="mb-m">
        <div id="comment2" class="comment-box">
          <div class="header">
            <div class="flex-container-row wrap items-center gap-x-xs">
              <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                <a>Admin</a>
                <span>commented</span>
              </div>
              <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                <div class="actions mr-s">
                  <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                  <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                  <div class="dropdown-container">
                    <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                  </div>
                  <span class="text-muted">•</span>
                </div>
                <a class="bold text-muted text-small">#2</a>
              </div>
            </div>
          </div>
          <div class="content">
            <p>Comment</p>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="text-right">
    <button class="button outline" type="button">Add Comment</button>
  </div>
</section>
```

### 打开评论编辑器
- URL: `http://127.0.0.1:4180/books/book/page/page-template`
- Title: `Page Template | BookStack`

#### Accessibility Snapshot (ARIA)
```yaml
- region "Comments":
  - heading "5 Comments" [level=5]
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#1":
    - /url: "#comment1"
  - paragraph: Comment
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#3":
    - /url: "#comment3"
  - paragraph: Reply
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#4":
    - /url: "#comment4"
  - paragraph: Reply
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#5":
    - /url: "#comment5"
  - paragraph: Reply
  - img "Admin"
  - link "Admin":
    - /url: http://127.0.0.1:4180/user/admin
  - text: commented
  - button "Reply"
  - button "Edit"
  - button "Delete"
  - text: •
  - link "#2":
    - /url: "#comment2"
  - paragraph: Comment
  - text: New Comment
  - application:
    - group:
      - group:
        - toolbar:
          - button "Bold":
            - img
          - button "Italic":
            - img
          - button "Insert/edit link":
            - img
          - button "Bullet list":
            - img
          - button "Numbered list":
            - img
    - iframe
  - button "Cancel"
  - button "Save Comment"
```

#### Simplified Interactive DOM
```html
<section class="comments-list" aria-label="Comments">
  <div class="grid half left-focus v-center no-row-gap">
    <h5>5 Comments</h5>
  </div>
  <div class="comment-container">
    <div class="comment-branch">
      <div class="mb-m">
        <div id="comment1" class="comment-box">
          <div class="header">
            <div class="flex-container-row wrap items-center gap-x-xs">
              <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                <a>Admin</a>
                <span>commented</span>
              </div>
              <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                <div class="actions mr-s">
                  <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                  <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                  <div class="dropdown-container">
                    <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                  </div>
                  <span class="text-muted">•</span>
                </div>
                <a class="bold text-muted text-small">#1</a>
              </div>
            </div>
          </div>
          <div class="content">
            <p>Comment</p>
          </div>
        </div>
      </div>
      <div class="flex-container-row">
        <div class="comment-branch-children flex">
          <div class="comment-branch">
            <div class="mb-m">
              <div id="comment3" class="comment-box">
                <div class="header">
                  <div class="flex-container-row wrap items-center gap-x-xs">
                    <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                      <a>Admin</a>
                      <span>commented</span>
                    </div>
                    <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                      <div class="actions mr-s">
                        <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                        <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                        <div class="dropdown-container">
                          <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                        </div>
                        <span class="text-muted">•</span>
                      </div>
                      <a class="bold text-muted text-small">#3</a>
                    </div>
                  </div>
                </div>
                <div class="content">
                  <p>Reply</p>
                </div>
              </div>
            </div>
            <div class="flex-container-row">
              <div class="comment-branch-children flex">
                <div class="comment-branch">
                  <div class="mb-m">
                    <div id="comment4" class="comment-box">
                      <div class="header">
                        <div class="flex-container-row wrap items-center gap-x-xs">
                          <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                            <a>Admin</a>
                            <span>commented</span>
                          </div>
                          <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                            <div class="actions mr-s">
                              <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                              <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                              <div class="dropdown-container">
                                <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                              </div>
                              <span class="text-muted">•</span>
                            </div>
                            <a class="bold text-muted text-small">#4</a>
                          </div>
                        </div>
                      </div>
                      <div class="content">
                        <p>Reply</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="comment-branch">
                  <div class="mb-m">
                    <div id="comment5" class="comment-box">
                      <div class="header">
                        <div class="flex-container-row wrap items-center gap-x-xs">
                          <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                            <a>Admin</a>
                            <span>commented</span>
                          </div>
                          <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                            <div class="actions mr-s">
                              <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                              <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                              <div class="dropdown-container">
                                <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                              </div>
                              <span class="text-muted">•</span>
                            </div>
                            <a class="bold text-muted text-small">#5</a>
                          </div>
                        </div>
                      </div>
                      <div class="content">
                        <p>Reply</p>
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
    <div class="comment-branch">
      <div class="mb-m">
        <div id="comment2" class="comment-box">
          <div class="header">
            <div class="flex-container-row wrap items-center gap-x-xs">
              <div class="meta text-muted flex-container-row wrap items-center flex text-small">
                <a>Admin</a>
                <span>commented</span>
              </div>
              <div class="right-meta flex-container-row justify-flex-end items-center px-s">
                <div class="actions mr-s">
                  <button class="text-button text-muted hover-underline text-small p-xs" type="button">Reply</button>
                  <button class="text-button text-muted hover-underline text-small p-xs" type="button">Edit</button>
                  <div class="dropdown-container">
                    <button class="text-button text-muted hover-underline text-small p-xs" type="button" aria-expanded="false" aria-haspopup="true">Delete</button>
                  </div>
                  <span class="text-muted">•</span>
                </div>
                <a class="bold text-muted text-small">#2</a>
              </div>
            </div>
          </div>
          <div class="content">
            <p>Comment</p>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="comment-branch mb-m">
    <div class="comment-box">
      <div class="header p-s">New Comment</div>
      <div class="content px-s pt-s">
        <form>
          <div class="form-group description-input">
            <div class="tox tox-tinymce" role="application">
              <div class="tox-editor-container">
                <div class="tox-editor-header">
                  <div class="tox-toolbar-overlord" role="group">
                    <div class="tox-toolbar__primary" role="group">
                      <div class="tox-toolbar__group" role="toolbar">
                        <button class="tox-tbtn" type="button" aria-label="Bold" />
                        <button class="tox-tbtn" type="button" aria-label="Italic" />
                        <button class="tox-tbtn" type="button" aria-label="Insert/edit link" />
                        <button class="tox-tbtn" type="button" aria-label="Bullet list" />
                        <button class="tox-tbtn" type="button" aria-label="Numbered list" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="form-group text-right">
            <button class="button outline" type="button">Cancel</button>
            <button class="button" type="submit">Save Comment</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</section>
```

### 编辑器元素

{
  "iframe": {
    "tag": "IFRAME",
    "title": "Rich Text Area"
  },
  "body": {
    "tag": "BODY",
    "contenteditable": "true"
  }
}
