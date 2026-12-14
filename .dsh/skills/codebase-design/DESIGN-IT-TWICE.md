# 设计两遍

当用户想为选定的深化候选项探索替代 interface 时，使用这个并行子 agent 模式。基于 “Design It Twice”（Ousterhout）：你的第一个想法不太可能是最好的。

使用 [SKILL.md](SKILL.md) 里的词汇：**module**、**interface**、**seam**、**adapter**、**leverage**。

## 流程

### 1. 界定问题空间

在派生子 agent 之前，为选定的候选项写一段面向用户的问题空间说明：

- 任何新 interface 都需要满足的约束
- 它会依赖哪些依赖，以及它们属于哪个类别（见 [DEEPENING.md](DEEPENING.md)）
- 一段粗略的示意性代码草图，用来给约束打底，不是方案，只是让约束具体化的一种方式

把这段说明给用户看，然后立刻进入第 2 步。子 agent 并行工作时，用户可以读和想。

### 2. 派生子 agent

并行派生 3 个以上的子 agent，每个都有全新的上下文窗口。每个都必须为深化后的 module 产出一个**截然不同**的 interface。

给每个子 agent 一份单独的技术简报作为提示（文件路径、耦合细节、来自 [DEEPENING.md](DEEPENING.md) 的依赖类别、seam 背后是什么）。这份简报独立于第 1 步里面向用户的问题空间说明。给每个 agent 一个不同的设计约束：

- Agent 1：“把 interface 压到最小：目标是最多 1–3 个入口。最大化每个入口的 leverage。”
- Agent 2：“最大化灵活性：支持许多用例和扩展。”
- Agent 3：“为最常见的调用者优化：让默认情况变得毫不费力。”
- Agent 4（如果适用）：“围绕 ports & adapters 来设计跨 seam 的依赖。”

把 [SKILL.md](SKILL.md) 的词汇和 GLOSSARY.md 的词汇都放进简报，这样每个子 agent 命名东西时都能与架构语言和项目的领域语言保持一致。

每个子 agent 输出：

1. Interface（类型、方法、参数，外加不变量、顺序、错误模式）
2. 展示调用者如何使用它的用法示例
3. implementation 在 seam 背后藏了什么
4. 依赖策略和 adapter（见 [DEEPENING.md](DEEPENING.md)）
5. 权衡：哪里 leverage 高，哪里薄弱

### 3. 呈现并比较

逐个呈现设计，让用户能消化每一个，然后用文字比较它们。按 **depth**（interface 处的 leverage）、**locality**（改动集中在哪里）和 **seam 位置**做对比。

比较之后，给出你自己的推荐：你认为哪个设计最强，以及为什么。如果不同设计里的元素能很好地组合，就提一个混合方案。要有立场：用户想要的是一个明确的判断，不是一份菜单。
