# dsh-dev-skills

给 DeepSeek Harness 用的一套开发技能，覆盖「需求设计」和「计划实施」两段流程。

**14 个技能全部是上游仓库的原样文件，逐字节复制，没有改写、没有翻译。**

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

## 原样复制带来的已知断链

因为没有改写原文，下面这些引用指向**本仓库不存在的技能或配置**。使用前请知悉：

| 技能 | 断链 | 后果 |
| --- | --- | --- |
| `grill-me` | 正文只有一句：调用 `grilling` | `/grill-me` 会去找一个不存在的技能，等于空转 |
| `to-spec` | 依赖 issue tracker 和 `/setup-matt-pocock-skills` | 没有配置 tracker 时会让用户去跑一个不存在的命令 |
| `to-tickets` | 同上 | 同上 |
| `tdd` | 引用 `codebase-design` | 讨论接口形状时这一步会落空 |
| `retro` | 引用 `writing-for-agents` | 第一步就找不到 |
| `improve-codebase-architecture` | 引用 `codebase-design`、`grilling`、`domain-modeling` | 词汇表和讨论环节都会落空 |
| `no-prose` | 引用 `principle-encode-lessons-in-structure` 和 `poteto-mode` 的 eval playbook | 第 2、3 步会落空 |

补齐方式二选一：把缺失的上游技能也原样放进来，或者在调用时接受这些步骤失败。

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

## 目录结构

```text
dsh-dev-skills/
├── .dsh/skills/
│   ├── in-your-own-words/SKILL.md
│   ├── grill-me/            SKILL.md + agents/openai.yaml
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
| `grill-me`、`to-spec`、`to-tickets`、`tdd`、`handoff`、`retro`、`improve-codebase-architecture` | [mattpocock/skills](https://github.com/mattpocock/skills)，MIT，commit `dc4eb4d` |
| `in-your-own-words`、`reframe`、`sharpen`、`create-verification-skill`、`bro`、`correct`、`no-prose` | [cursor/plugins](https://github.com/cursor/plugins) 的 `pstack/skills`，`main` 分支 |

**许可风险**：`cursor/plugins` 仓库根目录没有 LICENSE 文件，许可状态不明确。原样复制比改写更直接地触及这个问题。这个仓库如果要公开发布，请先确认上游许可。

## 加技能

1. 建 `.dsh/skills/<name>/SKILL.md`，目录名必须是 kebab-case。
2. frontmatter 写 `name`（与目录同名）和 `description`。
3. 只让人触发就加 `disable-model-invocation: true`。
4. 在本 README 的技能表里加一行。
5. 跑 `node scripts/validate-skills.mjs`。
