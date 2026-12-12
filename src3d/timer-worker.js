let endAt = null;
let running = false;

onmessage = (e) => {
  const m = e.data;
  if (m.type === "start") { endAt = m.endAt; running = true; }
  else if (m.type === "pause") { running = false; }
  else if (m.type === "reset") { running = false; endAt = null; }
};

setInterval(() => {
  if (!running || endAt == null) return;
  const remain = Math.max(0, endAt - Date.now());
  postMessage({ type: "tick", remain });
  if (remain <= 0) {
    running = false;
    postMessage({ type: "done" });
  }
}, 250);
