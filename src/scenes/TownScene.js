import { PALETTE as P, WORLD, PLAYER_SPEED, CAFE, ASSET_V } from "../config.js";
import { Multiplayer } from "../systems/multiplayer.js";
import { makeFlameTex, makeFoamTex, ensurePlayerAnims } from "../pixel.js";

// which way the user's side-facing walk row points (verified in-game)
const SIDE_FACES_RIGHT = true; // user sheet row 5 faces right natively

const T = 16;
const q = (v) => Math.round(v / 2) * 2;
const hex = (n) => "#" + n.toString(16).padStart(6, "0");
const TOWN_ASSETS = {
  "tree-big": "tree-round.svg",
  "tree-white": "tree-blossom.svg",
  "tree-bushy": "tree-round.svg",
  "tree-tall": "tree-autumn.svg",
  "tree-pine": "tree-pine.svg",
  "mush-red": "mushrooms.svg",
  "mush-small": "mushrooms.svg",
  "house-red": "house-rose.svg",
  "house-blue": "house-sky.svg",
  "house-stilt": "house-stilt.svg",
  "house-green": "house-sage.svg",
  "house-thatch": "house-thatch.svg",
  windmill: "windmill.svg",
  "stall-red": "stall-berry.svg",
  "stall-blue": "stall-lake.svg",
  well: "well.svg",
  "stone-tower": "tower.svg",
  gazebo: "gazebo.svg",
  "stone-arch": "arch.svg",
  "fence-long": "fence.svg",
  "fence-short": "fence.svg",
  "fence-gate": "gate.svg",
  lamppost: "lamp.svg",
  lamppost2: "lamp.svg",
  signpost: "sign.svg",
  "banner-blue": "banner-blue.svg",
  "banner-red": "banner-red.svg",
  "rock-big": "rock.svg",
  "rock-small": "rock.svg",
  bush: "shrub.svg",
  "bush-flowers": "shrub-flowers.svg",
  "signpost-rpg": "sign.svg",
  chest: "chest.svg",
  "crystal-blue": "crystal-blue.svg",
  "crystal-purple": "crystal-violet.svg",
};
const NPC_ASSETS = {
  npcRose: "npc-rose.svg",
  npcAmber: "npc-amber.svg",
  npcLake: "npc-lake.svg",
  npcLilac: "npc-lilac.svg",
};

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
    const v = `?v=${ASSET_V}`;
    this.load.image("cafeFront", `assets/sprites/lofi/cafe.svg${v}`);
    this.load.spritesheet("player1", `assets/sprites/lofi/player.svg${v}`, { frameWidth: 32, frameHeight: 32 });
    for (const [key, file] of Object.entries(NPC_ASSETS)) {
      this.load.spritesheet(key, `assets/sprites/lofi/${file}${v}`, { frameWidth: 32, frameHeight: 32 });
    }
    for (const [key, file] of Object.entries(TOWN_ASSETS)) {
      this.load.image(key, `assets/sprites/lofi/${file}${v}`);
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
    this.GRASS_FRAMES = [0];
    this.FLOWER_FRAMES = [0];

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
    this._buildings();
    this._cafe();
    this._lamps();
    this._props();
    this._nature();
    this._fireflies();
    this._player();
    this._villagers();
    this._fog();
    this._wireFocus();

    this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,LEFT,DOWN,RIGHT");
    this.keyE = this.input.keyboard.addKey("E");
    this.input.on("pointerdown", (ptr) => {
      this.target = { x: ptr.worldX, y: ptr.worldY };
    });
    this.clickMarker = this.add.circle(0, 0, 6, P.glow, 0.5).setVisible(false).setDepth(1300);
    const loading = document.getElementById("bootLoading");
    if (loading) loading.remove();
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
    mk("t_grass", (ctx) => {
      ctx.fillStyle = hex(P.grass); ctx.fillRect(0, 0, T, T);
      speckle(ctx, P.grassLo, 10, 77);
      speckle(ctx, P.grassHi, 6, 79);
    });
    mk("t_flowers", (ctx) => {
      ctx.fillStyle = hex(P.grass); ctx.fillRect(0, 0, T, T);
      speckle(ctx, P.grassLo, 7, 81);
      ctx.fillStyle = hex(P.blossom);
      ctx.fillRect(3, 4, 2, 2); ctx.fillRect(11, 11, 2, 2);
      ctx.fillStyle = hex(P.glow);
      ctx.fillRect(4, 4, 1, 1); ctx.fillRect(12, 11, 1, 1);
    });
    mk("t_sand", (ctx) => {
      ctx.fillStyle = hex(P.sand); ctx.fillRect(0, 0, T, T);
      speckle(ctx, P.sandHi, 7, 55);
      speckle(ctx, P.sandLo, 5, 66);
    });
    mk("t_path", (ctx) => {
      ctx.fillStyle = hex(P.pathShadow); ctx.fillRect(0, 0, T, T);
      const stones = [
        [1, 1, 6, 5], [8, 0, 7, 6], [0, 7, 7, 7],
        [9, 8, 6, 6], [3, 10, 5, 6],
      ];
      for (const [x, y, w, h] of stones) {
        ctx.fillStyle = hex(P.cobble); ctx.fillRect(x, y, w, h);
        ctx.fillStyle = hex(P.cobbleHi); ctx.fillRect(x + 1, y + 1, Math.max(1, w - 2), 1);
      }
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
    this.bGrass = this.add.blitter(0, 0, "t_grass").setDepth(1);
    this.bSand = this.add.blitter(0, 0, "t_sand").setDepth(1);
    this.bFlower = this.add.blitter(0, 0, "t_flowers").setDepth(3);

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
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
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
    // Fine-grained cobblestone streets keep the paths readable at the town zoom.
    const bPath = this.add.blitter(0, 0, "t_path").setDepth(2);
    const used = new Set();
    const stamp = (x, y, rad) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      const r2 = rad * rad;
      for (let ox = -Math.ceil(rad); ox <= rad; ox++) {
        for (let oy = -Math.ceil(rad); oy <= rad; oy++) {
          if (ox * ox + oy * oy > r2) continue;
          const k = (tx + ox) + "," + (ty + oy);
          if (used.has(k)) continue;
          used.add(k);
          bPath.create((tx + ox) * T, (ty + oy) * T, 0);
        }
      }
    };
    const walk = (pts, rad) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], c = pts[i + 1];
        const d = Phaser.Math.Distance.Between(a.x, a.y, c.x, c.y);
        const steps = Math.max(1, Math.ceil(d / 12));
        for (let s = 0; s <= steps; s++) {
          stamp(Phaser.Math.Linear(a.x, c.x, s / steps), Phaser.Math.Linear(a.y, c.y, s / steps), rad);
        }
      }
    };
    for (let a = 0; a < 360; a += 5) {
      const rad = (Math.PI / 180) * a;
      stamp(cx + Math.cos(rad) * 87, cy + Math.sin(rad) * 64, 2.2);
    }
    walk([{ x: cx, y: cy }, { x: cx - 252, y: cy - 56 }, { x: cx - 462, y: cy - 196 }], 1.5); // NW to the tower
    walk([{ x: cx, y: cy }, { x: cx + 238, y: cy - 42 }, { x: cx + 448, y: cy - 224 }], 1.5); // NE to the cafe
    walk([{ x: cx, y: cy }, { x: cx + 84, y: cy + 196 }, { x: cx + 56, y: cy + 364 }], 1.4);  // S
    walk([{ x: cx - 140, y: cy }, { x: cx - 84, y: cy + 280 }, { x: cx + 280, y: cy + 350 }], 1.4); // SE
    walk([{ x: cx - 56, y: cy + 112 }, { x: cx - 224, y: cy + 168 }, { x: cx - 364, y: cy + 238 }], 1.2); // W to the thatch house
    walk([{ x: cx + 182, y: cy - 84 }, { x: cx + 220, y: cy - 180 }, { x: cx + 215, y: cy - 255 }], 1.2); // cafe door branch
    for (let a = 0; a < 360; a += 3) {
      const rad = (Math.PI / 180) * a;
      stamp(cx + Math.cos(rad) * 650, cy + Math.sin(rad) * 450, 1.35);
    }
    walk([{ x: cx - 250, y: cy - 180 }, { x: cx - 570, y: cy - 390 }, { x: cx - 920, y: cy - 570 }], 1.5);
    walk([{ x: cx + 180, y: cy - 230 }, { x: cx + 490, y: cy - 420 }, { x: cx + 900, y: cy - 570 }], 1.5);
    walk([{ x: cx - 330, y: cy + 200 }, { x: cx - 610, y: cy + 390 }, { x: cx - 980, y: cy + 520 }], 1.5);
    walk([{ x: cx + 300, y: cy + 220 }, { x: cx + 620, y: cy + 410 }, { x: cx + 900, y: cy + 590 }], 1.5);
    walk([{ x: cx, y: cy + 320 }, { x: cx + 80, y: cy + 600 }, { x: cx + 110, y: cy + 810 }], 1.5);
    walk([{ x: cx - 400, y: cy + 50 }, { x: cx - 760, y: cy + 70 }, { x: cx - 1050, y: cy + 230 }], 1.45);
    walk([{ x: cx + 420, y: cy - 90 }, { x: cx + 760, y: cy + 30 }, { x: cx + 1040, y: cy + 210 }], 1.45);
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

  // a placed sprite building: shadow + image at integer 2x, y-sorted
  _building(x, y, key, glowOffset) {
    const tex = this.textures.get(key).getSourceImage();
    const w = tex.width * 2, h = tex.height * 2;
    const g = this.add.container(x, y).setDepth(y);
    const shadow = this.add.graphics();
    shadow.fillStyle(P.ink, 0.15);
    shadow.fillEllipse(0, 4, Math.min(w * 0.92, 300), Math.max(16, w * 0.09));
    g.add(shadow);
    g.add(this.add.image(0, 0, key).setOrigin(0.5, 1).setScale(2));
    if (glowOffset) {
      this.add.circle(x, y + glowOffset, 26, P.glow, 0.14).setDepth(y + 1).setBlendMode(Phaser.BlendModes.ADD);
    }
    return g;
  }

  _buildings() {
    const cx = this.islandCX, cy = this.islandCY;
    // stone tower keeps its rotating beacon (NW end of the north street)
    const tx = cx - 462, ty = cy - 196;
    this._building(tx, ty, "stone-tower");
    this.beacon = this.add.graphics().setDepth(1300).setPosition(tx, ty - 224);
    this.beacon.fillStyle(P.glow, 0.35);
    this.beacon.fillTriangle(0, 0, 210, -26, 210, 26);
    this.beacon.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: this.beacon, angle: 360, duration: 8000, repeat: -1 });
    // windmill landmark, north meadow
    this._building(cx - 112, cy - 364, "windmill");
    // houses along the streets (user's Fantasy Village sheet)
    this._building(cx - 280, cy - 336, "house-red");
    this._building(cx + 574, cy + 20, "house-blue");
    this._building(cx + 420, cy + 322, "house-green");
    this._building(cx + 40, cy + 462, "house-stilt");
    this._building(cx - 420, cy + 252, "house-thatch");
    this._building(cx - 920, cy - 590, "house-blue");
    this._building(cx + 930, cy - 590, "house-red");
    this._building(cx + 1080, cy + 180, "house-green");
    this._building(cx + 900, cy + 620, "house-thatch");
    this._building(cx - 920, cy + 570, "house-stilt");
    this._building(cx - 1060, cy + 230, "house-red");
    this._building(cx - 230, cy - 770, "house-thatch");
    this._building(cx + 130, cy + 770, "house-blue");
    // market stalls flanking the south plaza
    this._building(cx - 245, cy + 140, "stall-red");
    this._building(cx + 273, cy + 140, "stall-blue");
    this._building(cx - 690, cy - 250, "stall-blue");
    this._building(cx + 680, cy + 300, "stall-red");
    // well on the north plaza edge + gazebo in the southeast meadow
    this._building(cx - 140, cy - 35, "well");
    this._building(cx + 588, cy + 322, "gazebo");
    this._building(cx - 700, cy + 465, "gazebo");
    // stone arch by the west street
    this._building(cx - 300, cy - 133, "stone-arch");
  }

  _lamps() {
    const cx = this.islandCX, cy = this.islandCY;
    const spots = [
      [cx - 168, cy - 17], [cx + 154, cy - 11], [cx + 70, cy + 182],
      [cx - 350, cy - 98], [cx + 336, cy - 98], [cx - 126, cy + 294],
      [cx - 800, cy - 500], [cx + 800, cy - 500], [cx - 1040, cy + 200],
      [cx + 1040, cy + 180], [cx - 600, cy + 520], [cx + 750, cy + 560],
      [cx + 70, cy + 720], [cx - 520, cy - 460],
    ];
    spots.forEach(([x, y], i) => {
      const g = this.add.container(x, y).setDepth(y);
      const b = this.add.graphics();
      b.fillStyle(P.ink, 0.18); b.fillEllipse(3, 3, 18, 7);
      g.add(b);
      g.add(this.add.image(0, 1, i % 2 ? "lamppost2" : "lamppost").setOrigin(0.5, 1).setScale(2));
      this.add.ellipse(x, y + 4, 60, 22, P.glow, 0.13).setDepth(2).setBlendMode(Phaser.BlendModes.ADD);
      const orb = this.add.circle(x, y - 118, 18, P.glow, 0.14).setDepth(y + 1).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: orb, alpha: { from: 0.1, to: 0.2 }, duration: 1100 + (i % 4) * 220, yoyo: true, repeat: -1 });
    });
  }

  _props() {
    const cx = this.islandCX, cy = this.islandCY;
    // fenced flower garden southwest, by the thatch house
    const gx = cx - 378, gy = cy + 336;
    for (let i = 0; i < 3; i++) {
      this.add.image(gx - 40 + i * 84, gy - 34, "fence-long").setOrigin(0.5, 1).setScale(2).setDepth(gy - 34);
    }
    this.add.image(gx - 40, gy + 44, "fence-long").setOrigin(0.5, 1).setScale(2).setFlipX(true).setDepth(gy + 44);
    this.add.image(gx + 44, gy + 44, "fence-gate").setOrigin(0.5, 1).setScale(2).setDepth(gy + 44);
    this.add.image(gx + 148, gy + 44, "fence-long").setOrigin(0.5, 1).setScale(2).setFlipX(true).setDepth(gy + 44);
    for (const [fx, fy, k] of [[gx - 60, gy + 5, "bush-flowers"], [gx + 40, gy, "bush"], [gx + 120, gy + 8, "bush-flowers"], [gx - 10, gy - 15, "bush"]]) {
      this.add.image(fx, fy, k).setOrigin(0.5, 1).setScale(2).setDepth(fy);
    }
    // signpost + banners around the plaza, chest + crystals as little discoveries
    this.add.image(cx + 110, cy + 50, "signpost").setOrigin(0.5, 1).setScale(2).setDepth(cy + 50);
    this.add.image(cx - 63, cy - 28, "banner-blue").setOrigin(0.5, 1).setScale(2).setDepth(cy - 28);
    this.add.image(cx + 231, cy - 77, "banner-red").setOrigin(0.5, 1).setScale(2).setDepth(cy - 77);
    this.add.image(cx - 490, cy - 84, "chest").setOrigin(0.5, 1).setScale(2).setDepth(cy - 84);
    this.add.image(cx - 434, cy - 81, "crystal-blue").setOrigin(0.5, 1).setScale(2).setDepth(cy - 81);
    this.add.image(cx + 623, cy + 350, "crystal-purple").setOrigin(0.5, 1).setScale(2).setDepth(cy + 350);
    this.add.image(cx + 588, cy + 357, "rock-big").setOrigin(0.5, 1).setScale(2).setDepth(cy + 357);
    this.add.image(cx - 588, cy + 84, "rock-small").setOrigin(0.5, 1).setScale(2).setDepth(cy + 84);
    this.add.image(cx - 623, cy + 92, "signpost-rpg").setOrigin(0.5, 1).setScale(2).setDepth(cy + 92);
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
    this._tree(cx - 574, cy - 336, "tree-big");      // NW meadow by the tower
    this._tree(cx - 602, cy - 84, "tree-bushy");
    this._tree(cx - 336, cy + 84, "tree-pine");
    this._tree(cx - 658, cy + 210, "tree-big");
    this._tree(cx + 392, cy + 210, "tree-bushy");
    this._tree(cx + 630, cy - 168, "tree-tall");
    this._tree(cx + 760, cy + 240, "tree-big");
    this._tree(cx + 252, cy + 448, "tree-pine");
    this._tree(cx - 224, cy + 350, "tree-tall");
    this._tree(cx + 330, cy + 500, "tree-bushy");
    this._tree(cx - 588, cy + 420, "tree-pine");
    this._tree(cx + 602, cy + 448, "tree-white");
    this._tree(cx - 672, cy - 266, "tree-white");
    this._tree(cx - 644, cy + 336, "tree-bushy");
    for (const [dx, dy, kind] of [
      [-1230, -180, "tree-big"], [-1180, 360, "tree-pine"], [-1120, -600, "tree-white"],
      [-980, -780, "tree-tall"], [-840, -700, "tree-big"], [-1040, 700, "tree-bushy"],
      [-660, 820, "tree-pine"], [-320, -900, "tree-white"], [120, -900, "tree-big"],
      [540, -820, "tree-pine"], [960, -700, "tree-bushy"], [1220, -230, "tree-tall"],
      [1220, 390, "tree-white"], [1040, 720, "tree-big"], [600, 860, "tree-bushy"],
      [180, 900, "tree-pine"],
    ]) {
      this._tree(cx + dx, cy + dy, kind);
    }
    // little mushrooms near the plaza
    for (const [mx, my, m] of [[cx - 182, cy + 56, "mush-red"], [cx + 203, cy + 77, "mush-small"], [cx - 49, cy - 140, "mush-small"]]) {
      this.add.image(mx, my, m).setOrigin(0.5, 1).setScale(0.5).setDepth(my);
    }
  }

  _villagers() {
    const cx = this.islandCX, cy = this.islandCY;
    const directions = {
      down: [9, 10, 11],
      up: [12, 13, 14],
      side: [15, 16, 17],
    };
    for (const key of Object.keys(NPC_ASSETS)) {
      for (const [direction, frames] of Object.entries(directions)) {
        const animationKey = `${key}-walk-${direction}`;
        if (!this.anims.exists(animationKey)) {
          this.anims.create({
            key: animationKey,
            frames: this.anims.generateFrameNumbers(key, { frames }),
            frameRate: 7,
            repeat: -1,
          });
        }
      }
    }

    const characters = [
      { name: "Mina", key: "npcRose", greeting: "The lanterns make this place feel like home.", route: [[-130, -190], [100, -190], [260, -30], [160, 180], [-130, 170]] },
      { name: "Ren", key: "npcAmber", greeting: "Fresh bread at the market today!", route: [[-340, 140], [-240, 300], [20, 350], [270, 250]] },
      { name: "Kiko", key: "npcLake", greeting: "I take the long way just to hear the river.", route: [[180, -360], [320, -250], [470, -90], [380, 40]] },
      { name: "Sora", key: "npcLilac", greeting: "The flower garden is blooming again.", route: [[-520, 160], [-700, 360], [-850, 430], [-820, 250]] },
      { name: "Mocha", key: "npcRose", greeting: "I saw fireflies near the north trail.", route: [[-500, -420], [-680, -520], [-890, -490], [-920, -340]] },
      { name: "Theo", key: "npcAmber", greeting: "You can see the whole valley from the east road.", route: [[600, 90], [790, 120], [920, 260], [820, 370]] },
      { name: "Miri", key: "npcLake", greeting: "Take a breath. There's no rush here.", route: [[80, 560], [300, 660], [500, 610], [450, 450]] },
      { name: "Bo", key: "npcLilac", greeting: "The windmill's turning faster today.", route: [[300, -500], [500, -600], [700, -520], [600, -350]] },
    ];

    this.villagers = characters.map((character, index) => {
      const route = character.route.map(([dx, dy]) => ({ x: cx + dx, y: cy + dy }));
      const start = route[0];
      const container = this.add.container(start.x, start.y).setDepth(start.y);
      const shadow = this.add.ellipse(0, 3, 26, 8, P.ink, 0.18);
      const body = this.add.sprite(0, 2, character.key, 10).setOrigin(0.5, 1).setScale(2);
      container.add([shadow, body]);
      const nameTag = this.add.text(start.x, start.y - 48, character.name, {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "10px",
        color: "#49352f",
        backgroundColor: "#f4e3c2ee",
        padding: { x: 5, y: 3 },
      }).setOrigin(0.5, 1).setDepth(1550).setVisible(false);
      return {
        ...character,
        route,
        waypoint: 1,
        pauseUntil: this.time.now + index * 350,
        speed: 42 + (index % 3) * 6,
        container,
        body,
        nameTag,
        direction: "down",
      };
    });

    this.npcPrompt = this.add.text(0, 0, "", {
      fontFamily: "Plus Jakarta Sans, sans-serif",
      fontSize: "11px",
      color: "#fff4d8",
      backgroundColor: "#49352fee",
      padding: { x: 7, y: 4 },
    }).setOrigin(0.5, 1).setDepth(1551).setVisible(false);
    this.npcDialog = this.add.text(0, 0, "", {
      fontFamily: "Plus Jakarta Sans, sans-serif",
      fontSize: "11px",
      color: "#49352f",
      backgroundColor: "#fff1d9ee",
      padding: { x: 7, y: 4 },
      align: "center",
    }).setOrigin(0.5, 1).setDepth(1552).setVisible(false);
    this.dialogUntil = 0;
  }

  _updateVillagers(time, delta) {
    let nearest = null;
    let nearestDistance = 112;
    for (const villager of this.villagers) {
      if (time >= villager.pauseUntil) {
        const target = villager.route[villager.waypoint];
        const dx = target.x - villager.container.x;
        const dy = target.y - villager.container.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 7) {
          villager.waypoint = (villager.waypoint + 1) % villager.route.length;
          villager.pauseUntil = time + 650;
          villager.body.anims.stop();
          villager.body.setFrame(villager.direction === "up" ? 13 : villager.direction === "side" ? 16 : 10);
        } else {
          const vx = dx / distance, vy = dy / distance;
          const travel = Math.min(distance, villager.speed * (delta / 1000));
          villager.container.x += vx * travel;
          villager.container.y += vy * travel;
          const direction = Math.abs(vx) > Math.abs(vy) ? "side" : vy < 0 ? "up" : "down";
          villager.body.setFlipX(direction === "side" && vx < 0);
          if (villager.direction !== direction || !villager.body.anims.isPlaying) {
            villager.body.play(`${villager.key}-walk-${direction}`, true);
            villager.direction = direction;
          }
        }
      }

      villager.container.setDepth(villager.container.y);
      villager.nameTag.setPosition(villager.container.x, villager.container.y - 48);
      const playerDistance = Phaser.Math.Distance.Between(
        this.player.x, this.player.y, villager.container.x, villager.container.y
      );
      if (playerDistance < nearestDistance) {
        nearest = villager;
        nearestDistance = playerDistance;
      }
    }

    for (const villager of this.villagers) villager.nameTag.setVisible(villager === nearest);
    this.nearbyVillager = nearest;
    this.npcPrompt.setVisible(Boolean(nearest));
    if (nearest) {
      this.npcPrompt.setText(`E · talk to ${nearest.name}`);
      this.npcPrompt.setPosition(this.player.x, this.player.y - 56);
    }
    if (time < this.dialogUntil && this.dialogVillager) {
      this.npcDialog.setPosition(
        this.dialogVillager.container.x,
        this.dialogVillager.container.y - 58
      );
    } else {
      this.dialogVillager = null;
      this.npcDialog.setVisible(false);
    }
  }

  _talkToVillager(time) {
    const villager = this.nearbyVillager;
    if (!villager) return;
    this.dialogVillager = villager;
    this.dialogUntil = time + 2600;
    this.npcDialog.setText(villager.greeting);
    this.npcDialog.setPosition(villager.container.x, villager.container.y - 58);
    this.npcDialog.setVisible(true);
  }

  _fireflies() {
    this.flies = [];
    for (let i = 0; i < 32; i++) {
      const f = this.add.circle(
        this.islandCX + Phaser.Math.Between(-this.islandRX * 0.78, this.islandRX * 0.78),
        this.islandCY + Phaser.Math.Between(-this.islandRY * 0.76, this.islandRY * 0.76),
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
      this.zoomTarget = Phaser.Math.Clamp(this.zoomTarget + (dy > 0 ? -1 : 1), 1, 3);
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
    g.fillEllipse(this.islandCX, this.islandCY + this.islandRY * 0.42, WORLD.w - 360, 340);
    g.fillEllipse(this.islandCX - this.islandRX * 0.46, this.islandCY - this.islandRY * 0.42, 640, 210);
    g.fillEllipse(this.islandCX + this.islandRX * 0.46, this.islandCY - this.islandRY * 0.36, 600, 190);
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
    this._updateVillagers(time, delta);
    if (this.cafeDoor) {
      const nearCafe = Phaser.Math.Distance.Between(p.x, p.y, this.cafeDoor.x, this.cafeDoor.y) < 40
        && this.time.now > this.cafeLockUntil;
      this.cafePrompt.setVisible(nearCafe);
      if (nearCafe && Phaser.Input.Keyboard.JustDown(this.keyE)) {
        this.scene.start("cafe");
        return;
      }
    }
    if (this.nearbyVillager && Phaser.Input.Keyboard.JustDown(this.keyE)) {
      this._talkToVillager(time);
    }
    for (const f of this.flies) {
      f.x = f.baseX + Math.sin(time / 1400 + f.seed) * 26;
      f.y = f.baseY + Math.cos(time / 1900 + f.seed * 1.7) * 18;
      f.alpha = 0.35 + Math.sin(time / 700 + f.seed) * 0.3;
    }
  }
}
