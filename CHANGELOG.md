# Changelog / 更新日志

All notable changes to Gengfu will be documented in this file.

更夫 Gengfu 的重要变化都会记录在这个文件中。

## 0.1.1 - 2026-06-09

### 变更

- 将项目名称从 `Claude Prompt Queue` 改为 `更夫 Gengfu`。
- 将插件显示名、popup 标题、README、PROJECT_LOG、CHANGELOG 和可视化故事页统一改为新名称。
- 在 README 和 PROJECT_LOG 中补充“更夫”命名隐喻：夜间按时行动、替用户投递 prompt。

### Changed

- Renamed the project from `Claude Prompt Queue` to `更夫 Gengfu`.
- Updated the extension display name, popup title, README, PROJECT_LOG, CHANGELOG, and visual story page to use the new name.
- Added the naming metaphor to README and PROJECT_LOG: a night watchman that acts on schedule and delivers prompts while the user is away.

## 0.1.0 - 2026-06-09

### 新增

- 增加 `project-story.html`，用左侧关键节点导航和右侧对话流可视化展示项目形成过程。
- 创建 Chrome/Edge Manifest V3 插件，用于 Claude Web。
- 增加 popup UI，用于编辑 prompt 队列。
- 支持用 `---` 分隔多条 prompt。
- 增加 `datetime-local` 开始时间设置。
- 支持配置每条 prompt 的最大等待时间。
- 当页面出现 `READY_FOR_NEXT_PROMPT` 时，可以提前发送下一条 prompt。
- 使用 `chrome.storage.local` 保存队列状态。
- 增加 content script，用于寻找 Claude 输入框、写入 prompt、点击发送按钮。
- 在 popup 中增加状态显示。
- 在 `README.md` 中加入本地安装说明。
- 将 `README.md`、`PROJECT_LOG.md`、`CHANGELOG.md` 调整为中英双语文档结构。

### 已知限制

- 当前只支持 Claude Web：`https://claude.ai/*`。
- 不支持控制 Claude Desktop 或 Terminal 会话。
- Claude 标签页必须保持打开，并停留在目标对话。
- 浏览器和电脑必须保持唤醒。
- Claude Web DOM 结构变化可能导致输入框或发送按钮检测失败。
- 完成检测目前依赖 `READY_FOR_NEXT_PROMPT` 标记或超时时间。

### Added

- Added `project-story.html`, a visual product story page with left-side milestone navigation and right-side conversation flow.
- Created a Chrome/Edge Manifest V3 extension for Claude Web.
- Added popup UI for editing a prompt queue.
- Added prompt splitting with `---` as the delimiter.
- Added `datetime-local` start time scheduling.
- Added configurable maximum wait time per prompt.
- Added optional early advancement when `READY_FOR_NEXT_PROMPT` appears on the page.
- Added queue state persistence with `chrome.storage.local`.
- Added content script for finding the Claude composer, inserting prompt text, and clicking the send button.
- Added status display in the popup.
- Added local installation instructions in `README.md`.
- Updated `README.md`, `PROJECT_LOG.md`, and `CHANGELOG.md` to use bilingual Chinese/English documentation.

### Known Limitations

- Only supports Claude Web at `https://claude.ai/*`.
- Does not control Claude Desktop or terminal sessions.
- The Claude tab must remain open on the target conversation.
- The browser and computer must remain awake.
- Claude Web DOM changes may break composer or send-button detection.
- Completion detection currently depends on the `READY_FOR_NEXT_PROMPT` marker or a timeout.
