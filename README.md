# webpage-to-figma-capture

把真实网页、当前 Chrome 标签页、登录态后台、响应式页面和多步骤用户流程捕获到 Figma，并整理成更容易检查、编辑和组件化的设计素材。

这个 Skill 适合设计师、产品经理和前端工程师在“真实产品页面”和“可维护 Figma 资产”之间搭桥：它不只是把页面截成图片，而是指导 Codex 审计页面结构、处理滚动和懒加载、修复图标字体、组织 Figma 画布，并在需要时进一步提取设计 token 和组件。

## 解决什么问题

很多网页到 Figma 的需求会卡在这些地方：

- 只截了首屏，长页面、后台内容区或内部滚动容器漏掉了。
- 页面依赖登录态、cookie、本地存储或手动导航状态，普通浏览器环境无法复现。
- 响应式页面只改了 Figma frame 宽度，没有从真实浏览器布局重新捕获。
- 图标来自 icon font 或 CSS 伪元素，导入 Figma 后变成空白、乱码或方块。
- 页面里有弹窗、抽屉、菜单、详情态等流程状态，单张截图无法表达。
- 捕获稿缺少命名、分区和 QA 标注，后续很难继续整理成设计系统。

`webpage-to-figma-capture` 用一套稳定流程解决这些问题：先审计页面，再捕获真实状态，最后把结果组织到 Figma 中，保留原始捕获稿、响应式断点、用户流程、QA notes 和设计系统草稿。

## 适合什么时候用

使用这个 Skill，当你想让 Codex 完成这些任务：

- 把一个公开 URL 捕获到 Figma。
- 把当前 Chrome tab 里的登录态页面捕获到 Figma。
- 捕获后台系统、长页面、内部滚动页面或懒加载页面。
- 捕获 desktop、tablet、mobile 多个响应式断点。
- 捕获一个用户流程，例如打开弹窗、进入详情页、展开筛选器、切换标签页。
- 修复网页导入 Figma 后缺失的 icon font / pseudo-element 图标。
- 基于捕获结果提取颜色、字体、圆角、阴影等设计 token。
- 从真实 UI 中整理按钮、输入框、标签页、导航项、卡片、表格行等基础组件。

## 目录结构

推荐把 README 放在 GitHub 仓库根目录，把真正的 Skill 文件夹单独保留：

```text
webpage-to-figma-capture/
├─ README.md
└─ webpage-to-figma-capture/
   ├─ SKILL.md
   ├─ agents/
   │  └─ openai.yaml
   ├─ references/
   │  ├─ capture-scenarios.md
   │  ├─ design-system-extraction.md
   │  ├─ figma-output-spec.md
   │  ├─ icon-font-svg.md
   │  ├─ qa-and-limitations.md
   │  └─ tool-recipes.md
   └─ scripts/
      ├─ browser-audit.js
      ├─ figma-design-system-starter.js
      ├─ figma-organize-captures.js
      ├─ icon-font-css-to-svg-map.mjs
      └─ normalize-tokens.mjs
```

> 注意：`README.md` 是给 GitHub 用户看的文档。真正安装到 Codex 的 Skill 文件夹中，核心文件仍然是 `SKILL.md`、`references/`、`scripts/` 和 `agents/`。

## 安装

将 Skill 文件夹复制到 Codex 的 skills 目录中。

macOS / Linux:

