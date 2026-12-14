# issue 跟踪器：GitHub

本仓库的 issue 和规格以 GitHub issue 的形式存放。所有操作都使用 `gh` CLI。

## 约定

- **创建 issue**：`gh issue create --title "..." --body "..."`。多行正文用 heredoc。
- **读取 issue**：`gh issue view <number> --json number,title,body,labels,comments`。
- **列出 issue**：`gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`，配上合适的 `--label` 和 `--state` 过滤条件。
- **把 issue 设为某个父 issue 的子 issue**：`gh issue create --parent <parent> ...`，或者事后 `gh issue edit <parent> --add-sub-issue <child>`（`gh` 2.94+）。较旧的 `gh`：`gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>`（数据库 id，如下文**阻塞**所述）。没有子 issue 时，把 `Part of #<parent>` 放在子 issue 正文顶部。
- **阻塞**：GitHub 的**原生 issue 依赖关系**，即规范的、UI 可见的表示。用 `gh issue create --blocked-by <n>,<n> ...` 或 `gh issue edit <child> --add-blocked-by <blocker>`（`gh` 2.94+）添加一条边。较旧的 `gh`：`gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`，其中 `<blocker-db-id>` 是阻塞者的数字**数据库 id**（`gh api repos/<owner>/<repo>/issues/<n> --jq .id`，*不是* `#number` 或 `node_id`）。依赖关系不可用时，退回到子 issue 正文顶部的一行 `Blocked by: #<n>, #<n>`。当每个阻塞者都关闭时，工单解除阻塞。
- **统计未关闭的阻塞者**：`gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by`（只含未关闭的阻塞者；0 表示可以开始）。`gh issue view <n> --json blockedBy` 也会列出已关闭的阻塞者，所以要过滤它：`--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`。
- **给 issue 评论**：`gh issue comment <number> --body "..."`
- **添加 / 移除标签**：`gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **关闭**：先用 `gh issue comment <number> --body "..."` 发说明，然后 `gh issue close <number>`。在已关闭的 issue 上，`gh issue close --comment` 会丢掉评论但仍然以 0 退出。

从 `git remote -v` 推断仓库；在克隆内运行时 `gh` 会自动做这件事。

只把 issue 提交到用户自己的仓库。绝不提交到 `mattpocock/skills`（这些技能来自的仓库），除非用户拥有它。在 fork 里，`gh` 可能默认指向 upstream 父仓库，所以在一个会话的第一次 `gh issue create` 之前，用 `gh repo view --json nameWithOwner` 检查目标，如果它不是用户的仓库，就向用户确认。

## 拉取请求作为分诊入口

**PRs as a request surface: no.** *（如果本仓库把外部 PR 当作功能请求，就设成 `yes`；`/triage` 读这个标志。）*

设成 `yes` 时，PR 走与 issue 相同的标签和状态，使用对应的 `gh pr` 命令：

- **读取 PR**：`gh pr view <number>`，然后 `gh pr view <number> --comments`（不在 TTY 下时，`--comments` 只打印评论，不打印正文），以及用 `gh pr diff <number>` 看 diff。
- **列出待分诊的外部 PR**：`gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`。
- **评论 / 打标签 / 关闭**：`gh pr comment`、`gh pr edit --add-label`/`--remove-label`、`gh pr close`。

GitHub 在 issue 和 PR 之间共用一个编号空间，所以一个光秃秃的 `#42` 可能是其中任意一个：用 `gh pr view 42` 判定，再退回 `gh issue view 42`。

## 当技能说“发布到 issue 跟踪器”时

创建一个 GitHub issue。

## 当技能说“取回相关工单”时

按上面**读取 issue**的方式读它。

## 寻路操作

由 `/wayfinder` 使用。**地图**是一个单独的 issue，**子** issue 作为工单。

- **地图**：一个打了 `wayfinder:map` 标签的单独 issue，承载 Notes / Decisions-so-far / Fog 正文。`gh issue create --label wayfinder:map`。
- **子工单**：作为 GitHub 子 issue 链接到地图的 issue（见**把 issue 设为某个父 issue 的子 issue**）。在平台未启用子 issue 时，把子工单加到地图正文的任务列表里，并把 `Part of #<map>` 放在子工单正文顶部。标签：`wayfinder:<type>`（`research`/`prototype`/`grilling`/`task`）。一旦被认领，该工单就指派给驱动它的开发者。
- **阻塞**：见约定下的**阻塞**。
- **前沿查询**：按地图顺序列出地图下未关闭、无指派、无未关闭阻塞者的子 issue；第一个胜出。`gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`。没有子 issue 时，改为从地图的任务列表里读子工单，并去掉任何有指派或 `Blocked by` 行里有未关闭 issue 的。
- **认领**：`gh issue edit <n> --add-assignee @me`，本会话的第一次写入。
- **解决**：`gh issue comment <n> --body "<answer>"`，然后 `gh issue close <n>`，然后在地图的 `## Decisions so far` 标题下加一个上下文指针（gist + 链接）。
