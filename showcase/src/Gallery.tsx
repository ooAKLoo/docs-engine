import {useState, type CSSProperties, type MouseEvent} from 'react';
import {
  Annotation,
  Board,
  Callout,
  CodeBlock,
  DocumentCatalog,
  DocumentContent,
  DocumentBlock,
  DocumentFrame,
  DocumentOutline,
  Formula,
  parseDocumentMarkdown,
  Priority,
  ResourceLink,
  RiskGrid,
  RiskItem,
  Status,
  StatusEditor,
  StatusFieldEditor,
  type BoardImportLayout,
  type StatusOption,
  Table,
  Timeline,
  type TimelineItem,
  Transition,
  TransitionArrow,
  TransitionCard,
  TransitionCopy,
  TransitionLabel,
  TransitionTitle,
} from '../../src/index.js';

const iconExamples = parseDocumentMarkdown(`
> [!icons] 三个购买假设
> - camera | A · 让拍摄不再依赖电脑
> 外拍摄影师购买的是**可靠、低负担**的现场备份工作流。
> 已有一定真实使用证据，优先开展原型验证。
> - backpack | B · 轻装出行也能保存素材
> 旅行摄影爱好者购买的是少带设备、少折腾的体验。
> 需要验证旅行途中整理素材的频率。
> - smartphone | C · 随时整理手机里的回忆
> 手机摄影用户希望在熟悉的设备上保存与回看素材。

> [!icons:columns] 素材工作流
> - hard-drive | Storage
> 用本地存储保留原始素材。
> 支持离线工作。
> - search | Discovery
> 按时间与主题快速找到内容。
> - cloud | Delivery
> 通过[资源链接](#table)交付精选内容。
`).blocks;

const mermaidSource = `flowchart LR
    child([孩子说话]) -->|音频| asr[ASR<br/>语音转文字]
    asr -->|识别文本| agent[LLM / Agent<br/>理解与生成]
    agent -->|回复文本| tts[TTS<br/>文字转语音]
    tts -->|音频流| toy([玩具说话])
    class child,toy deTeal
    class asr deBlue
    class agent dePurple
    class tts deOrange`;

const sequenceMermaidSource = `sequenceDiagram
    participant Child as 孩子
    participant Device as 陪伴设备
    participant Agent as Companion Agent
    Child->>Device: 说话
    Device->>Agent: 识别文本与上下文
    Agent-->>Device: 回复文本
    Device-->>Child: 播放语音`;

const urbanUberMermaidSource = `flowchart LR
    phone[智能手机普及] --> gps[GPS 普及]
    gps --> payment[移动支付普及]
    payment --> city[城市出行效率低]
    city --> uber[Uber 必然出现]
    class phone,gps,payment deBlue
    class city deOrange
    class uber deGreen`;

// Leaves are declared out of parent order on purpose: the automatic layout must
// reorder each rank itself, otherwise sibling fans cross like the old router.
const businessModelMermaidSource = `flowchart TD
    root[商业模式] --> who[WHO]
    root --> what[WHAT]
    root --> how[HOW]
    root --> money[MONEY]
    root --> time[TIME]
    root --> feedback[FEEDBACK]
    who --> n1[1 参与者]
    who --> n2[2 Job / Problem]
    what --> n3[3 价值]
    what --> n4[4 价值载体]
    money --> n5[5 盈利]
    money --> n6[6 计价单位]
    time --> n7[7 付款时点]
    how --> n8[8 成本承担]
    how --> n9[9 获客方式]
    time --> n10[10 关系持续时间]
    money --> n11[11 交叉补贴]
    feedback --> n12[12 反馈环]`;

