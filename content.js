const READY_MARKER = "READY_FOR_NEXT_PROMPT";
const TICK_MS = 5000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getQueue() {
  const { queue } = await chrome.storage.local.get("queue");
  return queue || null;
}

async function setQueue(queue) {
  await chrome.storage.local.set({ queue });
}

async function updateQueue(patch) {
  const queue = await getQueue();
  if (!queue) return null;
  const next = { ...queue, ...patch };
  await setQueue(next);
  return next;
}

function findComposer() {
  const visibleTextareas = Array.from(document.querySelectorAll("textarea"))
    .filter((node) => node.offsetParent !== null && !node.disabled && !node.readOnly);

  if (visibleTextareas.length) {
    return visibleTextareas[visibleTextareas.length - 1];
  }

  const editables = Array.from(document.querySelectorAll('[contenteditable="true"]'))
    .filter((node) => node.offsetParent !== null);

  return editables[editables.length - 1] || null;
}

function findSendButton() {
  const buttons = Array.from(document.querySelectorAll("button"))
    .filter((button) => button.offsetParent !== null && !button.disabled);

  const byLabel = buttons.find((button) => {
    const label = [
      button.getAttribute("aria-label"),
      button.getAttribute("title"),
      button.textContent
    ].filter(Boolean).join(" ").toLowerCase();

    return label.includes("send")
      || label.includes("发送")
      || label.includes("submit");
  });

  if (byLabel) return byLabel;

  return buttons.find((button) => {
    const svg = button.querySelector("svg");
    const rect = button.getBoundingClientRect();
    return svg && rect.width <= 64 && rect.height <= 64;
  }) || null;
}

function setNativeValue(element, value) {
  const prototype = Object.getPrototypeOf(element);
  const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");

  if (descriptor?.set) {
    descriptor.set.call(element, value);
  } else {
    element.value = value;
  }
}

async function writeComposer(composer, text) {
  composer.focus();

  if (composer.tagName === "TEXTAREA" || composer.tagName === "INPUT") {
    setNativeValue(composer, text);
    composer.dispatchEvent(new Event("input", { bubbles: true }));
    composer.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }

  const data = new DataTransfer();
  data.setData("text/plain", text);
  composer.dispatchEvent(new ClipboardEvent("paste", {
    bubbles: true,
    cancelable: true,
    clipboardData: data
  }));

  if (!composer.innerText.includes(text.slice(0, 20))) {
    composer.textContent = text;
    composer.dispatchEvent(new InputEvent("input", {
      bubbles: true,
      inputType: "insertText",
      data: text
    }));
  }
}

async function sendPrompt(text) {
  const composer = findComposer();
  if (!composer) throw new Error("Composer not found");

  await writeComposer(composer, text);
  await sleep(800);

  const sendButton = findSendButton();
  if (!sendButton) throw new Error("Send button not found");

  sendButton.click();
}

function readyMarkerCount() {
  const text = document.body?.innerText || "";
  return text.split(READY_MARKER).length - 1;
}

async function waitForReadyOrTimeout(delayMinutes, initialMarkerCount, waitForMarker) {
  const timeoutMs = Math.max(1, Number(delayMinutes || 30)) * 60 * 1000;
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    const queue = await getQueue();
    if (!queue?.running) return "stopped";

    if (waitForMarker && readyMarkerCount() > initialMarkerCount) {
      return "marker";
    }

    await sleep(TICK_MS);
  }

  return "timeout";
}

async function runOne(queue) {
  if (!queue.prompts?.length || queue.index >= queue.prompts.length) {
    await setQueue({
      ...queue,
      running: false,
      lastEvent: "Finished",
      lastError: ""
    });
    return;
  }

  const prompt = queue.prompts[queue.index];
  const initialMarkerCount = readyMarkerCount();

  await updateQueue({
    lastEvent: `Sending ${queue.index + 1}/${queue.prompts.length}`,
    lastError: ""
  });

  await sendPrompt(prompt);

  const afterSend = await updateQueue({
    index: queue.index + 1,
    lastEvent: `Waiting after ${queue.index + 1}/${queue.prompts.length}`,
    lastError: ""
  });

  const reason = await waitForReadyOrTimeout(
    afterSend.delayMinutes,
    initialMarkerCount,
    afterSend.waitForMarker !== false
  );

  const latest = await getQueue();
  if (!latest?.running) return;

  await updateQueue({
    lastEvent: reason === "marker" ? "Ready marker found" : `Waited ${latest.delayMinutes || 30}m`,
    lastError: ""
  });
}

async function runner() {
  while (true) {
    try {
      const queue = await getQueue();

      if (!queue?.running) {
        await sleep(TICK_MS);
        continue;
      }

      if (queue.startAt) {
        const startTime = new Date(queue.startAt).getTime();
        if (!Number.isNaN(startTime) && Date.now() < startTime) {
          await sleep(TICK_MS);
          continue;
        }
      }

      await runOne(queue);
    } catch (error) {
      await updateQueue({
        running: false,
        lastEvent: "Stopped after error",
        lastError: error?.message || String(error)
      });
      await sleep(TICK_MS);
    }
  }
}

runner();
