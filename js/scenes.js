// ============ SCENES: study, café, garden and kitchen ============
// Each scene paints its still picture once (per season / time / weather),
// registers lamps and glowing bits, and lists the spots the characters use.
// spot: x, y = where the feet stand; seat = sits there; face = 1 right, -1 left, 0 back.

const CURTAIN = { winter: "#2f6b5a", spring: "#8fc4a0", summer: "#f0cf7f", autumn: "#b8643a" };

function floorPlanks(c, y0, y1, cols) {
  const rh = 30;
  for (let y = y0, row = 0; y < y1; y += rh, row++) {
    const off = (row * 137) % 240;
    for (let x = -off; x < W; x += 240) {
      const k = Math.floor(hash(x + 999, row) * cols.length);
      c.fillStyle = cols[k]; c.fillRect(x, y, 240, rh);
      c.fillStyle = "rgba(60,30,15,0.35)"; c.fillRect(x, y, 2, rh);
      c.fillStyle = "rgba(255,230,190,0.12)"; c.fillRect(x + 2, y + 2, 236, 3);
      // grain
      c.strokeStyle = "rgba(80,40,20,0.12)"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(x + 20, y + rh * 0.5); c.bezierCurveTo(x + 80, y + rh * 0.3, x + 140, y + rh * 0.75, x + 220, y + rh * 0.45); c.stroke();
    }
    c.fillStyle = "rgba(60,30,15,0.3)"; c.fillRect(0, y, W, 2);
  }
  c.fillStyle = lg(c, 0, y0, 0, y1, ["rgba(255,235,200,0.08)", "rgba(40,20,10,0.25)"]); c.fillRect(0, y0, W, y1 - y0);
}
function checkerFloor(c, y0, y1, a, b) {
  const s = 56;
  for (let y = y0, r = 0; y < y1; y += s * 0.62, r++) for (let x = -s, k = 0; x < W + s; x += s, k++) {
    c.fillStyle = (r + k) % 2 ? a : b; c.fillRect(x + (r % 2 ? 0 : 0), y, s, s * 0.62);
  }
  c.fillStyle = lg(c, 0, y0, 0, y1, ["rgba(255,240,220,0.1)", "rgba(40,20,10,0.22)"]); c.fillRect(0, y0, W, y1 - y0);
  c.fillStyle = "rgba(60,30,15,0.25)"; c.fillRect(0, y0, W, 3);
}
function rug(c, cx, cy, rx, ry, cols) {
  floorShadow(c, cx, cy + 6, rx * 1.02, ry * 1.1, 0.18);
  cols.forEach((col, i) => { const k = 1 - i * 0.2; ell(c, cx, cy, rx * k, ry * k); paint(c, col, i ? null : OL, 2.5); });
  c.strokeStyle = "rgba(255,255,255,0.45)"; c.setLineDash([6, 8]); c.lineWidth = 2; ell(c, cx, cy, rx * 0.9, ry * 0.9); c.stroke(); c.setLineDash([]);
  for (let a = 0; a < TAU; a += 0.09) line(c, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(a) * (rx + 9), cy + Math.sin(a) * (ry + 5), cols[0], 2);
}
function xmasTree(c, x, gy, h, env) {
  floorShadow(c, x, gy, h * 0.32, 14);
  rr(c, x - h * 0.12, gy - h * 0.12, h * 0.24, h * 0.12, 6); paint(c, "#c9594b");
  c.fillStyle = "#6b4030"; c.fillRect(x - 6, gy - h * 0.2, 12, h * 0.1);
  for (let i = 0; i < 4; i++) {
    const ty = gy - h * 0.18 - i * h * 0.19, tw = h * (0.62 - i * 0.13);
    poly(c, [[x - tw / 2, ty], [x + tw / 2, ty], [x, ty - h * 0.34]]); paint(c, i % 2 ? "#2f7a4f" : "#2a6d47");
  }
  const orn = [];
  const r = rng(5);
  for (let i = 0; i < 16; i++) { const t = r(), yy = gy - h * 0.22 - t * h * 0.62, half = (1 - t) * h * 0.26; orn.push([x + (r() * 2 - 1) * half * 0.85, yy, ["#e8483e", "#ffd23a", "#5ab0f0", "#ff8fb0"][i % 4]]); }
  for (const [ox, oy, col] of orn) { circ(c, ox, oy, 5.5); paint(c, col, OL, 1.5); c.fillStyle = "rgba(255,255,255,0.7)"; circ(c, ox - 1.5, oy - 1.5, 1.6); c.fill(); }
  // star
  const sy = gy - h * 0.92;
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? 7 : 16; c.lineTo(x + Math.cos(a) * rad, sy + Math.sin(a) * rad); } c.closePath(); paint(c, "#ffd84d", OL, 2);
  env.lights.push({ x, y: gy - h * 0.5, r: h * 0.6, col: "#ffcf7a", a: 0.5 });
  env.emit.push((g) => { g.fillStyle = "#ffe680"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? 7 : 16; g.lineTo(x + Math.cos(a) * rad, sy + Math.sin(a) * rad); } g.fill(); });
  // presents
  [[x - h * 0.28, "#5ab0f0"], [x + h * 0.22, "#ff8fb0"], [x - h * 0.05, "#ffd23a"]].forEach(([px, col], i) => {
    const s = 26 + i * 6; rr(c, px - s / 2, gy - s, s, s, 3); paint(c, col);
    c.fillStyle = "#ffffff"; c.fillRect(px - 3, gy - s, 6, s); c.fillRect(px - s / 2, gy - s / 2 - 3, s, 6);
  });
}

