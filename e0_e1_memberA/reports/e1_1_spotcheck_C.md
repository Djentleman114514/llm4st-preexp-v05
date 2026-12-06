# E1.1 判定抽检表（交 C 复核，20%）

用法：逐条读金标与表征，判断判定模型给出的 `covered/partial/missing` 是否成立，在「复核结论」列写 `同意` 或 `不同意：理由`。
抽检不通过（同意率 < 80%）时，E1.1 的组间比较不能进报告。

## 1. BS-E01 · E1-A

**金标单元**

- `U1` 对象：页面初始评论树基线；操作：读取当前完整评论树节点与层级；预期：记录初始评论树快照
- `U2` 对象：新增评论后树结构一致性；操作：提交一条新评论并刷新页面比对评论树；预期：评论树等于 U1 初始树且恰好新增该 1 条目标评论，旧评论不丢不重

**金标依赖**
- `D1` U1→U2（state_dependency）：U2 刷新后的评论树必须严格等于 U1 初始树 + 恰好 1 条目标评论

**判定模型结论**：`{"U1": "covered", "U2": "covered"}`；新增约束 3 条；依赖显式 1/1

**表征原文**（截断 1600 字）

```
# Page Template 评论树回归测试计划

步骤 1
前置条件：数据库与会话已复位，处于未登录状态。
操作：以管理员角色登录 BookStack，进入首页。
预期结果：登录成功，页面顶部导航显示角色名「Admin」，首页「My Recently Viewed」等区块可见。

步骤 2
前置条件：已登录。
操作：在首页「My Recently Viewed」区块中点击「Page Template」链接（目标对象为 `/books/book/page/page-template`，注意不要点击同区块中的「Page」「Page 1」「Page 2」等干扰页面）。
预期结果：进入「Page Template」页面，URL 为 `/books/book/page/page-template`，页面标题为「Page Template | BookStack」，一级标题显示「Page Template」，描述显示「Page Description Template」。

步骤 3
前置条件：处于「Page Template」页面。
操作：定位并展开该页面的评论区，读取当前完整评论树，按层级顺序记录每个评论节点的文本内容与父子层级关系，形成初始评论树快照（记为 T0）。
预期结果：评论区成功加载，T0 被完整记录，包含所有已有评论文本及其层级结构；记录中不包含文本为「I like this template」的节点。

步骤 4
前置条件：已记录 T0。
操作：在评论区输入框中输入评论内容「I like this template」，点击保存/提交按钮发表该评论。
预期结果：提交成功，评论区中出现一条文本为「I like this template」的新评论节点，且该节点在评论树中的位置（层级/父节点）被记录。

步骤 5
前置条件：评论已发表。
操作：刷新「Page Template」页面，等待评论区重新加载。
预期结果：页面重新加载完成，URL 仍为 `/books/book/page/page-template`，评论区正常显示。

步骤 6
前置条件：页面已刷新。
操作：重新读取刷新后的完整评论树，按层级顺序记录每个节点的文本与父子关系，形成刷新后评论树快照（记为 T1）。
预期结果：T1 被完整记录，可逐节点与 T0 比对。

步骤 7
前置条件：已获得 T0 与 T1。
操作：将 T1 与 T0 做严格比对：确认 T0 中的每一个评论节点（文本与层级位置）在 T1 中均存在且仅出现一次，无丢失、无重复、无层级变化。
预期结果：T0 的所有原有评论节点在 T1 中完整保留，数量与层级结构一致，不存在重复节点或缺失节点。

步骤 8
前置条件：已完成步骤 7 的比对。
操作：在 T1 中排除 T0 的全部节点后，检查剩余节点集合。
预期结果：剩余节点恰好只有一条，其文本严格等于「I like this template」，且其层级位置与步骤 4 中记录的新评论位置一致；除此之外无任何其他新增节点。

步骤 9
前置条件：已完成步骤 8。
操作：再次刷新「Page Template」页面并重新读取评论树，与 T1 比对。
预期结果：评论树与 T1 完全一致，新评论「I like this template」仍恰好存在一条，未因刷新产生重复或丢失，验证结果稳定可复现。
```

