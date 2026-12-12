export function createAudio() {
  let ctx = null;
  let masterGain = null;
  let fireGain = null;
  let lofiGain = null;
  const vol = { master: 0.8, fire: 0.7, lofi: 0.5 };
  let lofiTimer = null;

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = vol.master;
    masterGain.connect(ctx.destination);

    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 800;
    fireGain = ctx.createGain();
    fireGain.gain.value = vol.fire * 0.4;
    src.connect(lp);
    lp.connect(fireGain);
    fireGain.connect(masterGain);
    src.start();

    const vlen = ctx.sampleRate * 2;
    const vbuf = ctx.createBuffer(1, vlen, ctx.sampleRate);
    const vd = vbuf.getChannelData(0);
    for (let i = 0; i < vlen; i++) vd[i] = (Math.random() * 2 - 1) * 0.4;
    const vsrc = ctx.createBufferSource();
    vsrc.buffer = vbuf;
    vsrc.loop = true;
    const vlp = ctx.createBiquadFilter();
    vlp.type = "bandpass";
    vlp.frequency.value = 2400;
    vlp.Q.value = 0.4;
    const vgain = ctx.createGain();
    vgain.gain.value = vol.lofi * 0.025;
    vsrc.connect(vlp);
    vlp.connect(vgain);
    vgain.connect(masterGain);
    vsrc.start();

    const chords = [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [130.81, 196.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ];
    let chordIdx = 0;
    function playChord() {
      if (!ctx || vol.lofi <= 0.01) return;
      const t = ctx.currentTime;
      const notes = chords[chordIdx % chords.length];
      chordIdx++;
      const lp2 = ctx.createBiquadFilter();
      lp2.type = "lowpass";
      lp2.frequency.value = 1100;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0, t);
      cg.gain.linearRampToValueAtTime(vol.lofi * 0.05, t + 1.4);
      cg.gain.linearRampToValueAtTime(0, t + 4.6);
      lp2.connect(cg);
      cg.connect(masterGain);
      for (const f of notes) {
        for (const det of [-2.5, 2.5]) {
          const o = ctx.createOscillator();
          o.type = "triangle";
          o.frequency.value = f;
          o.detune.value = det;
          o.connect(lp2);
          o.start(t);
          o.stop(t + 4.8);
        }
      }
      const mel = notes[1 + (chordIdx % 2)] * 2;
      const mo = ctx.createOscillator();
      mo.type = "sine";
      mo.frequency.value = mel;
      const mg = ctx.createGain();
      mg.gain.setValueAtTime(0, t + 0.6);
      mg.gain.linearRampToValueAtTime(vol.lofi * 0.045, t + 0.85);
      mg.gain.linearRampToValueAtTime(0, t + 2.4);
      mo.connect(mg);
      mg.connect(masterGain);
      mo.start(t + 0.6);
      mo.stop(t + 2.5);
    }
    playChord();
    lofiTimer = setInterval(playChord, 4400);
  }

  function resume() {
    ensure();
    if (ctx && ctx.state === "suspended") ctx.resume();
  }

  function cracklePop() {
    if (!ctx || vol.fire <= 0.01 || fireGain.gain.value <= 0.001) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = 260 + Math.random() * 1500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.03 + Math.random() * 0.09, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05 + Math.random() * 0.09);
    o.connect(g);
    g.connect(fireGain);
    o.start(t);
    o.stop(t + 0.2);
  }
  setInterval(cracklePop, 150);

  function chime() {
    resume();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const g = ctx.createGain();
      const t = t0 + i * 0.14;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g);
      g.connect(masterGain);
      o.start(t);
      o.stop(t + 0.75);
    });
  }

  function setVol(kind, v) {
    vol[kind] = v;
    if (!ctx) return;
    if (kind === "master") masterGain.gain.value = v;
    if (kind === "fire") fireGain.gain.value = v * 0.4;
  }

  function setFireProximity(g) {
    if (!ctx) return;
    fireGain.gain.value = vol.fire * 0.4 * g;
  }

  return { resume, chime, setVol, setFireProximity, vol };
}
