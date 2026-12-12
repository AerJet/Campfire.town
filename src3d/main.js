import { buildWorld } from "./world.js";
import { initHUD } from "./hud.js";
import { createAudio } from "./audio.js";

const banner = (msg) => {
  const el = document.getElementById("bootError");
  if (el) { el.textContent = msg; el.style.display = "block"; }
};

if (typeof pc === "undefined") {
  banner("PlayCanvas engine failed to load — check your connection and hard-refresh (Ctrl+Shift+R).");
} else {
  boot().catch((err) => {
    console.error(err);
    banner("Failed to start: " + err.message);
  });
}

async function boot() {
  const canvas = document.getElementById("app3d");
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const app = new pc.Application(canvas, {
    graphicsDeviceOptions: {
      antialias: true,
      devicePixelRatio: dpr,
      powerPreference: "high-performance",
      alpha: false,
    },
  });
  app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(pc.RESOLUTION_AUTO);

  app.scene.fog.type = pc.FOG_LINEAR;
  app.scene.fog.color = new pc.Color(0.9, 0.68, 0.5);
  app.scene.fog.start = 40;
  app.scene.fog.end = 120;
  app.scene.ambientLight.set(0.5, 0.46, 0.45);

  const world = buildWorld(app);

  const camera = new pc.Entity("camera");
  camera.addComponent("camera", {
    fov: 55,
    nearClip: 0.2,
    farClip: 140,
    clearColor: new pc.Color(0.93, 0.66, 0.45),
  });
  app.root.addChild(camera);

  const audio = createAudio();
  const hud = initHUD(audio);

  const target = new pc.Vec3(0, 1.1, 0);
  let yaw = -0.85;
  let pitch = 0.5;
  let dist = 14.5;

  function updateCamera() {
    pitch = Math.max(0.15, Math.min(1.35, pitch));
    dist = Math.max(6.5, Math.min(22, dist));
    const cp = Math.cos(pitch);
    camera.setPosition(
      target.x + dist * cp * Math.cos(yaw),
      target.y + dist * Math.sin(pitch),
      target.z + dist * cp * Math.sin(yaw)
    );
    camera.lookAt(target);
  }
  updateCamera();

  let dragging = false;
  let lastX = 0, lastY = 0;
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    audio.resume();
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    yaw -= (e.clientX - lastX) * 0.005;
    pitch += (e.clientY - lastY) * 0.004;
    lastX = e.clientX;
    lastY = e.clientY;
    updateCamera();
  });
  window.addEventListener("pointerup", () => (dragging = false));
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    dist += e.deltaY * 0.012;
    updateCamera();
  }, { passive: false });

  const keys = {};
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    keys[e.key.toLowerCase()] = true;
    audio.resume();
  });
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

  const fwd = new pc.Vec3();
  const rightv = new pc.Vec3();
  const move = new pc.Vec3();
  const SPEED = 4.4;
  let walkT = 0;
  let facing = 0;

  app.on("update", (dt) => {
    const time = performance.now() / 1000;

    const flick = 0.82 + 0.22 * Math.sin(time * 9.3) + 0.12 * Math.sin(time * 23.7) + 0.08 * Math.sin(time * 4.1);
    world.fireLight.light.intensity = 2.6 * flick;
    world.flames.forEach((f, i) => {
      const s = 1 + 0.12 * Math.sin(time * (11 + i * 3) + i) + 0.06 * Math.sin(time * 27 + i * 2);
      f.setLocalScale(1, s, 1);
      f.setEulerAngles(Math.sin(time * 3 + i) * 4, 0, Math.cos(time * 2.4 + i) * 4);
    });

    for (const p of world.embers) {
      p.t += dt * p.spd;
      if (p.t > 1) {
        p.t = 0;
        p.baseX = (Math.random() - 0.5) * 0.5;
        p.baseZ = (Math.random() - 0.5) * 0.5;
      }
      const r = p.t;
      const wig = Math.sin(time * 2.2 + p.seed) * 0.22 * r;
      p.e.setPosition(p.baseX + wig, 0.35 + r * 3.4, p.baseZ + Math.cos(time * 1.8 + p.seed) * 0.18 * r);
      const sc = Math.max(0.05, 1.15 - r) * (0.7 + 0.5 * Math.sin(time * 6 + p.seed));
      p.e.setLocalScale(sc, sc, sc);
    }

    const p = world.player;
    fwd.set(target.x - camera.getPosition().x, 0, target.z - camera.getPosition().z).normalize();
    rightv.set(-fwd.z, 0, fwd.x);
    move.set(0, 0, 0);
    if (keys["w"] || keys["arrowup"]) move.add(fwd);
    if (keys["s"] || keys["arrowdown"]) move.sub(fwd);
    if (keys["d"] || keys["arrowright"]) move.add(rightv);
    if (keys["a"] || keys["arrowleft"]) move.sub(rightv);

    if (move.lengthSq() > 0.0001) {
      move.normalize().scale(SPEED * dt);
      const nx = p.getPosition().x + move.x;
      const nz = p.getPosition().z + move.z;
      const rad = Math.sqrt(nx * nx + nz * nz);
      if (rad < 24 && nx < 11.2) p.setPosition(nx, 0, nz);
      const targetFacing = Math.atan2(move.x, move.z);
      let d = targetFacing - facing;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      facing += d * Math.min(1, dt * 10);
      walkT += dt * 9;
      world.bodyE.setLocalPosition(0, 0.4 + Math.abs(Math.sin(walkT)) * 0.05, 0);
      world.hatE.setLocalPosition(0, 1.28 + Math.abs(Math.sin(walkT)) * 0.045, 0);
    } else {
      world.bodyE.setLocalPosition(0, 0.4 + Math.sin(time * 1.8) * 0.012, 0);
    }
    p.setLocalEulerAngles(0, (facing * 180) / Math.PI, 0);

    const dp = p.getPosition().distance(world.firePos);
    audio.setFireProximity(Math.max(0.06, 1 - dp / 15));

    hud.tick();
  });

  app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(pc.RESOLUTION_AUTO);
  window.addEventListener("resize", () => {
    app.resizeCanvas();
    updateCamera();
  });
  app.resizeCanvas();
  app.start();
  window.__app = app;
  window.__cam = camera;
}
