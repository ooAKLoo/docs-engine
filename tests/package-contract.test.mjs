import assert from 'node:assert/strict';
import {readdir, readFile} from 'node:fs/promises';
import test from 'node:test';

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const index = await readFile(new URL('../src/index.ts', import.meta.url), 'utf8');
const styles = await readFile(new URL('../styles/content.css', import.meta.url), 'utf8');
const navStyles = await readFile(new URL('../styles/nav.css', import.meta.url), 'utf8');
const styleEntry = await readFile(new URL('../styles/index.css', import.meta.url), 'utf8');
const tokens = await readFile(new URL('../styles/tokens.css', import.meta.url), 'utf8');
const docusaurusAdapter = await readFile(
  new URL('../src/adapters/docusaurus.ts', import.meta.url),
  'utf8',
);
const docusaurusMdxComponents = await readFile(
  new URL('../src/docusaurus-theme/MDXComponents/index.tsx', import.meta.url),
  'utf8',
);
const showcase = await readFile(new URL('../showcase/src/Gallery.tsx', import.meta.url), 'utf8');
const annotationSource = await readFile(
  new URL('../src/components/Annotation.tsx', import.meta.url),
  'utf8',
);
const showcaseStyles = await readFile(
  new URL('../showcase/src/gallery.css', import.meta.url),
  'utf8',
);
const model = await readFile(new URL('../src/model.ts', import.meta.url), 'utf8');
const agent = await readFile(new URL('../src/agent.ts', import.meta.url), 'utf8');
const authorTechnicalDocsSkill = await readFile(
  new URL('../skills/author-technical-docs/SKILL.md', import.meta.url),
  'utf8',
);
const navEntry = await readFile(new URL('../src/nav.ts', import.meta.url), 'utf8');
const catalogSource = await readFile(
  new URL('../src/components/DocumentCatalog.tsx', import.meta.url),
  'utf8',
);
const frameSource = await readFile(
  new URL('../src/components/DocumentFrame.tsx', import.meta.url),
  'utf8',
);
const informationDensityGuidance = await readFile(
  new URL('../skills/author-technical-docs/references/information-density.md', import.meta.url),
  'utf8',
);
const structureGuidance = await readFile(
  new URL('../skills/author-technical-docs/references/structure-and-semantics.md', import.meta.url),
  'utf8',
);

test('publishes stable package entry points', () => {
  assert.ok(packageJson.exports['.']);
  assert.equal(packageJson.exports['./styles.css'], './styles/index.css');
  assert.ok(packageJson.exports['./adapters/docusaurus']);
  assert.ok(packageJson.exports['./adapters/docusaurus-theme']);
  assert.ok(packageJson.exports['./agent']);
  assert.ok(packageJson.exports['./markdown']);
  assert.ok(packageJson.exports['./nav']);
  assert.ok(packageJson.files.includes('skills'));
  assert.equal(packageJson.peerDependencies.react, '>=18 <20');
  assert.equal(packageJson.peerDependencies['react-dom'], '>=18 <20');
  assert.equal(packageJson.dependencies.motion, '^12.23.24');
  assert.equal(packageJson.dependencies['lucide-react'], '^1.24.0');
  assert.equal(packageJson.dependencies.mermaid, undefined);
  assert.equal(packageJson.dependencies.katex, '^0.16.47');
});

