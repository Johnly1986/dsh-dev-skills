# dsh-dev-skills

DeepSeek Harness（DSH）开发工作流技能精选，这套技能帮你把项目干完整：覆盖需求分析，规格说明、拆工单，然后按测试驱动去实现、验证、交接。会话中的技能菜单里直接能用。

## 两条主线

```text
需求设计
  需求复述（/in-your-own-words）  复述需求，确认理解
        ↓
  需求访谈（/grill-me）           持续追问，把想法问清楚
        ↓
  专业复述（/reframe）            学会专业词汇，用更准的语言重述
        ↓
  需求挖掘（/sharpen）            把提示词打磨得更深、可验证
        ↓
  规格整理（/to-spec）            写正式规格
        ↓
  工单拆分（/to-tickets）         拆成有依赖关系的任务

计划实施
  验证技能（/create-verification-skill）      建立真实功能验证流程
  测试驱动开发（/tdd）                        用失败测试推动实现
  会话交接（/handoff）                        交接给新会话 / 另一个 agent
  大白话复述（/bro）                          把上一条回复用大白话重说
  构建护栏（/correct）                        把反复犯的错变成强制约束
  会话复盘（/retro）                          复盘会话，改善环境和方法
  架构探索（/improve-codebase-architecture）  找架构改进点并讨论方向
```

## 快速开始

把这个仓库当 DSH 工作区打开，`.dsh/skills` 里的技能马上就能用。想在所有项目里都能用，就装到用户级目录（默认 `$DSH_HOME/skills`，没有的话是 `~/.dsh/skills`）：

```bash
node scripts/install-skills.mjs
```

或 DeepSeek Harness 会话中输入

```bash
安装 skills ，仓库地址：https://github.com/Johnly1986/dsh-dev-skills
```

安装技能时，脚本默认会把中文菜单显示名写入本机 DSH 客户端（`/` 菜单显示中文名，实际命令仍是英文 id）。在 DSH 会话中运行会自动使用 `DSH_INSTALL_DIR`；普通终端找不到时加 `--dsh-dir <DSH_INSTALL_DIR>`，不想改 DSH 客户端就加 `--skip-ui-labels`。DSH 升级后如果菜单又变回英文，重跑脚本或执行 `node scripts/apply-skill-labels.mjs`。

装完在 DSH 里打开 `/` 菜单，选择「需求访谈」开始；也可以直接输入 `/grill-me`。头一回用工程技能之前，先让 agent 跑一下 `setup-matt-pocock-skills`，把当前仓库的 issue 跟踪器、分诊标签、领域文档配好。

不想用了，或者想装到别的地方：

```bash
node scripts/install-skills.mjs --uninstall
node scripts/install-skills.mjs --target <目录>
```

## 为什么用这套

- **不会干到一半卡住**：技能覆盖项目开发的需求分析、计划实施、修正迭代。
- **该你拍板的时候直接弹出来**：访谈和确认走 DSH 的 `ask_user_question` 弹框，不用在正文里翻。
- **中文，而且能自己检查**：正文和 `description` 都是中文，术语怎么翻统一写在 [docs/术语表.md](docs/术语表.md)；仓库自带安装和校验脚本。

## 技能清单

`/` 菜单里显示中文名，实际命令仍是英文 id；从 `/` 菜单选择会自动填入。13 个菜单技能如下（「测试驱动开发」`/tdd` 也可由模型调用）：

| 菜单显示名 | 命令 | 作用 |
| --- | --- | --- |
| 需求复述 | `/in-your-own-words` | 用自己的话复述目标，确认没理解错 |
| 需求访谈 | `/grill-me` | 一直追问，把计划或设计问清楚 |
| 专业复述 | `/reframe` | 用专业说法重写需求描述 |
| 需求挖掘 | `/sharpen` | 把任务做深，并重写提示词 |
| 规格整理 | `/to-spec` | 把聊清楚的内容整理成正式规格 |
| 工单拆分 | `/to-tickets` | 拆成有前后依赖的工单（tracer bullet） |
| 验证技能 | `/create-verification-skill` | 给项目生成一套能反复跑的真实功能验证 |
| 测试驱动开发 | `/tdd` | 测试驱动开发：先红、再绿、再重构 |
| 会话交接 | `/handoff` | 整理交接材料，让下一个 agent 能接着干 |
| 大白话复述 | `/bro` | 用大白话把上一条回复再说一遍 |
| 构建护栏 | `/correct` | 把老犯的错变成硬性约束 |
| 会话复盘 | `/retro` | 复盘这次会话，改善以后的环境和方法 |
| 架构探索 | `/improve-codebase-architecture` | 找出代码里值得重构的地方，一起讨论方向 |

## 验证

```bash
node scripts/validate-skills.mjs
```

它会检查 frontmatter、命名、描述长度、调用策略、README 索引和中文菜单显示名映射，并确认 `/` 菜单里是 13 个。以前的测试记录在 [docs/指令遵循测试报告.md](docs/指令遵循测试报告.md)。

## 来源与许可

这个仓库是上游技能的**中文译本，加上整合**：

- [mattpocock/skills](https://github.com/mattpocock/skills)（MIT，commit `dc4eb4d`）：`grill-me`、`grilling`、`to-spec`、`to-tickets`、`tdd`、`handoff`、`retro`、`improve-codebase-architecture`、`domain-modeling`、`codebase-design`、`writing-for-agents`、`setup-matt-pocock-skills`。
- [cursor/plugins](https://github.com/cursor/plugins) 的 `pstack/skills`：`in-your-own-words`、`reframe`、`sharpen`、`create-verification-skill`、`bro`、`correct`。

## 参与

- 技能调不起来、翻译有偏差、依赖断了：欢迎[提 Issue](https://github.com/Johnly1986/dsh-dev-skills/issues)。
- 这套流程对你有用的话，欢迎[点个 Star](https://github.com/Johnly1986/dsh-dev-skills/stargazers)支持。
