// ============ PAINT: shared drawing helpers (soft vector style) ============
const OL = "#3d2b25"; // warm dark outline
const TAU = Math.PI * 2;

function hex2rgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((x) => x + x).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  const A = hex2rgb(a), B = hex2rgb(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }
const lighten = (h, t) => mix(h, "#ffffff", t);
const darken = (h, t) => mix(h, "#000000", t);

function lg(c, x0, y0, x1, y1, cols) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  cols.forEach((s, i) => (Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(cols.length === 1 ? 0 : i / (cols.length - 1), s)));
  return g;
}
function rg(c, x, y, r0, r1, cols) {
  const g = c.createRadialGradient(x, y, r0, x, y, r1);
  cols.forEach((s, i) => (Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (cols.length - 1), s)));
  return g;
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.abs(r), 0, TAU); }
function poly(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
function paint(c, fill, stroke = OL, lw = 3) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(); }
}
function line(c, x0, y0, x1, y1, col = OL, lw = 3) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round"; c.stroke();
}
// soft drop shadow under furniture
function floorShadow(c, x, y, rx, ry, a = 0.22) {
  c.save(); c.fillStyle = rg(c, x, y, 0, rx, [`rgba(40,20,15,${a})`, "rgba(40,20,15,0)"]);
  c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); circ(c, x, y, rx); c.fill(); c.restore();
}

// ---------------- sky, clouds, sun and moon ----------------
const SKY = {
  dawn: ["#7d8fd0", "#f2b3b3", "#ffd6a6"],
  day: ["#5aa6ea", "#9ccff6", "#dcf1ff"],
  dusk: ["#3b3d84", "#b4628e", "#f5a46b"],
  night: ["#0a0f2e", "#16214a", "#2a3a6e"],
};
function skyCols(env) {
  let s = SKY[env.tod].slice();
  if (env.weather !== "clear") s = s.map((col) => mix(col, env.tod === "night" ? "#1c2233" : "#9ba6b5", env.tod === "night" ? 0.3 : 0.55));
  else if (env.season === "winter" && env.tod === "day") s = s.map((col) => mix(col, "#d4e2ee", 0.3));
  else if (env.season === "summer" && env.tod === "day") s = s.map((col) => mix(col, "#3f9cf0", 0.15));
  return s;
}
function cloud(c, x, y, s, col, shade) {
  const puffs = [[0, 0, 1], [-0.95, 0.28, 0.68], [0.98, 0.25, 0.72], [0.42, -0.38, 0.74], [-0.45, -0.22, 0.66]];
  c.save();
  c.beginPath(); c.rect(x - 3 * s, y - 3 * s, 6 * s, 3.45 * s); c.clip(); // flat bottom
  c.beginPath();
  for (const [dx, dy, r] of puffs) { c.moveTo(x + dx * s + r * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); }
  c.fillStyle = lg(c, 0, y - s, 0, y + 0.5 * s, [col, col, shade]); c.fill();
  c.restore();
}
function paintSky(c, x, y, w, h, env, o = {}) {
  const cols = skyCols(env);
  c.fillStyle = lg(c, 0, y, 0, y + h, cols); c.fillRect(x, y, w, h);
  const r = rng(o.seed || 7);
  // sun or moon
  const night = env.tod === "night";
  const pos = { dawn: [0.18, 0.72], day: [0.72, 0.2], dusk: [0.82, 0.7], night: [0.74, 0.2] }[env.tod];
  const sx = x + w * pos[0], sy = y + h * pos[1], sr = (o.sun || 0.06) * Math.min(w, h * 1.6);
  if (night && env.glowDyn) {
    const tw = [], r3 = rng((o.seed || 3) + 50);
    for (let i = 0; i < Math.max(3, (o.stars || 60) / 8); i++) tw.push([x + r3() * w, y + r3() * h * 0.6, r3() * 6]);
    env.glowDyn.push((g, t) => {
      for (const [px, py, ph] of tw) {
        const k = Math.pow(Math.abs(Math.sin(t * 0.9 + ph * 2)), 3);
        g.fillStyle = `rgba(255,250,225,${0.25 + k * 0.75})`; g.beginPath();
        for (let j = 0; j < 8; j++) { const rad = j % 2 ? 0.9 : 2 + k * 4, an = (j * Math.PI) / 4; g.lineTo(px + Math.cos(an) * rad, py + Math.sin(an) * rad); }
        g.fill();
      }
    });
  }
  if (env.weather === "clear" || night) {
    if (night) {
      env.emit.push((g) => {
        // stars
        const sr2 = rng(o.seed || 3);
        for (let i = 0; i < (o.stars || 60); i++) {
          const px = x + sr2() * w, py = y + sr2() * h * 0.75, rad = sr2() < 0.12 ? 1.8 : 0.9 + sr2() * 0.6;
          g.fillStyle = `rgba(255,250,230,${0.45 + sr2() * 0.5})`; circ(g, px, py, rad); g.fill();
        }
        if (env.weather === "clear" || o.moonAlways) {
          g.fillStyle = rg(g, sx, sy, sr * 0.6, sr * 3.2, ["rgba(255,244,214,0.35)", "rgba(255,244,214,0)"]); circ(g, sx, sy, sr * 3.2); g.fill();
          g.save(); circ(g, sx, sy, sr); g.clip();
          g.fillStyle = "#fff6dc"; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
          g.fillStyle = "rgba(220,205,170,0.5)";
          circ(g, sx - sr * 0.3, sy - sr * 0.2, sr * 0.22); g.fill(); circ(g, sx + sr * 0.35, sy + sr * 0.3, sr * 0.16); g.fill(); circ(g, sx + sr * 0.1, sy - sr * 0.5, sr * 0.1); g.fill();
          g.restore();
        }
      });
    } else {
      c.fillStyle = rg(c, sx, sy, sr * 0.5, sr * 4, [env.tod === "day" ? "rgba(255,250,220,0.55)" : "rgba(255,220,170,0.6)", "rgba(255,240,200,0)"]);
      circ(c, sx, sy, sr * 4); c.fill();
      c.fillStyle = env.tod === "day" ? "#fff8dc" : "#ffe2a8"; circ(c, sx, sy, sr); c.fill();
    }
  }
  // clouds
  const over = env.weather !== "clear";
  const n = over ? 9 : env.season === "summer" ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w, cy = y + (over ? 0.05 + r() * 0.35 : 0.1 + r() * 0.35) * h, s = (over ? 0.07 : 0.045 + r() * 0.03) * w;
    const base = night ? (over ? "#39415a" : "#2e3a63") : env.tod === "dusk" ? "#f3c1b4" : env.tod === "dawn" ? "#fde3d4" : over ? "#c9d0da" : "#ffffff";
    const shade = night ? darken(base, 0.25) : env.tod === "dusk" ? "#b9779a" : env.tod === "dawn" ? "#d9a7b3" : over ? "#9aa3b1" : "#d7e6f5";
    cloud(c, cx, cy, s, base, shade);
  }
}

