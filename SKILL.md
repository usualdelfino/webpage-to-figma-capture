---
name: webpage-to-figma-capture
description: "当用户需要把网页、当前 Chrome 标签页、登录态页面、响应式页面、滚动页面或多步骤用户流程捕获为可编辑 Figma 文件时使用。也适用于网页捕获 QA、图标字体转 SVG、设计变量提取，以及基于捕获 UI 建立组件。"
---

# 网页捕获到 Figma

## 概览

这个 skill 用于把真实网页捕获到 Figma，并整理成可继续编辑、检查和组件化的设计素材。它覆盖单页、长滚动页、响应式多断点、当前 Chrome 标签页、登录态后台、用户流程、图标字体修复、质量检查，以及后续设计系统提取。

## 选择路径

- 用户说“当前浏览器”“当前 tab”“登录后的页面”：使用 Chrome 自动化，保留真实登录态和当前交互状态。
- 用户给公开 URL：使用浏览器或 Playwright 做确定性捕获，按需求设置视口。
- 用户给已有 Figma 文件：写入该文件，不要新建。
- 用户要求新建文件：先使用 Figma 新建文件流程，再写入捕获结果。
- 用户要求响应式：至少捕获桌面、平板、移动端三个断点，除非用户指定更多或更少。
- 用户要求流程：捕获起点、入口动作、结果状态；必要时补充 hover、active、modal、drawer、detail 状态。
- 用户要求设计系统：先验证捕获稿，再整理变量和组件，避免从不完整捕获中抽 token。

## 标准工作流

1. 确认来源和目标。
   - 记录 URL、页面标题、目标 Figma file key、是否写入已有文件、是否需要多断点或流程。
   - 如果使用 `use_figma` 写入 Figma，必须先加载 `figma-use` skill，并执行本地 Figma Plugin API 枚举值预检查。
   - 如果使用 `generate_figma_design`，优先用 `outputMode: "existingFile"` 写入用户指定文件。

2. 审计页面结构。
   - 用 `scripts/browser-audit.js` 在页面上下文中收集滚动容器、颜色、圆角、字体、阴影、图片、图标字体、伪元素图标。
   - 如果页面有内部滚动区，先确认真正的 scroller，再决定捕获策略。
   - 检查高风险内容：icon font、CSS pseudo-element、canvas、video、iframe、跨域图片、虚拟列表、骨架屏。

3. 预热并捕获。
   - 捕获前滚动所有关键容器，触发懒加载内容。
   - 长页面和后台页面优先检查是否有固定导航、内部滚动容器、虚拟列表。
   - 响应式捕获需要记录每个断点的 viewport、DPR、URL、页面状态。
   - 用户流程捕获需要保持步骤短、命名清楚，并避免刷新破坏状态。

4. 修复资产。
   - 图标缺失时，优先判断是否为图标字体或伪元素 glyph。
   - 能拿到 CSS 和 SVG font 时，用 `scripts/icon-font-css-to-svg-map.mjs` 生成 glyph 映射，再把图标转为内联 SVG。
   - 图片、canvas、video、iframe 无法直接转可编辑结构时，使用标注或栅格兜底，并在结果中说明。

5. 整理 Figma 输出。
   - 原始捕获稿、响应式断点、用户流程、设计系统组件应分区摆放。
   - 使用 `scripts/figma-organize-captures.js` 作为 `use_figma` 代码模板，批量命名、排列 frame、添加元信息标签。
   - Frame 命名要表达场景和顺序，例如 `Capture / Desktop 1440`、`Flow / 02 Entry clicked`。

6. 设计系统提取。
   - 用 `scripts/normalize-tokens.mjs` 从页面审计 JSON 中归并颜色、圆角、字体、阴影候选值。
   - 颜色至少整理三层：基础色阶、语义 token、组件 token。
   - 基于捕获页面建立标签页、输入框、按钮、导航项、卡片、弹窗、表格行、列表项等组件。
   - 为组件补齐 default、hover、active、focus、disabled、error、selected、loading 等状态变体。

7. 验证并交付。
   - 下载或请求 Figma 节点截图，对比浏览器关键区域。
   - 必查：导航、固定面板、滚动内容、图标、表格/卡片、输入框、按钮、弹窗、空白区域。
   - 汇报捕获范围、Figma 节点链接、修复过的资产、剩余限制。

## 何时读取参考

- 场景判断、当前 Chrome tab、公开 URL、响应式、流程捕获：读 `references/capture-scenarios.md`。
- Figma 画布组织、命名、元信息标签、页面分区：读 `references/figma-output-spec.md`。
- 变量层级、组件变体、设计系统整理：读 `references/design-system-extraction.md`。
- 图标字体、伪元素、SVG glyph 转换：读 `references/icon-font-svg.md`。
- Figma/Chrome 工具调用顺序和轮询方式：读 `references/tool-recipes.md`。
- 空白内容、资源缺失、截图对比、已知限制：读 `references/qa-and-limitations.md`。

## 脚本资源

- `scripts/browser-audit.js`：在网页上下文执行，审计滚动容器、懒加载风险、视觉 token、图标字体和伪元素。
- `scripts/normalize-tokens.mjs`：把页面审计 JSON 归并为设计 token 候选清单。
- `scripts/icon-font-css-to-svg-map.mjs`：从 CSS 和 SVG font 文件中提取 icon glyph 到 SVG path 的映射。
- `scripts/figma-organize-captures.js`：`use_figma` 代码模板，用于排列捕获 frame、重命名和添加元信息标签。
- `scripts/figma-design-system-starter.js`：`use_figma` 代码模板，用于基于 token JSON 创建设计系统起始页、变量说明和基础组件草稿。
