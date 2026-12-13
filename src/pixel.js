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

// Chibi player, 20x26 canvas, drawn in 2px blocks. Two frames for the walk cycle.
export function makePlayerTex(scene, key) {
  for (const frame of [0, 1]) {
    canvasTex(scene, `${key}${frame}`, 20, 26, (ctx) => {
      ctx.fillStyle = hex(P.roofTerracotta); ctx.fillRect(6, 1, 8, 4);   // hat dome
      ctx.fillStyle = hex(P.roofOchre); ctx.fillRect(8, 1, 4, 2);        // hat highlight
      ctx.fillStyle = hex(P.roofTerracotta); ctx.fillRect(3, 5, 14, 2);  // brim
      ctx.fillStyle = hex(P.wallCream); ctx.fillRect(5, 7, 10, 6);       // face
      ctx.fillStyle = hex(0x3a2a22); ctx.fillRect(7, 9, 2, 2); ctx.fillRect(11, 9, 2, 2); // eyes
      ctx.fillStyle = hex(P.wallCream); ctx.fillRect(5, 13, 10, 6);      // tunic
      ctx.fillStyle = hex(P.ember); ctx.fillRect(5, 17, 10, 2);          // belt
      ctx.fillStyle = hex(0x6a4936);                                      // boots
      if (frame === 0) { ctx.fillRect(5, 19, 4, 5); ctx.fillRect(11, 19, 4, 5); }
      else { ctx.fillRect(3, 19, 4, 5); ctx.fillRect(13, 19, 4, 5); }
    });
  }
}

// Blocky leafy tree (green or blossom), 48x68 canvas.
export function makeTreeTex(scene, key, blossom) {
  const leaf = blossom ? P.blossom : P.grass;
  const leafHi = blossom ? 0xf2bcc9 : P.grassHi;
  const leafLo = blossom ? 0xc9859a : P.grassLo;
  canvasTex(scene, key, 48, 68, (ctx) => {
    ctx.fillStyle = hex(P.wood); ctx.fillRect(21, 42, 6, 22);          // trunk
    ctx.fillStyle = hex(0x6a4936); ctx.fillRect(25, 42, 2, 22);        // trunk shade
    ctx.fillStyle = hex(leaf);                                          // canopy blob (blocky rows)
    ctx.fillRect(18, 2, 12, 8);
    ctx.fillRect(12, 8, 24, 10);
    ctx.fillRect(6, 16, 36, 14);
    ctx.fillRect(4, 28, 40, 10);
    ctx.fillRect(8, 38, 32, 8);
    ctx.fillRect(14, 44, 20, 4);
    ctx.fillStyle = hex(leafLo);                                        // lower shade
    ctx.fillRect(6, 32, 14, 8); ctx.fillRect(10, 40, 14, 6); ctx.fillRect(14, 44, 10, 4);
    ctx.fillStyle = hex(leafHi);                                        // top highlight
    ctx.fillRect(18, 2, 10, 4); ctx.fillRect(12, 8, 10, 4); ctx.fillRect(30, 18, 8, 4);
    if (blossom) {
      ctx.fillStyle = hex(0xf5efe6);
      ctx.fillRect(12, 12, 2, 2); ctx.fillRect(30, 26, 2, 2); ctx.fillRect(18, 36, 2, 2);
    }
  });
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
