export class AudioSystem {
  constructor() {
    this.music = null;
    this.loops = {};
    this.volumes = JSON.parse(localStorage.getItem("campfire_audio_v1") ?? '{"music":0.5,"rain":0.3,"fire":0.3}');
  }

  save() { localStorage.setItem("campfire_audio_v1", JSON.stringify(this.volumes)); }

  async playMusic() {
    if (!this.music) {
      this.music = new Audio("assets/audio/lofi-beat.mp3");
      this.music.loop = true;
      this.music.volume = this.volumes.music;
    }
    try { await this.music.play(); return true; } catch { return false; }
  }
  pauseMusic() { this.music?.pause(); }

  setLoop(name, file, level) {
    this.volumes[name] = level;
    if (level <= 0) { this.loops[name]?.pause(); this.save(); return; }
    if (!this.loops[name]) {
      this.loops[name] = new Audio(`assets/audio/${file}`);
      this.loops[name].loop = true;
    }
    this.loops[name].volume = level;
    this.loops[name].play().catch(() => {});
    this.save();
  }
}
