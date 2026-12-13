import { PALETTE as P, PLAYER_SPEED, CAFE, ASSET_V } from "../config.js";
import { ensurePlayerAnims } from "../pixel.js";

const SIDE_FACES_RIGHT = true; // user sheet row 5 faces right natively

const q = (v) => Math.round(v / 2) * 2;
const hex = (n) => "#" + n.toString(16).padStart(6, "0");
const VOID = 0x523d2e;
const IW = 640, IH = 400;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class CafeScene extends Phaser.Scene {
  constructor() { super("cafe"); }

  preload() {
    const v = `?v=${ASSET_V}`;
    this.load.spritesheet("player1", `assets/sprites/lofi/player.svg${v}`, { frameWidth: 32, frameHeight: 32 });
  }

  create() {
    this.cameras.main.setBackgroundColor(VOID);
    this.cameras.main.setZoom(2);
    this.cameras.main.centerOn(IW / 2, IH / 2);
    this.cameras.main.roundPixels = true;
    this.scale.on("resize", () => {
      this.cameras.main.centerOn(IW / 2, IH / 2);
    });

    this._buildTiles();
    ensurePlayerAnims(this);
    this._floor();
    this._walls();
    this._counter();
    this._furniture();
    this._player();
    this._prompt();

    this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,LEFT,DOWN,RIGHT");
    this.keyE = this.input.keyboard.addKey("E");
    this.coinsEl = document.getElementById("coins");
    this.exitLockUntil = this.time.now + 800;
  }

  _buildTiles() {
    if (this.textures.exists("cafeFloor")) this.textures.remove("cafeFloor");
    const texture = this.textures.createCanvas("cafeFloor", 16, 16);
    const ctx = texture.getContext();
    ctx.fillStyle = "#c8a47a"; ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = "#ddbc8b";
    ctx.fillRect(1, 1, 6, 6); ctx.fillRect(9, 1, 6, 6);
    ctx.fillRect(5, 9, 6, 6);
    ctx.fillStyle = "#b98e68";
    ctx.fillRect(8, 0, 1, 8); ctx.fillRect(0, 8, 5, 1); ctx.fillRect(12, 8, 4, 1);
    texture.refresh();
  }

  _floor() {
    const bFloor = this.add.blitter(0, 0, "cafeFloor").setDepth(1);
    for (let ty = 0; ty < Math.ceil(372 / 16); ty++) {
      for (let tx = 0; tx < Math.ceil(IW / 16); tx++) {
        bFloor.create(tx * 16, ty * 16);
      }
    }
    const rug = this.add.graphics().setDepth(2);
    rug.fillStyle(P.ink, 0.35); rug.fillRect(116, 196, 168, 104);   // pixel rug, blocky border
    rug.fillStyle(P.ember, 0.95); rug.fillRect(120, 200, 160, 96);
    rug.fillStyle(P.flameMid, 0.9); rug.fillRect(130, 210, 140, 76);
    rug.fillStyle(P.glow, 0.45); rug.fillRect(140, 220, 120, 56);
    rug.fillStyle(0xf5efe6, 0.5);
    for (let dx = 128; dx < 272; dx += 16) { rug.fillRect(dx, 202, 4, 4); rug.fillRect(dx, 290, 4, 4); }
  }

  _walls() {
    const g = this.add.graphics().setDepth(3);
    g.fillStyle(P.ink, 0.35); g.fillRect(0, 34, IW, 26);
    g.fillStyle(P.wallCream, 1); g.fillRect(0, 6, IW, 52);
    g.fillStyle(P.wallStone, 1); g.fillRect(0, 44, IW, 14);
    g.lineStyle(3, P.ink, 0.4); g.lineBetween(0, 58, IW, 58);
    for (const wx of [120, 250]) {
      g.fillStyle(P.glow, 1); g.fillRoundedRect(wx - 26, 14, 52, 30, 6);
      g.lineStyle(4, P.wood, 1); g.strokeRoundedRect(wx - 26, 14, 52, 30, 6);
      g.lineStyle(2, P.wood, 1);
      g.lineBetween(wx, 14, wx, 44); g.lineBetween(wx - 26, 29, wx + 26, 29);
      const beam = this.add.graphics().setDepth(2);
      beam.fillStyle(P.glow, 0.07);
      beam.fillTriangle(wx - 24, 58, wx + 24, 58, wx + 40, 220, wx - 40, 220);
      this.add.ellipse(wx, 220, 70, 24, P.glow, 0.1).setDepth(2).setBlendMode(Phaser.BlendModes.ADD);
    }
    this.add.text(185, 21, "Ember Café", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "13px", fontStyle: "700", color: hex(P.glow),
    }).setOrigin(0.5).setDepth(4);
    const wall = this.add.graphics().setDepth(3);
    wall.fillStyle(P.ink, 0.4); wall.fillRect(0, 360, IW, 40);
    wall.fillStyle(hex(0x6a4936), 1); wall.fillRect(0, 360, IW, 4);
    wall.fillStyle(P.wood, 1); wall.fillRoundedRect(296, 328, 48, 60, 6);
    wall.lineStyle(3, P.ink, 0.4); wall.strokeRoundedRect(296, 328, 48, 60, 6);
    wall.fillStyle(P.glow, 0.85); wall.fillRoundedRect(304, 336, 32, 20, 4);
    wall.fillStyle(P.glow, 1); wall.fillCircle(336, 374, 2);
    this.add.text(320, 316, "EXIT", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "10px", fontStyle: "700", color: hex(P.glow),
      backgroundColor: "#3a2a22aa", padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setDepth(4);
  }

  _counter() {
    const g = this.add.container(0, 0).setDepth(150);
    const b = this.add.graphics();
    b.fillStyle(P.ink, 0.25); b.fillRect(328, 94, 276, 62);
    b.fillStyle(P.roofOchre, 1); b.fillRect(330, 96, 272, 10);
    b.fillStyle(P.wood, 1); b.fillRect(330, 106, 272, 48);
    b.fillStyle(0x8f654e, 1); b.fillRect(330, 106, 272, 6);
    b.fillStyle(P.ink, 0.2);
    for (const px of [370, 440, 510]) b.fillRect(px, 112, 3, 36);
    b.fillStyle(0x3a2a22, 1); b.fillRoundedRect(348, 66, 30, 24, 3);
    b.fillStyle(P.glow, 1); b.fillCircle(363, 74, 4);
    b.lineStyle(2, P.ink, 0.5); b.strokeRoundedRect(348, 66, 30, 24, 3);
    b.fillStyle(0xf5efe6, 1);
    b.fillRect(400, 90, 8, 7); b.fillRect(414, 90, 8, 7); b.fillRect(428, 90, 8, 7);
    b.fillStyle(P.ember, 1); b.fillRect(400, 89, 8, 2); b.fillRect(414, 89, 8, 2); b.fillRect(428, 89, 8, 2);
    b.fillStyle(0xf5efe6, 0.9); b.fillEllipse(470, 92, 18, 10);
    b.fillStyle(P.blossom, 1); b.fillCircle(470, 86, 3);
    g.add(b);
    for (const [mx, my] of [[404, 82], [418, 82], [432, 82], [363, 58]]) {
      const steam = this.add.circle(mx, my, 2, 0xf5efe6, 0.5).setDepth(151);
      this.tweens.add({
        targets: steam, y: my - 18, alpha: 0, duration: 1800, repeat: -1, delay: Phaser.Math.Between(0, 1200),
        onRepeat: () => { steam.y = my; steam.alpha = 0.5; },
      });
    }
    const menu = this.add.graphics().setDepth(4);
    menu.fillStyle(P.ink, 0.5); menu.fillRoundedRect(470, 14, 120, 36, 5);
    menu.lineStyle(2, P.wood, 1); menu.strokeRoundedRect(470, 14, 120, 36, 5);
    this.add.text(480, 19, "TODAY'S MENU\nHouse latte · 1 coin", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "7px", color: "#f5e6c8",
      lineSpacing: 3,
    }).setDepth(5);
    const barista = this.add.container(540, 74).setDepth(84);
    const bb = this.add.graphics();
    bb.fillStyle(P.ink, 0.16); bb.fillEllipse(0, 2, 26, 9);
    bb.fillStyle(P.wallStone, 1); bb.fillRoundedRect(-10, -26, 20, 28, 8);
    bb.fillStyle(P.ember, 1); bb.fillRect(-10, -14, 20, 4);
    bb.fillStyle(P.roofOchre, 1); bb.fillEllipse(0, q(-26), q(23), q(13));
    bb.fillStyle(P.ink, 1); bb.fillCircle(-4, -16, 2); bb.fillCircle(4, -16, 2);
    bb.fillStyle(P.ember, 0.7); bb.fillRect(-3, -10, 6, 2);
    barista.add(bb);
    this.tweens.add({ targets: bb, scaleY: { from: 1, to: 1.05 }, duration: 1500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const bubble = this.add.text(540, 30, "fresh pot on!", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "10px", color: hex(P.ink),
      backgroundColor: "#f5efe6dd", padding: { x: 5, y: 3 },
    }).setOrigin(0.5).setDepth(152).setAlpha(0);
    this.tweens.add({ targets: bubble, alpha: 1, duration: 500, delay: 900, yoyo: true, hold: 2600 });
  }

  _table(x, y, laptop) {
    const g = this.add.container(x, y).setDepth(y);
    const b = this.add.graphics();
    b.fillStyle(P.ink, 0.2); b.fillEllipse(0, 6, 66, 16);
    b.fillStyle(0x6a4936, 1); b.fillRect(-3, -10, 6, 14);
    b.fillStyle(P.wood, 1); b.fillEllipse(0, -12, 58, 22);
    b.fillStyle(0x8f654e, 0.8); b.fillEllipse(-6, -15, 34, 10);
    b.fillStyle(0xf5efe6, 1); b.fillRect(-4, -22, 8, 8);
    b.fillStyle(P.ember, 1); b.fillRect(-4, -23, 8, 2);
    if (laptop) {
      b.fillStyle(0x3a2a22, 1); b.fillRect(6, -24, 18, 3);
      b.fillStyle(0x4a372d, 1); b.fillRect(8, -34, 14, 11);
      b.fillStyle(P.glow, 0.85); b.fillRect(9, -33, 12, 9);
    }
    for (const sx of [-36, 36]) {
      b.fillStyle(P.ink, 0.2); b.fillEllipse(sx, 2, 20, 7);
      b.fillStyle(P.cobbleShadow, 1); b.fillRoundedRect(sx - 8, -14, 16, 16, 5);
      b.fillStyle(P.cobble, 1); b.fillRoundedRect(sx - 8, -14, 16, 8, 5);
    }
    g.add(b);
    const steam = this.add.circle(x - 0, y - 30, 2, 0xf5efe6, 0.45).setDepth(y + 1);
    this.tweens.add({
      targets: steam, y: y - 48, alpha: 0, duration: 1900, repeat: -1, delay: Phaser.Math.Between(0, 900),
      onRepeat: () => { steam.y = y - 30; steam.alpha = 0.45; },
    });
  }

  _furniture() {
    const shelf = this.add.graphics().setDepth(70);
    shelf.fillStyle(P.ink, 0.3); shelf.fillRoundedRect(34, 56, 82, 150, 4);
    shelf.fillStyle(P.wood, 1); shelf.fillRoundedRect(38, 60, 74, 142, 3);
    const spines = [P.blossom, P.roofOchre, P.mushroom, P.ember, P.glow, P.wallStone];
    for (let row = 0; row < 3; row++) {
      const ry = 68 + row * 46;
      shelf.fillStyle(0x4a372d, 1); shelf.fillRect(38, ry + 34, 74, 4);
      const rnd = mulberry32(row * 7 + 3);
      let bx = 42;
      while (bx < 104) {
        const w = 4 + ((rnd() * 4) | 0);
        const h = 20 + ((rnd() * 8) | 0);
        shelf.fillStyle(spines[(rnd() * spines.length) | 0], 1);
        shelf.fillRect(bx, ry + 34 - h, w, h);
        bx += w + 1;
      }
    }
    this._table(150, 210, false);
    this._table(350, 240, true);
    const guests = [
      { x: 150, y: 198, frame: 10 },
      { x: 350, y: 228, frame: 16 },
    ];
    for (const guest of guests) {
      const customer = this.add.sprite(guest.x, guest.y, "player1", guest.frame)
        .setOrigin(0.5, 1).setScale(1.7).setDepth(guest.y);
      this.tweens.add({
        targets: customer, y: guest.y - 2, duration: 1700,
        yoyo: true, repeat: -1, ease: "Sine.easeInOut",
      });
    }
    const plant = this.add.container(586, 330).setDepth(330);
    const pb = this.add.graphics();
    pb.fillStyle(P.ink, 0.18); pb.fillEllipse(0, 2, 26, 8);
    pb.fillStyle(P.cobbleShadow, 1); pb.fillRoundedRect(-11, -16, 22, 18, 4);
    pb.fillStyle(P.cobble, 1); pb.fillRoundedRect(-11, -16, 22, 9, 4);
    pb.fillStyle(P.grassLo, 1);
    pb.fillCircle(-8, -24, 8); pb.fillCircle(8, -24, 8); pb.fillCircle(0, -32, 9);
    pb.fillStyle(P.grassHi, 0.8); pb.fillCircle(-4, -28, 4);
    plant.add(pb);
    const lamp = this.add.container(80, 310).setDepth(310);
    const lb = this.add.graphics();
    lb.fillStyle(P.ink, 0.18); lb.fillEllipse(2, 3, 20, 7);
    lb.fillStyle(P.wood, 1); lb.fillRoundedRect(-2, -40, 5, 42, 2);
    lb.fillStyle(P.ink, 0.3); lb.fillCircle(0, -46, 10);
    lb.fillStyle(P.glow, 1); lb.fillCircle(0, -46, 8);
    lamp.add(lb);
    this.add.ellipse(80, 316, 90, 30, P.glow, 0.12).setDepth(2).setBlendMode(Phaser.BlendModes.ADD);
    this.add.circle(80, -46 + 310, 26, P.glow, 0.16).setDepth(311).setBlendMode(Phaser.BlendModes.ADD);
  }

  _player() {
    this.player = this.add.container(320, 320);
    const shadow = this.add.graphics();
    shadow.fillStyle(P.ink, 0.18); shadow.fillEllipse(0, 2, 30, 10);
    this.player.add(shadow);
    const body = this.add.sprite(0, 2, "player1", 10).setOrigin(0.5, 1).setScale(2);
    this.player.add(body);
    this.playerBody = body;
    this.lastDir = "down";
  }

  _prompt() {
    this.exitPrompt = this.add.text(320, 290, "press E to step outside", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "11px", color: "#f5efe6",
      backgroundColor: "#2a221dd9", padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setDepth(200).setVisible(false);
    this.orderPrompt = this.add.text(470, 176, "E · house latte (1 coin)", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "10px", color: "#f5efe6",
      backgroundColor: "#2a221dd9", padding: { x: 7, y: 4 },
    }).setOrigin(0.5).setDepth(200).setVisible(false);
    this.orderMessage = this.add.text(470, 204, "", {
      fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "10px", color: hex(P.ink),
      backgroundColor: "#f5e6c8ee", padding: { x: 7, y: 4 },
    }).setOrigin(0.5).setDepth(201).setVisible(false);
  }

  _orderCoffee() {
    const coins = Number(this.coinsEl.textContent);
    if (coins < 1) {
      this.orderMessage.setText("Earn a coin by finishing a focus session.");
    } else {
      this.coinsEl.textContent = String(coins - 1);
      this.orderMessage.setText("One warm latte, coming right up!");
      const cup = this.add.container(this.player.x + 24, this.player.y - 38).setDepth(210);
      const art = this.add.graphics();
      art.fillStyle(P.wallCream, 1); art.fillRoundedRect(-6, -7, 12, 12, 2);
      art.lineStyle(2, P.wallCream, 1); art.strokeCircle(7, -2, 3);
      art.fillStyle(P.roofOchre, 1); art.fillRect(-4, -5, 8, 2);
      cup.add(art);
      this.tweens.add({
        targets: cup, y: cup.y - 10, alpha: 0, duration: 1800,
        onComplete: () => cup.destroy(),
      });
    }
    this.orderMessage.setVisible(true);
    this.time.delayedCall(2600, () => this.orderMessage?.setVisible(false));
  }

  _blocked(x, y) {
    const inRect = (rx, ry, rw, rh) => x > rx - 14 && x < rx + rw + 14 && y > ry - 12 && y < ry + rh + 12;
    if (inRect(330, 96, 272, 54)) return true;
    if (inRect(34, 56, 82, 150)) return true;
    if (Phaser.Math.Distance.Between(x, y, 150, 210) < 34) return true;
    if (Phaser.Math.Distance.Between(x, y, 350, 240) < 34) return true;
    if (Phaser.Math.Distance.Between(x, y, 586, 330) < 22) return true;
    if (Phaser.Math.Distance.Between(x, y, 80, 310) < 18) return true;
    return false;
  }

  update(time, delta) {
    const p = this.player;
    let vx = 0, vy = 0;
    if (this.keys.A.isDown || this.keys.LEFT.isDown) vx -= 1;
    if (this.keys.D.isDown || this.keys.RIGHT.isDown) vx += 1;
    if (this.keys.W.isDown || this.keys.UP.isDown) vy -= 1;
    if (this.keys.S.isDown || this.keys.DOWN.isDown) vy += 1;
    if (vx || vy) {
      const len = Math.hypot(vx, vy);
      const oldX = p.x, oldY = p.y;
      p.x = Phaser.Math.Clamp(p.x + (vx / len) * PLAYER_SPEED * (delta / 1000), 30, IW - 30);
      p.y = Phaser.Math.Clamp(p.y + (vy / len) * PLAYER_SPEED * (delta / 1000), 78, 348);
      if (this._blocked(p.x, p.y)) { p.x = oldX; p.y = oldY; }
      if (vx < 0) {
        this.playerBody.play("walk-side", true); this.playerBody.setFlipX(SIDE_FACES_RIGHT);
        this.lastDir = "side";
      } else if (vx > 0) {
        this.playerBody.play("walk-side", true); this.playerBody.setFlipX(!SIDE_FACES_RIGHT);
        this.lastDir = "side";
      } else if (vy < 0) {
        this.playerBody.play("walk-up", true); this.lastDir = "up";
      } else {
        this.playerBody.play("walk-down", true); this.lastDir = "down";
      }
    } else {
      this.playerBody.anims.stop();
      this.playerBody.setFrame(this.lastDir === "up" ? 13 : this.lastDir === "side" ? 16 : 10);
    }
    p.setDepth(p.y);
    const nearCounter = Phaser.Math.Distance.Between(p.x, p.y, 470, 176) < 70;
    this.orderPrompt.setVisible(nearCounter);
    if (nearCounter && Phaser.Input.Keyboard.JustDown(this.keyE)) {
      this._orderCoffee();
    }
    const nearDoor = Phaser.Math.Distance.Between(p.x, p.y, 320, 350) < 34
      && this.time.now > this.exitLockUntil;
    this.exitPrompt.setVisible(nearDoor);
    if (nearDoor && Phaser.Input.Keyboard.JustDown(this.keyE)) {
      this.scene.start("town", { x: CAFE.x, y: CAFE.y + 62 });
    }
  }
}
