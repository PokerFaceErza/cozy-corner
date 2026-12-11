// ============ CHARACTERS: the big friend and the little friend ============
// Big friend: a white fluffy cat in sunglasses (the owner's own character).
// Little friend: Baron, a round grey hamster in a mustard beret who rides on Go's head.
const CAST = {
  big: { name: "Go", shade: "#e3e0ec", line: "#4a3f4f", inner: "#ffb3c6", glasses: localStorage.getItem("cz-glasses") || "round" },
  small: { name: "Baron", back: "#bdb5ca", shade: "#988fab", belly: "#fff4e3", inner: "#ffb3c6", paw: "#ffc4cf", beret: "#e9a23b" },
};
const BLUSH = "rgba(255,140,160,0.55)";
let REFLECT = false; // true while drawing floor reflections (skip motion updates)

// ---------------- items held in a paw ----------------
function drawItem(c, k, t) {
  if (k === "mug") { mug(c, 0, 14, 0.75, "#e8746a"); }
  else if (k === "book") { rr(c, -26, -18, 52, 36, 4); paint(c, "#3f7f8c", OL, 2.5); line(c, 0, -18, 0, 18, OL, 2); c.fillStyle = "#f6efe2"; c.fillRect(-22, -14, 20, 28); c.fillRect(2, -14, 20, 28); for (let i = 0; i < 4; i++) { line(c, -19, -8 + i * 6, -5, -8 + i * 6, "rgba(61,43,37,0.4)", 1.5); line(c, 5, -8 + i * 6, 19, -8 + i * 6, "rgba(61,43,37,0.4)", 1.5); } }
  else if (k === "can") { rr(c, -16, -12, 30, 24, 6); paint(c, "#5ab0f0", OL, 2.5); line(c, 12, -4, 30, -16, "#5ab0f0", 5); c.beginPath(); c.arc(-2, -14, 9, Math.PI, 0); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); }
  else if (k === "cookie") { circ(c, 0, 0, 11); paint(c, "#d9a05b", OL, 2); c.fillStyle = "#5a3424"; circ(c, -3, -2, 2); c.fill(); circ(c, 4, 3, 2); c.fill(); }
  else if (k === "icecream") { poly(c, [[-8, -2], [8, -2], [0, 20]]); paint(c, "#e1a54a", OL, 2); circ(c, 0, -8, 10); paint(c, "#ffc2d1", OL, 2); circ(c, 4, -16, 6); paint(c, "#fff0d8", OL, 2); }
  else if (k === "whisk") { line(c, 0, 10, 0, -10, "#9aa1ad", 4); ell(c, 0, -22, 7, 13); c.strokeStyle = "#9aa1ad"; c.lineWidth = 2.5; c.stroke(); }
  else if (k === "pen") { line(c, -4, 8, 8, -14, "#e1b04a", 4); }
  else if (k === "leaf") { ell(c, 0, 0, 10, 6, 0.5); paint(c, "#e07a3a", OL, 2); }
  else if (k === "snowball") { circ(c, 0, 0, 10); paint(c, "#ffffff", OL, 2); }
}

// ---------------- character art helpers ----------------
// fluffy outline made of uneven little bumps; `tuft(angle)` makes some bumps bigger
function fluffPath(c, x, y, rx, ry, n, amp, seed = 1, tuft) {
  const r = rng(seed);
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU - Math.PI / 2;
    const px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry;
    const j = 0.6 + r() * 0.8;
    if (i === 0) { c.moveTo(px, py); continue; }
    const m = a - TAU / n / 2, k = amp * j * (tuft ? tuft(((m % TAU) + TAU) % TAU) : 1);
    c.quadraticCurveTo(x + Math.cos(m) * (rx + k), y + Math.sin(m) * (ry + k), px, py);
  }
  c.closePath();
}
const fluff = (c, x, y, rx, ry, n, amp) => fluffPath(c, x, y, rx, ry, n, amp, 7);
// soft 3D shading inside a shape: light from the upper left, cool shadow lower right,
// a warm bounce from the floor, and little fur strokes on the shadow side
function volume(c, path, cx, cy, rx, ry, o) {
  path(); c.fillStyle = o.base; c.fill();
  c.save(); path(); c.clip();
  const R = Math.max(rx, ry);
  c.fillStyle = rg(c, cx + rx * 0.78, cy + ry * 0.72, R * 0.15, R * 1.5, [rgba(o.shade, o.sa ?? 0.95), rgba(o.shade, 0)]);
  c.fillRect(cx - rx * 2, cy - ry * 2, rx * 4, ry * 4);
  if (o.bounce !== false) { c.fillStyle = lg(c, 0, cy + ry * 0.3, 0, cy + ry * 1.05, ["rgba(255,210,170,0)", "rgba(255,210,170,0.3)"]); c.fillRect(cx - rx * 2, cy, rx * 4, ry * 2); }
  c.fillStyle = rg(c, cx - rx * 0.4, cy - ry * 0.48, 0, R * 0.8, [o.hi || "rgba(255,255,255,0.95)", "rgba(255,255,255,0)"]);
  c.fillRect(cx - rx * 2, cy - ry * 2, rx * 4, ry * 4);
  if (o.fur) {
    const r = rng(o.seed || 3);
    c.strokeStyle = rgba(o.furCol || o.shade, 0.6); c.lineWidth = 1.5; c.lineCap = "round";
    for (let i = 0; i < o.fur; i++) {
      const a = -0.7 + r() * 2.6, d = 0.7 + r() * 0.24, len = 4 + r() * 6;
      const px = cx + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d;
      c.beginPath(); c.moveTo(px, py);
      c.quadraticCurveTo(px + Math.cos(a + 0.6) * len * 0.6, py + Math.sin(a + 0.6) * len * 0.6, px + Math.cos(a) * len, py + Math.sin(a) * len);
      c.stroke();
    }
  }
  c.restore();
  if (o.line) { path(); c.strokeStyle = o.line; c.lineWidth = o.lw || 3; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(); }
}
function softShadow(c, x, y, rx, ry, a) {
  c.save(); c.translate(x, y); c.scale(1, ry / rx);
  c.fillStyle = rg(c, 0, 0, 0, rx, [`rgba(40,22,30,${a})`, `rgba(40,22,30,${a * 0.55})`, "rgba(40,22,30,0)"]);
  circ(c, 0, 0, rx); c.fill(); c.restore();
}

