---
name: vercel-react-best-practices
description: 针对明确的 React 性能优化、性能评审或已观察到的慢请求、包体增大和重复渲染，按当前运行栈选用规则。DedsiNative 管理端以 Vite 客户端为基线。
license: MIT
metadata:
  author: vercel
  version: "1.0.0"
---

# React 性能排查

先定位页面、交互及可观察的性能问题。核对当前模块的运行环境、依赖和已有机制。DedsiNative 的 React Admin 使用 Vite 与客户端路由，API 调用和分页状态分别由现有 API Service 和 CRUD 组件管理。一般的 UI 或功能修改继续沿用项目约定。

按现象读取相关规则，结合项目实现选用。

| 现象 | 在 Vite 客户端中检查 |
| --- | --- |
| 首屏或交互等待多个请求 | 在 Network 面板核对发起时间、依赖关系和重复请求。对互相独立的请求参考[并行等待](rules/async-parallel.md)。保留权限、业务顺序和过期响应处理。 |
| 首屏加载了很少使用的功能 | 查看生产构建的分块和 Network 面板，仅对确实影响首屏的可选模块考虑 Vite 支持的动态 `import()`。参考[按条件加载模块](rules/bundle-conditional.md)。项目公共组件照常从约定出口引入。 |
| 输入卡顿或无关区域反复渲染 | 使用 React Profiler 或可复现的交互定位开销。检查[Effect 依赖](rules/rerender-dependencies.md)、[派生状态](rules/rerender-derived-state-no-effect.md)或[延后昂贵渲染](rules/rerender-use-deferred-value.md)。 |
| 长列表或频繁事件消耗主线程 | 处理同一事件多次时，检查全局监听器的注册次数及卸载时的清理。滚动时掉帧则检查[长列表的绘制](rules/rendering-content-visibility.md)，保留 CRUD 组件已有的分页和加载行为。 |

`rules/` 中保留上游的专项参考。只有目标模块确实使用 Next.js、SSR、React Server Components 或 Server Actions 时，才选择与对应机制有关的规则，例如 `next/dynamic`、服务端缓存、流式 SSR 或 hydration。SWR 等库的专项规则也以模块已采用该依赖为前提。

用同一路径、数据量和构建模式比较修改前后的请求时序、加载资源量或渲染耗时。给出实际观察到的变化，缺少测量时将推断注明。按需从[完整索引](AGENTS.md)查找其他专项规则。
