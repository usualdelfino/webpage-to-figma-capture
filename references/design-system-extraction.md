# 设计系统提取

## 提取顺序

1. 先确认捕获稿完整，没有关键空白和图标缺失。
2. 从真实 UI 中提取 token 候选值，不要凭空造一套新主题。
3. 先建变量，再建组件，最后把组件属性和变量绑定。
4. 保留原始捕获稿作为对照，不要把它直接清理成组件库。

## 颜色三层结构

至少整理三层：

- 基础色阶：`blue/50`、`blue/100`、`gray/900`。
- 语义 token：`text/primary`、`surface/default`、`border/subtle`、`action/primary/bg`。
- 组件 token：`button/primary/bg/default`、`input/border/focus`、`tabs/item/text/active`。

命名应表达用途，而不只描述颜色。例如 `action/primary/bg` 比 `blue/button` 更适合复用。

## 常见 token

- Color：文本、背景、边框、图标、状态色、遮罩。
- Radius：卡片、按钮、输入框、弹窗、标签。
- Spacing：页面边距、栅格间距、组件内边距、列表间距。
- Typography：字体族、字号、行高、字重。
- Shadow：卡片、弹窗、下拉层、固定栏。
- Border：宽度、颜色、分割线。
- Opacity：禁用态、遮罩、弱化文本。

## 组件优先级

优先整理高复用组件：

- Button：primary、secondary、ghost、danger、disabled、loading、icon-only。
- Input：default、focus、error、disabled、with-prefix、with-suffix。
- Tabs：default、active、hover、disabled、underline、filled。
- Navigation item：default、hover、active、collapsed。
- Card：default、hover、selected、empty。
- Modal / Drawer：default、with-footer、danger-confirm。
- Table row：default、hover、selected、expanded。

## 组件变体

不要只做一个静态组件。至少考虑：

- 状态：default、hover、active、focus、disabled、loading、error、selected。
- 尺寸：sm、md、lg。
- 语义：primary、secondary、success、warning、danger。
- 内容：icon only、icon left、icon right、text only。

## 交付说明

设计系统整理完成后，说明：

- token 来源页面和区域。
- 哪些值已归并，哪些保留为候选。
- 已创建的组件和变体。
- 仍需要设计确认的命名或状态。
