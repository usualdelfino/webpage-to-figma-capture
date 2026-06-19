# 图标字体与 SVG 转换

## 什么时候需要处理

如果捕获到 Figma 后图标为空、显示成方块、显示乱码，或只有空 frame，通常是图标来自字体或 CSS 伪元素，而不是 DOM 中的 SVG。

典型信号：

- CSS 中存在 `@font-face`。
- 图标元素的 `::before` 或 `::after` 有 `content`。
- `content` 是 `\\e900`、`\\f101` 这类私有区 Unicode。
- `font-family` 包含 `icon`、`keen`、`fontawesome`、`remix`、`material` 等名称。

## 转换策略

1. 找到图标 CSS 和字体文件 URL。
2. 如果字体有 SVG font 版本，使用 `scripts/icon-font-css-to-svg-map.mjs` 提取 glyph 到 path 的映射。
3. 在页面上下文中把伪元素图标替换成内联 SVG。
4. 再执行捕获，确保 Figma 中图标变成 vector。

## 不能直接转换的情况

- 只有 WOFF/WOFF2，且没有可用解析器。
- CSS content 是运行时动态生成，无法稳定匹配。
- 图标来自 canvas 或第三方 iframe。
- 字体授权不允许嵌入或转换。

这些情况需要说明限制，并使用截图、替代图标集或手工重建作为兜底。

## 验证方式

转换后检查：

- 页面中原图标位置没有明显偏移。
- Figma 中每个图标 frame 里包含 vector。
- 图标颜色继承当前文本或 CSS color。
- hover/active 状态下图标颜色仍符合设计。
