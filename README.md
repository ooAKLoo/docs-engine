# @ooakloo/docs-engine

多个依赖项目共用的文档视觉与语义内核。它只负责跨项目稳定的部分，不接管宿主框架、路由、文档目录或业务 API。

## 样式总览

所有稳定组件与 Table 基准统一放在本仓库的 [`showcase/`](./showcase/) 中，不在依赖项目复制样例页面。

在线访问：<https://ooakloo.github.io/docs-engine/>

```bash
pnpm showcase
```

本地访问 `http://127.0.0.1:3200/`。

## 单一真源

- `styles/tokens.css`：颜色、排版与组件 token。画板标题、工具栏与菜单使用 `--de-font-sans`，宿主可覆盖为自己的字体。正文画板预览尺寸由 `--de-board-inline-max-scale`（默认 `1`）、`--de-board-inline-min-scale`（默认 `0.8`）与 `--de-board-inline-max-height`（默认 `70vh`）控制。
- `styles/content.css`：Annotation、Icons、Callout、Table、Status、Priority、RiskGrid、转换比较与图表容器。Annotation 可带 `label` 把维度名和判断写在同一条里；Callout 同时承载页面级摘要，与 Status、Priority 共用一套等明度语义色。
- `ResourceLink`：带浅灰色 Link2 图标的资源入口，图标与地址固定同行，窄屏由表格容器横向滚动。
- `src/components`：框架无关、SSR 安全的 React 语义组件（包含 Formula、CodeBlock、Board、DocumentBlock 与导入器）。
- `parseDocumentMarkdown()` / `DocumentBlock`：Markdown 子集的解析与渲染；依赖方不要复制解析器或正文样式。
- `DocumentFrame` / `DocumentCatalog` / `DocumentOutline`：可选的左文档目录与右章节目录。页内切篇时让 Frame 保持挂载并传入 `contentKey`，正文和右栏会短淡入；整页重挂接不上这段过渡。Next.js 宿主从 `@ooakloo/docs-engine/nav` 引入，避免和主入口的服务端导出混在一起；Docusaurus 宿主可继续用框架自带侧栏。
- `src/model.ts`：两端共用的基础文档块模型；目录扫描、状态写回等业务字段仍由宿主扩展。
- `markdownInlineToPlainText()`：把标题中的强调、行内代码和链接等 Markdown 语法归一为目录与锚点使用的可见纯文本；正文仍按 Markdown 语义渲染。
- React 作为 peer dependency，同时兼容 React 18 与 React 19。

### 飞书高亮块色系

`Callout` 对齐飞书高亮块：`red`、`orange`、`yellow`、`green`、`blue`、`purple`、`neutral` 七组浅色底，配同色相 1px 描边和 8px 圆角，颜色单独定义在 `--de-callout-*-background` / `--de-callout-*-border`，比 `Status`、`Priority` 的语义色更浅，摘要不会读成标签。兼容别名 `brand`、`info`、`note` 分别映射为紫色、蓝色和中性灰。可选 `emoji` 属性把图标放在左侧单独一列，正文折行时对齐文字而不是图标；页面级摘要推荐 `<Callout variant="blue" emoji="🎯">`，段首用粗体短语作行内标签（如 `**文档目的**　…`）。页面级摘要同样使用 `Callout`，引擎不再提供独立的摘要面板组件。

Docusaurus 主题负责整页正文版式，宿主样式表不再写正文规则：阅读栏宽 `--de-document-max-width`（默认 900px）、文档标题 `h1`、正文链接 `--de-link`（浅色主题飞书蓝 `#3370ff`，悬停才出现下划线，只作用于段落、列表、表格里的文字链接）、复制全文按钮（无边框灰字）以及 720px 以下的窄屏字号都在引擎里。段落与标题的上下间距目前仍沿用 Docusaurus Infima。

标题文字以章节编号开头（`1. `、`2.3 `）时，Docusaurus 主题把编号单独包一层，用 `--de-heading-number-ink`（浅色主题为飞书蓝 `#3370ff`）着色；锚点、目录和复制出的文本不变。

### ChatGPT 风格代码块

`CodeBlock` 提供深色代码阅读区、语言标签、复制反馈和横向滚动；Docusaurus 适配器会将 Markdown `pre` 自动映射为该组件，普通行内 `code` 使用低对比中性底色。

代码阅读区以 `!important` 封装自身的深色表面，避免 Docusaurus、Next 或其他宿主的 `pre` 规则把内部代码区改回浅色圆角卡片。

### 文档级语义复制

