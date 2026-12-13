// Shared pixel-art texture builders: chunky 2px blocks + programmatic 1px ink outline.
import { PALETTE as P } from "./config.js";

const hex = (n) => "#" + n.toString(16).padStart(6, "0");
const INK = [0x3a, 0x2a, 0x22];

function canvasTex(scene, key, w, h, draw, outlined = true) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  draw(ctx);
  if (outlined) addOutline(ctx, w, h);
  tex.refresh();
  return tex;
}

// Classic pixel-art silhouette: 1px ink outline around every opaque pixel.
function addOutline(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const a = (x, y) => (y < 0 || x < 0 || x >= w || y >= h) ? 0 : d[(y * w + x) * 4 + 3];
  const add = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] === 0 && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) add.push(i);
    }
  }
  for (const i of add) {
    d[i] = INK[0]; d[i + 1] = INK[1]; d[i + 2] = INK[2]; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

// Player walk anims from the user's 32x32 spritesheet (3 cols x 6 rows):
// row 3 = down, row 4 = up, row 5 = side. Middle frame of each row = idle.
export function ensurePlayerAnims(scene) {
  if (!scene.anims.exists("walk-down")) {
    scene.anims.create({ key: "walk-down", frames: scene.anims.generateFrameNumbers("player1", { frames: [9, 10, 11] }), frameRate: 9, repeat: -1 });
    scene.anims.create({ key: "walk-up", frames: scene.anims.generateFrameNumbers("player1", { frames: [12, 13, 14] }), frameRate: 9, repeat: -1 });
    scene.anims.create({ key: "walk-side", frames: scene.anims.generateFrameNumbers("player1", { frames: [15, 16, 17] }), frameRate: 9, repeat: -1 });
  }
}

// Chunky bonfire flame, 20x28 canvas.
export function makeFlameTex(scene, key) {
  canvasTex(scene, key, 20, 28, (ctx) => {
    ctx.fillStyle = hex(P.ember);                                       // outer
    ctx.fillRect(8, 0, 4, 4); ctx.fillRect(6, 4, 8, 4); ctx.fillRect(4, 8, 12, 8);
    ctx.fillRect(2, 16, 16, 8); ctx.fillRect(4, 24, 12, 4);
    ctx.fillStyle = hex(P.flameMid);                                    // mid
    ctx.fillRect(6, 8, 8, 6); ctx.fillRect(4, 14, 12, 12);
    ctx.fillStyle = hex(P.flameCore);                                   // core
    ctx.fillRect(7, 14, 6, 12);
  }, false);
}

// Sea-foam dashes, 14x4 canvas (no outline, alpha-tinted white).
export function makeFoamTex(scene, key) {
  canvasTex(scene, key, 14, 4, (ctx) => {
    ctx.fillStyle = "#f5efe6";
    ctx.fillRect(0, 0, 4, 2); ctx.fillRect(6, 2, 4, 2); ctx.fillRect(11, 0, 3, 2);
  }, false);
}