const unifiedBoardMermaidSource = `flowchart LR
    product([首批产品<br/>完成交付准备]) --> koc[种子用户测试<br/>真实家庭使用]
    koc --> retention{留存达标？}
    retention -->|通过| early[小批付费早鸟<br/>验证真实购买意愿]
    retention -->|未达标| optimize[优化产品体验<br/>功能、内容或外观]
    early --> payment{付费信号成立？}
    payment -->|通过| kol[KOL 推广<br/>场景化内容]
    payment -->|未成立| adjust[调整商业方案<br/>定位、价格和场景]
    kol --> production([大货生产<br/>铺设销售渠道])
    optimize -.优化后复测.-> koc
    adjust -.调整后复测.-> early
    class product,koc deBlue
    class retention,payment dePurple
    class early deTeal
    class optimize,adjust deOrange
    class kol,production deGreen
    class product,koc,early,kol,production,optimize,adjust deBoardDetail
    class early,optimize,adjust deBoardWide
    class retention deBoardGateOne
    class payment deBoardGateTwo`;

// Keep Mermaid as the semantic source and give the same Board renderer an authored
// starting geometry when a designed scene must retain its exact composition.
const unifiedBoardLayout = {
  width: 1280,
  height: 470,
  nodes: {
    product: {position: {x: 104.31, y: 168.02}, width: 145.5, height: 77.6},
    koc: {position: {x: 301.22, y: 168.02}, width: 174.6, height: 87.3},
    retention: {position: {x: 519.47, y: 168.02}, width: 197.88, height: 135.8},
    early: {position: {x: 747.42, y: 168.02}, width: 194, height: 87.3},
    payment: {position: {x: 975.37, y: 168.02}, width: 197.88, height: 135.8},
    kol: {position: {x: 1174.22, y: 168.02}, width: 128.04, height: 81.48},
    optimize: {position: {x: 519.47, y: 330.01}, width: 203.7, height: 79.54},
    adjust: {position: {x: 975.37, y: 330.01}, width: 203.7, height: 79.54},
    production: {position: {x: 1174.22, y: 331.95}, width: 135.8, height: 75.66},
  },
  edges: [
    {
      sourceId: 'retention',
      targetId: 'early',
      label: '通过',
    },
    {
      sourceId: 'retention',
      targetId: 'optimize',
      label: '未达标',
      sourceSide: 'bottom',
      targetSide: 'top',
    },
    {
      sourceId: 'payment',
      targetId: 'kol',
      label: '通过',
    },
    {
      sourceId: 'payment',
      targetId: 'adjust',
      label: '未成立',
      sourceSide: 'bottom',
      targetSide: 'top',
    },
    {
      sourceId: 'kol',
      targetId: 'production',
      sourceSide: 'bottom',
      targetSide: 'top',
    },
    {
      sourceId: 'optimize',
      targetId: 'koc',
      label: '优化后复测',
      bareLabel: true,
      labelAlign: 'start',
      labelPosition: {x: 383.67, y: 431.68},
      points: [
        {x: 519.47, y: 379.78},
        {x: 519.47, y: 418.28},
        {x: 301.22, y: 418.28},
        {x: 301.22, y: 225.67},
      ],
      sourceSide: 'bottom',
      targetSide: 'bottom',
    },
    {
      sourceId: 'adjust',
      targetId: 'early',
      label: '调整后复测',
      bareLabel: true,
      labelAlign: 'start',
      labelPosition: {x: 825.02, y: 431.68},
      points: [
        {x: 975.37, y: 379.78},
        {x: 975.37, y: 418.28},
        {x: 747.42, y: 418.28},
        {x: 747.42, y: 225.67},
      ],
      sourceSide: 'bottom',
      targetSide: 'bottom',
    },
  ],
} satisfies BoardImportLayout;

const initialTimelineItems: TimelineItem[] = [
  {
    id: 'research',
    title: 'Research and discovery',
    startDate: '2025-12-20',
    endDate: '2025-12-30',
    row: 0,
    notes: ['Hypothesis', 'User research', 'Competitive analysis', 'Interview questions', 'Survey questions'],
  },
  {
    id: 'define',
    title: 'Define',
    startDate: '2025-12-30',
    endDate: '2026-01-09',
    row: 1,
    notes: ['Interview', 'Survey', 'Persona card'],
  },
  {
    id: 'ideate',
    title: 'Ideate',
    startDate: '2026-01-09',
    endDate: '2026-01-20',
    row: 2,
    notes: ['Info architecture', 'User flow'],
  },
  {
    id: 'design',
    title: 'Design',
    startDate: '2026-01-20',
    endDate: '2026-02-12',
    row: 3,
    notes: ['Low wireframe', 'High wireframe', 'Prototype', 'Usability testing'],
  },
  {
    id: 'test',
    title: 'Test',
    startDate: '2026-01-31',
    endDate: '2026-02-12',
    row: 4,
    notes: ['UI', 'Case study'],
  },
];