Docusaurus 主题在每篇文档标题旁提供“复制全文”。复制结果是便于继续阅读和交给 AI 的 Markdown，不包含导航、工具按钮或 SVG 路径。正文中的标题、段落、列表、表格、链接、图片和代码块会保留原有语义；`Board` 会从唯一的 `BoardDocument` 导出图表类型、阅读方向、分组、全部节点与可见关系，因此画板内容不会退化为空白图片，也不会泄漏坐标、颜色和交互状态。

框架宿主只需正常注册 Docs Engine 主题即可获得该能力，不应在业务文档或宿主页面重复实现复制按钮。

### LaTeX 公式块

`Formula` 用 KaTeX 输出 SSR 安全的显示公式。公式采用透明背景、左对齐和 KaTeX 默认数学字形，浅色主题使用黑色墨色，不再混用 Quote / Callout 的卡片表面。公式语义必须由文档作者显式表达；运行时不会根据等号、乘号或引用块猜测内容类型：

```tsx
<Formula
  aria-label="用户体验等于连续性乘以上下文相关性"
  latex={String.raw`\text{用户体验} = \text{连续性} \times \text{上下文相关性}`}
/>
```

`>` 只表示来源原话或必须保留原始措辞的引用，不承担公式、提示或卡片的视觉语义。引用块对齐飞书：左侧 3px 竖线、正文改用更浅的 `--de-quote-ink`（浅色主题 `#646a73`），不加底色；引用里的粗体提一档到 `--de-ink-soft`。引擎会清掉宿主和 Infima 给 `blockquote` 加的底色、圆角和阴影，宿主不要再写自己的引用样式。

### 图标列表（0.14.15）

图标承载分类语义、需要分别解释的 3–6 个并列条目使用 `icons`；不要为了装饰添加图标，存在多个重复字段时使用表格。作者必须显式标记，解析器不从文字猜测：

```markdown
> [!icons] 三个购买假设
> - camera | A · 让拍摄不再依赖电脑
> 外拍摄影师购买的是**可靠、低负担**的现场备份工作流。
> 已有一定真实使用证据，优先开展原型验证。
> - backpack | B · 轻装出行也能保存素材
> 旅行摄影爱好者购买的是少带设备、少折腾的体验。
> - smartphone | C · 随时整理回忆
> 手机摄影用户希望随时保存与回看素材。

> [!icons:columns] 素材工作流
> - hard-drive | Storage
> 保留原始素材。
> - search | Discovery
> 快速找到内容。
> - cloud | Delivery
> 交付精选内容。
```

`[!icons]` 为纵向列表；`[!icons:columns]` 用于 2–4 项居中等分栏，屏宽小于 640px 时纵向堆叠。标记后的块标题可省略。每行 `- lucide-kebab-case | 标题` 开始一个条目，之后第一行是可选说明，其余行以空格合并为弱化备注；只有备注时保留一行空的 `>` 作为说明占位。标题、说明与备注复用 `MarkdownInline`，支持粗体、行内代码和链接。没有合法条目时保留既有引用型 callout 行为。

React 宿主也可直接使用 `<Icons layout="list" items={items} title="购买假设" />`。图标通过显式白名单按需导入；未知名称保留对齐占位，在开发环境按名称警告一次。主入口和无 React 的 `@ooakloo/docs-engine/agent` 均导出 `knownIconNames` 与 `KnownIconName`，供宿主和 Agent 检查。`serializeDocBlock()` 和“复制全文”均保留显式语法及图标名称。

### 文档创作 Skill

`skills/author-technical-docs` 指导 Agent 在写作阶段选择正文、公式、表格、列表、代码、Callout、时间轴与原生图表。Skill 明确禁止依靠运行时文本特征猜测语义，并提供适用于各依赖项目的结构决策、信息密度规则、MDX 写法和发布前检查清单。五项以上短字段、连续短列表和重复“分类 → 包含内容”结构必须先评估行内并列、紧凑定义行或两列表格，不能只靠缩小间距。软件架构内容还必须先选择读者视图：静态边界使用 C4 / Component / Deployment，跨参与者调用使用 Sequence，生命周期使用 State，数据结构使用 ER / Class；超过复杂度阈值时按视图拆图，不得把所有关系退化成一张 `flowchart`。

## 宿主边界