// ---------------- the big friend: Go, a white fluffy cat in sunglasses ----------------
const GLASSES = ["round", "heart", "star", "tortoise"];
function drawGlasses(c, fx, gy, style, expr, t) {
  const L = [fx - 21, fx + 21];
  const frame = style === "heart" ? "#d93a6b" : style === "star" ? "#f2b83a" : style === "tortoise" ? "#7a4a26" : "#26222c";
  const tint = style === "heart" ? ["#c2305f", "#ff9cc0"] : style === "tortoise" ? ["#5a3018", "#d9a065"] : style === "star" ? ["#1d1830", "#6a5f92"] : ["#0e0d12", "#5c5668"];
  c.lineCap = "round"; c.lineJoin = "round";
  line(c, L[0] - 15, gy - 4, L[0] - 31, gy - 11, frame, 3.2);
  line(c, L[1] + 15, gy - 4, L[1] + 31, gy - 11, frame, 3.2);
  const lens = (x) => {
    if (style === "heart") { c.beginPath(); c.moveTo(x, gy + 15); c.bezierCurveTo(x - 27, gy - 2, x - 13, gy - 24, x, gy - 9); c.bezierCurveTo(x + 13, gy - 24, x + 27, gy - 2, x, gy + 15); c.closePath(); }
    else if (style === "star") { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 9.5 : 19.5; c.lineTo(x + Math.cos(a) * r, gy + 1 + Math.sin(a) * r); } c.closePath(); }
    else circ(c, x, gy, 16.5);
  };
  const sweep = ((t + 1.7) % 7) / 0.55; // a glint runs across the lenses every few seconds
  for (const x of L) {
    lens(x);
    c.fillStyle = lg(c, x, gy - 16, x, gy + 16, tint); c.fill();
    c.save(); lens(x); c.clip();
    // reflection of a window + rim light
    c.fillStyle = "rgba(255,255,255,0.22)"; rr(c, x - 12, gy - 12, 11, 9, 3); c.fill(); rr(c, x - 0.5, gy - 12, 6, 9, 2); c.fill();
    c.fillStyle = "rgba(255,255,255,0.16)"; ell(c, x + 3, gy + 13, 13, 5); c.fill();
    if (expr === "love") { c.fillStyle = "#ff6f96"; c.beginPath(); c.moveTo(x, gy + 9); c.bezierCurveTo(x - 13, gy - 1, x - 6, gy - 12, x, gy - 4); c.bezierCurveTo(x + 6, gy - 12, x + 13, gy - 1, x, gy + 9); c.fill(); }
    if (sweep < 1) { const sx = x - 24 + sweep * 48; c.fillStyle = "rgba(255,255,255,0.75)"; poly(c, [[sx - 4, gy - 20], [sx + 5, gy - 20], [sx - 3, gy + 20], [sx - 12, gy + 20]]); c.fill(); }
    c.fillStyle = "rgba(255,255,255,0.95)"; circ(c, x + 7, gy + 7, 2); c.fill();
    c.restore();
    lens(x); c.strokeStyle = frame; c.lineWidth = style === "star" ? 4.2 : 3.8; c.stroke();
    c.save(); c.beginPath(); c.arc(x, gy, 16.5, Math.PI * 1.1, Math.PI * 1.55); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1.4; if (style === "round" || style === "tortoise") c.stroke(); c.restore();
  }
  c.beginPath(); c.moveTo(L[0] + 14, gy - 3); c.quadraticCurveTo(fx, gy - 10, L[1] - 14, gy - 3); c.strokeStyle = frame; c.lineWidth = 3.8; c.stroke();
}