// ---------------- ground and plants outside ----------------
const GROUND = {
  winter: ["#f6f9fd", "#dbe5f0", "#c7d4e5"],
  spring: ["#a9da7f", "#8cc867", "#6eaf50"],
  summer: ["#79c157", "#5ea844", "#478f35"],
  autumn: ["#d0aa58", "#b99142", "#9c7834"],
};
const CANOPY = {
  spring: ["#f9c9d6", "#f3a7bd", "#e48aa5"],
  summer: ["#7cc35a", "#56a043", "#3c8234"],
  autumn: ["#f4b04a", "#e3793a", "#c4532f"],
};
function hills(c, x, y, w, h, cols, rnd, bumps = 3) {
  c.beginPath(); c.moveTo(x, y + h);
  const n = 24;
  const ph = rnd() * 10;
  for (let i = 0; i <= n; i++) {
    const t = i / n, px = x + t * w;
    const py = y + h * 0.35 * (1 - Math.sin(t * Math.PI * bumps + ph) * 0.5 - Math.sin(t * Math.PI * bumps * 2.3 + ph * 2) * 0.18);
    c.lineTo(px, py);
  }
  c.lineTo(x + w, y + h); c.closePath();
  c.fillStyle = lg(c, 0, y, 0, y + h, cols); c.fill();
}
function pine(c, x, gy, h, env) {
  const w = h * 0.58;
  c.fillStyle = "#5b3b2c"; c.fillRect(x - h * 0.04, gy - h * 0.16, h * 0.08, h * 0.16);
  const dark = env.season === "winter" ? "#2f5d4c" : "#2e6b46", mid = env.season === "winter" ? "#3f7561" : "#3f8a55";
  for (let i = 0; i < 3; i++) {
    const ty = gy - h * 0.12 - i * h * 0.25, tw = w * (1 - i * 0.24), th = h * 0.42;
    c.beginPath(); c.moveTo(x - tw / 2, ty); c.quadraticCurveTo(x, ty + th * 0.14, x + tw / 2, ty); c.lineTo(x, ty - th); c.closePath();
    c.fillStyle = lg(c, x - tw / 2, 0, x + tw / 2, 0, [mid, mid, dark]); c.fill();
    if (env.season === "winter") {
      c.beginPath(); c.moveTo(x, ty - th);
      c.lineTo(x + tw * 0.24, ty - th * 0.48);
      for (let k = 0; k < 4; k++) c.quadraticCurveTo(x + tw * (0.18 - k * 0.12), ty - th * (0.34 + (k % 2) * 0.1), x + tw * (0.12 - k * 0.12), ty - th * 0.42);
      c.lineTo(x - tw * 0.26, ty - th * 0.46); c.closePath();
      c.fillStyle = "#f7fbff"; c.fill();
    }
  }
}
function branch(c, x, y, len, ang, w, depth, rnd, snow) {
  const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
  c.strokeStyle = "#5e4030"; c.lineWidth = w; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
  if (snow && w > 1.2 && Math.cos(ang) !== 0) {
    c.strokeStyle = "#f6faff"; c.lineWidth = Math.max(1, w * 0.5);
    c.beginPath(); c.moveTo(x, y - w * 0.4); c.lineTo(x2, y2 - w * 0.4); c.stroke();
  }
  if (depth > 0) {
    branch(c, x2, y2, len * (0.68 + rnd() * 0.12), ang - 0.32 - rnd() * 0.32, w * 0.66, depth - 1, rnd, snow);
    branch(c, x2, y2, len * (0.66 + rnd() * 0.12), ang + 0.28 + rnd() * 0.32, w * 0.66, depth - 1, rnd, snow);
  }
}
function roundTree(c, x, gy, h, env, rnd, o = {}) {
  const tw = h * 0.07;
  // trunk
  c.beginPath(); c.moveTo(x - tw, gy); c.quadraticCurveTo(x - tw * 0.6, gy - h * 0.3, x - tw * 0.45, gy - h * 0.55);
  c.lineTo(x + tw * 0.45, gy - h * 0.55); c.quadraticCurveTo(x + tw * 0.6, gy - h * 0.3, x + tw, gy); c.closePath();
  c.fillStyle = lg(c, x - tw, 0, x + tw, 0, ["#8a5f43", "#6d4632", "#55372a"]); c.fill();
  if (env.season === "winter") {
    branch(c, x, gy - h * 0.5, h * 0.2, -Math.PI / 2 - 0.5, tw * 0.9, 4, rnd, true);
    branch(c, x, gy - h * 0.5, h * 0.22, -Math.PI / 2 + 0.45, tw * 0.9, 4, rnd, true);
    branch(c, x, gy - h * 0.55, h * 0.18, -Math.PI / 2, tw * 0.7, 3, rnd, true);
    return;
  }
  const cols = CANOPY[env.season];
  const cx = x, cy = gy - h * 0.68, R = h * 0.34;
  const blobs = [];
  for (let i = 0; i < 11; i++) {
    const a = rnd() * TAU, d = Math.sqrt(rnd()) * R * 0.62;
    blobs.push([cx + Math.cos(a) * d * 1.15, cy + Math.sin(a) * d * 0.85, R * (0.42 + rnd() * 0.18)]);
  }
  for (const [bx, by, br] of blobs) { c.fillStyle = cols[2]; circ(c, bx + br * 0.12, by + br * 0.16, br); c.fill(); }
  for (const [bx, by, br] of blobs) { c.fillStyle = cols[1]; circ(c, bx, by, br * 0.92); c.fill(); }
  for (const [bx, by, br] of blobs) { c.fillStyle = cols[0]; circ(c, bx - br * 0.25, by - br * 0.28, br * 0.48); c.fill(); }
  if (env.season === "spring") for (let i = 0; i < 40; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * R; c.fillStyle = rnd() < 0.5 ? "#fff3f6" : "#ff8fb0"; circ(c, cx + Math.cos(a) * d * 1.1, cy + Math.sin(a) * d * 0.85, h * 0.008 + 0.6); c.fill(); }
  if (env.season === "summer" && o.fruit) for (let i = 0; i < 9; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * R * 0.8; c.fillStyle = "#e8483e"; circ(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, h * 0.018); c.fill(); }
}
function bush(c, x, gy, w, env, rnd) {
  const cols = env.season === "winter" ? ["#f4f8fd", "#d7e1ee", "#5e7a6c"] : env.season === "autumn" ? ["#d98a3d", "#b8602f", "#7f4a2a"] : ["#78bf58", "#559c42", "#3c7a33"];
  for (let i = 0; i < 5; i++) {
    const bx = x + (i / 4 - 0.5) * w * 0.8, br = w * (0.18 + rnd() * 0.08);
    c.fillStyle = cols[1]; circ(c, bx, gy - br * 0.7, br); c.fill();
    c.fillStyle = cols[0]; circ(c, bx - br * 0.25, gy - br * 0.95, br * 0.55); c.fill();
  }
}
function flowers(c, x0, x1, gy, env, rnd, n = 20) {
  if (env.season === "winter") return;
  const cols = env.season === "spring" ? ["#ff8fb0", "#ffd84d", "#b98cf0", "#ffffff"] : env.season === "summer" ? ["#ffd23a", "#ff6b6b", "#ff9f43", "#ffffff"] : ["#e07a3a", "#c4532f", "#f2c14e"];
  for (let i = 0; i < n; i++) {
    const fx = x0 + rnd() * (x1 - x0), fh = 8 + rnd() * 12, fy = gy - fh;
    line(c, fx, gy, fx, fy, "#4f8a3a", 1.6);
    c.fillStyle = cols[Math.floor(rnd() * cols.length)];
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; circ(c, fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2.6, 2.3); c.fill(); }
    c.fillStyle = "#ffcf3a"; circ(c, fx, fy, 1.6); c.fill();
  }
}