- Docusaurus 宿主保留框架、目录数据与内容构建脚本；Docs Engine 拥有 Board、Mermaid 导入和 MDX 组件映射。Docusaurus 自带左右栏时不必改用 `DocumentFrame`。
- Next.js 宿主保留框架、文件发现、frontmatter、搜索，以及可编辑状态表、证据卡片等宿主业务；正文解析与渲染走 `parseDocumentMarkdown()` 和 `DocumentBlock`，左右栏目录走 `DocumentFrame`。
- 两端统一导入 `@ooakloo/docs-engine/styles.css`，并在文档正文根节点添加 `de-root de-prose`，不再复制共享样式。

标准 Markdown 代码围栏在两类宿主中都归一为 Docs Engine 的 `CodeBlock`；目录树这类纯文本结构使用 `text` 语言即可，不需要依赖方增加目录图组件、Prism 包装器或代码块 CSS。

### Board-first 图表架构

`BoardDocument` 是渲染、编辑和持久化唯一认可的图表模型，完整包含节点、连线、锚点、路线、位置与画布尺寸。`BoardCanvas` 只读取 `BoardDocument`，不读取 Mermaid 文本，也不存在第二套按语法类型分流的 SVG 渲染器。

Mermaid 只是便于作者和 Agent 输入的导入格式。`importMermaid()` 把 `flowchart`、`sequenceDiagram`、`stateDiagram-v2`、`classDiagram`、`erDiagram`、`gantt`、`gitGraph`、`timeline`、`mindmap` 与 `pie` 一次性转换成 `BoardDocument`；转换完成后，渲染和编辑链路不再依赖原始文本。Docs Engine 不安装 Mermaid 包、不调用 `mermaid.render()`，也不修补第三方 SVG。

导入不是“只抽取节点和边”。`flowchart` 的 `subgraph` 会保留为 `BoardDocument.groups`，由 Board 先排布容器、再排布容器成员，容器本身进入取景和碰撞边界；`sequenceDiagram` 使用参与者、生命线和自上而下的消息时间轴，不再经过通用 DAG rank 布局。宿主不需要为架构图和时序图编写 CSS、固定坐标或二次渲染器。

对于 Docusaurus，包内主题同时接管 Markdown 的 `mermaid` fence 与 MDX 组件映射。首次接入只需在框架配置中注册该主题；这是 Docusaurus 的加载边界，包无法被 npm 自动发现。此后升级 Docs Engine 不再需要依赖方修改渲染器、MDX 映射或文档内容：

```ts
themes: ['@ooakloo/docs-engine/adapters/docusaurus-theme'],
```

迁移后应移除 `@docusaurus/theme-mermaid`、旧的 `themeConfig.mermaid` 和任何宿主自建 `mermaid.render()` 包装器，确保运行时只有 Docs Engine 一个渲染器。

### 图片与画板下载

悬停在 Docusaurus 正文图片或画板上，或用 Tab 聚焦工具条，即可下载。SVG 图片可下载原文件或 PNG，位图直接下载原图。画板按完整内容导出 SVG 或 PNG，保留当前配色和背景色。

正文图片还可复制为 PNG。生成 PNG 时，取固有宽度与显示宽度 3 倍中的较大值，最高 4096 像素，等比缩放。浏览器不支持图片剪贴板时会显示提示。跨域限制导致转换失败时会尝试下载原图，必要时需在原图页面另存。

### 画板查看、编辑与持久化

`Board` 默认提供接近飞书画板的正文与全屏交互。正文预览按节点、完整路线、箭头和标签的实际渲染边界执行内容级取景，四周留白相等，悬停工具栏浮在内容之上而不额外占位。预览最多按原始尺寸显示、不会为撑满栏宽而放大；较高的图会缩小到约 70% 视口高度以便一屏看全，但不低于 0.8 倍以保证文字可读，且始终不超过栏宽，未占满栏宽时水平居中；全屏保留文档中的作者画布与有意留白。正文内可滚轮平移，`⌘ / Ctrl + 滚轮` 以指针为中心缩放；触控板捏合与双指平移即时跟手，手势期间不触发 React 重渲染，离散鼠标滚轮保留约 160ms 的短平滑；右上角“回到原位”图标可随时恢复初始位置与缩放，并停止尚未结束的视图动画。正文与全屏浮动工具栏统一采用无边框样式。全屏只保留退出、编辑／浏览切换（仅可编辑时显示）、编辑模式下的选择与手型工具，以及缩放和帮助；分组标题会避开穿过它的连线，并带底色描边保证可读。全屏支持 `Space + 左键`、右键拖动或手型工具平移、全览、恢复 100%、`Esc` 退出和键盘焦点约束。