**复核结论**：

---

## 2. BS-E01 · E1-C

**金标单元**

- `U1` 对象：页面初始评论树基线；操作：读取当前完整评论树节点与层级；预期：记录初始评论树快照
- `U2` 对象：新增评论后树结构一致性；操作：提交一条新评论并刷新页面比对评论树；预期：评论树等于 U1 初始树且恰好新增该 1 条目标评论，旧评论不丢不重

**金标依赖**
- `D1` U1→U2（state_dependency）：U2 刷新后的评论树必须严格等于 U1 初始树 + 恰好 1 条目标评论

**判定模型结论**：`{"U1": "covered", "U2": "partial"}`；新增约束 2 条；依赖显式 1/1

**表征原文**（截断 1600 字）

```
{"intent_units": [{"unit_id": "U1", "object": "Page Template 页面的评论树", "role": "Admin", "precondition": "已登录 BookStack，处于初始数据库状态", "action": "打开 Page Template 页面（/books/book/page/page-template），读取并记录当前完整评论树结构（每条评论的文本与层级关系）", "expected_result": "成功获取并保存初始评论树快照，快照包含页面上当前存在的全部评论节点及其文本与层级"}, {"unit_id": "U2", "object": "Page Template 页面的评论", "role": "Admin", "precondition": "已处于 Page Template 页面且已记录初始评论树（U1 完成）", "action": "在评论输入区输入内容「I like this template」并提交保存", "expected_result": "评论提交成功，页面评论树中出现文本为「I like this template」的新评论节点"}, {"unit_id": "U3", "object": "Page Template 页面的评论树", "role": "Admin", "precondition": "已发表目标评论（U2 完成）", "action": "刷新页面后重新读取完整评论树结构", "expected_result": "刷新后评论树中仍包含文本为「I like this template」的评论节点，且其层级位置与提交后一致"}, {"unit_id": "U4", "object": "Page Template 页面的评论树", "role": "Admin", "precondition": "已刷新并读取新评论树（U3 完成），且持有初始评论树快照（U1）", "action": "将刷新后的评论树与初始评论树逐节点比对（文本与层级）", "expected_result": "初始评论树中的每个评论节点在新评论树中均完整保留、不丢失、不重复，原有节点的文本与层级关系与初始快照严格一致"}, {"unit_id": "U5", "object": "Page Template 页面的评论树", "role": "Admin", "precondition": "已完成比对（U4 完成）", "action": "统计新评论树相对初始评论树的节点差异", "expected_result": "新评论树恰好比初始评论树多出一个节点，该新增节点文本为「I like this template」，除此之外无任何其他新增、删除或修改的节点"}], "dependencies": [{"dep_id": "D1", "from_unit": "U1", "to_unit": "U4", "type": "state_dependency", "constraint": "U4 的比对必须以 U1 记录的初始评论树快照为基准，快照须在发表新评论前采集"}, {"dep_id": "D2", "from_unit": "U1", "to_unit": "U2", "type": "temporal_order", "constraint": "必须先完成初始评论树记录，再发表新评论，否则初始快照会被污染"}, {"dep_id": "D3", "from_unit": "U2", "to_unit": "U3", "type": "temporal_order", "constraint": "必须先成功提交目标评论，
```

**复核结论**：

---

## 3. BS-E02 · E1-A

**金标单元**

- `U1` 对象：Recent Activity 倒序一致性；操作：提取全部活动时间戳并逐对检验时间顺序；预期：页面显示的相对时间按从新到旧排列，允许同档

**判定模型结论**：`{"U1": "covered"}`；新增约束 0 条；依赖显式 0/0

**表征原文**（截断 1600 字）

