// ============ TALK: speech bubbles, chatting with you, clicks and getting annoyed ============
const LINES = {
  greet: {
    dawn: ["Good morning! You're up early ☀", "Morning! Did you sleep well?"],
    day: ["Hi there! Welcome back 💛", "Hello hello! Nice to see you!"],
    dusk: ["Good evening! Cozy time~", "Evening! How was your day?"],
    night: ["Hey, night owl! 🌙", "Oh, hi! Still awake?"],
  },
  walk: ["Time to stand up and walk a little!", "Let's take a tiny walk! Stretch those legs~", "You've been sitting a while. Walk with me?"],
  water: ["Have you had some water lately? 💧", "Hydration check! Drink some water~", "Sip sip! Water break? 💧"],
  stretch: ["Roll your shoulders and relax your jaw~", "Let's stretch together! Arms up!"],
  eyes: ["Look away from the screen for 20 seconds 👀", "Blink a few times, your eyes will thank you!"],
  cheer: ["You're doing great, you know that?", "I believe in you!", "Proud of you for showing up today 💛", "One step at a time~", "Small progress is still progress!"],
  season: {
    winter: ["Brr, it's chilly! Hot cocoa time?", "Stay warm, okay? 🧣", "Winter nights are the coziest~"],
    spring: ["The flowers are blooming! 🌸", "Spring air feels so fresh~"],
    summer: ["It's so warm! Stay hydrated ☀", "Ice cream later? 🍦", "Summer vibes~"],
    autumn: ["Crunchy leaves season! 🍂", "Perfect weather for a warm drink~"],
  },
  weather: { snow: ["Look, it's snowing! ❄", "Snow day! So pretty~"], rain: ["Listen to the rain... so relaxing 🌧", "Rainy days are for cozy studying~"] },
  late: ["It's getting late... don't forget to sleep 🌙", "Night owl mode? Don't stay up too late!"],
  morning: ["Did you have breakfast? 🥞", "Morning plan: water, breakfast, then we conquer the day!"],
  chirps: ["squeak!", "squeak squeak! ♪", "nom nom~", "squeak? ♥"],
  clickBig: ["Hehe, that tickles!", "Hi hi!", "Boop!", "Need a hug?", "Oh! Hello there!", "You found me!", "♥"],
  clickSmall: ["squeak! ♥", "squeak?", "nom?", "♪♪", "eep!"],
  warnBig: ["Hey... that's a lot of pokes!", "Okay okay, I see you!"],
  annoyed1: ["Hey! Don't do it!", "Stop poking me!", "Hey hey hey!", "Ouch! Not so much!"],
  annoyed2: ["Go study!", "Don't you have work to do? Go study!", "Shoo! Back to your books!", "I'm not talking to you for a bit. Hmph!"],
  annoyedSmall: ["!!!", "SQUEAK!! >:(", "hmph!", "!!?!"],
  defend: ["Hey, leave Baron alone!", "Be gentle with my little buddy!"],
  ignore: ["Hmph.", "...", "Not listening~"],
  forgive: ["...okay, I forgive you 💛", "Fine, fine. Friends again?"],
  focusStart: ["Good luck! I'll be quiet 🤫", "Focus time! You've got this!"],
  focusEnd: ["Great job! Break time! 🎉", "You did it! Let's stretch!"],
  longEnd: ["You finished a whole round! Grab a snack 🍪"],
  breakEnd: ["Break's over, back to focus! 💪", "Ready for round two?"],
  focusPoke: ["Psst... you're supposed to be focusing!", "Focus time! Eyes on your work~"],
};