// a little house in the distance (lit windows at night)
function house(c, x, gy, w, h, env, rnd, col, roof) {
  const lit = env.tod === "night" || env.tod === "dusk" || (env.weather !== "clear" && env.tod !== "day");
  c.fillStyle = col; c.fillRect(x, gy - h, w, h);
  c.fillStyle = darken(col, 0.18); c.fillRect(x + w * 0.82, gy - h, w * 0.18, h);
  // roof
  poly(c, [[x - w * 0.1, gy - h], [x + w / 2, gy - h - h * 0.65], [x + w * 1.1, gy - h]]);
  c.fillStyle = roof; c.fill();
  if (env.season === "winter") {
    poly(c, [[x - w * 0.1, gy - h], [x + w / 2, gy - h - h * 0.65], [x + w * 1.1, gy - h], [x + w, gy - h - h * 0.1], [x + w / 2, gy - h - h * 0.5], [x, gy - h - h * 0.1]]);
    c.fillStyle = "#f7fbff"; c.fill();
  }
  // chimney
  c.fillStyle = darken(roof, 0.2); c.fillRect(x + w * 0.68, gy - h - h * 0.55, w * 0.12, h * 0.3);
  // windows
  const ww = w * 0.2, wh = h * 0.28;
  for (const wx of [x + w * 0.14, x + w * 0.56]) {
    const on = lit && rnd() < 0.8;
    c.fillStyle = on ? "#ffd98a" : env.tod === "night" ? "#2b3552" : "#9cc3dc";
    c.fillRect(wx, gy - h * 0.72, ww, wh);
    if (on) env.emit.push((g) => { g.fillStyle = "#ffd98a"; g.fillRect(wx, gy - h * 0.72, ww, wh); g.fillStyle = "rgba(255,200,110,0.25)"; circ(g, wx + ww / 2, gy - h * 0.72 + wh / 2, ww * 1.6); g.fill(); });
  }
}

