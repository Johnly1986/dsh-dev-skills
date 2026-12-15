# dsh-dev-skills

**把一句说不清的需求，做成能验收的改动。**

你在用 DeepSeek Harness（DSH）写代码，这套中文技能（18 个）帮你把活儿干完整：先把需求问清楚，再写规格、拆工单，然后按测试驱动去实现、验证、交接。其中 13 个在 `/` 菜单里直接能用，另外 5 个是模型自己会调的依赖技能。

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
  /improve-codebase-architecture  找架构改进点并讨论方向
```

## 快速开始

把这个仓库当 DSH 工作区打开，`.dsh/skills` 里的技能马上就能用。想在所有项目里都能用，就装到用户级目录（默认 `$DSH_HOME/skills`，没有的话是 `~/.dsh/skills`）：

```bash
node scripts/install-skills.mjs
```

装完在 DSH 里输入 `/grill-me`，或者下面清单里的任意一个命令。头一回用工程技能之前，先让 agent 跑一下 `setup-matt-pocock-skills`，把当前仓库的 issue 跟踪器、分诊标签、领域文档配好。

不想用了，或者想装到别的地方：

```bash
node scripts/install-skills.mjs --uninstall
node scripts/install-skills.mjs --target <目录>
```

## 为什么用这套

- **不会干到一半卡住**：技能之间会互相调用，技能链里会用到的 5 个依赖技能都补齐了。
- **该你拍板的时候直接弹出来**：访谈和确认走 DSH 的 `ask_user_question` 弹框，不用在正文里翻。
- **中文，而且能自己检查**：正文和 `description` 都是中文，术语怎么翻统一写在 [docs/术语表.md](docs/术语表.md)；仓库自带安装和校验脚本。

## 技能清单

`/` 菜单里的 13 个（`tdd` 模型也能自己调）：

| 技能 | 作用 |
| --- | --- |
| `in-your-own-words` | 用自己的话复述目标，确认没理解错 |
| `grill-me` | 一直追问，把计划或设计问清楚 |
| `reframe` | 用专业说法重写需求描述 |
| `sharpen` | 把任务做深，并重写提示词 |
| `to-spec` | 把聊清楚的内容整理成正式规格 |
| `to-tickets` | 拆成有前后依赖的工单（tracer bullet） |
| `create-verification-skill` | 给项目生成一套能反复跑的真实功能验证 |
| `tdd` | 测试驱动开发：先红、再绿、再重构 |
| `handoff` | 整理交接材料，让下一个 agent 能接着干 |
| `bro` | 用大白话把上一条回复再说一遍 |
| `correct` | 把老犯的错变成硬性约束 |
| `retro` | 复盘这次会话，改善以后的环境和方法 |
| `improve-codebase-architecture` | 找出代码里值得重构的地方，一起讨论方向 |

### 依赖技能（模型自己调，不在 `/` 菜单里）

| 技能 | 作用 |
| --- | --- |
| `grilling` | 访谈原语：设计树、前沿、轮次；事实 agent 去查，决策留给你 |
| `domain-modeling` | 打磨领域模型、词汇表和 ADR |
| `codebase-design` | deep module 那套设计词汇：module / interface / depth / seam / adapter / leverage / locality |
| `setup-matt-pocock-skills` | 配置 issue 跟踪器、分诊标签、领域文档 |
| `writing-for-agents` | 怎么给 agent 写技能和文档 |

`grill-me` 只是 `grilling` 的一层壳，自己不带访谈逻辑。这 5 个不用你手输 `/`，模型需要时会自己调。

## 验证

```bash
node scripts/validate-skills.mjs
```

它会检查 frontmatter、命名、描述长度、调用策略、README 索引，并确认 `/` 菜单里是 13 个。以前的测试记录在 [docs/指令遵循测试报告.md](docs/指令遵循测试报告.md)。

## 来源与许可

这个仓库是上游技能的**中文译本，加上整合**：

- [mattpocock/skills](https://github.com/mattpocock/skills)（MIT，commit `dc4eb4d`）：`grill-me`、`grilling`、`to-spec`、`to-tickets`、`tdd`、`handoff`、`retro`、`improve-codebase-architecture`、`domain-modeling`、`codebase-design`、`writing-for-agents`、`setup-matt-pocock-skills`。
- [cursor/plugins](https://github.com/cursor/plugins) 的 `pstack/skills`：`in-your-own-words`、`reframe`、`sharpen`、`create-verification-skill`、`bro`、`correct`。

**许可提醒**：`cursor/plugins` 现在没有仓库级 LICENSE 文件，许可状态不清楚。翻译不改变上游的许可要求；公开发布或再分发之前，请先确认上游许可。

## 参与

- 技能调不起来、翻译有偏差、依赖断了：欢迎[提 Issue](https://github.com/Johnly1986/dsh-dev-skills/issues)。
- 想加技能：在 `.dsh/skills/<name>/SKILL.md` 写好 frontmatter，在本 README 登记一行，然后跑 `node scripts/validate-skills.mjs`。
- 这套流程对你有用的话，欢迎[点个 Star](https://github.com/Johnly1986/dsh-dev-skills/stargazers)支持。
