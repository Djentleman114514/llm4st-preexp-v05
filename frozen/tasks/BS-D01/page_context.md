# BS-D01 页面上下文

### bookstack_admin /
- URL: `http://127.0.0.1:4180/`
- Title: `BookStack`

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
    - textbox "Search"
  - navigation:
    - link "Shelves":
      - /url: http://127.0.0.1:4180/shelves
    - link "Books":
      - /url: http://127.0.0.1:4180/books
    - link "Settings":
      - /url: http://127.0.0.1:4180/settings
    - img "Admin"
    - text: Admin
- button "Toggle Details"
- button "Dark Mode"
- heading "My Recently Viewed" [level=3]
- link "Shelf":
  - /url: http://127.0.0.1:4180/shelves/shelf
  - heading "Shelf" [level=4]
- link "Page 1":
  - /url: http://127.0.0.1:4180/books/book1/page/page-1
  - heading "Page 1" [level=4]
- link "Book1":
  - /url: http://127.0.0.1:4180/books/book1
  - heading "Book1" [level=4]
- link "Chapter 2":
  - /url: http://127.0.0.1:4180/books/book1/chapter/chapter-2
  - heading "Chapter 2" [level=4]
- link "Page":
  - /url: http://127.0.0.1:4180/books/book/page/page
  - heading "Page" [level=4]
- link "Book":
  - /url: http://127.0.0.1:4180/books/book
  - heading "Book" [level=4]
- link "Page Template":
  - /url: http://127.0.0.1:4180/books/book/page/page-template
  - heading "Page Template" [level=4]
- link "Page 1":
  - /url: http://127.0.0.1:4180/books/book2/page/page-1
  - heading "Page 1" [level=4]
- link "Page":
  - /url: http://127.0.0.1:4180/books/book1/page/page
  - heading "Page" [level=4]
- link "Book2":
  - /url: http://127.0.0.1:4180/books/book2
  - heading "Book2" [level=4]
- link "Page 2":
  - /url: http://127.0.0.1:4180/books/book1/page/page-2
  - heading "Page 2" [level=4]
- link "Chapter 2":
  - /url: http://127.0.0.1:4180/books/book2/chapter/chapter-2
  - heading "Chapter 2" [level=4]
- heading "My Most Viewed Favourites" [level=3]
- link "Book1":
  - /url: http://127.0.0.1:4180/books/book1
  - heading "Book1" [level=4]
- link "Chapter 2":
  - /url: http://127.0.0.1:4180/books/book1/chapter/chapter-2
  - heading "Chapter 2" [level=4]
- link "Page 1":
  - /url: http://127.0.0.1:4180/books/book1/page/page-1
  - heading "Page 1" [level=4]
- link "Shelf":
  - /url: http://127.0.0.1:4180/shelves/shelf
  - heading "Shelf" [level=4]
- link "View All":
  - /url: http://127.0.0.1:4180/favourites
- heading "Recently Updated Pages" [level=3]
- link "Page":
  - /url: http://127.0.0.1:4180/books/book/page/page
  - heading "Page" [level=4]
- link "Page Template":
  - /url: http://127.0.0.1:4180/books/book/page/page-template
  - heading "Page Template" [level=4]
- link "Page 1":
  - /url: http://127.0.0.1:4180/books/book2/page/page-1
  - heading "Page 1" [level=4]
- link "Page":
  - /url: http://127.0.0.1:4180/books/book1/page/page
  - heading "Page" [level=4]
- link "Page 2":
  - /url: http://127.0.0.1:4180/books/book1/page/page-2
  - heading "Page 2" [level=4]
- link "View All":
  - /url: http://127.0.0.1:4180/pages/recently-updated
