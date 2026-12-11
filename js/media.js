// ============ MEDIA: jazz radio + Snoopy TV (YouTube embeds from official channels) ============
const YTL = (() => {
  let ready = false, loading = false;
  const q = [];
  window.onYouTubeIframeAPIReady = () => { ready = true; q.splice(0).forEach((f) => f()); };
  return {
    load(cb) {
      if (ready) return cb();
      q.push(cb);
      if (!loading) { loading = true; const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s); }
    },
  };
})();
function ytId(u) {
  if (!u) return null;
  u = String(u).trim();
  if (/^[\w-]{11}$/.test(u)) return u;
  const m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/);
  return m ? m[1] : null;
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// season-matching items first, then the rest (Christmas songs only in December)
function bySeason(list) {
  const st = world.state();
  const ok = list.filter((s) => !s.xmas || st.xmas);
  const score = (s) => (s.xmas && st.xmas ? 0 : s.season === st.season ? 1 : s.season ? 3 : 2);
  return ok.sort((a, b) => score(a) - score(b));
}

// ---------------- jazz radio ----------------
const JAZZ = [
  { title: "Christmas Time Is Here", artist: "Vince Guaraldi Trio", id: "YvI_FNrczzQ", xmas: true },
  { title: "Christmas Lofi Radio", artist: "Lofi Girl · live", id: "4t4AQ15yj1M", xmas: true },
  { title: "Christmas Is Coming", artist: "Vince Guaraldi Trio", id: "VVB18xbRMI4", xmas: true },
  { title: "Skating", artist: "Vince Guaraldi Trio", id: "Kn4Y3sHyfsg", season: "winter" },
  { title: "Winter Night Jazz", artist: "Cafe Music BGM", id: "S-gxNYXogKU", season: "winter" },
  { title: "Happy Spring Jazz", artist: "Cafe Music BGM", id: "ZK7mNFMDen0", season: "spring" },
  { title: "Bossa Nova Summer Dream", artist: "Cafe Music BGM", id: "8vqdb1oUIfA", season: "summer" },
  { title: "The Great Pumpkin Waltz", artist: "Vince Guaraldi Trio", id: "uINn4mkqL0M", season: "autumn" },
  { title: "Fall Jazz · Bookstore Café", artist: "Cafe Music BGM", id: "VoYbz6khGyY", season: "autumn" },
  { title: "Jazz Lofi Radio", artist: "Lofi Girl · live", id: "E2vONfzoyRI" },
  { title: "Linus And Lucy", artist: "Vince Guaraldi Trio", id: "icIWLaZeXR4" },
  { title: "Cast Your Fate To The Wind", artist: "Vince Guaraldi Trio", id: "mc-yQcQHBA8" },
  { title: "Oh, Good Grief", artist: "Vince Guaraldi Trio", id: "xja64Lj2U1o" },
  { title: "Peppermint Patty", artist: "Vince Guaraldi Trio", id: "EnnT_ihOs7Q" },
  { title: "Red Baron", artist: "Vince Guaraldi Trio", id: "3972E7-SOas" },
  { title: "Relaxing Jazz Piano Radio", artist: "Cafe Music BGM · live", id: "Dx5qFachd3A" },
];

const radio = (() => {
  const extra = JSON.parse(localStorage.getItem("cz-songs") || "[]");
  let songs = [...bySeason(JAZZ.map((s) => ({ ...s }))), ...extra];
  let idx = 0, player = null, ready = false, playing = false, pending = null;
  const el = (id) => document.getElementById(id);
  const save = () => localStorage.setItem("cz-songs", JSON.stringify(songs.filter((s) => s.mine)));

  function render() {
    const list = el("rdList");
    list.innerHTML = "";
    songs.forEach((s, i) => {
      const li = document.createElement("li");
      li.className = i === idx ? "on" : "";
      li.innerHTML = `<span><b>${esc(s.title)}</b><small>${esc(s.artist || "")}</small></span><em>${i === idx && playing ? "♪" : "›"}</em>`;
      li.onclick = () => play(i);
      list.appendChild(li);
    });
    const add = document.createElement("li"); add.className = "add";
    add.innerHTML = "<span><b>+ Add a song</b><small>paste any YouTube link</small></span>";
    add.onclick = () => {
      const title = prompt("Song name:"); if (!title) return;
      const u = prompt(`YouTube link for "${title}":`); if (!ytId(u)) return alert("That doesn't look like a YouTube link.");
      songs.push({ title, artist: "added by you", id: ytId(u), mine: true }); save(); play(songs.length - 1);
    };
    list.appendChild(add);
    el("rdNow").textContent = songs[idx]?.title || "—";
    el("rdArtist").textContent = songs[idx]?.artist || "";
    el("rdPlay").textContent = playing ? "❚❚" : "▶";
    el("radio").classList.toggle("playing", playing);
  }
  function play(i) {
    idx = (i + songs.length) % songs.length;
    const id = songs[idx].id;
    el("rdVid").hidden = false;
    tv.pause();
    if (!ready) { pending = id; load(); render(); return; }
    player.loadVideoById(id); playing = true; render();
  }
  function load() {
    YTL.load(() => {
      player = new YT.Player("rdPlayer", {
        width: 200, height: 112, videoId: pending || songs[idx].id,
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: () => { ready = true; if (pending) { player.playVideo(); playing = true; render(); } },
          onStateChange: (e) => {
            if (e.data === 1) { playing = true; tv.pause(); }
            if (e.data === 2) playing = false;
            if (e.data === 0) { playing = false; play(idx + 1); }
            render();
          },
          onError: () => setTimeout(() => play(idx + 1), 600),
        },
      });
    });
  }
  function toggle() { if (!player) return play(idx); playing ? player.pauseVideo() : player.playVideo(); }
  function pause() { if (player && playing) player.pauseVideo(); }
  el("rdPrev").onclick = () => play(idx - 1);
  el("rdNext").onclick = () => play(idx + 1);
  el("rdPlay").onclick = toggle;
  el("rdListBtn").onclick = () => el("radio").classList.toggle("open");
  el("rdMin").onclick = () => el("radio").classList.toggle("min");
  render();
  return { play, toggle, pause, isPlaying: () => playing, reorder() { if (!player) { songs = [...bySeason(JAZZ.map((s) => ({ ...s }))), ...extra]; render(); } } };
})();