// ---------------- the view through a window ----------------
function outsideView(c, R, env, kind, seed = 1) {
  c.save(); rr(c, R.x, R.y, R.w, R.h, R.r || 0); c.clip();
  const n0 = env.emit.length;
  softPaint(c, R.x, R.y, R.w, R.h, 0.5, (g) => outsidePaint(g, R, env, kind, seed));
  // glowing windows across the street must stay inside this window
  const inside = env.emit.splice(n0);
  env.emit.push((g) => { g.save(); rr(g, R.x, R.y, R.w, R.h, R.r || 0); g.clip(); inside.forEach((f) => f(g)); g.restore(); });
  // a soft haze makes the outside feel far away
  c.fillStyle = lg(c, 0, R.y, 0, R.y + R.h, [env.tod === "night" ? "rgba(30,40,80,0.1)" : "rgba(255,255,255,0.12)", "rgba(255,255,255,0)"]); c.fillRect(R.x, R.y, R.w, R.h);
  c.restore();
}
function outsidePaint(c, R, env, kind, seed = 1) {
  const rnd = rng(seed);
  c.save(); rr(c, R.x, R.y, R.w, R.h, R.r || 0); c.clip();
  paintSky(c, R.x, R.y, R.w, R.h, env, { seed, sun: 0.07, stars: Math.round((R.w * R.h) / 2200) });
  const g = GROUND[env.season];
  if (kind === "street") {
    const sy = R.y + R.h * 0.78;
    // buildings across the street
    const facades = ["#c9705a", "#6aa6a0", "#e8cfa2", "#9e6b8f", "#d9a05b"];
    let bx = R.x - 20;
    let k = 0;
    while (bx < R.x + R.w) {
      const bw = 110 + rnd() * 70, bh = R.h * (0.5 + rnd() * 0.28), col = facades[(k + seed) % facades.length];
      c.fillStyle = col; c.fillRect(bx, sy - bh, bw, bh);
      c.fillStyle = darken(col, 0.25); c.fillRect(bx, sy - bh, bw, 8);
      if (env.season === "winter") { c.fillStyle = "#f7fbff"; rr(c, bx - 2, sy - bh - 6, bw + 4, 9, 4); c.fill(); }
      const lit = env.tod === "night" || env.tod === "dusk";
      for (let wy = sy - bh + 22; wy < sy - 60; wy += 46) for (let wx = bx + 14; wx < bx + bw - 30; wx += 38) {
        const on = lit && rnd() < 0.65, wc = on ? "#ffd98a" : env.tod === "night" ? "#28324f" : "#a9cde3";
        c.fillStyle = darken(col, 0.3); c.fillRect(wx - 3, wy - 3, 26, 34);
        c.fillStyle = wc; c.fillRect(wx, wy, 20, 28);
        if (on) env.emit.push((gg) => { gg.fillStyle = "#ffd98a"; gg.fillRect(wx, wy, 20, 28); });
        if (env.season === "winter") { c.fillStyle = "#f7fbff"; c.fillRect(wx - 4, wy + 30, 28, 4); }
      }
      // shop awning at street level
      const aw = ["#e2574c", "#3f8f8a", "#f0b13d"][k % 3];
      for (let i = 0; i < bw - 10; i += 14) { c.fillStyle = (i / 14) % 2 ? "#fff6e8" : aw; c.fillRect(bx + 5 + i, sy - 58, 14, 16); }
      c.fillStyle = lit ? "#ffcf87" : "#7c6a5e"; c.fillRect(bx + 12, sy - 40, bw - 24, 40);
      if (lit) env.emit.push((gg) => { gg.fillStyle = "rgba(255,207,135,0.9)"; gg.fillRect(bx + 12, sy - 40, bw - 24, 40); });
      bx += bw + 6; k++;
    }
    // sidewalk + road
    c.fillStyle = env.season === "winter" ? "#e9eef5" : "#b8aea4"; c.fillRect(R.x, sy, R.w, R.h * 0.08);
    c.fillStyle = env.weather === "rain" ? "#4d5260" : "#5e6170"; c.fillRect(R.x, sy + R.h * 0.08, R.w, R.h);
    if (env.season === "winter") for (let i = 0; i < 6; i++) { c.fillStyle = "#f6f9fd"; ell(c, R.x + rnd() * R.w, sy + R.h * 0.08, 30 + rnd() * 30, 9); c.fill(); }
    // street lamp
    const lx = R.x + R.w * 0.72;
    c.fillStyle = "#2f3440"; c.fillRect(lx - 3, sy - R.h * 0.55, 6, R.h * 0.62);
    rr(c, lx - 12, sy - R.h * 0.6, 24, 22, 4); c.fill();
    const lampOn = env.tod !== "day";
    c.fillStyle = lampOn ? "#ffe6a3" : "#d9e4ea"; c.fillRect(lx - 8, sy - R.h * 0.6 + 4, 16, 13);
    if (lampOn) { env.emit.push((gg) => { gg.fillStyle = "#ffe6a3"; gg.fillRect(lx - 8, sy - R.h * 0.6 + 4, 16, 13); }); env.lights.push({ x: lx, y: sy - R.h * 0.55, r: 120, col: "#ffcf7a", a: 0.7 }); }
    // planter tree
    roundTree(c, R.x + R.w * 0.25, sy + 4, R.h * 0.42, env, rnd);
  } else {
    const hz = R.y + R.h * (kind === "yard" ? 0.56 : 0.5);
    // far mountains
    hills(c, R.x - 10, hz - R.h * 0.2, R.w + 20, R.h * 0.5, env.season === "winter" ? ["#e6eef7", "#b9c8db"] : ["#a9bfd6", "#8fa7c4"], rnd, 2);
    if (kind === "hills") {
      hills(c, R.x - 10, hz - R.h * 0.05, R.w + 20, R.h * 0.5, [g[1], g[2]], rnd, 2.5);
      // village
      const houseCols = ["#e9d2b0", "#d98c6a", "#9cc2c9", "#f2e2c4"], roofs = ["#a64b3c", "#5d6c8a", "#7b4a3a"];
      for (let i = 0; i < 6; i++) house(c, R.x + 20 + i * (R.w / 6) + rnd() * 20, hz + R.h * 0.12 + rnd() * 18, 30 + rnd() * 14, 24 + rnd() * 10, env, rnd, houseCols[i % 4], roofs[i % 3]);
      for (let i = 0; i < 9; i++) pine(c, R.x + rnd() * R.w, hz + R.h * 0.2 + rnd() * 30, 40 + rnd() * 40, env);
      hills(c, R.x - 10, hz + R.h * 0.18, R.w + 20, R.h * 0.5, [g[0], g[1]], rnd, 1.5);
      pine(c, R.x + R.w * 0.1, R.y + R.h, R.h * 0.55, env);
      pine(c, R.x + R.w * 0.92, R.y + R.h * 1.02, R.h * 0.62, env);
      if (env.season !== "winter") roundTree(c, R.x + R.w * 0.62, R.y + R.h, R.h * 0.5, env, rnd);
    } else {
      // yard: fence, a tree and bushes
      hills(c, R.x - 10, hz, R.w + 20, R.h * 0.5, [g[0], g[1]], rnd, 1.3);
      roundTree(c, R.x + R.w * 0.72, hz + R.h * 0.2, R.h * 0.75, env, rnd, { fruit: true });
      const fy = R.y + R.h * 0.82;
      for (let fx = R.x - 6; fx < R.x + R.w + 10; fx += 22) {
        poly(c, [[fx, fy], [fx + 7, fy - 34], [fx + 14, fy]]);
        c.fillStyle = "#f4efe6"; c.fill();
        c.fillRect(fx, fy - 30, 14, 30);
        if (env.season === "winter") { c.fillStyle = "#ffffff"; circ(c, fx + 7, fy - 34, 5); c.fill(); c.fillStyle = "#f4efe6"; }
      }
      c.fillStyle = "#e5ded2"; c.fillRect(R.x, fy - 24, R.w, 5); c.fillRect(R.x, fy - 10, R.w, 5);
      bush(c, R.x + R.w * 0.25, R.y + R.h, 90, env, rnd);
      flowers(c, R.x, R.x + R.w, R.y + R.h - 2, env, rnd, 16);
      if (env.halloween || env.season === "autumn") { c.fillStyle = "#f08a2c"; ell(c, R.x + R.w * 0.45, R.y + R.h - 10, 14, 10); c.fill(); }
    }
    if (env.season === "autumn") for (let i = 0; i < 40; i++) { c.fillStyle = ["#e07a3a", "#c4532f", "#f2b34a"][i % 3]; ell(c, R.x + rnd() * R.w, R.y + R.h * (0.8 + rnd() * 0.2), 3, 1.6, rnd()); c.fill(); }
  }
  c.restore();
}