```bash
mkdir -p ~/.codex/skills
cp -R ./webpage-to-figma-capture ~/.codex/skills/
```

Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.codex\skills" | Out-Null
Copy-Item -Recurse .\webpage-to-figma-capture "$env:USERPROFILE\.codex\skills\"
```

如果你设置了 `CODEX_HOME`，可以把 Skill 放到：

```text
$CODEX_HOME/skills/webpage-to-figma-capture
```

安装后，在新的 Codex 对话中使用：

```text
使用 $webpage-to-figma-capture 将当前网页捕获为可编辑的 Figma 文件。
```

## 使用示例

捕获公开网页：

```text
使用 $webpage-to-figma-capture，把 https://example.com/pricing 捕获到 Figma，保留桌面版布局。
```

捕获当前登录态页面：

```text
使用 $webpage-to-figma-capture，把我当前 Chrome tab 里的后台页面捕获到 Figma。不要刷新页面，保留当前筛选状态。
```

捕获响应式断点：

```text
使用 $webpage-to-figma-capture，捕获这个页面的 Desktop、Tablet、Mobile 三个断点，并写入我已有的 Figma 文件。
```

捕获用户流程：

```text
使用 $webpage-to-figma-capture，捕获从仪表盘点击项目卡片到打开详情抽屉的流程，包含起始页、点击后状态和详情抽屉。
```

提取设计系统：

```text
使用 $webpage-to-figma-capture，从捕获页面中整理颜色、字体、圆角、阴影 token，并生成按钮、输入框、标签页和卡片组件草稿。
```

## 工作流

这个 Skill 会引导 Codex 按下面的顺序处理任务：

1. 确认来源和目标：公开 URL、当前 Chrome tab、已有 Figma 文件或新建 Figma 文件。
2. 审计页面结构：识别滚动容器、懒加载、字体、颜色、阴影、图标字体、伪元素和高风险内容。
3. 预热并捕获：滚动关键容器，触发懒加载，按真实 viewport 捕获页面。
4. 修复资产：将可处理的 icon font / SVG glyph 转成内联 SVG，无法转换的内容标注为兜底。
5. 整理 Figma 输出：按 Raw captures、Responsive、User flows、Design system、QA notes 分区摆放。
6. 提取设计系统：从真实 UI 中归并 token，并创建基础组件和状态变体草稿。
7. QA 与交付：对比浏览器和 Figma 节点截图，说明捕获范围、已修复资产和剩余限制。

## Figma 输出约定

推荐在 Figma 文件中使用这些区域：

- `Raw captures`：原始捕获稿，尽量不直接修改。
- `Responsive`：桌面、平板、移动端断点。
- `User flows`：流程步骤和交互状态。
- `Design system`：变量、组件、变体和说明。
- `QA notes`：捕获问题、兜底区域、无法编辑内容和已知限制。

Frame 命名示例：

```text
Capture / Desktop 1440
Capture / Tablet 768
Capture / Mobile 390
Flow / 01 Dashboard start
Flow / 02 Entry clicked
Flow / 03 Detail modal
Component source / Login card
```

## 内置脚本

| 脚本 | 作用 |
| --- | --- |
| `scripts/browser-audit.js` | 在网页上下文中审计滚动容器、懒加载风险、视觉 token、图标字体和伪元素。 |
| `scripts/normalize-tokens.mjs` | 将页面审计 JSON 归并为设计 token 候选清单。 |
| `scripts/icon-font-css-to-svg-map.mjs` | 从 CSS 和 SVG font 中提取 icon glyph 到 SVG path 的映射。 |
| `scripts/figma-organize-captures.js` | 作为 `use_figma` 代码模板，用于排列捕获 frame、重命名和添加元信息标签。 |
| `scripts/figma-design-system-starter.js` | 作为 `use_figma` 代码模板，用于基于 token JSON 创建设计系统起始页和基础组件草稿。 |

## 已知限制

捕获结果通常是“尽量可编辑”，但并不保证所有网页内容都能完美转换成 Figma 原生节点。

常见限制包括：

- `canvas`、`video`、第三方 `iframe` 和复杂动效可能只能使用栅格兜底。
- 虚拟列表只会渲染当前可见项，除非能分页、滚动捕获或关闭虚拟化。
- 跨域图片、权限限制、地区限制或登录状态异常可能导致内容缺失。
- 图标字体只有 WOFF/WOFF2 且没有可解析 glyph 时，可能需要替代图标或手工重建。
- 捕获时页面如果仍在骨架屏、动画或加载态，Figma 输出可能不完整，需要重新捕获。

## QA 检查清单

完成后建议检查：

- 导航、固定侧边栏、顶部栏是否完整。
- 长页面和内部滚动内容是否漏掉。
- 图标、伪元素 glyph、按钮、输入框、表格、卡片、弹窗是否正常。
- 响应式断点是否来自真实浏览器布局，而不是只改 Figma frame 宽度。
- 流程步骤是否能表达“从哪里开始、点击了什么、结果是什么”。
- Figma 中是否标注了 `editable`、`vectorized`、`raster fallback` 或 `needs recapture`。

## 贡献

欢迎提交 issue 或 PR，特别是这些方向：

- 更多网页捕获场景。
- 更稳定的 icon font / SVG glyph 转换。
- 更好的 Figma 画布组织模板。
- 更多设计系统 token 和组件抽取规则。
- 针对后台系统、数据表格、虚拟列表和复杂表单的 QA 经验。

## License

MIT License. See [LICENSE](LICENSE).
