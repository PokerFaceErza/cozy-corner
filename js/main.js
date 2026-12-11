// ============ MAIN: canvas layers, lighting, weather, clicks and the settings panel ============
const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
let S = 1, OX = 0, OY = 0, DPR = 1, CW = 0, CH = 0;

const toScreen = (x, y) => ({ x: (OX + x * S) / DPR, y: (OY + y * S) / DPR });
const toWorld = (px, py) => ({ x: (px * DPR - OX) / S, y: (py * DPR - OY) / S });
function layer() {
  const c = document.createElement("canvas"); c.width = CW; c.height = CH;
  const g = c.getContext("2d"); g.setTransform(S, 0, 0, S, OX, OY);
  return [c, g];
}

// how each time of day lights the room
const GRADE = {
  dawn: ["#ffc1a1", "#f0a0a8", "#6c5ca8"],
  day: ["#fff4dc", "#fff0d8", "#b9c9e6"],
  dusk: ["#ffb070", "#e0708a", "#4a3a8a"],
  night: ["#7d8cff", "#4a4aa8", "#1a1640"],
};
const BLOOM = { dawn: [0.45, 0.5], day: [0.25, 0.3], dusk: [0.6, 0.7], night: [0.75, 0.95] };
const TINT = {
  dawn: { dark: "rgba(60,40,110,0.24)", warm: "rgba(255,150,110,0.10)", glow: 0.55 },
  day: { dark: null, warm: null, glow: 0.2 },
  dusk: { dark: "rgba(50,25,90,0.36)", warm: "rgba(255,120,60,0.13)", glow: 0.85 },
  night: { dark: "rgba(10,14,44,0.62)", warm: null, glow: 1 },
};

let cur = null, prev = null, fade = 0;
function build() {
  const st = world.state();
  const scene = SCENES[settings.scene];
  const env = { ...st, lights: [], emit: [], dyn: [], glowDyn: [], windows: [] };
  const [bg, g] = layer();
  scene.paint(g, env);
  g.setTransform(1, 0, 0, 1, 0, 0); mottle(g, CW, CH, 0.24); grain(g, CW, CH);

  // darkness with holes where the lamps are, then glowing things on top
  const T = TINT[st.tod];
  const [L, l] = layer();
  if (T.warm) { l.fillStyle = T.warm; l.fillRect(0, 0, W, H); }
  let dark = T.dark;
  if (!dark && st.weather !== "clear") dark = "rgba(60,70,95,0.14)";
  if (dark) {
    l.fillStyle = dark; l.fillRect(0, 0, W, H);
    l.globalCompositeOperation = "destination-out";
    for (const p of env.lights) { l.fillStyle = rg(l, p.x, p.y, 0, p.r, [`rgba(0,0,0,${p.a})`, "rgba(0,0,0,0)"]); circ(l, p.x, p.y, p.r); l.fill(); }
    l.globalCompositeOperation = "source-over";
  }
  for (const f of env.emit) f(l);
  l.fillStyle = rg(l, W / 2, H / 2, H * 0.42, W * 0.62, ["rgba(30,15,10,0)", "rgba(30,15,10,0.3)"]); l.fillRect(0, 0, W, H);

  // warm light colour (screen-blended every frame)
  const [G, gg] = layer();
  for (const p of env.lights) { gg.fillStyle = rg(gg, p.x, p.y, 0, p.r, [rgba(p.col, p.a * 0.42), rgba(p.col, 0)]); circ(gg, p.x, p.y, p.r); gg.fill(); }
  // sunbeams through the windows on clear days
  if (!scene.outdoor && st.weather === "clear" && (st.tod === "day" || st.tod === "dawn" || st.tod === "dusk")) {
    const tilt = st.tod === "dawn" ? 260 : st.tod === "dusk" ? -260 : 120;
    for (const R of env.windows) {
      gg.save();
      gg.fillStyle = lg(gg, 0, R.y, 0, R.y + 620, [st.tod === "day" ? "rgba(255,244,214,0.26)" : "rgba(255,190,130,0.3)", "rgba(255,240,210,0)"]);
      poly(gg, [[R.x, R.y], [R.x + R.w, R.y], [R.x + R.w + tilt, R.y + 600], [R.x + tilt, R.y + 600]]); gg.fill();
      gg.restore();
    }
  }
  // pools of lamp light on the floor
  if (!scene.outdoor) for (const p of env.lights) {
    if (p.y > scene.lane - 40 || p.r < 120) continue;
    gg.save(); gg.translate(p.x, scene.lane + 24); gg.scale(1, 0.17);
    gg.fillStyle = rg(gg, 0, 0, 0, p.r * 0.75, [rgba(p.col, p.a * 0.42), rgba(p.col, 0)]); circ(gg, 0, 0, p.r * 0.75); gg.fill();
    gg.restore();
  }
  // bloom: everything that glows, blurred twice (a tight halo and a wide one)
  const [E, e] = layer();
  for (const f of env.emit) f(e);
  for (const p of env.lights) { e.fillStyle = rg(e, p.x, p.y, 0, p.r * 0.16, [rgba(p.col, Math.min(1, p.a)), rgba(p.col, 0)]); circ(e, p.x, p.y, p.r * 0.16); e.fill(); }
  const B1 = softCopy(E, 6), B2 = softCopy(E, 22);
  // colour grading for the time of day (soft-light: warm highlights, cool shadows)
  const grade = document.createElement("canvas"); grade.width = 4; grade.height = 64;
  const gr = grade.getContext("2d");
  gr.fillStyle = gr.createLinearGradient(0, 0, 0, 64);
  GRADE[st.tod].forEach((col, i, arr) => gr.fillStyle.addColorStop(i / (arr.length - 1), col));
  gr.fillRect(0, 0, 4, 64);
  return { bg, L, G, B1, B2, grade, env, scene, key: stateKey(st) };
}
const stateKey = (st) => [settings.scene, st.tod, st.season, st.weather, st.xmas].join("|");

