# 搜索笔记

搜索让用户按标题或正文文本查找笔记、查看一条匹配的笔记，并区分没有匹配和搜索不可用。

## Sub-features

- `search-open` 从每个受支持的浏览器入口打开搜索。
- `search-match` 返回标题和正文匹配，不改变笔记数据。
- `search-open-result` 在笔记编辑器里打开一条结果。
- `search-empty` 为没有匹配的查询显示一个完整的空状态。
- `search-clear` 清除查询并恢复最近笔记视图。
- `search-cli` 从终端返回同样的匹配笔记。

## How to get to it (user POV)

- 选择浏览器工具栏里的 `Search` 按钮。
- 焦点不在可编辑字段里时，在浏览器里按 `/`。
- 在终端里运行 `notes search <query>`。

## Driving it with control-notes

Preconditions:

- Notes 在 `http://127.0.0.1:4173` 处于健康状态。
- 一次性数据目录里有一条 `Quarterly plan`，正文文本是 `Draft budget`。
- `control-notes doctor` 报告预期的 URL 和数据目录。

- **工具栏入口。** 选择 `Search` 按钮。运行 `control-notes browser click --role button --name "Search"`。一个名为 `Search notes` 的对话框出现，焦点在它的搜索框里。
- **键盘入口。** 关闭对话框，聚焦页面，然后按 `/`。运行 `control-notes browser press --key "/"`。同一个对话框出现，页面没有插入斜杠。
- **标题匹配。** 输入 `quarterly`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "quarterly"`。`Search results` 列表包含 `Quarterly plan`，不包含 `Grocery list`。
- **正文匹配。** 把查询换成 `budget`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "budget"`。结果 `Quarterly plan` 仍然可见，带一段正文匹配摘录。
- **打开结果。** 选择 `Quarterly plan`。运行 `control-notes browser click --role link --name "Quarterly plan"`。对话框关闭，编辑器标题显示为 `Quarterly plan`。
- **空状态。** 重新打开搜索并输入 `volcano`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "volcano"`。搜索完成后出现一个名为 `No matching notes` 的状态。
- **清除查询。** 选择 `Clear search`。运行 `control-notes browser click --role button --name "Clear search"`。搜索框为空，`Recent notes` 区域取代了结果列表。
- **CLI 匹配。** 从终端搜索。运行 `control-notes cli -- notes search "quarterly" --format json`。退出码 `0`，标准输出包含一个标题为 `Quarterly plan` 的对象。
- **CLI 未命中。** 搜索一个不存在的值。运行 `control-notes cli -- notes search "volcano" --format json`。退出码 `0`，标准输出是 `[]`。
- **证明。** 捕获有内容的结果状态。运行 `control-notes browser snapshot --aria --path artifacts/search/results.aria.txt` 和 `control-notes browser screenshot --path artifacts/search/results.png`。两份产物都标明 Notes、查询和 `Quarterly plan`。

## Gotchas

- 编辑器或搜索框有焦点时按 `/`，会插入文本，而不是打开搜索。
- 结果在一段短暂的防抖之后更新。等待结果列表或空状态，而不是固定的 sleep。
- 归档的笔记会被排除，除非用户开启 `Include archived`。
- CLI 默认输出人类可读格式。要做稳定的断言就用 `--format json`。
- 打开结果会改变浏览器状态。在证明另一个查询之前重新打开搜索。
