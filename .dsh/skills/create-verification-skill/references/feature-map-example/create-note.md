# 创建笔记

创建笔记让用户从浏览器或 CLI 保存一条带标题的笔记、取消一份未完成的草稿，并从另一处面向用户的地方确认已保存的笔记。

## Sub-features

- `create-open` 从每个浏览器入口打开一个空白编辑器。
- `create-save` 持久化标题和正文。
- `create-cancel` 丢弃一份未完成的浏览器草稿。
- `create-cli` 从终端创建同样形状的笔记。

## How to get to it (user POV)

- 选择浏览器工具栏里的 `New note` 按钮。
- 焦点不在可编辑字段里时，在浏览器里按 `n`。
- 在终端里运行 `notes create --title <title> --body <body>`。

## Driving it with control-notes

Preconditions:

- Notes 在 `http://127.0.0.1:4173` 处于健康状态。
- 没有标题为 `Release checklist` 的笔记。
- `control-notes doctor` 报告预期的 URL 和一次性数据目录。

- **打开编辑器。** 选择 `New note`。运行 `control-notes browser click --role button --name "New note"`。一个名为 `Note editor` 的表单出现，焦点在 `Title` 文本框里。
- **输入内容。** 输入标题和正文。运行 `control-notes browser fill --role textbox --name "Title" --value "Release checklist"` 和 `control-notes browser fill --role textbox --name "Body" --value "Tag and publish"`。`Save note` 按钮变为可用。
- **保存笔记。** 选择 `Save note`。运行 `control-notes browser click --role button --name "Save note"`。一个名为 `Note saved` 的状态出现，标题显示为 `Release checklist`。
- **确认持久化。** 回到笔记列表并重新打开这条笔记。运行 `control-notes browser click --role link --name "All notes"` 和 `control-notes browser click --role link --name "Release checklist"`。编辑器显示两个已保存的值。
- **取消草稿。** 打开一条新笔记，输入 `Discard me`，然后选择 `Cancel`。运行 `control-notes browser click --role button --name "New note"`、`control-notes browser fill --role textbox --name "Title" --value "Discard me"` 和 `control-notes browser click --role button --name "Cancel"`。笔记列表回来，并且没有 `Discard me` 链接。
- **CLI 入口。** 创建第二条笔记。运行 `control-notes cli -- notes create --title "CLI note" --body "Created from terminal" --format json`。退出码 `0`，标准输出包含新笔记的 ID 和标题。
- **证明。** 从 `All notes` 重新打开两条已保存的笔记。运行 `control-notes browser snapshot --aria --path artifacts/create-note/list.aria.txt` 和 `control-notes browser screenshot --path artifacts/create-note/list.png`。产物里出现 `Release checklist` 和 `CLI note`。

## Gotchas

- 文本框有焦点时按 `n`，会输入这个字符，而不是打开新编辑器。
- 标题在保存时会被去掉首尾空白。断言渲染出来的标题，而不是草稿输入框的值。
- 光有保存状态不足以作为证明。从列表里重新打开这条笔记。
- 在 fixture 清理期间移除 `Release checklist` 和 `CLI note`，但保留它们的证明产物。
