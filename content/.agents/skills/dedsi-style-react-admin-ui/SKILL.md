---
name: dedsi-style-react-admin-ui
description: 在 DedsiNative 中新建后台页面、调整信息顺序或改善页面操作体验时，根据用户任务选择布局，复用 Ant Design、CRUD 组件与现有主题。也适用于已有界面的样式修正和响应式审查。
---

# 实现 Dedsi React Admin UI

保持界面结构统一、状态完整且不改变既有业务语义。

## 准备

1. 从 React 根（含 `package.json`）定位目标页面，按需对照相邻实现。项目规则见内容根 `AGENTS.md` 和 `src/react-admin/AGENTS.md`，主题和间距 Token 见 React 根的 `src/index.css`。
2. 新建页面或调整使用流程时，用 [UI / UX 规范](references/ui-guidelines.md)判断页面主体、信息顺序与操作位置。局部修改按需查阅相关小节。创建或重构完整页面且缺少可复用实现时，再参考[页面与样式示例](references/ui-example.md)。
3. 按用户要求的范围实施。纯 UI 调整保留现有 API、权限、路由语义和数据刷新流程。

## 实现要求

- 标准分页管理页复用 `CrudToolbar`、`CrudTable`、`useCrudTable` 和 `CopyableIdTag`；特殊布局仅复用仍适用的组件。
- 页面样式使用同目录 CSS Module；全局 Token 只在 `src/index.css` 定义，消费端不得硬编码字面色值。
- 优先使用 Ant Design 现有组件表达表格、表单、弹窗、详情和反馈，不重复实现已有交互基础设施。
- 保持 loading、empty、disabled、提交中、失败和窄屏等适用状态；错误反馈遵循请求层与页面层既有职责，不为同一异常重复提示。
- 保持键盘可访问性、可见焦点、正确标签和文字对比度；注释只解释非显然的展示模型或交互原因。

## 验证

1. 检查业务及 API 流程没有因纯 UI 调整而变化。
2. 检查新增样式复用 Token，标准 CRUD 页面没有重新实现通用工具栏、表格或分页逻辑。
3. 依据[前端项目规则](../../../src/react-admin/AGENTS.md)验证本次变更。静态预览运行原型构建，正式页面变更运行生产构建。适用时运行聚焦 lint 并检查受影响的交互。
4. 交付时说明视觉变化、状态覆盖、验证结果和无法完成的浏览器检查。