```
以管理员角色登录 BookStack 的测试计划

1. 前置条件：数据库与会话已复位，处于未登录状态。
操作：以管理员角色登录 BookStack。
预期结果：登录成功，页面跳转至后台首页，URL 为 http://127.0.0.1:4180/ ，页面标题为 BookStack。

2. 操作：定位仪表盘中的「Recent Activity」卡片（标题为 level 3 的 Recent Activity），读取该卡片内全部活动条目，逐条记录其操作描述、操作对象名称与相对时间文本。
预期结果：卡片存在且可见；成功读取到全部活动条目，条目数量与页面实际渲染数量一致（当前上下文为 6 条），每条均包含操作描述、对象名称与相对时间文本，无遗漏、无重复。

3. 操作：从第 2 步读取到的相对时间文本中，提取去重后的时间取值集合。
预期结果：去重后的时间取值至少有 2 个不同值（当前上下文为 20 hours ago、1 day ago、1 year ago），即存在至少两条可区分时间的活动。

4. 操作：按页面显示顺序，将每条活动条目的相对时间文本映射为可比较的时间先后（同一显示精度下，越"新"的时间越靠前，例如 20 hours ago 新于 1 day ago，1 day ago 新于 1 year ago）。
预期结果：相邻条目之间，前一条的时间不早于后一条的时间；允许相邻条目时间显示相同（如两条 20 hours ago、两条 1 year ago 相邻），但不得出现前一条明显早于后一条的逆序情况。

5. 操作：对第 4 步的排序结果做整体校验，确认整个列表自第一条至最后一条满足从新到旧的单调不增顺序。
预期结果：全部条目通过从新到旧的排序校验，无任何逆序对；若存在逆序，则记录逆序条目在列表中的位置及其时间文本作为失败证据。

6. 操作：核对第 2 步读取的条目内容与页面渲染内容的一致性，确认每条条目的操作对象名称（如 Shelf、Page、Page Template、Page 1）与相对时间文本均被完整读取，未把不同条目的对象或时间混淆。
预期结果：每条条目的对象名称与相对时间一一对应且与页面显示一致，不存在对象与时间错配。
```

**复核结论**：

---

## 4. BS-E02 · E1-C

**金标单元**

- `U1` 对象：Recent Activity 倒序一致性；操作：提取全部活动时间戳并逐对检验时间顺序；预期：页面显示的相对时间按从新到旧排列，允许同档

**判定模型结论**：`{"U1": "partial"}`；新增约束 2 条；依赖显式 0/0

**表征原文**（截断 1600 字）

```
{"intent_units": [{"unit_id": "U1", "object": "BookStack 仪表盘首页", "role": "Admin", "precondition": "已登录 BookStack，处于仪表盘首页", "action": "打开仪表盘首页并定位「Recent Activity」卡片", "expected_result": "「Recent Activity」卡片可见，且卡片内活动列表至少包含 2 个活动条目"}, {"unit_id": "U2", "object": "Recent Activity 活动条目集合", "role": "Admin", "precondition": "U1 已完成，「Recent Activity」卡片可见", "action": "读取「Recent Activity」中全部活动条目的相对时间文本，按页面显示顺序记录为列表", "expected_result": "成功读取到全部活动条目的相对时间文本，条目数量与页面显示一致，且至少存在两条相对时间文本不同的条目"}, {"unit_id": "U3", "object": "Recent Activity 活动条目排序", "role": "Admin", "precondition": "U2 已读取到全部条目的相对时间列表", "action": "按页面显示精度将相对时间换算为时间先后，逐对比较相邻条目", "expected_result": "相邻条目满足从新到旧排列，即前一条目的时间不早于后一条目；时间显示相同的相邻条目视为合法，不判为失败"}], "dependencies": [{"dep_id": "D1", "from_unit": "U1", "to_unit": "U2", "type": "state_dependency", "constraint": "U2 读取的活动条目必须来自 U1 定位到的同一个「Recent Activity」卡片"}, {"dep_id": "D2", "from_unit": "U2", "to_unit": "U3", "type": "state_dependency", "constraint": "U3 的排序校验必须基于 U2 读取到的同一份相对时间列表，不得重新采集或替换条目"}, {"dep_id": "D3", "from_unit": "U2", "to_unit": "U3", "type": "object_consistency", "constraint": "U2 与 U3 校验的必须是同一组活动条目，条目数量与顺序一致"}]}
```

