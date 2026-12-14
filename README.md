# dsh-dev-skills

给 DeepSeek Harness 用的一套开发技能，覆盖「需求设计」和「计划实施」两段流程。

**14 个技能译自两个上游仓库，正文和 `description` 已全部中文化。**

翻译遵守三条约束：不改变原文表述内容、不增加原文没有的内容、Markdown 结构与代码块逐字保留。术语统一按 [docs/术语表.md](docs/术语表.md)。

共 **15 个**技能：14 个按规划移植，另加 `grilling`——它是 `grill-me` 依赖的原语，没有它 `/grill-me` 只是一个空壳。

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
| `improve-codebase-architecture` | 用户 `/improve-codebase-architecture` | 找值得改进的代码结构并讨论重构方向 |

13 个是「仅用户触发」，只有输入 `/名字` 才会运行；`tdd` 是模型可触发的。

`grilling` 和 `tdd` 是模型可触发的，因为它们是被其他技能调用的原语。`grill-me` 是 `grilling` 的 7 行包装：它自己不含任何访谈逻辑，只负责把 `grilling` 调起来。

## 仍然存在的断链

`grilling` 补上之后，`grill-me` 可以正常工作。下面这些引用仍指向**本仓库不存在的技能或配置**：

| 技能 | 断链 | 后果 |
| --- | --- | --- |
| `to-spec` | 依赖 issue tracker 和 `/setup-matt-pocock-skills` | 没有配置 tracker 时会让用户去跑一个不存在的命令 |
| `to-tickets` | 同上 | 同上 |
| `tdd` | 引用 `codebase-design` | 只在讨论接口形状时落空，红-绿主线不受影响 |
| `retro` | 引用 `writing-for-agents` | 第一步就找不到 |
| `improve-codebase-architecture` | 引用 `codebase-design`、`domain-modeling` | 词汇表和领域建模环节会落空；`grilling` 已可用 |
| `no-prose` | 引用 `principle-encode-lessons-in-structure` 和 `poteto-mode` | 第 2、3 步会落空 |

实测时，`to-spec` 和 `to-tickets` 的子代理都按技能要求把断链报告给了用户，没有自行发明替代流程。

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
│   └── install-skills.mjs
└── README.md
```

`agents/openai.yaml` 是上游给 Codex 用的界面元数据，DSH 会忽略它，保留是为了保持原样。

## 来源与许可

| 技能 | 上游 |
| --- | --- |
| `grill-me`、`grilling`、`to-spec`、`to-tickets`、`tdd`、`handoff`、`retro`、`improve-codebase-architecture` | [mattpocock/skills](https://github.com/mattpocock/skills)，MIT，commit `dc4eb4d` |
| `in-your-own-words`、`reframe`、`sharpen`、`create-verification-skill`、`bro`、`correct`、`no-prose` | [cursor/plugins](https://github.com/cursor/plugins) 的 `pstack/skills`，`main` 分支 |

这批文件是上游的**中文译本**，属于衍生作品。

**许可风险**：`cursor/plugins` 仓库根目录没有 LICENSE 文件，许可状态不明确。翻译不构成规避。这个仓库如果要公开发布，请先确认上游许可。

## 翻译留下的已知取舍

- `seam`、`tracer bullet`、`tight`、`mock`、`lint`、`branch`、`snapshot` 等词保留英文，因为它们在中文技术语料里没有稳定对应概念，翻译会削弱作为锚点的作用。
- 翻译时优先选用**中文技术语料里的现成概念**作为锚点。验收阶段因先验方向错误而改过的词：`判断题`→`判断性决策`（原词先验是考试是非题）、`冷读`→`零上下文地读`（原词先验是冷读术）、`句柄`→`定位符`（原词先验是 OS 句柄）、`去抖动`→`防抖`、`控制技能`→`操控技能`、`配方`→`操作步骤`、`幸存`→`留存`。
- `create-verification-skill` 的四个 H2（`Sub-features`、`How to get to it (user POV)`、`Driving it with <harness>`、`Gotchas`）保留英文，因为 SKILL.md 把它们当字面字符串引用。
- `improve-codebase-architecture` 报告里要求「严格使用」的架构词汇表保留英文，因为它的真源是英文的 `/codebase-design` 技能。
- `to-spec` 的模板占位符 `<actor>`、`<feature>`、`<benefit>` 译成了 `<角色>`、`<功能>`、`<收益>`，其余 XML 标签名保留英文。
- 工单和规格的字段名（`要做什么`、`被阻塞于`、`状态`、`问题陈述` 等）译成了中文，因此**产出的工件是中文的**，与英文版工具链不兼容。

## 加技能

1. 建 `.dsh/skills/<name>/SKILL.md`，目录名必须是 kebab-case。
2. frontmatter 写 `name`（与目录同名）和 `description`。
3. 只让人触发就加 `disable-model-invocation: true`。
4. 在本 README 的技能表里加一行。
5. 跑 `node scripts/validate-skills.mjs`。
