# Pi Fold Live

[English](README.md) | 简体中文

跟随正在执行的工作，看清实时输出，让回答保持简洁。

- **最新动作会有一个小型实时窗口。** 工具调用运行期间，屏幕上只保留一行标题和最近三行输出；新输出在固定高度的窗口内滚动，不会把面板越撑越大。动作结束后窗口会保留到下一个动作开始，随后才折叠进工作分组。点击窗口可以查看完整输出；Ctrl+O 仍然展开全部内容。
- **思考内容保持一行并持续更新。** 模型推理时，思考行显示最新记录的一行，并随文本流更新。连续片段不会反复折叠再展开；只有当前思考阶段结束、下一个动作开始时，这一行才会折叠。
- **最终回复完全按照 Pi 的原生方式渲染。** 不添加填充背景、不增加上下留白、不改变缩进。问题、决策和未解决的错误在工作内容折叠后仍然可见。

## 预览

命令运行时的实时跟随窗口：

![实时跟随窗口](images/pi-fold-follow.png)

折叠后的工作条与最终回复：

![工作条与最终回复](images/pi-fold-transcript.png)

展开的工作区域与 codemode 动作：

![展开的工作区域](images/pi-fold-work-pane.png)

## 安装

已在 **Pi 1.11.0** 和 **Node.js 22.19.0 及以上** 测试。插件版本跟随所支持的 Pi 版本，并增加第四位插件修订号：`1.11.0.1` 对应 Pi `1.11.0`，最后一位记录本插件自身的修复。此分支仅通过 git 分发，未发布到 npm。

```sh
pi install git:github.com/Ttungx/pi-fold-live
```

使用固定标签安装和移除：

```sh
pi install git:github.com/Ttungx/pi-fold-live@v1.11.0.2
pi remove git:github.com/Ttungx/pi-fold-live@v1.11.0.2
```

重启 Pi，或在会话及其后台任务空闲时执行 `/reload`。

请使用本插件**替代** `@notrico/pi-fold`。两个记录渲染器在同一会话中会争用同一批行。

## 常用控制

| 目的 | 操作 |
| --- | --- |
| 打开 Pi Fold 菜单 | `/fold` |
| 启用/禁用折叠 | `/fold on` · `/fold off` · `/fold toggle` |
| 保持运行中的动作展开 | `/fold follow on` · `/fold follow off` |
| 打开某个区块 | 点击箭头，或使用 `/inspect` |
| 返回输入 | Esc |
| 折叠 / 展开工作区 | `/fold collapse` · `/fold expand` |
| 切回 Pi 原生渲染 | `/fold off` |

`/fold follow` 仅作用于当前会话，默认**开启**。关闭后，每个运行中的动作只显示一行，也就是上游的显示方式。

`/fold collapse` 只处理已完成的工作。正在运行的动作始终会继续跟随。

## 说明

- 这只会改变记录的显示方式，保留原始消息，不减少 token 用量，也不会发起额外的模型调用。
- 长时间运行的实时动作用于显示卡片视口，而不是无限制地倾倒输出：面板高度约为一屏，可在内部滚动；记录本身仍可正常滚动。
- 图片预览取决于终端能力；终端无法显示图片时会回退为文本。
- 紧凑思考分组需要 Pi 的 `hideThinkingBlock: true` 设置。
- 上游只在 Windows 上出现的测试失败已修复，测试套件现在可在 Windows、macOS 和 Linux 上运行。

## OMP