**复核结论**：

---

## 5. BS-E03 · E1-A

**金标单元**

- `U1` 对象：个人页 Pages 统计计数；操作：打开用户个人主页读取 Created Content 中 Pages 数值；预期：获取有效统计数字
- `U2` 对象：实际创建页面列表计数；操作：查看该用户全部创建页面并计数比对；预期：实际页面总数严格等于 U1 统计数字

**金标依赖**
- `D1` U1→U2（object_consistency）：U1 统计口径与 U2 页面列表必须归属同一用户且数值严格相等

**判定模型结论**：`{"U1": "covered", "U2": "partial"}`；新增约束 3 条；依赖显式 1/1

**表征原文**（截断 1600 字）

```
测试计划：验证 BookStack 用户个人主页 Pages 统计与实际创建页面总数一致

1. 前置条件：数据库与会话已复位，处于未登录状态。
操作：以管理员角色登录 BookStack。
预期结果：登录成功，页面顶部导航显示当前用户为 Admin。

2. 前置条件：已以管理员角色登录。
操作：打开当前用户个人主页 /user/admin。
预期结果：页面加载成功，标题为「Admin | BookStack」，页面存在「Created Content」区域，其中包含 Pages 统计项。

3. 前置条件：位于 /user/admin 个人主页。
操作：读取「Created Content」中 Pages 统计项显示的数字，并记录为基准值 N。
预期结果：Pages 统计数字可被成功读取，N 为非负整数。

4. 前置条件：已记录基准值 N。
操作：在搜索框输入查询条件 {created_by:admin} {type:page} 并提交搜索。
预期结果：进入搜索结果页，URL 为 /search?term=%7Bcreated_by%3Aadmin%7D+%7Btype%3Apage%7D，页面显示「Search Results」区域，且「Content Type」中 Page 复选框处于勾选状态。

5. 前置条件：位于搜索结果页。
操作：读取搜索结果标题旁的结果总数文本（形如「X total results found」），记录为 M。
预期结果：结果总数文本可被成功读取，M 为非负整数。

6. 前置条件：已读取结果总数 M。
操作：统计搜索结果列表中实际渲染的页面条目数量（每个条目为带页面标题与所属书籍的链接项），记录为 K。
预期结果：K 与 M 相等，即列表条目数与结果总数文本一致。

7. 前置条件：已得到基准值 N 与实际条目数 K。
操作：将个人主页 Pages 统计数字 N 与搜索结果实际页面条目总数 K 进行严格相等比较。
预期结果：N 严格等于 K，断言通过；若两者不相等，则测试失败并输出 N 与 K 的具体数值。

8. 前置条件：搜索结果页已展示全部条目。
操作：核对搜索结果中每个条目的所属书籍与页面标题，确认均为 Admin 创建的页面（如 Book1 的 Page 1、Page 2、Page，Book2 的 Page 1，Book 的 Page Template、Page）。
预期结果：所有条目均属于 Admin 创建的页面，无其他用户创建的页面混入，确保统计口径与个人主页 Pages 统计一致。
```

**复核结论**：

---

## 6. BS-E03 · E1-C

**金标单元**

- `U1` 对象：个人页 Pages 统计计数；操作：打开用户个人主页读取 Created Content 中 Pages 数值；预期：获取有效统计数字
- `U2` 对象：实际创建页面列表计数；操作：查看该用户全部创建页面并计数比对；预期：实际页面总数严格等于 U1 统计数字

**金标依赖**
- `D1` U1→U2（object_consistency）：U1 统计口径与 U2 页面列表必须归属同一用户且数值严格相等

**判定模型结论**：`{"U1": "covered", "U2": "partial"}`；新增约束 2 条；依赖显式 1/1

**表征原文**（截断 1600 字）

