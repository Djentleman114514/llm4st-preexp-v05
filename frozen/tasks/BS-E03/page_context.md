# BS-E03 页面上下文

### bookstack_admin /user/admin
- URL: `http://127.0.0.1:4180/user/admin`
- Title: `Admin | BookStack`

#### Accessibility Snapshot (ARIA)
```yaml
- heading "Recent Activity" [level=5]
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created shelf
- link "Shelf":
  - /url: http://127.0.0.1:4180/shelves/shelf
- text: 20 hours ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created page
- link "Page":
  - /url: http://127.0.0.1:4180/books/book/page/page
- text: 20 hours ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created page
- link "Page Template":
  - /url: http://127.0.0.1:4180/books/book/page/page-template
- text: 20 hours ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: commented on
- link "Page Template":
  - /url: http://127.0.0.1:4180/books/book/page/page-template
- text: 1 day ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created page
- link "Page 1":
  - /url: http://127.0.0.1:4180/books/book2/page/page-1
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created page
- link "Page":
  - /url: http://127.0.0.1:4180/books/book1/page/page
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created page
- link "Page 2":
  - /url: http://127.0.0.1:4180/books/book1/page/page-2
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created page
- link "Page 1":
  - /url: http://127.0.0.1:4180/books/book1/page/page-1
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created chapter
- link "Chapter 2":
  - /url: http://127.0.0.1:4180/books/book2/chapter/chapter-2
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created chapter
- link "Chapter 1":
  - /url: http://127.0.0.1:4180/books/book2/chapter/chapter-1
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created chapter
- link "Chapter 2":
  - /url: http://127.0.0.1:4180/books/book1/chapter/chapter-2
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created chapter
- link "Chapter":
  - /url: http://127.0.0.1:4180/books/book/chapter/chapter
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created book
- link "Book":
  - /url: http://127.0.0.1:4180/books/book
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created book
- link "Book2":
  - /url: http://127.0.0.1:4180/books/book2
- text: 1 year ago
- img "Admin"
- link "Admin":
  - /url: http://127.0.0.1:4180/user/admin
- text: created book
- link "Book1":
  - /url: http://127.0.0.1:4180/books/book1
- text: 1 year ago
```

#### Simplified Interactive DOM
```html
<section id="recent-user-activity" class="mb-xl">
  <h5>Recent Activity</h5>
  <div class="activity-list">
    <div class="activity-list-item">
      <div> created shelf
        <a>Admin</a>
        <a>Shelf</a>
        <span class="text-muted">
          <small>20 hours ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created page
        <a>Admin</a>
        <a>Page</a>
        <span class="text-muted">
          <small>20 hours ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created page
        <a>Admin</a>
        <a>Page Template</a>
        <span class="text-muted">
          <small>20 hours ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> commented on
        <a>Admin</a>
        <a>Page Template</a>
        <span class="text-muted">
          <small>1 day ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created page
        <a>Admin</a>
        <a>Page 1</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created page
        <a>Admin</a>
        <a>Page</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created page
        <a>Admin</a>
        <a>Page 2</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created page
        <a>Admin</a>
        <a>Page 1</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created chapter
        <a>Admin</a>
        <a>Chapter 2</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created chapter
        <a>Admin</a>
        <a>Chapter 1</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created chapter
        <a>Admin</a>
        <a>Chapter 2</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created chapter
        <a>Admin</a>
        <a>Chapter</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created book
        <a>Admin</a>
        <a>Book</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created book
        <a>Admin</a>
        <a>Book2</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
    <div class="activity-list-item">
      <div> created book
        <a>Admin</a>
        <a>Book1</a>
        <span class="text-muted">
          <small>1 year ago</small>
        </span>
      </div>
    </div>
  </div>
</section>
```

### bookstack_admin /search?term=%7Bcreated_by%3Aadmin%7D+%7Btype%3Apage%7D
- URL: `http://127.0.0.1:4180/search?term=%7Bcreated_by%3Aadmin%7D+%7Btype%3Apage%7D`
- Title: `Search for {created_by:admin} {type:page} | BookStack`