function rebuild(withFade = true) {
  if (!CW) return;
  if (withFade && cur) {
    const [c] = layer(); c.getContext("2d").drawImage(cv, 0, 0); prev = c; fade = 1;
  }
  const sceneChanged = !cur || cur.scene !== SCENES[settings.scene];
  cur = build();
  if (sceneChanged) cast.setScene(cur.scene, cur.env); else cast.setEnv(cur.env);
  weather.setup(cur.env, cur.scene);
  sound.update();
  ui.refresh();
}
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  CW = Math.round(innerWidth * DPR); CH = Math.round(innerHeight * DPR);
  cv.width = CW; cv.height = CH;
  S = Math.max(CW / W, CH / H);
  OX = (CW - W * S) / 2; OY = (CH - H * S) / 2;
  if (CH > CW) OX = Math.max(CW - W * S, Math.min(0, CW / 2 - 800 * S)); // phones: keep the middle in view
  rebuild(false);
}

// ---------------- weather + seasonal particles ----------------
const weather = (() => {
  let parts = [], extras = [], rects = [], full = false, env = null, birds = [], nextBirds = 0, drops = [], motes = [], bokeh = [];
  function setup(e, scene) {
    env = e; full = !!scene.outdoor;
    rects = full ? [{ x: 0, y: -20, w: W, h: H + 20 }] : e.windows;
    parts = []; extras = []; birds = [];
    const area = rects.reduce((s, r) => s + r.w * r.h, 0);
    const n = e.weather === "snow" ? area / (full ? 4200 : 1300) : e.weather === "rain" ? area / (full ? 3200 : 1000) : 0;
    for (let i = 0; i < n; i++) parts.push(spawn(true));
    const k = full ? 1 : 0.25;
    const add = (kind, count) => { for (let i = 0; i < count; i++) extras.push(spawnExtra(kind, true)); };
    if (e.season === "autumn") add("leaf", Math.round(18 * k));
    if (e.season === "spring") add("petal", Math.round(22 * k));
    if (full && (e.season === "spring" || e.season === "summer") && e.tod !== "night" && e.weather === "clear") add("butterfly", 4);
    if (full && e.season === "summer" && (e.tod === "night" || e.tod === "dusk")) add("firefly", 28);
    // raindrops sliding down the window glass
    drops = [];
    if (!full && e.weather === "rain") for (const R of rects) for (let i = 0; i < Math.round((R.w * R.h) / 4500); i++) drops.push(newDrop(R, true));
    // dust floating in the sunbeams
    motes = [];
    if (!full && e.weather === "clear" && e.tod !== "night") {
      const tilt = e.tod === "dawn" ? 260 : e.tod === "dusk" ? -260 : 120;
      for (const R of rects) for (let i = 0; i < 40; i++) { const k = Math.random(); motes.push({ x: R.x + tilt * k + Math.random() * R.w, y: R.y + k * 560, ph: Math.random() * 10, s: 0.6 + Math.random() }); }
    }
    // big soft snowflakes right in front of the camera
    bokeh = [];
    if (full && e.weather === "snow") for (let i = 0; i < 12; i++) bokeh.push({ x: Math.random() * W, y: Math.random() * H, r: 10 + Math.random() * 16, vy: 60 + Math.random() * 50, ph: Math.random() * 6 });
  }
  function newDrop(R, init) { return { R, x: R.x + Math.random() * R.w, y: R.y + (init ? Math.random() * R.h : -5), r: 1.6 + Math.random() * 3, vy: 0, wait: Math.random() * 6, trail: [] }; }
  function inRect() { const r = rects[Math.floor(Math.random() * rects.length)]; return r; }
  function spawn(init) {
    const r = inRect();
    const snow = env.weather === "snow";
    const z = Math.random();
    return { r, x: r.x + Math.random() * r.w, y: init ? r.y + Math.random() * r.h : r.y - 10, z, s: snow ? (full ? 1.6 + z * 3 : 1 + z * 1.6) : 1, vy: snow ? 30 + z * 50 : 650 + z * 300, ph: Math.random() * 6 };
  }
  function spawnExtra(kind, init) {
    const r = inRect();
    const p = { kind, r, x: r.x + Math.random() * r.w, y: init ? r.y + Math.random() * r.h : r.y - 10, ph: Math.random() * 10, rot: Math.random() * 6, s: 0.7 + Math.random() * 0.6 };
    if (kind === "butterfly" || kind === "firefly") { p.y = 560 + Math.random() * 300; p.hx = p.x; p.hy = p.y; p.col = ["#ffb3d1", "#ffe27a", "#b3d9ff", "#ffffff"][Math.floor(Math.random() * 4)]; }
    return p;
  }
  function draw(c, dt, t) {
    if (!env) return;
    const snow = env.weather === "snow";
    for (const R of rects) {
      c.save();
      if (!full) { rr(c, R.x, R.y, R.w, R.h, 0); c.clip(); }
      for (const p of parts) {
        if (p.r !== R) continue;
        p.y += p.vy * dt * (full ? 1 : 0.6);
        if (snow) {
          p.x += Math.sin(t * 1.2 + p.ph) * 18 * dt;
          c.fillStyle = `rgba(255,255,255,${0.6 + p.z * 0.4})`; circ(c, p.x, p.y, p.s); c.fill();
        } else {
          p.x -= 90 * dt * (full ? 1 : 0.6);
          c.strokeStyle = `rgba(210,225,255,${0.25 + p.z * 0.35})`; c.lineWidth = full ? 1.6 : 1;
          c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + 3, p.y - (full ? 22 : 12)); c.stroke();
          if (full && p.y > 660 + p.z * 230) { c.strokeStyle = "rgba(220,235,255,0.5)"; ell(c, p.x, p.y, 6, 2); c.stroke(); Object.assign(p, spawn(false)); }
        }
        if (p.y > R.y + R.h + 10) Object.assign(p, spawn(false));
      }
      for (const d of drops) {
        if (d.R !== R) continue;
        d.wait -= dt;
        if (d.wait < 0) { d.vy = Math.min(d.vy + 120 * dt, 90); d.y += d.vy * dt; d.x += Math.sin(d.y * 0.15) * 0.2; d.trail.push([d.x, d.y]); if (d.trail.length > 30) d.trail.shift(); if (Math.random() < dt * 0.8) { d.vy = 0; d.wait = 0.5 + Math.random() * 2; } }
        if (d.trail.length > 1) { c.strokeStyle = "rgba(220,235,255,0.25)"; c.lineWidth = d.r * 0.8; c.beginPath(); d.trail.forEach(([tx, ty], i) => (i ? c.lineTo(tx, ty) : c.moveTo(tx, ty))); c.stroke(); }
        c.fillStyle = rg(c, d.x - d.r * 0.3, d.y - d.r * 0.4, 0, d.r * 1.2, ["rgba(255,255,255,0.85)", "rgba(190,215,240,0.45)", "rgba(60,80,110,0.5)"]); ell(c, d.x, d.y, d.r, d.r * 1.15); c.fill();
        if (d.y > R.y + R.h + 6) Object.assign(d, newDrop(R, false));
      }
      for (const p of extras) {
        if (p.r !== R) continue;
        if (p.kind === "leaf" || p.kind === "petal") {
          p.y += (p.kind === "leaf" ? 45 : 32) * dt; p.x += Math.sin(t * 1.3 + p.ph) * 40 * dt - 10 * dt; p.rot += dt * 2;
          c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.s * (full ? 1 : 0.6), Math.sin(t * 3 + p.ph) * p.s * (full ? 1 : 0.6));
          if (p.kind === "leaf") { ell(c, 0, 0, 9, 5); c.fillStyle = ["#e07a3a", "#c4532f", "#f2b34a"][Math.floor(p.ph) % 3]; c.fill(); }
          else { ell(c, 0, 0, 5, 3.5); c.fillStyle = "#ffc2d6"; c.fill(); }
          c.restore();
          if (p.y > R.y + R.h + 10) Object.assign(p, spawnExtra(p.kind, false));
        } else if (p.kind === "butterfly") {
          p.ph += dt;
          p.x = p.hx + Math.sin(p.ph * 0.7) * 120; p.y = p.hy + Math.sin(p.ph * 1.3) * 40 + Math.sin(p.ph * 5) * 6;
          const f = Math.abs(Math.sin(t * 14 + p.ph * 3));
          c.save(); c.translate(p.x, p.y); c.fillStyle = p.col;
          c.save(); c.scale(f, 1); ell(c, -6, -4, 7, 6); c.fill(); ell(c, -5, 5, 5, 4); c.fill(); ell(c, 6, -4, 7, 6); c.fill(); ell(c, 5, 5, 5, 4); c.fill(); c.restore();
          c.fillStyle = "#3d2b25"; ell(c, 0, 0, 1.6, 6); c.fill();
          c.restore();
        }
      }
      c.restore();
    }
    // a little flock now and then (outdoors, daytime)
    if (full && env.tod !== "night" && env.weather !== "rain") {
      if (t > nextBirds) { nextBirds = t + 25 + Math.random() * 30; const y = 120 + Math.random() * 180, dir = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) birds.push({ x: dir > 0 ? -40 - i * 40 : W + 40 + i * 40, y: y + (i % 2) * 18 + i * 6, dir, ph: Math.random() * 6 }); }
      for (let i = birds.length - 1; i >= 0; i--) {
        const b = birds[i]; b.x += b.dir * 110 * dt;
        const f = Math.sin(t * 9 + b.ph) * 6;
        c.strokeStyle = "rgba(50,40,60,0.7)"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(b.x - 10, b.y - f); c.quadraticCurveTo(b.x - 4, b.y - 4, b.x, b.y); c.quadraticCurveTo(b.x + 4, b.y - 4, b.x + 10, b.y - f); c.stroke();
        if (b.x < -100 || b.x > W + 100) birds.splice(i, 1);
      }
    }
  }
  function glow(c, dt, t) {
    for (const m of motes) {
      m.ph += dt; m.x += Math.sin(m.ph * 0.4) * 4 * dt; m.y += Math.cos(m.ph * 0.3) * 3 * dt - 2 * dt;
      const a = (0.35 + 0.35 * Math.sin(m.ph * 1.3)) * (env.tod === "day" ? 0.8 : 1);
      c.fillStyle = rg(c, m.x, m.y, 0, 3 * m.s, [`rgba(255,246,220,${a})`, "rgba(255,246,220,0)"]); circ(c, m.x, m.y, 3 * m.s); c.fill();
    }
    for (const b of bokeh) {
      b.y += b.vy * dt; b.x += Math.sin(t * 0.8 + b.ph) * 20 * dt;
      if (b.y > H + 30) { b.y = -30; b.x = Math.random() * W; }
      c.fillStyle = rg(c, b.x, b.y, 0, b.r, [env.tod === "night" ? "rgba(210,220,255,0.28)" : "rgba(255,255,255,0.45)", "rgba(255,255,255,0)"]); circ(c, b.x, b.y, b.r); c.fill();
    }
    for (const p of extras) {
      if (p.kind !== "firefly") continue;
      p.ph += dt;
      p.x = p.hx + Math.sin(p.ph * 0.4) * 80; p.y = p.hy + Math.sin(p.ph * 0.6 + 1) * 50;
      const a = Math.max(0, Math.sin(t * 1.5 + p.rot * 3)) ;
      c.fillStyle = rg(c, p.x, p.y, 0, 16, [`rgba(230,255,140,${0.55 * a})`, "rgba(230,255,140,0)"]); circ(c, p.x, p.y, 16); c.fill();
      c.fillStyle = `rgba(250,255,200,${a})`; circ(c, p.x, p.y, 2.4); c.fill();
    }
  }
  return { setup, draw, glow };
})();

