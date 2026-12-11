// ============ STUDY: pomodoro timer ============
// Focus → break, and a long break after every 4 focus sessions. Times are adjustable.
const study = (() => {
  const saved = JSON.parse(localStorage.getItem("cz-study-times") || "null") || { focus: 25, short: 5, long: 15 };
  const MODES = { focus: { label: "FOCUS", min: saved.focus }, short: { label: "BREAK", min: saved.short }, long: { label: "LONG BREAK", min: saved.long } };
  const el = (id) => document.getElementById(id);
  const box = el("study"), timeEl = el("stTime"), modeEl = el("stMode"), startBtn = el("stStart"), panel = el("stSettings");
  const inputs = { focus: el("stInFocus"), short: el("stInShort"), long: el("stInLong") };
  const dots = [...el("stDots").children];
  const baseTitle = document.title;
  let mode = "focus", remaining = MODES.focus.min * 60000, endAt = 0, running = false, timer = null, said = {};
  let done = Number(localStorage.getItem("cz-study-done") || 0) % 4;
  let chimeOn = localStorage.getItem("cz-study-sound") !== "off";
  if (localStorage.getItem("cz-study-min") === "1") box.classList.add("min");

  const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const stats = JSON.parse(localStorage.getItem("cz-study-stats") || "{}");
  const addMinutes = (m) => { stats[dayKey()] = (stats[dayKey()] || 0) + m; localStorage.setItem("cz-study-stats", JSON.stringify(stats)); };
  function streak() { let n = 0; const d = new Date(); if (!stats[dayKey(d)]) d.setDate(d.getDate() - 1); while (stats[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }

  function render() {
    const left = running ? endAt - Date.now() : remaining;
    timeEl.textContent = fmt(left);
    timeEl.classList.toggle("long", left >= 6000000);
    modeEl.textContent = MODES[mode].label;
    box.dataset.mode = mode;
    box.classList.toggle("running", running);
    startBtn.textContent = running ? "pause" : remaining < MODES[mode].min * 60000 ? "resume" : "start";
    dots.forEach((d, i) => d.classList.toggle("on", i < done));
    el("stSound").classList.toggle("off", !chimeOn);
    const m = stats[dayKey()] || 0, s = streak();
    el("stStats").textContent = `today ${m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`} · 🔥 ${s} day${s === 1 ? "" : "s"}`;
    document.title = running ? `${fmt(left)} · ${MODES[mode].label.toLowerCase()} — ${baseTitle}` : baseTitle;
  }
  function start() {
    if (running) return;
    running = true; endAt = Date.now() + remaining;
    timer = setInterval(tick, 250);
    unlock();
    if (mode === "focus" && remaining === MODES.focus.min * 60000) talk.say(cast.big, pick(LINES.focusStart));
    render();
  }
  function pause() { if (!running) return; remaining = Math.max(0, endAt - Date.now()); running = false; clearInterval(timer); render(); }
  function setMode(m) { pause(); mode = m; said = {}; remaining = MODES[m].min * 60000; render(); }
  function next(finished) {
    if (mode === "focus") {
      if (finished) { done++; localStorage.setItem("cz-study-done", done); addMinutes(MODES.focus.min); }
      setMode(done >= 4 ? "long" : "short");
    } else {
      if (mode === "long") { done = 0; localStorage.setItem("cz-study-done", 0); }
      setMode("focus");
    }
  }
  function tick() {
    const left = endAt - Date.now();
    if (left <= 0) { const was = mode; running = false; clearInterval(timer); remaining = 0; celebrate(was); next(true); return; }
    const total = MODES[mode].min * 60000;
    if (mode === "focus" && total >= 4 * 60000) {
      if (!said.half && left <= total / 2) { said.half = 1; talk.say(cast.small, "squeak! halfway there! ♪", { dur: 2.4 }); }
      if (!said.last && left <= 60000) { said.last = 1; talk.say(cast.big, "One more minute! Final push!", { dur: 3 }); }
    }
    render();
  }

  let actx = null;
  function unlock() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } actx?.resume?.(); }
  function chime() {
    if (!chimeOn || !actx) return;
    [523, 659, 784, 1047].forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.18;
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.62);
    });
  }
  function celebrate(was) {
    chime();
    box.classList.remove("done"); void box.offsetWidth; box.classList.add("done");
    if (was === "focus") {
      talk.say(cast.big, done + 1 >= 4 ? pick(LINES.longEnd) : pick(LINES.focusEnd));
      cast.react(cast.big, "love"); cast.react(cast.small, "happy");
      setTimeout(() => cast.doNow(Math.random() < 0.5 ? "dance" : "stretch", { dur: [6, 9] }), 1200);
    } else talk.say(cast.big, pick(LINES.breakEnd));
    talk.schedule(was === "focus" ? 0.4 : 1);
    if (document.hidden && "Notification" in window && Notification.permission === "granted") {
      new Notification("Cozy Corner", { body: was === "focus" ? "Focus done, take a break!" : "Break over, back to focus!" });
    }
  }

  // settings
  const clampIn = (k, v) => Math.max(1, Math.min(Number(inputs[k].max), Math.round(Number(v) || MODES[k].min)));
  function fill() { for (const k in inputs) inputs[k].value = MODES[k].min; mark(); }
  function mark() { document.querySelectorAll("[data-preset]").forEach((b) => b.classList.toggle("on", b.dataset.preset === `${inputs.focus.value},${inputs.short.value},${inputs.long.value}`)); }
  function apply() {
    for (const k in inputs) MODES[k].min = clampIn(k, inputs[k].value);
    localStorage.setItem("cz-study-times", JSON.stringify({ focus: MODES.focus.min, short: MODES.short.min, long: MODES.long.min }));
    if (!running) remaining = MODES[mode].min * 60000;
    fill(); render();
  }
  el("stGear").onclick = () => { panel.hidden = !panel.hidden; el("stGear").classList.toggle("on", !panel.hidden); box.classList.remove("min"); fill(); };
  document.querySelectorAll("[data-preset]").forEach((b) => (b.onclick = () => { const [f, s, l] = b.dataset.preset.split(","); inputs.focus.value = f; inputs.short.value = s; inputs.long.value = l; apply(); }));
  document.querySelectorAll("[data-step]").forEach((b) => (b.onclick = () => { const [k, d] = b.dataset.step.split(","); inputs[k].value = clampIn(k, Number(inputs[k].value) + Number(d)); apply(); }));
  Object.values(inputs).forEach((i) => { i.onchange = apply; i.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") apply(); }; });
  el("stSave").onclick = () => { apply(); panel.hidden = true; el("stGear").classList.remove("on"); };
  startBtn.onclick = () => { if (running) return pause(); if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); start(); };
  el("stReset").onclick = () => setMode(mode);
  el("stSkip").onclick = () => next(false);
  el("stSound").onclick = () => { chimeOn = !chimeOn; localStorage.setItem("cz-study-sound", chimeOn ? "on" : "off"); unlock(); render(); };
  el("stToggle").onclick = () => { box.classList.toggle("min"); localStorage.setItem("cz-study-min", box.classList.contains("min") ? "1" : "0"); };
  fill(); render();
  return { focusing: () => running && mode === "focus", _state: () => ({ mode, remaining, running, done }) };
})();