const talk = (() => {
  const layer = document.getElementById("bubbles");
  const live = new Map(); // character -> { el, until }

  function show(ch, text, o = {}) {
    hide(ch);
    const el = document.createElement("div");
    el.className = "bubble" + (o.kind ? " " + o.kind : "") + (ch.who === "small" ? " small" : "");
    const p = document.createElement("p"); p.textContent = text; el.appendChild(p);
    if (o.replies) {
      const row = document.createElement("div"); row.className = "replies";
      o.replies.forEach(([label, fn]) => {
        const b = document.createElement("button"); b.textContent = label;
        b.onclick = (e) => { e.stopPropagation(); hide(ch); fn(); };
        row.appendChild(b);
      });
      el.appendChild(row);
    }
    layer.appendChild(el);
    requestAnimationFrame(() => el.classList.add("in"));
    const dur = o.dur ?? (o.replies ? 25 : Math.min(7, 2.4 + text.length * 0.06));
    live.set(ch, { el, until: performance.now() + dur * 1000 });
    if (ch.who === "big") ch.talkT = 1;
  }
  function hide(ch) {
    const b = live.get(ch);
    if (!b) return;
    b.el.classList.remove("in"); b.el.classList.add("out");
    setTimeout(() => b.el.remove(), 250);
    live.delete(ch);
  }
  const busy = () => [...live.values()].some((b) => b.el.querySelector(".replies"));

  // called every frame: keep bubbles above the heads
  function place(toScreen) {
    const now = performance.now();
    for (const [ch, b] of live) {
      if (now > b.until) { hide(ch); continue; }
      const headY = ch.who === "big" ? ch.y - ch.lift - (ch.seat ? 56 : 70) - 70 - 92 : ch.y - ch.lift - 70;
      const p = toScreen(ch.x, headY);
      b.el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -100%)`;
    }
  }

  const say = (ch, text, o) => show(ch, text, o);
  const self = (ch, text) => { if (!live.has(ch)) show(ch, text, { kind: "self", dur: 3.2 }); };

  // ---------------- chatting with the visitor ----------------
  let nextChat = performance.now() + 4000, greeted = false, lastTopic = "";
  const gap = () => ({ chatty: [40, 70], normal: [90, 150], quiet: [240, 360], off: [1e9, 1e9] }[settings.chat] || [90, 150]);
  const schedule = (mul = 1) => { const [a, b] = gap(); nextChat = performance.now() + rand(a, b) * 1000 * mul; };

  function howAreYou() {
    say(cast.big, "How are you doing today?", {
      replies: [
        ["Great!", () => { say(cast.big, "Yay! That makes me so happy!"); cast.react(cast.big, "love"); }],
        ["Okay", () => say(cast.big, "Okay is okay! Let's make it a nice day.")],
        ["Tired", () => { say(cast.big, "Aww. A little break? I'll stretch with you!"); cast.doNow("stretch", { dur: [5, 7] }); }],
        ["Stressed", () => { say(cast.big, "Deep breath in... and out. You've got this 💛"); cast.react(cast.big, "happy"); }],
      ],
    });
  }
  function coffee() {
    const drink = env().season === "summer" ? "an iced coffee" : env().season === "winter" ? "a hot cocoa" : "a coffee";
    say(cast.big, `How about ${drink}? ☕`, {
      replies: [
        ["Yes please!", () => { say(cast.big, "Coming right up! Let's sip together~"); cast.doNow("sip", { item: "mug", dur: [10, 14] }); }],
        ["No thanks", () => say(cast.big, "More for me then! hehe")],
      ],
    });
  }
  function topic() {
    const e = env(), h = new Date().getHours();
    const opts = [
      ["how", howAreYou, 2], ["coffee", coffee, 2],
      ["walk", () => { say(cast.big, pick(LINES.walk)); cast.doNow("pace", { dur: [8, 12] }); }, 1.5],
      ["water", () => say(cast.big, pick(LINES.water)), 1.5],
      ["stretch", () => { say(cast.big, pick(LINES.stretch)); cast.doNow("stretch", { dur: [5, 7] }); }, 1.2],
      ["eyes", () => say(cast.big, pick(LINES.eyes)), 1],
      ["cheer", () => say(cast.big, pick(LINES.cheer)), 1.5],
      ["season", () => say(cast.big, pick(LINES.season[e.season])), 1.2],
      ["chirp", () => say(cast.small, pick(LINES.chirps), { dur: 2 }), 0.8],
    ];
    if (e.weather !== "clear") opts.push(["weather", () => say(cast.big, pick(LINES.weather[e.weather])), 1.5]);
    if (h >= 23 || h < 4) opts.push(["late", () => say(cast.big, pick(LINES.late)), 3]);
    if (h >= 6 && h < 10) opts.push(["morning", () => say(cast.big, pick(LINES.morning)), 1.5]);
    const list = opts.filter((o) => o[0] !== lastTopic);
    let sum = list.reduce((s, o) => s + o[2], 0), r = Math.random() * sum;
    for (const o of list) { r -= o[2]; if (r <= 0) { lastTopic = o[0]; return o[1](); } }
  }
  function tick() {
    const now = performance.now();
    if (!greeted && now > nextChat - 1000) {
      greeted = true;
      say(cast.big, pick(LINES.greet[env().tod]));
      setTimeout(howAreYou, 4200);
      schedule();
      return;
    }
    if (now < nextChat || busy() || cast.big.annoyed > 0) return;
    if (study.focusing()) { schedule(0.5); return; } // stays quiet while you focus
    topic(); schedule();
  }

  // ---------------- clicks ----------------
  const clicks = { big: [], small: [] }, lastAnnoy = { big: -1e9, small: -1e9 };
  function onClick(ch) {
    const now = performance.now() / 1000;
    if (ch.annoyed > 0) {
      if (ch.who === "big" && ch.turned && Math.random() < 0.5) say(ch, pick(LINES.ignore), { dur: 1.6 });
      return;
    }
    const arr = clicks[ch.who];
    arr.push(now); while (arr.length && now - arr[0] > 4) arr.shift();
    const limit = study.focusing() ? 4 : 5;
    if (arr.length >= limit) {
      arr.length = 0;
      const level = now - lastAnnoy[ch.who] < 45 || study.focusing() ? 2 : 1;
      lastAnnoy[ch.who] = now;
      if (ch.who === "big") {
        cast.annoy(ch, level === 2 ? 9 : 5, level === 2);
        say(ch, pick(level === 2 ? LINES.annoyed2 : LINES.annoyed1), { kind: "angry", dur: 3.5 });
        if (level === 2) setTimeout(() => { if (Math.random() < 0.6) say(ch, pick(LINES.forgive)); }, 9600);
      } else {
        cast.annoy(ch, 4);
        say(ch, pick(LINES.annoyedSmall), { kind: "angry", dur: 2.4 });
        setTimeout(() => { if (!cast.big.annoyed) say(cast.big, level === 2 ? "Go study! And let Baron rest!" : pick(LINES.defend), { kind: "angry", dur: 3 }); }, 900);
      }
      return;
    }
    cast.react(ch, arr.length >= 3 ? "surprised" : Math.random() < 0.4 ? "love" : "happy");
    if (ch.who === "big" && arr.length === limit - 1) return say(ch, study.focusing() ? pick(LINES.focusPoke) : pick(LINES.warnBig), { dur: 2.2 });
    if (arr.length <= 2 || Math.random() < 0.5) say(ch, pick(ch.who === "big" ? LINES.clickBig : LINES.clickSmall), { dur: 2.2 });
  }

  let env = () => world.state();
  return { say, self, place, tick, onClick, hide, schedule, setEnv: (f) => (env = f) };
})();