// ---------------------------------------------------------------- STUDY
const STUDY = {
  label: "STUDY", lane: 792, xmin: 140, xmax: 1470,
  spots: {
    fire: { x: 300, y: 792, face: -1, pose: "warm" },
    armchair: { x: 532, y: 706, face: 1, pose: "sit", seat: true },
    window: { x: 860, y: 790, face: 0, pose: "look" },
    rug: { x: 800, y: 800, face: 1, pose: "stand" },
    desk: { x: 1100, y: 712, face: 1, pose: "sit", seat: true },
    shelf: { x: 1330, y: 792, face: 0, pose: "reach" },
    plant: { x: 1450, y: 792, face: 1, pose: "stand" },
  },
  perches: [[260, 296], [560, 548], [760, 492], [1380, 248], [1290, 368], [1440, 560], [646, 318]],
  paint(c, env) {
    // wall + wallpaper
    c.fillStyle = lg(c, 0, 0, 0, 640, ["#f3e2c6", "#ead3b0"]); c.fillRect(0, 0, W, 640);
    for (let x = 0; x < W; x += 46) { c.fillStyle = "rgba(196,150,108,0.13)"; c.fillRect(x, 0, 16, 470); }
    for (let x = 23, k = 0; x < W; x += 46, k++) for (let y = 40 + (k % 2) * 30; y < 450; y += 60) {
      c.fillStyle = "rgba(201,110,90,0.25)"; ell(c, x + 8, y, 4, 2.6, 0.6); c.fill(); ell(c, x + 4, y + 4, 4, 2.6, -0.6); c.fill();
    }
    c.fillStyle = "#b98b62"; c.fillRect(0, 0, W, 24); c.fillStyle = "#9c7050"; c.fillRect(0, 24, W, 5);
    // wainscot
    c.fillStyle = "#a8714c"; c.fillRect(0, 470, W, 170);
    for (let x = 10; x < W; x += 160) { rr(c, x + 14, 494, 128, 118, 6); c.strokeStyle = "#7d5034"; c.lineWidth = 4; c.stroke(); c.strokeStyle = "rgba(255,220,180,0.25)"; c.lineWidth = 2; rr(c, x + 17, 497, 122, 112, 5); c.stroke(); }
    c.fillStyle = "#7e5136"; c.fillRect(0, 462, W, 14); c.fillStyle = "#c48d63"; c.fillRect(0, 462, W, 3);
    floorPlanks(c, 640, H, ["#b07a50", "#a8714a", "#b88458", "#a26c46"]);
    c.fillStyle = "#6e4630"; c.fillRect(0, 626, W, 16); c.fillStyle = "#8a5a3c"; c.fillRect(0, 626, W, 4);
    aoBand(c, 644, 0.28);

    // ---- fireplace
    c.fillStyle = "#e9cfab"; c.fillRect(80, 0, 360, 626);
    c.fillStyle = "rgba(90,50,30,0.12)"; c.fillRect(430, 0, 12, 626);
    const bx0 = 110, bx1 = 410, by0 = 330, by1 = 628;
    c.save(); c.beginPath(); c.rect(bx0, by0, bx1 - bx0, by1 - by0); c.clip();
    for (let y = by0, row = 0; y < by1; y += 22, row++) for (let x = bx0 - (row % 2) * 22; x < bx1; x += 44) {
      rr(c, x + 2, y + 2, 40, 18, 3); c.fillStyle = ["#b65c45", "#a9523e", "#c46a50", "#b0583f"][Math.floor(hash(x, y) * 4)]; c.fill();
    }
    c.restore();
    c.fillStyle = "#d9bf9e"; c.fillRect(bx0, by0, 4, by1 - by0); // mortar edge
    rr(c, bx0, by0, bx1 - bx0, by1 - by0, 2); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
    // firebox
    c.beginPath(); c.moveTo(170, 628); c.lineTo(170, 500); c.quadraticCurveTo(170, 450, 260, 450); c.quadraticCurveTo(350, 450, 350, 500); c.lineTo(350, 628); c.closePath();
    paint(c, lg(c, 0, 450, 0, 628, ["#3a2420", "#1a100e"]));
    const fire = env.season !== "summer" && (env.season === "winter" || env.season === "autumn" || env.tod === "night" || env.tod === "dusk");
    if (fire) {
      rr(c, 190, 596, 140, 18, 8); paint(c, "#6b4030", OL, 2.5); c.fillStyle = "#d9a57a"; ell(c, 196, 605, 6, 8); c.fill();
      c.save(); c.translate(260, 600); c.rotate(-0.25); rr(c, -60, -14, 120, 16, 8); paint(c, "#7a4a36", OL, 2.5); c.restore();
      env.lights.push({ x: 260, y: 560, r: 420, col: "#ff9a3c", a: 0.95 });
      env.glowDyn.push((g, t) => {
        const f = 0.85 + Math.sin(t * 7) * 0.08 + Math.sin(t * 11.3) * 0.06;
        g.globalCompositeOperation = "lighter";
        g.fillStyle = rg(g, 260, 570, 0, 300 * f, ["rgba(255,140,50,0.32)", "rgba(255,120,40,0)"]); circ(g, 260, 570, 300 * f); g.fill();
        g.globalCompositeOperation = "source-over";
      });
      env.dyn.push((g, t) => { flame(g, 232, 600, 46, 92, t, 1); flame(g, 268, 602, 58, 118, t, 2.4); flame(g, 300, 600, 40, 80, t, 4.1); });
      // embers drifting up from the fire
      const embers = [];
      env.glowDyn.push((g, t, dt) => {
        if (Math.random() < dt * 7) embers.push({ x: 236 + Math.random() * 56, y: 585, vx: (Math.random() - 0.5) * 24, vy: -45 - Math.random() * 55, life: 0, max: 1 + Math.random() * 1.3 });
        for (let i = embers.length - 1; i >= 0; i--) {
          const e = embers[i]; e.life += dt; e.x += (e.vx + Math.sin(t * 3 + i) * 18) * dt; e.y += e.vy * dt;
          if (e.life > e.max || e.y < 458) { embers.splice(i, 1); continue; }
          const al = 1 - e.life / e.max;
          g.fillStyle = rg(g, e.x, e.y, 0, 7, [`rgba(255,220,120,${al})`, `rgba(255,120,40,${al * 0.5})`, "rgba(255,90,30,0)"]); circ(g, e.x, e.y, 7); g.fill();
        }
      });
    } else {
      // candles in the firebox
      [[215, 40], [255, 60], [300, 46]].forEach(([x, h]) => { rr(c, x - 11, 628 - h, 22, h, 4); paint(c, "#fff4e0", OL, 2.5); });
      env.glowDyn.push((g, t) => {
        if (env.tod === "day") return;
        [[215, 40], [255, 60], [300, 46]].forEach(([x, h], i) => {
          g.fillStyle = rg(g, x, 620 - h, 0, 60, ["rgba(255,190,100,0.35)", "rgba(255,190,100,0)"]); circ(g, x, 620 - h, 60); g.fill();
        });
      });
      env.dyn.push((g, t) => { if (env.tod !== "day") [[215, 40], [255, 60], [300, 46]].forEach(([x, h], i) => flame(g, x, 628 - h - 1, 9, 20, t, i)); });
      if (env.tod !== "day") env.lights.push({ x: 258, y: 560, r: 220, col: "#ffb35c", a: 0.6 });
    }
    // hearth + mantel
    rr(c, 92, 626, 336, 26, 4); paint(c, "#9b8d84");
    shadowOn(c, 18, 3, 10, 0.32); rr(c, 76, 300, 368, 28, 6); paint(c, lg(c, 0, 300, 0, 328, ["#8a5a3c", "#6e4630"])); shadowOff(c);
    for (const x of [96, 404]) { poly(c, [[x, 328], [x + 20, 328], [x + 16, 352], [x + 4, 352]]); paint(c, "#6e4630"); }
    // above the mantel: a painting (or a wreath in December)
    if (env.xmas) {
      c.lineWidth = 26; c.strokeStyle = "#2f7a4f"; circ(c, 260, 190, 70); c.stroke();
      const r = rng(11); for (let i = 0; i < 40; i++) { const a = r() * TAU, d = 60 + r() * 20; c.fillStyle = r() < 0.5 ? "#3f8f5a" : "#25603d"; ell(c, 260 + Math.cos(a) * d, 190 + Math.sin(a) * d, 9, 5, a); c.fill(); }
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; c.fillStyle = "#d9304a"; circ(c, 260 + Math.cos(a) * 72, 190 + Math.sin(a) * 72, 6); c.fill(); }
      poly(c, [[260, 262], [228, 244], [228, 282]]); paint(c, "#d9304a", OL, 2); poly(c, [[260, 262], [292, 244], [292, 282]]); paint(c, "#d9304a", OL, 2);
      circ(c, 260, 262, 8); paint(c, "#b8243a", OL, 2);
      // stockings
      [[150, "#d9304a"], [370, "#2f7a4f"]].forEach(([x, col]) => {
        c.beginPath(); c.moveTo(x - 14, 330); c.lineTo(x + 14, 330); c.lineTo(x + 14, 380); c.quadraticCurveTo(x + 14, 400, x - 6, 402); c.lineTo(x - 26, 402); c.quadraticCurveTo(x - 34, 384, x - 14, 380); c.closePath(); paint(c, col, OL, 2.5);
        rr(c, x - 18, 326, 36, 14, 5); paint(c, "#ffffff", OL, 2);
      });
    } else {
      picFrame(c, 150, 110, 220, 160, (g, x, y, w, h) => {
        const e = { ...env, tod: "day", weather: "clear", emit: [], lights: [] };
        paintSky(g, x, y, w, h, e, { seed: 4 });
        hills(g, x - 5, y + h * 0.45, w + 10, h * 0.6, ["#7fb069", "#5e9a4f"], rng(3), 1.5);
        hills(g, x - 5, y + h * 0.6, w + 10, h * 0.5, ["#a6cf7d", "#86b863"], rng(8), 2);
      }, "#c9a26e");
    }
    // mantel objects
    plantPot(c, 120, 300, 26, env, "trail", "#e9e1d2");
    rr(c, 330, 252, 44, 48, 4); paint(c, "#f4ead8"); rr(c, 336, 258, 32, 36, 2); paint(c, "#b5d8e8", OL, 2); c.fillStyle = "#ff8fa3"; circ(c, 352, 276, 6); c.fill();
    rr(c, 392, 262, 16, 38, 3); paint(c, "#fff4e0", OL, 2); rr(c, 412, 272, 14, 28, 3); paint(c, "#fff4e0", OL, 2);
    env.dyn.push((g, t) => { if (env.tod === "day") return; flame(g, 400, 262, 7, 15, t, 3); flame(g, 419, 272, 6, 13, t, 5); });
    if (env.season === "autumn" || env.halloween) { ell(c, 175, 288, 18, 13); paint(c, "#f08a2c"); c.fillStyle = "#4f7a3a"; c.fillRect(173, 272, 4, 6); }
    // log basket
    rr(c, 30, 700, 80, 50, 10); paint(c, "#c49a6c"); for (let i = 0; i < 3; i++) { ell(c, 48 + i * 22, 696, 11, 11); paint(c, "#8a5a3c", OL, 2); c.fillStyle = "#d9a57a"; circ(c, 48 + i * 22, 696, 5); c.fill(); }

    // ---- little frames next to the window
    picFrame(c, 480, 150, 100, 120, (g, x, y, w, h) => { g.fillStyle = "#fbe9e4"; g.fillRect(x, y, w, h); g.fillStyle = "#ff8fa3"; g.beginPath(); const cx = x + w / 2, cy = y + h / 2 + 6; g.moveTo(cx, cy + 18); g.bezierCurveTo(cx - 30, cy - 4, cx - 14, cy - 30, cx, cy - 12); g.bezierCurveTo(cx + 14, cy - 30, cx + 30, cy - 4, cx, cy + 18); g.fill(); }, "#e0c28f");
    picFrame(c, 500, 290, 70, 80, (g, x, y, w, h) => { g.fillStyle = "#e4f1e8"; g.fillRect(x, y, w, h); plantPot(g, x + w / 2, y + h - 6, 22, env, "round", "#e8a07a"); }, "#c49a6c");

    // ---- window
    const R = { x: 690, y: 150, w: 340, h: 296 };
    outsideView(c, R, env, "hills", 21);
    windowFrame(c, R, env, { cols: 2, rows: 2, snowSill: true });
    env.windows.push(R);
    // window sill plants
    plantPot(c, 730, 486, 30, env, "cactus", "#7fb3c9");
    plantPot(c, 990, 486, 28, env, env.xmas ? "flowers" : "round", "#e8c86a");
    // radiator / low shelf under the window
    shadowOn(c, 16, 3, 8, 0.25); rr(c, 712, 516, 300, 106, 8); paint(c, "#f1e6d4"); shadowOff(c);
    for (let x = 726; x < 1000; x += 22) { rr(c, x, 528, 14, 82, 7); paint(c, "#e2d4bd", "rgba(61,43,37,0.5)", 2); }
    // curtains + rod
    curtain(c, 630, 120, 110, 470, CURTAIN[env.season], "left");
    curtain(c, 980, 120, 110, 470, CURTAIN[env.season], "right");
    rr(c, 612, 110, 496, 12, 6); paint(c, "#b0845a"); circ(c, 612, 116, 11); paint(c, "#d9a64a"); circ(c, 1108, 116, 11); paint(c, "#d9a64a");
    stringLights(env, [[640, 132], [860, 132], [1080, 132]])(c);

    // ---- armchair + floor lamp (lamp behind)
    line(c, 646, 790, 646, 330, "#4a3a32", 7);
    ell(c, 646, 792, 34, 9); paint(c, "#4a3a32");
    poly(c, [[600, 330], [692, 330], [676, 270], [616, 270]]); paint(c, lg(c, 600, 0, 692, 0, ["#f7e3b5", "#f0cf8a", "#d9b06a"]));
    if (env.tod !== "day") {
      env.lights.push({ x: 646, y: 330, r: 330, col: "#ffc46b", a: 0.9 });
      env.emit.push((g) => { poly(g, [[600, 330], [692, 330], [676, 270], [616, 270]]); g.fillStyle = "rgba(255,226,150,0.95)"; g.fill(); });
    }
    floorShadow(c, 535, 790, 110, 16, 0.28);
    const AC = "#c0635a";
    shadowOn(c, 26, 8, 12, 0.3); rr(c, 446, 520, 176, 190, 40); paint(c, lg(c, 446, 0, 622, 0, [lighten(AC, 0.12), AC, darken(AC, 0.18)])); shadowOff(c); // back
    for (let i = 0; i < 4; i++) { c.fillStyle = "rgba(255,255,255,0.12)"; circ(c, 480 + i * 36, 560, 3); c.fill(); }
    rr(c, 456, 676, 156, 60, 18); paint(c, darken(AC, 0.08)); // seat
    shadowOn(c, 14, 4, 6, 0.22);
    rr(c, 430, 610, 54, 150, 26); paint(c, lg(c, 430, 0, 484, 0, [lighten(AC, 0.16), AC])); // arm L
    rr(c, 584, 610, 54, 150, 26); paint(c, lg(c, 584, 0, 638, 0, [AC, darken(AC, 0.12)])); // arm R
    shadowOff(c);
    for (const x of [450, 612]) { rr(c, x, 758, 14, 34, 4); paint(c, "#6e4630"); }
    // a little heart cushion
    ell(c, 486, 662, 26, 22, -0.3); paint(c, "#f2e6cf"); c.fillStyle = "#e8746a"; c.beginPath(); c.moveTo(486, 672); c.bezierCurveTo(472, 662, 478, 648, 486, 656); c.bezierCurveTo(494, 648, 500, 662, 486, 672); c.fill();

    // ---- desk side: shelves, clock, desk, lamp
    for (const sy of [250, 370]) {
      shadowOn(c, 12, 2, 8, 0.3); rr(c, 1150, sy, 320, 14, 3); paint(c, lg(c, 0, sy, 0, sy + 14, ["#a8714c", "#7a4e33"])); shadowOff(c);
      for (const x of [1170, 1430]) { poly(c, [[x, sy + 14], [x + 14, sy + 14], [x + 4, sy + 40]]); paint(c, "#6e4630", OL, 2); }
    }
    const r = rng(41);
    books(c, 1160, 250, 150, r, 60);
    plantPot(c, 1350, 250, 30, env, "trail", "#f2e2c4");
    rr(c, 1395, 196, 40, 54, 4); paint(c, "#ffe9c4"); c.fillStyle = "#c9594b"; c.fillRect(1395, 214, 40, 8);
    books(c, 1270, 370, 190, r, 58);
    // globe
    line(c, 1205, 370, 1205, 350, OL, 3); circ(c, 1205, 330, 24); paint(c, "#7fc1e3"); c.fillStyle = "#8fca6d"; ell(c, 1198, 322, 10, 7, 0.4); c.fill(); ell(c, 1214, 340, 7, 5); c.fill();
    c.beginPath(); c.arc(1205, 330, 30, -2.6, 0.4); c.strokeStyle = "#c9a24a"; c.lineWidth = 3; c.stroke();
    if (env.season === "autumn" || env.halloween) { ell(c, 1240, 358, 14, 11); paint(c, "#f08a2c"); }
    // wall clock
    shadowOn(c, 16, 4, 8, 0.28); circ(c, 1300, 120, 52); c.fillStyle = "#8a5a3c"; c.fill(); shadowOff(c);
    circ(c, 1300, 120, 48); paint(c, rg(c, 1290, 108, 4, 52, ["#fffdf6", "#f2e6d2"]), OL, 4); circ(c, 1300, 120, 54); c.strokeStyle = "#8a5a3c"; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(c, 1300 + Math.sin(a) * 38, 120 - Math.cos(a) * 38, 1300 + Math.sin(a) * 43, 120 - Math.cos(a) * 43, OL, i % 3 ? 2 : 4); }
    env.dyn.push((g) => wallClock(g, 1300, 120, 44));
    // desk
    floorShadow(c, 1300, 792, 190, 16, 0.25);
    shadowOn(c, 22, 6, 10, 0.26); rr(c, 1160, 592, 120, 198, 6); paint(c, lg(c, 1160, 0, 1280, 0, ["#a8774f", "#8f6040"])); shadowOff(c);
    for (const y of [612, 672, 732]) { rr(c, 1172, y, 96, 48, 5); paint(c, "#b07c52", OL, 2.5); rr(c, 1206, y + 20, 28, 7, 3); paint(c, "#d9a64a", OL, 1.5); }
    rr(c, 1426, 592, 16, 198, 4); paint(c, "#8a5a3c");
    shadowOn(c, 18, 3, 10, 0.3); rr(c, 1140, 572, 330, 22, 6); paint(c, lg(c, 0, 572, 0, 594, ["#d29a6e", "#9a6a46"])); shadowOff(c);
    line(c, 1146, 575, 1464, 575, "rgba(255,230,200,0.5)", 2);
    // laptop
    rr(c, 1176, 562, 110, 10, 4); paint(c, "#c9ced8");
    c.save(); c.translate(1200, 564); c.rotate(-0.22); rr(c, 0, -76, 96, 74, 7); paint(c, "#dfe3ea"); rr(c, 7, -69, 82, 60, 4); paint(c, env.tod === "night" ? "#5f7fb5" : "#a8c7ea", OL, 2);
    c.fillStyle = "#ffffff"; for (let i = 0; i < 4; i++) c.fillRect(16, -60 + i * 12, 40 + (i % 2) * 18, 5);
    c.restore();
    if (env.tod !== "day") env.lights.push({ x: 1245, y: 520, r: 110, col: "#a9c8ff", a: 0.55 });
    // books + mug + lamp
    for (let i = 0; i < 3; i++) { rr(c, 1302 + i * 2, 552 - i * 14, 70 - i * 6, 14, 3); paint(c, ["#5b8f5a", "#e1b04a", "#3f7f8c"][i], OL, 2); }
    mug(c, 1400, 572, 1, "#7fc1e3");
    env.dyn.push((g, t) => steam(g, 1400, 540, t, 0.9, 0.55));
    // desk lamp
    ell(c, 1450, 570, 22, 6); paint(c, "#3f5f5a");
    line(c, 1450, 566, 1430, 500, "#3f5f5a", 6); line(c, 1430, 500, 1380, 470, "#3f5f5a", 6);
    c.save(); c.translate(1380, 470); c.rotate(0.6); poly(c, [[-26, 0], [26, 0], [14, -28], [-14, -28]]); paint(c, "#4f8a80"); c.restore();
    if (env.tod !== "day") {
      env.lights.push({ x: 1360, y: 520, r: 250, col: "#ffd27a", a: 0.85 });
      env.emit.push((g) => { g.fillStyle = "rgba(255,230,160,0.9)"; ell(g, 1366, 488, 18, 6, 0.6); g.fill(); });
    }
    // chair at the desk end
    rr(c, 1032, 560, 22, 150, 8); paint(c, "#8a5a3c");
    rr(c, 1030, 696, 120, 20, 8); paint(c, "#b07c52");
    for (const x of [1040, 1132]) { rr(c, x, 714, 10, 78, 4); paint(c, "#6e4630"); }

    // ---- corner: big plant, or a Christmas tree in December
    if (env.xmas) xmasTree(c, 1540, 800, 300, env);
    else plantPot(c, 1545, 800, 80, env, "monstera", "#e9e1d2");
    // rug
    rug(c, 820, 812, 300, 56, ["#c9594b", "#f2e6cf", "#e1b04a", "#f2e6cf", "#7fb3a0"]);
  },
};

