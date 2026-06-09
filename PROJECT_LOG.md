# 更夫 Gengfu - Project Log

## 中文版

### 项目摘要

更夫 Gengfu 是一个小型浏览器插件，用来把预先准备好的 prompt 队列按计划发送到现有 Claude Web 对话中。

项目的起点是一个很实际的问题：Claude Pro 的使用额度是滚动恢复的，有些恢复窗口会发生在半夜。如果任务本身比较明确、不需要用户反复确认，用户希望在入睡后额度恢复时，Claude 能继续推进原任务。

这个产品聚焦在一个窄问题上：不做完整自治 agent，只负责让原对话按顺序收到下一条 prompt。

“更夫”这个名字来自古代夜间巡更报时的人。它对应这个插件的产品气质：用户休息时，它按时醒来，把下一条 prompt 送到 Claude 对话里。

### 问题定义

最初的问题看起来像是“异步 agent 续跑系统”：

- Claude 有使用额度限制。
- 有些可用工作窗口发生在用户睡觉时。
- 有些任务足够明确，可以无人值守地继续。
- 用户希望在额度恢复后继续推进任务。

这个宽泛定义会自然引出任务卡、checkpoint、runner、resume prompt 等机制。讨论后，用户澄清了一个更简单、更具体的需求：

- 任务上下文已经存在于原 Claude 对话中。
- 继续任务只需要在同一个窗口继续发送 prompt。
- 用户需要的是 prompt 队列，而不是完整自治 agent。
- 第一个 prompt 完成后，继续发送第二个 prompt，如此类推。

因此，项目定义从“agent 编排系统”收敛为“原对话 prompt 队列发送器”。

### 产品方向

我们讨论过几条路径：

- 用 Keyboard Maestro 或 AppleScript 自动化 Claude Desktop。
- 用 Terminal 或 tmux 自动化 CLI 工作流。
- 用 Playwright 自动化 Claude Web。
- 做一个 Claude Web 浏览器插件。

Keyboard Maestro 是一个可行的低代码方案，但它需要付费。用户希望自己做一个小产品，所以当前 MVP 选择了 Chrome/Edge Manifest V3 插件路线。

### 关键产品决策

#### 优先支持 Claude Web

MVP 只面向 `https://claude.ai/*`。

这样技术边界更清晰：浏览器插件可以访问页面 DOM、保存本地状态，并在当前 Claude 对话里运行。当前版本不尝试控制 Claude Desktop 或 Terminal。

#### 使用 prompt 分隔符

prompt 之间用单独一行分隔：

```text
---
```

这个格式简单、容易手写、容易检查，也避免第一版就引入复杂的队列文件格式。

#### 使用完成标记

建议每条 prompt 都要求 Claude 最后输出：

```text
STATUS: DONE
READY_FOR_NEXT_PROMPT
```

插件看到 `READY_FOR_NEXT_PROMPT` 后可以提前发送下一条。如果没有看到标记，则等到每条 prompt 的最大等待时间后继续。

#### 保持 MVP 足够小

第一版刻意不做这些复杂功能：

- 稳定的生成状态检测。
- 后台 alarm 调度。
- 队列导入/导出。
- 错误恢复流程。
- 多对话管理。

目标是先验证工作流，再逐步增加复杂度。

### 对话纪要

#### 2026-06-09 - 从 token 限制到 prompt 队列

用户描述了一个持续痛点：Claude Pro 使用额度按 5 小时滚动窗口恢复，有些恢复时间在半夜。对于已经明确的任务，用户希望 Claude 能在额度恢复后继续推进。

我们一开始把问题定义为异步续跑系统：任务需要可恢复定义、checkpoint 和清晰验收标准。这个模型适合更大的 agent 工作流，但对用户当前需求来说偏重。

随后用户澄清：任务上下文已经存在于原 Claude 对话中，真正需要的是在特定时间向同一个对话继续发送 prompt，并按队列一个接一个执行。

这个澄清形成了当前产品定义：面向现有 Claude Web 对话的 prompt 队列发送器。

#### 2026-06-09 - 考虑 Keyboard Maestro

Keyboard Maestro 被讨论为一种实用的 macOS 自动化方案。它可以激活 Claude Desktop 或浏览器窗口，粘贴 prompt，按发送，等待，再重复。

用户指出 Keyboard Maestro 是付费软件，并希望自己做一个小产品，因此实现方向转向浏览器插件。

#### 2026-06-09 - 生成 MVP

第一版 MVP 被生成为一个本地 Chrome/Edge 插件。它包含：

- 用于输入 prompt 队列的 popup UI。
- `---` 分隔格式。
- 计划开始时间。
- 每条 prompt 最大等待时间。
- 检测到 `READY_FOR_NEXT_PROMPT` 时提前继续。
- 使用 `chrome.storage.local` 保存本地状态。

这个 MVP 通过 `chrome://extensions` 的 `Load unpacked` 方式本地加载。

#### 2026-06-09 - 命名为更夫 Gengfu

在准备发布到 GitHub 前，用户希望给项目换一个更有记忆点、也更有人文气息的名字。我们讨论了几个方向，包括“CC 到点上班”“Claude 夜班工”“夜航员”“守夜人”和“更夫 Gengfu”。

最终选择“更夫 Gengfu”，因为它准确表达了“夜里按时行动”的产品隐喻：当用户睡觉时，插件像更夫一样在夜里到点上班，继续向 Claude 原对话投递 prompt。

### 下一步想法

