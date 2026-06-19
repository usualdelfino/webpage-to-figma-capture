# 工具调用配方

## 写入已有 Figma 文件

用户要求写入已有文件时：

1. 从 Figma URL 提取 file key。
2. 使用 `generate_figma_design`，设置 `outputMode: "existingFile"`。
3. 如果用户指定 node，传入 `nodeId`；否则让工具新建页面或区域。
4. 工具返回 `captureId` 后，每 5 秒轮询一次，最多约 10 次。
5. 完成后记录新生成 node id，并请求 Figma 截图做 QA。

## 新建 Figma 文件

只有用户明确要求新建，或没有可用目标文件时才新建。

1. 先加载 `figma-create-new-file` skill。
2. 如果没有 plan key，调用 Figma `whoami` 获取团队/组织。
3. 创建文件后再捕获页面。
4. 把最终 Figma URL 返回给用户。

## use_figma 写入

使用 `use_figma` 前必须：

1. 加载 `figma-use` skill。
2. 检查代码没有把 CSS 值直接写给 Figma enum 字段。
3. 使用合法枚举，例如 `MIN`、`MAX`、`CENTER`、`SPACE_BETWEEN`、`HORIZONTAL`、`VERTICAL`、`FIXED`、`HUG`、`FILL`。
4. 使用 `await figma.setCurrentPageAsync(page)`，不要直接设置 `figma.currentPage`。

## 当前 Chrome tab

当前 tab 场景适合：

- 登录态后台。
- 手动跳转后的页面。
- 用户已经打开的站点。
- 依赖浏览器扩展、cookie、本地存储的页面。

注意：

- 不要默认刷新。
- 响应式测试如果需要改窗口尺寸，先记录原窗口尺寸，完成后恢复。
- 捕获前可在页面上下文执行 `scripts/browser-audit.js`，再运行 `window.webpageToFigmaAudit({ warmup: true })`。

## 响应式捕获

推荐顺序：

1. Desktop。
2. Tablet。
3. Mobile。

每个断点单独捕获、单独命名。不要只改变 Figma frame 宽度来假装响应式；必须从浏览器真实布局捕获。

## 用户流程捕获

推荐顺序：

1. 起始状态。
2. 点击入口后的中间状态。
3. 详情页、弹窗、抽屉或结果状态。

如果第一步已经有现成捕获，可以复制已有 Figma frame 作为流程起点，但要说明来源。

## QA 截图

完成后至少检查一个 Figma node 截图。多断点和流程捕获时，优先检查：

- 最复杂的桌面页。
- 最容易出错的移动端页。
- 含弹窗或图标字体的流程结果页。
