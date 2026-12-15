---
name: domain-modeling
description: "打磨领域模型、术语与 ADR"
user-invocable: false
---

# 领域建模

在设计的同时主动构建并打磨项目的领域模型。这是一门*主动的*纪律：质疑术语、构想边界情况场景，并在词汇表和决策成形的当下就把它们写下来。（仅仅为了词汇而*阅读* `GLOSSARY.md` 不属于这个技能：那只是任何技能都能做到的一行习惯。这个技能用于你在改变模型的时候，而不只是消费它的时候。）

## 文件结构

大多数仓库只有一个[限界上下文](https://martinfowler.com/bliki/BoundedContext.html)，取 DDD 的含义：

```
/
├── GLOSSARY.md
├── docs/
│   └── adr/
│       ├── 0001-event-sourced-orders.md
│       └── 0002-postgres-for-write-model.md
└── src/
```

如果根目录下存在 `GLOSSARY-MAP.md`，说明这个仓库有多个上下文。这张地图指向每个上下文所在的位置：

```
/
├── GLOSSARY-MAP.md
├── docs/
│   └── adr/                          ← system-wide decisions
├── src/
│   ├── ordering/
│   │   ├── GLOSSARY.md
│   │   └── docs/adr/                 ← context-specific decisions
│   └── billing/
│       ├── GLOSSARY.md
│       └── docs/adr/
```

按需创建文件：只在你有东西要写的时候才创建。如果没有 `GLOSSARY.md`，就在第一个术语定下来时创建一个。如果没有 `docs/adr/`，就在需要第一个 ADR 时创建它。

## 会话期间

### 对照词汇表提出质疑

当用户使用的术语与 `GLOSSARY.md` 里已有的用语相冲突时，立刻用 `ask_user_question` 指出来：“你的词汇表把 ‘cancellation’ 定义为 X，但你似乎指的是 Y。到底是哪一个？”

### 打磨模糊用语

当用户使用含糊或一词多义的术语时，用 `ask_user_question` 提出一个精确的规范术语：“你说的是 ‘account’：你指的是 Customer 还是 User？那是两个不同的东西。”

### 讨论具体场景

在讨论领域关系时，用具体的场景对它们做压力测试。构想一些探查边界情况的场景，用 `ask_user_question` 迫使用户把概念之间的边界说精确。

### 与代码交叉核对

当用户陈述某样东西如何工作时，核对代码是否相符。如果发现矛盾，就用 `ask_user_question` 摆出来：“你的代码取消的是整个 Order，但你刚才说可以部分取消。哪个是对的？”

### 就地更新 GLOSSARY.md

当一个术语定下来时，就地更新 `GLOSSARY.md`。不要攒起来一起写：它们出现一个就记下一个。使用 [GLOSSARY-FORMAT.md](./GLOSSARY-FORMAT.md) 里的格式。

`GLOSSARY.md` 应当完全不含实现细节。不要把 `GLOSSARY.md` 当作规格、临时草稿本或实现决策的存放处。它就是一份词汇表，仅此而已。

### 克制地提出 ADR

只有三条都成立时，才提出创建 ADR：

1. **难以回退**：以后改变主意的代价是有分量的
2. **脱离上下文会让人意外**：未来的读者会想“他们当初为什么这么做？”
3. **真实权衡的结果**：确实存在真正的备选方案，而你出于特定的理由选了其中一个

三条中缺任何一条，就跳过这个 ADR。使用 [ADR-FORMAT.md](./ADR-FORMAT.md) 里的格式。
