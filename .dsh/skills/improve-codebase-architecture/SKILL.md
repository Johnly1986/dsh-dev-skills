---
name: improve-codebase-architecture
description: "寻找代码深化机会并讨论重构"
disable-model-invocation: true
---

# 改进代码库架构

暴露架构摩擦，提出**深化机会**：把 shallow module 变成 deep module 的重构。目标是可测试性和 AI 可导航性。

本命令以项目的领域模型为*依据*，并建立在共享的设计词汇之上：

- 用 “codebase-design” 调用 Skill 工具，获取架构词汇（**module**、**interface**、**depth**、**seam**、**adapter**、**leverage**、**locality**）及其原则（删除测试、“interface 即测试面”、“一个 adapter = 假想的 seam，两个 = 真实的”）。在每条建议中严格使用这些术语，不要漂移到 “component”“service”“API”“boundary”。
- `GLOSSARY.md` 中的领域语言为好的 seam 命名；`docs/adr/` 中的 ADR 记录了本命令不应重新争论的决策。

## 流程

### 1. 探索

**扫描前先定范围：YAGNI。** 深化一个 module 的回报在于让对它的未来改动更容易，所以要格外重视代码库中最近改动过的部分。在看之前先决定*看哪里*：

- 如果用户指明了方向（某个 module、某个子系统、某个痛点），就照办，跳过下面的推断。
- 否则，往回翻一大段 commit 历史（`git log --oneline`），找出代码库的热点，也就是那些反复出现的文件和区域，并让这些路径优先吸引你的注意力。如果改动很分散、没有明显热点，就把网撒大一些。

先读项目的领域词汇表（`GLOSSARY.md`），以及你要触及的区域内所有的 ADR。

然后派生一个拥有全新上下文窗口的子 agent 来走查代码库。不要套用僵硬的启发式规则；有机地探索，记录下你感到摩擦的地方：

- 哪里理解一个概念需要在许多小 module 之间来回跳转？
- 哪里 module 是 **shallow** 的，interface 几乎和 implementation 一样复杂？
- 哪里为了可测试性而抽出了纯函数，真正的 bug 却藏在它们的调用方式里（没有**locality**）？
- 哪里紧耦合的 module 跨过自己的 seam 泄漏？
- 代码库的哪些部分没有测试，或者很难通过它们当前的 interface 来测试？

对任何你怀疑偏 shallow 的 module 应用**删除测试**：删掉它会让复杂度集中，还是只是把复杂度挪个地方？答“是，会集中”才是你想要的信号。

### 2. 以 HTML 报告呈现候选项

把一个自包含的 HTML 文件写到操作系统临时目录，这样仓库里不会落下任何东西。从 `$TMPDIR` 解析临时目录，回退到 `/tmp`（Windows 上是 `%TEMP%`），并写到 `<tmpdir>/architecture-review-<timestamp>.html`，这样每次运行都得到一个全新的文件。为用户打开它（Linux 上 `xdg-open <path>`，macOS 上 `open <path>`，Windows 上 `start <path>`），并把绝对路径告诉用户。

报告用 **Tailwind via CDN** 做布局和样式，用 **Mermaid via CDN** 画图，用在图/流程/时序能可靠传达结构的地方。把手写 CSS/SVG 视觉元素和 Mermaid 混用：关系呈图形结构的图表时（调用图、依赖、时序）用 Mermaid，想要更有杂志感的（体量图、剖面图、折叠动画）用手搭的 div/SVG。每个候选项都配一张**前后对比可视化**。要视觉化。

为每个候选项渲染一张卡片，包含：

- **文件**：涉及哪些文件/module
- **问题**：当前架构为什么造成摩擦
- **方案**：用通俗平实的语言描述会改变什么
- **收益**：用 locality 和 leverage 来解释，以及测试会如何改善
- **前后对比图**：并排、自绘，展示原来的 shallow 和深化之后的样子
- **推荐强度**：取 `Strong`、`Worth exploring`、`Speculative` 之一，渲染为徽章

报告以**首选推荐**小节收尾：你会先处理哪个候选项，以及为什么。

**领域词汇用 GLOSSARY.md 的，架构词汇用 `/codebase-design` 的。** 如果 `GLOSSARY.md` 定义了 “Order”，就说 “the Order intake module”，不要说 “the FooBarHandler”，也不要说 “the Order service”。

**ADR 冲突**：如果某个候选项与现有 ADR 矛盾，只有在摩擦真实到足以支持重审该 ADR 时才把它提出来。在卡片里清楚标注（例如一个警告提示框：*“与 ADR-0007 矛盾，但值得重审，因为……”*）。不要列出 ADR 禁止的每一个理论上的重构。

完整的 HTML 脚手架、图表模式和样式指南见 [HTML-REPORT.md](HTML-REPORT.md)。

此阶段不要提出 interface。文件写好后，用 `ask_user_question` 问用户：“你想探讨其中哪一个？”把报告里的各候选项标题作为选项，首选推荐放在第一位并在标签末尾加 `(Recommended)`。

### 3. grilling 循环

用户选定一个候选项后，调用 Skill 工具两次，分别用于 “grilling” 和 “domain-modeling”。和他们一起走决策树：约束、依赖、深化后 module 的形状、seam 背后是什么、哪些测试在深化后依然成立。

决策成形时，当场落实顺带的改动：

- **用 `GLOSSARY.md` 里没有的概念给深化后的 module 命名？** 把这个术语加进 `GLOSSARY.md`。文件不存在就按需创建。
- **在对话中把一个模糊术语打磨清楚了？** 当场更新 `GLOSSARY.md`。
- **用户否掉了候选项，而且理由足够关键？** 用 `ask_user_question` 提议写一份 ADR：*“要我把这个记成 ADR，免得以后的架构评审再提一遍吗？”* 只有当未来的探索者确实需要这个理由来避免重复提议同一件事时才提议；跳过那些一次性的理由（“现在不值得”）和不言自明的理由。
- **想为深化后的 module 探索替代 interface？** 用 “codebase-design” 调用 Skill 工具，使用它的 design-it-twice 并行子 agent 模式。