传入 `document`、`defaultDocument` 或 `importSource` 后默认启用编辑。节点支持拖动、对齐、框选、成组移动和双击原地编辑；连接点支持建立关系和创建新图形；连线控制点支持调整圆角正交路径。只有显式设置 `editable={false}` 才进入只读画板。

节点 hover 或选中时会显示上、右、下、左四个浅蓝连接点。从连接点拖动可实时拉出圆角正交箭头：松到已有节点会自动吸附并建立连线；松到空白处会在终点显示图形选择器，选择矩形、圆角矩形、全圆角矩形、圆形或菱形后创建新节点并保持连接。新增关系不会再参与 Mermaid 的 rank 排版，因此既有节点坐标保持不动。自动路由会把兼容的同源分流和同目标汇流识别为对称边束：节点一侧只保留中心锚点，经共享干线后再分支或汇流；若分支与多个兄弟节点共线，整束会根据相邻端口占用选择更空闲的外侧轨道，不穿过中间节点，也不与进入该节点的前序边挤在同一走廊。执行前输入与执行后分流、执行结果汇流与后续输出属于不同语义阶段，不会因距离接近而错误并线；它们在同一侧相遇时使用紧凑的对称端口。反向成对边、反馈边和不同线型仍保留独立轨道。作者路线只约束中间弯点，不独占节点中心端口；端点去冲突后，首尾线段会同步校正为正交路线。选中或 hover 连线会显示两个可拖动的中段控制点，用来直接改变正交路线。箭头和线身按独立几何裁切，入线与出线不会在同一个箭头处重叠。分组图的跨容器主链固定使用主方向锚点，双向或绕行分支分配独立侧边 lane，避免跨组入线与组内出线在同一个箭头处相撞。

Mermaid 导入的通用关系图（`flowchart`、`stateDiagram`、`classDiagram`、`erDiagram`）通常在导入阶段由 ELK layered 引擎产出完整 authored geometry：容器感知的分层与交叉最小化、正交布线的独立车道、内联边标签的占位预留。ELK 结果随后经过确定性的路线精修：识别为反馈的边以正向参与分层，主方向不会因回路倒转；跨分组连线在两组之间的空白间隙内联合分配端口和通道，消除分组边框处的台阶与回折，结果不依赖边的声明顺序；精修不移动节点、不改变端点所在侧、不新增外围绕行，只在折点或端点违规减少时替换路线，并保证箭头段长度和箭头附近无交叉，错开不足两个圆角的 Z 形会被拉直或拉开。横向纯链（首尾之外每级只有一个节点）过宽时自动折成多行，宽高比目标约 2.4；有分支、分组或回路的图保持单行。节点只属于它第一次出现的 subgraph，分组框不会因跨组引用而重叠。有分支的无分组有根树（允许以一个共享汇流终点收尾）会自动保留为语义文档，改由 Board 内置布局执行父子对齐、层内重排和共享扇出／扇入干线；这也是依赖项目通过公开 `importSource` 获得的默认行为，不需要先删除 ELK 坐标。其他关系图的 rank 不依赖 subgraph 声明顺序，未分组节点按真实依赖插入主链，同一对节点之外的连线不会共享同一条车道。ELK 产出的几何与 agent-authored layout 走同一条校验与渲染通道，精修不会新增 `validateBoardLayout` error，引擎不可用时自动回退到内置排版。内置排版仍会测量节点和边标签真实占位，并把端点留白、折线、箭头、双向轨道和语义容器共同计入层级间距。作者手工拖动后的坐标仍按原样保存，自动布局只负责首次导入。

非受控用法由组件在会话内保存下一份 `BoardDocument`；受控用法通过唯一的 `onDocumentChange` 接收完整文档并持久化。无需再分别拼接“节点补丁”“新建连线”和“路线补丁”：

```tsx
<Board
  document={document}
  aria-label="用户旅程图"
  onDocumentChange={({document: next}) => saveBoardDocument(next)}
/>

<Board
  importSource={{format: 'mermaid', source}}
  aria-label="从 Mermaid 导入的可编辑画板"
/>
```

设计师精确编排的 Mermaid 可把 `layout` 放进 `importSource`，导入器会把坐标、尺寸、锚点和路线直接合并进新文档。之后这些几何信息与 Mermaid 无关，仍可由同一个 Board 继续编辑。已有独立交互的内容可显式设置 `zoomable={false}`。

### Agent authored layout

Agent 应先提交可被自动布局理解的语义结构；中心锚点、同源分流、同目标汇流、正交避障和标签属于 Docs Engine 的默认职责。只有区域位置、主链强调或独立轨道等作者意图无法从关系图推导时，Codex 等 Agent 才从 `@ooakloo/docs-engine/agent` 导入无 React 的作者接口提供精确布局：

