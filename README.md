# dsh-dev-skills

给 DeepSeek Harness 用的一套开发技能：把「需求设计」和「计划实施」两段流程里的关键动作，做成可以用 `/名字` 调用的技能。

共 14 个技能，覆盖从复述需求、追问、打磨提示词、写规格、拆任务，到验证、测试驱动、交接、纠错、复盘、清理文档、改进架构。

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

不是每次都要走完一条线。小改动用 `/in-your-own-words` 对齐后直接做；标准功能走完需求设计；实施阶段按需挑。

## 技能一览

### 需求设计

| 技能 | 触发 | 作用 |
| --- | --- | --- |
| `in-your-own-words` | 用户 `/in-your-own-words` | 用自己的话复述目标和问题，等确认后再动手 |
| `grill-me` | 用户 `/grill-me` | 按轮次问完整个前沿，事实自己查，决策留给用户 |
| `reframe` | 用户 `/reframe` | 教专业术语，借邻近领域词汇，重写需求描述 |
| `sharpen` | 用户 `/sharpen` | 把提示词打磨得更深、方法明确、结果可验证；带妄想式目标 |
| `to-spec` | 用户 `/to-spec` | 把已确认的共识写成规格，不重新访谈；先确认测试接缝 |
| `to-tickets` | 用户 `/to-tickets` | 拆成可独立交付的垂直切片，声明阻塞边 |

### 计划实施

| 技能 | 触发 | 作用 |
| --- | --- | --- |
| `create-verification-skill` | 用户 `/create-verification-skill` | 为项目生成可重复执行的真实功能验证技能 |
| `tdd` | 模型 / 用户 `/tdd` | 先确认接缝，先写会红的测试，再写最小实现 |
| `handoff` | 用户 `/handoff` | 整理成交接材料，让新会话或另一个 agent 接手 |
| `bro` | 用户 `/bro` | 把上一条回复用大白话重说，不带术语 |
| `correct` | 用户 `/correct` | 把反复犯的错误变成架构、类型、lint、测试级约束 |
| `retro` | 用户 `/retro` | 复盘会话，改进环境和方法，而不是改代码 |
| `no-prose` | 用户 `/no-prose` | 审查给 AI 的文档，把能强制的规则变成程序约束 |
| `improve-codebase-architecture` | 用户 `/improve-codebase-architecture` | 找加深机会，输出可视化报告，再讨论重构方向 |

**触发方式说明**：13 个技能是「仅用户触发」，只有你输入 `/名字` 才会运行，模型不会自动调用，也不占模型上下文。`tdd` 是模型可触发的，因为你要求测试先行时它应该自己生效；你也可以手动 `/tdd`。

## 安装

仓库本身就是 DSH 项目：把 `E:\nodeproject\dsh-dev-skills` 作为工作区打开时，`.dsh/skills` 下的技能直接可用。

想在**所有项目**里用，装到用户级：

```bash
node scripts/install-skills.mjs
```

卸载：

```bash
node scripts/install-skills.mjs --uninstall
```

装到别的目录：

```bash
node scripts/install-skills.mjs --target <目录>
```

## 校验

```bash
node scripts/validate-skills.mjs
```

检查：frontmatter 能否解析、name 是否 kebab-case 且与目录一致、description 是否存在且不超过 500 字符、正文非空、调用策略是否矛盾、README 是否列全每个技能。

## 写到哪里

这些技能在**你正在开发的项目**里工作，产物落点约定如下：

| 产物 | 位置 |
| --- | --- |
| 规格 | `docs/specs/<feature-slug>.md` |
| 任务 | `docs/tickets/<feature-slug>/NN-<slug>.md` |
| 领域词汇 | `GLOSSARY.md`（存在才读） |
| 架构决策 | `docs/adr/`（存在才读） |
| 交接文档 | 系统临时目录（`$TMPDIR` / `/tmp` / `%TEMP%`） |
| 架构评审报告 | 系统临时目录，不落进仓库 |
| 项目验证技能 | 目标项目的 `.dsh/skills/verify-<app>/` |

没有 issue tracker 依赖：本地文件就是任务看板。

## 目录结构

```text
dsh-dev-skills/
├── .dsh/skills/<14 个技能>/SKILL.md
├── scripts/
│   ├── validate-skills.mjs   校验
│   └── install-skills.mjs    安装 / 卸载
├── docs/                     预留
└── README.md
```

## 加技能

1. 建 `.dsh/skills/<name>/SKILL.md`，目录名必须是 kebab-case。
2. frontmatter 写 `name`（与目录同名）和 `description`。
3. 只让人触发就加 `disable-model-invocation: true`。
4. 在本 README 的技能表里加一行。
5. 跑 `node scripts/validate-skills.mjs`。

## 来源与许可

这些技能改写自两个上游仓库，保留了原始结构与核心机制，改为中文并适配 DSH 的技能机制和本地文件工作流。

| 技能 | 上游 |
| --- | --- |
| `grill-me`、`to-spec`、`to-tickets`、`tdd`、`handoff`、`retro`、`improve-codebase-architecture` | [mattpocock/skills](https://github.com/mattpocock/skills)，MIT |
| `in-your-own-words`、`reframe`、`sharpen`、`create-verification-skill`、`bro`、`correct`、`no-prose` | [cursor/plugins](https://github.com/cursor/plugins) 的 pstack/skills |

**注意**：`cursor/plugins` 仓库根目录没有 LICENSE 文件，许可状态不明确。如果这套仓库要公开发布，请先确认上游许可，或把来自 cursor/plugins 的 7 个技能换成自己独立撰写的版本。
