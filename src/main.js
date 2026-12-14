import { TownScene } from "./scenes/TownScene.js";
import { CafeScene } from "./scenes/CafeScene.js";
import { Pomodoro } from "./systems/pomodoro.js";
import { Tasks } from "./systems/tasks.js";
import { AudioSystem } from "./systems/audio.js";

const game = new Phaser.Game({
  type: Phaser.AUTO,
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  resolution: window.devicePixelRatio || 1,
  parent: "game",
  width: window.innerWidth,
  height: window.innerHeight,
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.NO_CENTER },
  scene: [TownScene, CafeScene],
});

const pomodoro = new Pomodoro({
  onTick: (t) => {
    document.getElementById("timer").textContent = t.display;
    document.getElementById("timerSub").textContent =
      `${t.running ? (t.mode === "focus" ? "FOCUS" : "BREAK") : "READY"} · ${t.minutes}m · 🔥 ${t.cycles}`;
    document.getElementById("startBtn").textContent = t.running ? "Pause" : "Start";
    for (const m of [15, 25, 50]) {
      document.getElementById(`p${m}`).classList.toggle("on", t.minutes === m);
    }
  },
  onComplete: () => {
    const coins = document.getElementById("coins");
    coins.textContent = String(Number(coins.textContent) + 2);
  },
});

const tasks = new Tasks(renderTasks);
renderTasks(tasks.list);
function renderTasks(list) {
  const box = document.getElementById("taskList");
  box.innerHTML = "";
  for (const t of list) {
    const row = document.createElement("div");
    row.className = "task" + (t.done ? " done" : "");
    const cb = document.createElement("button");
    cb.className = "tick";
    cb.textContent = t.done ? "✓" : "";
    cb.onclick = () => tasks.toggle(t.id);
    const label = document.createElement("span");
    label.textContent = t.text;
    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "×";
    del.onclick = () => tasks.remove(t.id);
    row.append(cb, label, del);
    box.appendChild(row);
  }
}

const audio = new AudioSystem();
document.getElementById("playBtn").onclick = async () => {
  const ok = await audio.playMusic();
  if (!ok) document.getElementById("audioHint").textContent = "add assets/audio/lofi-beat.mp3 to tune in";
};

document.getElementById("startBtn").onclick = () => pomodoro.start();
document.getElementById("resetBtn").onclick = () => pomodoro.reset();
for (const m of [15, 25, 50]) {
  document.getElementById(`p${m}`).onclick = () => pomodoro.setPreset(m);
}
document.getElementById("taskAdd").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { tasks.add(e.target.value); e.target.value = ""; }
});
document.getElementById("taskPanelBtn").onclick = () => {
  document.getElementById("taskPanel").classList.toggle("open");
};
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (e.key.toLowerCase() === "t") document.getElementById("taskPanel").classList.toggle("open");
});
window.addEventListener("embers", (e) => {
  const coins = document.getElementById("coins");
  coins.textContent = String(Number(coins.textContent) + (e.detail?.n ?? 1));
});
for (const [id, name, file] of [["volRain", "rain", "rain.mp3"], ["volFire", "fire", "fire.mp3"]]) {
  const el = document.getElementById(id);
  el.value = audio.volumes[name] * 100;
  el.oninput = () => audio.setLoop(name, file, el.value / 100);
}

window.__game = game;