- heading "Recent Activity" [level=3]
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
- text: 1 year ago Back to top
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
          <div class="container px-xl py-s flex-container-row gap-l wrap justify-space-between">
            <div class="icon-list inline block">
              <button class="icon-list-item text-muted text-link" type="button">
                <span>Toggle Details</span>
              </button>
            </div>
            <div class="icon-list inline block">
              <form>
                <button class="text-muted icon-list-item text-link">
                  <span>Dark Mode</span>
                </button>
              </form>
            </div>
          </div>
          <div id="home-default" class="container">
            <div class="grid third gap-x-xxl no-row-gap">
              <div id="recently-viewed" class="card mb-xl">
                <h3 class="card-title">My Recently Viewed</h3>
                <div class="px-m">
                  <div class="entity-list compact">
                    <a class="bookshelf entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Shelf</h4>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page 1</h4>
                      </div>
                    </a>
                    <a class="book entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Book1</h4>
                      </div>
                    </a>
                    <a class="chapter entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Chapter 2</h4>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page</h4>
                      </div>
                    </a>
                    <a class="book entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Book</h4>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page Template</h4>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page 1</h4>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page</h4>
                      </div>
                    </a>
                    <a class="book entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Book2</h4>
                      </div>
                    </a>
                    <a class="page entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Page 2</h4>
                      </div>
                    </a>
                    <a class="chapter entity-list-item">
                      <div class="content">
                        <h4 class="entity-list-item-name break-text">Chapter 2</h4>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
              <div>
                <div id="top-favourites" class="card mb-xl">
                  <h3 class="card-title">My Most Viewed Favourites</h3>
                  <div class="px-m">
                    <div class="entity-list compact">
                      <a class="book entity-list-item">
                        <div class="content">
                          <h4 class="entity-list-item-name break-text">Book1</h4>
                        </div>
                      </a>
                      <a class="chapter entity-list-item">
                        <div class="content">
                          <h4 class="entity-list-item-name break-text">Chapter 2</h4>
                        </div>
                      </a>
                      <a class="page entity-list-item">
                        <div class="content">
                          <h4 class="entity-list-item-name break-text">Page 1</h4>
                        </div>
                      </a>
                      <a class="bookshelf entity-list-item">
                        <div class="content">
                          <h4 class="entity-list-item-name break-text">Shelf</h4>
                        </div>
                      </a>
                    </div>
                  </div>
                  <a class="card-footer-link">View All</a>
                </div>
                <div id="recent-pages" class="card mb-xl">
                  <h3 class="card-title">Recently Updated Pages</h3>
                  <div id="recently-updated-pages" class="px-m">
                    <div class="entity-list compact">
                      <a class="page entity-list-item">
                        <div class="content">
                          <h4 class="entity-list-item-name break-text">Page</h4>
                        </div>
                      </a>
                      <a class="page entity-list-item">
                        <div class="content">
                          <h4 class="entity-list-item-name break-text">Page Template</h4>
                        </div>
                      </a>
                      <a class="page entity-list-item">
                        <div class="content">
                          <h4 class="entity-list-item-name break-text">Page 1</h4>
                        </div>
                      </a>
                      <a class="page entity-list-item">
                        <div class="content">
                          <h4 class="entity-list-item-name break-text">Page</h4>
                        </div>
                      </a>
                      <a class="page entity-list-item">
                        <div class="content">
                          <h4 class="entity-list-item-name break-text">Page 2</h4>
                        </div>
                      </a>
                    </div>
                  </div>
                  <a class="card-footer-link">View All</a>
                </div>
              </div>
              <div id="recent-activity" class="card mb-xl">
                <h3 class="card-title">Recent Activity</h3>
                <div class="px-m">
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

### bookstack_admin /shelves
- URL: `http://127.0.0.1:4180/shelves`
- Title: `Shelves | BookStack`

#### Accessibility Snapshot (ARIA)
```yaml
- main:
  - heading "Shelves" [level=1]
  - text: Sort Name
  - button "Sort Direction Toggle - Sort Ascending"
  - link "Shelf Shelf Description Created 20 hours ago Updated 20 hours ago":
    - /url: http://127.0.0.1:4180/shelves/shelf
    - heading "Shelf" [level=2]
    - paragraph: Shelf Description
    - paragraph: Created 20 hours ago
    - paragraph: Updated 20 hours ago
```

