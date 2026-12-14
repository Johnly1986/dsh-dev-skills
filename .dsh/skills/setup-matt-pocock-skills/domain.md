# 领域文档

工程技能在探索代码库时应该如何消费本仓库的领域文档。

## 探索之前，先读这些

- 仓库根目录的 **`GLOSSARY.md`**，或者
- 仓库根目录的 **`GLOSSARY-MAP.md`**（如果存在）：它指向每个上下文一个 `GLOSSARY.md`。读与该主题相关的每一个。
- **`docs/adr/`**：读涉及你即将改动的那片区域的 ADR。在多上下文仓库里，还要查 `src/<context>/docs/adr/` 里的上下文范围内的决策。

如果这些文件中有任何一个不存在，**静默继续**。不要标记它们的缺失；不要提议预先创建它们。`/domain-modeling` 技能（经由 `/grill-with-docs` 和 `/improve-codebase-architecture` 到达）会在术语或决策真正定下来时才惰性创建它们。

## 文件结构

单上下文仓库（大多数仓库）：

```
 /
├── GLOSSARY.md
├── docs/adr/
│   ├── 0001-event-sourced-orders.md
│   └── 0002-postgres-for-write-model.md
└── src/
```

多上下文仓库（根目录存在 `GLOSSARY-MAP.md`）：

```
 /
├── GLOSSARY-MAP.md
├── docs/adr/                          ← system-wide decisions
└── src/
    ├── ordering/
    │   ├── GLOSSARY.md
    │   └── docs/adr/                  ← context-specific decisions
    └── billing/
        ├── GLOSSARY.md
        └── docs/adr/
```

## 使用词汇表的词汇

当你的输出命名一个领域概念时（在 issue 标题、重构提案、假设、测试名里），使用 `GLOSSARY.md` 里定义的术语。不要漂移到词汇表明确避开的同义词。

如果你需要的概念还不在词汇表里，那是一个信号：要么你在发明这个项目不用的语言（重新考虑），要么确实存在缺口（把它记给 `/domain-modeling`）。

## 标记 ADR 冲突

如果你的输出与现有 ADR 矛盾，明确地摆出来，而不是静默覆盖：

> *与 ADR-0007（事件溯源订单）矛盾，但值得重新讨论，因为……*