// ---------------------------------------------------------------- CAFÉ
const CAFE = {
  label: "CAFÉ", lane: 795, glossy: true, xmin: 150, xmax: 1480,
  spots: {
    window: { x: 330, y: 795, face: 0, pose: "look" },
    table: { x: 372, y: 706, face: 1, pose: "sit", seat: true },
    poster: { x: 760, y: 795, face: 1, pose: "stand" },
    record: { x: 1040, y: 795, face: 0, pose: "reach" },
    counter: { x: 1240, y: 795, face: 0, pose: "reach" },
    cake: { x: 1410, y: 795, face: 0, pose: "look" },
  },
  perches: [[200, 470], [470, 628], [1120, 548], [1050, 404], [700, 300], [1500, 404]],
  paint(c, env) {
    // walls: cream plaster on the left, brick behind the counter
    c.fillStyle = lg(c, 0, 0, 0, 600, ["#f2e4cc", "#e8d3b2"]); c.fillRect(0, 0, 940, 600);
    c.save(); c.beginPath(); c.rect(940, 0, W - 940, 600); c.clip();
    c.fillStyle = "#e0c6a8"; c.fillRect(940, 0, W - 940, 600);
    for (let y = 0, row = 0; y < 600; y += 26, row++) for (let x = 940 - (row % 2) * 30; x < W; x += 60) {
      rr(c, x + 2, y + 2, 56, 22, 3); c.fillStyle = ["#b8654b", "#a9573f", "#c27257", "#ad5c44"][Math.floor(hash(x, y + 5) * 4)]; c.fill();
      c.fillStyle = "rgba(255,220,190,0.16)"; c.fillRect(x + 3, y + 3, 54, 3); c.fillStyle = "rgba(60,20,10,0.2)"; c.fillRect(x + 3, y + 19, 54, 4);
      if (hash(x + 3, y) < 0.25) { c.fillStyle = "rgba(60,20,10,0.12)"; circ(c, x + 10 + hash(x, y + 9) * 40, y + 12, 3); c.fill(); }
    }
    c.fillStyle = "rgba(40,20,10,0.12)"; c.fillRect(940, 0, W - 940, 600);
    c.restore();
    c.fillStyle = "rgba(60,30,15,0.2)"; c.fillRect(936, 0, 8, 600);
    // dark wood wainscot left
    c.fillStyle = "#5e3b2a"; c.fillRect(0, 470, 940, 130);
    for (let x = 0; x < 940; x += 40) { c.fillStyle = "rgba(255,220,180,0.08)"; c.fillRect(x, 476, 3, 124); }
    c.fillStyle = "#3f281d"; c.fillRect(0, 462, 940, 12);
    checkerFloor(c, 600, H, "#efe3cf", "#8a5a44");
    aoBand(c, 604, 0.3);

    // ---- shop window with mirrored lettering
    const R = { x: 70, y: 150, w: 520, h: 300 };
    outsideView(c, R, env, "street", 33);
    windowFrame(c, R, env, { cols: 3, rows: 1, frame: "#3f6b5e" });
    env.windows.push(R);
    rr(c, 54, 100, 552, 40, 4); paint(c, "#3f6b5e"); // transom bar
    for (let i = 0; i < 4; i++) { rr(c, 66 + i * 132, 106, 124, 28, 3); paint(c, "rgba(190,225,240,0.6)", OL, 2); }
    c.save(); c.translate(R.x + R.w / 2, R.y + 70); c.scale(-1, 1);
    c.font = "bold 46px 'Patrick Hand', cursive"; c.textAlign = "center"; c.fillStyle = "rgba(230,190,90,0.85)"; c.fillText("Cozy Café", 0, 0);
    c.font = "24px 'Patrick Hand', cursive"; c.fillText("coffee · cocoa · jazz", 0, 34);
    c.restore();
    // open sign (hangs in the window)
    line(c, 470, 150, 490, 200, "#6b5a4a", 2); line(c, 560, 150, 540, 200, "#6b5a4a", 2);
    rr(c, 470, 198, 90, 40, 8); paint(c, "#2c2a35");
    c.font = "bold 24px 'Patrick Hand', cursive"; c.textAlign = "center"; c.fillStyle = "#ff7aa8"; c.fillText("OPEN", 515, 226);
    env.emit.push((g) => { g.font = "bold 24px 'Patrick Hand', cursive"; g.textAlign = "center"; g.fillStyle = "#ff9ec0"; g.fillText("OPEN", 515, 226); });
    env.lights.push({ x: 515, y: 218, r: 90, col: "#ff6aa0", a: 0.5 });
    // sill plants
    plantPot(c, 120, 470, 30, env, "round", "#e8a07a"); plantPot(c, 250, 470, 26, env, "cactus", "#7fb3c9"); plantPot(c, 545, 470, 28, env, "flowers", "#f2e2c4");
    // hanging plant
    line(c, 640, 0, 640, 120, "#6b5a4a", 2); line(c, 640, 0, 620, 120, "#6b5a4a", 2); line(c, 640, 0, 660, 120, "#6b5a4a", 2);
    plantPot(c, 640, 150, 40, env, "trail", "#f2e2c4");

    // ---- poster + framed print on the plaster wall
    shadowOn(c, 16, 5, 9, 0.3); rr(c, 700, 170, 170, 230, 6); paint(c, "#2f4f6f"); shadowOff(c);
    c.fillStyle = "#f2c14e"; c.font = "bold 40px 'Patrick Hand', cursive"; c.textAlign = "center"; c.fillText("LIVE", 785, 222); c.fillText("JAZZ", 785, 262);
    c.save(); c.translate(785, 330); c.rotate(-0.4); c.strokeStyle = "#f2c14e"; c.lineWidth = 8; c.lineCap = "round";
    c.beginPath(); c.moveTo(-6, -50); c.lineTo(-6, 20); c.quadraticCurveTo(-6, 44, 16, 40); c.quadraticCurveTo(34, 36, 30, 16); c.stroke();
    for (let i = 0; i < 4; i++) { c.fillStyle = "#f2c14e"; circ(c, 2, -30 + i * 14, 3); c.fill(); }
    c.restore();
    c.fillStyle = "#f2e6cf"; c.font = "18px 'Patrick Hand', cursive"; c.fillText("every friday · 8 pm", 785, 388);
    picFrame(c, 700, 420, 90, 40, (g, x, y, w, h) => { g.fillStyle = "#fff4e0"; g.fillRect(x, y, w, h); }, "#c49a6c");

    // ---- pendant lamps
    for (const x of [1030, 1270, 1500]) {
      line(c, x, 0, x, 160, "#2c2a35", 3);
      c.beginPath(); c.moveTo(x - 44, 210); c.quadraticCurveTo(x - 40, 158, x, 156); c.quadraticCurveTo(x + 40, 158, x + 44, 210); c.closePath(); paint(c, "#2f5d50");
      c.fillStyle = "#ffe6a3"; ell(c, x, 210, 30, 7); c.fill();
      env.lights.push({ x, y: 230, r: 260, col: "#ffc46b", a: env.tod === "day" ? 0.25 : 0.95 });
      env.emit.push((g) => { g.fillStyle = "#fff0c2"; ell(g, x, 210, 30, 7); g.fill(); });
    }
    // chalkboard menu
    shadowOn(c, 18, 5, 10, 0.32); rr(c, 1080, 230, 280, 170, 8); paint(c, "#8a5a3c"); shadowOff(c); rr(c, 1092, 242, 256, 146, 4); paint(c, "#2e3b36", OL, 2);
    for (let i = 0; i < 7; i++) { c.fillStyle = "rgba(255,255,255,0.05)"; ell(c, 1110 + hash(i, 4) * 220, 260 + hash(i, 7) * 110, 30, 10, hash(i, 2)); c.fill(); }
    c.fillStyle = "#f4f1e8"; c.font = "30px 'Patrick Hand', cursive"; c.textAlign = "center"; c.fillText("~ menu ~", 1220, 276);
    c.font = "22px 'Patrick Hand', cursive"; c.textAlign = "left";
    const menu = env.season === "winter" ? [["hot cocoa", "3"], ["gingerbread latte", "4"], ["cinnamon bun", "3"]] : env.season === "summer" ? [["iced coffee", "3"], ["lemonade", "3"], ["berry tart", "4"]] : env.season === "autumn" ? [["pumpkin latte", "4"], ["apple pie", "4"], ["chai", "3"]] : [["matcha latte", "4"], ["strawberry cake", "4"], ["flat white", "3"]];
    menu.forEach(([n, p], i) => { c.fillText(n, 1110, 310 + i * 26); c.textAlign = "right"; c.fillText(p, 1330, 310 + i * 26); c.textAlign = "left"; });
    c.fillStyle = "#ff8fa3"; circ(c, 1104, 256, 4); c.fill(); c.fillStyle = "#8fd3ff"; circ(c, 1336, 256, 4); c.fill();
    // shelf behind the counter
    shadowOn(c, 14, 2, 9, 0.32); rr(c, 950, 410, 650, 14, 3); paint(c, "#6e4630"); shadowOff(c);
    const r = rng(61);
    for (let i = 0; i < 5; i++) { const x = 980 + i * 34; rr(c, x - 12, 370, 24, 40, 6); paint(c, "rgba(220,240,250,0.7)", OL, 2); c.fillStyle = "#6b3f2a"; c.fillRect(x - 10, 388, 20, 20); rr(c, x - 13, 364, 26, 8, 3); paint(c, "#c9594b", OL, 1.5); }
    for (let i = 0; i < 4; i++) for (let k = 0; k <= i % 2; k++) mug(c, 1170 + i * 40, 410 - k * 26, 0.8, ["#f2e6cf", "#7fc1e3", "#e8746a", "#e1b04a"][i]);
    plantPot(c, 1360, 410, 30, env, "trail", "#e9e1d2");
    books(c, 1400, 410, 170, r, 48);
    // neon sign on the brick (glows at night)
    c.font = "italic bold 54px 'Patrick Hand', cursive"; c.textAlign = "center"; c.lineWidth = 3;
    c.strokeStyle = env.tod === "day" ? "#d76a9a" : "#ff9ec0"; c.strokeText("jazz", 1470, 330);
    env.glowDyn.push((g, t) => {
      if (env.tod === "day") return;
      const fl = Math.sin(t * 40) > 0.97 ? 0.4 : 1;
      g.font = "italic bold 54px 'Patrick Hand', cursive"; g.textAlign = "center";
      g.shadowColor = "#ff5fa0"; g.shadowBlur = 24 * fl; g.lineWidth = 4; g.strokeStyle = `rgba(255,170,205,${fl})`; g.strokeText("jazz", 1470, 330); g.shadowBlur = 0;
    });

    // ---- table with bistro chairs
    floorShadow(c, 470, 800, 140, 14, 0.25);
    for (const [x, dir] of [[372, 1], [570, -1]]) {
      rr(c, x - 30 - dir * 8, 610, 12, 96, 6); c.save(); c.translate(x - dir * 34, 0); c.restore();
      rr(c, x - dir * 34 - 6, 600, 12, 106, 5); paint(c, "#2c2a35");
      rr(c, x - 40, 700, 80, 12, 6); paint(c, "#2c2a35");
      line(c, x - 34, 712, x - 40, 796, "#2c2a35", 5); line(c, x + 34, 712, x + 40, 796, "#2c2a35", 5);
    }
    line(c, 470, 640, 470, 790, "#2c2a35", 8); ell(c, 470, 794, 40, 8); paint(c, "#2c2a35");
    ell(c, 470, 636, 96, 16); paint(c, "#f2e6cf");
    mug(c, 450, 634, 0.9, "#e8746a"); env.dyn.push((g, t) => steam(g, 450, 608, t, 0.8, 0.5));
    ell(c, 500, 632, 22, 6); paint(c, "#ffffff", OL, 2); ell(c, 500, 626, 14, 8); paint(c, "#e1a54a", OL, 2); // croissant on a plate
    rr(c, 424, 606, 10, 26, 4); paint(c, "rgba(220,240,250,0.7)", OL, 1.5); c.fillStyle = env.season === "winter" ? "#d9304a" : "#ff8fb0"; circ(c, 429, 600, 6); c.fill();

    // ---- counter
    shadowOn(c, 24, 0, 6, 0.3); rr(c, 940, 574, 680, 226, 4); paint(c, lg(c, 0, 574, 0, 800, ["#7a4e36", "#5e3b2a"])); shadowOff(c);
    for (let x = 960; x < W; x += 30) { c.fillStyle = "rgba(255,220,180,0.1)"; c.fillRect(x, 584, 4, 200); c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(x + 4, 584, 3, 200); }
    line(c, 950, 770, W, 770, "#d9a64a", 5);
    shadowOn(c, 16, 0, 8, 0.32); rr(c, 926, 552, 690, 26, 6); paint(c, lg(c, 0, 552, 0, 578, ["#d29a6e", "#8a5a3c"])); shadowOff(c);
    line(c, 932, 555, 1610, 555, "rgba(255,235,205,0.55)", 2);
    // record player
    rr(c, 968, 500, 150, 54, 6); paint(c, "#a8714c");
    ell(c, 1040, 506, 58, 14); paint(c, "#2a2630"); ell(c, 1040, 506, 18, 5); paint(c, "#e8746a", null);
    line(c, 1104, 494, 1084, 512, "#c9ced8", 4); circ(c, 1106, 494, 6); paint(c, "#c9ced8", OL, 2);
    env.dyn.push((g, t) => { g.save(); g.translate(1040, 506); g.scale(1, 0.24); g.rotate(t * 3.5); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 44, 0, 0.8); g.stroke(); g.restore(); });
    // espresso machine
    rr(c, 1190, 460, 120, 94, 10); paint(c, lg(c, 1190, 0, 1310, 0, ["#eef1f5", "#c9ced8", "#9aa1ad"]));
    rr(c, 1190, 460, 120, 22, 8); paint(c, "#e8483e");
    for (const x of [1220, 1280]) { rr(c, x - 9, 500, 18, 14, 3); paint(c, "#5e6170", OL, 2); mug(c, x, 552, 0.6, "#ffffff"); }
    circ(c, 1250, 496, 7); paint(c, "#ffffff", OL, 2);
    env.dyn.push((g, t) => steam(g, 1310, 470, t * 1.3, 0.8, 0.45));
    // cake dome
    ell(c, 1410, 552, 50, 8); paint(c, "#f2e6cf");
    rr(c, 1380, 512, 60, 38, 6); paint(c, env.season === "spring" ? "#ffc2d1" : env.season === "autumn" ? "#d9905a" : "#f5e6c8");
    c.fillStyle = "#ffffff"; rr(c, 1380, 508, 60, 10, 5); c.fill(); c.fillStyle = "#d9304a"; circ(c, 1398, 506, 5); c.fill(); circ(c, 1420, 506, 5); c.fill();
    c.beginPath(); c.arc(1410, 548, 48, Math.PI, 0); c.fillStyle = "rgba(220,240,255,0.22)"; c.fill(); c.strokeStyle = "rgba(61,43,37,0.6)"; c.lineWidth = 2.5; c.stroke();
    circ(c, 1410, 497, 7); paint(c, "#c9ced8", OL, 2);
    // tip jar + flower
    rr(c, 1480, 510, 36, 44, 8); paint(c, "rgba(220,240,250,0.6)", OL, 2); c.fillStyle = "#e1b04a"; circ(c, 1492, 542, 5); c.fill(); circ(c, 1504, 546, 5); c.fill();
    c.font = "14px 'Patrick Hand', cursive"; c.fillStyle = OL; c.textAlign = "center"; c.fillText("tips", 1498, 530);
    plantPot(c, 1560, 552, 24, env, "flowers", "#7fc1e3");
    // stools
    for (const x of [1150, 1360]) { line(c, x - 14, 664, x - 24, 796, "#2c2a35", 5); line(c, x + 14, 664, x + 24, 796, "#2c2a35", 5); line(c, x - 20, 740, x + 20, 740, "#2c2a35", 4); ell(c, x, 656, 34, 12); paint(c, "#c0635a"); }
    if (env.xmas) stringLights(env, [[950, 448], [1270, 448], [1600, 448]], ["#ff6b6b", "#ffd23a", "#7fe08f"])(c);
    else stringLights(env, [[0, 40], [470, 40], [930, 40]])(c);
  },
};