- 增加 JSON 或 Markdown 队列导入/导出。
- 在 popup 中增加可见运行日志。
- 增加重置队列进度按钮。
- 支持每条 prompt 单独设置等待时间。
- 检测到 `STATUS: BLOCKED` 时进入更安全的暂停状态。
- 支持多个命名队列。
- 改进 Claude 输入框和发送按钮检测。
- 添加截图和短 demo，方便公开分享。

## English Version

### Project Summary

Gengfu is a small browser extension for sending a scheduled queue of prompts into an existing Claude Web conversation.

The original motivation is practical: Claude Pro usage limits refresh on rolling windows, and some refresh windows happen overnight. For simple tasks that do not require repeated human confirmation, the user wanted a way to let Claude continue working after new capacity becomes available.

The product focuses on one narrow job: keep the original conversation alive by sending prepared prompts in sequence.

The name comes from the traditional Chinese night watchman who kept time after dark. It matches the product metaphor: while the user rests, Gengfu wakes up on schedule and delivers the next prompt to Claude.

### Problem Definition

The initial problem sounded like an asynchronous agent continuation problem:

- Claude has limited usage windows.
- Some useful working windows happen while the user is asleep.
- Some tasks are clear enough to continue without human supervision.
- The user wants work to resume when more usage becomes available.

That broader framing suggested task cards, checkpoints, runners, and resume prompts. After discussion, the user clarified a simpler and more concrete need:

- The task already lives in an existing Claude conversation.
- Continuing the task only requires sending another prompt in that same window.
- The user wants a prompt queue, not a full autonomous agent.
- After prompt 1 finishes, prompt 2 should be sent, and so on.

This shifted the project from an agent orchestration system to a prompt queue sender.

### Product Direction

Several routes were considered:

- Keyboard Maestro or AppleScript for Claude Desktop automation.
- Terminal or tmux automation for CLI-based workflows.
- Playwright for Claude Web automation.
- A browser extension for Claude Web.

Keyboard Maestro was a strong low-code option, but it requires a paid tool. The user preferred building a small product directly. That led to the current MVP: a Chrome/Edge Manifest V3 extension that runs on Claude Web pages.

### Key Product Decisions

#### Use Claude Web First

The MVP targets `https://claude.ai/*`.

This keeps the product technically feasible because a browser extension can interact with page DOM, store state, and run inside the active Claude conversation. It does not attempt to control Claude Desktop or terminal windows.

#### Use Prompt Delimiters

Prompts are separated with a line containing only:

```text
---
```

This is simple to author, easy to inspect, and avoids introducing a custom queue file format in the first version.

#### Use a Ready Marker

Each prompt should ask Claude to end with:

```text
STATUS: DONE
READY_FOR_NEXT_PROMPT
```

The extension can then advance early when it sees `READY_FOR_NEXT_PROMPT`. If the marker does not appear, it falls back to a maximum wait time per prompt.

#### Prefer a Small MVP

The first version intentionally avoids advanced features such as:

- Robust generation-state detection.
- Background scheduling through alarms.
- Queue import/export.
- Error recovery workflows.
- Multi-conversation management.

The goal is to validate the workflow before adding complexity.

### Conversation Notes

#### 2026-06-09 - From Token Limits to Prompt Queue

The user described a recurring pain point: Claude Pro usage capacity refreshes on a rolling 5-hour window, and some refresh windows happen overnight. For tasks that are already well defined, the user wanted Claude to continue after new capacity becomes available.

We first framed this as an asynchronous continuation system: tasks would need resumable definitions, checkpoints, and clear completion criteria. That model is useful for larger agent workflows, but it was heavier than the user's actual need.

The user clarified that the existing Claude conversation already contains the task context. The desired mechanism is simply to send prompts into the same conversation at specific times, with a queue that continues from one prompt to the next.

This clarification produced the current product definition: a prompt queue sender for an existing Claude Web conversation.

#### 2026-06-09 - Keyboard Maestro Considered

Keyboard Maestro was discussed as a practical macOS automation solution. It could activate Claude Desktop or a browser window, paste prompts, press send, wait, and repeat.

The user noted that Keyboard Maestro is paid software and preferred to build a small product. This moved the implementation direction toward a browser extension.

#### 2026-06-09 - MVP Generated

The first MVP was generated as a local Chrome/Edge extension. It includes:

- A popup UI for entering prompts.
- A `---` separator format.
- A scheduled start time.
- A maximum wait time per prompt.
- Optional early advancement when `READY_FOR_NEXT_PROMPT` appears.
- Local state stored with `chrome.storage.local`.

The MVP is designed to be loaded through `chrome://extensions` using `Load unpacked`.

#### 2026-06-09 - Renamed to Gengfu

Before publishing the project to GitHub, the user wanted a more memorable and more humanistic name. We discussed options such as "CC 到点上班", "Claude 夜班工", "Night Pilot", "Watchkeeper", and "更夫 Gengfu".

The final choice was "更夫 Gengfu" because it captures the core metaphor of acting on time at night. While the user sleeps, the extension goes on duty and delivers prompts into the original Claude conversation.

### Next Ideas

- Add queue import/export as JSON or Markdown.
- Add a visible run log inside the popup.
- Add a reset index button.
- Add per-prompt wait times.
- Add a safer paused state when `STATUS: BLOCKED` appears.
- Add support for multiple named queues.
- Improve Claude composer and send-button detection.
- Add screenshots and a short demo flow for public sharing.