function drawBig(c, a, t) {
  const C = CAST.big, LN = C.line, LW = 3;
  // secondary motion: the tail and scarf follow the body, ears twitch now and then
  const vx = REFLECT || a._px === undefined ? 0 : a.x - a._px;
  if (!REFLECT) {
    a._px = a.x;
  const tailTarget = Math.sin(t * 1.7) * 0.16 + Math.min(0.35, Math.abs(vx) * 0.08) - (a.lift > 10 ? 0.25 : 0);
  a.tailV = ((a.tailV || 0) + (tailTarget - (a.tailA || 0)) * 0.05) * 0.9; a.tailA = (a.tailA || 0) + a.tailV;
  a.scarfV = ((a.scarfV || 0) + (Math.min(0.5, Math.abs(vx) * 0.12) + (a.lift > 5 ? 0.3 : 0) - (a.scarfA || 0)) * 0.08) * 0.88; a.scarfA = (a.scarfA || 0) + a.scarfV;
  a.earT = (a.earT ?? 4) - 1 / 60; if (a.earT < 0) { a.earT = 3 + Math.random() * 5; a.earK = 1; }
  a.earK = Math.max(0, (a.earK || 0) - 1 / 25);
  }
  const twitch = Math.sin(a.earK * Math.PI * 4) * 0.22 * a.earK;

  c.save();
  c.translate(a.x, a.y);
  if (!a.air && !a.seat && !REFLECT) softShadow(c, 0, 2, 66 - Math.min(20, a.lift * 0.4), 12, 0.32);
  const back = a.face === 0;
  c.scale(back ? 1 : a.face, 1);
  c.translate(0, -a.lift);
  c.rotate(a.tilt || 0);
  const sit = a.seat || a.pose === "sit";
  const by = sit ? -56 : -70, hy = by - 70 + (a.nod || 0), sq = a.sq || 1;
  c.scale(1 / Math.sqrt(sq), sq);
  const WHITE = { base: "#ffffff", shade: C.shade, line: LN, lw: LW };

  // ---- tail (fluffy, swishy)
  const tail = () => {
    c.save(); c.translate(-38, by + 40); c.rotate(a.tailA || 0);
    // a fluffy tail built from soft puffs along a curve (thin at the base, bushy at the tip)
    const P = [[0, 0], [-40, 10], [-66, -14], [-58, -58]], pts = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, v = 1 - u;
      const x = v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0];
      const y = v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1];
      pts.push([x, y, 10 + u * 6 + Math.sin(i * 1.7) * 0.9 + (u > 0.85 ? (u - 0.85) * 20 : 0)]);
    }
    c.fillStyle = LN; for (const [x, y, r] of pts) { circ(c, x, y, r + 2.8); c.fill(); }
    const g = lg(c, 10, 14, -70, -62, ["#e4e0ee", "#ffffff", "#ffffff"]);
    c.fillStyle = g; for (const [x, y, r] of pts) { circ(c, x, y, r); c.fill(); }
    c.fillStyle = "rgba(255,255,255,0.9)"; for (const [x, y, r] of pts) { circ(c, x - r * 0.3, y - r * 0.35, r * 0.4); c.fill(); }
    c.strokeStyle = rgba(C.shade, 0.9); c.lineWidth = 1.5; c.lineCap = "round";
    pts.forEach(([x, y, r], i) => { if (i % 4) return; c.beginPath(); c.moveTo(x + r * 0.5, y + r * 0.2); c.quadraticCurveTo(x + r * 0.9, y + r * 0.4, x + r * 0.7, y + r * 0.85); c.stroke(); });
    c.restore();
  };
  if (!back) tail();

  // ---- feet
  if (sit) {
    for (const s of [-1, 1]) {
      volume(c, () => ell(c, s * 27, 2, 19, 15), s * 27, 2, 19, 15, { ...WHITE, bounce: false, lw: 2.6 });
      c.fillStyle = lg(c, 0, -2, 0, 12, ["#ffc7d4", "#ff9fb6"]); ell(c, s * 27, 6, 7.5, 5.5); c.fill();
      for (const k of [-1, 0, 1]) { circ(c, s * 27 + k * 7.2, -5 + Math.abs(k) * 1.6, 3); c.fill(); }
    }
  } else {
    const st = a.step || 0;
    for (const s of [-1, 1]) {
      const ph = s === 1 ? st : -st, fx2 = s * 24 + ph * 10, fy = -8 - Math.max(0, ph) * 10;
      volume(c, () => ell(c, fx2, fy, 21, 12), fx2, fy, 21, 12, { ...WHITE, base: back ? "#f3f1f7" : "#ffffff", bounce: false, lw: 2.6 });
      if (!back) for (const k of [-1, 1]) line(c, fx2 + 10 + k * 5, fy - 3, fx2 + 12 + k * 5, fy + 4, rgba(LN, 0.5), 1.6);
    }
  }
  // ---- arms
  const shoulder = by - 20;
  const arm = (side, ang, front) => {
    c.save(); c.translate(side * 40, shoulder); c.rotate(-side * ang);
    volume(c, () => rr(c, -12, -6, 24, 46, 12), 0, 17, 12, 24, { ...WHITE, base: front ? "#ffffff" : "#f1eef6", lw: 2.6, bounce: false });
    if (front) for (const k of [-1, 1]) line(c, k * 4, 34, k * 4.5, 39, rgba(LN, 0.55), 1.6);
    c.restore();
  };
  if (!back) arm(-1, a.armB || 0.15, false);
  // ---- body
  volume(c, () => fluffPath(c, 0, by, 52, 58, 16, 6, 11), 0, by, 52, 58, { ...WHITE, fur: 26, seed: 5 });
  if (!back) {
    // fluffy chest bib
    volume(c, () => fluffPath(c, 0, by - 30, 30, 18, 11, 5, 13, (m) => (m > 0.3 && m < 2.8 ? 1.8 : 0.6)), 0, by - 30, 30, 18, { ...WHITE, sa: 0.5, lw: 2, bounce: false });
  }
  if (back) { arm(-1, a.armB || 0.15, true); tail(); }

  // ---- head
  c.save(); c.translate(0, hy); c.rotate(a.headTilt || 0);
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 34, -40); c.rotate(s === -1 ? twitch : 0); c.translate(-s * 34, 40);
    const outer = () => { c.beginPath(); c.moveTo(s * 15, -44); c.quadraticCurveTo(s * 30, -84, s * 46, -99); c.quadraticCurveTo(s * 61, -60, s * 58, -22); c.closePath(); };
    volume(c, outer, s * 40, -60, 22, 34, { ...WHITE, bounce: false, sa: 0.6 });
    c.beginPath(); c.moveTo(s * 26, -47); c.quadraticCurveTo(s * 34, -74, s * 45, -85); c.quadraticCurveTo(s * 53, -58, s * 51, -36); c.closePath();
    c.fillStyle = lg(c, 0, -85, 0, -40, ["#ffd9e3", C.inner, "#ff9db6"]); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 1.6;
    for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(s * (36 + k * 4), -40); c.quadraticCurveTo(s * (38 + k * 5), -52, s * (36 + k * 6), -60 - k * 4); c.stroke(); }
    if (a.spring && s === -1) {
      for (let k = 0; k < 5; k++) { const ang = (k / 5) * TAU; c.fillStyle = rg(c, -40 + Math.cos(ang) * 7, -60 + Math.sin(ang) * 7, 0, 7, ["#ffe0ec", "#ff8fb5"]); circ(c, -40 + Math.cos(ang) * 7, -60 + Math.sin(ang) * 7, 6.5); c.fill(); c.strokeStyle = LN; c.lineWidth = 1.4; c.stroke(); }
      c.fillStyle = "#ffd84d"; circ(c, -40, -60, 4); c.fill();
    }
    c.restore();
  }
  const cheeks = (m) => 1 + 2.6 * Math.exp(-((m - 0.45) ** 2) / 0.05) + 2.6 * Math.exp(-((m - (Math.PI - 0.45)) ** 2) / 0.05);
  volume(c, () => fluffPath(c, 0, 0, 60, 54, 22, 3.6, 17, cheeks), 0, 0, 60, 54, { ...WHITE, fur: 18, seed: 9 });
  if (back) {
    c.strokeStyle = rgba(C.shade, 0.9); c.lineWidth = 2.2;
    for (const dx of [-14, 0, 14]) { c.beginPath(); c.moveTo(dx - 5, 12); c.quadraticCurveTo(dx, 22, dx + 5, 12); c.stroke(); }
  } else {
    const fx = 8, e = a.expr;
    const gy = e === "sleep" || e === "angry" ? 9 : e === "surprised" ? -16 : 0;
    for (const s of [-1, 1]) { c.fillStyle = rg(c, fx + s * 38, 22, 0, 14, [e === "angry" ? "rgba(255,70,70,0.65)" : "rgba(255,140,165,0.62)", "rgba(255,140,165,0)"]); ell(c, fx + s * 38, 22, 15, 9); c.fill(); }
    c.strokeStyle = "#2a1c1a"; c.fillStyle = "#2a1c1a"; c.lineWidth = 3.5; c.lineCap = "round";
    if (e === "sleep") for (const s of [-1, 1]) { c.beginPath(); c.arc(fx + s * 21, -17, 6, 0.2, Math.PI - 0.2); c.stroke(); }
    if (e === "angry") for (const s of [-1, 1]) { ell(c, fx + s * 21, -15, 4, 4.5); c.fill(); c.beginPath(); c.moveTo(fx + s * 31, -30); c.lineTo(fx + s * 13, -23); c.stroke(); }
    if (e === "surprised") for (const s of [-1, 1]) { ell(c, fx + s * 21, 4, 6, 7.5); c.fill(); c.save(); c.fillStyle = "#fff"; circ(c, fx + s * 21 - 2, 1, 2.2); c.fill(); circ(c, fx + s * 21 + 2, 7, 1.1); c.fill(); c.restore(); }
    drawGlasses(c, fx, gy, C.glasses, e, t);
    // nose
    c.beginPath(); c.moveTo(fx - 5, 18); c.quadraticCurveTo(fx, 16.5, fx + 5, 18); c.quadraticCurveTo(fx + 1, 24, fx, 24); c.quadraticCurveTo(fx - 1, 24, fx - 5, 18); c.closePath();
    c.fillStyle = lg(c, 0, 17, 0, 24, ["#ffc2cf", "#ff8fa8"]); c.fill(); c.strokeStyle = LN; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "rgba(255,255,255,0.9)"; circ(c, fx - 1.6, 18.6, 1.2); c.fill();
    // mouth
    c.strokeStyle = "#3a2622"; c.lineWidth = 2.4;
    const open = e === "happy" || e === "love" || a.mouth === "smile";
    if (e === "angry") { c.beginPath(); c.arc(fx, 37, 7, Math.PI + 0.5, -0.5); c.stroke(); }
    else if (e === "surprised" || a.mouth === "o") { ell(c, fx, 31, 5, 6.5); c.fillStyle = "#6e2a33"; c.fill(); }
    else if (a.mouth === "chew") { ell(c, fx, 30, 7, 3 + Math.abs(Math.sin(t * 11)) * 4); c.fillStyle = "#6e2a33"; c.fill(); }
    else if (open) {
      c.beginPath(); c.moveTo(fx - 10, 26); c.quadraticCurveTo(fx, 30, fx + 10, 26); c.quadraticCurveTo(fx + 9, 45, fx, 45); c.quadraticCurveTo(fx - 9, 45, fx - 10, 26); c.closePath();
      c.fillStyle = lg(c, 0, 26, 0, 45, ["#4e1d25", "#7a2f35"]); c.fill(); c.stroke();
      c.save(); c.clip(); c.fillStyle = rg(c, fx, 43, 0, 9, ["#ffb3c4", "#ff7f9b"]); ell(c, fx, 43, 7.5, 6.5); c.fill(); c.restore();
    } else {
      c.beginPath(); c.moveTo(fx - 9, 26); c.quadraticCurveTo(fx - 4.5, 32, fx, 25.5); c.quadraticCurveTo(fx + 4.5, 32, fx + 9, 26); c.stroke();
    }
    c.strokeStyle = rgba(LN, 0.5); c.lineWidth = 1.4;
    for (const s of [-1, 1]) for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(fx + s * 30, 26 + k * 5); c.quadraticCurveTo(fx + s * 42, 23 + k * 7, fx + s * 56, 22 + k * 10); c.stroke(); }
  }
  c.restore();
  // ---- scarf (knitted, the tail end swings)
  if (a.scarf) {
    const knit = (x, y, w, h, r) => {
      rr(c, x, y, w, h, r); c.fillStyle = lg(c, 0, y, 0, y + h, [lighten(a.scarf, 0.15), a.scarf, darken(a.scarf, 0.18)]); c.fill();
      c.save(); rr(c, x, y, w, h, r); c.clip();
      for (let i = x; i < x + w; i += 6) { c.fillStyle = "rgba(0,0,0,0.1)"; c.fillRect(i, y, 2, h); }
      c.restore();
      rr(c, x, y, w, h, r); c.strokeStyle = LN; c.lineWidth = 2.6; c.stroke();
    };
    knit(-48, by - 37, 96, 23, 11);
    for (const k of [-24, 6]) { c.fillStyle = "rgba(255,255,255,0.7)"; c.fillRect(k, by - 35, 7, 19); }
    c.save(); c.translate(back ? 0 : 26, by - 20); c.rotate((a.scarfA || 0) * (back ? -1 : 1) + Math.sin(t * 2) * 0.03);
    knit(-11, -2, 22, 46, 8);
    c.fillStyle = "rgba(255,255,255,0.7)"; c.fillRect(-11, 12, 22, 6);
    for (let k = -8; k <= 8; k += 4) line(c, k, 44, k + (a.scarfA || 0) * 6, 53, a.scarf, 2.6);
    c.restore();
  }
  // ---- front arm + held item
  c.save(); c.translate(40, shoulder); c.rotate(-(a.armF ?? 0.15));
  volume(c, () => rr(c, -12, -6, 24, 46, 12), 0, 17, 12, 24, { ...WHITE, base: back ? "#f1eef6" : "#ffffff", lw: 2.6, bounce: false });
  if (!back) { for (const k of [-1, 1]) line(c, k * 4, 34, k * 4.5, 39, rgba(LN, 0.55), 1.6); }
  if (a.item && !back) { c.translate(0, 44); c.rotate(a.armF ?? 0.15); c.rotate(a.itemRot || 0); drawItem(c, a.item, t); }
  c.restore();
  c.restore();
}