// ---------------------------------------------------------------- GARDEN
const GARDEN = {
  label: "GARDEN", lane: 800, xmin: 140, xmax: 1500, outdoor: true,
  spots: {
    porch: { x: 300, y: 716, face: 1, pose: "sit", seat: true },
    flowers: { x: 620, y: 800, face: 1, pose: "stand" },
    pond: { x: 860, y: 806, face: 0, pose: "look" },
    lawn: { x: 1040, y: 806, face: 1, pose: "stand" },
    swing: { x: 1304, y: 690, face: 1, pose: "sit", seat: true },
    tree: { x: 1440, y: 730, face: -1, pose: "sit", seat: true },
  },
  perches: [[262, 336], [560, 628], [1210, 380], [760, 586], [1000, 588], [1460, 420]],
  paint(c, env) {
    const rnd = rng(77);
    const g = GROUND[env.season];
    softPaint(c, 0, 0, W, 660, 0.45, (b) => {
      paintSky(b, 0, 0, W, 640, env, { seed: 77, sun: 0.05, stars: 150, moonAlways: false });
      hills(b, -20, 300, W + 40, 360, env.season === "winter" ? ["#e7eff8", "#c3d1e2"] : ["#a7bdd5", "#8ea7c4"], rnd, 2);
      b.fillStyle = "rgba(255,255,255,0.12)"; b.fillRect(0, 300, W, 360);
      hills(b, -20, 420, W + 40, 300, [g[1], g[2]], rnd, 3);
      for (let i = 0; i < 14; i++) { const x = rnd() * W; if (rnd() < 0.5) pine(b, x, 560 + rnd() * 30, 70 + rnd() * 50, env); else roundTree(b, x, 570 + rnd() * 20, 90 + rnd() * 50, env, rnd); }
      b.fillStyle = lg(b, 0, 420, 0, 640, ["rgba(255,255,255,0.18)", "rgba(255,255,255,0)"]); b.fillRect(0, 420, W, 220);
    });
    // fence
    c.fillStyle = env.season === "winter" ? "#c5d2e3" : g[2];
    c.fillRect(0, 610, W, 40);
    for (let x = 460; x < W; x += 34) {
      poly(c, [[x, 650], [x, 580], [x + 12, 566], [x + 24, 580], [x + 24, 650]]); paint(c, "#f4efe6", OL, 2.5);
      if (env.season === "winter") { c.fillStyle = "#ffffff"; ell(c, x + 12, 570, 13, 6); c.fill(); }
    }
    rr(c, 450, 590, W - 450, 9, 3); paint(c, "#ece4d6", OL, 2); rr(c, 450, 622, W - 450, 9, 3); paint(c, "#ece4d6", OL, 2);
    // lawn
    c.fillStyle = lg(c, 0, 640, 0, H, g); c.fillRect(0, 640, W, H - 640);
    if (env.season === "winter") for (let i = 0; i < 30; i++) { c.fillStyle = "rgba(160,180,210,0.25)"; ell(c, rnd() * W, 660 + rnd() * 230, 40 + rnd() * 70, 5 + rnd() * 4); c.fill(); }
    else for (let i = 0; i < 260; i++) { const x = rnd() * W, y = 650 + rnd() * 250; line(c, x, y, x + (rnd() - 0.5) * 6, y - 7 - rnd() * 6, darken(g[1], 0.15), 2); }
    if (env.season === "autumn") for (let i = 0; i < 160; i++) { c.fillStyle = ["#e07a3a", "#c4532f", "#f2b34a", "#a8452a"][i % 4]; ell(c, rnd() * W, 650 + rnd() * 250, 6, 3, rnd() * 3); c.fill(); }
    // stepping stones
    for (let i = 0; i < 6; i++) { ell(c, 330 + i * 90, 760 + Math.sin(i) * 14, 34, 11); paint(c, env.season === "winter" ? "#e9eef5" : "#b9b1a6", OL, 2); }

    // ---- cottage
    const cx = 70;
    floorShadow(c, 270, 650, 240, 16, 0.25);
    shadowOn(c, 24, 8, 10, 0.25); rr(c, cx, 380, 400, 270, 4); paint(c, lg(c, cx, 0, cx + 400, 0, ["#f6e7cc", "#efdcbc", "#e0c69e"])); shadowOff(c);
    c.fillStyle = lg(c, 0, 392, 0, 430, ["rgba(60,30,20,0.3)", "rgba(60,30,20,0)"]); c.fillRect(cx, 392, 400, 38);
    for (let y = 400; y < 650; y += 26) { c.fillStyle = "rgba(160,120,80,0.1)"; c.fillRect(cx, y, 400, 3); }
    // roof
    poly(c, [[cx - 30, 392], [cx + 200, 230], [cx + 430, 392]]); paint(c, "#a64b3c");
    for (let y = 260; y < 392; y += 22) { const k = (y - 230) / 162; c.strokeStyle = "rgba(60,20,15,0.3)"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + 200 - k * 230, y); c.lineTo(cx + 200 + k * 230, y); c.stroke(); }
    if (env.season === "winter") {
      // snow blanket on the roof with a scalloped edge above the eave
      c.beginPath(); c.moveTo(cx - 26, 380); c.lineTo(cx + 200, 222); c.lineTo(cx + 426, 380);
      for (let x = cx + 426; x > cx - 26; x -= 28) c.quadraticCurveTo(x - 14, 396, x - 28, 380);
      c.closePath(); paint(c, "#f7fbff", "rgba(61,43,37,0.6)", 2);
      for (let x = cx; x < cx + 400; x += 26) { poly(c, [[x, 392], [x + 8, 392], [x + 4, 404 + (x % 3) * 4]]); c.fillStyle = "rgba(225,240,255,0.9)"; c.fill(); }
    }
    // chimney
    rr(c, cx + 290, 250, 46, 90, 2); paint(c, "#b65c45"); rr(c, cx + 284, 240, 58, 16, 3); paint(c, "#8a4a3a");
    const smoke = env.season === "winter" || env.season === "autumn" || env.tod === "night";
    if (smoke) env.dyn.push((gg, t) => {
      for (let i = 0; i < 7; i++) {
        const p = (t * 0.12 + i / 7) % 1, sx = cx + 313 + Math.sin(p * 6 + i) * 10 + p * 60, sy = 236 - p * 220, sr = 10 + p * 26;
        gg.fillStyle = `rgba(235,235,240,${0.45 * (1 - p)})`; circ(gg, sx, sy, sr); gg.fill();
      }
    });
    // windows
    const lit = env.tod !== "day";
    for (const wx of [cx + 36, cx + 280]) {
      const Rw = { x: wx, y: 440, w: 86, h: 90 };
      rr(c, Rw.x, Rw.y, Rw.w, Rw.h, 4); paint(c, lit ? "#ffd98a" : "#a9cde3");
      if (lit) { env.emit.push((gg) => { gg.fillStyle = "#ffd98a"; gg.fillRect(Rw.x, Rw.y, Rw.w, Rw.h); }); env.lights.push({ x: wx + 43, y: 485, r: 170, col: "#ffc46b", a: 0.8 }); }
      line(c, wx + 43, 440, wx + 43, 530, "#f4efe6", 6); line(c, wx, 485, wx + 86, 485, "#f4efe6", 6);
      rr(c, Rw.x, Rw.y, Rw.w, Rw.h, 4); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
      // shutters + flower box
      rr(c, wx - 22, 436, 18, 98, 3); paint(c, "#4f8a80"); rr(c, wx + 90, 436, 18, 98, 3); paint(c, "#4f8a80");
      rr(c, wx - 8, 534, 102, 20, 4); paint(c, "#8a5a3c");
      if (env.season !== "winter") flowers(c, wx - 4, wx + 90, 536, env, rnd, 9);
      else { rr(c, wx - 8, 528, 102, 10, 5); c.fillStyle = "#f7fbff"; c.fill(); }
    }
    // door + porch
    rr(c, cx + 160, 450, 84, 196, [40, 40, 0, 0]); paint(c, "#c0635a");
    rr(c, cx + 172, 470, 60, 64, [28, 28, 4, 4]); paint(c, lit ? "#ffd98a" : "#b9d6e6", OL, 2);
    circ(c, cx + 230, 560, 5); paint(c, "#d9a64a", OL, 2);
    if (env.xmas) { c.lineWidth = 12; c.strokeStyle = "#2f7a4f"; circ(c, cx + 202, 500, 22); c.stroke(); c.fillStyle = "#d9304a"; circ(c, cx + 202, 524, 6); c.fill(); }
    rr(c, cx + 130, 646, 144, 20, 3); paint(c, "#b9b1a6"); rr(c, cx + 140, 666, 124, 20, 3); paint(c, "#a39b90");
    // lantern by the door
    line(c, cx + 286, 470, cx + 286, 500, OL, 3); rr(c, cx + 274, 500, 24, 34, 5); paint(c, "#2c2a35"); rr(c, cx + 279, 506, 14, 22, 3); paint(c, lit ? "#ffe6a3" : "#d9e4ea", null);
    if (lit) { env.lights.push({ x: cx + 286, y: 517, r: 180, col: "#ffcf7a", a: 0.9 }); env.emit.push((gg) => { gg.fillStyle = "#fff0c2"; gg.fillRect(cx + 279, 506, 14, 22); }); }
    // mailbox
    line(c, 560, 700, 560, 640, "#6e4630", 8); rr(c, 530, 608, 60, 36, [18, 18, 3, 3]); paint(c, "#4f8a80"); line(c, 592, 612, 592, 596, "#d9304a", 4); rr(c, 592, 594, 14, 10, 2); paint(c, "#d9304a", OL, 2);

    // ---- big tree with a swing
    roundTree(c, 1330, 720, 620, env, rng(5));
    rr(c, 1350, 520, 40, 44, 6); paint(c, "#e8c86a"); poly(c, [[1342, 524], [1370, 500], [1398, 524]]); paint(c, "#c0635a"); circ(c, 1370, 544, 8); paint(c, "#3a2a24", null);
    // pond
    const ice = env.season === "winter";
    ell(c, 860, 760, 170, 40); paint(c, ice ? "#d4e6f2" : "#9b8d84");
    ell(c, 860, 758, 158, 34); paint(c, ice ? lg(c, 0, 724, 0, 792, ["#e8f4fb", "#bcd8ea"]) : lg(c, 0, 724, 0, 792, ["#6fb3d6", "#3f86b0"]), null);
    if (ice) { line(c, 780, 750, 830, 740, "rgba(255,255,255,0.9)", 3); line(c, 880, 768, 950, 754, "rgba(255,255,255,0.8)", 3); }
    else {
      if (env.season === "summer" || env.season === "spring") for (const [px, py] of [[800, 760], [910, 750]]) { ell(c, px, py, 18, 7); paint(c, "#5aa354", OL, 2); if (env.season === "summer") { c.fillStyle = "#ff8fb0"; circ(c, px + 4, py - 4, 5); c.fill(); } }
      env.dyn.push((gg, t) => { for (let i = 0; i < 3; i++) { const p = (t * 0.25 + i / 3) % 1; gg.strokeStyle = `rgba(255,255,255,${0.5 * (1 - p)})`; gg.lineWidth = 2; ell(gg, 860 + (i - 1) * 50, 760, 10 + p * 40, 3 + p * 8); gg.stroke(); } });
    }
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + (i / 8) * 0.9); ell(c, 860 + Math.cos(a) * 170, 760 + Math.sin(a) * 38, 18, 10); paint(c, env.season === "winter" ? "#eef3f9" : "#a39b90", OL, 2); }
    // reeds
    if (!ice) for (let i = 0; i < 6; i++) { const x = 990 + i * 8; line(c, x, 760, x + 4, 690 + i * 6, "#4f7a3a", 3); if (i % 2) { rr(c, x + 1, 690 + i * 6, 7, 20, 4); paint(c, "#7a4a36", null); } }
    // seasonal yard things
    if (env.season === "winter") {
      // snowman
      floorShadow(c, 700, 790, 60, 10);
      circ(c, 700, 752, 44); paint(c, "#ffffff"); circ(c, 700, 684, 32); paint(c, "#ffffff"); circ(c, 700, 632, 24); paint(c, "#ffffff");
      c.fillStyle = OL; circ(c, 692, 626, 3); c.fill(); circ(c, 708, 626, 3); c.fill();
      poly(c, [[700, 634], [726, 640], [700, 640]]); paint(c, "#f08a2c", OL, 1.5);
      rr(c, 676, 652, 48, 12, 6); paint(c, "#d9304a"); rr(c, 704, 652, 12, 34, 5); paint(c, "#d9304a");
      rr(c, 682, 594, 36, 16, 3); paint(c, "#2c2a35"); rr(c, 674, 606, 52, 8, 3); paint(c, "#2c2a35");
      line(c, 670, 680, 640, 656, "#6e4630", 4); line(c, 730, 680, 760, 660, "#6e4630", 4);
    } else if (env.season === "autumn") {
      for (const [x, s] of [[640, 1], [690, 0.75]]) { ell(c, x, 790 - 16 * s, 28 * s, 20 * s); paint(c, "#f08a2c"); c.fillStyle = "#4f7a3a"; c.fillRect(x - 3, 790 - 40 * s, 6, 10); }
      // leaf pile
      for (let i = 0; i < 60; i++) { c.fillStyle = ["#e07a3a", "#c4532f", "#f2b34a"][i % 3]; ell(c, 1040 + (rnd() - 0.5) * 120 * (1 - (i / 60) * 0.5), 806 - (i / 60) * 40, 10, 5, rnd() * 3); c.fill(); }
    } else if (env.season === "summer") {
      for (let i = 0; i < 4; i++) { const x = 620 + i * 34; line(c, x, 800, x + 2, 640 + (i % 2) * 20, "#4f8a3a", 4); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; ell(c, x + 2 + Math.cos(a) * 14, 640 + (i % 2) * 20 + Math.sin(a) * 14, 8, 4, a); paint(c, "#ffd23a", null); } circ(c, x + 2, 640 + (i % 2) * 20, 9); paint(c, "#7a4a36", null); }
    }
    flowers(c, 470, 780, 812, env, rnd, 26);
    if (env.season === "winter" && env.tod !== "night") {
      const glints = []; for (let i = 0; i < 60; i++) glints.push([rnd() * W, 660 + rnd() * 230, rnd() * 6]);
      env.glowDyn.push((gg, t) => { for (const [x, y, ph] of glints) { const a = Math.max(0, Math.sin(t * 2.2 + ph * 3)) ** 6; if (a < 0.05) continue; gg.fillStyle = `rgba(255,255,255,${a})`; gg.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 0.8 : 4.5, an = (k * Math.PI) / 4; gg.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } gg.fill(); } });
    }
    flowers(c, 1420, 1600, 820, env, rnd, 16);
    // string lights porch → tree
    stringLights(env, [[cx + 400, 400], [900, 430], [1240, 400]])(c);
  },
};