[`omp`](https://github.com/can1357/oh-my-pi) 18.x 通过 `package.json#omp.extensions` 加载本仓库，其 Pi 兼容层会解析 `@earendil-works/*` 导入。请只选择一种安装方式。

通过 git 安装；插件会在跨会话中保持启用：

```sh
omp plugin install github:Ttungx/pi-fold-live
omp plugin uninstall pi-fold-live   # 移除
```

改为链接本地克隆（开发用）。移动仓库路径后需要重新链接：

```sh
omp plugin link /path/to/pi-fold-live
```

不安装，仅对单个会话加载：

```sh
omp --extension /path/to/pi-fold-live
```

`--extension` 接受包目录（OMP 会读取其 manifest）或直接指定 `index.ts`。

也可以通过配置文件启用——用户配置对所有会话生效，项目级 `.omp/config.yml` 只对在该仓库中启动的会话生效：

```yaml
# ~/.omp/agent/config.yml
extensions:
  - /path/to/pi-fold-live
```

在 OMP 上，Pi Fold 会压缩纯文本和 diff 类内置工具（`read`、`bash`、`grep`、`glob`、`find`、`lsp`、`eval`、`web_search`、`edit`、`write`、`apply_patch`）。普通终端显示一行动作行和固定高度的实时窗口，其中显示最新三行输出；结束后的动作合并为一行。同一工具连续成功调用会折叠为 `✓ N actions · <tool>` 区块；失败和图片保持独立。原生 TSP 终端保留工具主体和卡片级切换控件，使用无边框紧凑标题，并在运行时显示三行尾部预览。Ctrl+O 和 `/fold off` 会恢复 OMP 的原始卡片和完整 diff。

OMP 在结果到达后会立即结束实时窗口；Pi 的“保留最后一个动作直到下一个动作开始”的跟随行为仅限 Pi。没有原生 `tool` 节点支持的终端会保留原始卡片。

思考内容以一行流式显示最新记录行，完成后折叠为紧凑的结束行。兼容 OMP 的两种思考可见性偏好，不改变已存储的推理内容和最终回复。原生思考区块保留完整正文和展开控件。陌生布局或包含图片的普通终端布局会保持原生显示，避免隐藏回复内容。

这些适配器在附加前会探测 OMP 导出的 `toolRenderers` 注册表和原生组件接口。`/fold status` 会区分已启用的 OMP 适配器与不可用的 Pi 专属接口。提示词、技能、子 agent、工作区和 `ask`、`task`、`todo`、`wait` 等交互卡片保持 OMP 原生渲染。

展开方式取决于终端：

- **原生 TSP：** 使用工具标题栏自带的切换控件。此类路由不需要扩展链接或鼠标捕获设置。
- **普通终端：** 每个紧凑行都有独立的扩展链接标识；选中后只打开该动作或同工具分组，再次选中已展开的标题则会折叠。OMP 的 Alt+O 链接提示需要 `extensionRenderers.assistantText: true`，无需鼠标捕获即可使用；鼠标点击还需要 OMP 的 `tui.mouse: true`。

Pi Fold 从不修改 `tui.mouse`、`extensionRenderers.assistantText` 或 `hideThinkingBlock`。在 Herdr 中已知鼠标捕获会与 Shift+滚轮冲突；不要仅为尝试本插件而开启。Herdr 的实际点击/滚轮接受情况仍待验证；组件回放和 CLI 启动检查不能证明鼠标事件可以送达。

### OMP 19 及更高版本

OMP 19 用自有响应式 TUI 替换了上游 `pi-tui`，并拒绝任何导入旧包的扩展，因此上述组件适配器无法在其中加载。Pi Fold 会自动处理：当宿主提供 `registerTranscriptPresenter` 时，改为注册 transcript presenter，且永远不会导入 Pi 风格实现。

- 每个工具调用一行：`✓ read · src/main.ts`、`✗ bash · npm test · failed`、`▾ grep · TODO · running`。运行中的动作会在该行下方附加最新两行输出。
- 同样的纯文本和 diff 内置工具会被压缩；交互卡片（`ask`、`task`、`todo`、`wait`）保持 OMP 原生渲染。
- 这些行来自 OMP 自带的 presenter 支持，因此必须开启 `extensionRenderers.transcriptPresenters` 设置。若没有其他配置，Pi Fold 会将其固定为开启；你自己设置的值始终优先。
- `/fold on`、`/fold off`、`/fold toggle` 和 `/fold status` 会切换该设置。

OMP 19 上不可用：工作条、思考折叠、子 agent 卡片、实时跟随窗口以及提示词/技能折叠。OMP 19 未暴露这些功能所依赖的接口；请使用宿主自带的 `display.toolActivity` 和 `--hide-thinking`。

自动会话标题的语言由 OMP 管理，不由本渲染器负责。OMP 18.15 没有 `title.language` 设置，但会发现原生 `TITLE_SYSTEM.md` 提示词覆盖文件（先项目配置，后用户配置）。请使用该宿主能力配置中文标题指令；Pi Fold 不生成标题，也不发起额外模型调用。

## 开发

```sh
npm install
npm test
node scripts/ablation.mjs . A+both   # 测量单次构建；可选分支见脚本头部
node scripts/omp-rows-ablation.mjs   # 全量扫描 vs 截断 vs 已发布的 OMP 行渲染器
bun scripts/omp-runtime-smoke.mjs /path/to/@oh-my-pi/pi-coding-agent
```

运行时模块位于 `src/`，回归测试位于 `tests/`，预览和基准脚本位于 `scripts/`，上游详细说明位于 `docs/`。`index.ts` 是 Pi 入口。`npm test` 需要本地 `node_modules`（检查会加载 Pi 自身的 TUI 和组件类）。

## 上游

本分支基于 `@notrico/pi-fold` 3.1.0，并加入顶部列出的改动。其余部分——**Worked for …** 工作条、`/inspect`、思考分组、codemode 面板、子 agent 卡片、提示词折叠——均保持上游行为。折叠模型可参考上游的 [渲染器参考文档](docs/renderer-reference.md)；除最终回复表面和 `/fold follow` 外，其余内容保持不变。

[MIT 许可证](LICENSE) · [报告问题](https://github.com/Ttungx/pi-fold-live/issues)