test('publishes optional document catalog and chapter outline chrome', () => {
  assert.match(navEntry, /'use client'/);
  assert.match(index, /DocumentFrame/);
  assert.match(index, /DocumentCatalog/);
  assert.match(index, /DocumentOutline/);
  assert.match(authorTechnicalDocsSkill, /DocumentFrame/);
  assert.match(authorTechnicalDocsSkill, /DocumentCatalog/);
  assert.match(authorTechnicalDocsSkill, /DocumentOutline/);
  assert.match(styleEntry, /nav\.css/);
  assert.match(navStyles, /\.de-document-frame/);
  assert.match(navStyles, /width:\s*100%/);
  assert.doesNotMatch(navStyles, /88rem/);
  assert.match(navStyles, /\.de-document-catalog__link/);
  assert.match(navStyles, /\.de-document-catalog__items/);
  assert.match(navStyles, /\.de-document-catalog__group-label/);
  assert.doesNotMatch(navStyles, /--de-catalog-tree/);
  assert.doesNotMatch(catalogSource, /LayoutGrid/);
  assert.match(catalogSource, /scrollIntoView/);
  assert.match(frameSource, /contentKey/);
  assert.match(frameSource, /useReducedMotion/);
  assert.match(showcase, /contentKey=\{currentId\}/);
  assert.doesNotMatch(showcase, /from 'motion\/react'/);
  assert.doesNotMatch(showcaseStyles, /\.showcase-document-nav \.de-document-catalog__link/);
  assert.match(navStyles, /data-level='1'/);
  assert.match(navStyles, /data-level='2'/);
  assert.match(navStyles, /data-level='3'/);
  assert.match(navStyles, /\.de-document-outline__link/);
  assert.doesNotMatch(navStyles, /\.doc-sidebar/);
  assert.doesNotMatch(navStyles, /\.stack-panel/);
  assert.match(showcase, /DocumentFrame/);
});

test('publishes document markdown parsing so hosts do not copy a renderer', () => {
  assert.match(index, /markdownInlineToPlainText/);
  assert.match(index, /parseDocumentMarkdown/);
  assert.match(index, /DocumentBlock/);
  assert.match(index, /serializeDocBlock/);
  assert.match(index, /collectHeadings/);
  assert.match(authorTechnicalDocsSkill, /parseDocumentMarkdown/);
  assert.match(authorTechnicalDocsSkill, /DocumentBlock/);
  assert.match(model, /type: 'formula'; latex: string/);
  assert.match(model, /type: 'diagram'; syntax: 'mermaid'/);
  assert.match(styles, /\.de-image/);
  assert.match(styles, /\.de-image-grid/);
  assert.doesNotMatch(styles, /\.formula-block/);
});

test('publishes explicit information-density authoring guidance', () => {
  assert.match(authorTechnicalDocsSkill, /信息密度与紧凑表达/);
  assert.match(authorTechnicalDocsSkill, /五项以上且无需分别解释的短名词或短字段/);
  assert.match(informationDensityGuidance, /紧凑定义行/);
  assert.match(informationDensityGuidance, /两列表格/);
  assert.match(informationDensityGuidance, /不要交给渲染器猜/);
});

test('keeps annotation and table visuals borderless', () => {
  assert.match(styles, /border-radius:\s*999px/);
  assert.match(styles, /--de-annotation-line/);
  assert.match(styles, /\.de-table-shell/);
  assert.match(styles, /\.de-table-scroll/);
  assert.match(styles, /\.de-table/);
  assert.match(styles, /border-bottom:\s*1px solid var\(--de-line\)/);
  assert.doesNotMatch(styles, /border-right:/);
  assert.doesNotMatch(styles, /:where\(\.de-prose\) table/);
});

test('keeps a labeled judgment inside one Annotation instead of a tag plus quote', () => {
  assert.match(annotationSource, /label\?:/);
  assert.match(model, /type: 'annotation'; text: string; label\?: string/);
  assert.match(styles, /\.de-annotation-label/);
  assert.match(styles, /\.de-annotation-line/);
  assert.match(showcase, /label="用户购买原因"/);
  assert.match(structureGuidance, /有稳定维度名时用 `label`/);
  assert.match(authorTechnicalDocsSkill, /\[!annotation\]/);
});

test('owns strict CJK line breaking across host prose styles', () => {
  assert.match(
    styles,
    /\.de-prose\.de-prose :is\(p, li, h1, h2, h3, h4, td, th, figcaption\)\s*\{[^}]*line-break:\s*strict;[^}]*word-break:\s*normal;/s,
  );
  assert.doesNotMatch(styles, /line-break:\s*loose/);
});