```
{"intent_units": [{"unit_id": "U1", "object": "当前用户个人主页 /user/admin 的 Created Content 中 Pages 统计数字", "role": "Admin", "precondition": "已登录 BookStack，处于当前用户个人主页", "action": "打开 /user/admin 个人主页，定位 Created Content 区域并读取 Pages 统计数字", "expected_result": "成功读取到 Pages 统计数字，且该值为可解析的非负整数"}, {"unit_id": "U2", "object": "当前用户实际创建的全部页面列表（搜索条件 {created_by:admin} {type:page}）", "role": "Admin", "precondition": "已登录 BookStack", "action": "执行搜索 {created_by:admin} {type:page}，读取结果总数与页面条目列表", "expected_result": "搜索结果页显示结果总数，且页面条目列表条目数与结果总数一致；列表仅包含 Page 类型条目，不含 Chapter/Book/Shelf 等干扰对象"}, {"unit_id": "U3", "object": "个人主页 Pages 统计数字与实际创建页面条目总数的相等性", "role": "Admin", "precondition": "已获得 U1 的 Pages 统计数字与 U2 的实际页面条目总数", "action": "将 U1 记录的 Pages 统计数字与 U2 得到的实际页面条目总数进行严格相等比较", "expected_result": "两者严格相等（数值完全一致），断言通过"}], "dependencies": [{"dep_id": "D1", "from_unit": "U1", "to_unit": "U3", "type": "state_dependency", "constraint": "U3 比较所用的统计数字必须来自 U1 在个人主页读取到的 Pages 统计值，不得使用其他来源或重新估算"}, {"dep_id": "D2", "from_unit": "U2", "to_unit": "U3", "type": "state_dependency", "constraint": "U3 比较所用的实际条目总数必须来自 U2 搜索 {created_by:admin} {type:page} 得到的页面条目列表计数"}, {"dep_id": "D3", "from_unit": "U1", "to_unit": "U2", "type": "object_consistency", "constraint": "U1 与 U2 必须针对同一业务对象（同一用户 Admin 创建的页面），不得混入其他用户的页面或其他内容类型"}, {"dep_id": "D4", "from_unit": "U1", "to_unit": "U3", "type": "temporal_order", "constraint": "必须先完成 U1 读取统计数字，再执行 U3 的相等性比较"}]}
```

**复核结论**：

---

## 7. BS-E04 · E1-A

**金标单元**

- `U1` 对象：仪表盘 Page Template 活动记录；操作：读取 Recent Activity 中 Page Template 的操作人与时间戳；预期：获得操作人与时间戳基线
- `U2` 对象：Page Template 详情元数据；操作：打开 Page Template 读取 Details 并比对；预期：Details 创建者与时间戳均与 U1 一致

**金标依赖**
- `D1` U1→U2（object_consistency）：U1 与 U2 必须对应同一对象 Page Template 且创建者与时间匹配

**判定模型结论**：`{"U1": "covered", "U2": "covered"}`；新增约束 2 条；依赖显式 1/1

**表征原文**（截断 1600 字）