// ---------------------------------------------------------------- KITCHEN
const KITCHEN = {
  label: "KITCHEN", lane: 795, glossy: true, xmin: 150, xmax: 1460,
  spots: {
    oven: { x: 270, y: 795, face: 0, pose: "look" },
    bowl: { x: 560, y: 795, face: 0, pose: "reach" },
    sink: { x: 820, y: 795, face: 0, pose: "reach" },
    cookies: { x: 1170, y: 795, face: 0, pose: "reach" },
    fridge: { x: 1380, y: 795, face: 1, pose: "reach" },
    middle: { x: 960, y: 800, face: 1, pose: "stand" },
  },
  perches: [[270, 206], [530, 70], [730, 444], [1160, 70], [1440, 152], [1000, 500]],
  paint(c, env) {
    // walls: soft mint above, subway tiles behind the counter
    c.fillStyle = lg(c, 0, 0, 0, 360, ["#d5eadf", "#c5e0d2"]); c.fillRect(0, 0, W, 360);
    c.fillStyle = "#f4ecdf"; c.fillRect(0, 330, W, 300);
    for (let y = 330, row = 0; y < 630; y += 24, row++) for (let x = -(row % 2) * 30; x < W; x += 60) { rr(c, x + 2, y + 2, 56, 20, 4); c.fillStyle = hash(x, y) < 0.1 ? "#eaf3ef" : "#fbf6ee"; c.fill(); c.strokeStyle = "rgba(160,140,120,0.25)"; c.lineWidth = 1.5; c.stroke(); }
    checkerFloor(c, 630, H, "#f2ead9", "#9cbfa7");
    aoBand(c, 634, 0.28);

    // ---- window above the sink
    const R = { x: 660, y: 150, w: 320, h: 250 };
    outsideView(c, R, env, "yard", 55);
    windowFrame(c, R, env, { cols: 2, rows: 1, frame: "#fbf6ee", snowSill: true });
    env.windows.push(R);
    // café curtains (gingham)
    for (const [x0, x1] of [[648, 800], [840, 992]]) {
      c.save(); c.beginPath(); c.moveTo(x0, 270); c.lineTo(x1, 270); c.lineTo(x1, 410); for (let x = x1; x > x0; x -= 19) c.quadraticCurveTo(x - 9.5, 424, x - 19, 410); c.closePath(); c.clip();
      c.fillStyle = "#fff6f2"; c.fillRect(x0, 270, x1 - x0, 160);
      c.fillStyle = "rgba(232,116,106,0.35)"; for (let x = x0; x < x1; x += 16) c.fillRect(x, 270, 8, 160); for (let y = 270; y < 430; y += 16) c.fillRect(x0, y, x1 - x0, 8);
      c.restore();
      c.beginPath(); c.moveTo(x0, 270); c.lineTo(x1, 270); c.lineTo(x1, 410); for (let x = x1; x > x0; x -= 19) c.quadraticCurveTo(x - 9.5, 424, x - 19, 410); c.closePath(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
    }
    line(c, 640, 268, 1000, 268, "#c9a24a", 5);
    // herbs on the sill
    for (const [x, k] of [[700, "round"], [780, "trail"], [860, "round"], [940, "cactus"]]) plantPot(c, x, 444, 22, env, k, ["#e8a07a", "#7fb3c9", "#f2e2c4", "#e8c86a"][Math.floor(x / 80) % 4]);

    // ---- upper cabinets
    for (const [x0, n] of [[440, 2], [1020, 2]]) {
      shadowOn(c, 22, 5, 12, 0.28); rr(c, x0, 60, n * 100 + 10, 220, 6); paint(c, "#f6efe2"); shadowOff(c);
      for (let i = 0; i < n; i++) {
        const dx = x0 + 10 + i * 100;
        rr(c, dx, 72, 90, 196, 5); paint(c, "#fbf6ee", OL, 2.5);
        rr(c, dx + 12, 86, 66, 120, 4); paint(c, "rgba(190,220,235,0.55)", OL, 2);
        for (let k = 0; k < 3; k++) { ell(c, dx + 45, 196 - k * 9, 26, 5); paint(c, ["#7fc1e3", "#ffffff", "#e8746a"][k], OL, 1.5); }
        ell(c, dx + 45, 130, 22, 22); paint(c, "#f4ecdf", OL, 1.5);
        circ(c, i ? dx + 12 : dx + 78, 236, 5); paint(c, "#d9a64a", OL, 1.5);
      }
    }
    // clock
    circ(c, 820, 80, 40); paint(c, "#fff8ec", OL, 4); circ(c, 820, 80, 45); c.strokeStyle = "#e8746a"; c.lineWidth = 7; c.stroke();
    env.dyn.push((g) => wallClock(g, 820, 80, 36));

    // ---- stove + oven + hood
    rr(c, 150, 200, 240, 110, [40, 40, 6, 6]); paint(c, "#e8746a"); rr(c, 160, 290, 220, 26, 6); paint(c, "#d2635a");
    if (env.tod !== "day") { env.lights.push({ x: 270, y: 330, r: 180, col: "#ffd27a", a: 0.7 }); }
    c.fillStyle = "#c9ced8"; c.fillRect(250, 0, 40, 200);
    shadowOn(c, 22, 6, 10, 0.26); rr(c, 120, 560, 300, 240, 8); paint(c, lg(c, 120, 0, 420, 0, ["#fffcf6", "#efe6d6"])); shadowOff(c);
    rr(c, 112, 548, 316, 20, 5); paint(c, "#dfe3ea");
    for (let i = 0; i < 4; i++) { circ(c, 160 + i * 70, 580, 9); paint(c, "#2c2a35", OL, 2); }
    rr(c, 146, 606, 248, 170, 10); paint(c, "#e8e2d6");
    rr(c, 176, 626, 188, 100, 10); paint(c, "#3a2a28", OL, 3);
    rr(c, 180, 744, 180, 12, 6); paint(c, "#c9ced8", OL, 2);
    // cookies inside the glowing oven
    for (let i = 0; i < 5; i++) { ell(c, 200 + i * 35, 706, 13, 6); paint(c, "#d9a05b", OL, 1.5); }
    env.dyn.push((g, t) => { const p = 0.75 + Math.sin(t * 2) * 0.1; g.fillStyle = `rgba(255,140,60,${0.35 * p})`; rr(g, 180, 630, 180, 92, 8); g.fill(); });
    env.lights.push({ x: 270, y: 676, r: 160, col: "#ff9a4a", a: 0.8 });
    env.glowDyn.push((g, t) => {
      const p = 0.75 + Math.sin(t * 2) * 0.1;
      g.globalCompositeOperation = "lighter";
      g.fillStyle = rg(g, 270, 680, 0, 180, [`rgba(255,150,70,${0.22 * p})`, "rgba(255,150,70,0)"]); circ(g, 270, 680, 180); g.fill();
      g.globalCompositeOperation = "source-over";
    });
    // kettle
    c.beginPath(); c.moveTo(304, 548); c.quadraticCurveTo(294, 494, 330, 490); c.quadraticCurveTo(366, 494, 356, 548); c.closePath(); paint(c, "#7fc1e3");
    line(c, 302, 512, 284, 500, OL, 4); c.beginPath(); c.arc(330, 494, 20, Math.PI, 0); c.strokeStyle = OL; c.lineWidth = 4; c.stroke();
    env.dyn.push((g, t) => steam(g, 282, 496, t * 1.4, 1, 0.6));
    // utensil rail
    line(c, 470, 300, 650, 300, "#c9ced8", 5);
    [[490, "spoon"], [520, "whisk"], [552, "ladle"], [584, "spatula"], [616, "spoon"]].forEach(([x, k]) => {
      line(c, x, 300, x, 350, "#9aa1ad", 4);
      if (k === "whisk") { ell(c, x, 362, 9, 16); c.strokeStyle = "#9aa1ad"; c.lineWidth = 2.5; c.stroke(); }
      else if (k === "spatula") { rr(c, x - 9, 348, 18, 24, 4); paint(c, "#e8746a", OL, 2); }
      else { ell(c, x, 360, k === "ladle" ? 11 : 7, k === "ladle" ? 10 : 11); paint(c, "#c9ced8", OL, 2); }
    });

    // ---- counter
    rr(c, 420, 580, 880, 220, 4); paint(c, "#a8d4c4");
    for (let x = 430; x < 1290; x += 110) { rr(c, x, 600, 100, 188, 6); paint(c, "#b9ddd0", OL, 2.5); rr(c, x + 38, 616, 24, 7, 3); paint(c, "#d9a64a", OL, 1.5); }
    shadowOn(c, 16, 0, 8, 0.26); rr(c, 410, 556, 900, 28, 6); paint(c, lg(c, 0, 556, 0, 584, ["#fffaf0", "#d9cfbf"])); shadowOff(c);
    line(c, 416, 559, 1304, 559, "rgba(255,255,255,0.8)", 2);
    // sink
    rr(c, 740, 548, 170, 16, 4); paint(c, "#c9ced8");
    line(c, 826, 548, 826, 506, "#9aa1ad", 6); c.beginPath(); c.arc(842, 506, 16, Math.PI, Math.PI * 1.9); c.strokeStyle = "#9aa1ad"; c.lineWidth = 6; c.stroke();
    // mixing bowl + flour + rolling pin
    c.beginPath(); c.moveTo(500, 530); c.quadraticCurveTo(500, 560, 545, 560); c.quadraticCurveTo(590, 560, 590, 530); c.closePath(); paint(c, "#f2e6cf");
    ell(c, 545, 530, 45, 9); paint(c, "#fff8ec"); line(c, 560, 528, 590, 480, "#9aa1ad", 4); ell(c, 594, 474, 7, 12, 0.5); c.strokeStyle = "#9aa1ad"; c.lineWidth = 2.5; c.stroke();
    rr(c, 610, 486, 54, 72, 10); paint(c, "#f4ead8"); c.font = "16px 'Patrick Hand', cursive"; c.textAlign = "center"; c.fillStyle = OL; c.fillText("flour", 637, 528);
    rr(c, 670, 540, 60, 14, 7); paint(c, "#d9a05b", OL, 2);
    // cookie jar
    rr(c, 960, 480, 70, 78, 18); paint(c, "rgba(220,240,250,0.75)");
    for (let i = 0; i < 4; i++) { ell(c, 978 + (i % 2) * 30, 540 - Math.floor(i / 2) * 22, 12, 6); paint(c, "#d9a05b", OL, 1.5); }
    rr(c, 966, 470, 58, 14, 6); paint(c, "#e8746a"); circ(c, 995, 464, 7); paint(c, "#e8746a");
    // stand mixer
    rr(c, 1050, 540, 80, 18, 6); paint(c, "#f0a3b5"); rr(c, 1104, 440, 24, 104, 8); paint(c, "#f0a3b5");
    rr(c, 1040, 430, 92, 40, 18); paint(c, "#f0a3b5"); c.beginPath(); c.moveTo(1058, 500); c.quadraticCurveTo(1060, 540, 1085, 540); c.quadraticCurveTo(1110, 540, 1112, 500); c.closePath(); paint(c, "#dfe3ea");
    // tray of cookies (cooling)
    rr(c, 1140, 544, 120, 12, 4); paint(c, "#c9ced8");
    for (let i = 0; i < 4; i++) { ell(c, 1158 + i * 28, 540, 12, 6); paint(c, "#d9a05b", OL, 1.5); c.fillStyle = "#5a3424"; circ(c, 1154 + i * 28, 538, 1.8); c.fill(); circ(c, 1162 + i * 28, 541, 1.8); c.fill(); }
    env.dyn.push((g, t) => steam(g, 1200, 526, t * 0.9, 0.8, 0.4));
    if (env.xmas) {
      // gingerbread house
      rr(c, 1236, 500, 56, 56, 3); paint(c, "#b9783e"); poly(c, [[1228, 504], [1264, 470], [1300, 504]]); paint(c, "#ffffff");
      rr(c, 1256, 528, 16, 28, 3); paint(c, "#7a4a2a", OL, 2); c.fillStyle = "#d9304a"; circ(c, 1246, 520, 4); c.fill(); circ(c, 1284, 520, 4); c.fill();
    } else { c.beginPath(); c.moveTo(1240, 520); c.quadraticCurveTo(1240, 556, 1270, 556); c.quadraticCurveTo(1300, 556, 1300, 520); c.closePath(); paint(c, "#f4ead8"); for (const [fx, col] of [[1258, "#e8483e"], [1276, "#ffd23a"], [1268, "#7fbf4a"]]) { circ(c, fx, 514, 10); paint(c, col, OL, 2); } }

    // ---- fridge
    floorShadow(c, 1440, 800, 140, 14, 0.25);
    shadowOn(c, 26, -8, 10, 0.3); rr(c, 1320, 160, 240, 640, 36); paint(c, lg(c, 1320, 0, 1560, 0, ["#fffaf0", "#f1e4c9", "#d6c39f"])); shadowOff(c);
    c.fillStyle = "rgba(255,255,255,0.5)"; rr(c, 1336, 180, 14, 590, 7); c.fill();
    line(c, 1324, 380, 1556, 380, OL, 3);
    rr(c, 1340, 220, 14, 120, 7); paint(c, "#c9ced8"); rr(c, 1340, 420, 14, 150, 7); paint(c, "#c9ced8");
    // magnets, notes and a drawing
    rr(c, 1400, 220, 90, 110, 3); paint(c, "#ffffff", OL, 2);
    c.strokeStyle = "#5ab0f0"; c.lineWidth = 3; circ(c, 1430, 260, 14); c.stroke(); c.fillStyle = "#ffd23a"; circ(c, 1466, 254, 10); c.fill();
    line(c, 1414, 310, 1476, 310, "#5b8f5a", 4); line(c, 1430, 310, 1430, 286, "#5b8f5a", 3); line(c, 1440, 310, 1452, 290, "#5b8f5a", 3);
    circ(c, 1445, 220, 7); paint(c, "#e8483e", OL, 2);
    rr(c, 1380, 440, 80, 70, 2); paint(c, "#fff3a8", OL, 2);
    c.font = "18px 'Patrick Hand', cursive"; c.textAlign = "left"; c.fillStyle = OL; c.fillText("buy milk!", 1388, 466); c.fillText("bake ♥", 1388, 490);
    circ(c, 1420, 440, 6); paint(c, "#5ab0f0", OL, 2);
    rr(c, 1480, 470, 56, 56, 2); paint(c, "#ffd9e2", OL, 2); c.fillStyle = "#e8746a"; c.font = "26px 'Patrick Hand'"; c.fillText("♥", 1496, 506);
  },
};

const SCENES = { study: STUDY, cafe: CAFE, garden: GARDEN, kitchen: KITCHEN };
