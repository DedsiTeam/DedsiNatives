# 前端静态原型晋级流程

主 Agent 根据用户给出的页面范围或已有需求组织原型评审。需要维护需求文件时，在 `docs/product/` 记录评审结论和交接信息。

## 责任边界

- 用户要求产品分析时，`product_manager` 在对话中梳理原型范围、关键交互和验收示例。用户要求制作原型时，主 Agent 调用 `prototype` 并将预览交给用户评审。
- `prototype` 绘制静态页面，使用原型模式预览，保留既有正式页面及其行为。
- 原型获批且用户授权实施后，小改动可由主 Agent 完成或直接交给 `frontend`；涉及跨端契约、多角色依赖或复杂联调时可由 `product_engineering_manager` 统筹。

## 制作与本地评审

1. 从用户要求或已有需求中确认业务目标、页面入口、字段、操作、权限表现和验收示例。涉及筛选或分类计数时，说明空态操作、跳转目标及应保留的条件，实际数量在正式联调时核对。
2. 检查正式路由和组件引用。新页面可放在计划使用的目录。已有正式入口的页面另建预览组件与独立 CSS Module，例如放在 `src/prototype/<id>/`，只从注册表引入预览组件，由组件加载预览样式。正式入口、在用组件和全局样式继续维持当前行为。
3. 在 `src/react-admin/src/prototype/prototypeRegistry.ts` 以大写键登记，例如 `WI-USER-SEARCH`。用原型模式打开 `/__prototype/WI-USER-SEARCH`，检查静态交互并运行原型构建。
4. 主 Agent 收集用户评审结论。需调整时，将对应操作和预期效果交回 `prototype`。通过时，记录预览入口、组件路径、评审日期、批准的交互和允许调整范围。使用本地需求文件时，把结论写入对应记录；其余情况在对话中交付。
5. 本地评审通过即可完成原型交付。记录中 `pull_request_id` 和 `approved_commit` 按实际填写，缺省为 `null`。创建提交、推送、开 PR 或合并按用户已明确授权的范围执行。

## 正式接入

原型获批且用户授权正式实现后，按评审记录接入真实数据。新页面沿用原型文件，接入正式路由，按需求配置菜单和权限。已有页面将批准的组件或交互接入现有入口，复测原有功能。验证用户入口、权限、筛选、计数和跳转中本次涉及的行为，移除该任务的预览登记。

## 静态原型约束

- 不创建 `mocks/`、fixture、Mock Server 或 Mock Adapter。
- 不调用 API Service、`fetch` 或 `axios`。
- 列表显示空状态；表单显示空值、占位符和已确认枚举，不编造用户、订单、金额等业务记录。
- 可以使用本地 UI 状态演示弹窗、抽屉、页签和表单展开/关闭，但不模拟提交成功或服务端错误。
- 原型构建用于本地评审。正式构建使用 `VITE_PROTOTYPE_MODE=false`，仅注册正式路由。

## 运行

```bash
cd src/react-admin
bun run dev:prototype
```

打开：

```text
http://localhost:11026/__prototype/WI-<id>
```

验证静态原型：

```bash
bun run build:prototype
```

完成正式接入后运行 `bun run build`，适用时补充聚焦 lint。