// window frame with mullions, sill and (in winter) frosty corners
function windowFrame(c, R, env, o = {}) {
  const f = o.frame || "#f5ece0", t = o.t || 16;
  // glass glare
  c.save(); rr(c, R.x, R.y, R.w, R.h, R.r || 0); c.clip();
  c.fillStyle = "rgba(255,255,255,0.08)";
  poly(c, [[R.x + R.w * 0.1, R.y], [R.x + R.w * 0.32, R.y], [R.x + R.w * 0.02, R.y + R.h], [R.x - R.w * 0.2, R.y + R.h]]); c.fill();
  poly(c, [[R.x + R.w * 0.4, R.y], [R.x + R.w * 0.46, R.y], [R.x + R.w * 0.16, R.y + R.h], [R.x + R.w * 0.1, R.y + R.h]]); c.fill();
  if (env.season === "winter") {
    for (const [cx, cy] of [[R.x, R.y], [R.x + R.w, R.y], [R.x, R.y + R.h], [R.x + R.w, R.y + R.h]]) {
      c.fillStyle = rg(c, cx, cy, 0, R.w * 0.28, ["rgba(240,248,255,0.75)", "rgba(240,248,255,0)"]); circ(c, cx, cy, R.w * 0.28); c.fill();
    }
  }
  c.restore();
  // frame (casting a soft shadow on the wall)
  shadowOn(c, 18, 4, 9, 0.28);
  c.lineWidth = t; c.strokeStyle = f; rr(c, R.x - t / 2, R.y - t / 2, R.w + t, R.h + t, (R.r || 0) + t / 2); c.stroke();
  shadowOff(c);
  c.lineWidth = 3; c.strokeStyle = OL; rr(c, R.x - t, R.y - t, R.w + t * 2, R.h + t * 2, (R.r || 0) + t); c.stroke();
  rr(c, R.x, R.y, R.w, R.h, R.r || 0); c.stroke();
  const mv = o.cols || 2, mh = o.rows || 2;
  c.fillStyle = f;
  for (let i = 1; i < mv; i++) { const mx = R.x + (R.w * i) / mv; c.fillRect(mx - 5, R.y, 10, R.h); c.strokeRect(mx - 5, R.y, 10, R.h); }
  for (let i = 1; i < mh; i++) { const my = R.y + (R.h * i) / mh; c.fillRect(R.x, my - 5, R.w, 10); c.strokeRect(R.x, my - 5, R.w, 10); }
  // sill
  if (o.sill !== false) {
    rr(c, R.x - t - 18, R.y + R.h + t - 4, R.w + t * 2 + 36, 20, 5); paint(c, lighten(f, 0.2));
    c.fillStyle = "rgba(0,0,0,0.08)"; c.fillRect(R.x - t - 14, R.y + R.h + t + 16, R.w + t * 2 + 28, 6);
    if (env.season === "winter" && o.snowSill) { rr(c, R.x, R.y + R.h - 10, R.w, 12, 6); c.fillStyle = "#f7fbff"; c.fill(); }
  }
}
function curtain(c, x, y, w, h, col, side) {
  shadowOn(c, 18, side === "left" ? 6 : -6, 8, 0.25);
  // gathered fabric with a tie-back
  const tie = y + h * 0.55, pinch = side === "left" ? x + w * 0.3 : x + w * 0.7;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + w, y);
  if (side === "left") { c.quadraticCurveTo(x + w * 0.75, tie - h * 0.15, pinch + w * 0.12, tie); c.quadraticCurveTo(x + w * 0.85, tie + h * 0.25, x + w * 0.95, y + h); c.lineTo(x, y + h); }
  else { c.lineTo(x + w, y + h); c.lineTo(x + w * 0.05, y + h); c.quadraticCurveTo(x + w * 0.15, tie + h * 0.25, pinch - w * 0.12, tie); c.quadraticCurveTo(x + w * 0.25, tie - h * 0.15, x, y); }
  c.closePath();
  const g = c.createLinearGradient(x, 0, x + w, 0);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? darken(col, 0.18) : lighten(col, 0.08));
  paint(c, g);
  shadowOff(c);
  rr(c, pinch - w * 0.28, tie - 7, w * 0.56, 14, 7); paint(c, darken(col, 0.3));
}

