const DEFAULT_QUEUE = {
  prompts: [],
  index: 0,
  startAt: "",
  delayMinutes: 30,
  waitForMarker: true,
  running: false,
  lastError: "",
  lastEvent: ""
};

const els = {
  prompts: document.getElementById("prompts"),
  startAt: document.getElementById("startAt"),
  delayMinutes: document.getElementById("delayMinutes"),
  waitForMarker: document.getElementById("waitForMarker"),
  status: document.getElementById("status"),
  save: document.getElementById("save"),
  start: document.getElementById("start"),
  stop: document.getElementById("stop")
};

function splitPrompts(raw) {
  return raw
    .split(/\n---\n/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

function joinPrompts(prompts) {
  return prompts.join("\n---\n");
}

async function loadQueue() {
  const { queue } = await chrome.storage.local.get("queue");
  return { ...DEFAULT_QUEUE, ...(queue || {}) };
}

async function saveQueue(queue) {
  await chrome.storage.local.set({ queue });
}

function renderStatus(queue) {
  const total = queue.prompts.length;
  const current = Math.min(queue.index + 1, total);
  const state = queue.running ? "Running" : "Stopped";
  const progress = total ? `${current}/${total}` : "0/0";
  const error = queue.lastError ? ` | Error: ${queue.lastError}` : "";
  const event = queue.lastEvent ? ` | ${queue.lastEvent}` : "";
  els.status.textContent = `${state} | ${progress}${event}${error}`;
}

async function hydrate() {
  const queue = await loadQueue();
  els.prompts.value = joinPrompts(queue.prompts);
  els.startAt.value = queue.startAt || "";
  els.delayMinutes.value = String(queue.delayMinutes || 30);
  els.waitForMarker.checked = queue.waitForMarker !== false;
  renderStatus(queue);
}

function readForm(existing) {
  const prompts = splitPrompts(els.prompts.value);
  return {
    ...DEFAULT_QUEUE,
    ...existing,
    prompts,
    startAt: els.startAt.value,
    delayMinutes: Math.max(1, Number(els.delayMinutes.value || 30)),
    waitForMarker: els.waitForMarker.checked,
    lastError: "",
    lastEvent: "Saved"
  };
}

els.save.addEventListener("click", async () => {
  const existing = await loadQueue();
  const queue = readForm(existing);
  await saveQueue(queue);
  renderStatus(queue);
});

els.start.addEventListener("click", async () => {
  const existing = await loadQueue();
  const queue = {
    ...readForm(existing),
    running: true,
    index: Math.min(existing.index || 0, splitPrompts(els.prompts.value).length),
    lastEvent: "Started"
  };
  await saveQueue(queue);
  renderStatus(queue);
});

els.stop.addEventListener("click", async () => {
  const existing = await loadQueue();
  const queue = {
    ...existing,
    running: false,
    lastEvent: "Stopped by user"
  };
  await saveQueue(queue);
  renderStatus(queue);
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes.queue?.newValue) {
    renderStatus({ ...DEFAULT_QUEUE, ...changes.queue.newValue });
  }
});

hydrate();
