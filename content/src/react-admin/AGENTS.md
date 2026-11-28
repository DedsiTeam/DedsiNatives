# React Admin 项目规范与开发指南

本规则适用于 `src/react-admin/`，并叠加仓库根 `AGENTS.md`。涉及 UI、布局或样式时使用 `dedsi-style-react-admin-ui`；颜色、阴影、间距与圆角的运行时事实来源是 `src/react-admin/src/index.css`。

## UI 开发核心规则

- 新建页面、调整内容顺序或改善操作体验时，先[按用户任务选择布局](../../.agents/skills/dedsi-style-react-admin-ui/references/ui-guidelines.md#按用户任务选择布局)，再按页面实际包含的字段、数据和操作选用[按内容关系排版](../../.agents/skills/dedsi-style-react-admin-ui/references/ui-guidelines.md#按内容关系排版)中的约定。用户只说要做什么页面时也默认适用。局部文案、间距或控件修正沿用现有布局，仅查相关约定。
- **设计风格**：欧美扁平化科技产品风格，保持清晰的视觉层级、充足留白与简洁质感。
- **色彩 Token 唯一来源**：所有十六进制、`rgb()`、`rgba()`、`hsl()` 色值只能在 `src/react-admin/src/index.css` 的 `:root` Token 中声明；页面 CSS Module、组件 JSX/TSX 与 Ant Design 主题配置必须引用 `var(--color-*)`、`var(--shadow-*)` 等全局变量，不得再次硬编码或复制色值。
- 字段多且有明确业务分组的表单，默认每组标题在上、字段在下。宽屏按组核对时，按 UI 规范中的“长表单的分组标题”判断是否适合标题在左。其他二级标题或分区标题按用户明确要求添加。保留页面或卡片主标题、弹窗标题、表头、表单标签和页签。
- 页面主布局、相邻卡片的纵向间距和自定义 Card 内容区内边距默认用 `1rem`。紧凑控件的间隙和圆角沿用 `src/index.css` 的 Token。外层布局已经提供的留白只计一次。
- **新建按钮规范**：所有表示“新增”“新建”或“创建”的页面主操作按钮必须使用全局 `create-primary-button` 类，禁止在页面 CSS Module 或 JSX 内重复实现。
- **品牌渐变禁用**：品牌主操作、选中态、标题区和装饰背景不得使用主色到辅助色的渐变；统一使用纯色或对应的浅色 Token。
- **改动边界**：当任务仅要求调整 UI 时，不得擅自修改业务逻辑、数据接口或功能流程。
- **错误反馈边界**：认证、网络和通用服务端错误由请求客户端统一提示；页面只提示请求层未覆盖且用户可采取行动的业务结果，禁止为同一异常重复显示消息。

## 静态原型晋级规则

- 先检查正式路由及其引用的组件。新页面可放在计划使用的页面目录，仅由 `prototypeRegistry.ts` 引入。已接入正式路由的页面改版时，另建预览组件和独立 CSS Module，例如放在 `src/prototype/<id>/`。只有注册表引入预览组件，由组件引入预览样式；正式页面、共用组件、全局样式和路由保持现有行为。
- 原型不调用后端，不建立 Mock 数据、fixture、Mock Server 或 Mock Adapter；列表使用空状态，表单使用空值、占位符和已确认枚举。
- 原型阶段不注册正式路由、菜单和权限；只在 `VITE_PROTOTYPE_MODE=true` 时通过 `/__prototype/WI-<id>` 评审。
- 原型获批且用户授权正式实施后，新页面沿用原型文件，已有页面将批准的组件或交互接入现有入口。按实际改动补全 DTO、API Service、鉴权、数据状态和路由，核对已上线功能，完成后移除对应预览登记。
- 已批准布局和交互只能因真实契约、权限、可访问性或明确技术限制作必要调整，并在交付结果中说明。

## CRUD 列表页面架构规则

- 分页管理页面默认使用 `src/components/crud/` 提供的 `CrudToolbar`、`CrudTable`、`useCrudTable` 和 `CopyableIdTag`；从 `src/components` 统一出口导入。
- 通用组件负责工具栏和表格容器、加载与空状态、分页、筛选变化后回到第一页、只接纳最新列表请求的响应、删除刷新及删除末页最后一条后的页码回退。页面不得重复实现这些能力。
- 页面层只负责草稿与已提交筛选条件、列定义、业务表单、DTO 映射、详情请求，以及创建、更新、导出、启停等业务操作。
- 搜索输入与已提交条件必须分离，除非需求明确要求即时搜索；传给 `useCrudTable` 的 `filters` 必须来自 `useMemo` 或引用稳定的 state，不得在调用处传入每次渲染都会重新创建的对象。
- 筛选条件变化后的页码重置由 `useCrudTable` 处理，页面不得为此调用 `refresh(true)` 或维护另一套分页状态。确需保留页码时显式传入 `resetPageOnFilterChange: false`。
- 分页接口应接收业务筛选条件及 `pageIndex`、`pageSize`，并返回 `{ items, totalCount }`；不符合此契约时应在 API Service 层适配，避免页面解包或转换通用分页结构。
- 创建或更新成功后调用 `loadData()` 刷新列表；标准单项删除使用 `handleDelete()`；ID 展示与复制使用 `CopyableIdTag`。
- 额外筛选和操作通过 `CrudToolbar` 的 `extraFilters`、`extraActions` 扩展，不复制整套工具栏；列和业务操作仍使用 Ant Design Table 的标准配置。
- 树形表格、无限滚动、客户端分页、复杂主从列表等不适用标准分页模型的页面可以例外，但必须在页面注释中简述原因，并尽量复用仍适用的 CRUD 组件。
- 从零创建完整业务页面且相邻实现不足时，再读取 `../../.agents/skills/dedsi-add-react-admin-feature/references/complete-feature-example.md`；普通页面修改无需加载。

## 类型、时间与验证

- 业务 API 前缀只在 `src/configs/api.ts` 的 `ApiRoutePrefix` 中定义，由 `DefaultApiServiceUrl` 与服务地址统一拼接，Vite 开发代理复用同一常量。`VITE_API_SERVICE_URL` 仅配置服务地址，不包含业务 API 前缀；各 API Service 仅传 `/user/create` 等业务路径，不重复拼接前缀。
- 新增业务代码使用 TypeScript；不用 `any` 逃逸类型。DTO 与 API Service 位于 `src/apiServices/`，按真实 Endpoint 定义请求和响应。
- 业务时间直接使用后端的北京时间墙钟文本 `yyyy-MM-dd HH:mm:ss.FFFFFFF`；筛选条件按同一格式提交。不得用 `new Date()`、`toLocaleString()` 或浏览器本地时区转换业务时间，也不兼容 ISO/offset 输入。
- 正式前端变更运行 `bun run build`；适用时运行聚焦 lint；静态原型只运行 `bun run build:prototype`。