export function Gallery() {
  return (
    <DocumentContent className="showcase-page">
      <header className="showcase-header">
        <p className="showcase-eyebrow">@ooakloo/docs-engine</p>
        <h1>文档引擎样式总览</h1>
        <p>
          本页直接调用共享仓库的 React 组件和 CSS，是所有依赖项目的视觉基准，不加载任何宿主项目样式。
        </p>
      </header>

      <nav className="showcase-nav" aria-label="样式目录">
        <a href="#typography">基础排版</a>
        <a href="#formula">KaTeX 公式</a>
        <a href="#summary">摘要与判断</a>
        <a href="#callout">Callout</a>
        <a href="#badge">状态与优先级</a>
        <a href="#table">Table</a>
        <a href="#transition">转换关系</a>
        <a href="#check-grid">检查网格</a>
        <a href="#timeline">交互时间轴</a>
        <a href="#diagram">图表</a>
        <a href="#document-nav">目录导航</a>
        <a href="#icons">图标列表</a>
      </nav>

      <main>
        <section className="showcase-section" id="typography">
          <h2>一、基础排版</h2>
          <h3>正文、强调与链接</h3>
          <p>
            文档正文用于承载完整论述，支持<strong>加粗重点</strong>、<em>补充语气</em>、
            <code>inline code</code> 与 <a href="#table">页内链接</a>。
          </p>
          <h3>列表与引用</h3>
          <ul>
            <li>无序列表用于并列信息。</li>
            <li>每一项只表达一个清晰结论。</li>
          </ul>
          <ol>
            <li>有序列表用于步骤或优先顺序。</li>
            <li>复杂流程优先改用 Mermaid。</li>
          </ol>
          <blockquote>引用只用于来源原话或需要保留原始措辞的内容。</blockquote>
          <h3>代码块</h3>
          <p>代码块沿用 ChatGPT 的深色阅读区、语言标签和复制操作。</p>
          <CodeBlock
            code={`export function greet(name: string) {\n  return \`Hello, \${name}!\`;\n}`}
            language="typescript"
          />
        </section>

        <section className="showcase-section" id="formula">
          <h2>二、KaTeX 公式</h2>
          <p>
            数学关系和概念模型由文档作者显式写成 LaTeX，Docs Engine 只负责统一渲染，不根据等号、乘号或引用块猜测语义。
          </p>
          <Formula
            aria-label="用户体验等于跨渠道连续性乘以上下文相关性乘以记忆可靠度乘以用户控制权"
            latex={String.raw`\text{用户体验} = \text{跨渠道连续性} \times \text{上下文相关性} \times \text{记忆可靠度} \times \text{用户控制权}`}
          />
        </section>

        <section className="showcase-section" id="summary">
          <h2>三、摘要与关键判断</h2>
          <Callout variant="blue" emoji="🎯">
            <p>
              <strong>文档目的</strong>　统一团队判断依据。页面级摘要由 Callout 承载，不再有独立的摘要面板。
            </p>
            <p>
              <strong>当前只有一条主线。</strong>第二段验证多段间距，以及折行时正文对齐文字列而不是图标。
            </p>
          </Callout>
          <Annotation>本期判断：Annotation 是加粗正文，不是标题，不生成目录锚点。</Annotation>
          <Annotation>
            多行 Annotation 用于验证圆头竖线会随内容高度自然伸展，同时保持 3px 宽度和中性灰色。
          </Annotation>
          <p>
            判断如果有稳定的维度名，把维度名写在同一条 Annotation 的 <code>label</code>{' '}
            里，不要拆成「标签段落 + 引用」。引用只用于来源原话。
          </p>
          <Annotation label="用户购买原因">我太麻烦了。</Annotation>
          <Annotation label="用户购买原因">我想拥有这个能力，但是我不会。</Annotation>
          <Annotation label="用户购买原因">我获得一种新的能力。</Annotation>
          <p>
            Markdown 引用块由引擎直接接管语义化的 <code>blockquote</code>{' '}
            元素，宿主不需要自己写引用样式：竖线与 Annotation 一致，正文改用更浅的墨色、不加底色，和正文、Annotation 都拉开区分，用于原文引述而不是本方判断。
          </p>
          <blockquote>
            <p>某些参与者拥有某种需求，有人组织资源创造价值，通过某种方式交付价值，获得某种权利交换。</p>
            <p>多段引用用于验证段间距与竖线高度，首末段不额外增加外边距。</p>
            <ol>
              <li><strong>省事。</strong>引用里的粗体比引用正文深一档，列表序号跟随引用墨色。</li>
              <li><strong>审美。</strong>第二项验证列表间距。</li>
            </ol>
          </blockquote>
        </section>

        <section className="showcase-section" id="callout">
          <h2>四、Callout</h2>
          <p>
            Callout 对齐飞书高亮块：浅色底配同色相 1px 描边，比状态、优先级的语义色更浅。可选 emoji 放在左侧单独一列。
          </p>
          <Callout variant="green">已完成：用于已验证结论、达成结果和推荐方案。</Callout>
          <Callout variant="blue">进行中：用于背景信息、当前口径和推进说明。</Callout>
          <Callout variant="neutral">待处理 / P2：用于普通备注、未设置状态和次要说明。</Callout>
          <Callout variant="red">P0：用于错误、阻塞或必须立即处理的信息。</Callout>
          <Callout variant="orange">P1：用于风险、截止时间或下一顺位的操作提醒。</Callout>
        </section>

        <section className="showcase-section" id="badge">
          <h2>五、状态与优先级</h2>
          <p>状态与优先级是 Table 中的独立属性，统一采用低饱和、无边框语义标签。</p>
          <Table>
            <thead>
              <tr>
                <th>属性</th>
                <th>值</th>
                <th>渲染示例</th>
                <th>含义</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>状态</td><td><code>done</code></td><td><Status tone="done">已完成</Status></td><td>达到验收结果</td></tr>
              <tr><td>状态</td><td><code>progress</code></td><td><Status tone="progress">进行中</Status></td><td>正在推进</td></tr>
              <tr><td>状态</td><td><code>todo</code></td><td><Status tone="todo">待处理</Status></td><td>等待开始</td></tr>
              <tr><td>状态</td><td><code>neutral</code></td><td><Status tone="neutral">未设置</Status></td><td>暂无明确语义</td></tr>
              <tr><td>优先级</td><td><code>p0</code></td><td><Priority level="p0">P0</Priority></td><td>当前必须完成</td></tr>
              <tr><td>优先级</td><td><code>p1</code></td><td><Priority level="p1">P1</Priority></td><td>下一顺位推进</td></tr>
              <tr><td>优先级</td><td><code>p2</code></td><td><Priority level="p2">P2</Priority></td><td>可延后处理</td></tr>
            </tbody>
          </Table>
          <h3>可编辑状态属性</h3>
          <p>状态值在表头统一管理；列表单元格只从字段值中选择。字段只有两个值时，单击单元格即可来回切换。</p>
          <EditableStatusExample />
        </section>

        <section className="showcase-section" id="table">
          <h2>六、Table</h2>
          <p>所有 Table 统一透明背景、无外框、无纵线、无阴影，只保留横向分隔线。</p>
          <Table>
            <thead>
              <tr><th>工作线</th><th>状态</th><th>当前结果</th><th>下一步</th></tr>
            </thead>
            <tbody>
              <tr><td>软件</td><td><Status tone="done">核心完成</Status></td><td>账户与主要功能已实现</td><td>接入正式服务器</td></tr>
              <tr><td>硬件</td><td><Status tone="progress">商务确认</Status></td><td>功能样机验证正常</td><td>锁定首批物料</td></tr>
              <tr><td>市场</td><td><Status tone="todo">待验证</Status></td><td>已建立种子用户名单</td><td>验证 7 日留存</td></tr>
            </tbody>
          </Table>
          <h3>宽表格与滚动</h3>
          <div style={{'--de-table-min-width': '1040px'} as CSSProperties}>
            <Table>
              <thead>
                <tr><th>编号</th><th>类型</th><th>状态</th><th>优先级</th><th>当前信号</th><th>验证方式</th><th>决策条件</th><th>归属</th></tr>
              </thead>
              <tbody>
                <tr><td>001</td><td>产品</td><td><Status tone="progress">验证中</Status></td><td><Priority level="p0">P0</Priority></td><td>愿意持续开口</td><td>家庭连续使用</td><td>7 日留存达标</td><td>产品组</td></tr>
                <tr><td>002</td><td>商业</td><td><Status tone="todo">待验证</Status></td><td><Priority level="p1">P1</Priority></td><td>表达付费意愿</td><td>预付款或押金</td><td>真实付费成立</td><td>市场组</td></tr>
              </tbody>
            </Table>
          </div>
          <h3>密集契约表格</h3>
          <p>表格内的代码标识符保持完整；列宽不足时由容器横向滚动，不按任意字符拆词。</p>
          <div style={{maxWidth: '900px'}}>
            <Table>
              <thead>
                <tr><th>工具</th><th>适用场景</th><th>不适用场景</th><th>参数</th><th>执行模块</th><th>返回事实</th><th>副作用</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>idiom_chain</code></td>
                  <td>开始、提交或停止成语接龙</td>
                  <td>普通插话与知识问答</td>
                  <td><code>command</code>；<code>candidate</code></td>
                  <td><code>executeIdiomChainCommand</code></td>
                  <td><code>started/accepted/invalid/wrong_chain</code></td>
                  <td>提交候选事件</td>
                </tr>
                <tr>
                  <td><code>change_language</code></td>
                  <td>持久切换会话语言</td>
                  <td>单词翻译与临时示例</td>
                  <td><code>language: zh-CN/en-US</code></td>
                  <td><code>applyEnglishCoachCommand</code></td>
                  <td>语言上下文与领域事件</td>
                  <td>更新会话状态</td>
                </tr>
              </tbody>
            </Table>
          </div>
          <h3>资源链接</h3>
          <p>资源链接统一使用浅灰色 Link2 图标，并保持图标和地址同行；窄屏由表格容器横向滚动。</p>
          <Table>
            <thead>
              <tr><th>入口</th><th>链接</th><th>用途</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>日志 / 记录入口</td>
                <td><ResourceLink href="https://logs.example.com/runs" /></td>
                <td>查看运行记录和交互记录</td>
              </tr>
              <tr>
                <td>产品体验 / 前端入口</td>
                <td><ResourceLink href="https://app.example.com/" /></td>
                <td>体验当前产品页面</td>
              </tr>
            </tbody>
          </Table>
        </section>

        <section className="showcase-section" id="transition">
          <h2>七、转换关系</h2>
          <Transition>
            <TransitionCard>
              <TransitionLabel>原方案 · 竞争拥挤</TransitionLabel>
              <TransitionTitle>通用 AI 玩具</TransitionTitle>
              <TransitionCopy>价值表达依赖硬件形态，容易进入同质化比价。</TransitionCopy>
            </TransitionCard>
            <TransitionArrow>➜</TransitionArrow>
            <TransitionCard target>
              <TransitionLabel>目标方案 · 价值明确</TransitionLabel>
              <TransitionTitle>AI 英语陪练机</TransitionTitle>
              <TransitionCopy>围绕自然英语习得形成可理解输入、主动开口和持续表达。</TransitionCopy>
            </TransitionCard>
          </Transition>
        </section>

        <section className="showcase-section" id="check-grid">
          <h2>八、检查项网格</h2>
          <RiskGrid>
            <RiskItem>内容必须是可判断的风险、约束或验收条件。</RiskItem>
            <RiskItem>使用中性灰背景，不增加边框和阴影。</RiskItem>
            <RiskItem>两列布局在窄屏下自动收敛为单列。</RiskItem>
            <RiskItem>普通工作进展不改写成检查卡片。</RiskItem>
          </RiskGrid>
        </section>

        <section className="showcase-section" id="timeline">
          <h2>九、交互时间轴</h2>
          <p>
            Timeline 复刻阶段式项目视图：拖动阶段条或两端时会实时变化，并自动吸附到日期刻度和其他阶段边界；双击轨道空白处新增，单击阶段选中后按 Del 删除。
          </p>
          <InteractiveTimelineExample />
        </section>

        <section className="showcase-section" id="diagram">
          <h2>十、图表</h2>
          <h3>统一 Mermaid Board</h3>
          <p>
            Mermaid 只负责提供结构化文本。所有受支持语法都会转换成同一种 Board 节点与连线，并交给同一个可编辑渲染器；不存在按图表类型切换的 SVG 渲染分支。下面的语音链路同时用于检查多行节点文案、英文下行字母和边标签的位置。
          </p>
          <Board
            importSource={{format: 'mermaid', source: mermaidSource}}
            aria-label="ASR 到 LLM 再到 TTS 的语音链路图"
          />
          <p>
            正文预览按图形内容和安全留白自适应高度；鼠标停在正文图表内即可滚轮平移，按住 ⌘ / Ctrl + 滚轮以指针为中心缩放；单击图表会直接进入无边画板。全屏选择工具下，从空白处拖动可框选多个节点，再拖动任一已选节点即可整组移动；Space + 左键、右键或手型工具用于平移。节点支持保持原样式的双击编辑。hover 节点会显示四向连接点，可拖到已有节点建立连线，或拖到空白处选择新图形；新增连线不会推动既有节点，同侧锚点共享起点。选中连线后可拖动两个中段控制点，手工调整圆角正交路径。
          </p>
          <h3>时序语法，同一 Board</h3>
          <p>输入是 <code>sequenceDiagram</code>，输出仍然是相同的可选中、可拖动、可编辑 Board 对象。</p>
          <Board
            importSource={{format: 'mermaid', source: sequenceMermaidSource}}
            aria-label="孩子、陪伴设备和 Companion Agent 的时序交互图"
          />
          <h3>Urban / Uber 因果链路</h3>
          <p>保留原先的 Urban/Uber Demo，用于检查“GPS 普及”等中英文混排标签和连续因果链路。</p>
          <Board
            importSource={{format: 'mermaid', source: urbanUberMermaidSource}}
            aria-label="智能手机、GPS、移动支付与 Uber 出现的因果链路"
          />
          <h3>内置自动排线回归：商业模式树</h3>
          <p>
            这棵树刻意打乱叶子节点的声明顺序，并通过与依赖项目相同的公开 <code>importSource</code> 路径导入。导入器会识别有分支的有根树，交给内置自动布局与排线引擎；层内节点按重心法重排并与父节点对齐，跨层边沿布局方向锚定，因此扇出干线之间不再出现交叉或重叠。
          </p>
          <AutoRoutedTreeExample />
          <h3>设计布局，同一 Board</h3>
          <p>
            这张图在 Mermaid 导入时应用精确构图，导入后仍只是一份 <code>BoardDocument</code>。正文内可滚轮平移、⌘ / Ctrl + 滚轮缩放；打开画板后可选中、拖动、双击原地编辑，并从锚点创建或调整连线。
          </p>
          <Board
            importSource={{
              format: 'mermaid',
              layout: unifiedBoardLayout,
              source: unifiedBoardMermaidSource,
            }}
            aria-label="用户反馈到实验决策的统一画板"
          />
        </section>

        <section className="showcase-section" id="document-nav">
          <h2>十一、文档目录与章节目录</h2>
          <p>
            非 Docusaurus 宿主可以可选接入三栏文档壳。点左边换一篇，中间正文和右边本章会短淡入。宿主让 <code>DocumentFrame</code> 保持挂载并传入 <code>contentKey</code> 即可；整页重挂接不上这段过渡。
          </p>
          <div className="showcase-document-nav">
            <DocumentNavPlayground />
          </div>
        </section>

        <section className="showcase-section" id="icons">
          <h2>图标列表（Icons）</h2>
          <p>图标承载条目的分类语义；纵向列表区分说明与备注，横向栏在窄屏自动堆叠。</p>
          {iconExamples.map((block, index) => <DocumentBlock block={block} key={index} />)}
        </section>
      </main>
    </DocumentContent>
  );
}

