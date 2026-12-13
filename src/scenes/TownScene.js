import { PALETTE as P, WORLD, PLAYER_SPEED, CAFE } from "../config.js";
import { Multiplayer } from "../systems/multiplayer.js";
import { makeFlameTex, makeFoamTex, ensurePlayerAnims } from "../pixel.js";

// which way the user's side-facing walk row points (verified in-game)
const SIDE_FACES_RIGHT = true; // user sheet row 5 faces right natively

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

  preload() {
    this.load.image("cafeFront", "assets/sprites/cafe-front.png");
    this.load.spritesheet("player1", "assets/sprites/player-1-walk.png", { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet("streetTiles", "assets/tiles/town-street-lite.png", { frameWidth: 16, frameHeight: 16 });
    for (const t of ["tree-big", "tree-white", "tree-bushy", "tree-tall", "tree-pine", "mush-red", "mush-small"]) {
      this.load.image(t, `assets/sprites/trees/${t}.png`);
    }
  }

  create() {
    this.islandCX = WORLD.w / 2;
    this.islandCY = WORLD.h / 2;
    this.islandRX = (WORLD.w - 360) / 2;
    this.islandRY = (WORLD.h - 360) / 2;

    makeFlameTex(this, "f_flame");
    makeFoamTex(this, "t_foam");
    ensurePlayerAnims(this);
    this.zoomTarget = WORLD.zoom;
    // user tileset frames: 9/10/11 grass, 12/13/14 flowers, 6/7/8/15/16 sidewalk, 0/2/3/4/5 road
    this.GRASS_FRAMES = [9, 10, 11];
    this.FLOWER_FRAMES = [12, 13, 14];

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
    mk("t_sand", (ctx) => {
      ctx.fillStyle = hex(P.sand); ctx.fillRect(0, 0, T, T);
      speckle(ctx, P.sandHi, 7, 55);
      speckle(ctx, P.sandLo, 5, 66);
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
    this.bGrass = this.add.blitter(0, 0, "streetTiles").setDepth(1); // grass frames 9/10/11
    this.bSand = this.add.blitter(0, 0, "t_sand").setDepth(1);
    this.bFlower = this.add.blitter(0, 0, "streetTiles").setDepth(3); // flower frames 12/13/14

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
        this.bGrass.create(tx * T, ty * T, Phaser.Math.RND.pick(this.GRASS_FRAMES));
        const roll = rnd();
        if (roll < 0.05) {
          this.bFlower.create(tx * T, ty * T, Phaser.Math.RND.pick(this.FLOWER_FRAMES));
        }
      }
    }
  }

  _foam() {
    const cx = this.islandCX, cy = this.islandCY;
    const rx = this.islandRX, ry = this.islandRY;
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2;
      const jit = 1.005 + 0.03 * Math.sin(a * 3 + 1.3) + 0.02 * Math.sin(a * 7 + 0.5);
      const fx = q(cx + Math.cos(a) * rx * jit);
      const fy = q(cy + Math.sin(a) * ry * jit);
      const f = this.add.image(fx, fy, "t_foam")
        .setDepth(1).setAlpha(0.2)
        .setScale(1 + (i % 3) * 0.5)
        .setFlipX(i % 2 === 0);
      this.tweens.add({
        targets: f, alpha: { from: 0.08, to: 0.34 },
        duration: 1600 + (i % 5) * 230, yoyo: true, repeat: -1, delay: (i % 7) * 180,
      });
    }
  }

  _paths() {
    const cx = this.islandCX, cy = this.islandCY;
    // lofi.town-style pale pavement everywhere — no dark asphalt tiles
    const bPath = this.add.blitter(0, 0, "streetTiles").setDepth(2);
    const bCobble = this.add.blitter(0, 0, "streetTiles").setDepth(2);
    const used = new Set();
    const stamp = (x, y, rad, blit, frames) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      const r2 = rad * rad;
      for (let ox = -Math.ceil(rad); ox <= rad; ox++) {
        for (let oy = -Math.ceil(rad); oy <= rad; oy++) {
          if (ox * ox + oy * oy > r2) continue;
          const k = (tx + ox) + "," + (ty + oy);
          if (used.has(k)) continue;
          used.add(k);
          blit.create((tx + ox) * T, (ty + oy) * T, Phaser.Math.RND.pick(frames));
        }
      }
    };
    const walk = (pts, rad, blit, frames) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], c = pts[i + 1];
        const d = Phaser.Math.Distance.Between(a.x, a.y, c.x, c.y);
        const steps = Math.max(1, Math.ceil(d / (T / 2)));
        for (let s = 0; s <= steps; s++) {
          stamp(Phaser.Math.Linear(a.x, c.x, s / steps), Phaser.Math.Linear(a.y, c.y, s / steps), rad, blit, frames);
        }
      }
    };
    const PAVE = [6, 6, 6, 7, 8, 15, 16];
    for (let a = 0; a < 360; a += 4) {
      const rad = (Math.PI / 180) * a;
      stamp(cx + Math.cos(rad) * 62, cy + Math.sin(rad) * 44, 2.3, bCobble, PAVE);
    }
    walk([{ x: cx, y: cy }, { x: cx - 180, y: cy - 40 }, { x: cx - 330, y: cy - 140 }], 1.8, bPath, PAVE);
    walk([{ x: cx, y: cy }, { x: cx + 170, y: cy - 30 }, { x: cx + 320, y: cy - 160 }], 1.8, bPath, PAVE);
    walk([{ x: cx, y: cy }, { x: cx + 60, y: cy + 140 }, { x: cx + 40, y: cy + 260 }], 1.7, bPath, PAVE);
    walk([{ x: cx - 100, y: cy }, { x: cx - 60, y: cy + 200 }, { x: cx + 200, y: cy + 250 }], 1.7, bPath, PAVE);
    walk([{ x: cx + 130, y: cy - 60 }, { x: cx + 220, y: cy - 120 }, { x: cx + 250, y: cy - 160 }], 1.4, bPath, PAVE);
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
    this.flame = this.add.image(q(cx), q(cy - 14), "f_flame").setDepth(cy + 2).setScale(2).setOrigin(0.5, 1);
    this.tweens.add({ targets: this.flame, scaleY: { from: 1.9, to: 2.2 }, scaleX: { from: 2, to: 1.85 }, duration: 620, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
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
    const W = 320; // 160px art at integer 2x
    const g = this.add.container(x, y).setDepth(y);
    const shadow = this.add.graphics();
    shadow.fillStyle(P.ink, 0.16);
    shadow.fillEllipse(0, 4, W + 40, 34);
    g.add(shadow);
    const art = this.add.image(0, 0, "cafeFront").setOrigin(0.5, 1).setScale(2);
    g.add(art);
    const doorX = x - 42; // arched door sits ~37% from the left of the artwork
    const mat = this.add.graphics().setDepth(y);
    mat.fillStyle(P.cobbleHi, 0.7);
    mat.fillEllipse(doorX, y + 6, 44, 11);
    this._cafeTable(x - 190, y + 46);
    this._cafeTable(x + 186, y + 42);
    this.cafeDoor = { x: doorX, y: y - 6 };
    this.cafeLockUntil = this.time.now + 800;
    this.cafePrompt = this.add.text(x, y - 262, "press E to enter the caf\u00e9", {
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

  _tree(x, y, kind = "tree-big", s = 1) {
    const g = this.add.container(x, y).setDepth(y);
    const shadow = this.add.graphics();
    shadow.fillStyle(P.ink, 0.15);
    shadow.fillEllipse(q(4 * s), q(4 * s), q(40 * s), q(13 * s));
    g.add(shadow);
    const img = this.add.image(0, 2, kind).setOrigin(0.5, 1).setScale(s);
    g.add(img);
    return g;
  }

  _nature() {
    const cx = this.islandCX, cy = this.islandCY;
    // trees lining the streets and dotted around the island (user's tree sprites)
    this._tree(cx - 330, cy - 200, "tree-big");      // NW by the tower street
    this._tree(cx - 430, cy - 60, "tree-bushy");
    this._tree(cx - 240, cy + 60, "tree-pine");
    this._tree(cx - 470, cy + 150, "tree-big");
    this._tree(cx + 250, cy + 80, "tree-bushy");
    this._tree(cx + 380, cy - 40, "tree-tall");
    this._tree(cx + 460, cy + 120, "tree-big");
    this._tree(cx + 300, cy + 240, "tree-pine");
    this._tree(cx - 160, cy + 250, "tree-tall");
    this._tree(cx + 120, cy + 320, "tree-bushy");
    this._tree(cx - 420, cy + 300, "tree-pine");
    this._tree(cx + 430, cy + 320, "tree-white");
    this._tree(cx - 300, cy - 280, "tree-white");
    this._tree(cx + 180, cy - 280, "tree-bushy");
    // little mushrooms near the plaza
    for (const [mx, my, m] of [[cx - 130, cy + 40, "mush-red"], [cx + 145, cy + 55, "mush-small"], [cx - 90, cy - 95, "mush-small"]]) {
      this.add.image(mx, my, m).setOrigin(0.5, 1).setScale(0.5).setDepth(my);
    }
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
    const shadow = this.add.graphics();
    shadow.fillStyle(P.ink, 0.18); shadow.fillEllipse(0, 2, 30, 10);
    this.player.add(shadow);
    const body = this.add.sprite(0, 2, "player1", 10).setOrigin(0.5, 1).setScale(2);
    this.player.add(body);
    this.playerBody = body;
    this.lastDir = "down";
    this.player.setDepth(this.player.y);
    this.cameras.main.startFollow(this.player, true, 0.09, 0.09);
    this.cameras.main.centerOn(this.player.x, this.player.y);
    this.scale.on("resize", () => {
      this.cameras.main.centerOn(this.player.x, this.player.y);
    });
    this.input.on("wheel", (pointer, over, dx, dy) => {
      this.zoomTarget = Phaser.Math.Clamp(this.zoomTarget + (dy > 0 ? -1 : 1), 2, 4);
    });

    this.mp = new Multiplayer(this);
  }

  _animPlayer(vx, vy) {
    const body = this.playerBody;
    if (vx < 0) {
      body.play("walk-side", true); body.setFlipX(SIDE_FACES_RIGHT);
      this.lastDir = "side";
    } else if (vx > 0) {
      body.play("walk-side", true); body.setFlipX(!SIDE_FACES_RIGHT);
      this.lastDir = "side";
    } else if (vy < 0) {
      body.play("walk-up", true); this.lastDir = "up";
    } else {
      body.play("walk-down", true); this.lastDir = "down";
    }
  }

  _idlePlayer() {
    const body = this.playerBody;
    body.anims.stop();
    body.setFrame(this.lastDir === "up" ? 13 : this.lastDir === "side" ? 16 : 10);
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
    const cam = this.cameras.main;
    if (cam.zoom !== this.zoomTarget) {
      const z = Phaser.Math.Linear(cam.zoom, this.zoomTarget, Math.min(1, delta / 90));
      cam.setZoom(Math.abs(z - this.zoomTarget) < 0.004 ? this.zoomTarget : z);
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
      this._animPlayer(vx, vy);
    } else {
      this._idlePlayer();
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
