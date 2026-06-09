# 更夫 Gengfu

## 中文简介

更夫 Gengfu 是一个 Chrome/Edge Manifest V3 浏览器插件，用来把一组 prompt 按计划发送到当前打开的 Claude Web 原对话中。

它解决的是一个很具体的问题：当 Claude Pro 的使用额度在半夜恢复，而任务本身已经足够明确、不需要反复人工确认时，可以提前准备 prompt 队列，让“更夫”在指定时间继续向原对话发送下一步指令。

“更夫”是古代夜间按时巡夜报时的人。这个名字对应产品的核心隐喻：你睡下之后，它在夜里到点上班，替你把下一条 prompt 送到 Claude 对话里。

## English Overview

Gengfu is a Chrome/Edge Manifest V3 browser extension that sends a scheduled queue of prompts to the currently open Claude Web conversation.

It addresses a narrow practical workflow: when Claude Pro usage capacity refreshes overnight and the task is already clear enough to continue without repeated human confirmation, the user can prepare a prompt queue and let the extension send follow-up prompts at the scheduled time.

The name comes from the traditional Chinese night watchman who kept time after dark. In this project, Gengfu is the small night-shift helper that delivers the next prompt while you are away.

## 本地安装

1. 打开 Chrome 或 Edge。
2. 进入 `chrome://extensions`。
3. 开启 `Developer mode`。
4. 点击 `Load unpacked`。
5. 选择插件文件夹：`gengfu`。
6. 打开目标 Claude 对话页面：`https://claude.ai`。
7. 点击插件图标，配置 prompt 队列、开始时间和每条最大等待时间。

## Install Locally

1. Open Chrome or Edge.
2. Go to `chrome://extensions`.
3. Enable `Developer mode`.
4. Click `Load unpacked`.
5. Select the extension folder: `gengfu`.
6. Open the target Claude conversation on `https://claude.ai`.
7. Click the extension icon and configure the prompt queue, start time, and max wait per prompt.

## Prompt 队列格式

每条 prompt 之间用单独一行 `---` 分隔。

示例：

```text
请继续完成第 1 步。

完成后请最后单独输出：
STATUS: DONE
READY_FOR_NEXT_PROMPT
---
如果上一轮已经输出 READY_FOR_NEXT_PROMPT，请继续第 2 步。

完成后请最后单独输出：
STATUS: DONE
READY_FOR_NEXT_PROMPT
```

## Prompt Queue Format

Separate prompts with a line containing only `---`.

Example:

```text
Please continue step 1.

At the end, output:
STATUS: DONE
READY_FOR_NEXT_PROMPT
---
If the previous message ended with READY_FOR_NEXT_PROMPT, continue step 2.

At the end, output:
STATUS: DONE
READY_FOR_NEXT_PROMPT
```

## 工作方式

- popup 页面保存 prompt 队列、开始时间、每条最大等待时间和运行状态。
- `content.js` 注入 Claude Web 页面。
- 到达开始时间后，插件会把下一条 prompt 写入可见输入框并点击发送按钮。
- 如果页面出现 `READY_FOR_NEXT_PROMPT`，插件会提前发送下一条。
- 如果没有出现完成标记，插件会在最大等待时间后继续。

## How It Works

- The popup saves prompts, start time, max wait per prompt, and running state.
- `content.js` runs on Claude Web pages.
- When the start time arrives, the extension writes the next prompt into the visible composer and clicks the send button.
- If `READY_FOR_NEXT_PROMPT` appears on the page, the extension advances early.
- If the ready marker does not appear, the extension advances after the max wait expires.

## 项目文档

- [project-story.html](project-story.html)：用可视化页面展示从问题讨论到 MVP 构建的过程。
- [PROJECT_LOG.md](PROJECT_LOG.md)：记录问题定义、产品思考和讨论脉络。
- [CHANGELOG.md](CHANGELOG.md)：记录版本迭代变化。

## Project Notes

- [project-story.html](project-story.html) presents the journey from problem discussion to MVP as a visual product story.
- [PROJECT_LOG.md](PROJECT_LOG.md) records the problem definition, product thinking, and discussion trail.
- [CHANGELOG.md](CHANGELOG.md) records implementation changes by version.

## 注意事项

- Claude 标签页必须保持打开，并停留在目标对话。
- 浏览器和电脑需要保持唤醒。
- Claude Web 的页面结构可能变化，如果发送失败，可以重新加载插件并查看 popup 状态行。
- 当前版本只控制 Claude Web，不控制 Claude Desktop 或 Terminal。

## Notes

- Keep the Claude tab open on the target conversation.
- Keep the browser and computer awake.
- Claude Web DOM may change. If sending fails, reload the extension and inspect the popup status line.
- This extension only controls Claude Web. It does not control Claude Desktop or Terminal.