```ts
import {
  assertBoardLayout,
  importMermaid,
  type BoardImportLayout,
} from '@ooakloo/docs-engine/agent';

const layout = {
  width: 1280,
  height: 640,
  nodes: {
    gateway: {position: {x: 320, y: 240}, width: 180, height: 72},
    realtime: {position: {x: 600, y: 240}, width: 180, height: 72},
  },
  edges: [
    {
      sourceId: 'gateway',
      targetId: 'realtime',
      sourceSide: 'right',
      targetSide: 'left',
      points: [{x: 410, y: 240}, {x: 510, y: 240}],
    },
  ],
} satisfies BoardImportLayout;

const document = await importMermaid(source, {layout});
assertBoardLayout(document);
```

`validateBoardLayout()` 返回结构化诊断，检查节点重叠与最小间距、缺失几何、非正交路径、线路穿过节点、线路交叉或共线重叠以及画布越界。需要所有连线都由 Agent 明确编排时，传入 `{requireEdgeRoutes: true}`；否则未提供路径的边仍由 Board 自动补全。

推荐的职责边界是：

- Agent 决定语义构图：读者问题、节点分层、边界归属、主次关系，以及确有业务含义的独立轨道。
- Docs Engine 负责测量、中心锚点、边束、正交避障、标签、校验、渲染和持久化统一 `BoardDocument`。
- authored geometry 只表达作者意图，不用于补偿通用路由问题；自动布局不覆盖已有 authored geometry。
- SVG 或 PNG 只是导出结果，不作为可编辑图表的持久化源。

### 交互式项目时间轴

`Timeline` 用于阶段式项目视图，视觉上采用日期虚线网格、错层圆角阶段条和阶段事项列表。编辑模式下，阶段条会在拖动或缩放过程中实时变化，并自动吸附到日期刻度及其他阶段边界；双击轨道空白处可新增阶段，单击阶段选中后按 `Del` 删除。键盘方向键用于逐日移动，`Shift + 方向键` 调整结束日期。组件只负责交互和视觉，持久化仍由宿主通过回调完成：

```tsx
const [items, setItems] = useState<TimelineItem[]>([
  {
    id: 'research',
    title: 'Research and discovery',
    startDate: '2025-12-20',
    endDate: '2025-12-30',
    row: 0,
    notes: ['Hypothesis', 'User research'],
  },
]);

<Timeline
  startDate="2025-12-20"
  endDate="2026-02-12"
  items={items}
  editable
  onItemsChange={setItems}
/>
```

`startDate`、`endDate` 和阶段日期均使用 `YYYY-MM-DD`，结束日期按包含当天计算。新增阶段默认持续 7 天，可通过 `newItemTitle` 和 `newItemDurationDays` 调整；也可分别使用 `onItemCreate`、`onItemDelete` 接入后端操作。右上角可直接选择月、周、日三档时间尺度，并定位今天；今天不在可视范围时会明确显示“起点”。阶段超出可视日期范围时会裁切显示，底部事项会对齐到最近的日期虚线。

### 可编辑状态属性

`StatusFieldEditor` 放在表头，负责字段值的新增与删除；`StatusEditor` 只放在单元格中选择已有值。宿主通过回调决定如何写回自己的 Markdown、数据库或 API。

```tsx
<StatusFieldEditor
  label="状态"
  options={[{value: '待开始', tone: 'todo'}, {value: '已完成', tone: 'done'}]}
  editable
  onOptionsChange={(nextOptions) => saveStatusOptions(nextOptions)}
/>

<StatusEditor
  value={status}
  options={statusOptions}
  editable
  toggleWhenBinary
  onChange={(next) => saveStatus(next)}
/>
```

二值字段开启 `toggleWhenBinary` 后，单击单元格即在两个值之间切换；字段值管理始终从表头进入。

## 本地联调

两个宿主在独立仓库发布前可使用 `file:` 依赖；正式使用时必须固定 Git tag 对应的提交或不可变包版本，不能追踪可变的 `latest`。公开仓库统一通过 HTTPS tarball 安装，避免 CI 和部署服务器依赖 SSH 凭证。

```json
{
  "dependencies": {
    "@ooakloo/docs-engine": "https://codeload.github.com/ooAKLoo/docs-engine/tar.gz/v0.14.21"
  }
}
```

文档内容变化不需要发布本包；只有共享语义、组件或视觉规范变化时才升级版本。
