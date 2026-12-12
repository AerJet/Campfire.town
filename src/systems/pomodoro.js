const KEY = "campfire_pomodoro_v1";

export class Pomodoro {
  constructor({ onTick, onComplete }) {
    this.onTick = onTick;
    this.onComplete = onComplete;
    this.minutes = 25;
    this.secondsLeft = 25 * 60;
    this.running = false;
    this.mode = "focus";
    this.cycles = 0;
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      if (typeof s.secondsLeft === "number") this.secondsLeft = s.secondsLeft;
      if (typeof s.minutes === "number") this.minutes = s.minutes;
    } catch {}
    setInterval(() => this._tick(), 250);
  }

  start() { this.running = !this.running; this.onTick(this); }
  reset() {
    this.running = false;
    this.secondsLeft = this.minutes * 60;
    this._save();
    this.onTick(this);
  }
  setPreset(m) {
    if (this.running) return;
    this.minutes = m;
    this.secondsLeft = m * 60;
    this._save();
    this.onTick(this);
  }

  _tick() {
    if (!this.running) return;
    this.secondsLeft -= 0.25;
    if (this.secondsLeft <= 0) this._complete();
    this._save();
    this.onTick(this);
  }

  _complete() {
    this.running = false;
    if (this.mode === "focus") {
      this.cycles += 1;
      this.mode = "break";
      this.minutes = this.cycles % 4 === 0 ? 15 : 5;
      window.dispatchEvent(new CustomEvent("focus-complete", { detail: { cycles: this.cycles } }));
    } else {
      this.mode = "focus";
      this.minutes = 25;
    }
    this.secondsLeft = this.minutes * 60;
    this.onComplete?.(this);
  }

  _save() {
    localStorage.setItem(KEY, JSON.stringify({ secondsLeft: this.secondsLeft, minutes: this.minutes }));
  }

  get display() {
    const s = Math.max(0, Math.floor(this.secondsLeft));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }
}
