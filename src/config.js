export const CONFIG = {
  supabase: {
    url: "", // https://YOURPROJECT.supabase.co
    anonKey: "", // public anon key
  },
  aiProxy: "", // https://your-worker.your-name.workers.dev/chat
};

export const PALETTE = {
  skyTop: 0x2a1c2e, skyMid: 0x4a2c3a, skyHorizon: 0xc96a4a,
  grass: 0x7a9a5e, grassHi: 0x88a86a,
  path: 0xd9b98a, pathShadow: 0xb5a37c,
  cobble: 0xcbb98e, cobbleShadow: 0xb5a37c,
  wallCream: 0xe8dcc0, wallStone: 0xd9c9a8, wood: 0x7c5642,
  roofTerracotta: 0xd97a54, roofOchre: 0xe8a864,
  glow: 0xffd98a, flameCore: 0xffd98a, flameMid: 0xf6a45c, ember: 0xc95a3a,
  water: 0x8fb8b6, waterHi: 0xa9cfd8, waterDeep: 0x7ea9a9,
  sand: 0xe6d5a7, sandHi: 0xefe0b0, sandLo: 0xcdb787,
  grassLo: 0x6f8c55, roofShade: 0xb85f42, cobbleHi: 0xdccaa0,
  blossom: 0xe8a0b8,
  fog: 0x3a2434, ink: 0x3a2a22,
  mushroom: 0x88d8c8,
};

// bump this on every deploy so browsers never reuse stale cached sprites
export const ASSET_V = "v12";

export const WORLD = { w: 3360, h: 2520, zoom: 1 }; // integer zoom keeps pixels crisp
export const PLAYER_SPEED = 215;
export const CAFE = { x: WORLD.w / 2 + 252, y: WORLD.h / 2 - 266 };
