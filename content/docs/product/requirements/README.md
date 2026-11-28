# 需求编写文件

本目录保存本地需求、验收标准、评审结论和实施记录。用户要求保存或更新需求时，主 Agent 根据产品讨论结果维护相应文件。

命名格式：

```text
YYYY-MM-DD-<lowercase-kebab-case>.md
```

例如：

```text
2026-08-28-user-search.md
```

使用 [产品需求模板](../templates/product-requirement.md) 创建文件。通过 frontmatter 中的 `status` 和 `updated` 区分草稿、已确认需求和已完成需求，状态分别为 `draft`、`confirmed` 和 `completed`。

交付实施时，注明需求文件路径和具体编码任务，写清业务上下文、适用的接口契约和验收标准。小改动由主 Agent 完成或直接委派，涉及跨端契约、多角色依赖或复杂联调时可交给产研经理。
