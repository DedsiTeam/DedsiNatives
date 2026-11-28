# 前端静态原型晋级流程

本流程用于根据本地需求文件绘制可直接晋级为正式实现的 React 静态页面。需求、评审结论和实施记录保存在 `docs/product/`。

## 责任边界

- 用户要求产品分析时，`product_manager` 在对话中梳理原型范围、关键交互和验收示例。用户要求制作原型时，主 Agent 调用 `prototype`，将页面交给用户评审并记录结论。
- `prototype` 只在最终前端目录绘制静态页面，不调用后端，不使用 Mock 数据，不执行 Git 操作。
- 用户发起正式实现后，`product_engineering_manager` 安排 `frontend` 沿用已批准的页面，补全 DTO、API Service、鉴权、数据状态、路由和菜单，并按原验收示例核对行为。

## 一次需求流程

1. 在本地需求文件中完善业务目标、页面字段、操作、权限表现和验收标准。
2. 涉及筛选或分类计数时，指定空态操作、跳转目标和应保留的条件，并将计数示例留给正式联调核对。
3. 主 Agent 将范围和验收示例交给 `prototype`，由该角色把页面、组件和 CSS Module 写入最终生产目录。
4. 在 `src/react-admin/src/prototype/prototypeRegistry.ts` 使用 `WI-<id>` 登记页面；`id` 是本地唯一标识，例如 `user-search`，并记录到需求文件。
5. 运行 `bun run dev:prototype`，通过 `/__prototype/WI-<id>` 评审。
6. 原型 PR 通过 `bun run build:prototype`；当前项目的 lint 工具链可用时同时运行 `bun run lint`，然后进入 `prototype-review`。
7. 主 Agent 收集用户评审结论；若需调整，将具体操作和预期效果交回 `prototype`。评审通过后标记 `prototype-approved`，按项目流程合并原型 PR。
8. 主 Agent 在本地需求文件中记录页面路径、Prototype PR、Approved Commit、必须保留的交互和允许调整范围。
9. 接口契约和 Ready 检查全部满足且用户发起正式实现后，`product_engineering_manager` 将原型路径、交互约束和验收示例交给 `frontend`。
10. `frontend` 在原页面上接入真实数据，完成后删除该任务的原型登记项，再启用正式路由、菜单和权限。产研经理按需求示例核对筛选、计数及跳转后的页面状态。

## 静态原型约束

- 不创建 `mocks/`、fixture、Mock Server 或 Mock Adapter。
- 不调用 API Service、`fetch` 或 `axios`。
- 列表显示空状态；表单显示空值、占位符和已确认枚举，不编造用户、订单、金额等业务记录。
- 可以使用本地 UI 状态演示弹窗、抽屉、页签和表单展开/关闭，但不模拟提交成功或服务端错误。
- 产品构建只用于评审；正式构建中 `VITE_PROTOTYPE_MODE=false`，不注册 `/__prototype/*`。

## 运行

```bash
cd src/react-admin
bun run dev:prototype
```

打开：

```text
http://localhost:11026/__prototype/WI-<id>
```

验证：

```bash
bun run build:prototype
bun run build
```

当前项目的 lint 工具链可用时再补充运行 `bun run lint`。