#### Simplified Interactive DOM
```html
<main class="content-wrap mt-m card">
  <div class="grid half v-center">
    <h1 class="list-heading">Shelves</h1>
    <div class="text-right">
      <div class="list-sort-container">
        <div class="list-sort-label">Sort</div>
        <form>
          <div class="list-sort">
            <div class="list-sort-type dropdown-container">
              <div aria-label="Sort Options" aria-expanded="false" aria-haspopup="true">Name</div>
            </div>
            <button class="list-sort-dir" type="button" aria-label="Sort Direction Toggle - Sort Ascending" />
          </div>
        </form>
      </div>
    </div>
  </div>
  <div class="grid third">
    <a class="grid-card">
      <div class="grid-card-content">
        <h2 class="text-limit-lines-2">Shelf</h2>
        <p class="text-muted">Shelf Description</p>
      </div>
      <div class="grid-card-footer text-muted">
        <p>
          <span>Created 20 hours ago</span>
        </p>
        <p>
          <span>Updated 20 hours ago</span>
        </p>
      </div>
    </a>
  </div>
</main>
```

### bookstack_admin /shelves/shelf
- URL: `http://127.0.0.1:4180/shelves/shelf`
- Title: `Shelf | BookStack`

#### Accessibility Snapshot (ARIA)
```yaml
- main:
  - heading "Shelf" [level=1]
  - text: Sort Default
  - button "Sort Direction Toggle - Sort Ascending"
  - paragraph: Shelf Description
  - link "Book1 Description Created 20 hours ago Updated 20 hours ago":
    - /url: http://127.0.0.1:4180/books/book1
    - heading "Book1" [level=2]
    - paragraph: Description
    - paragraph: Created 20 hours ago
    - paragraph: Updated 20 hours ago
  - link "Book2 Description Created 20 hours ago Updated 20 hours ago":
    - /url: http://127.0.0.1:4180/books/book2
    - heading "Book2" [level=2]
    - paragraph: Description
    - paragraph: Created 20 hours ago
    - paragraph: Updated 20 hours ago
```

#### Simplified Interactive DOM
```html
<main class="card content-wrap">
  <div class="flex-container-row wrap v-center">
    <h1 class="flex fit-content break-text">Shelf</h1>
    <div class="flex fit-content text-m-right my-m ml-m">
      <div class="list-sort-container">
        <div class="list-sort-label">Sort</div>
        <form>
          <div class="list-sort">
            <div class="list-sort-type dropdown-container">
              <div aria-label="Sort Options" aria-expanded="false" aria-haspopup="true">Default</div>
            </div>
            <button class="list-sort-dir" type="button" aria-label="Sort Direction Toggle - Sort Ascending" />
          </div>
        </form>
      </div>
    </div>
  </div>
  <div class="book-content">
    <div class="text-muted break-text">
      <p>Shelf Description</p>
    </div>
    <div class="grid third">
      <a class="grid-card">
        <div class="grid-card-content">
          <h2 class="text-limit-lines-2">Book1</h2>
          <p class="text-muted">Description</p>
        </div>
        <div class="grid-card-footer text-muted">
          <p>
            <span>Created 20 hours ago</span>
          </p>
          <p>
            <span>Updated 20 hours ago</span>
          </p>
        </div>
      </a>
      <a class="grid-card">
        <div class="grid-card-content">
          <h2 class="text-limit-lines-2">Book2</h2>
          <p class="text-muted">Description</p>
        </div>
        <div class="grid-card-footer text-muted">
          <p>
            <span>Created 20 hours ago</span>
          </p>
          <p>
            <span>Updated 20 hours ago</span>
          </p>
        </div>
      </a>
    </div>
  </div>
</main>
```
