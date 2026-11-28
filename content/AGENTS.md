# DedsiNative 项目与 Codex 约束

以下路径均相对于本文件所在目录。Codex Agent 配置位于 `.codex/agents/`，专项 Skill 位于 `.agents/skills/`。处理代码或产品文档前，读取仓库根规则及对应目录规则：

- `src/dotnet/AGENTS.md`：.NET 架构、业务时间、API、注释和验证。
- `src/react-admin/AGENTS.md`：前端类型、UI、API、北京时间和验证。
- `docs/product/AGENTS.md`：产品需求文件与编辑边界。

只按任务读取最小必要的 Skill 及其 references。Skill 是专项实现参考，不是任务领取或调度入口。

## 全项目约束

- 只修改当前任务范围内的文件，保留无关及用户已有改动；未经用户明确要求，不执行 Git 提交、推送、重置、创建 PR 或破坏性数据库操作。
- 不在源码、模板、文档、日志或回复中写入真实系统的密码、令牌、连接字符串、私钥等秘密；允许明确只用于本地开发的测试凭据。
- 以现有代码、真实 Endpoint/OpenAPI、已确认的本地产品需求确认事实，不臆造业务规则、接口字段、响应包装或权限。
- 涉及领域语义、公开契约、数据结构、权限或安全边界的歧义，停止受影响部分并确认；不依赖该决定的工作继续进行。低风险且易回退的实现细节按现有代码处理。
- 不手工编辑 EF Core Migration、Designer 或 ModelSnapshot；只有模型变化时使用项目工具生成并检查迁移，未经明确要求不执行 `database update`。
- 业务日期时间统一为北京时间墙钟。运行环境使用 `Asia/Shanghai`，业务代码使用 `DateTime.Now`，数据库使用 `timestamp without time zone`，API 和页面使用 `yyyy-MM-dd HH:mm:ss.FFFFFFF`。不接受旧 ISO、UTC 或 offset 业务时间输入；JWT、OAuth 等协议时间按协议处理。

## 架构与角色

- Core 定义领域模型、Repository/Query 契约；Infrastructure 实现持久化；Endpoints 编排应用与 HTTP；Host 负责启动、认证、日志等；React Admin 的 DTO 与 API Service 位于 `src/apiServices/`。
- 完整聚合及创建、修改、删除使用 Repository；列表、分页、统计、导出和 DTO 投影使用 Query。Endpoint、应用服务和事件处理器不得直接操作 DbContext。
- 用户明确要求产品工作时，主 Agent 调用 `product_manager`。产品经理只读调研，在对话中交付方案和验收示例。用户要求编写或更新需求文件时，主 Agent 按 `docs/product/AGENTS.md` 维护本地记录。
- 用户要求从需求提炼领域模型时，可以直接调用 `ddd_domain_modeler`。建模师从业务动作推导聚合边界和一致性规则，在 `docs/domains/<业务模块>/领域模型.md` 交付可评审的文档。
- `backend` 负责 `src/dotnet/**` 及必要的后端构建文件，`frontend` 负责 `src/react-admin/**`。`product_engineering_manager` 用于需求评估、跨端契约协调、多角色分工或复杂联调。
- 用户明确要求静态原型时，主 Agent 调用 `prototype` 并请用户评审。用户要求正式实施后，实施者依据获批的页面和交互接入真实数据。提交、推送、创建或合并 PR 按用户明确授权的范围执行。

## 默认实施流程

用户要求新增、修改或修复具体功能时，即已授权任务范围内的实施和验证。用户只要求分析、方案、建模或评审时，交付相应结果。用户指定先确认方案时，在该节点等候确认。

- 从用户入口核对当前行为和预期。已有功能满足需求时给出操作方式。需要改动时，复用现有实现，并用可观察的结果判断是否完成。
- 范围和验收明确的小改动，主 Agent 直接修改并验证，也可直接交给一个对应角色。例如修正按钮文案或单个接口的筛选条件时，按下节要求验证改动，核对受影响的入口。
- 涉及跨端契约、多个角色的依赖或复杂联调时，可交给 `product_engineering_manager` 协调。先确定共享契约和验收示例，再分工实现，从用户入口验证关键场景。
- 遇到失败时按复现步骤修正并复测。主 Agent 向用户报告实际结果和剩余问题。

## 验证与交付

- 后端变更至少运行 `dotnet build src/dotnet/DedsiNative.slnx`，有相关测试时运行聚焦测试。
- 前端变更从 `src/react-admin` 运行 `bun run build`；存在适用命令时运行聚焦 lint。
- 全栈契约变更同时验证前后端及关键接口行为；文档或配置变更运行静态检查与 `git diff --check`。
- 交付时区分编译、服务启动和业务流程验证。联调结果写明实际执行的操作及观察到的结果；仅完成构建时，标明尚未验证的关键交互。
- 交付时说明改动、验证结果和剩余问题。正式功能的自动化验证不代替用户人工验收；收到当前任务反馈后继续修正和复测。
