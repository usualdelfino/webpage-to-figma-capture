# Figma 输出规范

## 页面分区

推荐在同一 Figma 文件中建立这些区域：

- `Raw captures`：原始网页捕获，尽量不改动。
- `Responsive`：桌面、平板、移动端断点。
- `User flows`：流程步骤和交互状态。
- `Design system`：变量、组件、变体、说明。
- `QA notes`：捕获问题、兜底、无法编辑区域。

## Frame 命名

使用稳定、容易扫描的命名：

- `Capture / Desktop 1440`
- `Capture / Tablet 768`
- `Capture / Mobile 390`
- `Flow / 01 Dashboard start`
- `Flow / 02 Entry clicked`
- `Flow / 03 Detail modal`
- `Component source / Login card`

## 画布组织

相关捕获放在同一页面或同一 section 中。响应式 frame 从左到右按大到小排列。用户流程 frame 从左到右按交互顺序排列。

如果导入结果只是清理设计系统的参考稿，应把原始捕获稿和规范化组件、变量分开放置。不要直接在原始捕获稿上重构组件，避免丢失对照依据。

## 元信息标签

只有在有助于追溯时才添加小标签：

- 来源 URL。
- 视口宽高。
- 捕获模式：当前 tab、公开 URL、响应式、用户流程。
- 交互步骤。
- 已知兜底：栅格图、视频缺失、canvas 兜底、图标转换。

## 可编辑程度标注

捕获结果通常是“尽量可编辑”，但不是所有网页内容都能完美拆成 Figma 原生节点。建议标注：

- `editable`：文本、基础形状、SVG 图标等可编辑。
- `vectorized`：图标或插画已转向量。
- `raster fallback`：图片、视频帧、canvas 或复杂效果使用栅格兜底。
- `needs recapture`：懒加载、权限、空白区域或异步数据导致结果不完整。

## 设计系统输出

设计系统页面至少包含：

- Token 表：颜色、圆角、间距、字体、阴影。
- 组件源截图：来自哪个页面区域。
- 组件草稿：按钮、输入框、标签页等。
- 变体说明：状态、尺寸、语义、是否禁用。
