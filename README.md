# dsh-dev-skills

给 DeepSeek Harness 用的一套开发技能，覆盖「需求设计」和「计划实施」两段流程。

**20 个技能译自两个上游仓库，正文和 `description` 已全部中文化。**

翻译遵守三条约束：不改变原文表述内容、不增加原文没有的内容、Markdown 结构与代码块逐字保留。术语统一按 [docs/术语表.md](docs/术语表.md)。

共 **20 个**技能：14 个按规划移植，另加 6 个用来补齐上游的依赖链——`grilling`、`codebase-design`、`domain-modeling`、`writing-for-agents`、`setup-matt-pocock-skills`、`principle-encode-lessons-in-structure`。没有它们，多个技能会在中途调用不存在的技能而空转。

## 两条主线

```text
需求设计
  /in-your-own-words  复述需求，确认理解
        ↓
  /grill-me           持续追问，把想法问清楚
        ↓
  /reframe            学会专业词汇，用更准的语言重述
        ↓
  /sharpen            把提示词打磨得更深、可验证
        ↓
  /to-spec            写正式规格
        ↓
  /to-tickets         拆成有依赖关系的任务

计划实施
  /create-verification-skill  建立真实功能验证流程
  /tdd                       用失败测试推动实现
  /handoff                   交接给新会话 / 另一个 agent
  /bro                       把上一条回复用大白话重说
  /correct                   把反复犯的错变成强制约束
  /retro                     复盘会话，改善环境和方法
  /no-prose                  把文档规则变成程序约束
  /improve-codebase-architecture  找架构改进点并讨论方向
```

## 技能一览

### 需求设计

| 技能 | 触发 | 作用 |
| --- | --- | --- |
| `in-your-own-words` | 用户 `/in-your-own-words` | 用自己的话复述目标和问题 |
| `grill-me` | 用户 `/grill-me` | 持续追问，把模糊的想法问清楚 |
| `grilling` | 模型 / 用户 `/grilling` | 访谈原语：设计树、前沿、轮次、事实与决策分工 |
| `reframe` | 用户 `/reframe` | 教专业术语，用更准的语言重写需求描述 |
| `sharpen` | 用户 `/sharpen` | 把提示词打磨得更深、方法明确、结果可验证 |
| `to-spec` | 用户 `/to-spec` | 把已讨论清楚的内容整理成正式规格 |
| `to-tickets` | 用户 `/to-tickets` | 拆成工作量合适、依赖明确的任务 |
| `domain-modeling` | 模型 / 用户 `/domain-modeling` | 主动打磨领域模型：挑战术语、写词汇表、按条件写 ADR |
| `codebase-design` | 模型 / 用户 `/codebase-design` | 深模块词汇表：module / interface / depth / seam / adapter / leverage / locality |
| `setup-matt-pocock-skills` | 用户 `/setup-matt-pocock-skills` | 每仓库一次：配置 issue 跟踪器、分诊标签、领域文档布局 |

### 计划实施

| 技能 | 触发 | 作用 |
| --- | --- | --- |
| `create-verification-skill` | 用户 `/create-verification-skill` | 为项目生成可重复执行的真实功能验证技能 |
| `tdd` | 模型 / 用户 `/tdd` | 用失败测试逐步推动实现 |
| `handoff` | 用户 `/handoff` | 整理成交接材料，让新会话或另一个 agent 接手 |
| `bro` | 用户 `/bro` | 把上一条回复用大白话重说 |
| `correct` | 用户 `/correct` | 把反复犯的错误变成可强制执行的约束 |
| `retro` | 用户 `/retro` | 复盘会话，改善后续工作的环境和方法 |
| `no-prose` | 用户 `/no-prose` | 审查给 AI 的文档，把能强制的规则变成程序约束 |
| `writing-for-agents` | 模型 / 用户 `/writing-for-agents` | 写 agent 消费的文档的方法论：上下文指针、两种负载、信息层级、完成标准、剪枝 |
| `principle-encode-lessons-in-structure` | 用户 | 把教训编码进结构，而不是写进说明文字 |
| `improve-codebase-architecture` | 用户 `/improve-codebase-architecture` | 找值得改进的代码结构并讨论重构方向 |

15 个是「仅用户触发」，只有输入 `/名字` 才会运行；`grilling`、`tdd`、`codebase-design`、`domain-modeling`、`writing-for-agents` 是模型可触发的，因为它们是被其他技能调用的共享纪律。

`grill-me` 是 `grilling` 的 7 行包装：它自己不含任何访谈逻辑，只负责把 `grilling` 调起来。

## 仍然存在的断链

**一条真断链**：`no-prose` 第 3 步引用 `../poteto-mode/playbooks/eval.md` 和 `poteto-mode` 技能，而 `poteto-mode` 不在仓库里。

上游 `poteto-mode` 是一个 60 KB 的编排系统（22 个 playbook + 1 个 reference + TypeScript/shell 脚本），远超 `no-prose` 实际需要的那个 4 KB 的 eval playbook。是否整体引入需要单独决定。

**一处上游自相矛盾**：`no-prose` 第 2 步要求「先应用 `principle-encode-lessons-in-structure` 技能」，但这个技能在上游带 `disable-model-invocation: true`——只有人输入 `/名字` 才能触发，`no-prose` 调不到它。这是上游的设计冲突，不是翻译或安装问题。要么接受这一步落空，要么去掉那个 frontmatter 字段（后者会改动上游设计，需要单独决定）。

**散文提及，不是断链**：`setup-matt-pocock-skills` 的模板文件里会提到 `/triage`、`/wayfinder`、`/grill-with-docs`，但那只是说明（「这个配置被 `/triage` 读取」），不是硬调用，缺失时配置照样能正确写入。

## 安装

