# vite-plugin-uni-platform-modifier

本仓库是 Vite 插件，为 uni-app 模板的属性和指令提供平台修饰符。同一个属性可以按平台写多份取值，例如 `class.h5` 和 `@click.mp-weixin`。编译时，插件按 `UNI_PLATFORM` 为每组属性保留匹配的一份。

插件支持 `.vue`、`.nvue` 和 `.uvue` 文件。插件不处理 `.uts` 文件。uni-app x 支持蒸汽模式（vapor）和 TS/JS 脚本。插件不支持 uni-app x VDOM 模式和 UTS。

## 项目

- **语言与模块**：TypeScript，启用 `strict`（见 `tsconfig.json`）。根 `package.json` 就是发布包，模块类型为 `"type": "module"`。`tsdown` 构建到 `dist/`，产物为 ESM、CJS 和类型声明。
- **Node**：26（见 `.node-version`）。
- **包管理器**：pnpm 12.14.0（见根 `package.json` 的 `packageManager`）。依赖版本集中在 `pnpm-workspace.yaml` 的 `catalog:`。`package.json` 中的依赖版本一律写 `"catalog:"`。升级依赖时，只改 catalog。
- **测试**：使用 Vitest。`vitest.config.ts` 将覆盖率范围限定为 `src/**`，provider 为 `v8`。测试位于根 `test/`。测试直接 import `src/`，不依赖 `dist/`。
- **Lint**：使用 `@antfu/eslint-config`（flat config）。仓库已提交 `.vscode/settings.json`。该文件关闭 Prettier，启用 ESLint 自动修复，并静默风格规则。
- **Workspace**：只有 `playground`。它是示例 uni-app 应用，manifest 中的 name 是 `vitesse-uni-app`。`playground/vite.config.ts` 直接 import `../src/index`，不经过 `dist/`。
- **Peer 依赖**：`vite ^5.0.0`。
- **平台来源**：可用修饰符来自 `@uni-helper/uni-env` 导出的 `builtInPlatforms`（当前 21 个）。当前平台标识来自 `platform`（`UNI_PLATFORM`）。插件还读取 `appPlatform`（`UNI_APP_PLATFORM`）、`utsPlatform`（`UNI_UTS_PLATFORM`）和 `subPlatform`（`UNI_SUB_PLATFORM`）。`h5` 和 `web` 互为别名。插件不硬编码平台列表。

## 命令

```bash
# 安装依赖
pnpm install

# 构建到 dist/（ESM、CJS 和类型声明）
pnpm build

# watch 模式构建
pnpm dev

# 检查
pnpm test                       # Vitest watch 模式
pnpm coverage                   # vitest run --coverage（coverage-v8）
pnpm lint
pnpm lint:fix
pnpm typecheck                  # tsc --noEmit

# playground（直接使用 src/，不需要先构建）
pnpm -C playground dev:h5
pnpm -C playground dev:mp-weixin
pnpm -C playground run dev:app  # 其他平台见 playground/package.json
pnpm -C playground typecheck    # 使用 vue-tsc 检查 playground

# 发布（仅维护者）
pnpm release                    # bumpp：更新版本、提交、创建 v* tag 并推送
```

## 架构

| 路径 | 职责 |
| --- | --- |
| `src/index.ts` | Vite 插件入口。导出 `VitePluginUniPlatformModifier`（命名导出和默认导出）。插件设置 `enforce: 'pre'`。`configResolved` 将解析后的 Vite logger 注入 `utils`，使用户的 `logLevel` 和 `customLogger` 生效。`transform` 将工作交给 `Context`。 |
| `src/context.ts` | `Context` 使用 `createFilter('**/*.{vue,nvue,uvue}')`，只放行 `.vue`、`.nvue` 和 `.uvue`。过滤表达式不匹配 `.uts`，也不匹配带 query 的 ID。`transform` 先解析源码，再查找根 `template`，然后调用 `transformProps`。只有源码发生变化时，`transform` 才返回 `{ code, map }`。 |
| `src/utils.ts` | 核心改写逻辑。 |
| `src/constants.ts` | `pluginName`。 |
| `test/` | 单元测试和 fixture 驱动的快照测试。fixture 包含 `.vue` 和 `.uvue` 文件。测试 mock `@uni-helper/uni-env`，并将平台固定为 `mp-weixin`。 |
| `playground/` | 示例 uni-app 应用。 |

`transformProps` 的选择规则（见 `src/utils.ts`）：

1. 插件将属性名和平台修饰符归一化，再按属性名分组。
2. 插件从源码中移除整组属性。
3. 插件选择第一条修饰符匹配当前平台的属性。如果有多个匹配，插件输出警告，并选择第一条。
4. 插件使用 `computedPropSource` 删除平台修饰符。
5. 插件将结果写回无修饰符默认属性的位置。没有默认属性时，插件将结果写回匹配的平台属性位置。

输出中属性的位置由保留的属性决定。`computedPropSource` 保留动态参数 `[...]` 内的点、属性名后的空白和其他非平台修饰符。

## 约定

- **提交信息**：遵循 Conventional Commits（`feat:`、`fix:`、`docs:`、`test:`、`chore:` 等）。破坏性变更需要加 `!` 或 `BREAKING CHANGE:`。
- **测试方式**：测试模板改写行为时，在 `test/fixtures/` 中添加 `.vue`、`.nvue` 或 `.uvue` 样例。`context.test.ts` 会自动遍历样例并生成快照。快照失败时，先人工确认新输出，再运行 `pnpm test -u`。
- **CI**：`.github/workflows/ci.yml` 在 push 或 PR 到 `main` 时运行，也在 merge group 中运行。矩阵为 ubuntu、macos、windows 和 Node 22、24、26。CI 运行 build、lint、test、typecheck 和 playground H5、微信小程序构建。本地等价检查命令为 `pnpm lint`、`pnpm typecheck` 和 `pnpm exec vitest run`。
- **发布**：`pnpm release`（bumpp）更新版本，提交改动，创建 `v*` tag，并推送。tag 触发 `.github/workflows/release.yml`。工作流运行 `changelogithub` 创建 GitHub Release，再运行 `pnpm publish --access public --no-git-checks` 发布到 npm。`prepublishOnly` 先运行 `pnpm build`。发布使用 npm trusted publishing（OIDC）。npmjs.com 的包设置必须已将本仓库的 release 工作流登记为可信发布者。
- **文档同步**：改动脚本、插件行为、导出名或支持的扩展名时，同步更新 `README.md`、`CONTRIBUTING.md` 和本文件。
