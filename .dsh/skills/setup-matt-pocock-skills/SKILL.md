---
name: setup-matt-pocock-skills
description: "配置跟踪器、分诊标签与领域文档"
user-invocable: false
---

# 设置 Matt Pocock 的技能

搭建工程技能所假定的逐仓库配置：

- **issue 跟踪器**：issue 存放在哪里（默认 GitHub；本地 markdown 也开箱即用）
- **分诊标签**：五个标准分诊角色所使用的字符串
- **领域文档**：`GLOSSARY.md` 和 ADR 存放在哪里，以及读取它们的消费方规则

这是一个由提示驱动的技能，不是确定性脚本。先探索、呈现你发现的内容、用 `ask_user_question` 与用户确认，然后写入。

## 流程

### 1. 探索

查看当前仓库，了解它的起始状态。读所有已存在的东西；不要假设：

- `git remote -v` 和 `.git/config`：这是 GitHub 仓库吗？是哪一个？
- 仓库根目录的 `AGENTS.md` 和 `CLAUDE.md`：两者中有任何一个存在吗？其中是否已经有 `## Agent skills` 小节？
- 仓库根目录的 `GLOSSARY.md` 和 `GLOSSARY-MAP.md`，以及遗留的 `CONTEXT.md` / `CONTEXT-MAP.md`。如果遗留文件存在并且是领域术语的词汇表（而不是比如 `CLAUDE.md` 链接到的 agent 上下文文件），提议用 `git mv` 把它改成它的 `GLOSSARY` 名字，并在 `docs/agents/domain.md` 里重写这些名字。
- `docs/adr/` 以及任何 `src/*/docs/adr/` 目录
- `docs/agents/`：这个技能先前的产出是否已经存在？
- `.scratch/`：本地 markdown issue 跟踪器约定已在使用中的迹象
- `triage` 技能是否已安装？（与本技能并列的 `triage` 技能文件夹，或你的可用技能里有 `triage`。）这决定 B 部分是否要运行。
- [限界上下文](https://martinfowler.com/bliki/BoundedContext.html)，DDD 意义上的。几乎每个仓库都只有一个。

### 2. 呈现发现并提问

总结哪些存在、哪些缺失。然后按顺序处理各个部分：每个部分用 `ask_user_question` 弹框提问，得到回答后再进入下一个。

每个部分先给出推荐答案：把它作为第一个选项，标签末尾加 `(Recommended)`，让用户点一下就能接受。只有当选择确实有分支时才在选项的 `description` 里给一行说明；当探索已经把它定下来时，整个跳过该部分（`triage` 未安装时的 B 部分，只有一个限界上下文时的 C 部分）。

**A 部分：issue 跟踪器。**

> 说明：“issue 跟踪器”是这个仓库的 issue 存放的地方。`to-tickets`、`triage` 和 `to-spec` 这类技能从它读取、向它写入。它们需要知道是调用 `gh issue create`、在 `.scratch/` 下写一个 markdown 文件，还是遵循你描述的其他工作流。选你实际为这个仓库跟踪工作的地方。

默认姿态：这些技能是为 GitHub 设计的。如果某个 `git remote` 指向 GitHub，就提议它。如果某个 `git remote` 指向 GitLab（`gitlab.com` 或自托管主机），就提议 GitLab。否则（或者用户更愿意），提供以下选项。用 `ask_user_question` 问用户要哪一种 issue 跟踪器；按默认姿态把推荐选项放在第一位，并在标签末尾加 `(Recommended)`；条目的说明作为选项的 `description`：

- **GitHub**：issue 存放在仓库的 GitHub Issues 里（使用 `gh` CLI）
- **GitLab**：issue 存放在仓库的 GitLab Issues 里（使用 [`glab`](https://gitlab.com/gitlab-org/cli) CLI）
- **本地 markdown**：issue 以文件形式存放在本仓库的 `.scratch/<feature>/` 下（适合单人项目或没有 remote 的仓库）
- **其他**（Jira、Linear 等）：用 `ask_user_question` 请用户用一段话描述工作流；技能会把它记为自由格式的文字描述

把这个选择记录在 `docs/agents/issue-tracker.md` 里。GitHub 和 GitLab 模板带一个 “PRs as a request surface” 标志，默认为**关**。保持它关闭：想让外部 PR 进入分诊队列的用户之后可以在文件里翻转这个标志。

GitHub 或 GitLab 跟踪器需要一个可达的仓库。当用户选了其中一个而没有 `git remote` 指向该主机时，用 `ask_user_question` 向用户要仓库 URL 并接好（需要的话先 `git init`，再 `git remote add origin <url>`），然后再往下走。完成标准：在这个目录里 `gh repo view` / `glab repo view` 能打印出该项目；如果不能，停下来告诉用户缺了什么。

**B 部分：分诊标签词汇。** 如果 `triage` 技能未安装（探索已经告诉你），整个跳过这一部分，因为未安装的技能不需要标签。

如果它已安装，只用 `ask_user_question` 问一个问题：“你想保留默认的分诊标签吗？”两个选项是 `是 (Recommended)` 和 `否`。

默认值是五个标准角色，每个标签字符串等于它的名字：`needs-triage`、`needs-info`、`ready-for-agent`、`ready-for-human`、`wontfix`。选**是**时，原样写入。只有当用户说不时——通常是因为他们的跟踪器已经用了别的名字（例如用 `bug:triage` 表示 `needs-triage`）——才收集这些覆盖项，让 `triage` 应用已有标签而不是创建重复的标签。

**C 部分：领域文档。** 默认选**单上下文**（仓库根目录下一个 `GLOSSARY.md` + `docs/adr/`）。这适合几乎每个仓库；不用问就写。

只有当探索发现多个限界上下文时，才提供**多上下文**（一个根 `GLOSSARY-MAP.md` 指向各上下文的 `GLOSSARY.md` 文件）。然后用 `ask_user_question` 确认他们想要哪种布局：把单上下文放在第一位并标 `(Recommended)`，多上下文作为另一个选项。

### 3. 确认并编辑

给用户看一份草稿，内容包括：

- 要加到 `CLAUDE.md` / `AGENTS.md` 中正在被编辑的那个文件里的 `## Agent skills` 块（选择规则见第 4 步）
- `docs/agents/issue-tracker.md`、`docs/agents/domain.md` 和 `docs/agents/triage-labels.md` 的内容（最后一个只在 `triage` 已安装时）

写入之前让他们编辑。

### 4. 写入

**选择要编辑的文件：**

- 如果 `CLAUDE.md` 存在，编辑它。
- 否则如果 `AGENTS.md` 存在，编辑它。
- 如果两者都不存在，用 `ask_user_question` 问用户要创建哪一个（选项 `CLAUDE.md` 和 `AGENTS.md`，不要标推荐）；不要替他们选。

当 `CLAUDE.md` 已经存在时，绝不创建 `AGENTS.md`（反之亦然）；总是编辑已经存在的那个。

如果选中的文件是符号链接，编辑它指向的文件。

如果选中的文件里已经存在 `## Agent skills` 块，就地更新它的内容，而不是追加一个重复的块。不要覆盖用户对周边小节的编辑。

该块：

```markdown
## Agent skills

### Issue tracker

[one-line summary of where issues are tracked]. See `docs/agents/issue-tracker.md`.

### Triage labels

[one-line summary of the label vocabulary]. See `docs/agents/triage-labels.md`.

### Domain docs

[one-line summary of layout: "single-context" or "multi-context"]. See `docs/agents/domain.md`.
```

在 GitLab 上，把 `### Issue tracker` 摘要的结尾写成：“Write merge request (MR) descriptions with the `pr` skill.”

只有在 `triage` 已安装且 B 部分运行过时，才包含 `### Triage labels` 子块，并写 `docs/agents/triage-labels.md`。否则两者都省略。

当 B 部分在 GitHub 或 GitLab 上运行时，创建跟踪器缺少的每个已配置标签（`gh label create` / `glab label create`）。

然后以本技能文件夹里的种子模板为起点写入这些文档文件：

- [issue-tracker-github.md](./issue-tracker-github.md)：GitHub issue 跟踪器
- [issue-tracker-gitlab.md](./issue-tracker-gitlab.md)：GitLab issue 跟踪器
- [issue-tracker-local.md](./issue-tracker-local.md)：本地 markdown issue 跟踪器
- [triage-labels.md](./triage-labels.md)：标签映射（只在 `triage` 已安装时）
- [domain.md](./domain.md)：领域文档消费方规则 + 布局

对于“其他”issue 跟踪器，用用户的描述从零写 `docs/agents/issue-tracker.md`。

### 5. 完成

告诉用户设置已完成。提一下他们之后可以直接编辑 `docs/agents/*.md`；只有当他们想切换 issue 跟踪器或从头重来时，才需要重新运行这个技能。
