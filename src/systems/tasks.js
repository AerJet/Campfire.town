const KEY = "campfire_tasks_v1";

export class Tasks {
  constructor(onChange) {
    this.onChange = onChange;
    try { this.list = JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { this.list = []; }
  }
  _save() { localStorage.setItem(KEY, JSON.stringify(this.list)); this.onChange(this.list); }
  add(text) {
    if (!text.trim()) return;
    this.list.push({ id: crypto.randomUUID(), text: text.trim(), done: false });
    this._save();
  }
  toggle(id) {
    const t = this.list.find((x) => x.id === id);
    if (t) t.done = !t.done;
    this._save();
  }
  remove(id) {
    this.list = this.list.filter((x) => x.id !== id);
    this._save();
  }
}
