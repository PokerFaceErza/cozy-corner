// ============ SOUND: soft ambience made in the browser (no audio files) ============
// fire crackle, rain, wind, café room tone and spring birds — mixed per scene / weather.
const sound = (() => {
  let ac = null, master = null;
  const layers = {};
  function noise(kind) {
    const len = ac.sampleRate * 3, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
    let last = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else if (kind === "pink") { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.12; }
      else d[i] = w;
    }
    return b;
  }
  function loop(kind, type, freq, q = 0.7) {
    const src = ac.createBufferSource(); src.buffer = noise(kind); src.loop = true;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.value = 0;
    src.connect(f).connect(g).connect(master); src.start();
    return { g, f };
  }
  function init() {
    if (ac) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = settings.vol * 0.7; master.connect(ac.destination);
    layers.fire = loop("brown", "lowpass", 500);
    layers.rain = loop("pink", "bandpass", 2200, 0.4);
    layers.wind = loop("brown", "bandpass", 380, 0.8);
    layers.room = loop("brown", "lowpass", 260);
    // wind gusts
    const lfo = ac.createOscillator(), lg2 = ac.createGain(); lfo.frequency.value = 0.07; lg2.gain.value = 160; lfo.connect(lg2).connect(layers.wind.f.frequency); lfo.start();
    setInterval(crackle, 90);
    setInterval(chirp, 2600);
    setInterval(clink, 7000);
    update();
  }
  let want = { fire: 0, rain: 0, wind: 0, room: 0, birds: 0 };
  function crackle() {
    if (!ac || want.fire < 0.05 || Math.random() > 0.35) return;
    const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 0.03, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    n.buffer = b;
    const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1200 + Math.random() * 2500;
    const g = ac.createGain(); g.gain.value = want.fire * (0.25 + Math.random() * 0.6);
    n.connect(f).connect(g).connect(master); n.start(t);
  }
  function chirp() {
    if (!ac || want.birds < 0.05 || Math.random() > 0.6) return;
    const t0 = ac.currentTime, base = 2600 + Math.random() * 1600, reps = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < reps; i++) {
      const o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * 0.13;
      o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.07);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * want.birds, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(g).connect(master); o.start(t); o.stop(t + 0.1);
    }
  }
  function clink() {
    if (!ac || want.room < 0.05 || Math.random() > 0.5) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = 2200 + Math.random() * 900;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.5);
  }
  function update() {
    const st = world.state(), sc = settings.scene, out = sc === "garden", on = settings.sound ? 1 : 0;
    const fireLit = sc === "study" && st.season !== "summer" && (st.season === "winter" || st.season === "autumn" || st.tod === "night" || st.tod === "dusk");
    want = {
      fire: on * (fireLit ? 0.55 : 0),
      rain: on * (st.weather === "rain" ? (out ? 0.5 : 0.22) : 0),
      wind: on * (st.weather === "snow" ? (out ? 0.45 : 0.14) : st.season === "autumn" && out ? 0.18 : 0),
      room: on * (sc === "cafe" ? 0.4 : sc === "kitchen" ? 0.12 : 0),
      birds: on * (out && st.tod !== "night" && (st.season === "spring" || st.season === "summer") ? 1 : 0),
    };
    if (!ac) return;
    const t = ac.currentTime;
    for (const k of ["fire", "rain", "wind", "room"]) layers[k].g.gain.setTargetAtTime(want[k] * (k === "room" ? 0.5 : 1), t, 0.8);
    master.gain.setTargetAtTime(settings.vol * 0.7, t, 0.2);
  }
  // browsers only allow sound after the first click/tap
  const kick = () => { init(); ac?.resume?.(); };
  window.addEventListener("pointerdown", kick, { once: false });
  return { update, init: kick };
})();