// ---------------- frame loop ----------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (cur) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(cur.bg, 0, 0);
    ctx.setTransform(S, 0, 0, S, OX, OY);
    for (const f of cur.env.dyn) f(ctx, t, dt);
    if (!cur.scene.outdoor) weather.draw(ctx, dt, t);
    cast.update(dt, t);
    // soft reflections on shiny tile floors
    if (cur.scene.glossy) {
      const lane = cur.scene.lane;
      ctx.save(); ctx.beginPath(); ctx.rect(0, lane + 2, W, H - lane); ctx.clip();
      ctx.translate(0, lane * 2 + 6); ctx.scale(1, -1); ctx.globalAlpha = 0.14;
      REFLECT = true; cast.draw(ctx, t); REFLECT = false;
      ctx.restore();
    }
    cast.draw(ctx, t);
    if (cur.scene.outdoor) weather.draw(ctx, dt, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(cur.L, 0, 0);
    ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = TINT[cur.env.tod].glow; ctx.drawImage(cur.G, 0, 0);
    const bl = BLOOM[cur.env.tod];
    ctx.globalAlpha = bl[0]; ctx.drawImage(cur.B1, 0, 0, CW, CH);
    ctx.globalAlpha = bl[1]; ctx.drawImage(cur.B2, 0, 0, CW, CH);
    ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = cur.env.tod === "day" ? 0.35 : 0.5; ctx.drawImage(cur.grade, 0, 0, CW, CH);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.setTransform(S, 0, 0, S, OX, OY);
    for (const f of cur.env.glowDyn) f(ctx, t, dt);
    weather.glow(ctx, dt, t);
    drawFx(ctx, dt);
    if (fade > 0 && prev) {
      fade -= dt / 1.2;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.max(0, fade); ctx.drawImage(prev, 0, 0); ctx.globalAlpha = 1;
      if (fade <= 0) prev = null;
    }
    talk.place(toScreen);
  }
  requestAnimationFrame(frame);
}