// ---------------- small interior props ----------------
function books(c, x, y, w, rnd, hmax = 54) {
  const cols = ["#c9594b", "#3f7f8c", "#e1b04a", "#6b5b9a", "#5b8f5a", "#d98a6a", "#2f4f6f", "#b5838d"];
  let bx = x;
  while (bx < x + w - 8) {
    const bw = 9 + rnd() * 9, bh = hmax * (0.65 + rnd() * 0.35), col = cols[Math.floor(rnd() * cols.length)];
    if (rnd() < 0.12 && bx + bh < x + w) { // a lying book
      rr(c, bx, y - bw, bh, bw, 2); paint(c, col, OL, 2); bx += bh + 3; continue;
    }
    const lean = rnd() < 0.1 ? 0.12 : 0;
    c.save(); c.translate(bx, y); c.rotate(lean);
    rr(c, 0, -bh, bw, bh, 2); paint(c, col, OL, 2);
    c.fillStyle = lighten(col, 0.35); c.fillRect(2, -bh + 6, bw - 4, 3); c.fillRect(2, -12, bw - 4, 2);
    c.restore();
    bx += bw + (lean ? 6 : 1);
  }
}
function plantPot(c, x, y, s, env, kind = "round", potCol = "#d9825b") {
  // pot
  poly(c, [[x - s * 0.5, y - s * 0.7], [x + s * 0.5, y - s * 0.7], [x + s * 0.38, y], [x - s * 0.38, y]]);
  paint(c, lg(c, x - s * 0.5, 0, x + s * 0.5, 0, [lighten(potCol, 0.15), potCol, darken(potCol, 0.2)]));
  rr(c, x - s * 0.56, y - s * 0.82, s * 1.12, s * 0.16, 4); paint(c, lighten(potCol, 0.1));
  const top = y - s * 0.8;
  if (kind === "monstera") {
    for (const [a, l] of [[-2.2, 1.5], [-1.6, 1.9], [-1.0, 1.6], [-2.7, 1.2], [-0.5, 1.2]]) {
      const lx = x + Math.cos(a) * s * l, ly = top + Math.sin(a) * s * l;
      line(c, x, top, lx, ly, "#3f7a3c", 3);
      ell(c, lx, ly, s * 0.5, s * 0.36, a + Math.PI / 2); paint(c, "#4f9a4a", "#2f5f31", 2.5);
      line(c, lx - Math.cos(a) * s * 0.3, ly - Math.sin(a) * s * 0.3, lx + Math.cos(a) * s * 0.3, ly + Math.sin(a) * s * 0.3, "#2f6f35", 1.5);
    }
  } else if (kind === "trail") {
    ell(c, x, top - s * 0.1, s * 0.55, s * 0.28); paint(c, "#5aa354", "#2f5f31", 2.5);
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) { ell(c, x + side * s * (0.45 + i * 0.02), top + i * s * 0.28, s * 0.13, s * 0.09, side * 0.6); paint(c, i % 2 ? "#6cbb5e" : "#4f9a4a", "#2f5f31", 1.5); }
  } else if (kind === "cactus") {
    rr(c, x - s * 0.18, top - s * 0.9, s * 0.36, s * 0.95, s * 0.18); paint(c, "#6aa865", "#2f5f31", 2.5);
    rr(c, x + s * 0.12, top - s * 0.6, s * 0.28, s * 0.16, s * 0.08); paint(c, "#6aa865", "#2f5f31", 2);
    if (env.season === "spring") { c.fillStyle = "#ff8fb0"; circ(c, x, top - s * 0.92, s * 0.1); c.fill(); }
  } else if (kind === "flowers") {
    const cols = env.season === "winter" ? ["#d9304a", "#ffffff"] : env.season === "autumn" ? ["#e07a3a", "#f2c14e"] : env.season === "summer" ? ["#ffd23a", "#ff6b6b"] : ["#ff8fb0", "#ffffff"];
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.28, fx = x + Math.cos(a) * s * 1.1, fy = top + Math.sin(a) * s * 1.1;
      line(c, x, top, fx, fy, "#4f8a3a", 2);
      circ(c, fx, fy, s * 0.17); paint(c, cols[i % 2], OL, 1.8);
      c.fillStyle = "#ffd84d"; circ(c, fx, fy, s * 0.06); c.fill();
    }
  } else {
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.36; ell(c, x + Math.cos(a) * s * 0.42, top + Math.sin(a) * s * 0.42, s * 0.34, s * 0.16, a); paint(c, i % 2 ? "#5aa354" : "#78bf58", "#2f5f31", 2); }
  }
}
function mug(c, x, y, s = 1, col = "#e8746a") {
  rr(c, x - 13 * s, y - 26 * s, 26 * s, 26 * s, 5 * s); paint(c, col, OL, 2.5);
  c.beginPath(); c.arc(x + 14 * s, y - 13 * s, 7 * s, -Math.PI / 2, Math.PI / 2); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = "#6b3f2a"; ell(c, x, y - 25 * s, 11 * s, 3 * s); c.fill();
  c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(x - 9 * s, y - 20 * s, 3 * s, 12 * s);
}
function picFrame(c, x, y, w, h, inner, col = "#c49a6c") {
  shadowOn(c, 14, 4, 8, 0.3); rr(c, x, y, w, h, 4); c.fillStyle = col; c.fill(); shadowOff(c);
  rr(c, x, y, w, h, 4); paint(c, lg(c, x, y, x + w, y + h, [lighten(col, 0.2), col, darken(col, 0.15)]));
  c.save(); rr(c, x + 8, y + 8, w - 16, h - 16, 2); c.clip(); inner(c, x + 8, y + 8, w - 16, h - 16); c.restore();
  rr(c, x + 8, y + 8, w - 16, h - 16, 2); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
}
function stringLights(env, pts, cols = ["#ffd36e", "#ff8fa3", "#8fd3ff", "#b9f28f"]) {
  // wire is painted now; bulbs glow every frame (see env.glowDyn)
  const bulbs = [];
  return (c) => {
    c.strokeStyle = "#3a3a30"; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], sag = 18;
      c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1);
      for (let k = 1; k < 8; k++) {
        const t = k / 8, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2;
        const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
        bulbs.push([bx, by + 5, cols[bulbs.length % cols.length]]);
      }
    }
    c.stroke();
    for (const [bx, by, col] of bulbs) { rr(c, bx - 3, by - 7, 6, 4, 1); c.fillStyle = "#4a4a40"; c.fill(); ell(c, bx, by, 4, 6); c.fillStyle = mix(col, "#ffffff", 0.2); c.fill(); }
    env.glowDyn.push((g, t) => {
      const on = env.tod !== "day" ? 1 : 0.45;
      bulbs.forEach(([bx, by, col], i) => {
        const tw = 0.65 + 0.35 * Math.sin(t * 1.7 + i * 1.3);
        g.globalAlpha = on * tw;
        g.fillStyle = rg(g, bx, by, 0, 22, [rgba(col, 0.55), rgba(col, 0)]); circ(g, bx, by, 22); g.fill();
        g.fillStyle = lighten(col, 0.5); ell(g, bx, by, 3.5, 5.5); g.fill();
      });
      g.globalAlpha = 1;
    });
  };
}