仓库本身就是 DSH 项目：把 `E:\nodeproject\dsh-dev-skills` 作为工作区打开时，`.dsh/skills` 下的技能直接可用。

想在所有项目里用，装到用户级：

```bash
node scripts/install-skills.mjs
node scripts/install-skills.mjs --uninstall
node scripts/install-skills.mjs --target <目录>
```

## 校验

```bash
node scripts/validate-skills.mjs
```

检查 frontmatter、命名、描述长度、调用策略、README 索引是否一致。DSH 不认识的 frontmatter 键只提示，不算失败。

翻译时用来比对结构：

```bash
node scripts/check-structure.mjs <英文根目录> <中文根目录>
```

比对标题层级、代码块、内联代码、链接、列表项、表格行、XML 标签数量是否与英文原文一致。

## 目录结构

```text
dsh-dev-skills/
├── .dsh/skills/
│   ├── in-your-own-words/SKILL.md
│   ├── grill-me/            SKILL.md + agents/openai.yaml
│   ├── grilling/            SKILL.md + agents/openai.yaml
│   ├── reframe/SKILL.md
│   ├── domain-modeling/     SKILL.md + ADR-FORMAT.md + GLOSSARY-FORMAT.md + agents/
│   ├── codebase-design/     SKILL.md + DEEPENING.md + DESIGN-IT-TWICE.md + agents/
│   ├── setup-matt-pocock-skills/  SKILL.md + domain.md + issue-tracker-{github,gitlab,local}.md + triage-labels.md + agents/
│   ├── writing-for-agents/  SKILL.md + SKILL-MECHANICS.md + agents/
│   ├── principle-encode-lessons-in-structure/SKILL.md
│   ├── sharpen/SKILL.md
│   ├── to-spec/             SKILL.md + agents/openai.yaml
│   ├── to-tickets/          SKILL.md + agents/openai.yaml
│   ├── create-verification-skill/  SKILL.md + references/feature-map-example/
│   ├── tdd/                 SKILL.md + tests.md + mocking.md + agents/openai.yaml
│   ├── handoff/             SKILL.md + agents/openai.yaml
│   ├── bro/SKILL.md
│   ├── correct/SKILL.md
│   ├── retro/               SKILL.md + agents/openai.yaml
│   ├── no-prose/SKILL.md
│   └── improve-codebase-architecture/  SKILL.md + HTML-REPORT.md + agents/openai.yaml
├── scripts/
│   ├── validate-skills.mjs
│   ├── check-structure.mjs
│   └── install-skills.mjs
├── docs/
│   ├── 术语表.md
│   ├── 翻译质量审查报告.md
│   └── 指令遵循测试报告.md
└── README.md
```

`agents/openai.yaml` 是上游给 Codex 用的界面元数据，DSH 会忽略它，保留是为了保持原样。

## 来源与许可

| 技能 | 上游 |
| --- | --- |
| `grill-me`、`grilling`、`to-spec`、`to-tickets`、`tdd`、`handoff`、`retro`、`improve-codebase-architecture`、`domain-modeling`、`codebase-design`、`writing-for-agents`、`setup-matt-pocock-skills` | [mattpocock/skills](https://github.com/mattpocock/skills)，MIT，commit `dc4eb4d` |
| `in-your-own-words`、`reframe`、`sharpen`、`create-verification-skill`、`bro`、`correct`、`no-prose`、`principle-encode-lessons-in-structure` | [cursor/plugins](https://github.com/cursor/plugins) 的 `pstack/skills`，`main` 分支 |

这批文件是上游的**中文译本**，属于衍生作品。

**许可风险**：`cursor/plugins` 仓库根目录没有 LICENSE 文件，许可状态不明确。翻译不构成规避。这个仓库如果要公开发布，请先确认上游许可。

## 翻译留下的已知取舍

- `seam`、`tracer bullet`、`tight`、`mock`、`lint`、`snapshot` 等词保留英文，因为它们在中文技术语料里没有稳定对应概念，翻译会削弱作为锚点的作用；`branch` 译为「分支」，因为它在中文有标准译名。
- 翻译时优先选用**中文技术语料里的现成概念**作为锚点。验收阶段因先验方向错误而改过的词：`判断题`→`判断性决策`（原词先验是考试是非题）、`冷读`→`零上下文地读`（原词先验是冷读术）、`句柄`→`定位符`（原词先验是 OS 句柄）、`去抖动`→`防抖`、`控制技能`→`操控技能`、`配方`→`操作步骤`、`幸存`→`留存`。
- `create-verification-skill` 的四个 H2（`Sub-features`、`How to get to it (user POV)`、`Driving it with <harness>`、`Gotchas`）保留英文，因为 SKILL.md 把它们当字面字符串引用。
- `improve-codebase-architecture` 报告里要求「严格使用」的架构词汇表保留英文，因为它的真源是英文的 `/codebase-design` 技能。
- `to-spec` 的模板占位符 `<actor>`、`<feature>`、`<benefit>` 译成了 `<角色>`、`<功能>`、`<收益>`，其余 XML 标签名保留英文。
- 规格小节标题（`问题陈述`、`解决方案`、`用户故事` 等）译成了中文；工单字段名（`**What to build:**`、`**Blocked by:**`、`**Status:**`）保留英文，因为 `setup-matt-pocock-skills` 的模板文档按字面键引用它们。因此产物是中文正文加英文机器键的混合形态。

## 加技能

1. 建 `.dsh/skills/<name>/SKILL.md`，目录名必须是 kebab-case。
2. frontmatter 写 `name`（与目录同名）和 `description`。
3. 只让人触发就加 `disable-model-invocation: true`。
4. 在本 README 的技能表里加一行。
5. 跑 `node scripts/validate-skills.mjs`。