const navDemoDocs = [
  {
    id: 'positioning',
    title: '定位与边界',
    group: 'product',
    headings: [
      {id: 'nav-positioning-layout', level: 1 as const, text: '三栏怎么分工'},
      {id: 'nav-positioning-optional', level: 2 as const, text: '为什么可选'},
      {id: 'nav-positioning-host', level: 1 as const, text: '宿主还要提供什么'},
    ],
    body: (
      <>
        <h3 id="nav-positioning-layout">三栏怎么分工</h3>
        <p>左栏列出站点里的文档分组，中间是正文，右栏只反映当前这篇的标题锚点。</p>
        <h4 id="nav-positioning-optional">为什么可选</h4>
        <p>Docusaurus 已经有文档目录和章节目录时，继续用框架侧栏即可，不必再包一层。</p>
        <h3 id="nav-positioning-host">宿主还要提供什么</h3>
        <p>文件发现、分组标签和链接地址仍由宿主计算；引擎只负责导航面和滚动高亮。</p>
      </>
    ),
  },
  {
    id: 'model',
    title: '商业模式',
    group: 'product',
    headings: [
      {id: 'nav-model-who', level: 1 as const, text: '谁在付钱'},
      {id: 'nav-model-what', level: 2 as const, text: '买到的是什么'},
      {id: 'nav-model-edge', level: 1 as const, text: '不做什么'},
    ],
    body: (
      <>
        <h3 id="nav-model-who">谁在付钱</h3>
        <p>先写清付费方，再写渠道。目录切换时右栏只跟这篇走，不会带着上一篇的章节。</p>
        <h4 id="nav-model-what">买到的是什么</h4>
        <p>交付物是可复用的文档语义和版式，不是某一家站点的整页路由。</p>
        <h3 id="nav-model-edge">不做什么</h3>
        <p>宿主自己的搜索、下载和文件发现仍留在站点里，不塞进这一层壳。</p>
      </>
    ),
  },
  {
    id: 'runtime',
    title: '运行时边界',
    group: 'engineering',
    headings: [
      {id: 'nav-runtime-client', level: 1 as const, text: '为什么要独立入口'},
      {id: 'nav-runtime-host', level: 2 as const, text: '宿主还要包一层什么'},
      {id: 'nav-runtime-keep', level: 1 as const, text: '哪些先不要动'},
    ],
    body: (
      <>
        <h3 id="nav-runtime-client">为什么要独立入口</h3>
        <p>Next 会把服务端桶里的客户端组件水合成 undefined。导航壳要从 <code>@ooakloo/docs-engine/nav</code> 进。</p>
        <h4 id="nav-runtime-host">宿主还要包一层什么</h4>
        <p>整页跳转会把 <code>DocumentFrame</code> 整棵重挂，跨页接不上淡入。要把目录和壳放到 layout，并传入当前篇的 <code>contentKey</code>。</p>
        <h3 id="nav-runtime-keep">哪些先不要动</h3>
        <p>展开按钮的 localStorage、目录滚进视野都留着。左栏滑块和跨页 View Transitions 这次不做。</p>
      </>
    ),
  },
  {
    id: 'voice',
    title: '用户声音',
    group: 'engineering',
    headings: [
      {id: 'nav-voice-collect', level: 1 as const, text: '先收原话'},
      {id: 'nav-voice-cluster', level: 2 as const, text: '再归到议题'},
      {id: 'nav-voice-decide', level: 1 as const, text: '最后才改产品'},
    ],
    body: (
      <>
        <h3 id="nav-voice-collect">先收原话</h3>
        <p>反馈进画板时先保住原句，不在这一步改写成结论。</p>
        <h4 id="nav-voice-cluster">再归到议题</h4>
        <p>同一类抱怨叠在一起，右栏章节跟着这篇的标题走，方便对照。</p>
        <h3 id="nav-voice-decide">最后才改产品</h3>
        <p>议题清楚之后再开实验。切篇只换正文和本章，左栏只改当前高亮。</p>
      </>
    ),
  },
] as const;