#### Accessibility Snapshot (ARIA)
```yaml
- link "Skip to main content":
  - /url: "#main-content"
- alert
- alert
- alert
- banner:
  - link "Logo BookStack":
    - /url: http://127.0.0.1:4180
    - img "Logo"
    - text: BookStack
  - search:
    - button "Search"
    - textbox "Search": "{created_by:admin} {type:page}"
  - navigation:
    - link "Shelves":
      - /url: http://127.0.0.1:4180/shelves
    - link "Books":
      - /url: http://127.0.0.1:4180/books
    - link "Settings":
      - /url: http://127.0.0.1:4180/settings
    - img "Admin"
    - text: Admin
- heading "Advanced Search" [level=5]
- heading "Search Terms" [level=6]
- textbox
- heading "Content Type" [level=6]
- checkbox "Page" [checked]
- text: Page
- checkbox "Chapter"
- text: Chapter
- checkbox "Book"
- text: Book
- checkbox "Shelf"
- text: Shelf
- heading "Exact Matches" [level=6]
- button "Add"
- heading "Tag Searches" [level=6]
- button "Add"
- heading "Options" [level=6]
- checkbox "Viewed by me"
- text: Viewed by me
- checkbox "Not viewed by me"
- text: Not viewed by me
- checkbox "Permissions set"
- text: Permissions set
- checkbox "Created by me"
- text: Created by me
- checkbox "Updated by me"
- text: Updated by me
- checkbox "Owned by me"
- text: Owned by me
- heading "Date Options" [level=6]
- table:
  - rowgroup:
    - row "Updated after":
      - cell "Updated after"
      - cell
    - row "Set Date":
      - cell "Set Date":
        - button "Set Date"
      - cell
- table:
  - rowgroup:
    - row "Updated before":
      - cell "Updated before"
      - cell
    - row "Set Date":
      - cell "Set Date":
        - button "Set Date"
      - cell
- table:
  - rowgroup:
    - row "Created after":
      - cell "Created after"
      - cell
    - row "Set Date":
      - cell "Set Date":
        - button "Set Date"
      - cell
- table:
  - rowgroup:
    - row "Created before":
      - cell "Created before"
      - cell
    - row "Set Date":
      - cell "Set Date":
        - button "Set Date"
      - cell
- button "Update Search"
- heading "Search Results" [level=1]
- heading "6 total results found" [level=6]
- link "Page 1 Book1 Page Description":
  - /url: http://127.0.0.1:4180/books/book1/page/page-1
  - heading "Page 1" [level=4]
  - text: Book1
  - paragraph: Page Description
- link "Page 2 Book1 Page Description":
  - /url: http://127.0.0.1:4180/books/book1/page/page-2
  - heading "Page 2" [level=4]
  - text: Book1
  - paragraph: Page Description
- link "Page Book1 Page Description":
  - /url: http://127.0.0.1:4180/books/book1/page/page
  - heading "Page" [level=4]
  - text: Book1
  - paragraph: Page Description
- link "Page 1 Book2 Page Description":
  - /url: http://127.0.0.1:4180/books/book2/page/page-1
  - heading "Page 1" [level=4]
  - text: Book2
  - paragraph: Page Description
- link "Page Template Book Page Description Template":
  - /url: http://127.0.0.1:4180/books/book/page/page-template
  - heading "Page Template" [level=4]
  - text: Book
  - paragraph: Page Description Template
- link "Page Book Page Description":
  - /url: http://127.0.0.1:4180/books/book/page/page
  - heading "Page" [level=4]
  - text: Book
  - paragraph: Page Description
- text: Back to top
```

