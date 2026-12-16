<a href="https://uni-helper.js.org/vite-plugin-uni-platform-modifier"><img src="https://cdn.jsdelivr.net/gh/uni-helper/vite-plugin-uni-platform-modifier@main/banner.svg" alt="banner" width="100%"/></a>

# vite-plugin-uni-platform-modifier

<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/uni-helper/vite-plugin-uni-platform-modifier@main/logo.svg" alt="logo" width="256" height="256"/>
</p>

<p align="center">
  <a href="https://github.com/uni-helper/vite-plugin-uni-platform-modifier/blob/main/LICENSE"><img src="https://img.shields.io/github/license/uni-helper/vite-plugin-uni-platform-modifier?style=for-the-badge&labelColor=005947&color=eee" alt="License"></a>
  <a href="https://github.com/uni-helper/vite-plugin-uni-platform-modifier/stargazers"><img src="https://img.shields.io/github/stars/uni-helper/vite-plugin-uni-platform-modifier?style=for-the-badge&labelColor=005947&color=eee" alt="Stars"></a>
  <a href="https://npmx.dev/package/@uni-helper/vite-plugin-uni-platform-modifier"><img src="https://img.shields.io/npm/v/@uni-helper/vite-plugin-uni-platform-modifier?style=for-the-badge&labelColor=005947&color=eee" alt="NPM Version"></a>
  <a href="https://npmx.dev/package/@uni-helper/vite-plugin-uni-platform-modifier"><img src="https://img.shields.io/npm/dm/@uni-helper/vite-plugin-uni-platform-modifier?style=for-the-badge&labelColor=005947&color=eee" alt="NPM Downloads"></a>
</p>

<p align="center">
  <a href="https://github.com/kejunmao"><img src="https://img.shields.io/badge/Author-KeJun-blue?style=for-the-badge" alt="Author"></a>
  <a href="https://github.com/ModyQyW"><img src="https://img.shields.io/badge/Maintainer-ModyQyW-blue?style=for-the-badge" alt="Maintainer"></a>
</p>

为属性、指令提供平台修饰符并按需编译。

不想看文档？直接问 AI 🤖 <a href="https://deepwiki.com/uni-helper/vite-plugin-uni-platform-modifier"><img src="https://deepwiki.com/badge.svg" alt="Ask DeepWiki"></a>

## 简介

本插件为 uni-app 模板的属性与指令提供平台修饰符。你可以在同一个属性上按平台写多份取值，例如 `class.h5`、`@click.mp-weixin` 和 `v-text.app`。

编译时，插件读取当前平台（`UNI_PLATFORM`）。插件为每组属性保留匹配的一份。没有平台匹配时，插件保留默认值。

插件处理 `.vue`、`.nvue` 和 `.uvue` 文件。插件不处理 `.uts` 文件。uni-app x 支持蒸汽模式（vapor）和 TS/JS 脚本。插件不支持 uni-app x VDOM 模式和 UTS。

插件使用 `@vue/compiler-dom` 解析模板。插件使用 `magic-string` 改写源码，并生成 sourcemap。

## 安装

```bash
pnpm i -D @uni-helper/vite-plugin-uni-platform-modifier
```

本插件要求 Vite 5。peer 依赖为 `vite ^5.0.0`。

## 使用

### 配置

```ts
// vite.config.ts
import Uni from '@dcloudio/vite-plugin-uni'
import UniPlatformModifier from '@uni-helper/vite-plugin-uni-platform-modifier'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [Uni(), UniPlatformModifier()],
})
```

插件也提供命名导出。两种引入方式等价：

```ts
import { VitePluginUniPlatformModifier } from '@uni-helper/vite-plugin-uni-platform-modifier'
```

> 自 0.2.0 起，插件工厂函数名为 `VitePluginUniPlatformModifier`。旧名 `VitePluginUniPlatformVOnModifier` 是笔误，已移除。

### 编写代码

```html
<button
  v-text="'hello'"
  v-text.h5.mp-weixin="'h5&mp-weixin'"
  class.h5="h5-class"
  class="default-class"
  @click.h5="handleH5Click"
  @click="handleDefaultClick"
/>
```

### 编译结果

<details>

<summary>编译到 H5</summary>

```html
<button
  v-text="'h5&mp-weixin'"
  class="h5-class"
  @click="handleH5Click"
/>
```
</details>
<details>

<summary>编译到微信小程序</summary>

```html
<button
  v-text="'h5&mp-weixin'"
  class="default-class"
  @click="handleDefaultClick"
/>
```
</details>
<details>

<summary>编译到其他平台</summary>

```html
<button
  v-text="'hello'"
  class="default-class"
  @click="handleDefaultClick"
/>
```
</details>

### uni-app x

插件处理 uni-app x 项目的 `.uvue` 文件。推荐使用 `<script setup lang="ts">`。

在蒸汽模式下，如果省略 `lang`，插件使用全局配置的默认值。HBuilderX 5.31 及更高版本默认使用 `ts`。

插件只改写 `<template>` 中的属性。插件不改写 `<script>` 和 `<style>` 的内容。

uni-app x 的 App 构建使用 `UNI_PLATFORM=app`。子平台的值写在以下环境变量中：

- `UNI_APP_PLATFORM`：`android`、`ios` 或 `harmony`。
- `UNI_UTS_PLATFORM`：`app-android`、`app-ios` 或 `app-harmony`。

因此，`class.app` 和 `class.app-android` 等修饰符可以正常工作。

### 支持的修饰符

可用平台名来自 [`@uni-helper/uni-env`](https://github.com/uni-helper/uni-env) 导出的 `builtInPlatforms`。请以实际安装的版本为准：

```js
[
  'app',
  'app-android',
  'app-harmony',
  'app-ios',
  'app-plus',
  'h5',
  'mp-360',
  'mp-alipay',
  'mp-baidu',
  'mp-harmony',
  'mp-jd',
  'mp-kuaishou',
  'mp-lark',
  'mp-qq',
  'mp-toutiao',
  'mp-weixin',
  'mp-xhs',
  'quickapp-webview',
  'quickapp-webview-huawei',
  'quickapp-webview-union',
  'web',
]
```

插件按当前构建的环境变量选择平台：

- `UNI_PLATFORM`：当前平台。
- `UNI_APP_PLATFORM`：uni-app x App 子平台。
- `UNI_UTS_PLATFORM`：uni-app x App UTS 平台。
- `UNI_SUB_PLATFORM`：快应用子平台。

`h5` 和 `web` 表示同一个浏览器目标。写任意一个都会生效。其余平台名必须精确匹配。

同一属性匹配多个当前平台修饰符时，插件使用第一个修饰符，并输出构建警告。

## 参与贡献

欢迎提交 [Issue](https://github.com/uni-helper/vite-plugin-uni-platform-modifier/issues) 和 Pull Request。开发流程见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 许可证

[MIT](https://github.com/uni-helper/vite-plugin-uni-platform-modifier/blob/main/LICENSE)
