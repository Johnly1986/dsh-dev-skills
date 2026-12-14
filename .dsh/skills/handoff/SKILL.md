---
name: handoff
description: 把当前对话压缩成一份交接文档，交给另一个 agent 接手。
argument-hint: "下一个会话要用来做什么？"
disable-model-invocation: true
---

写一份交接文档，总结当前对话，让一个新 agent 能接着把工作做下去。存到用户操作系统的临时目录（`$TMPDIR`，否则 `/tmp`；Windows 上是 `%TEMP%`）；不要存到当前工作区。

文档开头写上你写它的日期和时间，并告诉下一个 agent：每条说法在那时都是真的，但之后可能已经变了——动手前先核对任何状态（branch、PR、issue）。

文档里加一节「建议使用的技能」，写明下一个 agent 应该对哪些技能调用 Skill 工具。

不要重复已经记录在其他产物里的内容（规格、计划、ADR、issue、commit、diff）。改为用路径或 URL 引用它们。

对任何敏感信息做脱敏，例如 API 密钥、密码或个人身份信息。

如果用户传了参数，把它当作下一个会话重点做什么的描述，并据此调整文档。
