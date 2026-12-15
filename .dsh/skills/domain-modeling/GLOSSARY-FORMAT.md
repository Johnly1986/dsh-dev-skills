# GLOSSARY.md 格式

## 结构

```md
# {上下文名称}

{用一两句话描述这个上下文是什么、为什么存在。}

## Language

**Order**:
{用一两句话描述这个术语}
_Avoid_: 采购、交易

**Invoice**:
在交付后向其 **Customer** 发出的、针对某个 **Order** 的付款请求。
_Avoid_: 账单、付款请求

**Customer**:
发出 **Order** 的个人或组织。
_Avoid_: 客户、买家、账户
```

## 规则

- **要有立场。**当同一个概念存在多个词时，挑最好的那个，把其余的列在 `_Avoid_` 下面。
- **定义要精炼。**最多一两句话。定义它*是*什么，而不是它*做*什么。
- **把定义里的其他词汇表术语加粗。**当定义提到另一个术语时，把它写成 `**Order**`，让周围的句子说明两者是什么关系。
- **只收录本项目上下文特有的术语。**通用编程概念（超时、错误类型、工具类模式）不属于这里，即使项目大量使用它们。在添加一个术语之前，先问：这是这个上下文独有的概念，还是一个通用编程概念？只有前者属于这里。
- **把术语归到小标题下**，当出现自然的聚类时这么做。如果所有术语都属于同一个内聚的范围，平铺的列表就可以。

## 单上下文与多上下文仓库

**单上下文（大多数仓库）：**仓库根目录下有一个 `GLOSSARY.md`。

**多上下文：**仓库根目录下的 `GLOSSARY-MAP.md` 列出各个上下文、它们在哪里，以及它们之间如何关联：

```md
# Glossary Map

## Contexts

- [Ordering](./src/ordering/GLOSSARY.md): 接收并跟踪客户订单
- [Billing](./src/billing/GLOSSARY.md): 生成发票并处理付款
- [Fulfillment](./src/fulfillment/GLOSSARY.md): 管理仓库拣货和发货

## Relationships

- **Ordering → Fulfillment**: Ordering 发出 `OrderPlaced` 事件；Fulfillment 消费它们以开始拣货
- **Fulfillment → Billing**: Fulfillment 发出 `ShipmentDispatched` 事件；Billing 消费它们以生成发票
- **Ordering ↔ Billing**: `CustomerId` 和 `Money` 的共享类型
```

这个技能会推断适用哪种结构：

- 如果存在 `GLOSSARY-MAP.md`，读它来找出各个上下文
- 如果只有根目录的 `GLOSSARY.md`，就是单上下文
- 如果两者都不存在，就在第一个术语定下来时按需创建根目录的 `GLOSSARY.md`

存在多个上下文时，推断当前话题与哪一个相关。如果不清楚，就用 `ask_user_question` 询问。