const navDemoGroups = [
  {
    key: 'product',
    label: '产品与市场',
    items: navDemoDocs
      .filter((doc) => doc.group === 'product')
      .map((doc) => ({id: doc.id, title: doc.title, href: `#nav-doc-${doc.id}`})),
  },
  {
    key: 'engineering',
    label: '工程',
    items: navDemoDocs
      .filter((doc) => doc.group === 'engineering')
      .map((doc) => ({id: doc.id, title: doc.title, href: `#nav-doc-${doc.id}`})),
  },
];

function DocumentNavPlayground() {
  const [currentId, setCurrentId] = useState<(typeof navDemoDocs)[number]['id']>('positioning');
  const doc = navDemoDocs.find((item) => item.id === currentId) ?? navDemoDocs[0];

  function handleCatalogClick(event: MouseEvent<HTMLElement>) {
    const link = (event.target as HTMLElement).closest('a');
    if (!link || !event.currentTarget.contains(link)) return;
    const href = link.getAttribute('href') ?? '';
    const nextId = navDemoDocs.find((item) => href === `#nav-doc-${item.id}`)?.id;
    if (!nextId) return;
    event.preventDefault();
    setCurrentId(nextId);
  }

  return (
    <DocumentFrame
      persistKey="showcase-document-nav-collapsed"
      contentKey={currentId}
      catalog={
        <DocumentCatalog currentId={currentId} groups={navDemoGroups} onClick={handleCatalogClick} />
      }
      outline={<DocumentOutline headings={[...doc.headings]} />}
    >
      <article>{doc.body}</article>
    </DocumentFrame>
  );
}

