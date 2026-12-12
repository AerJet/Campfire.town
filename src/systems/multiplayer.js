import { CONFIG } from "../config.js";

export class Multiplayer {
  constructor(scene) {
    this.scene = scene;
    this.enabled = Boolean(CONFIG.supabase.url && CONFIG.supabase.anonKey);
    this.remote = new Map();
    this.id = crypto.randomUUID();
    if (!this.enabled) return;
    this._init();
  }

  async _init() {
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    this.client = createClient(CONFIG.supabase.url, CONFIG.supabase.anonKey);
    this.channel = this.client.channel("town", { config: { broadcast: { self: false } } });
    this.channel
      .on("broadcast", { event: "pos" }, ({ payload }) => this._draw(payload))
      .subscribe();
    setInterval(() => this.send(), 100);
  }

  send() {
    const p = this.scene.player;
    if (!p || !this.channel) return;
    this.channel.send({ type: "broadcast", event: "pos", payload: { id: this.id, x: p.x, y: p.y } });
  }

  _draw({ id, x, y }) {
    if (id === this.id) return;
    let s = this.remote.get(id);
    if (!s) {
      s = this.scene.add.circle(x, y, 14, 0xd9c9a8);
      this.remote.set(id, s);
    }
    this.scene.tweens.add({ targets: s, x, y, duration: 120 });
  }
}
