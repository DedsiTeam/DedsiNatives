import type { ComponentType } from 'react';

export interface PrototypeDefinition {
  title: string;
  description?: string;
  component: ComponentType;
}

/**
 * 已进入评审的静态原型注册表。
 *
 * 登记键使用大写，例如 WI-USER-SEARCH。新页面可放在计划使用的目录；
 * 已上线页面的改版组件仅从本表引入，并使用独立的预览样式。
 * 原型通过评审并获实施授权后，将批准的交互接入正式页面并移除登记项。
 */
export const prototypeRegistry: Readonly<Record<string, PrototypeDefinition>> = {};
