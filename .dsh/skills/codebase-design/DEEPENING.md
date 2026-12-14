# 深化

在给定依赖的情况下，如何安全地深化一簇 shallow module。假定已掌握 [SKILL.md](SKILL.md) 里的词汇：**module**、**interface**、**seam**、**adapter**。

## 依赖分类

评估一个深化候选项时，先给它的依赖分类。类别决定了深化后的 module 如何跨过它的 seam 被测试。

### 1. 进程内

纯计算、内存状态、没有 I/O。总是可以深化：把这些 module 合并起来，直接通过新的 interface 测试。不需要 adapter。

### 2. 本地可替代

有本地测试替身的依赖（用 PGLite 替代 Postgres、内存文件系统）。只要替身存在就可以深化。深化后的 module 在测试套件里带着替身一起测试。seam 是内部的；在 module 的外部 interface 处没有 port。

### 3. 远程但自有（Ports & Adapters）

你自己跨网络 boundary 的 service（微服务、内部 API）。在 seam 处定义一个 **port**（interface）。deep module 持有逻辑；传输作为 **adapter** 注入。测试用一个内存 adapter。生产用一个 HTTP/gRPC/queue adapter。

建议的形状：*"在 seam 处定义一个 port，为生产实现一个 HTTP adapter，为测试实现一个内存 adapter，这样即使它部署在网络两侧，逻辑也仍然待在一个 deep module 里。"*

### 4. 真正的外部依赖（Mock）

你控制不了的第三方 service（Stripe、Twilio 等）。深化后的 module 把这个外部依赖作为注入的 port 接收；测试提供一个 mock adapter。

## seam 纪律

- **一个 adapter 意味着假想的 seam。两个 adapter 意味着真实的 seam。** 除非至少有两个 adapter 站得住脚（通常是生产 + 测试），否则不要引入 port。只有一个 adapter 的 seam 只是间接而已。
- **内部 seam 与外部 seam。** 一个 deep module 可以有内部 seam（对它的 implementation 私有，被它自己的测试使用），也可以有位于它的 interface 处的外部 seam。不要仅仅因为测试用到了内部 seam，就通过 interface 把它们暴露出去。

## 测试策略：替换，不要 layer

- 一旦深化后的 module 的 interface 处有了测试，shallow module 上的旧 unit 测试就成了废品；删掉它们。
- 在深化后的 module 的 interface 处写新测试。**interface 就是测试面**。
- 测试通过 interface 断言可观察的结果，而不是内部状态。
- 测试应该在内部重构后依然成立，因为它们描述的是行为，不是 implementation。如果 implementation 一变测试就得跟着变，那它就是在越过 interface 做测试。
