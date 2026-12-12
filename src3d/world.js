const C = (hex) => {
  const n = parseInt(hex, 16);
  return new pc.Color(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const mat = (diffuse, opts = {}) => {
  const m = new pc.StandardMaterial();
  m.diffuse = C(diffuse);
  m.shininess = opts.gloss ?? 18;
  m.metalness = 0;
  if (opts.emissive) {
    m.emissive = C(opts.emissive);
    m.emissiveIntensity = opts.emissiveIntensity ?? 1;
  }
  if (opts.opacity != null) {
    m.opacity = opts.opacity;
    m.blendType = opts.additive ? pc.BLEND_ADDITIVE : pc.BLEND_NORMAL;
    m.depthWrite = !opts.additive;
  }
  m.update();
  return m;
};

const meshEntity = (app, name, geometry, material, pos, rot, scale) => {
  const e = new pc.Entity(name);
  const mesh = pc.Mesh.fromGeometry(app.graphicsDevice, geometry);
  e.addComponent("render", { meshInstances: [new pc.MeshInstance(mesh, material)] });
  if (pos) e.setPosition(pos[0], pos[1], pos[2]);
  if (rot) e.setEulerAngles(rot[0], rot[1], rot[2]);
  if (scale) e.setLocalScale(scale[0], scale[1], scale[2]);
  app.root.addChild(e);
  return e;
};

export function buildWorld(app) {
  const M = {
    grass: mat("86a860", { gloss: 4 }),
    grassDark: mat("74944f", { gloss: 4 }),
    water: mat("4f97a8", { gloss: 60, emissive: "235663", emissiveIntensity: 0.55 }),
    wood: mat("8a5a3c"),
    woodDark: mat("6e442c"),
    stone: mat("9a8f85", { gloss: 8 }),
    pine: mat("4a7050"),
    pineHi: mat("56805a"),
    trunk: mat("6e442c"),
    wall: mat("e8dcc0"),
    roof: mat("a8482f"),
    glow: mat("ffd98a", { emissive: "ffd98a", emissiveIntensity: 1.6, gloss: 2 }),
    emberMat: mat("ff9a3c", { emissive: "ff9a3c", emissiveIntensity: 2.4, opacity: 0.9, additive: true }),
    flameOuter: mat("f6a45c", { emissive: "f6a45c", emissiveIntensity: 1.8, opacity: 0.85, additive: true }),
    flameInner: mat("ffd98a", { emissive: "ffd98a", emissiveIntensity: 2.2, opacity: 0.9, additive: true }),
    shadow: mat("3a2a22", { opacity: 0.22 }),
  };

  const box = (hx, hy, hz, seg = 1) => new pc.BoxGeometry({ halfExtents: new pc.Vec3(hx, hy, hz), widthSegments: seg, lengthSegments: seg, heightSegments: seg });
  const cyl = (r, h, cap = 10) => new pc.CylinderGeometry({ radius: r, height: h, capSegments: cap, heightSegments: 1 });
  const cone = (baseR, peakR, h, cap = 9) => new pc.ConeGeometry({ baseRadius: baseR, peakRadius: peakR, height: h, capSegments: cap, heightSegments: 1 });
  const sph = (r, lat = 10, lon = 12) => new pc.SphereGeometry({ radius: r, latitudeBands: lat, longitudeBands: lon });

  const ground = meshEntity(app, "ground", box(20.5, 0.2, 30), M.grass, [-9.5, -0.2, 0]);
  ground.render.meshInstances[0].receiveShadow = true;

  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 4 + Math.random() * 22;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (x > 10) continue;
    meshEntity(app, "patch", cyl(0.5 + Math.random() * 0.9, 0.05, 8), Math.random() < 0.5 ? M.grassDark : M.grass, [x, 0.005, z]);
  }

  meshEntity(app, "lake", box(22, 0.1, 60), M.water, [22.5, -0.08, 0]);
  meshEntity(app, "shore", box(0.7, 0.12, 60), mat("cdb787"), [10.8, -0.04, 0]);

  for (let i = 0; i < 6; i++) {
    meshEntity(app, "plank", box(0.62, 0.06, 2.6), M.wood, [12.1 + i * 0.66, 0.18, 0.4]);
  }
  for (const [px, pz] of [[11.6, -0.9], [11.6, 1.7], [15.4, -0.9], [15.4, 1.7]]) {
    meshEntity(app, "post", cyl(0.09, 1.1, 8), M.woodDark, [px, -0.25, pz]);
  }
  const bucket = meshEntity(app, "bucket", cyl(0.16, 0.26, 8), M.woodDark, [14.2, 0.34, 0.4]);
  bucket.setEulerAngles(0, 30, 0);

  const stones = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const r = 0.85 + Math.random() * 0.12;
    const s = meshEntity(app, "stone", sph(0.24, 6, 7), M.stone, [Math.cos(a) * r, 0.14, Math.sin(a) * r]);
    s.setLocalScale(1, 0.72 + Math.random() * 0.35, 1);
    stones.push(s);
  }

  const charCoals = [];
  for (let i = 0; i < 5; i++) {
    charCoals.push(meshEntity(app, "coal", sph(0.09, 5, 6), mat("3a2422", { emissive: "c95a3a", emissiveIntensity: 0.9 }),
      [(Math.random() - 0.5) * 0.9, 0.12, (Math.random() - 0.5) * 0.9]));
  }

  const flames = [];
  const flameOuter = meshEntity(app, "flameOuter", cone(0.34, 0.03, 0.9, 8), M.flameOuter, [0, 0.45, 0]);
  const flameInner = meshEntity(app, "flameInner", cone(0.2, 0.02, 0.55, 7), M.flameInner, [0, 0.34, 0]);
  flames.push(flameOuter, flameInner);

  const fireLight = new pc.Entity("fireLight");
  fireLight.addComponent("light", {
    type: "omni",
    color: C("ffb066"),
    intensity: 2.6,
    range: 16,
    castShadows: false,
    falloffMode: pc.LIGHTFALLOFF_INVERSESQUARED,
  });
  fireLight.setPosition(0, 1.1, 0);
  app.root.addChild(fireLight);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const r = 1.9;
    const log = meshEntity(app, "logseat", cyl(0.19, 1.15, 9), M.wood, [Math.cos(a) * r, 0.19, Math.sin(a) * r]);
    log.setEulerAngles(90, (i / 4) * 360 + 45, 0);
  }

  const addCabin = (x, z, ry) => {
    const cabin = new pc.Entity("cabin");
    cabin.setPosition(x, 0, z);
    cabin.setEulerAngles(0, ry, 0);
    app.root.addChild(cabin);
    const base = new pc.Entity("base");
    base.addComponent("render", { meshInstances: [new pc.MeshInstance(pc.Mesh.fromGeometry(app.graphicsDevice, box(1.1, 1.15, 1.5)), M.wall)] });
    base.setLocalPosition(0, 0.95, 0);
    base.render.meshInstances[0].castShadow = true;
    cabin.addChild(base);
    const roof = new pc.Entity("roof");
    const roofMesh = pc.Mesh.fromGeometry(app.graphicsDevice, new pc.CylinderGeometry({ radius: 1.25, height: 2.9, capSegments: 3, heightSegments: 1 }));
    roof.addComponent("render", { meshInstances: [new pc.MeshInstance(roofMesh, M.roof)] });
    roof.setLocalPosition(0, 2.1, 0);
    roof.setLocalEulerAngles(90, 0, 180);
    roof.render.meshInstances[0].castShadow = true;
    cabin.addChild(roof);
    const door = new pc.Entity("door");
    door.addComponent("render", { meshInstances: [new pc.MeshInstance(pc.Mesh.fromGeometry(app.graphicsDevice, box(0.34, 0.55, 0.06)), M.woodDark)] });
    door.setLocalPosition(0, 0.47, 1.52);
    cabin.addChild(door);
    const win = new pc.Entity("win");
    win.addComponent("render", { meshInstances: [new pc.MeshInstance(pc.Mesh.fromGeometry(app.graphicsDevice, box(0.3, 0.3, 0.06)), M.glow)] });
    win.setLocalPosition(0.62, 1.15, 1.5);
    cabin.addChild(win);
    const chim = new pc.Entity("chim");
    chim.addComponent("render", { meshInstances: [new pc.MeshInstance(pc.Mesh.fromGeometry(app.graphicsDevice, box(0.18, 0.5, 0.18)), M.stone)] });
    chim.setLocalPosition(-0.55, 2.7, -0.4);
    cabin.addChild(chim);
    return cabin;
  };
  addCabin(-6.5, -4.5, 28);
  addCabin(4.8, -6.8, -18);
  addCabin(-4.2, 6.8, 165);

  const pines = [];
  const addPine = (x, z, s) => {
    const pine = new pc.Entity("pine");
    pine.setPosition(x, 0, z);
    pine.setLocalScale(s, s, s);
    app.root.addChild(pine);
    const trunk = new pc.Entity("trunk");
    trunk.addComponent("render", { meshInstances: [new pc.MeshInstance(pc.Mesh.fromGeometry(app.graphicsDevice, cyl(0.14, 1.1, 7)), M.trunk)] });
    trunk.setLocalPosition(0, 0.55, 0);
    pine.addChild(trunk);
    for (let i = 0; i < 3; i++) {
      const tier = new pc.Entity("tier" + i);
      tier.addComponent("render", { meshInstances: [new pc.MeshInstance(pc.Mesh.fromGeometry(app.graphicsDevice, cone(1.05 - i * 0.3, 0.05, 1.05, 8)), i % 2 ? M.pineHi : M.pine)] });
      tier.setLocalPosition(0, 1.2 + i * 0.72, 0);
      tier.render.meshInstances[0].castShadow = true;
      pine.addChild(tier);
    }
    pines.push(pine);
  };
  const pineSpots = [
    [-10.5, 1.5, 1.2], [-8.2, -8.8, 1.45], [7.6, 5.2, 1.1], [-2.5, -10.5, 1.3],
    [8.8, -3.4, 0.95], [-11.5, -3.8, 1.05], [3.2, 9.8, 1.25], [-7.8, 9.2, 1.0],
    [9.2, 8.6, 1.35], [0.5, -13.5, 1.15], [-13.2, 6.4, 0.9], [6.2, -11.6, 1.0],
  ];
  for (const [x, z, s] of pineSpots) addPine(x, z, s);

  const lanternSpots = [[-2.6, 2.4], [2.6, -2.4], [-1.4, -3.4], [1.4, 3.4]];
  for (const [x, z] of lanternSpots) {
    meshEntity(app, "lpost", cyl(0.05, 1.35, 6), M.woodDark, [x, 0.67, z]);
    meshEntity(app, "lcage", box(0.16, 0.2, 0.16), M.woodDark, [x, 1.42, z]);
    meshEntity(app, "lbulb", box(0.1, 0.13, 0.1), M.glow, [x, 1.42, z]);
  }

  const embers = [];
  const emberGeo = sph(0.035, 4, 5);
  for (let i = 0; i < 26; i++) {
    const e = meshEntity(app, "ember" + i, emberGeo, M.emberMat, [0, 0.5, 0]);
    embers.push({ e, t: Math.random(), spd: 0.24 + Math.random() * 0.3, seed: Math.random() * 10, baseX: (Math.random() - 0.5) * 0.5, baseZ: (Math.random() - 0.5) * 0.5 });
  }

  const player = new pc.Entity("player");
  app.root.addChild(player);
  const shadowE = meshEntity(app, "pshadow", cyl(0.3, 0.02, 12), M.shadow, [0, 0.03, 0]);
  player.addChild(shadowE);
  const bodyE = meshEntity(app, "pbody", sph(0.3, 10, 14), mat("f5efe6"), [0, 0.4, 0]);
  player.addChild(bodyE);
  const headE = meshEntity(app, "phead", sph(0.33, 10, 14), mat("f5efe6"), [0, 0.94, 0]);
  player.addChild(headE);
  const hatE = meshEntity(app, "phat", cone(0.32, 0.03, 0.34, 9), mat("c95a3a"), [0, 1.28, 0]);
  player.addChild(hatE);
  for (const ex of [-0.11, 0.11]) {
    const eye = meshEntity(app, "eye", sph(0.035, 5, 6), mat("3a2a22"), [ex, 0.97, 0.29]);
    player.addChild(eye);
  }
  const scarfE = meshEntity(app, "scarf", cyl(0.24, 0.1, 10), mat("d97a54"), [0, 0.7, 0]);
  player.addChild(scarfE);
  player.setPosition(2.6, 0, 3.2);
  player.render && (player.render.castShadows = false);

  const sun = new pc.Entity("sun");
  sun.addComponent("light", {
    type: "directional",
    color: C("ffd2a8"),
    intensity: 1.2,
    castShadows: true,
    shadowMapSize: 1024,
    shadowDistance: 55,
    shadowBias: 0.35,
    normalOffsetBias: 0.06,
  });
  sun.setEulerAngles(-38, 34, 0);
  sun.setPosition(14, 18, -10);
  app.root.addChild(sun);

  return { M, flames, fireLight, embers, player, bodyE, hatE, firePos: new pc.Vec3(0, 0.6, 0) };
}