// ---------------- dynamic bits (drawn every frame) ----------------
function flame(c, x, y, w, h, t, seed = 0) {
  const k = Math.sin(t * 9 + seed) * 0.12 + Math.sin(t * 13.7 + seed * 2) * 0.08;
  const layers = [["rgba(255,90,30,0.55)", 1.18], ["#ff7a2e", 1], ["#ffa83a", 0.78], ["#ffd36a", 0.56], ["#fff4cf", 0.32]];
  for (const [col, s] of layers) {
    const ww = w * s, hh = h * s * (1 + k);
    c.beginPath(); c.moveTo(x - ww / 2, y);
    c.bezierCurveTo(x - ww * 0.6, y - hh * 0.5, x + k * ww * 2 - ww * 0.15, y - hh * 0.75, x + k * ww * 3, y - hh);
    c.bezierCurveTo(x + ww * 0.25 + k * ww, y - hh * 0.7, x + ww * 0.6, y - hh * 0.45, x + ww / 2, y);
    c.closePath(); c.fillStyle = col; c.fill();
  }
}
function steam(c, x, y, t, s = 1, a = 0.5) {
  for (let i = 0; i < 5; i++) {
    const ph = (t * 0.42 + i / 5) % 1;
    const px = x + Math.sin(ph * 5 + i * 2 + t * 0.8) * 7 * s * ph, py = y - ph * 52 * s, r = (4 + ph * 13) * s;
    const al = a * Math.sin(ph * Math.PI) * 0.75;
    c.fillStyle = rg(c, px, py, 0, r, [`rgba(255,255,255,${al})`, `rgba(255,255,255,${al * 0.4})`, "rgba(255,255,255,0)"]);
    circ(c, px, py, r); c.fill();
  }
}
function wallClock(c, x, y, r) {
  const d = new Date(), h = (d.getHours() % 12) + d.getMinutes() / 60, m = d.getMinutes() + d.getSeconds() / 60;
  line(c, x, y, x + Math.sin((h / 12) * TAU) * r * 0.5, y - Math.cos((h / 12) * TAU) * r * 0.5, OL, 4);
  line(c, x, y, x + Math.sin((m / 60) * TAU) * r * 0.75, y - Math.cos((m / 60) * TAU) * r * 0.75, OL, 3);
  line(c, x, y, x + Math.sin((d.getSeconds() / 60) * TAU) * r * 0.8, y - Math.cos((d.getSeconds() / 60) * TAU) * r * 0.8, "#d9534f", 1.5);
  c.fillStyle = OL; circ(c, x, y, 4); c.fill();
}