// eyes (used by the little friend)
function face(c, fx, expr, blink, mouth, who) {
  const big = who === "big";
  const ex = big ? 20 : 9, ey = big ? -8 : -4, er = big ? 1 : 0.6;
  const eyes = (fn) => { for (const s of [-1, 1]) fn(fx + s * ex, ey); };
  c.strokeStyle = "#2a1c1a"; c.fillStyle = "#2a1c1a"; c.lineWidth = 3.5 * er; c.lineCap = "round";
  if (expr === "sleep" || (blink && expr !== "angry" && expr !== "love")) {
    eyes((x, y) => { c.beginPath(); c.arc(x, y - 2 * er, 7 * er, 0.2, Math.PI - 0.2); c.stroke(); });
  } else if (expr === "happy") {
    eyes((x, y) => { c.beginPath(); c.arc(x, y + 4 * er, 7 * er, Math.PI + 0.25, -0.25); c.stroke(); });
  } else if (expr === "love") {
    eyes((x, y) => { c.save(); c.fillStyle = "#ff5f8f"; c.beginPath(); const s = 7 * er; c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.4, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.6, y - s * 1.4, x + s * 1.6, y - s * 0.2, x, y + s); c.fill(); c.restore(); });
  } else {
    const k = expr === "surprised" ? 1.35 : expr === "angry" ? 0.85 : 1;
    eyes((x, y) => {
      ell(c, x, y, 5.5 * er * k, 7.5 * er * k); c.fillStyle = lg(c, 0, y - 7 * er, 0, y + 7 * er, ["#3a2a30", "#140c10"]); c.fill();
      c.save(); c.fillStyle = "#ffffff"; circ(c, x - 1.8 * er, y - 2.8 * er, 2.2 * er); c.fill(); circ(c, x + 1.8 * er, y + 2.6 * er, 1.1 * er); c.fill(); c.restore();
    });
    if (expr === "angry") { c.lineWidth = 3.5 * er; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(fx + s * (ex + 9 * er), ey - 15 * er); c.lineTo(fx + s * (ex - 6 * er), ey - 9 * er); c.stroke(); } }
  }
}

// ---------------- the little friend: Baron the hamster ----------------
function drawSmall(c, b, t) {
  const C = CAST.small, LN = CAST.big.line, LW = 2.3;
  c.save();
  c.translate(b.x, b.y);
  if (!b.air && !b.onHead && !REFLECT) softShadow(c, 0, 1, 30, 6, 0.3);
  const back = b.face === 0;
  c.scale(back ? 1 : b.face, 1);
  c.translate(0, -b.lift);
  c.rotate(b.tilt || 0);
  const sq = b.sq || 1; c.scale(1 / Math.sqrt(sq), sq);
  const curl = b.air || b.pose === "curl";
  const fx = back ? 0 : 5;
  const FUR = { base: C.back, shade: C.shade, line: LN, lw: LW };
  // feet + tiny tail
  if (!curl) for (const s of [-1, 1]) { ell(c, s * 11 + (b.step || 0) * s * 3, -2, 7.5, 4.2); c.fillStyle = lg(c, 0, -6, 0, 2, ["#ffd6de", C.paw]); c.fill(); c.strokeStyle = LN; c.lineWidth = 1.8; c.stroke(); }
  if (!back) { circ(c, -30, -16, 4.5); c.fillStyle = C.back; c.fill(); c.strokeStyle = LN; c.lineWidth = 1.8; c.stroke(); }
  // ears
  for (const s of [-1, 1]) {
    volume(c, () => circ(c, s * 15, -50, 9.5), s * 15, -50, 9.5, 9.5, { ...FUR, bounce: false, lw: 2 });
    c.fillStyle = rg(c, s * 15, -49, 0, 6, ["#ffd2de", C.inner]); circ(c, s * 15, -49.5, 5.5); c.fill();
  }
  // round body
  const body = () => fluffPath(c, 0, -27, 31, 27, 16, 2.8, 31);
  volume(c, body, 0, -27, 31, 27, { ...FUR, fur: 16, seed: 4, furCol: darken(C.shade, 0.1) });
  if (back) {
    c.save(); body(); c.clip();
    c.fillStyle = lg(c, -4, 0, 4, 0, [rgba(C.shade, 0), rgba(darken(C.shade, 0.15), 0.6), rgba(C.shade, 0)]); c.fillRect(-5, -54, 10, 46);
    c.restore();
  } else {
    c.save(); body(); c.clip();
    ell(c, fx, -9, 25, 22); c.fillStyle = lg(c, 0, -30, 0, 12, ["#fffaf2", C.belly, "#f1dfc6"]); c.fill();
    c.fillStyle = rg(c, fx - 6, -20, 0, 18, ["rgba(255,255,255,0.8)", "rgba(255,255,255,0)"]); circ(c, fx - 6, -20, 18); c.fill();
    c.restore();
    // cheeks — they puff up when Baron stuffs them with seeds
    const ck = b.cheeks || 0;
    for (const s of [-1, 1]) {
      const cx = fx + s * (19 + ck * 4), rx = 10 + ck * 5, ry = 8 + ck * 4;
      ell(c, cx, -21, rx, ry); c.fillStyle = rg(c, cx - s * 2, -24, 0, rx * 1.2, ["#fffaf3", C.belly, "#ecd8bd"]); c.fill();
      if (ck > 0.3) { c.strokeStyle = rgba(LN, 0.35); c.lineWidth = 1.5; c.stroke(); }
      c.fillStyle = rg(c, cx, -23, 0, 6, [b.expr === "angry" ? "rgba(255,70,70,0.7)" : "rgba(255,140,165,0.7)", "rgba(255,140,165,0)"]); ell(c, cx, -23, 7, 4.5); c.fill();
    }
    c.save(); c.translate(0, -30); face(c, fx, b.expr, b.blink, null, "small"); c.restore();
    ell(c, fx, -26, 3, 2.2); c.fillStyle = lg(c, 0, -28, 0, -24, ["#ffb7c6", "#ff8aa3"]); c.fill(); c.fillStyle = "rgba(255,255,255,0.9)"; circ(c, fx - 1, -26.8, 0.9); c.fill();
    c.strokeStyle = "#3a2622"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(fx - 4, -22); c.quadraticCurveTo(fx - 2, -19, fx, -22); c.quadraticCurveTo(fx + 2, -19, fx + 4, -22); c.stroke();
    c.strokeStyle = rgba(LN, 0.45); c.lineWidth = 1.1;
    for (const s of [-1, 1]) for (const k of [0, 1]) { c.beginPath(); c.moveTo(fx + s * 8, -25 + k * 2.5); c.quadraticCurveTo(fx + s * 14, -27 + k * 4, fx + s * 22, -28 + k * 7); c.stroke(); }
    if (!curl) {
      const up = b.paws === "up", wig = up ? Math.sin(t * 14) * 3 : 0;
      for (const s of [-1, 1]) { ell(c, fx + s * (up ? 9 : 6), up ? -29 + wig * s : -13, 4.6, 3.8); c.fillStyle = lg(c, 0, -17, 0, -9, ["#ffd6de", C.paw]); c.fill(); c.strokeStyle = LN; c.lineWidth = 1.6; c.stroke(); }
    }
  }
  // felt beret with stitching
  c.save(); c.translate(fx - 3, -53); c.rotate(-0.28);
  c.fillStyle = "rgba(60,40,50,0.18)"; ell(c, 2, 4, 15, 4); c.fill();
  ell(c, 0, 0, 17.5, 6.8); c.fillStyle = rg(c, -5, -3, 0, 18, ["#f7c66a", C.beret, "#b8781c"]); c.fill(); c.strokeStyle = LN; c.lineWidth = LW; c.stroke();
  c.setLineDash([2.2, 2.6]); c.strokeStyle = "rgba(255,240,210,0.8)"; c.lineWidth = 1; ell(c, 0, 0.6, 13.5, 4.4); c.stroke(); c.setLineDash([]);
  line(c, 1, -6, 2.5, -11, LN, 2.6); circ(c, 2.8, -11.5, 1.8); c.fillStyle = LN; c.fill();
  c.restore();
  c.restore();
}