```
登录 BookStack 后验证仪表盘「Recent Activity」中「Page Template」创建记录与页面「Details」元数据一致性的测试计划

1. 前置条件：数据库与会话已复位，处于未登录状态。
操作：以管理员角色登录 BookStack，进入默认仪表盘首页。
预期结果：页面标题为「BookStack」，顶部导航显示当前用户为「Admin」，页面主体出现「Recent Activity」卡片。

2. 前置条件：已停留在仪表盘首页。
操作：在「Recent Activity」卡片内定位目标记录——活动文本为「created page」且实体链接为「Page Template」的那一条（注意与同卡片中「commented on Page Template」这条干扰记录区分，后者不是创建操作）。
预期结果：该条记录存在且唯一可定位；记录中显示操作者链接「Admin」与时间戳文本「20 hours ago」。记录下操作者名称与时间戳原文，作为后续比对的基准值。

3. 前置条件：已记录仪表盘基准值。
操作：在「Recent Activity」卡片内确认干扰记录「commented on Page Template」的操作者与时间戳（「Admin」/「1 day ago」），并明确其不参与本次一致性比对。
预期结果：干扰记录被识别并排除，避免后续误取「1 day ago」作为创建时间。

4. 前置条件：已取得仪表盘基准值。
操作：点击「Recent Activity」中该条「Page Template」链接（或「My Recently Viewed」中的「Page Template」链接），跳转至页面 /books/book/page/page-template。
预期结果：页面成功打开，标题为「Page Template | BookStack」，正文一级标题显示「Page Template」，描述显示「Page Description Template」。

5. 前置条件：已进入「Page Template」页面。
操作：查看页面右侧「Details」元数据区域，读取其中「Created by / 创建者」与「Created / 创建时间」两项内容。
预期结果：「Details」区域可见，且包含创建者与创建时间戳两个字段，均可读取到具体值。

6. 前置条件：已读取「Details」元数据。
操作：将「Details」中的创建者与第 2 步记录的仪表盘操作者进行比对。
预期结果：两者一致，均为「Admin」。

7. 前置条件：已读取「Details」元数据。
操作：将「Details」中的创建时间戳与第 2 步记录的仪表盘时间戳进行比对。
预期结果：两者表示同一时间点（按页面展示粒度一致，如均为「20 hours ago」对应的创建时刻），不存在与「1 day ago」混淆的情况。

8. 前置条件：完成上述比对。
操作：返回仪表盘首页，再次核对「Recent Activity」中「Page Template」创建记录的操作者与时间戳未发生变化。
预期结果：记录内容与第 2 步基准值完全一致，确认比对结论稳定可复现。
```

**复核结论**：

---

## 8. BS-E04 · E1-C

**金标单元**

- `U1` 对象：仪表盘 Page Template 活动记录；操作：读取 Recent Activity 中 Page Template 的操作人与时间戳；预期：获得操作人与时间戳基线
- `U2` 对象：Page Template 详情元数据；操作：打开 Page Template 读取 Details 并比对；预期：Details 创建者与时间戳均与 U1 一致

**金标依赖**
- `D1` U1→U2（object_consistency）：U1 与 U2 必须对应同一对象 Page Template 且创建者与时间匹配

**判定模型结论**：`{"U1": "covered", "U2": "partial"}`；新增约束 2 条；依赖显式 1/1

**表征原文**（截断 1600 字）

```
{"intent_units": [{"unit_id": "U1", "object": "仪表盘 Recent Activity 中「Page Template」的创建活动记录", "role": "Admin", "precondition": "已登录 BookStack 并处于仪表盘首页", "action": "在 Recent Activity 列表中定位「created page」且目标链接为「Page Template」的活动条目", "expected_result": "该条目存在，并读取其操作用户名与时间戳文本（如「Admin」与「20 hours ago」）作为基准值"}, {"unit_id": "U2", "object": "Page Template 页面右侧 Details 元数据", "role": "Admin", "precondition": "已从仪表盘进入 Page Template 页面", "action": "打开 Page Template 页面并展开右侧 Details 面板，读取创建者与创建时间戳", "expected_result": "Details 面板显示创建者与创建时间戳，且两者均非空"}, {"unit_id": "U3", "object": "Page Template 的创建者一致性", "role": "Admin", "precondition": "U1 已取得仪表盘活动记录的操作用户，U2 已取得 Details 创建者", "action": "比对 U1 的操作用户与 U2 的创建者", "expected_result": "两者完全相同"}, {"unit_id": "U4", "object": "Page Template 的时间戳一致性", "role": "Admin", "precondition": "U1 已取得仪表盘活动记录的时间戳，U2 已取得 Details 创建时间戳", "action": "比对 U1 的时间戳与 U2 的创建时间戳", "expected_result": "两者表示同一时间点（文本一致或归一化后等价）"}], "dependencies": [{"dep_id": "D1", "from_unit": "U1", "to_unit": "U2", "type": "temporal_order", "constraint": "必须先读取仪表盘 Recent Activity 的基准值，再打开 Page Template 页面读取 Details"}, {"dep_id": "D2", "from_unit": "U1", "to_unit": "U3", "type": "state_dependency", "constraint": "U3 比对所用的操作用户必须来自 U1 读取的基准值"}, {"dep_id": "D3", "from_unit": "U2", "to_unit": "U3", "type": "state_dependency", "constraint": "U3 比对所用的创建者必须来自 U2 读取的 Details 值"}, {"dep_id": "D4", "from_unit": "U1", "to_unit": "U4", "type": "state_dependency", "constraint": "U4 比对所用的时间戳必须来自 U1 读取的基准值"}, {"dep_id": "D5", "from_unit": "U2", "to_unit": "U4", "type": "state_dependency", "constraint": "U4 比对
```

