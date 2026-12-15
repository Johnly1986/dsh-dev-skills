# HTML 报告格式

架构评审被渲染成操作系统临时目录里的单个自包含 HTML 文件。Tailwind 和 Mermaid 都来自 CDN。Mermaid 能可靠地处理图形状的图表；手搭的 div 和内联 SVG 处理更有杂志感的视觉元素（体量图、剖面图）。两者混用：不要什么都靠 Mermaid，那样会开始显得千篇一律。

## 脚手架

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Architecture review for {{repo name}}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script type="module">
      import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
      mermaid.initialize({ startOnLoad: true, theme: "neutral", securityLevel: "loose" });
    </script>
    <style>
      /* small custom layer for things Tailwind doesn't cover cleanly:
         dashed seam lines, hand-drawn-feeling arrow heads, etc. */
      .seam { stroke-dasharray: 4 4; }
      .leak { stroke: #dc2626; }
      .deep { background: linear-gradient(135deg, #0f172a, #1e293b); }
    </style>
  </head>
  <body class="bg-stone-50 text-slate-900 font-sans">
    <main class="max-w-5xl mx-auto px-6 py-12 space-y-12">
      <header>...</header>
      <section id="candidates" class="space-y-10">...</section>
      <section id="top-recommendation">...</section>
    </main>
  </body>
</html>
```

## 页头

仓库名、日期，加一个紧凑的图例：实线框 = module，虚线 = seam，红色箭头 = 泄漏，粗的深色框 = deep module。不要引言段落。直接进入候选项。

## 候选项卡片

图表承担主要分量。文字稀疏、平实，不加铺垫地使用词汇表术语（来自 `/codebase-design` 技能）。

每个候选项是一个 `<article>`：

- **标题**：简短，点明深化内容（例如“Collapse the Order intake pipeline”）。
- **徽章行**：推荐强度（`Strong` = 翡翠绿，`Worth exploring` = 琥珀色，`Speculative` = 石板灰），外加一个依赖类别的标签（`in-process`、`local-substitutable`、`ports & adapters`、`mock`）。
- **文件**：等宽列表，`font-mono text-sm`。
- **前后对比图**：核心。两列，并排。见下面的模式。
- **问题**：一句话。痛在哪里。
- **方案**：一句话。改变什么。
- **要点收益**：要点列表，每条 ≤6 个词。例如 “Tests hit one interface”, “Pricing logic stops leaking”, “Delete 4 shallow wrappers”。
- **ADR 提示框**（如适用）：琥珀色底框里的一行。

不要解释性段落。如果一张图需要一段话才能看懂，就重画这张图。

## 图表模式

选适合该候选项的模式。混着用。不要让每张图都长一个样。多样性本身就是重点的一部分。

### Mermaid 图（处理依赖 / 调用流程的主力）

当重点是 “X 调用 Y、Y 调用 Z，看看这团乱麻” 时，用 Mermaid 的 `flowchart` 或 `graph`。把它包在一张 Tailwind 样式的卡片里，免得显得像空降的。用 classDef 设置样式，把泄漏边染成红色，把 deep module 染成深色。时序图适合表达“之前：6 次往返；之后：1 次”。

```html
<div class="rounded-lg border border-slate-200 bg-white p-4">
  <pre class="mermaid">
    flowchart LR
      A[OrderHandler] --> B[OrderValidator]
      B --> C[OrderRepo]
      C -.leak.-> D[PricingClient]
      classDef leak stroke:#dc2626,stroke-width:2px;
      class C,D leak
  </pre>
</div>
```

### 手搭的方框和箭头（当 Mermaid 的布局跟你较劲时）

module 用带边框和标签的 `<div>`。箭头用绝对定位在相对容器之上的内联 SVG `<line>` 或 `<path>` 元素。当你想让“之后”那张图看起来像一个粗边框的 deep module、内部灰掉时，就用这个，因为 Mermaid 渲染不出那种分量。

### 剖面图（适合表现分层的 shallow）

把水平条带（`h-12 border-l-4`）叠起来，展示一次调用穿过的各个 layer。之前：6 个薄的 layer，每个什么都不做。之后：1 条粗带，标上合并后的职责。

### 体量图（适合“interface 和 implementation 一样宽”）

每个 module 两个矩形：一个表示 interface 面积，一个表示 implementation。之前：interface 矩形几乎和 implementation 矩形一样高（shallow）。之后：interface 矩形矮，implementation 矩形高（deep）。

### 调用图折叠

之前：一棵函数调用树，渲染成嵌套方框。之后：同一棵树折叠进一个方框，原本的调用变成内部调用，用淡色显示。

## 样式指南

- 偏向杂志感排版，而不是企业仪表盘。留白充足。标题可选衬线字体（`font-serif` 配 stone/slate 效果很好）。
- 用色克制：一个强调色（翡翠绿或靛蓝），外加表示泄漏的红和表示警告的琥珀。
- 图表高度保持在 ~320px 左右，这样前后对比并排时不用滚动也能舒服地放在一起。
- 图表内的 module 标签用 `text-xs uppercase tracking-wider`，这样它们读起来像示意图，而不是 UI。
- 唯一的脚本是 Tailwind CDN 和 Mermaid 的 ESM import。除此之外报告是静态的：没有应用代码，除 Mermaid 自身的渲染外没有交互。

## 首选推荐小节

一张更大的卡片。候选项名称、一句话说明理由、指向其卡片的锚点链接。就这些。

## 语气

通俗平实的语言，简洁，但架构名词和动词直接取自 `/codebase-design` 技能。简洁不是漂移的借口。

**严格使用：** module, interface, implementation, depth, deep, shallow, seam, adapter, leverage, locality。

**绝不替换：** component, service, unit（代替 module）· API, signature（代替 interface）· boundary（代替 seam）· layer, wrapper（代替 module，当你指的就是 module 时）。

**符合这种风格的措辞：**

- “Order intake module is shallow: interface nearly matches the implementation.”
- “Pricing leaks across the seam.”
- “Deepen: one interface, one place to test.”
- “Two adapters justify the seam: HTTP in prod, in-memory in tests.”

**收益要点**用词汇表术语说出收益：*“locality: bugs concentrate in one module”*、*“leverage: one interface, N call sites”*、*“interface shrinks; implementation absorbs the wrappers”*。不要写 *“easier to maintain”* 或 *“cleaner code”*，因为这些词不在词汇表里，也不配占位置。

不要含糊其辞，不要铺垫式开场，不要“值得注意的是……”。一句话能变成要点，就把它变成要点。一个要点能删，就删掉。一个术语不在 `/codebase-design` 词汇表里，就先从词汇表里找一个，而不是自造新词。
