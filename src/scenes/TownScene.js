import { PALETTE as P, WORLD, PLAYER_SPEED, CAFE } from "../config.js";
import { Multiplayer } from "../systems/multiplayer.js";

const T = 16;
const q = (v) => Math.round(v / 2) * 2;
const hex = (n) => "#" + n.toString(16).padStart(6, "0");

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class TownScene extends Phaser.Scene {
  constructor() { super("town"); }

  init(data) { this.spawnAt = data && data.x != null ? data : null; }

  create() {
    this.islandCX = WORLD.w / 2;
    this.islandCY = WORLD.h / 2;
    this.islandRX = (WORLD.w - 360) / 2;
    this.islandRY = (WORLD.h - 360) / 2;

    this.cameras.main.setBounds(0, 0, WORLD.w, WORLD.h);
    this.cameras.main.setBackgroundColor(P.waterDeep);
    this.cameras.main.setZoom(WORLD.zoom);
    this.cameras.main.roundPixels = true;

    this._buildTiles();
    this._water();
    this._island();
    this._foam();
    this._paths();
    this._fire();
    this._tower();
    this._cottages();
    this._cafe();
    this._lanterns();
    this._nature();
    this._fireflies();
    this._player();
    this._fog();
    this._wireFocus();

    this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,LEFT,DOWN,RIGHT");
    this.keyE = this.input.keyboard.addKey("E");
    this.input.on("pointerdown", (ptr) => {
      this.target = { x: ptr.worldX, y: ptr.worldY };
    });
    this.clickMarker = this.add.circle(0, 0, 6, P.glow, 0.5).setVisible(false).setDepth(1300);
  }

  _buildTiles() {
    const mk = (key, draw) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      const tex = this.textures.createCanvas(key, T, T);
      const ctx = tex.getContext();
      draw(ctx);
      tex.refresh();
    };
    const speckle = (ctx, color, count, seed, w = 1, h = 1) => {
      const rnd = mulberry32(seed);
      ctx.fillStyle = hex(color);
      for (let i = 0; i < count; i++) ctx.fillRect((rnd() * T) | 0, (rnd() * T) | 0, w, h);
    };

    mk("t_water", (ctx) => {
      ctx.fillStyle = hex(P.water); ctx.fillRect(0, 0, T, T);
      ctx.fillStyle = hex(P.waterHi);
      ctx.fillRect(2, 4, 4, 1); ctx.fillRect(3, 5, 2, 1);
      ctx.fillRect(10, 11, 4, 1); ctx.fillRect(11, 12, 2, 1);
    });
    mk("t_grass0", (ctx) => {
      ctx.fillStyle = hex(P.grass); ctx.fillRect(0, 0, T, T);
      speckle(ctx, P.grassHi, 9, 11);
      speckle(ctx, P.grassLo, 6, 22);
    });
    mk("t_grass1", (ctx) => {
      ctx.fillStyle = hex(P.grass); ctx.fillRect(0, 0, T, T);
      ctx.fillStyle = hex(P.grassHi);
      ctx.fillRect(4, 5, 6, 4); ctx.fillRect(5, 4, 4, 6); ctx.fillRect(6, 9, 3, 2);
      speckle(ctx, P.grassLo, 4, 33);
    });
    mk("t_grass2", (ctx) => {
      ctx.fillStyle = hex(P.grass); ctx.fillRect(0, 0, T, T);
      ctx.fillStyle = hex(P.grassLo);
      ctx.fillRect(6, 6, 6, 5); ctx.fillRect(7, 5, 4, 7);
      speckle(ctx, P.grassHi, 5, 44);
    });
    mk("t_sand", (ctx) => {
      ctx.fillStyle = hex(P.sand); ctx.fillRect(0, 0, T, T);
      speckle(ctx, P.sandHi, 7, 55);
      speckle(ctx, P.sandLo, 5, 66);
    });
    mk("t_path", (ctx) => {
      ctx.fillStyle = hex(P.path); ctx.fillRect(0, 0, T, T);
      speckle(ctx, P.sandHi, 6, 77);
      speckle(ctx, P.pathShadow, 5, 88, 2, 1);
    });
    mk("t_cobble", (ctx) => {
      ctx.fillStyle = hex(P.cobbleShadow); ctx.fillRect(0, 0, T, T);
      for (const [sx, sy] of [[0, 0], [8, 0], [0, 8], [8, 8]]) {
        ctx.fillStyle = hex(P.cobble); ctx.fillRect(sx + 1, sy + 1, 6, 6);
        ctx.fillStyle = hex(P.cobbleHi); ctx.fillRect(sx + 1, sy + 1, 3, 2);
      }
    });
    mk("t_flower", (ctx) => {
      ctx.fillStyle = hex(P.glow);
      ctx.fillRect(7, 5, 2, 2); ctx.fillRect(5, 7, 2, 2); ctx.fillRect(9, 7, 2, 2); ctx.fillRect(7, 9, 2, 2);
      ctx.fillStyle = hex(P.ember); ctx.fillRect(7, 7, 2, 2);
    });
    mk("t_mush", (ctx) => {
      ctx.fillStyle = hex(P.mushroom);
      ctx.fillRect(5, 7, 6, 3); ctx.fillRect(6, 6, 4, 1);
      ctx.fillStyle = hex(0xf5efe6); ctx.fillRect(7, 10, 2, 3);
      ctx.fillStyle = hex(0xf5efe6); ctx.fillRect(6, 7, 1, 1);
    });
    mk("t_tuft", (ctx) => {
      ctx.fillStyle = hex(P.grassHi);
      ctx.fillRect(4, 9, 1, 4); ctx.fillRect(7, 7, 1, 6); ctx.fillRect(10, 10, 1, 3);
    });
  }

  _water() {
    this.waterTS = this.add.tileSprite(0, 0, WORLD.w, WORLD.h, "t_water").setOrigin(0).setDepth(0);
  }

  _island() {
    const cx = this.islandCX, cy = this.islandCY;
    const rx = this.islandRX, ry = this.islandRY;
    const cols = Math.ceil(WORLD.w / T), rows = Math.ceil(WORLD.h / T);
    const rnd = mulberry32(77);
    this.bGrass = [
      this.add.blitter(0, 0, "t_grass0").setDepth(1),
      this.add.blitter(0, 0, "t_grass1").setDepth(1),
      this.add.blitter(0, 0, "t_grass2").setDepth(1),
    ];
    this.bSand = this.add.blitter(0, 0, "t_sand").setDepth(1);
    this.bTuft = this.add.blitter(0, 0, "t_tuft").setDepth(3);
    this.bFlower = this.add.blitter(0, 0, "t_flower").setDepth(3);
    this.bMush = this.add.blitter(0, 0, "t_mush").setDepth(3);

    const blobs = [];
    for (let i = 0; i < 26; i++) blobs.push({ x: rnd() * 1.6 - 0.8, y: rnd() * 1.6 - 0.8, r: 0.05 + rnd() * 0.09 });
    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        const px = tx * T + T / 2, py = ty * T + T / 2;
        const nx = (px - cx) / rx, ny = (py - cy) / ry;
        const r = Math.hypot(nx, ny);
        const ang = Math.atan2(ny, nx);
        const inner = 0.97 + 0.03 * Math.sin(ang * 3 + 1.3) + 0.02 * Math.sin(ang * 7 + 0.5);
        if (r >= inner + 0.09) continue;
        if (r >= inner) { this.bSand.create(tx * T, ty * T); continue; }
        let variant = 0;
        for (const b of blobs) {
          if (Math.hypot(nx - b.x, ny - b.y) < b.r) { variant = b.r > 0.09 ? 1 : 2; break; }
        }
        if (variant === 0 && rnd() < 0.05) variant = 1;
        this.bGrass[variant].create(tx * T, ty * T);
        const roll = rnd();
        if (roll < 0.045) this.bTuft.create(tx * T + ((rnd() * 8) | 0), ty * T + ((rnd() * 8) | 0));
        else if (roll < 0.06) this.bFlower.create(tx * T + ((rnd() * 8) | 0), ty * T + ((rnd() * 8) | 0));
        else if (roll < 0.065) this.bMush.create(tx * T + ((rnd() * 8) | 0), ty * T + ((rnd() * 8) | 0));
      }
    }
  }

  _foam() {
    const cx = this.islandCX, cy = this.islandCY;
    const rx = this.islandRX, ry = this.islandRY;
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      const jit = 1.005 + 0.03 * Math.sin(a * 3 + 1.3) + 0.02 * Math.sin(a * 7 + 0.5);
      const f = this.add.ellipse(
        cx + Math.cos(a) * rx * jit,
        cy + Math.sin(a) * ry * jit,
        10 + (i % 3) * 4, 4, 0xf5efe6, 0.26
      ).setDepth(1);
      this.tweens.add({
        targets: f, alpha: { from: 0.1, to: 0.32 }, scaleX: { from: 0.8, to: 1.15 },
        duration: 1600 + (i % 5) * 230, yoyo: true, repeat: -1, delay: (i % 7) * 180,
      });
    }
  }

  _paths() {
    const cx = this.islandCX, cy = this.islandCY;
    const bPath = this.add.blitter(0, 0, "t_path").setDepth(2);
    const bCobble = this.add.blitter(0, 0, "t_cobble").setDepth(2);
    const used = new Set();
    const stamp = (x, y, rad, blit) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      const r2 = rad * rad;
      for (let ox = -Math.ceil(rad); ox <= rad; ox++) {
        for (let oy = -Math.ceil(rad); oy <= rad; oy++) {
          if (ox * ox + oy * oy > r2) continue;
          const k = (tx + ox) + "," + (ty + oy);
          if (used.has(k)) continue;
          used.add(k);
          blit.create((tx + ox) * T, (ty + oy) * T);
        }
      }
    };
    const walk = (pts, rad, blit) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], c = pts[i + 1];
        const d = Phaser.Math.Distance.Between(a.x, a.y, c.x, c.y);
        const steps = Math.max(1, Math.ceil(d / (T / 2)));
        for (let s = 0; s <= steps; s++) {
          stamp(Phaser.Math.Linear(a.x, c.x, s / steps), Phaser.Math.Linear(a.y, c.y, s / steps), rad, blit);
        }
      }
    };
    for (let a = 0; a < 360; a += 4) {
      const rad = (Math.PI / 180) * a;
      stamp(cx + Math.cos(rad) * 62, cy + Math.sin(rad) * 44, 2.1, bCobble);
    }
    walk([{ x: cx, y: cy }, { x: cx - 180, y: cy - 40 }, { x: cx - 330, y: cy - 140 }], 1.5, bPath);
    walk([{ x: cx, y: cy }, { x: cx + 170, y: cy - 30 }, { x: cx + 320, y: cy - 160 }], 1.5, bPath);
    walk([{ x: cx, y: cy }, { x: cx + 60, y: cy + 140 }, { x: cx + 40, y: cy + 260 }], 1.4, bPath);
    walk([{ x: cx - 100, y: cy }, { x: cx - 60, y: cy + 200 }, { x: cx + 200, y: cy + 250 }], 1.4, bPath);
  }

  _fire() {
    const cx = this.islandCX, cy = this.islandCY;
    const stones = this.add.graphics().setDepth(cy - 8);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      stones.fillStyle(P.cobbleShadow, 1);
      stones.fillEllipse(q(cx + Math.cos(a) * 34), q(cy + Math.sin(a) * 20), 20, 14);
      stones.fillStyle(P.cobble, 1);
      stones.fillEllipse(q(cx + Math.cos(a) * 34 - 2), q(cy + Math.sin(a) * 20 - 2), 15, 10);
    }
    for (const [dx, dy, rot] of [[-46, 16, -0.3], [46, 18, 0.25], [0, 30, 0]]) {
      const log = this.add.rectangle(q(cx + dx), q(cy + dy), 52, 14, P.wood).setDepth(cy + 4).setRotation(rot);
      log.setStrokeStyle(2, P.ink, 0.35);
    }
    this.glow = this.add.circle(cx, cy - 8, 90, P.glow, 0.16).setDepth(cy - 4).setBlendMode(Phaser.BlendModes.ADD);
    this.flameOuter = this.add.ellipse(cx, cy - 6, 40, 56, P.ember).setDepth(cy + 2);
    this.flameMid = this.add.ellipse(cx, cy - 2, 26, 40, P.flameMid).setDepth(cy + 2);
    this.flameCore = this.add.ellipse(cx, cy + 2, 14, 24, P.flameCore).setDepth(cy + 2);
    this.lickL = this.add.ellipse(cx - 14, cy - 12, 12, 22, P.flameMid, 0.9).setDepth(cy + 2);
    this.lickR = this.add.ellipse(cx + 15, cy - 10, 10, 18, P.flameMid, 0.9).setDepth(cy + 2);
    this.tweens.add({ targets: [this.flameOuter, this.flameMid, this.flameCore], scaleY: { from: 1, to: 1.14 }, scaleX: { from: 1, to: 0.94 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: this.lickL, scaleY: { from: 0.9, to: 1.25 }, alpha: { from: 0.9, to: 0.6 }, duration: 620, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: this.lickR, scaleY: { from: 1.2, to: 0.85 }, alpha: { from: 0.7, to: 0.95 }, duration: 740, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: this.glow, alpha: { from: 0.12, to: 0.22 }, duration: 1300, yoyo: true, repeat: -1 });
    for (let i = 0; i < 3; i++) {
      const spark = this.add.circle(cx + Phaser.Math.Between(-8, 8), cy - 20, 2, P.flameMid, 0.9).setDepth(cy + 8).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: spark, y: cy - 90 - i * 14, alpha: 0, x: "+=" + Phaser.Math.Between(-14, 14),
        duration: 1500 + i * 350, repeat: -1, delay: i * 500,
        onRepeat: () => { spark.y = cy - 20; spark.alpha = 0.9; spark.x = cx + Phaser.Math.Between(-8, 8); },
      });
    }
  }

  _tower() {
    const x = this.islandCX - 330, y = this.islandCY - 140;
    const g = this.add.container(x, y).setDepth(y);
    const b = this.add.graphics();
    b.fillStyle(P.ink, 0.16); b.fillEllipse(0, 2, 66, 18);
    b.fillStyle(P.ink, 0.3); b.fillRoundedRect(-29, -152, 58, 152, 20);
    b.fillStyle(P.wallStone, 1); b.fillRoundedRect(-26, -150, 52, 150, 18);
    b.fillStyle(P.wallStone, 1);
    b.fillRect(-26, -110, 52, 2); b.fillRect(-26, -66, 52, 2);
    b.fillStyle(P.ink, 0.12); b.fillRoundedRect(8, -150, 18, 150, 12);
    b.fillStyle(P.roofShade, 1); b.fillEllipse(0, -158, 78, 38);
    b.fillStyle(P.roofTerracotta, 1); b.fillEllipse(0, -161, 72, 34);
    for (let i = -1; i <= 1; i++) {
      b.fillStyle(P.roofShade, 1); b.fillCircle(i * 20, -146, 7);
      b.fillStyle(P.roofTerracotta, 1); b.fillCircle(i * 20, -148, 6);
    }
    b.fillStyle(0xf5efe6, 1); b.fillCircle(0, -40, 14);
    b.lineStyle(3, P.wood, 1); b.strokeCircle(0, -40, 14);
    b.lineStyle(2, P.ink, 0.7);
    b.lineBetween(0, -40, 0, -49); b.lineBetween(0, -40, 7, -38);
    for (const wy of [-88, -124]) {
      b.fillStyle(P.glow, 1); b.fillCircle(0, wy, 8);
    }
    g.add(b);
    for (const wy of [-88, -124]) {
      this.add.circle(x, y + wy, 18, P.glow, 0.16).setDepth(y + 1).setBlendMode(Phaser.BlendModes.ADD);
    }
    this.beacon = this.add.graphics().setDepth(1300).setPosition(x, y - 152);
    this.beacon.fillStyle(P.glow, 0.35);
    this.beacon.fillTriangle(0, 0, 210, -26, 210, 26);
    this.beacon.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: this.beacon, angle: 360, duration: 8000, repeat: -1 });
  }

  _cottage(x, y, roof, smoke) {
    const g = this.add.container(x, y).setDepth(y);
    const b = this.add.graphics();
    b.fillStyle(P.ink, 0.16); b.fillEllipse(0, 6, 110, 20);
    b.fillStyle(P.ink, 0.3); b.fillRoundedRect(-50, -64, 100, 70, 14);
    b.fillStyle(P.wallCream, 1); b.fillRoundedRect(-46, -62, 92, 66, 12);
    b.fillStyle(P.wood, 0.22); b.fillRect(-2, -62, 3, 66);
    b.fillStyle(P.roofShade, 1); b.fillEllipse(0, -66, 126, 52);
    b.fillStyle(roof, 1); b.fillEllipse(0, -69, 120, 48);
    for (let i = -2; i <= 2; i++) {
      b.fillStyle(P.roofShade, 1); b.fillCircle(i * 22, -50, 8);
      b.fillStyle(roof, 1); b.fillCircle(i * 22, -52, 7);
    }
    b.fillStyle(P.cobbleShadow, 1); b.fillRect(22, -104, 14, 28);
    b.fillStyle(P.cobble, 1); b.fillRect(24, -102, 10, 24);
    b.fillStyle(P.glow, 1); b.fillCircle(-16, -28, 11);
    b.lineStyle(3, P.wood, 1); b.strokeCircle(-16, -28, 11);
    b.lineStyle(2, P.wood, 1);
    b.lineBetween(-16, -39, -16, -17); b.lineBetween(-27, -28, -5, -28);
    b.fillStyle(P.grassLo, 1); b.fillRect(-26, -14, 20, 5);
    b.fillStyle(P.blossom, 1); b.fillRect(-24, -16, 3, 3); b.fillRect(-16, -16, 3, 3); b.fillRect(-11, -16, 3, 3);
    b.fillStyle(P.wood, 1);
    b.fillRoundedRect(10, -34, 22, 38, { tl: 11, tr: 11, bl: 2, br: 2 });
    b.fillStyle(P.glow, 1); b.fillCircle(27, -14, 2);
    g.add(b);
    this.add.circle(x - 16, y - 28, 20, P.glow, 0.16).setDepth(y + 1).setBlendMode(Phaser.BlendModes.ADD);
    if (smoke) {
      const sm = this.add.ellipse(x + 29, y - 110, 16, 10, 0xf5efe6, 0.22).setDepth(y + 40);
      this.tweens.add({
        targets: sm, y: y - 190, alpha: 0, scaleX: 2.2, duration: 3400, repeat: -1,
        delay: Phaser.Math.Between(0, 1500),
        onRepeat: () => { sm.y = y - 110; sm.alpha = 0.22; sm.scaleX = 1; },
      });
    }
  }

  _cottages() {
    const cx = this.islandCX, cy = this.islandCY;
    this._cottage(cx - 330, cy - 40, P.roofOchre, false);
    this._cottage(cx + 320, cy - 110, P.roofTerracotta, true);
    this._cottage(cx + 40, cy + 270, P.roofTerracotta, false);
    this._cottage(cx - 180, cy + 190, P.roofOchre, false);
  }

  _cafeTable(tx, ty) {
    const g = this.add.container(tx, ty).setDepth(ty);
    const b = this.add.graphics();
    b.fillStyle(P.ink, 0.2); b.fillEllipse(0, 4, 56, 14);
    b.fillStyle(0x6a4936, 1); b.fillRect(-3, -8, 6, 12);
    b.fillStyle(P.wood, 1); b.fillEllipse(0, -10, 48, 18);
    b.fillStyle(0x8f654e, 0.8); b.fillEllipse(-5, -13, 28, 8);
    b.fillStyle(0xf5efe6, 1); b.fillRect(-3, -19, 7, 7);
    b.fillStyle(P.ember, 1); b.fillRect(-3, -20, 7, 2);
    for (const sx of [-30, 30]) {
      b.fillStyle(P.ink, 0.2); b.fillEllipse(sx, 2, 18, 6);
      b.fillStyle(P.cobbleShadow, 1); b.fillRoundedRect(sx - 7, -11, 14, 14, 4);
      b.fillStyle(P.cobble, 1); b.fillRoundedRect(sx - 7, -11, 14, 7, 4);
    }
    g.add(b);
    const steam = this.add.circle(tx, ty - 27, 2, 0xf5efe6, 0.45).setDepth(ty + 1);
    this.tweens.add({
      targets: steam, y: ty - 44, alpha: 0, duration: 1900, repeat: -1, delay: Phaser.Math.Between(0, 900),
      onRepeat: () => { steam.y = ty - 27; steam.alpha = 0.45; },
    });
  }

  _cafe() {
    const x = CAFE.x, y = CAFE.y;
    const W = 170, H = 84;
    const g = this.add.container(x, y).setDepth(y);
    const b = this.add.graphics();
    b.fillStyle(P.ink, 0.16); b.fillEllipse(0, 8, W + 40, 26);
    b.fillStyle(P.ink, 0.3); b.fillRoundedRect(-W / 2 - 2, -H - 2, W + 4, H + 10, 8);
    b.fillStyle(P.wallCream, 1); b.fillRoundedRect(-W / 2, -H, W, H + 8, 6);
    b.fillStyle(P.wallStone, 0.5);
    for (const [bx, by] of [[-70, -58], [-28, -22], [24, -52], [62, -28], [-52, -4], [44, -2]]) {
      b.fillCircle(bx, by, 6); b.fillCircle(bx + 9, by + 4, 4);
    }
    b.fillStyle(P.wood, 1);
    b.fillRect(-W / 2, -H, 7, H + 8); b.fillRect(W / 2 - 7, -H, 7, H + 8);
    b.fillRect(-W / 2, -H, W, 5); b.fillRect(-W / 2, -16, W, 5);
    b.lineStyle(6, P.wood, 1);
    b.lineBetween(-72, -H + 2, -36, -18); b.lineBetween(72, -H + 2, 36, -18);
    b.fillStyle(P.roofShade, 1);
    b.fillTriangle(-W / 2 - 18, -H + 6, 0, -H - 84, W / 2 + 18, -H + 6);
    for (const [ry, span] of [[-H + 4, 0.8], [-H + 26, 0.6], [-H + 48, 0.4]]) {
      const half = (W / 2 + 18) * span;
      for (let i = -4; i <= 4; i++) {
        const tx = i * (half / 4.5);
        if (Math.abs(tx) > half) continue;
        b.fillStyle(P.roofTerracotta, 1); b.fillCircle(tx, ry - 5, 9);
        b.fillStyle(P.roofShade, 1); b.fillCircle(tx, ry - 3, 7);
      }
    }
    b.fillStyle(P.roofTerracotta, 1); b.fillCircle(0, -H - 84, 7);
    b.fillStyle(P.ink, 0.12); b.fillRect(-W / 2, -H, W, 8);
    b.fillStyle(P.wallCream, 1); b.fillRoundedRect(26, -H - 50, 30, 26, 5);
    b.fillStyle(P.roofShade, 1); b.fillTriangle(20, -H - 50, 41, -H - 66, 62, -H - 50);
    b.fillStyle(P.glow, 1); b.fillRoundedRect(32, -H - 44, 18, 14, 3);
    b.lineStyle(2, P.wood, 1); b.strokeRoundedRect(32, -H - 44, 18, 14, 3);
    b.fillStyle(P.cobbleShadow, 1); b.fillRect(-66, -H - 62, 16, 42);
    b.fillStyle(P.cobble, 1); b.fillRect(-64, -H - 60, 12, 38);
    b.fillStyle(P.wood, 1); b.fillRoundedRect(-34, -82, 68, 18, 4);
    b.lineStyle(2, P.ink, 0.45); b.strokeRoundedRect(-34, -82, 68, 18, 4);
    b.fillStyle(P.flameMid, 1); b.fillEllipse(-23, -73, 8, 12);
    b.fillStyle(P.glow, 1); b.fillEllipse(-23, -71, 4, 6);
    b.fillStyle(P.wood, 1); b.fillRoundedRect(-28, -61, 56, 15, 3);
    b.lineStyle(2, P.ink, 0.45); b.strokeRoundedRect(-28, -61, 56, 15, 3);
    b.fillStyle(P.ink, 0.3); b.fillRoundedRect(-18, -40, 36, 48, { tl: 17, tr: 17, bl: 2, br: 2 });
    b.fillStyle(P.wood, 1); b.fillRoundedRect(-16, -38, 32, 46, { tl: 15, tr: 15, bl: 2, br: 2 });
    b.fillStyle(P.glow, 0.9); b.fillRoundedRect(-9, -30, 18, 16, 5);
    b.lineStyle(2, P.wood, 1); b.strokeRoundedRect(-9, -30, 18, 16, 5);
    b.fillStyle(P.glow, 1); b.fillCircle(12, -6, 2);
    for (const lx of [-30, 30]) {
      b.fillStyle(P.ink, 0.3); b.fillCircle(lx, -28, 7);
      b.fillStyle(P.glow, 1); b.fillCircle(lx, -28, 5);
    }
    for (const wx of [-92, 62]) {
      b.fillStyle(P.glow, 1); b.fillRoundedRect(wx, -64, 34, 26, 5);
      b.lineStyle(3, P.wood, 1); b.strokeRoundedRect(wx, -64, 34, 26, 5);
      b.lineStyle(2, P.wood, 1); b.lineBetween(wx + 17, -64, wx + 17, -38);
      b.fillStyle(P.wood, 1); b.fillRect(wx - 3, -38, 40, 8);
      b.fillStyle(P.grassLo, 1); b.fillRect(wx - 3, -41, 40, 5);
      b.fillStyle(P.blossom, 1);
      b.fillRect(wx + 2, -44, 3, 3); b.fillRect(wx + 14, -44, 3, 3); b.fillRect(wx + 26, -44, 3, 3);
    }
    for (const hx of [-102, 90]) {
      b.lineStyle(2, P.wood, 0.8); b.lineBetween(hx, -H + 8, hx, -H + 18);
      b.fillStyle(P.cobbleShadow, 1); b.fillEllipse(hx, -H + 22, 14, 8);
      b.fillStyle(P.grassLo, 1); b.fillCircle(hx - 4, -H + 24, 5); b.fillCircle(hx + 5, -H + 25, 4);
      b.fillStyle(P.blossom, 1); b.fillCircle(hx, -H + 21, 3);
    }
    for (const [vx, top] of [[-W / 2 + 12, -H + 34], [W / 2 - 14, -H + 48]]) {
      b.fillStyle(P.grassLo, 1);
      for (let vy = -12; vy > top; vy -= 9) {
        b.fillCircle(vx + (((vy % 3) + 3) % 3 - 1) * 3, vy, 4);
      }
      b.fillStyle(P.blossom, 0.9);
      b.fillCircle(vx + 4, top + 14, 2.5); b.fillCircle(vx - 3, top + 32, 2.5);
    }
    g.add(b);
    this.add.text(x, y - 73, "Ember", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "13px", fontStyle: "700", color: hex(P.glow),
    }).setOrigin(0.5).setDepth(y + 1);
    this.add.text(x, y - 53, "C A F E", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "9px", fontStyle: "800", color: hex(P.glow),
    }).setOrigin(0.5).setDepth(y + 1);
    for (const lx of [-30, 30]) {
      this.add.circle(x + lx, y - 28, 16, P.glow, 0.16).setDepth(y + 1).setBlendMode(Phaser.BlendModes.ADD);
    }
    for (const wx of [-75, 79]) {
      this.add.circle(x + wx, y - 51, 18, P.glow, 0.13).setDepth(y + 1).setBlendMode(Phaser.BlendModes.ADD);
    }
    this.add.circle(x, y - 22, 14, P.glow, 0.14).setDepth(y + 1).setBlendMode(Phaser.BlendModes.ADD);
    const sm = this.add.ellipse(x - 58, y - H - 66, 14, 9, 0xf5efe6, 0.22).setDepth(y + 60);
    this.tweens.add({
      targets: sm, y: y - H - 150, alpha: 0, scaleX: 2, duration: 3400, repeat: -1,
      delay: Phaser.Math.Between(0, 1200),
      onRepeat: () => { sm.y = y - H - 66; sm.alpha = 0.22; sm.scaleX = 1; },
    });
    const mat = this.add.graphics().setDepth(y);
    mat.fillStyle(P.cobbleHi, 0.7); mat.fillEllipse(x, y + 14, 42, 10);
    this._cafeTable(x - 128, y + 40);
    this._cafeTable(x + 118, y + 36);
    this.cafeDoor = { x: x, y: y + 10 };
    this.cafeLockUntil = this.time.now + 800;
    this.cafePrompt = this.add.text(x, y - H - 110, "press E to enter the caf\u00e9", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "11px", color: "#f5efe6",
      backgroundColor: "#2a221dd9", padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setDepth(1500).setVisible(false);
  }

  _lanterns() {
    const cx = this.islandCX, cy = this.islandCY;
    const spots = [
      [cx - 120, cy - 12], [cx + 110, cy - 8], [cx + 50, cy + 130],
      [cx - 250, cy - 70], [cx + 240, cy - 70], [cx - 60, cy + 200],
    ];
    for (const [x, y] of spots) {
      const g = this.add.container(x, y).setDepth(y);
      const b = this.add.graphics();
      b.fillStyle(P.ink, 0.18); b.fillEllipse(3, 4, 18, 7);
      b.fillStyle(P.wood, 1); b.fillRoundedRect(-3, -52, 6, 52, 3);
      b.fillStyle(P.ink, 0.3); b.fillCircle(0, -58, 10);
      b.fillStyle(P.glow, 1); b.fillCircle(0, -58, 8);
      g.add(b);
      this.add.ellipse(x, y + 4, 70, 26, P.glow, 0.14).setDepth(2).setBlendMode(Phaser.BlendModes.ADD);
      const orb = this.add.circle(x, y - 58, 18, P.glow, 0.14).setDepth(y + 1).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: orb, alpha: { from: 0.1, to: 0.2 }, duration: 1100 + Math.random() * 800, yoyo: true, repeat: -1 });
    }
  }

  _tree(x, y, s, blossom) {
    const g = this.add.container(x, y).setDepth(y);
    const b = this.add.graphics();
    b.fillStyle(P.ink, 0.15); b.fillEllipse(4 * s, 4 * s, 46 * s, 15 * s);
    b.fillStyle(P.ink, 0.3); b.fillRoundedRect(q(-5 * s), q(-32 * s), q(9 * s), q(34 * s), 4);
    b.fillStyle(P.wood, 1); b.fillRoundedRect(q(-4 * s), q(-31 * s), q(7 * s), q(32 * s), 3);
    const leaf = blossom ? P.blossom : P.grass;
    const leafHi = blossom ? 0xf2bcc9 : P.grassHi;
    const leafLo = blossom ? 0xc9859a : P.grassLo;
    for (const [ox, oy, r] of [[-14, -42, 21], [15, -44, 18], [0, -60, 23]]) {
      b.fillStyle(P.ink, 0.3); b.fillCircle(q(ox * s), q(oy * s), q(r * s + 2));
      b.fillStyle(leaf, 1); b.fillCircle(q(ox * s), q(oy * s), q(r * s));
    }
    b.fillStyle(leafLo, 0.55); b.fillEllipse(0, q(-36 * s), q(40 * s), q(12 * s));
    b.fillStyle(leafHi, 0.9);
    b.fillCircle(q(-7 * s), q(-62 * s), q(8 * s));
    b.fillCircle(q(9 * s), q(-50 * s), q(6 * s));
    if (blossom) {
      b.fillStyle(0xf5efe6, 0.9);
      b.fillCircle(q(-14 * s), q(-46 * s), q(2 * s));
      b.fillCircle(q(11 * s), q(-58 * s), q(2 * s));
    }
    g.add(b);
  }

  _nature() {
    const cx = this.islandCX, cy = this.islandCY;
    this._tree(cx - 480, cy + 120, 1, false);
    this._tree(cx + 470, cy + 60, 0.85, false);
    this._tree(cx - 420, cy - 220, 0.9, false);
    this._tree(cx + 430, cy + 180, 1.1, false);
    this._tree(cx - 160, cy + 240, 0.8, false);
    this._tree(cx - 380, cy - 60, 1, true);
    this._tree(cx + 300, cy + 180, 0.9, true);
  }

  _fireflies() {
    this.flies = [];
    for (let i = 0; i < 14; i++) {
      const f = this.add.circle(
        this.islandCX + Phaser.Math.Between(-420, 420),
        this.islandCY + Phaser.Math.Between(-260, 260),
        2.4, P.glow, 0.9
      ).setDepth(1450).setBlendMode(Phaser.BlendModes.ADD);
      f.baseX = f.x; f.baseY = f.y;
      f.seed = Math.random() * 100;
      this.flies.push(f);
    }
  }

  _player() {
    const cx = this.spawnAt ? this.spawnAt.x : this.islandCX;
    const cy = this.spawnAt ? this.spawnAt.y : this.islandCY + 60;
    this.player = this.add.container(cx, cy);
    const body = this.add.graphics();
    body.fillStyle(P.ink, 0.18); body.fillEllipse(0, 4, 30, 11);
    body.fillStyle(P.ink, 0.3); body.fillRoundedRect(-15, -36, 30, 38, 13);
    body.fillStyle(P.wallCream, 1); body.fillRoundedRect(-13, -34, 26, 36, 11);
    body.fillStyle(P.ember, 1); body.fillRoundedRect(-13, -12, 26, 5, 2);
    body.fillStyle(P.ink, 0.3); body.fillEllipse(0, q(-34), q(32), q(20));
    body.fillStyle(P.roofTerracotta, 1); body.fillEllipse(0, q(-36), q(30), q(18));
    body.fillStyle(P.flameMid, 0.5); body.fillEllipse(q(-6), q(-40), q(10), q(5));
    body.fillStyle(P.ink, 1);
    body.fillCircle(-5, -20, 2.4); body.fillCircle(5, -20, 2.4);
    body.fillStyle(0xf5efe6, 0.9);
    body.fillRect(-6, -22, 1, 1); body.fillRect(4, -22, 1, 1);
    body.fillStyle(P.ember, 0.85);
    body.fillRoundedRect(-4, -12, 8, 3, 1.5);
    body.fillStyle(P.ember, 0.35);
    body.fillCircle(-9, -16, 2.2); body.fillCircle(9, -16, 2.2);
    this.player.add(body);
    this.playerBody = body;
    this.player.setDepth(this.player.y);
    this.cameras.main.startFollow(this.player, true, 0.09, 0.09);
    this.cameras.main.centerOn(this.player.x, this.player.y);
    this.scale.on("resize", () => {
      this.cameras.main.centerOn(this.player.x, this.player.y);
    });
    this.input.on("wheel", (pointer, over, dx, dy) => {
      const cam = this.cameras.main;
      cam.setZoom(Phaser.Math.Clamp(cam.zoom - dy * 0.0012, 1.4, 3.2));
    });

    this.mp = new Multiplayer(this);
  }

  _fog() {
    const g = this.add.graphics().setDepth(1400);
    g.fillStyle(P.fog, 0.14);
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
    if (this.waterTS) {
      this.waterTS.tilePositionX += delta * 0.004;
      this.waterTS.tilePositionY += delta * 0.0016;
    }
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
      const oldX = p.x, oldY = p.y;
      p.x += (vx / len) * PLAYER_SPEED * (delta / 1000);
      p.y += (vy / len) * PLAYER_SPEED * (delta / 1000);
      const nx = (p.x - this.islandCX) / this.islandRX;
      const ny = (p.y - this.islandCY) / this.islandRY;
      if (Math.hypot(nx, ny) > 0.95 || p.x < 160 || p.y < 120 || p.x > WORLD.w - 160 || p.y > WORLD.h - 120) {
        p.x = oldX; p.y = oldY;
        this.target = null;
      }
      this.clickMarker.setVisible(false);
      this.playerBody.y = -2.4 * Math.abs(Math.sin(time * 0.02));
      if (vx < 0) this.playerBody.scaleX = -1;
      else if (vx > 0) this.playerBody.scaleX = 1;
    } else {
      this.playerBody.y = 0;
      this.playerBody.scaleY = 1 + Math.sin(time * 0.003) * 0.03;
    }
    this.player.setDepth(p.y);
    const mid = this.cameras.main.midPoint;
    if (Math.abs(p.x - mid.x) > 280 || Math.abs(p.y - mid.y) > 220) {
      this.cameras.main.centerOn(p.x, p.y);
    }
    if (this.cafeDoor) {
      const nearCafe = Phaser.Math.Distance.Between(p.x, p.y, this.cafeDoor.x, this.cafeDoor.y) < 40
        && this.time.now > this.cafeLockUntil;
      this.cafePrompt.setVisible(nearCafe);
      if (nearCafe && Phaser.Input.Keyboard.JustDown(this.keyE)) {
        this.scene.start("cafe");
        return;
      }
    }
    for (const f of this.flies) {
      f.x = f.baseX + Math.sin(time / 1400 + f.seed) * 26;
      f.y = f.baseY + Math.cos(time / 1900 + f.seed * 1.7) * 18;
      f.alpha = 0.35 + Math.sin(time / 700 + f.seed) * 0.3;
    }
  }
}