test('reaches prose content without requiring de-root on the same element', () => {
  // Hosts commonly mark a wrapper as de-root and the article as de-prose, so any
  // rule demanding both classes on one element silently skips those documents.
  assert.doesNotMatch(styles, /\.de-root\.de-prose/);
});

test('styles semantic blockquotes so hosts need no quote treatment of their own', () => {
  assert.match(
    styles,
    /\.de-prose\.de-prose blockquote\s*\{[^}]*color:\s*var\(--de-quote-ink\)/s,
  );
  assert.match(styles, /\.de-prose\.de-prose blockquote::before/);
  // The showcase must not restate the quote treatment, or a host-only regression
  // would stay invisible in the demo.
  assert.doesNotMatch(showcaseStyles, /blockquote/);
});

test('carries no host-specific class names', () => {
  // Compatibility shims for a consumer's private markup make the engine and that
  // consumer drift apart, and the showcase cannot catch the regression.
  for (const hostClass of ['.callout', 'callout-title', 'callout-body', '.doc-summary']) {
    assert.doesNotMatch(styles, new RegExp(hostClass.replace('.', '\\.')));
  }
});

test('carries document summaries with Callout instead of a separate panel', () => {
  assert.doesNotMatch(index, /SummaryPanel/);
  assert.doesNotMatch(docusaurusAdapter, /SummaryPanel/);
  assert.doesNotMatch(styles, /de-summary-panel/);
  assert.doesNotMatch(tokens, /--de-summary-background/);
});

test('keeps every semantic surface opaque and equally light', () => {
  const semantic = [
    ['done', '#ccedd8'],
    ['progress', '#dce5fe'],
    ['warning', '#fde1c5'],
    ['danger', '#fededb'],
  ];
  for (const [name, value] of semantic) {
    assert.match(tokens, new RegExp(`--de-status-${name}-background:\\s*${value};`));
  }
  // Translucent semantic surfaces composite towards the page colour and read as
  // grey, so the light theme keeps them opaque.
  const lightTheme = tokens.slice(0, tokens.indexOf("[data-theme='dark']"));
  assert.doesNotMatch(lightTheme, /--de-status-[a-z]+-background:\s*rgba\(/);
});

test('keeps table identifiers intact and lets dense tables scroll', () => {
  assert.match(
    styles,
    /\.de-table-shell > \.de-table-scroll > \.de-table\s*\{[^}]*max-width:\s*none;/s,
  );
  assert.match(
    styles,
    /\.de-table-shell \.de-table code\s*\{[^}]*overflow-wrap:\s*normal;[^}]*word-break:\s*normal;/s,
  );
  assert.doesNotMatch(
    styles,
    /\.de-table-shell \.de-table code\s*\{[^}]*overflow-wrap:\s*anywhere;/s,
  );
  assert.match(showcase, /密集契约表格/);
  assert.match(showcase, /<code>idiom_chain<\/code>/);
  assert.match(showcase, /<code>change_language<\/code>/);
});

