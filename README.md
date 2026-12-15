# dsh-dev-skills

**把一句模糊需求，推进成可验收的改动。**

给正在用 DeepSeek Harness（DSH）做真实开发的人：一套中文开发技能（18 个），覆盖需求澄清、写规格、拆工单、测试驱动实现、验证和交接。13 个技能可直接在 `/` 菜单调用，另外 5 个依赖技能由模型按需调用。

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

把本仓库作为 DSH 工作区打开时，`.dsh/skills` 下的技能立即可用。想在所有项目里使用，安装到用户级（默认 `$DSH_HOME/skills`，否则 `~/.dsh/skills`）：

```bash
node scripts/install-skills.mjs
```

之后在 DSH 里输入 `/grill-me` 或下方技能清单中的任一命令。首次使用工程技能前，让 agent 执行 `setup-matt-pocock-skills`，配置当前仓库的 issue 跟踪器、分诊标签和领域文档。

卸载或指定其他目录：

```bash
node scripts/install-skills.mjs --uninstall
node scripts/install-skills.mjs --target <目录>
```

## 为什么是这套

- **完整链路**：技能之间有依赖关系；上游缺失的 5 个依赖技能已补齐，调用不会中途落空。
- **DSH 原生交互**：访谈和确认通过 DSH 的 `ask_user_question` 弹框进行，需要你决策时不会被埋在正文里。
- **中文且可校验**：正文和 `description` 已中文化，术语约定见 [docs/术语表.md](docs/术语表.md)；仓库自带安装和校验脚本。

## 技能清单

`/` 菜单中的 13 个技能（`tdd` 也可由模型调用）：

| 技能 | 作用 |
| --- | --- |
| `in-your-own-words` | 复述目标，确认理解 |
| `grill-me` | 持续追问，把计划或设计问清楚 |
| `reframe` | 用专业术语重写需求描述 |
| `sharpen` | 把任务做深并重写提示词 |
| `to-spec` | 把已讨论内容整理成正式规格 |
| `to-tickets` | 拆成有阻塞边的 tracer-bullet 工单 |
| `create-verification-skill` | 生成项目本地的真实功能验证技能 |
| `tdd` | 测试驱动开发（红-绿-重构） |
| `handoff` | 整理交接材料，交给下一个 agent |
| `bro` | 用平实的人话复述上一条消息 |
| `correct` | 把反复犯的错变成强制约束 |
| `retro` | 复盘会话，改善环境和方法 |
| `improve-codebase-architecture` | 寻找代码深化机会并讨论重构 |

### 依赖技能（模型调用，不出现在 `/` 菜单）

| 技能 | 作用 |
| --- | --- |
| `grilling` | 访谈原语：设计树、前沿、轮次、事实与决策分工 |
| `domain-modeling` | 打磨领域模型、词汇表与 ADR |
| `codebase-design` | deep module 设计词汇：module / interface / depth / seam / adapter / leverage / locality |
| `setup-matt-pocock-skills` | 配置 issue 跟踪器、分诊标签和领域文档 |
| `writing-for-agents` | 写 agent 技能与文档的方法论 |

`grill-me` 是 `grilling` 的薄包装，自身不含访谈逻辑。5 个依赖技能不需要手动输入 `/`，由模型在需要时调用。

## 验证

```bash
node scripts/validate-skills.mjs
```

检查 frontmatter、命名、描述长度、调用策略和 README 索引，并确认 `/` 菜单技能数为 13。历史测试记录见 [docs/指令遵循测试报告.md](docs/指令遵循测试报告.md)。

## 来源与许可

本仓库是上游技能的**中文译本与整合**：

- [mattpocock/skills](https://github.com/mattpocock/skills)（MIT，commit `dc4eb4d`）：`grill-me`、`grilling`、`to-spec`、`to-tickets`、`tdd`、`handoff`、`retro`、`improve-codebase-architecture`、`domain-modeling`、`codebase-design`、`writing-for-agents`、`setup-matt-pocock-skills`。
- [cursor/plugins](https://github.com/cursor/plugins) 的 `pstack/skills`：`in-your-own-words`、`reframe`、`sharpen`、`create-verification-skill`、`bro`、`correct`。

**许可提醒**：`cursor/plugins` 当前没有仓库级 LICENSE 文件，许可状态不明确。翻译不改变上游许可要求；公开发布或再分发前，请先确认上游许可。

## 参与

- 发现技能调用失败、翻译偏差或依赖断裂：欢迎[开 Issue](https://github.com/Johnly1986/dsh-dev-skills/issues)。
- 想加技能：在 `.dsh/skills/<name>/SKILL.md` 添加 frontmatter，在本 README 登记，然后运行 `node scripts/validate-skills.mjs`。
- 如果这套工作流对你有用，欢迎[点个 Star](https://github.com/Johnly1986/dsh-dev-skills/stargazers)支持。