// ---------------- Snoopy TV ----------------
// Only uploads from the official channels (Apple TV, the official Snoopy and Molang channels).
const CHANNELS = {
  snoopy: {
    name: "SNOOPY",
    list: [
      { title: "Cozy Winter Ambiance", by: "Apple TV · The Snoopy Show", id: "QF_HxpwthKY", season: "winter" },
      { title: "Winter Wonderland Adventure", by: "Snoopy · official channel", id: "J2GAAN24TUc", season: "winter" },
      { title: "Celestial Camping Ambience", by: "Apple TV · Camp Snoopy", id: "5_LdIqumetw", season: "summer" },
      { title: "Surf's Up Snoopy", by: "Apple TV · The Snoopy Show", id: "BcxKk71AC2w", season: "summer" },
      { title: "Cosy Movie Nights", by: "Snoopy · official channel", id: "zOltIwYGNhs" },
      { title: "The Big Celebration", by: "Snoopy · official channel", id: "EuKWcYw8_mQ" },
    ],
  },
  molang: {
    name: "MOLANG",
    list: [
      { title: "Molang Builds a Snowman!", by: "Molang · official channel", id: "Ho4o4rN9i-U", season: "winter" },
      { title: "Snowball Fight with Best Friends!", by: "Molang · official channel", id: "06XfzzvN50A", season: "winter" },
      { title: "The Perfect Summer Chill Day", by: "Molang · official channel", id: "Osz9eZuIHn4", season: "summer" },
      { title: "Cutest Best Friend Moments", by: "Molang · official channel", id: "G4ErvaYtnVw" },
    ],
  },
  mine: { name: "MY LINKS", list: JSON.parse(localStorage.getItem("cz-tv") || "[]") },
};

const tv = (() => {
  const el = (id) => document.getElementById(id);
  let ch = "snoopy", idx = 0, player = null, ready = false, playing = false, pending = null;
  const list = () => (ch === "mine" ? CHANNELS.mine.list : bySeason(CHANNELS[ch].list.slice()));

  function render() {
    document.querySelectorAll("[data-ch]").forEach((b) => b.classList.toggle("on", b.dataset.ch === ch));
    const L = list(), cur = L[idx];
    el("tvTitle").textContent = cur ? cur.title : ch === "mine" ? "add a YouTube link with +" : "—";
    el("tvBy").textContent = cur ? cur.by || "" : "";
    el("tvList").innerHTML = "";
    L.forEach((v, i) => {
      const li = document.createElement("li"); li.className = i === idx ? "on" : "";
      li.innerHTML = `<b>${esc(v.title)}</b><small>${esc(v.by || "")}</small>`;
      li.onclick = () => play(i);
      el("tvList").appendChild(li);
    });
    el("tv").classList.toggle("on", !!player);
    el("tvPlay").textContent = playing ? "❚❚" : "▶";
  }
  function play(i) {
    const L = list();
    if (!L.length) return add();
    idx = (i + L.length) % L.length;
    radio.pause();
    el("tvOff").hidden = true;
    if (!ready) { pending = L[idx].id; load(); render(); return; }
    player.loadVideoById(L[idx].id); playing = true; render();
  }
  function load() {
    YTL.load(() => {
      player = new YT.Player("tvPlayer", {
        width: 320, height: 180, videoId: pending,
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: () => { ready = true; player.playVideo(); playing = true; render(); },
          onStateChange: (e) => {
            if (e.data === 1) { playing = true; radio.pause(); }
            if (e.data === 2) playing = false;
            if (e.data === 0) { playing = false; play(idx + 1); }
            render();
          },
          onError: () => setTimeout(() => play(idx + 1), 600),
        },
      });
    });
  }
  function add() {
    const u = prompt("Paste a YouTube link to watch on the TV:");
    if (!u) return;
    if (!ytId(u)) return alert("That doesn't look like a YouTube link.");
    const title = prompt("A name for it:", "My video") || "My video";
    CHANNELS.mine.list.push({ title, by: "added by you", id: ytId(u) });
    localStorage.setItem("cz-tv", JSON.stringify(CHANNELS.mine.list));
    ch = "mine"; play(CHANNELS.mine.list.length - 1);
  }
  function pause() { if (player && playing) player.pauseVideo(); }
  document.querySelectorAll("[data-ch]").forEach((b) => (b.onclick = () => { ch = b.dataset.ch; idx = 0; play(0); }));
  el("tvPlay").onclick = () => { if (!player) return play(idx); playing ? player.pauseVideo() : player.playVideo(); };
  el("tvOff").onclick = () => play(idx);
  el("tvPrev").onclick = () => play(idx - 1);
  el("tvNext").onclick = () => play(idx + 1);
  el("tvAdd").onclick = add;
  el("tvBig").onclick = () => el("tv").classList.toggle("big");
  el("tvMin").onclick = () => el("tv").classList.toggle("min");
  el("tvListBtn").onclick = () => el("tv").classList.toggle("open");
  if (innerWidth < 1100 || innerHeight < 760) el("tv").classList.add("min"); // small screens: start folded
  render();
  return { pause, play, isPlaying: () => playing };
})();
