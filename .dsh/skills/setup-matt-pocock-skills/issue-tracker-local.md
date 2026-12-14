# issue 跟踪器：本地 Markdown

本仓库的 issue 和规格以 markdown 文件的形式存放在 `.scratch/` 里。

## 约定

- 一个功能一个目录：`.scratch/<feature-slug>/`
- 规格是 `.scratch/<feature-slug>/spec.md`
- 实现 issue 是每张工单一个文件，位于 `.scratch/<feature-slug>/issues/<NN>-<slug>.md`，从 `01` 开始编号，绝不合并成单个工单文件
- 分诊状态记录为每个 issue 文件顶部附近的一行 `Status:`（角色字符串见 `triage-labels.md`）
- 评论和对话历史追加到文件底部，放在 `## Comments` 标题下

## 当技能说“发布到 issue 跟踪器”时

在 `.scratch/<feature-slug>/` 下创建一个新文件（需要时先创建该目录）。

## 当技能说“取回相关工单”时

读被引用路径上的文件。用户通常会直接给出路径或 issue 编号。

## 寻路操作

由 `/wayfinder` 使用。**地图**是一个文件，每张工单对应一个**子**文件。

- **地图**：`.scratch/<effort>/map.md`（Notes / Decisions-so-far / Fog 正文）。
- **子工单**：`.scratch/<effort>/issues/NN-<slug>.md`，从 `01` 开始编号，问题写在正文里。一行 `Type:` 记录工单类型（`research`/`prototype`/`grilling`/`task`）；一行 `Status:` 记录 `claimed`/`resolved`。
- **阻塞**：顶部附近的一行 `Blocked by: NN, NN`。当它列出的每个文件都是 `resolved` 时，工单解除阻塞。
- **前沿**：扫描 `.scratch/<effort>/issues/`，找出未关闭、未阻塞、未认领的文件；按编号第一个胜出。
- **认领**：在做任何工作之前设 `Status: claimed` 并保存。
- **解决**：把答案追加到 `## Answer` 标题下，设 `Status: resolved`，然后在 `map.md` 的 `## Decisions so far` 标题下加一个上下文指针（gist + 链接）。