// ---------------- routines ----------------
// what the big friend does in each scene; w = how much it likes it right now
const ACTS = {
  study: [
    { spot: "desk", act: "write", dur: [14, 24], w: 3, say: ["typing up a little story...", "hmm, what rhymes with cozy?", "dear diary..."] },
    { spot: "armchair", act: "read", dur: [16, 28], w: 3, item: "book", say: ["this book is so good!", "just one more chapter~"] },
    { spot: "armchair", act: "nap", dur: [14, 24], w: (e) => (e.tod === "night" ? 5 : 0.6) },
    { spot: "fire", act: "warm", dur: [6, 10], w: (e) => (e.season === "winter" ? 3 : e.season === "autumn" ? 2 : 0.3), say: ["ahh, so warm~"] },
    { spot: "window", act: "look", dur: [7, 12], w: 2, say: (e) => (e.weather === "snow" ? ["look, it's snowing!"] : e.weather === "rain" ? ["listen to the rain..."] : ["what a view~"]) },
    { spot: "rug", act: "dance", dur: [6, 10], w: 1.4 },
    { spot: "rug", act: "stretch", dur: [4, 6], w: 1 },
    { spot: "rug", act: "sip", dur: [8, 12], w: 2, item: "mug", say: ["mmm, cocoa~", "warm drinks are the best"] },
    { spot: "shelf", act: "reach", dur: [3, 5], w: 1 },
    { spot: "plant", act: "water", dur: [4, 6], w: 1, item: "can", say: ["grow big, little plant!"] },
  ],
  cafe: [
    { spot: "table", act: "sip", dur: [14, 24], w: 4, item: "mug", say: ["perfect latte~", "this place is so cozy"] },
    { spot: "table", act: "read", dur: [14, 22], w: 2, item: "book" },
    { spot: "record", act: "reach", dur: [3, 5], w: 1.5, say: ["ooh, a new record!"], notes: true },
    { spot: "poster", act: "dance", dur: [7, 12], w: 2 },
    { spot: "counter", act: "reach", dur: [4, 6], w: 1.5, say: ["one hot cocoa, please!"] },
    { spot: "cake", act: "look", dur: [4, 7], w: 1.5, say: ["that cake looks yummy..."], hearts: true },
    { spot: "window", act: "look", dur: [6, 10], w: 1.5 },
  ],
  garden: [
    { spot: "porch", act: "sip", dur: [12, 20], w: 2.5, item: "mug" },
    { spot: "flowers", act: "smell", dur: [5, 8], w: (e) => (e.season === "winter" ? 0 : 2.5), say: ["smells lovely~"] },
    { spot: "pond", act: "look", dur: [6, 10], w: 1.5 },
    { spot: "pond", act: "skate", dur: [10, 16], w: (e) => (e.season === "winter" ? 3 : 0) },
    { spot: "lawn", act: "catch", dur: [6, 10], w: (e) => (e.weather === "snow" ? 3 : 0), say: ["snowflakes!"] },
    { spot: "lawn", act: "leafjump", dur: [5, 8], w: (e) => (e.season === "autumn" ? 3 : 0), say: ["wheee!"] },
    { spot: "lawn", act: "icecream", dur: [10, 16], w: (e) => (e.season === "summer" ? 3 : 0), item: "icecream", say: ["ice cream weather!"] },
    { spot: "lawn", act: "dance", dur: [6, 10], w: 1 },
    { spot: "lawn", act: "stargaze", dur: [12, 20], w: (e) => (e.tod === "night" ? 3 : 0), say: ["so many stars..."] },
    { spot: "swing", act: "swing", dur: [10, 18], w: 2.5 },
    { spot: "tree", act: "read", dur: [14, 22], w: (e) => (e.weather === "clear" ? 2 : 0.4), item: "book" },
    { spot: "tree", act: "nap", dur: [12, 20], w: (e) => (e.tod === "night" ? 1 : 0.8) },
  ],
  kitchen: [
    { spot: "bowl", act: "stir", dur: [8, 12], w: 3, item: "whisk", say: ["mixing the dough~"] },
    { spot: "oven", act: "look", dur: [5, 8], w: 2.5, say: ["almost ready...", "smells amazing!"] },
    { spot: "cookies", act: "eat", dur: [6, 9], w: 2.5, item: "cookie", say: ["just one more cookie..."] },
    { spot: "sink", act: "reach", dur: [5, 8], w: 1, say: ["washing up!"] },
    { spot: "fridge", act: "reach", dur: [3, 5], w: 1.2, say: ["is there any milk left?"] },
    { spot: "middle", act: "sip", dur: [8, 12], w: 1.5, item: "mug" },
    { spot: "middle", act: "dance", dur: [6, 9], w: 1 },
  ],
};

// little effects floating up (hearts, notes, Z's, sparkles...)
const fx = [];
function puff(kind, x, y, n = 1) {
  for (let i = 0; i < n; i++) {
    const still = kind === "ring";
    fx.push({ kind, x: still ? x : x + (Math.random() - 0.5) * 30, y, vx: still ? 0 : (Math.random() - 0.5) * 40, vy: still ? 0 : -40 - Math.random() * 40, life: 0, max: still ? 0.6 : 1.6 + Math.random() * 0.8, rot: still ? 0 : Math.random() * 2 - 1, s: still ? 1 : 0.8 + Math.random() * 0.5 });
  }
}
function drawFx(c, dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const p = fx[i];
    p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 0.985;
    if (p.kind === "leaf" || p.kind === "drop" || p.kind === "crumb" || p.kind === "snow") p.vy += 300 * dt;
    if (p.life > p.max) { fx.splice(i, 1); continue; }
    const a = Math.min(1, (p.max - p.life) * 2, p.life * 6);
    const pop = p.life < 0.25 ? 0.5 + (p.life / 0.25) * 0.7 : p.life < 0.4 ? 1.2 - ((p.life - 0.25) / 0.15) * 0.2 : 1;
    c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.rot * 0.3 + Math.sin(p.life * 4) * 0.15);
    const s = p.s * (p.kind === "heart" || p.kind === "note" || p.kind === "spark" ? pop : 1);
    c.scale(s, s);
    if (p.kind === "heart") {
      c.fillStyle = rg(c, 0, 0, 0, 26, ["rgba(255,120,160,0.35)", "rgba(255,120,160,0)"]); circ(c, 0, 0, 26); c.fill();
      c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-16, -1, -8, -16, 0, -6); c.bezierCurveTo(8, -16, 16, -1, 0, 10); c.closePath();
      c.fillStyle = lg(c, -10, -12, 10, 10, ["#ffb3c9", "#ff5f8f", "#e83e74"]); c.fill();
      c.strokeStyle = "#ffffff"; c.lineWidth = 2.2; c.stroke();
      c.fillStyle = "rgba(255,255,255,0.85)"; ell(c, -6, -6, 3.2, 2, -0.6); c.fill();
    } else if (p.kind === "note") {
      const col = ["#ff7aa0", "#6fb7a5", "#e9b44c", "#8f7bd8"][Math.floor(p.s * 13) % 4];
      c.strokeStyle = "#ffffff"; c.lineWidth = 5; c.lineCap = "round";
      c.beginPath(); c.moveTo(5, 6); c.lineTo(5, -14); c.quadraticCurveTo(11, -10, 13, -4); c.stroke();
      ell(c, 0, 7, 6.5, 5, -0.4); c.fillStyle = "#ffffff"; c.fill(); c.lineWidth = 2; c.stroke();
      c.strokeStyle = col; c.lineWidth = 2.6; c.beginPath(); c.moveTo(5, 6); c.lineTo(5, -14); c.quadraticCurveTo(11, -10, 13, -4); c.stroke();
      ell(c, 0, 7, 5.5, 4, -0.4); c.fillStyle = col; c.fill();
    } else if (p.kind === "z") {
      c.font = "bold 26px 'Patrick Hand', cursive"; c.lineWidth = 4; c.strokeStyle = "rgba(255,255,255,0.9)"; c.strokeText("z", -6, 8); c.fillStyle = "#7c8fe0"; c.fillText("z", -6, 8);
    } else if (p.kind === "spark") {
      c.fillStyle = rg(c, 0, 0, 0, 16, ["rgba(255,236,150,0.6)", "rgba(255,236,150,0)"]); circ(c, 0, 0, 16); c.fill();
      c.fillStyle = "#fff3b0"; c.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 2.5 : 10, ang = (k * Math.PI) / 4; c.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); } c.fill();
    } else if (p.kind === "steam") {
      const r = 10 + p.life * 12; c.fillStyle = rg(c, 0, 0, 0, r, ["rgba(255,255,255,0.95)", "rgba(240,240,250,0.7)", "rgba(240,240,250,0)"]); circ(c, 0, 0, r); c.fill();
    } else if (p.kind === "anger") {
      c.strokeStyle = "#e8483e"; c.lineWidth = 4; c.lineCap = "round"; for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(4, 4); c.quadraticCurveTo(10, 4, 10, 12); c.stroke(); }
    } else if (p.kind === "ring") {
      const k = p.life / p.max; c.globalAlpha = a * (1 - k); c.strokeStyle = "#ffffff"; c.lineWidth = 3 * (1 - k) + 1; circ(c, 0, 0, 6 + k * 34); c.stroke();
    } else if (p.kind === "leaf") { ell(c, 0, 0, 9, 5); c.fillStyle = ["#e07a3a", "#c4532f", "#f2b34a"][Math.floor(p.s * 10) % 3]; c.fill(); }
    else if (p.kind === "drop") { ell(c, 0, 0, 3, 5); c.fillStyle = lg(c, 0, -5, 0, 5, ["#bfe6ff", "#4aa3e6"]); c.fill(); }
    else if (p.kind === "crumb") { circ(c, 0, 0, 3); c.fillStyle = "#d9a05b"; c.fill(); }
    else if (p.kind === "snow") { c.fillStyle = rg(c, 0, 0, 0, 6, ["#ffffff", "rgba(255,255,255,0)"]); circ(c, 0, 0, 6); c.fill(); }
    else if (p.kind === "bubble") { circ(c, 0, 0, 7); c.strokeStyle = "rgba(120,180,230,0.9)"; c.lineWidth = 2; c.stroke(); }
    c.restore();
  }
}

