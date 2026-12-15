---
name: codebase-design
description: 用于设计 deep module 的共享词汇。在用户想要设计或改进某个 module 的 interface、寻找深化机会、决定 seam 放在哪里、让代码更可测试或更便于 AI 导航时使用，或在另一个技能需要 deep module 词汇时使用。
user-invocable: false
---

# 代码库设计

设计 **deep module**：在一个小 interface 背后放大量行为，放在一个干净的 seam 上，并且能通过那个 interface 测试。在任何正在设计或重构代码的地方使用这套语言和这些原则。目标是给调用者带来 leverage，给维护者带来 locality，给所有人带来可测试性。

## 词汇表

严格使用这些术语：不要替换成 “component”、“service”、“API” 或 “boundary”。语言一致就是全部要点。

**Module**：任何有 interface 和 implementation 的东西。刻意与尺度无关：一个函数、类、包，或跨层的切片。*避免*：unit、component、service。

**Interface**：调用者要正确使用这个 module 必须知道的一切：类型 signature，也包括不变量、顺序约束、错误模式、必需的配置，以及性能特征。*避免*：API、signature（太窄，它们只指类型级别上的表面）。

**Implementation**：module 里面的东西，它的代码主体。区别于 **Adapter**：一个东西可以是小 adapter 配大 implementation（一个 Postgres 仓库），也可以是大 adapter 配小 implementation（一个内存 fake）。当话题是 seam 时用 “adapter”；否则用 “implementation”。

**Depth**：interface 处的 leverage。调用者（或测试）每掌握一单位 interface 所能行使的行为量。当大量行为藏在一个小 interface 背后时，module 是 **deep** 的；当 interface 几乎和 implementation 一样复杂时，module 是 **shallow** 的。

**Seam** *(Michael Feathers)*：一个你可以改变行为而不必在那个地方改代码的地方；module 的 interface 所在的*位置*。seam 放在哪里是它自己的设计决策，与它背后放什么不同。*避免*：boundary（与 DDD 的限界上下文语义重载）。

**Adapter**：在某个 seam 处满足某个 interface 的具体东西。描述的是*角色*（它填的是哪个槽），不是实质（它里面是什么）。

**Leverage**：调用者从 depth 中得到的东西。每掌握一单位 interface 换来更多能力。一份 implementation 在 N 个调用点和 M 个测试里回本。

**Locality**：维护者从 depth 中得到的东西。改动、bug、知识和验证集中在一个地方，而不是散布到各个调用者。修一次，处处修好。

## Deep 与 shallow

**Deep module** = 小 interface + 大量 implementation：

```
┌─────────────────────┐
│   Small Interface   │  ← Few methods, simple params
├─────────────────────┤
│                     │
│  Deep Implementation│  ← Complex logic hidden
│                     │
└─────────────────────┘
```

**Shallow module** = 大 interface + 很少 implementation（避免）：

```
┌─────────────────────────────────┐
│       Large Interface           │  ← Many methods, complex params
├─────────────────────────────────┤
│  Thin Implementation            │  ← Just passes through
└─────────────────────────────────┘
```

设计 interface 时，问：

- 我能减少方法数量吗？
- 我能简化参数吗？
- 我能在里面藏更多复杂度吗？

## 原则

- **Depth 是 interface 的属性，不是 implementation 的属性。** 一个 deep module 内部可以由小的、可 mock 的、可替换的部件组成；它们只是不属于 interface 的一部分。一个 module 可以有**内部 seam**（对它的 implementation 私有，被它自己的测试使用），也可以有位于它的 interface 处的**外部 seam**。
- **删除测试。** 想象删掉这个 module。如果复杂度随之消失，它就是一个直通。如果复杂度在 N 个调用者那里重新出现，它就是值回成本的。
- **interface 就是测试面。** 调用者和测试跨过同一个 seam。如果你想越过 interface 去测试，这个 module 的形状多半是错的。
- **一个 adapter 意味着假想的 seam。两个 adapter 意味着真实的 seam。** 除非确实有东西在这个 seam 处发生变化，否则不要引入 seam。

## 为可测试性而设计

好的 interface 让测试变得自然：

1. **接受依赖，不要创建依赖。**

   ```typescript
   // Testable
   function processOrder(order, paymentGateway) {}

   // Hard to test
   function processOrder(order) {
     const gateway = new StripeGateway();
   }
   ```

2. **返回结果，不要产生副作用。**

   ```typescript
   // Testable
   function calculateDiscount(cart): Discount {}

   // Hard to test
   function applyDiscount(cart): void {
     cart.total -= discount;
   }
   ```

3. **小的表面积。** 方法更少 = 需要的测试更少。参数更少 = 测试搭建更简单。

## 关系

- 一个 **Module** 恰好有一个 **Interface**（它呈现给调用者和测试的表面）。
- **Depth** 是 **Module** 的属性，以它的 **Interface** 为基准来衡量。
- **Seam** 是 **Module** 的 **Interface** 所在的地方。
- **Adapter** 坐落在 **Seam** 上，并满足 **Interface**。
- **Depth** 为调用者产生 **Leverage**，为维护者产生 **Locality**。

## 被否决的框架

- **把 depth 当作 implementation 行数与 interface 行数之比**（Ousterhout）：奖励把 implementation 灌水。我们改用的是 depth-as-leverage。
- **把 “Interface” 当作 TypeScript 的 `interface` 关键字或一个类的公开方法**：太窄：这里的 interface 包含调用者必须知道的每一个事实。
- **“Boundary”**：与 DDD 的限界上下文语义重载。说 **seam** 或 **interface**。

## 继续深入

- **在给定依赖的情况下深化一个簇**，见 [DEEPENING.md](DEEPENING.md)：依赖分类、seam 纪律，以及替换而非叠层的测试。
- **探索替代 interface**，见 [DESIGN-IT-TWICE.md](DESIGN-IT-TWICE.md)：派生并行子 agent，用几种截然不同的方式设计 interface，然后在 depth、locality 和 seam 位置上做比较。
