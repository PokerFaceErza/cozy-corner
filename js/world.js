// ============ WORLD: time of day, season, weather and settings ============
// AUTO mode follows real life: the visitor's time zone tells us roughly where
// they are, so December is winter in Istanbul but summer in São Paulo.
const W = 1600, H = 900; // world size; the canvas scales it to the window

const TZ = (Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
const CITY = TZ.split("/").pop().replace(/_/g, " ");

// time zones south of the equator
const SOUTH_TZ = /^(Australia|Antarctica)\/|^America\/(Argentina\/|Sao_Paulo|Bahia|Recife|Maceio|Fortaleza|Belem|Araguaina|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Manaus|Santarem|Noronha|Eirunepe|Santiago|Punta_Arenas|Montevideo|Asuncion|La_Paz|Lima|Guayaquil)|^Africa\/(Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane|Blantyre|Lubumbashi|Luanda|Dar_es_Salaam|Kigali|Bujumbura)|^Indian\/(Mauritius|Reunion|Antananarivo|Mayotte|Comoro)|^Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Apia|Noumea|Port_Moresby|Efate|Tahiti|Rarotonga|Easter|Galapagos)|^Asia\/(Jakarta|Makassar|Jayapura|Dili)/;

// [latitude, longitude] of big cities, for realistic sunrise and sunset
const PLACES = {
  "Europe/Istanbul": [41, 29], "Europe/London": [51.5, -0.1], "Europe/Berlin": [52.5, 13.4], "Europe/Paris": [48.9, 2.35],
  "Europe/Madrid": [40.4, -3.7], "Europe/Rome": [41.9, 12.5], "Europe/Amsterdam": [52.4, 4.9], "Europe/Athens": [38, 23.7],
  "Europe/Moscow": [55.75, 37.6], "Europe/Kiev": [50.45, 30.5], "Europe/Kyiv": [50.45, 30.5], "Europe/Warsaw": [52.2, 21],
  "America/New_York": [40.7, -74], "America/Chicago": [41.9, -87.6], "America/Denver": [39.7, -105], "America/Los_Angeles": [34, -118.2],
  "America/Toronto": [43.65, -79.4], "America/Mexico_City": [19.4, -99.1], "America/Bogota": [4.7, -74.1], "America/Lima": [-12, -77],
  "America/Sao_Paulo": [-23.5, -46.6], "America/Argentina/Buenos_Aires": [-34.6, -58.4], "America/Santiago": [-33.45, -70.67],
  "Asia/Tokyo": [35.7, 139.7], "Asia/Seoul": [37.5, 127], "Asia/Shanghai": [31.2, 121.5], "Asia/Hong_Kong": [22.3, 114.2],
  "Asia/Bangkok": [13.75, 100.5], "Asia/Singapore": [1.35, 103.8], "Asia/Jakarta": [-6.2, 106.8], "Asia/Manila": [14.6, 121],
  "Asia/Kolkata": [22.6, 88.4], "Asia/Dubai": [25.2, 55.3], "Asia/Tehran": [35.7, 51.4], "Asia/Baku": [40.4, 49.9],
  "Africa/Cairo": [30, 31.2], "Africa/Lagos": [6.5, 3.4], "Africa/Johannesburg": [-26.2, 28], "Africa/Nairobi": [-1.3, 36.8],
  "Australia/Sydney": [-33.9, 151.2], "Australia/Melbourne": [-37.8, 145], "Australia/Perth": [-31.95, 115.9], "Pacific/Auckland": [-36.8, 174.8],
};

const SEASONS = ["winter", "spring", "summer", "autumn"];
const SEASON_ICON = { winter: "❄", spring: "🌸", summer: "☀", autumn: "🍂" };
const TODS = ["dawn", "day", "dusk", "night"];
const WEATHER_ICON = { clear: "", rain: "🌧", snow: "🌨" };

const settings = Object.assign(
  { time: "auto", season: "auto", weather: "auto", hemi: "auto", chat: "normal", sound: true, vol: 0.5, scene: "study" },
  JSON.parse(localStorage.getItem("cz-settings") || "{}")
);
const saveSettings = () => localStorage.setItem("cz-settings", JSON.stringify(settings));

// small seeded random, so the same day always gets the same weather
function hash(a, b = 0) {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const world = (() => {
  const jan = -new Date(new Date().getFullYear(), 0, 1).getTimezoneOffset() / 60;
  const jul = -new Date(new Date().getFullYear(), 6, 1).getTimezoneOffset() / 60;
  const stdOffset = Math.min(jan, jul);
  const autoSouth = SOUTH_TZ.test(TZ);
  const place = PLACES[TZ] || [autoSouth ? -30 : 41, stdOffset * 15];

  const south = () => (settings.hemi === "auto" ? autoSouth : settings.hemi === "south");

  // sunrise / sunset in local clock hours
  function sunTimes(d = new Date()) {
    const lat = Math.abs(place[0]) * (south() ? -1 : 1);
    const start = new Date(d.getFullYear(), 0, 0);
    const n = Math.floor((d - start) / 86400000);
    const decl = 23.44 * Math.sin(((2 * Math.PI) / 365) * (n - 81));
    const r = Math.PI / 180;
    const cosH = Math.max(-1, Math.min(1, -Math.tan(lat * r) * Math.tan(decl * r)));
    const half = Math.acos(cosH) / r / 15;
    const dst = -d.getTimezoneOffset() / 60 - stdOffset;
    const noon = 12 + (stdOffset * 15 - place[1]) / 15 + dst;
    return { rise: noon - half, set: noon + half };
  }

  function autoTod(d = new Date()) {
    const h = d.getHours() + d.getMinutes() / 60;
    const { rise, set } = sunTimes(d);
    if (h >= rise - 0.7 && h < rise + 0.8) return "dawn";
    if (h >= rise + 0.8 && h < set - 0.8) return "day";
    if (h >= set - 0.8 && h < set + 0.7) return "dusk";
    return "night";
  }
  function autoSeason(d = new Date()) {
    const m = (d.getMonth() + (south() ? 6 : 0)) % 12;
    return ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][m];
  }
  function autoWeather(season, d = new Date()) {
    const day = Math.floor(d.getTime() / 86400000);
    const r = hash(day, Math.floor(d.getHours() / 4) + 7);
    const p = { winter: [0.5, 0.12], spring: [0, 0.3], summer: [0, 0.14], autumn: [0, 0.34] }[season];
    if (r < p[0]) return "snow";
    if (r < p[0] + p[1]) return "rain";
    return "clear";
  }

  function state(d = new Date()) {
    const season = settings.season === "auto" ? autoSeason(d) : settings.season;
    let weather = settings.weather === "auto" ? autoWeather(season, d) : settings.weather;
    if (weather === "snow" && season === "summer") weather = "rain";
    const m = d.getMonth(), day = d.getDate();
    return {
      tod: settings.time === "auto" ? autoTod(d) : settings.time,
      season, weather,
      xmas: (m === 11 && day >= 1) || (m === 0 && day <= 6),
      halloween: m === 9 && day >= 20,
      south: south(),
    };
  }

  return { state, sunTimes, autoTod, autoSeason, autoSouth, place };
})();
