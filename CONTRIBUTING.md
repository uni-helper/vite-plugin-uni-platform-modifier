# 参与贡献

感谢你为本项目提交改动。本文档说明本地开发、测试、提交和发布流程。

## 前置条件

- [Node.js](https://nodejs.org/) 26（见仓库根目录 `.node-version`）。
- [pnpm](https://pnpm.io/) 12.14.0（见根 `package.json` 的 `packageManager` 字段）。

## 仓库结构

```shell
vite-plugin-uni-platform-modifier/
├── .github/workflows/  CI 与发布工作流
├── src/                插件源码（入口 index.ts，核心改写逻辑在 utils.ts）
├── test/               测试文件
│   ├── fixtures/       模板样例（.vue、.nvue、.uvue）
│   └── __snapshots__/  快照文件
├── playground/         示例 uni-app 项目
├── README.md           使用文档
├── CONTRIBUTING.md     开发指南
└── AGENTS.md           AI 编程代理规则
```

## 本地开发

以下命令均在仓库根目录执行：

```bash
# 安装依赖
pnpm install

# 构建到 dist/（esm + cjs + d.ts）
pnpm build

# watch 模式构建（修改 src 时使用）
pnpm dev

# 运行测试
pnpm test

# 运行测试并生成覆盖率
pnpm coverage

# 代码检查
pnpm lint
pnpm lint:fix

# 类型检查
pnpm typecheck

# 构建 playground（H5 / 微信小程序）
pnpm run build:play:h5
pnpm run build:play:mp-weixin
```

`playground` 是示例 uni-app 项目。`vite.config.ts` 直接 import `../src/index`。调试插件不需要先运行 `pnpm build`：

```bash
# 以 H5 / 微信小程序启动 playground
pnpm -C playground dev:h5
pnpm -C playground dev:mp-weixin

# 其他平台见 playground/package.json，例如 dev:app、dev:mp-alipay
```

## 测试与检查

测试文件位于根目录 `test/`。测试使用 [Vitest](https://vitest.dev/) 运行：

```shell
test/
├── index.test.ts     插件入口与 hasMultiplePlatformProps 的单元测试
├── utils.test.ts     src/utils.ts 各工具函数的单元测试
├── context.test.ts   transform 端到端测试：遍历 fixtures/*.{vue,nvue,uvue} 生成快照
├── fixtures/         模板样例（*.vue、*.nvue、*.uvue）
└── __snapshots__/    快照文件
```

三个测试文件都通过 `vi.mock` 固定 `@uni-helper/uni-env`。测试平台固定为 `mp-weixin`。测试结果不受真实 `UNI_PLATFORM` 影响。

插件支持 `.vue`、`.nvue` 和 `.uvue` 文件。插件不处理 `.uts` 文件。uni-app x 支持蒸汽模式（vapor）和 TS/JS 脚本。插件不支持 uni-app x VDOM 模式和 UTS。

插件输出变化导致快照失败时，先确认新输出正确。确认后运行 `pnpm test -u` 更新快照。

## 提交规范

提交信息遵循[约定式提交](https://www.conventionalcommits.org/zh-hans/)规范。常用类型为 `feat:`、`fix:`、`docs:`、`test:` 和 `chore:`。破坏性变更需要在提交信息中标记，例如 `feat!:` 或 `BREAKING CHANGE:`。

版本发布由 `bumpp` 驱动。运行 `pnpm release` 发布新版本。

## Pull Request 指南

- 一个 PR 只解决一个问题。不要混入无关改动。
- 提 PR 前，在本地运行 `pnpm build`、`pnpm lint`、`pnpm typecheck` 和 `pnpm exec vitest run`。
- CI（`.github/workflows/ci.yml`）在 push 或 PR 到 `main` 时运行，也在 merge group 中运行。CI 矩阵为 ubuntu、macos、windows 和 Node 22、24、26。CI 运行 build、lint、test、typecheck 和 playground H5、微信小程序构建。
- 改动插件行为、导出名、支持的扩展名或修饰符时，同步更新 `README.md`、`AGENTS.md` 和本文件。
- 新增插件选项或重构模块前，先开 issue 讨论方案。

## 发布

仅维护者可以发布：

1. 运行 `pnpm release`。该命令调用 `bumpp`，更新根 `package.json` 的版本号，提交改动，创建 `v*` tag，并推送提交和 tag。
2. 推送 tag 后，`.github/workflows/release.yml` 自动运行。工作流先运行 `changelogithub` 生成 GitHub Release，再运行 `pnpm publish --access public --no-git-checks` 发布到 npm。`prepublishOnly` 会先执行 `pnpm build`。
3. 发布使用 npm trusted publishing（OIDC）鉴权。维护者需要先在 npmjs.com 的包设置中，把本仓库的 release 工作流登记为可信发布者。未配置时，publish 会因为缺少权限而失败。

## 行为准则

本项目遵循 [uni-helper 行为准则](https://github.com/uni-helper/.github/blob/main/CODE_OF_CONDUCT.md)。

有问题或建议，请到 [GitHub Issues](https://github.com/uni-helper/vite-plugin-uni-platform-modifier/issues) 反馈。
