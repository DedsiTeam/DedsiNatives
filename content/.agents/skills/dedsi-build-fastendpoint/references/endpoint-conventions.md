# Endpoint 约定

## 目录布局

```text
DedsiNative.Endpoints/
└── Endpoints/ProductEndpoints/
    ├── CreateProductEndpoint.cs
    ├── GetProductEndpoint.cs
    ├── UpdateProductEndpoint.cs
    ├── DeleteProductEndpoint.cs
    └── PagedProductEndpoint.cs
```

单个 Endpoint 的请求、响应和处理方法可以放在同一文件。字典创建端点同时演示相对路由、创建权限和带 `id` 的响应。[CreateDictionaryEndpoint](../../../../src/dotnet/src/DedsiNative.Endpoints/Endpoints/DictionaryEndpoints/CreateDictionaryEndpoint.cs)

## 共置规则

- Request、Response 和 Endpoint 必须位于同一个功能目录。
- 默认将一个 Endpoint 的 Request、Response 和 Endpoint 写在同一个文件，保持阅读路径短。
- 多个 Endpoint 共用的 DTO 可提取到同一功能目录，例如 `DictionaryEndpointDtos.cs`。
- Validator 只服务一个请求时，优先与 Endpoint 同文件；较大时拆成同目录的 `{Request}Validator.cs`。
- 不把多个不同 Endpoint 类塞入同一个文件。

## DTO

- 请求优先使用 `sealed record`；需要继承分页基类或可变绑定属性时使用 class。
- 响应使用专用 DTO，不暴露领域实体或 EF Core IQueryable。
- 为 record 本身和每个位置参数写中文 XML 文档。
- 分页请求继承项目的 `DedsiPagedRequestDto`，分页响应继承 `DedsiPagedResultDto<T>`。

## 授权和响应

- 默认要求认证，只有登录、健康检查等明确公开接口使用 `AllowAnonymous()`。
- 返回与结果语义一致的状态码，不用 `200 + false` 表示所有失败。
- 对不存在、冲突、验证失败和未授权分别使用合适的 FastEndpoints 响应方法。
- 不在日志或响应中泄露密码、Token、连接字符串或敏感个人信息。

## 查询

- 查询完整领域模型或聚合明细时，通过 `I{Feature}Repository.GetAsync(id, true, cancellationToken)` 加载完整聚合，不在 Query 中重复实现完整聚合加载。
- 列表、分页、统计、导出和 DTO 投影在 Core 定义 `I{Feature}Query`，在 Infrastructure 实现查询和 EF Core 投影。
- 分页 Query 使用 `WhereIf` 逐项组合可选筛选条件。
- Endpoint 只负责接收查询参数、调用仓储或查询服务并发送响应。
- Query 实现必须通过主构造函数注入 `DedsiNativeDbContext`。
- Query 默认使用 `AsNoTracking()`，在数据库端完成筛选、排序、分页、统计和 DTO 投影，且不返回实体、聚合根或 `IQueryable`。
- 先过滤并统计总数，再按稳定顺序投影。导出时保留排序，跳过分页。
- 对每一个筛选字段检查对应实体属性，禁止复制粘贴后保留错误属性。

## 写入

- 创建、修改和删除必须通过 `I{Feature}Repository` 完成。
- 修改或删除前可由 Repository 加载完整聚合，再调用领域方法改变状态。
- Repository 实现必须通过主构造函数注入 `IDbContextProvider<DedsiNativeDbContext> dbContextProvider`。
- Endpoint、应用服务和事件处理器不得直接注入或操作 DbContext。
