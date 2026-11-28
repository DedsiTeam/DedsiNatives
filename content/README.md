# DedsiNative 解决方案

基于 .NET 11、ABP Framework、FastEndpoints 和 PostgreSQL 的 Clean Architecture 解决方案模板。

## 技术栈

- **后端**：.NET 11、ABP Framework、FastEndpoints、EF Core、PostgreSQL
- **服务编排**：.NET Aspire (`src/dotnet/asipres/DedsiNative.AppHost`)
- **前端**：React 19、TypeScript、Vite、Ant Design (`src/react-admin/`)

## 目录结构

```text
├── src/
│   ├── dotnet/
│   │   ├── src/
│   │   │   ├── DedsiNative.Core/            # 领域层：实体、领域事件、仓储接口
│   │   │   ├── DedsiNative.Infrastructure/  # 基础设施层：EF Core 与仓储实现
│   │   │   └── DedsiNative.Endpoints/       # FastEndpoints API 接口层
│   │   ├── host/
│   │   │   └── DedsiNative.Host/            # 应用启动与中间件宿主
│   │   ├── asipres/
│   │   │   ├── DedsiNative.AppHost/         # .NET Aspire 编排项目
│   │   │   └── DedsiNative.ServiceDefaults/ # Aspire 服务默认配置
│   │   └── DedsiNative.slnx
│   └── react-admin/                          # React 前端管理后台
└── docs/                                     # 产品需求、领域建模文档与流程模板
```

## 快速开始

### 1. 数据库配置与迁移

1. 检查并修改 `src/dotnet/host/DedsiNative.Host/appsettings.json` 中的 PostgreSQL 数据库连接字符串。
2. 执行 EF Core 迁移创建数据库表：
   ```bash
   dotnet ef database update --project src/dotnet/src/DedsiNative.Infrastructure --startup-project src/dotnet/host/DedsiNative.Host
   ```

### 2. 启动应用

#### 方式一：使用 .NET Aspire 启动（推荐）
首次运行前，为 Seq 管理员设置本机 User Secrets：

```bash
dotnet user-secrets set "Parameters:SeqAdminPassword" "<自定义强密码>" \
  --project src/dotnet/asipres/DedsiNative.AppHost
```

运行 Aspire AppHost 启动全套服务（包含后端 API、Aspire Dashboard 与 Seq）：
```bash
dotnet run --project src/dotnet/asipres/DedsiNative.AppHost
```

Seq 页面位于 `http://localhost:15341`，用于持久化查询两项 .NET 服务的结构化日志；Aspire Dashboard 继续用于查看开发期日志、链路和指标。Seq 数据保存在 Docker volume 中。独立启动服务时，未配置 `SEQ_URI` 就不会向 Seq 发送日志。

#### 方式二：独立启动后端 API
```bash
dotnet run --project src/dotnet/host/DedsiNative.Host
```

#### 方式三：启动前端项目
```bash
cd src/react-admin
bun install   # 或 npm install
bun dev       # 或 npm run dev
```

#### 静态原型评审

在 Codex 中要求制作静态原型后，主 Agent 调用 `prototype` 将页面写入正式前端目录。原型不调用后端，不使用 Mock 数据，可通过专用入口在本地预览。

```bash
cd src/react-admin
bun run dev:prototype
```

通过 `http://localhost:11026/__prototype/WI-<id>` 评审登记的页面。详细流程参考 [前端静态原型晋级流程](docs/work-item-templates/frontend-static-prototype-workflow.md)。

## Codex 开发规范

通用规则见 [AGENTS.md](AGENTS.md)，后端、前端和产品文档分别使用各目录的 `AGENTS.md`。专用 Agent 位于 [`.codex/agents/`](.codex/agents/)，技能位于 [`.agents/skills/`](.agents/skills/)。并发和派工层数见 [Codex 配置](.codex/config.toml)。

- 讨论产品方案时，`product_manager` 只读调研，给出预期行为、方案取舍和验收示例。需要保存需求时，由主 Agent 写入本地需求文件。
- 提炼领域模型时，`ddd_domain_modeler` 按模块记录聚合边界、业务规则和成功、失败用例。
- 实施功能时，`product_engineering_manager` 先核对现有入口和最小改动，再按需派给 `backend`、`frontend`，跟进联调和验收。用户明确要求原型时，主 Agent 调用 `prototype`，将批准的页面交给产研经理安排前端接入。

业务时间从写入、存储到显示统一为北京时间，API 使用 `yyyy-MM-dd HH:mm:ss.FFFFFFF`。前端可运行 `bun run build` 和 `bun run lint` 验证。

模板配置只包含 `CHANGE_ME` 占位符。运行宿主前请通过环境变量提供实际敏感配置：`ConnectionStrings__DedsiNativeDB`、`ConnectionStrings__DedsiNativeRabbitMQ` 和 `Jwt__Secret`；通过 Aspire 启动时还需配置 `Parameters__PostgresPassword`、`Parameters__RabbitMqUserName` 和 `Parameters__RabbitMqPassword`。不要把真实值提交到仓库。

## 文档存放规范

`docs/product/` 保存本地需求、验收标准、评审结论和实施记录。建模时在 `docs/domains/<业务模块>/领域模型.md` 保存领域模型。`docs/work-item-templates/` 保存可复用流程模板。

产研一体流程请参考：[产研一体需求流程](docs/product/README.md)。

前端 UI 规范请参考：[dedsi-style-react-admin-ui](.agents/skills/dedsi-style-react-admin-ui/SKILL.md)。
