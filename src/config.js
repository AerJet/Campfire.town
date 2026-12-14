export const CONFIG = {
  supabase: {
    url: "", // https://YOURPROJECT.supabase.co
    anonKey: "", // public anon key
  },
  aiProxy: "", // https://your-worker.your-name.workers.dev/chat
};

export const PALETTE = {
  skyTop: 0x2a1c2e, skyMid: 0x4a2c3a, skyHorizon: 0xc96a4a,
  grass: 0xcbd58a, grassHi: 0xdce49b,
  path: 0xe6d59c, pathShadow: 0xc7b77e,
  cobble: 0xe6d59c, cobbleShadow: 0xc7b77e,
  wallCream: 0xe8dcc0, wallStone: 0xd9c9a8, wood: 0x7c5642,
  roofTerracotta: 0xd97a54, roofOchre: 0xe8a864,
  glow: 0xffd98a, flameCore: 0xffd98a, flameMid: 0xf6a45c, ember: 0xc95a3a,
  water: 0x8fb8b6, waterHi: 0xa9cfd8, waterDeep: 0x7ea9a9,
  sand: 0xede0b2, sandHi: 0xf3e9c4, sandLo: 0xd6c493,
  grassLo: 0xb5c779, roofShade: 0xb85f42, cobbleHi: 0xf3e7b6,
  blossom: 0xe8a0b8,
  fog: 0x9b8c5b, ink: 0x3a2a22,
  mushroom: 0x88d8c8,
};

// bump this on every deploy so browsers never reuse stale cached sprites
export const ASSET_V = "v14";

export const WORLD = { w: 3360, h: 2520, zoom: 3 }; // integer zoom keeps pixels crisp and chunky
export const PLAYER_SPEED = 215;
export const CAFE = { x: WORLD.w / 2, y: WORLD.h / 2 - 96 };
