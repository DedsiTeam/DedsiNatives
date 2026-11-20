# 持久化示例代码

以下示例以 `Product` 聚合为基准，展示映射、DbContext、仓储和分页查询的标准写法。

## 目录

- [实体映射](#实体映射)
- [DbContext](#dbcontext)
- [仓储实现](#仓储实现)
- [查询实现](#查询实现)
- [输出检查](#输出检查)

## 实体映射

文件：`EntityFrameworkCore/Configurations/ProductConfiguration.cs`

```csharp
using DedsiNative.Products;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DedsiNative.EntityFrameworkCore.Configurations;

/// <summary>
/// 产品聚合根的 EF Core 映射配置。
/// </summary>
public sealed class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    /// <summary>
    /// 配置产品表、主键、字段约束、审计字段和并发令牌。
    /// </summary>
    /// <param name="builder">产品实体类型构建器。</param>
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("Products", DedsiNativeCoreConsts.DbSchemaName);

        // 产品使用 26 位 ULID 字符串作为领域主键。
        builder.HasKey(product => product.Id);
        builder.Property(product => product.Id)
            .HasMaxLength(ProductConsts.UlidLength)
            .IsRequired();

        builder.Property(product => product.Name)
            .HasMaxLength(ProductConsts.MaxNameLength)
            .IsRequired();

        // PostgreSQL 使用 decimal(18,2) 保存金额，避免浮点精度损失。
        builder.Property(product => product.Price)
            .HasPrecision(18, 2)
            .IsRequired();

        // 审计时间统一使用北京时间，具体时钟策略由基础设施模块配置。
        builder.Property(product => product.CreationTime)
            .IsRequired();

        builder.Property(product => product.CreatorId)
            .IsRequired();

        builder.Property(product => product.CreatorName)
            .HasMaxLength(64)
            .IsRequired(false);

        // 将并发戳配置为乐观并发令牌，防止静默覆盖并发更新。
        builder.Property(product => product.ConcurrencyStamp)
            .HasMaxLength(40)
            .IsRequired(false)
            .IsConcurrencyToken();
    }
}
```

## DbContext

在 `DedsiNativeDbContext` 中声明数据集。

```csharp
/// <summary>
/// 产品聚合根对应的数据集。
/// </summary>
public DbSet<Product> Products { get; set; }
```

新增映射会由现有 `OnModelCreating` 中的 `ApplyConfigurationsFromAssembly` 加载。[DbContext 实现](../../../../src/dotnet/src/DedsiNative.Infrastructure/EntityFrameworkCore/DedsiNativeDbContext.cs)

## 仓储实现

文件：`EntityFrameworkCore/Repositories/ProductRepository.cs`

```csharp
using Dedsi.EntityFrameworkCore.Repositories;
using DedsiNative.Products;
using Volo.Abp.EntityFrameworkCore;

namespace DedsiNative.EntityFrameworkCore.Repositories;

/// <summary>
/// 产品仓储的 EF Core 实现。
/// </summary>
/// <param name="dbContextProvider">产品数据库上下文提供者。</param>
public sealed class ProductRepository(
    IDbContextProvider<DedsiNativeDbContext> dbContextProvider)
    : DedsiEfCoreRepository<DedsiNativeDbContext, Product, string>(
        dbContextProvider),
      IProductRepository;
```

## 查询实现

文件：`EntityFrameworkCore/Queries/ProductQuery.cs`

Query 承载列表、分页、统计、导出和 DTO 投影，不返回实体、聚合根或 `IQueryable`；查询完整领域模型或聚合明细时，通过仓储 `GetAsync(id, true, cancellationToken)` 加载完整聚合。
可选筛选条件使用 `WhereIf` 链式组合。

```csharp
using DedsiNative.Products;
using Microsoft.EntityFrameworkCore;

namespace DedsiNative.EntityFrameworkCore.Queries;

/// <summary>
/// 产品查询服务的 EF Core 实现。
/// </summary>
/// <param name="dbContext">DedsiNative 数据库上下文。</param>
public sealed class ProductQuery(DedsiNativeDbContext dbContext)
    : IProductQuery
{
    /// <summary>
    /// 按名称筛选产品，并根据导出模式决定是否分页。
    /// </summary>
    /// <param name="query">产品分页查询条件。</param>
    /// <param name="cancellationToken">用于取消异步查询的令牌。</param>
    /// <returns>产品分页查询结果。</returns>
    public async Task<ProductPagedQueryOutput> GetPagedAsync(
        ProductPagedQueryInput query,
        CancellationToken cancellationToken)
    {
        var name = query.Name?.Trim();
        var products = dbContext.Products
            .AsNoTracking()
            .WhereIf(
                !string.IsNullOrEmpty(name),
                product => product.Name.Contains(name!));

        var totalCount = await products.LongCountAsync(cancellationToken);

        products = products.OrderByDescending(product => product.CreationTime).ThenBy(product => product.Id);
        if (!query.IsExport)
        {
            products = products
                .Skip(query.SkipCount)
                .Take(query.MaxResultCount);
        }

        var items = await products
            .Select(product => new ProductQueryItemDto(
                product.Id,
                product.Name,
                product.Price))
            .ToArrayAsync(cancellationToken);

        return new ProductPagedQueryOutput(totalCount, items);
    }
}
```

## 输出检查

- 把所有业务名称、字段、长度和精度替换为目标聚合的真实要求。
- 不保留示例中的 `Product` 名称。
- 在 `DedsiNativeDbContext` 中声明聚合需要的 DbSet。
- 查询条件必须逐项对应正确实体属性。
- 查询完整产品领域模型或聚合明细时注入 `IProductRepository` 并调用 `GetAsync(id, true, cancellationToken)`；列表、分页、统计、导出和 DTO 投影注入 `IProductQuery`。
- Query 实现主构造函数注入 `DedsiNativeDbContext`，Repository 实现主构造函数注入 `IDbContextProvider<DedsiNativeDbContext> dbContextProvider`；Endpoint、应用服务和事件处理器均不直接注入或操作 DbContext。
- 创建、修改和删除必须通过 Repository；Query 默认使用 `AsNoTracking()` 并在数据库端完成查询和 DTO 投影。
- 模型修改完成后按 `migrations.md` 生成迁移。