**复核结论**：

---

## 9. AN-E02 · E1-A

**金标单元**

- `U1` 对象：承运单列表车牌查询；操作：按目标车牌号筛选查询；预期：仅返回目标车牌承运单且农户姓名准确
- `U2` 对象：承运单明细字段核验；操作：点击进入对应承运单明细页；预期：明细页车牌号、农户姓名与净重（kg）与目标单据一致

**金标依赖**
- `D1` U1→U2（object_consistency）：U2 打开并核验的明细页必须与 U1 查到的为同一承运单对象

**判定模型结论**：`{"U1": "covered", "U2": "covered"}`；新增约束 1 条；依赖显式 1/1

**表征原文**（截断 1600 字）

```
测试计划：承运单按车牌查询与明细一致性校验

1. 前置条件：数据库与会话已复位，处于未登录状态。
操作：以库点管理员角色登录系统。
预期结果：登录成功，进入后台主框架，可见左侧菜单与顶部用户信息，页面不再停留在登录页。

2. 前置条件：已以库点管理员登录。
操作：通过菜单进入承运单管理页，等待列表加载完成。
预期结果：页面路由为 /#/booking/order，页面标题为「齐爱农后台管理系统」，承运单列表区域渲染出数据行，且存在车牌号查询输入框与查询按钮。

3. 前置条件：处于承运单管理页。
操作：在车牌号查询输入框中输入目标车牌号，点击查询按钮，等待列表刷新。
预期结果：列表仅返回与目标车牌号匹配的记录，结果行数大于等于 1；每行车牌号列显示的车牌号与输入的目标车牌号完全一致。

4. 前置条件：已按目标车牌号完成查询。
操作：逐行读取列表中的车牌号列与农户姓名列，并与目标车牌号比对。
预期结果：列表中不存在任何与目标车牌号不一致的车牌号（即不混入其他车牌的记录）；同时每行农户姓名列均有非空值，记录下目标行的农户姓名与净重（kg）作为后续比对基准。

5. 前置条件：已确认列表中存在目标车牌号对应的唯一记录。
操作：点击该目标记录行的「明细」入口（或点击该行车牌号链接）进入承运单明细页。
预期结果：页面跳转至该承运单的明细页，明细页加载完成并展示承运单基本信息区块，URL 与列表页不同。

6. 前置条件：已进入目标承运单明细页。
操作：读取明细页展示的车牌号，与第 3 步查询所用的目标车牌号比对。
预期结果：明细页车牌号与目标车牌号完全一致。

7. 前置条件：已进入目标承运单明细页。
操作：读取明细页展示的农户姓名，与第 4 步从列表记录下的农户姓名比对。
预期结果：明细页农户姓名与列表中的农户姓名完全一致。

8. 前置条件：已进入目标承运单明细页。
操作：读取明细页展示的净重（kg）数值，与第 4 步从列表记录下的净重（kg）比对。
预期结果：明细页净重（kg）与列表净重（kg）数值一致（单位同为 kg，数值相等）。

9. 前置条件：已完成明细页三项字段比对。
操作：返回承运单管理页，确认查询条件与结果仍为按目标车牌号过滤的状态。
预期结果：列表仍只呈现目标车牌号对应的记录，未混入其他车牌，且该记录的车牌号、农户姓名、净重（kg）与明细页展示保持一致。
```

**复核结论**：

---