#### Simplified Interactive DOM
```html
<body>
  <a class="px-m py-s skip-to-content-link print-hidden">Skip to main content</a>
  <header id="header" class="primary-background px-xl grid print-hidden">
    <div class="flex-container-row justify-space-between gap-s items-center">
      <a class="logo">
        <span class="logo-text">BookStack</span>
      </a>
    </div>
    <div class="flex-container-column items-center justify-center hide-under-l">
      <form class="search-box" role="search">
        <button id="header-search-box-button" type="submit" aria-label="Search" />
        <input id="header-search-box-input" type="text" name="term" placeholder="Search" aria-label="Search" />
      </form>
    </div>
    <nav class="header-links">
      <div class="links text-center">
        <a>Shelves</a>
        <a>Books</a>
        <a>Settings</a>
      </div>
      <div class="dropdown-container">
        <span class="user-name py-s hide-under-l" aria-label="Profile Menu" aria-expanded="false" aria-haspopup="true">
          <span class="name">Admin</span>
        </span>
      </div>
    </nav>
  </header>
  <div id="content" class="block">
    <div class="flex-fill flex">
      <div class="content flex">
        <div id="main-content" class="scroll-body">
          <div id="search-system" class="container mt-xl">
            <div class="grid right-focus reverse-collapse gap-xl">
              <div>
                <h5>Advanced Search</h5>
                <form>
                  <h6>Search Terms</h6>
                  <input type="text" name="search" />
                  <h6>Content Type</h6>
                  <div class="form-group">
                    <label class="inline checkbox text-page"> Page
                      <input type="checkbox" name="types[]" />
                    </label>
                    <label class="inline checkbox text-chapter"> Chapter
                      <input type="checkbox" name="types[]" />
                    </label>
                    <label class="inline checkbox text-book"> Book
                      <input type="checkbox" name="types[]" />
                    </label>
                    <label class="inline checkbox text-bookshelf"> Shelf
                      <input type="checkbox" name="types[]" />
                    </label>
                  </div>
                  <h6>Exact Matches</h6>
                  <div class="flex-container-column gap-xs">
                    <div class="flex py-xs">
                      <button class="text-button" type="button">Add</button>
                    </div>
                  </div>
                  <h6>Tag Searches</h6>
                  <div class="flex-container-column gap-xs">
                    <div class="flex py-xs">
                      <button class="text-button" type="button">Add</button>
                    </div>
                  </div>
                  <h6>Options</h6>
                  <label class="checkbox"> Viewed by me
                    <input type="checkbox" name="filters[viewed_by_me]" />
                  </label>
                  <label class="checkbox"> Not viewed by me
                    <input type="checkbox" name="filters[not_viewed_by_me]" />
                  </label>
                  <label class="checkbox"> Permissions set
                    <input type="checkbox" name="filters[is_restricted]" />
                  </label>
                  <label class="checkbox"> Created by me
                    <input type="checkbox" name="filters[created_by]" />
                  </label>
                  <label class="checkbox"> Updated by me
                    <input type="checkbox" name="filters[updated_by]" />
                  </label>
                  <label class="checkbox"> Owned by me
                    <input type="checkbox" name="filters[owned_by]" />
                  </label>
                  <h6>Date Options</h6>
                  <table class="no-style form-table mb-xs">
                    <tbody>
                      <tr>
                        <td>Updated after</td>
                        <td />
                      </tr>
                      <tr>
                        <td>
                          <button class="text-button" type="button">Set Date</button>
                        </td>
                        <td />
                      </tr>
                    </tbody>
                  </table>
                  <table class="no-style form-table mb-xs">
                    <tbody>
                      <tr>
                        <td>Updated before</td>
                        <td />
                      </tr>
                      <tr>
                        <td>
                          <button class="text-button" type="button">Set Date</button>
                        </td>
                        <td />
                      </tr>
                    </tbody>
                  </table>
                  <table class="no-style form-table mb-xs">
                    <tbody>
                      <tr>
                        <td>Created after</td>
                        <td />
                      </tr>
                      <tr>
                        <td>
                          <button class="text-button" type="button">Set Date</button>
                        </td>
                        <td />
                      </tr>
                    </tbody>
                  </table>
                  <table class="no-style form-table mb-xs">
                    <tbody>
                      <tr>
                        <td>Created before</td>
                        <td />
                      </tr>
                      <tr>
                        <td>
                          <button class="text-button" type="button">Set Date</button>
                        </td>
                        <td />
                      </tr>
                    </tbody>
                  </table>
                  <button class="button" type="submit">Update Search</button>
                </form>
              </div>
              <div class="card content-wrap">
                <h1 class="list-heading">Search Results</h1>
                <h6 class="text-muted">6 total results found</h6>
                <div class="book-contents">
                  <div class="entity-list">
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page 1</h4>
                        <div class="entity-item-snippet">
                          <span class="text-book">Book1</span>
                          <p class="text-muted break-text">Page Description</p>
                        </div>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page 2</h4>
                        <div class="entity-item-snippet">
                          <span class="text-book">Book1</span>
                          <p class="text-muted break-text">Page Description</p>
                        </div>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page</h4>
                        <div class="entity-item-snippet">
                          <span class="text-book">Book1</span>
                          <p class="text-muted break-text">Page Description</p>
                        </div>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page 1</h4>
                        <div class="entity-item-snippet">
                          <span class="text-book">Book2</span>
                          <p class="text-muted break-text">Page Description</p>
                        </div>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page Template</h4>
                        <div class="entity-item-snippet">
                          <span class="text-book">Book</span>
                          <p class="text-muted break-text">Page Description Template</p>
                        </div>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page</h4>
                        <div class="entity-item-snippet">
                          <span class="text-book">Book</span>
                          <p class="text-muted break-text">Page Description</p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="back-to-top print-hidden">
    <div class="inner">
      <span>Back to top</span>
    </div>
  </div>
</body>
```