// paper grain on top of everything painted
let GRAIN = null;
function grain(c, w, h) {
  if (!GRAIN) {
    const g = document.createElement("canvas"); g.width = g.height = 256;
    const x = g.getContext("2d"), img = x.createImageData(256, 256), r = rng(99);
    for (let i = 0; i < img.data.length; i += 4) { const v = r() < 0.5 ? 0 : 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = r() * 16; }
    x.putImageData(img, 0, 0); GRAIN = g;
  }
  c.save(); c.fillStyle = c.createPattern(GRAIN, "repeat"); c.fillRect(0, 0, w, h); c.restore();
}

// ---------------- lighting helpers ----------------
// soft drop shadow for the next shapes (canvas shadows ignore the scale, so scale them)
function shadowOn(c, blur = 22, ox = 5, oy = 9, a = 0.24) {
  const k = c.getTransform().a;
  c.shadowColor = `rgba(45,22,12,${a})`; c.shadowBlur = blur * k; c.shadowOffsetX = ox * k; c.shadowOffsetY = oy * k;
}
function shadowOff(c) { c.shadowColor = "rgba(0,0,0,0)"; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
// cheap smooth blur: shrink, then the browser smooths it when drawn back big
function softCopy(src, k) {
  const t = document.createElement("canvas");
  t.width = Math.max(1, Math.round(src.width / k)); t.height = Math.max(1, Math.round(src.height / k));
  const g = t.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, t.width, t.height);
  return t;
}
// paint something slightly out of focus (far away things, the view through a window)
function softPaint(c, x, y, w, h, q, fn) {
  const k = c.getTransform().a * q;
  const t = document.createElement("canvas"); t.width = Math.max(1, Math.ceil(w * k)); t.height = Math.max(1, Math.ceil(h * k));
  const g = t.getContext("2d"); g.setTransform(k, 0, 0, k, -x * k, -y * k);
  fn(g);
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(t, x, y, w, h); c.restore();
}
// big soft blotches, like paint on paper
let MOTTLE = null;
function mottle(c, w, h, a = 0.2) {
  if (!MOTTLE) {
    const m = document.createElement("canvas"); m.width = 40; m.height = 24;
    const g = m.getContext("2d"), img = g.createImageData(40, 24), r = rng(5);
    for (let i = 0; i < img.data.length; i += 4) { const v = 104 + r() * 48; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); MOTTLE = m;
  }
  c.save(); c.globalCompositeOperation = "soft-light"; c.globalAlpha = a; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
  c.drawImage(MOTTLE, 0, 0, w, h); c.restore();
}
// dark band where the wall meets the floor (ambient occlusion)
function aoBand(c, y, a = 0.22) {
  c.fillStyle = lg(c, 0, y - 46, 0, y + 30, ["rgba(40,20,12,0)", `rgba(40,20,12,${a})`, "rgba(40,20,12,0)"]);
  c.fillRect(0, y - 46, W, 76);
}
