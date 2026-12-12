import Phaser from "https://cdn.jsdelivr.net/npm/phaser@3.85.2/dist/phaser.esm.js";
import { PALETTE as P, WORLD, PLAYER_SPEED } from "../config.js";

export class TownScene extends Phaser.Scene {
  constructor() { super("town"); }

  create() {
    this.cameras.main.setBounds(0, 0, WORLD.w, WORLD.h);
    this.cameras.main.setBackgroundColor(P.skyMid);
    this.cameras.main.setZoom(WORLD.zoom);
    this.cameras.main.roundPixels = true;

    this._duskSky();
    this._island();
    this._paths();
    this._fire();
    this._tower();
    this._cottages();
    this._lanterns();
    this._nature();
    this._fireflies();
    this._player();
    this._fog();
    this._wireFocus();

    this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,LEFT,DOWN,RIGHT");
    this.input.on("pointerdown", (ptr) => {
      this.target = { x: ptr.worldX, y: ptr.worldY };
    });
    this.clickMarker = this.add.circle(0, 0, 7, P.glow, 0.5).setVisible(false).setDepth(3);
  }

  _duskSky() {
    const g = this.add.graphics().setDepth(-20);
    for (let i = 0; i < 60; i++) {
      const t = i / 59;
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(P.skyTop),
        Phaser.Display.Color.ValueToColor(P.skyHorizon), 59, i);
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
      g.fillRect(-200, (WORLD.h / WORLD.zoom) * t - 400, WORLD.w + 400, (WORLD.h / WORLD.zoom) / 59 + 2);
    }
  }

  _island() {
    const g = this.add.graphics().setDepth(0);
    const cx = WORLD.w / 2, cy = WORLD.h / 2;
    g.fillStyle(P.water, 1);
    g.fillEllipse(cx, cy + 30, WORLD.w - 60, WORLD.h - 60);
    g.fillStyle(P.waterHi, 0.5);
    g.fillEllipse(cx - 120, cy - 60, 260, 90);
    g.fillStyle(P.pathShadow, 1);
    g.fillEllipse(cx, cy, WORLD.w - 260, WORLD.h - 280);
    g.fillStyle(P.grass, 1);
    g.fillEllipse(cx, cy, WORLD.w - 300, WORLD.h - 320);
    g.fillStyle(P.grassHi, 0.7);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      g.fillCircle(cx + Math.cos(a) * (300 + (i % 4) * 40), cy + Math.sin(a) * (200 + (i % 3) * 30), 14 + (i % 5) * 6);
    }
  }

  _paths() {
    const g = this.add.graphics().setDepth(1);
    const cx = WORLD.w / 2, cy = WORLD.h / 2;
    const ribbon = (pts, w) => {
      g.lineStyle(w, P.pathShadow, 1);
      g.strokePoints(pts, false);
      g.lineStyle(w - 8, P.path, 1);
      g.strokePoints(pts, false);
    };
    ribbon([new Phaser.Math.Vector2(cx, cy), new Phaser.Math.Vector2(cx - 180, cy - 40), new Phaser.Math.Vector2(cx - 330, cy - 140)], 46);
    ribbon([new Phaser.Math.Vector2(cx, cy), new Phaser.Math.Vector2(cx + 170, cy - 30), new Phaser.Math.Vector2(cx + 320, cy - 160)], 46);
    ribbon([new Phaser.Math.Vector2(cx, cy), new Phaser.Math.Vector2(cx + 60, cy + 140), new Phaser.Math.Vector2(cx + 40, cy + 260)], 42);
    ribbon([new Phaser.Math.Vector2(cx - 100, cy), new Phaser.Math.Vector2(cx - 60, cy + 200), new Phaser.Math.Vector2(cx + 200, cy + 250)], 40);
  }

  _fire() {
    const cx = WORLD.w / 2, cy = WORLD.h / 2;
    const stones = this.add.graphics().setDepth(4);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      stones.fillStyle(P.cobbleShadow, 1);
      stones.fillEllipse(cx + Math.cos(a) * 34, cy + Math.sin(a) * 20, 20, 14);
      stones.fillStyle(P.cobble, 1);
      stones.fillEllipse(cx + Math.cos(a) * 34 - 2, cy + Math.sin(a) * 20 - 2, 15, 10);
    }
    for (const [dx, dy, rot] of [[-46, 16, -0.3], [46, 18, 0.25], [0, 30, 0]]) {
      const log = this.add.rectangle(cx + dx, cy + dy, 52, 14, P.wood).setDepth(4).setRotation(rot);
      log.setStrokeStyle(2, P.ink, 0.4);
    }
    this.glow = this.add.circle(cx, cy - 8, 90, P.glow, 0.16).setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
    this.flameOuter = this.add.ellipse(cx, cy - 6, 40, 56, P.ember).setDepth(5);
    this.flameMid = this.add.ellipse(cx, cy - 2, 26, 40, P.flameMid).setDepth(5);
    this.flameCore = this.add.ellipse(cx, cy + 2, 14, 24, P.flameCore).setDepth(5);
    this.tweens.add({ targets: [this.flameOuter, this.flameMid, this.flameCore], scaleY: { from: 1, to: 1.14 }, scaleX: { from: 1, to: 0.94 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: this.glow, alpha: { from: 0.12, to: 0.22 }, duration: 1300, yoyo: true, repeat: -1 });
  }

  _tower() {
    const cx = WORLD.w / 2 - 330, cy = WORLD.h / 2 - 140;
    const g = this.add.container(cx, cy).setDepth(6);
    const body = this.add.graphics();
    body.fillStyle(P.wallStone, 1);
    body.fillRoundedRect(-26, -150, 52, 150, 20);
    body.fillStyle(P.ink, 0.12);
    body.fillRoundedRect(8, -150, 18, 150, 12);
    body.fillStyle(P.roofTerracotta, 1);
    body.fillEllipse(0, -158, 72, 34);
    for (const wy of [-40, -95]) {
      body.fillStyle(P.glow, 1);
      body.fillCircle(0, wy, 9);
    }
    g.add(body);
    this.beacon = this.add.graphics().setDepth(6).setPosition(cx, cy - 150);
    this.beacon.fillStyle(P.glow, 0.35);
    this.beacon.fillTriangle(0, 0, 210, -26, 210, 26);
    this.beacon.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: this.beacon, angle: 360, duration: 8000, repeat: -1 });
  }

  _cottages() {
    const specs = [
      { x: WORLD.w / 2 - 330, y: WORLD.h / 2 - 40, roof: P.roofOchre, smoke: false },
      { x: WORLD.w / 2 + 320, y: WORLD.h / 2 - 110, roof: P.roofTerracotta, smoke: true },
      { x: WORLD.w / 2 + 40, y: WORLD.h / 2 + 270, roof: P.roofTerracotta, smoke: false },
    ];
    this.smokes = [];
    for (const s of specs) {
      const g = this.add.container(s.x, s.y).setDepth(6);
      const b = this.add.graphics();
      b.fillStyle(P.wallCream, 1);
      b.fillRoundedRect(-46, -70, 92, 70, 16);
      b.fillStyle(P.ink, 0.1);
      b.fillRoundedRect(20, -70, 26, 70, 10);
      b.fillStyle(s.roof, 1);
      b.fillEllipse(0, -76, 118, 48);
      b.fillStyle(P.glow, 1);
      b.fillCircle(-14, -32, 11);
      b.lineStyle(3, P.wood, 1);
      b.strokeCircle(-14, -32, 11);
      b.fillStyle(P.wood, 1);
      b.fillRoundedRect(12, -40, 22, 40, 9);
      g.add(b);
      if (s.smoke) {
        const sm = this.add.ellipse(s.x + 24, s.y - 108, 16, 10, 0xf5efe6, 0.22).setDepth(7);
        this.tweens.add({ targets: sm, y: s.y - 190, alpha: 0, scaleX: 2.2, duration: 3400, repeat: -1, delay: Phaser.Math.Between(0, 1500), onRepeat: () => { sm.y = s.y - 108; sm.alpha = 0.22; sm.scaleX = 1; } });
        this.smokes.push(sm);
      }
    }
  }

  _lanterns() {
    const spots = [
      [WORLD.w / 2 - 120, WORLD.h / 2 - 12], [WORLD.w / 2 + 110, WORLD.h / 2 - 8],
      [WORLD.w / 2 + 50, WORLD.h / 2 + 130], [WORLD.w / 2 - 250, WORLD.h / 2 - 70],
      [WORLD.w / 2 + 240, WORLD.h / 2 - 70],
    ];
    for (const [x, y] of spots) {
      const g = this.add.graphics().setDepth(5);
      g.fillStyle(P.ink, 0.18);
      g.fillEllipse(x + 3, y + 4, 18, 7);
      g.fillStyle(P.wood, 1);
      g.fillRoundedRect(x - 3, y - 52, 6, 52, 3);
      g.fillStyle(P.glow, 1);
      g.fillCircle(x, y - 58, 9);
      const pool = this.add.ellipse(x, y + 4, 70, 26, P.glow, 0.14).setDepth(1).setBlendMode(Phaser.BlendModes.ADD);
      const orb = this.add.circle(x, y - 58, 18, P.glow, 0.14).setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: orb, alpha: { from: 0.1, to: 0.2 }, duration: 1100 + Math.random() * 800, yoyo: true, repeat: -1 });
    }
  }

  _nature() {
    const trees = [
      [WORLD.w / 2 - 480, WORLD.h / 2 + 120, 1], [WORLD.w / 2 + 470, WORLD.h / 2 + 60, 0.85],
      [WORLD.w / 2 - 420, WORLD.h / 2 - 220, 0.9], [WORLD.w / 2 + 430, WORLD.h / 2 + 180, 1.1],
      [WORLD.w / 2 - 160, WORLD.h / 2 + 240, 0.8],
    ];
    for (const [x, y, s] of trees) {
      const g = this.add.graphics().setDepth(5);
      g.fillStyle(P.ink, 0.14);
      g.fillEllipse(x + 4 * s, y + 4 * s, 44 * s, 14 * s);
      g.fillStyle(P.wood, 1);
      g.fillRoundedRect(x - 4 * s, y - 30 * s, 8 * s, 32 * s, 3 * s);
      g.fillStyle(P.grass, 1);
      g.fillCircle(x - 14 * s, y - 40 * s, 20 * s);
      g.fillCircle(x + 15 * s, y - 42 * s, 17 * s);
      g.fillCircle(x, y - 58 * s, 22 * s);
      g.fillStyle(P.grassHi, 0.85);
      g.fillCircle(x - 6 * s, y - 60 * s, 13 * s);
      g.fillCircle(x + 9 * s, y - 48 * s, 10 * s);
    }
    const mush = this.add.graphics().setDepth(4);
    for (const [x, y] of [[WORLD.w / 2 - 300, WORLD.h / 2 - 190], [WORLD.w / 2 - 280, WORLD.h / 2 - 170], [WORLD.w / 2 - 320, WORLD.h / 2 - 165]]) {
      mush.fillStyle(P.mushroom, 0.9);
      mush.fillEllipse(x, y - 5, 12, 8);
      mush.fillStyle(0xf5efe6, 0.8);
      mush.fillRoundedRect(x - 1.5, y - 4, 3, 5, 1.5);
    }
    const mGlow = this.add.circle(WORLD.w / 2 - 300, WORLD.h / 2 - 178, 26, P.mushroom, 0.12).setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
  }

  _fireflies() {
    this.flies = [];
    for (let i = 0; i < 14; i++) {
      const f = this.add.circle(
        WORLD.w / 2 + Phaser.Math.Between(-420, 420),
        WORLD.h / 2 + Phaser.Math.Between(-260, 260),
        2.4, P.glow, 0.9
      ).setDepth(8).setBlendMode(Phaser.BlendModes.ADD);
      f.baseX = f.x; f.baseY = f.y;
      f.seed = Math.random() * 100;
      this.flies.push(f);
    }
  }

  _player() {
    const cx = WORLD.w / 2, cy = WORLD.h / 2 + 60;
    this.player = this.add.container(cx, cy).setDepth(10);
    const body = this.add.graphics();
    body.fillStyle(P.ink, 0.18);
    body.fillEllipse(0, 4, 30, 11);
    body.fillStyle(P.wallCream, 1);
    body.fillRoundedRect(-13, -34, 26, 36, 12);
    body.fillStyle(P.roofTerracotta, 1);
    body.fillEllipse(0, -34, 30, 18);
    body.fillStyle(P.ink, 1);
    body.fillCircle(-5, -18, 2.4);
    body.fillCircle(5, -18, 2.4);
    body.fillStyle(P.ember, 0.9);
    body.fillRoundedRect(-4, -10, 8, 3, 1.5);
    this.player.add(body);
    this.playerBody = body;
    this.cameras.main.startFollow(this.player, true, 0.09, 0.09);
    this.tweens.add({ targets: body, scaleY: { from: 1, to: 1.04 }, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    try { this.mp = new Multiplayer(this); } catch {}
  }

  _fog() {
    const g = this.add.graphics().setDepth(19);
    g.fillStyle(P.fog, 0.16);
    g.fillEllipse(WORLD.w / 2, WORLD.h / 2 + 320, WORLD.w - 200, 220);
    g.fillEllipse(WORLD.w / 2 - 380, WORLD.h / 2 - 320, 420, 130);
    g.fillEllipse(WORLD.w / 2 + 420, WORLD.h / 2 - 280, 380, 120);
  }

  _wireFocus() {
    window.addEventListener("focus-complete", () => {
      this.glow.setScale(1.6);
      this.tweens.add({ targets: this.glow, scale: 1, duration: 1800, ease: "Cubic.easeOut" });
      this.cameras.main.shake(240, 0.004);
    });
  }

  update(time, delta) {
    const p = this.player;
    let vx = 0, vy = 0;
    if (this.keys.A.isDown || this.keys.LEFT.isDown) vx -= 1;
    if (this.keys.D.isDown || this.keys.RIGHT.isDown) vx += 1;
    if (this.keys.W.isDown || this.keys.UP.isDown) vy -= 1;
    if (this.keys.S.isDown || this.keys.DOWN.isDown) vy += 1;
    if (vx === 0 && vy === 0 && this.target) {
      const d = Phaser.Math.Distance.Between(p.x, p.y, this.target.x, this.target.y);
      if (d < 8) { this.target = null; this.clickMarker.setVisible(false); }
      else { vx = (this.target.x - p.x) / d; vy = (this.target.y - p.y) / d; }
    } else if (this.target) {
      this.target = null;
      this.clickMarker.setVisible(false);
    }
    if (vx || vy) {
      const len = Math.hypot(vx, vy);
      p.x = Phaser.Math.Clamp(p.x + (vx / len) * PLAYER_SPEED * (delta / 1000), 220, WORLD.w - 220);
      p.y = Phaser.Math.Clamp(p.y + (vy / len) * PLAYER_SPEED * (delta / 1000), 160, WORLD.h - 160);
      this.clickMarker.setVisible(false);
    }
    for (const f of this.flies) {
      f.x = f.baseX + Math.sin(time / 1400 + f.seed) * 26;
      f.y = f.baseY + Math.cos(time / 1900 + f.seed * 1.7) * 18;
      f.alpha = 0.35 + Math.sin(time / 700 + f.seed) * 0.3;
    }
  }
}