// ---------------- brains ----------------
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const cast = (() => {
  let scene = null, env = null;
  const big = { who: "big", x: 800, y: 790, face: 1, lift: 0, state: "idle", timer: 1.5, act: null, expr: "normal", blinkT: 3, mood: 0, ph: 0 };
  const small = { who: "small", x: 900, y: 790, face: -1, lift: 0, state: "idle", timer: 1, expr: "normal", blinkT: 2, ph: 0, air: false };
  let SWING = 0;

  function setScene(s, e) {
    scene = s; env = e;
    const sp = scene.spots;
    const first = Object.values(sp).find((p) => !p.seat) || { x: 800 };
    Object.assign(big, { x: first.x, y: scene.lane, seat: false, state: "idle", timer: 1, act: null, item: null, face: 1, lift: 0, air: false });
    Object.assign(small, { x: first.x + 110, y: scene.lane, state: "idle", timer: 0.8, air: false, onHead: false, lift: 0 });
  }
  function setEnv(e) { env = e; }

  // ---- choose and run activities ----
  function weight(a) { const w = typeof a.w === "function" ? a.w(env) : a.w; return Math.max(0, w); }
  function chooseAct() {
    const list = ACTS[settings.scene].filter((a) => a !== big.act);
    let sum = list.reduce((s, a) => s + weight(a), 0), r = Math.random() * sum;
    for (const a of list) { r -= weight(a); if (r <= 0) return a; }
    return list[0];
  }
  function startAct(a, forced) {
    big.act = a; big.forced = forced || null;
    big.spot = scene.spots[a.spot];
    big.target = big.spot.x;
    big.state = big.seat ? "hopDown" : "walk";
    big.k = 0;
    if (big.seat) { big.hopFrom = big.y; big.hopTo = scene.lane; }
  }
  function doNow(actName, extra = {}) {
    // used by chat ("how about a coffee?") — run a matching activity right away
    const a = ACTS[settings.scene].find((x) => x.act === actName) || { spot: Object.keys(scene.spots).find((k) => !scene.spots[k].seat), act: actName, dur: [6, 9], w: 0 };
    startAct({ ...a, ...extra }, true);
  }
  function arrive() {
    const a = big.act, sp = big.spot;
    big.face = sp.face;
    if (sp.seat) { big.state = "hopUp"; big.k = 0; big.hopFrom = big.y; big.hopTo = sp.y; return; }
    begin();
  }
  function begin() {
    const a = big.act;
    big.state = "act"; big.timer = rand(a.dur[0], a.dur[1]); big.item = a.item || null; big.t0 = 0;
    big.seat = !!big.spot.seat;
    if (a.act === "look" || a.act === "reach" || a.act === "stir") big.face = big.spot.face === 0 ? 0 : big.spot.face;
    if (a.say && Math.random() < 0.5) {
      const lines = typeof a.say === "function" ? a.say(env) : a.say;
      setTimeout(() => talk.self(big, pick(lines)), 800);
    }
    if (a.notes) puff("note", big.x, big.y - 200, 4);
  }

  // ---- per-frame update ----
  function update(dt, t) {
    if (!scene) return;
    // blinking
    for (const ch of [big, small]) { ch.blinkT -= dt; ch.blink = ch.blinkT < 0.13; if (ch.blinkT < 0) ch.blinkT = rand(2.5, 5.5); }
    updBig(dt, t);
    updSmall(dt, t);
  }

  function resetPose() {
    Object.assign(big, { armF: 0.15, armB: 0.15, tilt: 0, sq: 1, step: 0, nod: 0, headTilt: 0, mouth: null, itemRot: 0, shades: false });
  }

  function updBig(dt, t) {
    resetPose();
    big.ph += dt;
    const seasonal = env.season;
    big.scarf = seasonal === "winter" ? "#d9483e" : seasonal === "autumn" ? "#e1a24a" : null;
    big.spring = seasonal === "spring";
    big.hat = seasonal === "summer" && scene.outdoor;
    if (big.annoyed > 0) {
      big.annoyed -= dt;
      big.expr = "angry"; big.armF = -0.9; big.armB = -0.9; big.face = big.turned ? (big.x < 800 ? -1 : 1) : big.face;
      if (Math.random() < dt * 3) puff("steam", big.x + (Math.random() - 0.5) * 60, big.y - 230 + big.lift, 1);
      big.sq = 1 + Math.sin(t * 20) * 0.01;
      if (big.annoyed <= 0) { big.turned = false; big.expr = "normal"; }
      return;
    }
    if (big.react > 0) { big.react -= dt; big.lift = Math.max(0, Math.sin((1 - big.react / 0.9) * Math.PI) * 26); big.expr = big.reactExpr; big.armF = 2.4; big.armB = 0.6; if (big.react <= 0) big.lift = 0; return; }
    if (big.talkT > 0) { big.talkT -= dt; }

    switch (big.state) {
      case "idle": {
        big.expr = env.tod === "night" && Math.random() < 0.002 ? "sleep" : big.expr === "sleep" ? "sleep" : "normal";
        big.sq = 1 + Math.sin(t * 2) * 0.012;
        big.timer -= dt;
        if (big.timer <= 0) startAct(chooseAct());
        break;
      }
      case "walk": {
        const d = big.target - big.x;
        big.expr = "normal";
        if (Math.abs(d) < 4) { big.x = big.target; big.step = 0; arrive(); break; }
        big.face = Math.sign(d);
        big.x += Math.sign(d) * Math.min(Math.abs(d), 95 * dt);
        big.step = Math.sin(big.ph * 9);
        big.lift = Math.abs(Math.sin(big.ph * 9)) * 6;
        big.armF = 0.15 + Math.sin(big.ph * 9) * 0.35; big.armB = 0.15 - Math.sin(big.ph * 9) * 0.35;
        break;
      }
      case "hopUp": case "hopDown": {
        big.k += dt / 0.45;
        const k = Math.min(1, big.k);
        big.y = big.hopFrom + (big.hopTo - big.hopFrom) * ease(k);
        big.lift = Math.sin(k * Math.PI) * 46; big.air = k < 1;
        big.armF = 1.2; big.armB = 1.2; big.seat = big.state === "hopUp" ? k > 0.6 : k < 0.4;
        if (k >= 1) { big.lift = 0; big.air = false; if (big.state === "hopUp") begin(); else { big.seat = false; big.state = "walk"; } }
        break;
      }
      case "act": runAct(dt, t); break;
    }
  }

  function runAct(dt, t) {
    const a = big.act, k = big.ph;
    big.timer -= dt; big.t0 += dt;
    big.expr = "normal";
    switch (a.act) {
      case "write": big.armF = 1.5 + Math.sin(t * 14) * 0.12; big.armB = 1.4 + Math.cos(t * 13) * 0.12; big.headTilt = 0.08; if (Math.random() < dt * 0.4) puff("spark", big.x + 70, big.y - 150, 1); break;
      case "read": big.item = "book"; big.armF = -0.35; big.armB = 1.0; big.itemRot = 0; big.headTilt = 0.12; big.nod = 4; if (Math.random() < dt * 0.15) big.expr = "happy"; break;
      case "nap": big.expr = "sleep"; big.headTilt = 0.22 + Math.sin(t * 1.2) * 0.04; big.nod = 8; big.sq = 1 + Math.sin(t * 1.4) * 0.02; if (Math.random() < dt * 0.8) puff("z", big.x + 40, big.y - 190, 1); break;
      case "sip": {
        const cyc = (big.t0 % 4) / 4, up = cyc > 0.65 && cyc < 0.92;
        big.armF = up ? 2.3 : 0.9; big.itemRot = up ? -1.9 : -0.9; big.expr = up ? "happy" : "normal";
        if (!up) big.mouth = "smile";
        break;
      }
      case "warm": big.armF = 1.55 + Math.sin(t * 3) * 0.06; big.armB = 1.45; big.expr = "happy"; big.sq = 1 + Math.sin(t * 2) * 0.015; break;
      case "look": big.face = 0; big.armF = 0.4; big.armB = 0.4; big.tilt = Math.sin(t * 1.4) * 0.03; if (a.hearts && Math.random() < dt * 0.8) puff("heart", big.x, big.y - 200, 1); break;
      case "dance": {
        const b = Math.abs(Math.sin(t * 6));
        big.lift = b * 18; big.sq = 1 - b * 0.06 + 0.03; big.tilt = Math.sin(t * 6) * 0.12;
        big.armF = 2.6 + Math.sin(t * 12) * 0.4; big.armB = 2.6 - Math.sin(t * 12) * 0.4; big.expr = "happy"; big.mouth = "smile";
        if (Math.random() < dt * 1.6) puff("note", big.x + (Math.random() - 0.5) * 80, big.y - 200, 1);
        if (Math.floor(big.t0 / 2) % 2) big.face = 1; else big.face = -1;
        break;
      }
      case "stretch": { const s = Math.min(1, big.t0 / 1.2); big.armF = 2.9 * s; big.armB = 2.9 * s; big.sq = 1 + 0.07 * s; big.expr = "happy"; big.mouth = "o"; break; }
      case "reach": big.face = big.spot.face === 0 ? 0 : big.face; big.armF = 2.3 + Math.sin(t * 5) * 0.2; big.armB = 2.0; big.lift = Math.abs(Math.sin(t * 2.5)) * 4; break;
      case "water": big.armF = 1.3; big.itemRot = 0.5 + Math.sin(t * 2) * 0.1; if (Math.random() < dt * 8) puff("drop", big.x + 95, big.y - 70, 1); break;
      case "stir": big.face = 0; big.armF = 1.6 + Math.sin(t * 8) * 0.25; big.armB = 1.4; break;
      case "eat": big.armF = 2.4 + Math.sin(t * 3) * 0.2; big.mouth = "chew"; big.expr = Math.sin(t * 2) > 0.3 ? "happy" : "normal"; if (Math.random() < dt * 1.5) puff("crumb", big.x + 30, big.y - 110, 1); if (Math.random() < dt * 0.3) puff("heart", big.x, big.y - 210, 1); break;
      case "smell": big.tilt = 0.12; big.headTilt = 0.15; big.expr = "happy"; if (Math.random() < dt * 0.9) puff("heart", big.x + 40, big.y - 180, 1); break;
      case "skate": {
        const sx = scene.spots.pond.x + Math.sin(big.t0 * 0.9) * 110;
        big.face = Math.cos(big.t0 * 0.9) > 0 ? 1 : -1;
        big.x = sx; big.tilt = Math.sin(big.t0 * 0.9) * -0.15; big.armF = 1.4; big.armB = 1.4; big.expr = "happy";
        break;
      }
      case "catch": big.face = Math.sin(t * 0.8) > 0 ? 1 : -1; big.lift = Math.abs(Math.sin(t * 3)) * 22; big.armF = 2.6; big.armB = 2.4; big.expr = "happy"; big.mouth = "o"; if (Math.random() < dt * 1.2) puff("snow", big.x + (Math.random() - 0.5) * 120, big.y - 260, 1); break;
      case "leafjump": { const cyc = big.t0 % 2.2; big.lift = cyc < 0.7 ? Math.sin((cyc / 0.7) * Math.PI) * 70 : 0; big.armF = 2.6; big.armB = 2.6; big.expr = "happy"; if (cyc < 0.05) puff("leaf", big.x, big.y - 20, 10); break; }
      case "icecream": big.item = "icecream"; big.armF = 1.9 + Math.sin(t * 2) * 0.2; big.itemRot = -1.6; big.shades = true; big.expr = "happy"; break;
      case "stargaze": big.headTilt = -0.25; big.expr = "happy"; if (Math.random() < dt * 0.5) puff("spark", big.x + (Math.random() - 0.5) * 200, big.y - 300, 1); break;
      case "swing": { SWING = Math.sin(big.t0 * 1.9) * 0.4; big.armF = 2.9; big.armB = 2.9; big.expr = "happy"; break; }
      case "pace": {
        big.timer -= 0; const tx = big.paceTo ?? (big.paceTo = rand(scene.xmin, scene.xmax));
        const d = tx - big.x; if (Math.abs(d) < 5) big.paceTo = rand(scene.xmin, scene.xmax);
        big.face = Math.sign(d) || 1; big.x += Math.sign(d) * Math.min(Math.abs(d), 120 * dt);
        big.step = Math.sin(t * 11); big.lift = Math.abs(Math.sin(t * 11)) * 8; big.armF = 0.15 + Math.sin(t * 11) * 0.5; big.armB = 0.15 - Math.sin(t * 11) * 0.5; big.expr = "happy";
        break;
      }
    }
    if (a.act !== "swing") SWING *= 0.96;
    if (big.timer <= 0) {
      big.item = null; big.paceTo = null;
      if (big.seat) { big.state = "hopDown"; big.k = 0; big.hopFrom = big.y; big.hopTo = scene.lane; big.target = big.x + (big.x > 800 ? -60 : 60); big.act = { ...a, spot: null }; return; }
      big.state = "idle"; big.timer = rand(1.5, 4);
    }
  }

  // ---- the little friend: Baron scurries around, nibbles seeds and rides on Go's head ----
  function bigHead() { return { x: big.x + (big.face === 0 ? 0 : big.face * 4), y: big.y - (big.seat ? 56 : 70) - 70 - 58 - 4 - big.lift }; }
  function jumpTo(x, y, then) {
    Object.assign(small, { state: "fly", fx0: small.x, fy0: small.y, fx1: x, fy1: y, k: 0, dur: Math.min(0.9, Math.max(0.45, Math.hypot(x - small.x, y - small.y) / 420)), then });
    small.air = true; small.onHead = false;
  }
  const flyTo = jumpTo;
  function runTo(x) { small.state = "run"; small.hx = Math.max(scene.xmin, Math.min(scene.xmax, x)); small.onHead = false; }
  function updSmall(dt, t) {
    const b = small;
    b.ph += dt;
    b.lift = 0; b.tilt = 0; b.sq = 1; b.step = 0; b.pose = null;
    if (b.annoyed > 0) {
      b.annoyed -= dt; b.expr = "angry"; b.cheeks = 1;
      if (b.state !== "fly" && b.state !== "run") { b.sq = 1 + Math.sin(t * 30) * 0.04; if (Math.random() < dt * 4) puff("anger", b.x + 20, b.y - 70, 1); }
      if (b.annoyed <= 0) { b.expr = "normal"; }
    } else if (b.state !== "eat") b.cheeks = Math.max(0, (b.cheeks || 0) - dt * 0.35);
    if (b.react > 0) { b.react -= dt; b.lift = Math.sin((1 - b.react / 0.7) * Math.PI) * 26; b.expr = b.reactExpr; }
    switch (b.state) {
      case "fly": {
        b.k += dt / b.dur; const k = Math.min(1, b.k), e = ease(k);
        b.face = Math.sign(b.fx1 - b.fx0) || b.face;
        b.x = b.fx0 + (b.fx1 - b.fx0) * e;
        b.y = b.fy0 + (b.fy1 - b.fy0) * e - Math.sin(k * Math.PI) * (60 + Math.abs(b.fy1 - b.fy0) * 0.2);
        b.tilt = (k - 0.5) * 0.6 * b.face;
        if (k >= 1) { b.air = false; b.state = b.then || "idle"; b.timer = rand(4, 9); if (b.state === "head") b.onHead = true; }
        break;
      }
      case "head": {
        const h = bigHead(); b.x = h.x - 4; b.y = h.y; b.face = big.face === 0 ? 1 : big.face; b.onHead = true;
        if (big.act && big.act.act === "nap" && big.state === "act") { b.expr = "sleep"; b.pose = "curl"; }
        else if (!b.annoyed && b.expr === "sleep") b.expr = "normal";
        if (big.act?.act === "dance" && big.state === "act") { b.lift = Math.abs(Math.sin(t * 9)) * 8; b.expr = "happy"; }
        b.timer -= dt;
        if (big.annoyed > 0 || b.timer <= 0) decide();
        break;
      }
      case "run": {
        const d = b.hx - b.x; b.face = Math.sign(d) || b.face;
        b.x += Math.sign(d) * Math.min(Math.abs(d), 150 * dt);
        b.step = Math.sin(b.ph * 22); b.lift = Math.abs(Math.sin(b.ph * 22)) * 4;
        if (Math.abs(d) < 3) { b.state = "idle"; b.timer = rand(1.5, 3.5); }
        break;
      }
      case "eat": {
        b.timer -= dt; b.cheeks = Math.min(1, (b.cheeks || 0) + dt * 0.5); b.sq = 1 + Math.sin(t * 12) * 0.03; b.expr = "happy";
        if (Math.random() < dt * 2) puff("crumb", b.x + 14 * b.face, b.y - 24, 1);
        if (b.timer <= 0) decide();
        break;
      }
      case "wash": { b.timer -= dt; b.paws = "up"; b.tilt = Math.sin(t * 8) * 0.08; b.expr = "happy"; if (b.timer <= 0) decide(); break; }
      case "nap": { b.timer -= dt; b.pose = "curl"; b.expr = "sleep"; b.sq = 1 + Math.sin(t * 1.6) * 0.03; if (Math.random() < dt * 0.7) puff("z", b.x + 16, b.y - 50, 1); if (b.timer <= 0) decide(); break; }
      case "dance": { b.timer -= dt; b.lift = Math.abs(Math.sin(t * 9)) * 16; b.tilt = Math.sin(t * 9) * 0.15; b.expr = "happy"; if (Math.random() < dt * 1.2) puff("note", b.x, b.y - 60, 1); if (b.timer <= 0 || big.act?.act !== "dance") decide(); break; }
      default: { b.timer -= dt; b.sq = 1 + Math.sin(t * 3) * 0.02; if (Math.random() < dt * 0.5) b.face *= -1; if (b.timer <= 0) decide(); }
    }
  }
  function decide() {
    const b = small, r = Math.random();
    b.paws = null;
    if (b.onHead || b.y < scene.lane - 5) {
      b.onHead = false;
      if (!big.annoyed && big.state === "act" && r < 0.35) { b.state = "head"; b.onHead = true; b.timer = rand(4, 8); return; }
      return jumpTo(Math.max(scene.xmin, Math.min(scene.xmax, big.x + (Math.random() < 0.5 ? -90 : 90))), scene.lane, "idle");
    }
    if (big.annoyed > 0) return runTo(big.x < 800 ? scene.xmax - 60 : scene.xmin + 60);
    if (big.state === "act" && big.act?.act === "dance" && r < 0.7) { b.state = "dance"; b.timer = rand(4, 7); return; }
    if (big.state === "act" && ["read", "nap", "sip", "write", "look", "warm", "stargaze", "swing", "icecream", "smell"].includes(big.act?.act) && r < 0.5) { const h = bigHead(); return jumpTo(h.x, h.y, "head"); }
    if (r < 0.45) return runTo(big.x + rand(-240, 240));
    if (r < 0.65) { b.state = "eat"; b.timer = rand(4, 7); return; }
    if (r < 0.82) { b.state = "wash"; b.timer = rand(2.5, 4); return; }
    b.state = "nap"; b.timer = rand(6, 12) * (env.tod === "night" ? 1.6 : 1);
  }

  // ---- clicks ----
  function hit(wx, wy) {
    const b = small;
    if (Math.abs(wx - b.x) < 36 && wy > b.y - b.lift - 72 && wy < b.y - b.lift + 8) return small;
    const top = big.y - (big.seat ? 56 : 70) - 70 - 80 - big.lift;
    if (Math.abs(wx - big.x) < 70 && wy > top && wy < big.y + 14 - big.lift) return big;
    return null;
  }
  function react(ch, expr) {
    ch.react = ch.who === "big" ? 0.9 : 0.7; ch.reactExpr = expr;
    puff("heart", ch.x, ch.y - (ch.who === "big" ? 220 : 80), ch.who === "big" ? 3 : 2);
  }
  function annoy(ch, secs, turn) {
    ch.annoyed = secs; ch.react = 0;
    if (ch.who === "big") { ch.turned = turn; puff("anger", ch.x + 50, ch.y - 220, 1); }
    else { ch.onHead = false; if (ch.y < scene.lane - 5) jumpTo(ch.x + 80, scene.lane, "idle"); else runTo(ch.x < 800 ? scene.xmax - 60 : scene.xmin + 60); }
  }

  function draw(c, t) {
    // the swing in the garden (moves when someone sits on it)
    if (settings.scene === "garden") {
      const px = 1304, py = 360, len = 330, ang = SWING;
      const sx = px + Math.sin(ang) * len, sy = py + Math.cos(ang) * len;
      line(c, px - 34, py, sx - 34, sy, "#c9a26e", 3); line(c, px + 34, py, sx + 34, sy, "#c9a26e", 3);
      c.save(); c.translate(sx, sy); c.rotate(-ang); rr(c, -46, -4, 92, 14, 4); paint(c, "#8a5a3c"); c.restore();
      if (big.act?.act === "swing" && big.state === "act") { big.x = sx; big.y = sy - 2; big.tilt = -ang; }
    }
    const order = small.onHead || small.y < big.y - 60 ? [big, small] : small.y > big.y ? [big, small] : [small, big];
    for (const ch of order) ch.who === "big" ? drawBig(c, ch, t) : drawSmall(c, ch, t);
  }

  return { big, small, setScene, setEnv, update, draw, hit, react, annoy, doNow, flyTo, bigHead };
})();
