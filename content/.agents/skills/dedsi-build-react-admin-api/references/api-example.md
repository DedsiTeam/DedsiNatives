# API 示例代码

以下示例以 `Product` 模块展示标准 DTO、Service 和统一导出方式。其创建、详情和分页响应与 [Product Endpoint 示例](../../dedsi-build-fastendpoint/references/endpoint-examples.md) 对应。调用已有接口时，以该接口的实际 JSON 为准。

## 文档导航

- [目录](#目录)
- [输入 DTO](#输入-dto)
- [结果 DTO](#结果-dto)
- [API Service](#api-service)
- [统一导出](#统一导出)
- [请求客户端的无 any 写法](#请求客户端的无-any-写法)

## 目录

```text
src/apiServices/modules/product/
├─ dtos/
│  ├─ product-input.dto.ts
│  └─ product-result.dto.ts
└─ product.service.ts
```

## 输入 DTO

文件：`dtos/product-input.dto.ts`

```ts
import type { PageInputDto } from '../../../core/base-dto';

/**
 * 产品分页查询参数。
 */
export interface ProductQueryInputDto extends PageInputDto {
  /** 省略或传 null 时都不按名称过滤。 */
  name?: string | null;
}

/**
 * 创建产品的请求参数。
 */
export interface CreateProductInputDto {
  /** 产品名称，不能为空。 */
  name: string;
  /** 产品单价，单位为元且不能小于零。 */
  price: number;
}

/**
 * 更新产品的请求参数。
 */
export interface UpdateProductInputDto {
  /** 产品名称，不能为空。 */
  name: string;
  /** 产品单价，单位为元且不能小于零。 */
  price: number;
}
```

## 结果 DTO

文件：`dtos/product-result.dto.ts`

```ts
/**
 * 产品列表中的单行数据。
 */
export interface ProductRowResultDto {
  /** 产品唯一标识。 */
  id: string;
  /** 产品名称。 */
  name: string;
  /** 产品单价，单位为元。 */
  price: number;
}

/**
 * 产品分页查询结果。
 */
export interface ProductPageResultDto {
  /** 符合条件的记录总数。 */
  totalCount: number;
  /** 当前页的产品数据。 */
  items: ProductRowResultDto[];
}

/**
 * 产品详情结果。
 */
export type ProductResultDto = ProductRowResultDto;

/** 创建产品后返回的领域标识。 */
export interface CreateProductResultDto {
  /** 新产品的唯一标识。 */
  id: string;
}
```

| JSON 属性 | 只接受字符串 | 同时接受字符串和 `null` |
| --- | --- | --- |
| 必须出现 | `name: string` | `name: string \| null` |
| 可以省略 | `name?: string` | `name?: string \| null` |

上例的名称筛选接受省略和显式空值。登录审计详情中的 `userAgent: string | null` 则表示响应包含该字段，未记录 User-Agent 时其值为 `null`。

如果实际业务响应包含日期时间，DTO 使用字符串保留后端的北京时间格式 `yyyy-MM-dd HH:mm:ss.FFFFFFF`。

## API Service

文件：`product.service.ts`

```ts
import request from '../../core/request';
import type {
  CreateProductInputDto,
  ProductQueryInputDto,
  UpdateProductInputDto,
} from './dtos/product-input.dto';
import type {
  CreateProductResultDto,
  ProductPageResultDto,
  ProductResultDto,
} from './dtos/product-result.dto';

/**
 * 产品模块 API 服务。
 */
export class ProductApiService {
  /**
   * 分页查询产品。
   * @param input 分页和筛选条件。
   */
  static getPageList(input: ProductQueryInputDto): Promise<ProductPageResultDto> {
    return request.post<ProductPageResultDto, ProductQueryInputDto>(
      '/product/pagedQuery',
      input,
    );
  }

  /**
   * 获取产品详情。
   * @param id 产品唯一标识。
   */
  static getById(id: string): Promise<ProductResultDto> {
    return request.get<ProductResultDto>(
      `/product/${encodeURIComponent(id)}`,
    );
  }

  /**
   * 创建产品并返回新产品标识。
   * @param input 创建产品参数。
   */
  static create(input: CreateProductInputDto): Promise<CreateProductResultDto> {
    return request.post<CreateProductResultDto, CreateProductInputDto>('/product/create', input);
  }

  /**
   * 更新指定产品。
   * @param id 产品唯一标识。
   * @param input 更新产品参数。
   */
  static update(id: string, input: UpdateProductInputDto): Promise<boolean> {
    return request.post<boolean, UpdateProductInputDto>(
      `/product/update/${encodeURIComponent(id)}`,
      input,
    );
  }

  /**
   * 删除指定产品。
   * @param id 产品唯一标识。
   */
  static delete(id: string): Promise<boolean> {
    return request.post<boolean>(
      `/product/delete/${encodeURIComponent(id)}`,
    );
  }
}
```

## 统一导出

在 `src/apiServices/index.ts` 添加：

```ts
export { ProductApiService } from './modules/product/product.service';
export type {
  CreateProductInputDto,
  ProductQueryInputDto,
  UpdateProductInputDto,
} from './modules/product/dtos/product-input.dto';
export type {
  CreateProductResultDto,
  ProductPageResultDto,
  ProductResultDto,
  ProductRowResultDto,
} from './modules/product/dtos/product-result.dto';
```

## 请求客户端的无 any 写法

修改通用客户端时采用准确泛型：

```ts
public get<TResponse>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  return this.instance
    .get<TResponse>(url, config)
    .then((response) => response.data);
}

public post<TResponse, TBody = unknown>(
  url: string,
  data?: TBody,
  config?: AxiosRequestConfig<TBody>,
): Promise<TResponse> {
  return this.instance
    .post<TResponse, AxiosResponse<TResponse, TBody>, TBody>(url, data, config)
    .then((response) => response.data);
}
```

必须结合当前 Axios 版本验证泛型签名。本项目响应拦截器保留 `AxiosResponse`，由 `HttpClient` 方法统一解包 `response.data`，因此 Service 直接接收 `TResponse`，不能再次访问 `.data`。
