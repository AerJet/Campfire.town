const LS = {
  pomo: "campfire_pomodoro_v1",
  tasks: "campfire_tasks_v1",
  embers: "campfire_embers_v1",
};

const load = (k, d) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
};
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const $ = (id) => document.getElementById(id);

const PRESETS = [15, 25, 50];
const BREAK_MIN = 5;

export function initHUD(audio) {
  const state = load(LS.pomo, {
    mode: "focus", cycle: 1, minutes: 25, endAt: null, remainMs: 25 * 60000, running: false,
  });
  let embers = load(LS.embers, 0);
  let tasks = load(LS.tasks, []);

  const worker = new Worker("src3d/timer-worker.js");
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === "done") {
      state.running = false;
      state.endAt = null;
      state.remainMs = 0;
      audio.chime();
      if (state.mode === "focus") {
        embers += 1;
        save(LS.embers, embers);
        state.mode = "break";
        state.minutes = BREAK_MIN;
        state.cycle += 1;
      } else {
        state.mode = "focus";
      }
      state.remainMs = state.minutes * 60000;
      persist();
      renderAll();
    }
  };

  const persist = () => save(LS.pomo, state);

  const remainNow = () => {
    if (state.running && state.endAt != null) return Math.max(0, state.endAt - Date.now());
    return state.remainMs;
  };

  const fmt = (ms) => {
    const s = Math.ceil(ms / 1000);
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  };

  function start() {
    audio.resume();
    state.endAt = Date.now() + state.remainMs;
    state.running = true;
    worker.postMessage({ type: "start", endAt: state.endAt });
    persist();
    renderAll();
  }
  function pause() {
    state.remainMs = remainNow();
    state.running = false;
    state.endAt = null;
    worker.postMessage({ type: "pause" });
    persist();
    renderAll();
  }
  function reset() {
    state.running = false;
    state.endAt = null;
    state.remainMs = state.minutes * 60000;
    worker.postMessage({ type: "reset" });
    persist();
    renderAll();
  }
  function setPreset(min) {
    state.mode = "focus";
    state.minutes = min;
    state.remainMs = min * 60000;
    state.running = false;
    state.endAt = null;
    worker.postMessage({ type: "reset" });
    persist();
    renderAll();
  }

  const pill = $("timerPill");
  const timeEl = $("timerTime");
  const subEl = $("timerSub");
  const panel = $("timerPanel");

  function renderAll() {
    timeEl.textContent = fmt(remainNow());
    subEl.textContent = (state.mode === "focus" ? "FOCUS" : "BREAK") + " • Cycle " + state.cycle + "/" + 4;
    document.querySelectorAll(".preset-btn").forEach((b) => {
      b.classList.toggle("on", Number(b.dataset.min) === state.minutes && state.mode === "focus");
    });
    $("btnStart").textContent = state.running ? "Pause" : "Start";
    $("emberCount").textContent = embers;
    renderTasks();
  }

  pill.addEventListener("click", (e) => {
    if (e.target.closest("#timerPanel")) return;
    panel.classList.toggle("open");
  });
  $("btnStart").addEventListener("click", () => (state.running ? pause() : start()));
  $("btnReset").addEventListener("click", reset);
  document.querySelectorAll(".preset-btn").forEach((b) =>
    b.addEventListener("click", () => setPreset(Number(b.dataset.min))));

  const tasksList = $("tasksList");
  const taskInput = $("taskInput");
  function renderTasks() {
    tasksList.innerHTML = "";
    tasks.forEach((t, i) => {
      const li = document.createElement("li");
      li.className = t.done ? "done" : "";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = t.done;
      cb.addEventListener("change", () => { t.done = cb.checked; save(LS.tasks, tasks); renderTasks(); });
      const span = document.createElement("span");
      span.textContent = t.text;
      span.addEventListener("click", () => { t.done = !t.done; save(LS.tasks, tasks); renderTasks(); });
      const del = document.createElement("button");
      del.textContent = "×";
      del.className = "del";
      del.addEventListener("click", () => { tasks.splice(i, 1); save(LS.tasks, tasks); renderTasks(); });
      li.append(cb, span, del);
      tasksList.appendChild(li);
    });
    const open = tasks.filter((t) => !t.done).length;
    $("taskCount").textContent = open;
    $("tasksPill").classList.toggle("all-done", open === 0 && tasks.length > 0);
  }
  taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && taskInput.value.trim()) {
      tasks.push({ text: taskInput.value.trim(), done: false });
      taskInput.value = "";
      save(LS.tasks, tasks);
      renderTasks();
    }
  });
  $("tasksPill").addEventListener("click", (e) => {
    if (e.target.closest("#tasksPanel")) return;
    $("tasksPanel").classList.toggle("open");
  });

  const audioPanel = $("audioPanel");
  $("audioPill").addEventListener("click", (e) => {
    if (e.target.closest("#audioPanel")) return;
    audioPanel.classList.toggle("open");
    audio.resume();
  });
  for (const [id, kind] of [["volMaster", "master"], ["volFire", "fire"], ["volLofi", "lofi"]]) {
    const el = $(id);
    el.value = audio.vol[kind] * 100;
    el.addEventListener("input", () => {
      audio.resume();
      audio.setVol(kind, Number(el.value) / 100);
    });
  }

  let tasksOpen = false;
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key.toLowerCase() === "t") {
      tasksOpen = !tasksOpen;
      $("tasksPanel").classList.toggle("open", tasksOpen);
    }
  });

  window.addEventListener("visibilitychange", () => renderAll());

  renderAll();
  setInterval(() => {
    timeEl.textContent = fmt(remainNow());
  }, 500);

  return { tick: renderTimeFast };
  function renderTimeFast() {
    timeEl.textContent = fmt(remainNow());
  }
}
