# QA 与限制

## 视觉 QA

完成捕获前，必须检查 Figma 节点截图。重点对比：

- 顶部栏和导航。
- 固定侧边栏或顶部栏。
- 滚动内容边界。
- 图标和伪元素 glyph。
- 卡片、表格、标签页、按钮、输入框、弹窗。
- 可能来自懒加载或资产失败的空白区域。

## 常见空白区域原因

Figma 输出出现空白或局部内容缺失，通常由这些原因造成：

- 捕获前没有滚动到对应区域，懒加载没有触发。
- 真实滚动容器是内部容器，而不是 `window`。
- 虚拟列表把视口外内容卸载了。
- 跨域图片、视频、iframe 或 canvas 内容无法序列化。
- 页面还停留在动画、骨架屏或加载状态时就开始捕获。
- 登录态、接口权限或地理区域限制导致内容没有返回。

## 图标缺失

如果图标没有写入 Figma，优先检查页面是否使用图标字体、私有 Unicode 字符或 CSS 伪元素。如果能拿到字体文件和 glyph 映射，应转换为内联 SVG。否则需要说明兜底方案，使用栅格图或替代图标集。

检查顺序：

1. 页面是否存在 `@font-face`。
2. 图标元素是否依赖 `::before` 或 `::after`。
3. `content` 是否是 `\\e900` 这类私有区 Unicode。
4. 字体文件是否包含 SVG font 或可解析 glyph。
5. Figma 中对应图标是否为 vector，而不是空 frame。

## 响应式 QA

每个断点都要检查：

- 导航是否从桌面侧栏变成移动菜单。
- 表格、卡片、筛选器是否换行或溢出。
- 文字是否被截断。
- 固定元素是否遮挡内容。
- 弹窗在小屏下是否居中且可滚动。

## 流程 QA

流程捕获完成后，检查：

- 每一步是否可从上一帧理解动作。
- 入口元素是否清楚可见。
- 结果状态是否加载完成。
- modal、drawer、popover 是否包含遮罩、阴影和关闭入口。

## Figma 写入安全

生成 Figma Plugin API 代码前，必须把 CSS 布局语义转换成 Figma API 枚举值。不要把 `flex-start`、`space-around`、`stretch` 等 CSS 值直接写入 Figma 对齐字段。

允许的常用枚举：

- `layoutMode`: `NONE`, `HORIZONTAL`, `VERTICAL`, `GRID`
- `primaryAxisAlignItems`: `MIN`, `MAX`, `CENTER`, `SPACE_BETWEEN`
- `counterAxisAlignItems`: `MIN`, `MAX`, `CENTER`, `BASELINE`
- `layoutSizingHorizontal` / `layoutSizingVertical`: `FIXED`, `HUG`, `FILL`
