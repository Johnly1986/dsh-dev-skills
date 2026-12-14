# issue 跟踪器：GitLab

本仓库的 issue 和规格以 GitLab issue 的形式存放。所有操作都使用 [`glab`](https://gitlab.com/gitlab-org/cli) CLI。

## 约定

- **创建 issue**：`glab issue create --title "..." --description "..."`。多行描述用 heredoc。传 `--description -` 打开编辑器。
- **读取 issue**：`glab issue view <number> --comments`。要机器可读的输出用 `-F json`。
- **列出 issue**：`glab issue list -O json`，配上合适的 `--label` 过滤条件。
- **给 issue 评论**：`glab issue note <number> --message "..."`。GitLab 把评论叫作“note”。
- **添加 / 移除标签**：`glab issue update <number> --label "..."` / `--unlabel "..."`。多个标签可以用逗号分隔，也可以重复该标志。
- **关闭**：`glab issue close <number>`。`glab issue close` 不接受关闭评论，所以先用 `glab issue note <number> --message "..."` 发说明，再关闭。
- **合并请求**：GitLab 把 PR 叫作“合并请求”。用 `glab mr create`、`glab mr view`、`glab mr note` 等，形状与 `gh pr ...` 相同，只是 `mr` 取代 `pr`、`note`/`--message` 取代 `comment`/`--body`。

从 `git remote -v` 推断仓库；在克隆内运行时 `glab` 会自动做这件事。

## 合并请求作为分诊入口

**MRs as a request surface: no.** *（如果本仓库把外部合并请求当作功能请求，就设成 `yes`；`/triage` 读这个标志。）*

设成 `yes` 时，MR 走与 issue 相同的标签和状态，使用对应的 `glab mr` 命令：

- **读取 MR**：`glab mr view <number> --comments`，以及用 `glab mr diff <number>` 看 diff。
- **列出待分诊的外部 MR**：`glab mr list -O json`，然后只保留作者不是项目成员/所有者的 MR（贡献者的 MR，而不是维护者正在进行的工作）。
- **评论 / 打标签 / 关闭**：`glab mr note`、`glab mr update --label`/`--unlabel`、`glab mr close`。

与 GitHub 不同，GitLab 给 issue 和 MR 分别编号，所以只要你知道维护者指的是哪一侧，`#42` 就不会有歧义。

## 当技能说“发布到 issue 跟踪器”时

创建一个 GitLab issue。

## 当技能说“取回相关工单”时

运行 `glab issue view <number> --comments`。

## 寻路操作

由 `/wayfinder` 使用。**地图**是一个单独的 issue，**子** issue 作为工单。

- **地图**：一个打了 `wayfinder:map` 标签的单独 issue，承载 Notes / Decisions-so-far / Fog 正文。`glab issue create --label wayfinder:map`。（在有原生 epic 的 GitLab 档位上，可以改由 epic 承载地图；打标签的 issue 在哪里都能用。）
- **子工单**：描述顶部带 `Part of #<map>`、链接到地图（`glab issue create --linked-issues <map> --link-type relates_to`）并带 `wayfinder:<type>` 标签（`research`/`prototype`/`grilling`/`task`）的 issue。一旦被认领，该工单就指派给驱动它的开发者。
- **阻塞**：GitLab 的**原生阻塞链接**，即规范的、UI 可见的表示。用 `/blocked_by #<n>` 快捷操作添加它，以 note 的形式发出（`glab issue note <child> --message "/blocked_by #<blocker>"`）。原生阻塞链接是 Premium/Ultimate 功能；在免费档上（或不可用时）退回到描述顶部的一行 `Blocked by: #<n>, #<n>`。当每个阻塞者都关闭时，工单解除阻塞。
- **前沿查询**：用 `glab api projects/:id/issues/<map>/links` 列出地图的子工单，保留带 `wayfinder:<type>` 标签的未关闭 issue；去掉任何有未关闭阻塞者的：指向未关闭 issue 的原生 `blocked_by` 链接（`glab api projects/:id/issues/<child-iid>/links`）、`Blocked by` 行里的未关闭 issue、或者有指派的；按地图顺序第一个胜出。
- **认领**：`glab issue update <n> --assignee @me`，本会话的第一次写入。
- **解决**：`glab issue note <n> --message "<answer>"`，然后 `glab issue close <n>`，然后在地图的 `## Decisions so far` 标题下加一个上下文指针（gist + 链接）。