test('owns the Docusaurus document column, title and text links', () => {
  assert.match(tokens, /--de-document-max-width:\s*900px;/);
  assert.match(tokens, /--de-link:\s*#3370ff;/);
  assert.match(styles, /\.de-document-content\s*\{[^}]*max-width:\s*var\(--de-document-max-width\);/s);
  assert.match(styles, /:where\(\.de-prose\) h1\s*\{/);
  assert.match(styles, /:where\(\.de-prose\) :is\(p, li, td, th, figcaption\) a\s*\{[^}]*color:\s*var\(--de-link\);/s);
});

test('sets quotes apart with a rule and lighter ink, not a host card', () => {
  const quote = /\.de-prose\.de-prose blockquote\s*\{([^}]*)\}/s.exec(styles)?.[1] ?? '';
  assert.match(quote, /background:\s*none;/);
  assert.match(quote, /border-radius:\s*0;/);
  assert.match(quote, /box-shadow:\s*none;/);
  assert.match(quote, /color:\s*var\(--de-quote-ink\);/);
  assert.match(tokens, /--de-quote-ink:\s*#646a73;/);
  assert.match(styles, /\.de-prose\.de-prose blockquote :is\(p, li, ul, ol\)\s*\{[^}]*color:\s*inherit;/s);
});

test('styles callouts as Feishu highlight blocks and keeps status colours separate', () => {
  for (const tone of ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'neutral']) {
    assert.match(model, new RegExp(`\\| '${tone}'`));
    assert.match(tokens, new RegExp(`--de-callout-${tone}-background`));
    assert.match(tokens, new RegExp(`--de-callout-${tone}-border`));
  }
  for (const tone of ['neutral', 'done', 'progress', 'warning', 'danger']) {
    assert.match(tokens, new RegExp(`--de-status-${tone}-background`));
    assert.match(tokens, new RegExp(`--de-status-${tone}-ink`));
  }
  // Feishu's blue highlight block, sampled from a real document.
  assert.match(tokens, /--de-callout-blue-background:\s*#f0f4ff;/);
  assert.match(tokens, /--de-callout-blue-border:\s*#82a7fc;/);
  assert.doesNotMatch(tokens, /--de-callout-[a-z]+-background:\s*var\(--de-status-/);
  assert.match(styles, /\.de-callout\s*\{[^}]*border:\s*1px solid var\(--de-callout-border\);/s);
  assert.match(styles, /\.de-callout\[data-icon='true'\]\s*\{[^}]*grid-template-columns:/s);
  assert.match(styles, /\.de-callout:is\(\[data-variant='blue'\], \[data-variant='info'\]\)/);
  assert.match(styles, /\.de-callout:is\(\[data-variant='purple'\], \[data-variant='brand'\]\)/);
  assert.match(styles, /\.de-callout:is\(\[data-variant='neutral'\], \[data-variant='note'\]\)/);
});

test('exports a ChatGPT-style code block with language and copy controls', async () => {
  const codeBlock = await readFile(
    new URL('../src/components/CodeBlock.tsx', import.meta.url),
    'utf8',
  );
  const clipboard = await readFile(
    new URL('../src/components/Clipboard.ts', import.meta.url),
    'utf8',
  );
  assert.match(index, /CodeBlock/);
  assert.match(docusaurusAdapter, /pre:\s*CodeBlock/);
  assert.match(codeBlock, /de-code-block__toolbar/);
  assert.match(codeBlock, /writeClipboardText/);
  assert.match(clipboard, /navigator\.clipboard/);
  assert.match(codeBlock, /copyLabel = '复制代码'/);
  assert.match(codeBlock, /<code>\{codeText\}<\/code>/);
  assert.doesNotMatch(codeBlock, /\{content\}/);
  assert.match(model, /type:\s*'code';\s*code:\s*string;\s*language\?:\s*string/);
  assert.doesNotMatch(docusaurusMdxComponents, /@theme\/MDXComponents\/Code/);
  assert.match(docusaurusMdxComponents, /code:\s*Code/);
  assert.match(styles, /\.de-code-block__pre/);
  assert.match(styles, /--de-code-background/);
  assert.match(styles, /:not\(pre\) > code/);
  assert.match(styles, /\.de-code-block \.de-code-block__pre/);
  assert.match(styles, /> \.de-code-block__pre > code/);
  assert.match(styles, /background:\s*transparent !important/);
  assert.match(styles, /!important/);
});

test('publishes one document-level semantic copy boundary for Docusaurus', async () => {
  const docItemContent = await readFile(
    new URL('../src/docusaurus-theme/DocItem/Content/index.tsx', import.meta.url),
    'utf8',
  );
  const documentCopy = await readFile(
    new URL('../src/components/DocumentCopy.tsx', import.meta.url),
    'utf8',
  );
  const board = await readFile(
    new URL('../src/components/Board.tsx', import.meta.url),
    'utf8',
  );
  const boardModel = await readFile(
    new URL('../src/components/BoardModel.ts', import.meta.url),
    'utf8',
  );
  assert.doesNotMatch(docItemContent, /@theme-original\/DocItem\/Content/);
  assert.match(docItemContent, /useDoc/);
  assert.match(docItemContent, /<MDXContent>\{children\}<\/MDXContent>/);
  assert.match(docItemContent, /<DocumentCopyButton rootRef=\{rootRef\}/);
  assert.match(documentCopy, /serializeDocumentToMarkdown/);
  assert.match(documentCopy, /data-de-board-semantic/);
  assert.match(documentCopy, /copyLabel = '复制全文'/);
  assert.match(documentCopy, /\.hash-link, a\.anchor/);
  assert.doesNotMatch(documentCopy, /\.hash-link, \.anchor/);
  assert.match(board, /data-de-board-semantic/);
  assert.match(board, /serializeBoardDocument/);
  assert.match(boardModel, /export function serializeBoardDocument/);
  assert.match(index, /DocumentCopyButton/);
  assert.match(index, /serializeBoardDocument/);
  assert.match(agent, /serializeBoardDocument/);
  assert.match(styles, /\.de-document-copy/);
});

test('exports an explicit native LaTeX formula block without guessing prose semantics', async () => {
  const formula = await readFile(new URL('../src/components/Formula.tsx', import.meta.url), 'utf8');
  assert.match(index, /Formula/);
  assert.match(formula, /katex\.renderToString/);
  assert.match(docusaurusAdapter, /Formula/);
  assert.doesNotMatch(docusaurusAdapter, /relationToLatex/);
  assert.doesNotMatch(docusaurusAdapter, /blockquote:/);
  assert.match(tokens, /--de-formula-ink:\s*#111111/);
  assert.doesNotMatch(tokens, /--de-formula-background/);
  assert.match(styles, /\.de-formula/);
  assert.match(styles, /\.de-formula\s*\{[^}]*background:\s*transparent;[^}]*text-align:\s*left;/s);
  assert.match(styles, /\.de-formula \.katex-display\s*\{[^}]*text-align:\s*left;/s);
  assert.doesNotMatch(styles, /\.de-formula\s*\{[^}]*border-radius:/s);
});

test('shows the explicit KaTeX formula in the visual showcase', () => {
  assert.match(showcase, /id="formula"/);
  assert.match(showcase, /<Formula/);
  assert.match(showcase, /String\.raw`\\text\{用户体验\}/);
  assert.match(showcase, /aria-label="用户体验等于跨渠道连续性/);
});

test('keeps the Urban and Uber Board demo in the visual showcase', () => {
  assert.match(showcase, /urbanUberMermaidSource/);
  assert.match(showcase, /GPS 普及/);
  assert.match(showcase, /Uber 必然出现/);
  assert.match(showcase, /Urban \/ Uber 因果链路/);
});

test('exercises automatic tree routing through the same public import path as consumers', () => {
  assert.match(showcase, /importSource=\{\{format: 'mermaid', source: businessModelMermaidSource\}\}/);
  assert.doesNotMatch(showcase, /canvas:\s*undefined/);
  assert.doesNotMatch(showcase, /labelPosition, points, sourceSide, targetSide/);
});

test('wraps markdown tables with the shared table component', () => {
  assert.match(docusaurusAdapter, /table:\s*Table/);
});

test('exports a no-wrap resource link with the shared Link2 icon', async () => {
  const resourceLink = await readFile(new URL('../src/components/ResourceLink.tsx', import.meta.url), 'utf8');
  assert.match(index, /ResourceLink/);
  assert.match(docusaurusAdapter, /ResourceLink/);
  assert.match(resourceLink, /Link2/);
  assert.match(styles, /\.de-resource-link/);
  assert.match(styles, /white-space:\s*nowrap/);
  assert.match(styles, /--de-resource-link-icon/);
});

test('publishes a native Docusaurus Mermaid Board theme', async () => {
  const docusaurusTheme = await readFile(
    new URL('../src/adapters/docusaurus-theme.ts', import.meta.url),
    'utf8',
  );
  const mermaidTheme = await readFile(
    new URL('../src/docusaurus-theme/Mermaid/index.tsx', import.meta.url),
    'utf8',
  );
  const mdxTheme = await readFile(
    new URL('../src/docusaurus-theme/MDXComponents/index.tsx', import.meta.url),
    'utf8',
  );
  assert.match(docusaurusTheme, /getThemePath/);
  assert.match(mermaidTheme, /<Board/);
  assert.match(mermaidTheme, /importSource=\{\{format: 'mermaid', source: value\}\}/);
  assert.match(mdxTheme, /docusaurusMdxComponents/);
  assert.doesNotMatch(mermaidTheme, /mermaid\.render/);
  assert.doesNotMatch(docusaurusAdapter, /mermaidThemeConfig/);
});

test('uses BoardDocument as the only editable diagram model', async () => {
  const mermaidComponentFiles = (await readdir(
    new URL('../src/components/', import.meta.url),
  )).filter((file) => file.startsWith('Mermaid')).sort();
  const board = await readFile(
    new URL('../src/components/Board.tsx', import.meta.url),
    'utf8',
  );
  const boardCanvas = await readFile(
    new URL('../src/components/BoardCanvas.tsx', import.meta.url),
    'utf8',
  );
  const boardModel = await readFile(
    new URL('../src/components/BoardModel.ts', import.meta.url),
    'utf8',
  );
  const mermaidImporter = await readFile(
    new URL('../src/components/MermaidImporter.ts', import.meta.url),
    'utf8',
  );
  assert.deepEqual(mermaidComponentFiles, ['MermaidImporter.ts']);
  assert.match(boardModel, /export type BoardDocument/);
  assert.match(boardModel, /version: 1/);
  assert.match(boardModel, /nodes: BoardNode\[\]/);
  assert.match(boardModel, /edges: BoardEdge\[\]/);
  assert.match(boardModel, /export type BoardGroup/);
  assert.match(boardModel, /groups\?: BoardGroup\[\]/);
  assert.match(board, /document\?: BoardDocument/);
  assert.match(board, /defaultDocument\?: BoardDocument/);
  assert.match(board, /importSource\?: BoardImportSource/);
  assert.match(board, /onDocumentChange\?: \(change: BoardDocumentChange\)/);
  assert.doesNotMatch(board, /mermaidSource|onDiagramChange|onDiagramStructureChange/);
  assert.match(board, /importMermaid\(importSource\.source/);
  assert.match(board, /<BoardCanvas/);
  assert.match(boardCanvas, /document: BoardDocument/);
  assert.doesNotMatch(boardCanvas, /importMermaid|parseMermaid|source: string/);
  assert.match(mermaidImporter, /Promise<BoardDocument>/);
  for (const parser of ['parseFlowchart', 'parseSequence', 'parseState', 'parseEntities', 'parseGantt', 'parseGitGraph', 'parseTimeline', 'parseMindmap', 'parsePie']) {
    assert.match(mermaidImporter, new RegExp(`function ${parser}`));
  }
  assert.doesNotMatch(mermaidImporter, /renderSequence|renderState|renderGantt|<svg/u);
  assert.doesNotMatch(mermaidImporter, /import\('mermaid'\)|getDiagramFromText/);
  assert.match(board, /createPortal/);
  assert.match(board, /aria-modal="true"/);
  assert.match(board, /type MarqueeSession/);
  assert.match(boardCanvas, /onPointerMove/);
  assert.match(boardCanvas, /onDoubleClick/);
  assert.match(boardCanvas, /routeGraphEdges/);
  assert.match(boardCanvas, /routeSequenceGraphEdges/);
  assert.match(boardCanvas, /className="de-board__lifelines"/);
  assert.match(boardCanvas, /className="de-board__groups"/);
  assert.match(boardCanvas, /placeDiagramEdgeLabels/);
  assert.match(boardCanvas, /getEmbeddedDiagramBounds/);
  assert.match(boardCanvas, /preserveAspectRatio="xMidYMid meet"/);
  assert.ok(
    boardCanvas.indexOf('className="de-board__edges"') <
      boardCanvas.indexOf('className="de-board__arrows"'),
    'all edge shafts must render before all arrowheads',
  );
  assert.ok(
    boardCanvas.indexOf('className="de-board__arrows"') <
      boardCanvas.indexOf('className="de-board__edge-labels"'),
    'all arrowheads must render before all opaque edge labels',
  );
  assert.match(boardCanvas, /findObstacleAvoidingRoute/);
  assert.match(boardCanvas, /snapNodePosition/);
  assert.match(boardCanvas, /beginConnection/);
  assert.match(boardCanvas, /moveRouteSegment/);
  assert.doesNotMatch(boardCanvas, /markerEnd/);
  assert.match(styles, /\.de-diagram-inline-toolbar/);
  assert.match(styles, /\.de-board__group rect/);
  assert.match(styles, /\.de-board__group rect\s*\{[^}]*fill:\s*#fff[^}]*stroke:\s*none/su);
  assert.match(styles, /\.de-board__lifelines line/);
  assert.match(styles, /\.de-diagram-inline-stage/);
  assert.match(styles, /\.de-board__edge-label\[data-floating='true'\] rect/);
  assert.doesNotMatch(styles, /\.de-native-mermaid|\.de-board-flowchart/);
  assert.match(styles, /\.de-diagram-media-item/);
  assert.match(styles, /\.de-diagram-media-scale-handle/);
  assert.doesNotMatch(styles, /\.de-diagram-inline-canvas[^}]*\.de-board[^}]*min-height/s);
  assert.match(styles, /\.de-diagram-viewer-overlay/);
  assert.match(styles, /\.de-diagram-board-brand/);
  assert.match(styles, /\.de-diagram-board-zoom/);
  assert.match(styles, /\.de-diagram-viewer-stage/);
  assert.match(styles, /\.de-diagram-node-editor/);
  assert.match(styles, /\.de-diagram-shape-picker/);
  assert.match(styles, /\.de-diagram-selection-marquee/);
  assert.match(styles, /\.de-board__port-dot/);
  assert.match(styles, /\.de-board__connection-preview/);
  assert.match(styles, /\.de-board__guides/);
  assert.match(styles, /\.de-board__edge-path/);
  assert.doesNotMatch(
    styles,
    /\.de-board__edge-path\s*\{[^}]*vector-effect:\s*non-scaling-stroke/su,
  );
  assert.match(
    styles,
    /\.de-board__edge-hit\s*\{[^}]*vector-effect:\s*non-scaling-stroke/su,
  );
  assert.match(styles, /\.de-board__edge-handle/);
  assert.match(styles, /\.de-board__node-badge/);
  assert.match(styles, /\.de-board__edge\[data-feedback='true'\]/);
  assert.match(styles, /\.de-board__edge-label\[data-bare='true'\]/);
  assert.match(styles, /overflow:\s*visible !important/);
  assert.match(styles, /touch-action:\s*none/);
  assert.match(index, /BoardDocument/);
  assert.match(index, /BoardDocumentChange/);
  assert.match(index, /BoardImportSource/);
  assert.match(index, /importMermaid/);
  assert.match(index, /validateBoardLayout/);
  assert.match(agent, /applyBoardLayout/);
  assert.match(agent, /assertBoardLayout/);
  assert.match(agent, /validateBoardLayout/);
  assert.doesNotMatch(agent, /Board\.js/);
  assert.doesNotMatch(index, /DiagramFrame|DiagramBoardLayout/);
});

test('exports an interactive host-controlled timeline', async () => {
  const timeline = await readFile(
    new URL('../src/components/Timeline.tsx', import.meta.url),
    'utf8',
  );
  assert.match(index, /Timeline/);
  assert.match(model, /type TimelineItem/);
  assert.match(model, /type: 'timeline'/);
  assert.match(docusaurusAdapter, /Timeline/);
  assert.match(timeline, /LazyMotion/);
  assert.match(timeline, /domMax/);
  assert.match(timeline, /onPan=/);
  assert.match(timeline, /resolveTimelineInteraction/);
  assert.match(timeline, /createTimelineNotesLayout/);
  assert.match(timeline, /stackHeights/);
  assert.match(timeline, /onItemsChange/);
  assert.match(timeline, /onItemCreate/);
  assert.match(timeline, /onItemDelete/);
  assert.match(timeline, /onDoubleClick=\{createItem\}/);
  assert.match(timeline, /event\.key === 'Delete'/);
  assert.match(timeline, /aria-pressed=\{activeScale === scaleOption\}/);
  assert.match(timeline, /时间尺度/);
  assert.match(timeline, /aria-keyshortcuts/);
  assert.match(styles, /\.de-timeline__bar/);
  assert.match(styles, /\.de-timeline__snap-guide/);
  assert.match(styles, /--de-timeline-column-gutter:\s*10px/);
  assert.match(styles, /padding:\s*0 0 0 var\(--de-timeline-column-gutter\)/);
  assert.doesNotMatch(styles, /\.de-timeline__bar-delete/);
  assert.match(styles, /--de-timeline-grid/);
  assert.match(styles, /touch-action:\s*none/);
});

test('routes the Docusaurus Mermaid theme into the single Board renderer', async () => {
  const docusaurusMermaid = await readFile(
    new URL('../src/docusaurus-theme/Mermaid/index.tsx', import.meta.url),
    'utf8',
  );
  assert.match(docusaurusMermaid, /<Board/);
  assert.match(docusaurusMermaid, /aria-label="可编辑画板"/);
  assert.match(docusaurusMermaid, /format: 'mermaid'/);
  assert.match(docusaurusMermaid, /source: value/);
  assert.doesNotMatch(docusaurusMermaid, /mermaidSource/);
  assert.doesNotMatch(docusaurusMermaid, /Mermaid 图表/);
  assert.doesNotMatch(docusaurusMermaid, /mermaid\.render/);
  assert.doesNotMatch(styles, /docusaurus-mermaid-container/);
});

test('exports an editable status property with host-owned persistence', async () => {
  const statusEditor = await readFile(new URL('../src/components/StatusEditor.tsx', import.meta.url), 'utf8');
  const statusFieldEditor = await readFile(new URL('../src/components/StatusFieldEditor.tsx', import.meta.url), 'utf8');
  assert.match(index, /StatusEditor/);
  assert.match(index, /StatusFieldEditor/);
  assert.match(statusEditor, /allowCreate/);
  assert.match(statusEditor, /toggleWhenBinary/);
  assert.match(statusEditor, /onCreate/);
  assert.match(statusEditor, /onChange/);
  assert.match(statusEditor, /LazyMotion/);
  assert.match(statusEditor, /AnimatePresence/);
  assert.match(statusFieldEditor, /onOptionsChange/);
  assert.match(statusFieldEditor, /usedValues/);
  assert.match(statusFieldEditor, /LazyMotion/);
  assert.match(statusFieldEditor, /viewBox="0 0 12 12"/);
  assert.doesNotMatch(statusFieldEditor, /⌄/);
  assert.doesNotMatch(styles, /\.de-status-popover\s*\{[^}]*\bborder\s*:/s);
});