function AutoRoutedTreeExample() {
  return (
    <Board
      importSource={{format: 'mermaid', source: businessModelMermaidSource}}
      aria-label="商业模式 12 要素的自动布局树"
    />
  );
}

function InteractiveTimelineExample() {
  const [items, setItems] = useState<TimelineItem[]>(initialTimelineItems);

  return (
    <Timeline
      startDate="2025-12-20"
      endDate="2026-02-12"
      items={items}
      editable
      onItemsChange={setItems}
    />
  );
}

function EditableStatusExample() {
  const [status, setStatus] = useState('进行中');
  const [options, setOptions] = useState<StatusOption[]>([
    {value: '待开始', tone: 'todo' as const},
    {value: '进行中', tone: 'progress' as const},
    {value: '已完成', tone: 'done' as const},
  ]);
  const [binaryStatus, setBinaryStatus] = useState('未验证');
  const [binaryOptions, setBinaryOptions] = useState<StatusOption[]>([
    {value: '未验证', tone: 'todo'},
    {value: '已验证', tone: 'done'},
  ]);

  return (
    <Table>
      <thead>
        <tr>
          <th>属性</th>
          <th>
            <StatusFieldEditor
              label="状态"
              options={options}
              usedValues={[status]}
              editable
              onOptionsChange={setOptions}
            />
          </th>
          <th>
            <StatusFieldEditor
              label="二值状态"
              options={binaryOptions}
              usedValues={[binaryStatus]}
              editable
              onOptionsChange={setBinaryOptions}
            />
          </th>
          <th>交互说明</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>状态</td>
          <td>
            <StatusEditor
              value={status}
              options={options}
              editable
              label="示例状态"
              onChange={(next) => setStatus(next)}
            />
          </td>
          <td>
            <StatusEditor
              value={binaryStatus}
              options={binaryOptions}
              editable
              toggleWhenBinary
              label="示例二值状态"
              onChange={(next) => setBinaryStatus(next)}
            />
          </td>
          <td>点击表头管理字段值；二值单元格不打开下拉，直接切换。</td>
        </tr>
      </tbody>
    </Table>
  );
}