// ---------------- clicks ----------------
cv.addEventListener("click", (e) => {
  const p = toWorld(e.clientX, e.clientY);
  const ch = cast.hit(p.x, p.y);
  if (ch) talk.onClick(ch);
  else { puff("ring", p.x, p.y, 1); puff(Math.random() < 0.5 ? "heart" : "spark", p.x, p.y - 6, 1); }
});
cv.addEventListener("mousemove", (e) => { const p = toWorld(e.clientX, e.clientY); cv.style.cursor = cast.hit(p.x, p.y) ? "pointer" : "default"; });

// ---------------- HUD: clock, scene tabs and settings ----------------
const ui = (() => {
  const el = (id) => document.getElementById(id);
  const TOD_ICON = { dawn: "🌅", day: "☀", dusk: "🌇", night: "🌙" };
  function clock() {
    const d = new Date();
    el("clkTime").textContent = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
    el("clkSec").textContent = ":" + String(d.getSeconds()).padStart(2, "0");
    const st = world.state();
    el("clkCity").textContent = CITY;
    el("clkSeason").textContent = `${SEASON_ICON[st.season]} ${st.season}${settings.season === "auto" ? "" : " · manual"}`;
    el("clkTod").textContent = `${TOD_ICON[st.tod]} ${st.tod}${WEATHER_ICON[st.weather] ? " · " + WEATHER_ICON[st.weather] + " " + st.weather : ""}`;
  }
  function refresh() {
    document.querySelectorAll("#tabs [data-scene]").forEach((b) => b.classList.toggle("on", b.dataset.scene === settings.scene));
    document.querySelectorAll(".seg").forEach((seg) => seg.querySelectorAll("button").forEach((b) => b.classList.toggle("on", String(settings[seg.dataset.key]) === b.dataset.v)));
    const sun = world.sunTimes(), f = (h) => `${String(Math.floor(((h % 24) + 24) % 24)).padStart(2, "0")}:${String(Math.round((h % 1) * 60) % 60).padStart(2, "0")}`;
    const south = settings.hemi === "auto" ? world.autoSouth : settings.hemi === "south";
    el("autoNote").textContent = `Auto uses your time zone (${CITY}): ${south ? "southern" : "northern"} hemisphere, so it's ${world.autoSeason()} for you now. Sunrise ≈ ${f(sun.rise)}, sunset ≈ ${f(sun.set)}.`;
    el("hint").innerHTML = `click <b>${CAST.big.name}</b> &amp; <b>${CAST.small.name}</b> · they live on their own · don't poke too much!`;
    clock();
  }
  document.querySelectorAll("#tabs [data-scene]").forEach((b) => (b.onclick = () => { settings.scene = b.dataset.scene; saveSettings(); rebuild(true); }));
  document.querySelectorAll(".seg").forEach((seg) => seg.querySelectorAll("button").forEach((b) => (b.onclick = () => {
    const k = seg.dataset.key; let v = b.dataset.v;
    if (v === "true" || v === "false") v = v === "true";
    settings[k] = v; saveSettings();
    if (k === "chat") talk.schedule(0.3);
    if (k === "sound") { sound.init(); sound.update(); refresh(); return; }
    rebuild(true); radio.reorder();
  })));
  document.querySelectorAll("#glassesSeg [data-g]").forEach((b) => {
    b.classList.toggle("on", b.dataset.g === CAST.big.glasses);
    b.onclick = () => { CAST.big.glasses = b.dataset.g; localStorage.setItem("cz-glasses", b.dataset.g); document.querySelectorAll("#glassesSeg [data-g]").forEach((x) => x.classList.toggle("on", x === b)); cast.react(cast.big, "happy"); talk.say(cast.big, "How do I look? 😎", { dur: 2.4 }); };
  });
  el("vol").value = settings.vol;
  el("vol").oninput = () => { settings.vol = Number(el("vol").value); saveSettings(); sound.init(); sound.update(); };
  el("gear").onclick = () => { el("panel").hidden = !el("panel").hidden; el("gear").classList.toggle("on", !el("panel").hidden); };
  el("panelClose").onclick = () => { el("panel").hidden = true; el("gear").classList.remove("on"); };
  setInterval(clock, 1000);
  return { refresh };
})();

// follow the real clock: re-check time of day / season / weather twice a minute
setInterval(() => { if (cur && stateKey(world.state()) !== cur.key) rebuild(true); }, 30000);
setInterval(() => talk.tick(), 1000);
window.addEventListener("resize", () => { clearTimeout(window._rz); window._rz = setTimeout(resize, 150); });

(document.fonts?.load ? Promise.all([document.fonts.load("24px 'Patrick Hand'"), document.fonts.ready]) : Promise.resolve()).catch(() => {}).finally(() => {
  resize();
  requestAnimationFrame(frame);
});
