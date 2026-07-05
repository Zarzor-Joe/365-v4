/* ══════════════════════════════════════════
   365-Day Calendar — app.js (v2)
══════════════════════════════════════════ */

const TOTAL_DAYS = 365;
const PHASES = [
  { name: "Q1 · Winter",  range: "Days 1–91",    start: 1,   end: 91  },
  { name: "Q2 · Spring",  range: "Days 92–182",  start: 92,  end: 182 },
  { name: "Q3 · Summer",  range: "Days 183–273", start: 183, end: 273 },
  { name: "Q4 · Autumn",  range: "Days 274–365", start: 274, end: 365 },
];

const DEFAULT_ICONS = [
  { name: "YouTube", url: "https://youtube.com", glyph: "▶" },
  { name: "Chrome",  url: "https://google.com/chrome", glyph: "◐" },
  { name: "Gmail",   url: "https://mail.google.com", glyph: "✉" },
  { name: "GitHub",  url: "https://github.com", glyph: "⌨" },
  { name: "Google",  url: "https://google.com", glyph: "⌕" },
  { name: "Netflix", url: "https://netflix.com", glyph: "▣" }
];

const ENGINES = [
  { label: "G", name: "Google",     build: q => `https://www.google.com/search?q=${encodeURIComponent(q)}` },
  { label: "B", name: "Bing",       build: q => `https://www.bing.com/search?q=${encodeURIComponent(q)}` },
  { label: "D", name: "DuckDuckGo", build: q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}` },
  { label: "Y", name: "YouTube",    build: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` }
];

const QUOTES = [
  "Small steps, repeated daily, outrun big leaps taken once.",
  "Discipline is choosing what you want most over what you want now.",
  "You don't need more time, you need a decision.",
  "Progress is quiet. Keep showing up anyway.",
  "The hardest part of any day is the first five minutes of starting.",
  "Consistency turns effort into skill and skill into confidence.",
  "One cleared day is proof, not luck.",
  "Momentum is built one honest rep at a time.",
  "Rest when you're tired, not when you're bored.",
  "Every expert was once a beginner who kept a schedule.",
  "Track it, and it becomes real. Ignore it, and it stays a wish.",
  "Today only needs today's effort, nothing more.",
  "Slow progress beats fast excuses.",
  "The plan doesn't need to be perfect, just followed.",
  "You are always one focused hour away from momentum."
];

// ── State ──
const SYNC_DEFAULTS = {
  accent: "#f5a623",
  mode: "dark",
  icons: DEFAULT_ICONS,
  todos: [],
  scratchpad: "",
  pomoWork: 25,
  pomoBreak: 5,
  searchEngineIdx: 0,
  slideshowOn: false,
  quoteIdx: null,
  collapsed: {
    quote: false, search: false, todo: false, pomodoro: false,
    weather: false, scratchpad: false, stopwatch: false,
    video: false, spotify: false, icons: false, legend: false, gauge: false
  }
};

const LOCAL_DEFAULTS = {
  marks: {},
  notes: {},
  bgImages: [],       // array of data URLs / URLs, used for slideshow
  bgSingle: null,      // single background (URL paste)
  lastVideoUrl: "",
  lastSpotifyUrl: "",
  phaseCollapsed: {}   // { "Phase 1": false, ... }
};

let sync = structuredClone(SYNC_DEFAULTS);
let local = structuredClone(LOCAL_DEFAULTS);

// ── Storage helpers (chrome.storage.sync / .local, with localStorage fallback) ──
function hasChrome() { return typeof chrome !== 'undefined' && chrome.storage; }

function saveSync() {
  try {
    if (hasChrome()) chrome.storage.sync.set({ calSync: JSON.stringify(sync) });
    else localStorage.setItem('calSync', JSON.stringify(sync));
  } catch (e) { console.warn('saveSync failed', e); }
}
function saveLocal() {
  try {
    if (hasChrome()) chrome.storage.local.set({ calLocal: JSON.stringify(local) });
    else localStorage.setItem('calLocal', JSON.stringify(local));
  } catch (e) { console.warn('saveLocal failed', e); }
}

function loadAll(cb) {
  function parse(raw) { try { return raw ? JSON.parse(raw) : null; } catch { return null; } }
  if (hasChrome()) {
    chrome.storage.sync.get('calSync', (r1) => {
      const s = parse(r1.calSync);
      sync = s ? Object.assign(structuredClone(SYNC_DEFAULTS), s) : structuredClone(SYNC_DEFAULTS);
      chrome.storage.local.get('calLocal', (r2) => {
        const l = parse(r2.calLocal);
        local = l ? Object.assign(structuredClone(LOCAL_DEFAULTS), l) : structuredClone(LOCAL_DEFAULTS);
        cb();
      });
    });
  } else {
    const s = parse(localStorage.getItem('calSync'));
    sync = s ? Object.assign(structuredClone(SYNC_DEFAULTS), s) : structuredClone(SYNC_DEFAULTS);
    const l = parse(localStorage.getItem('calLocal'));
    local = l ? Object.assign(structuredClone(LOCAL_DEFAULTS), l) : structuredClone(LOCAL_DEFAULTS);
    cb();
  }
}

// ── Elements ──
const bgLayer      = document.getElementById('bgLayer');
const calendarRoot = document.getElementById('calendarRoot');
const gaugeFill    = document.getElementById('gaugeFill');
const gaugeText    = document.getElementById('gaugeText');
const iconsGrid    = document.getElementById('iconsGrid');
const accentPicker = document.getElementById('accentPicker');
const modeBtn      = document.getElementById('modeBtn');

/* ══════ THEME / BACKGROUND ══════ */
function applyTheme() {
  document.documentElement.style.setProperty('--accent', sync.accent);
  accentPicker.value = sync.accent;
  document.body.classList.toggle('light-mode', sync.mode === 'light');
  modeBtn.textContent = sync.mode === 'light' ? '☾ Dark' : '☀ Light';
}

let slideshowInterval = null;
function setBackgroundImage(url) {
  bgLayer.classList.add('bg-fade-out');
  setTimeout(() => {
    bgLayer.style.backgroundImage = url ? `url("${url}")` : '';
    bgLayer.classList.remove('bg-fade-out');
  }, 350);
}
function applyBackground() {
  const img = local.bgImages.length ? local.bgImages[0] : local.bgSingle;
  bgLayer.style.backgroundImage = img ? `url("${img}")` : '';
}
function startSlideshow() {
  stopSlideshow();
  if (local.bgImages.length < 2) return;
  let i = 0;
  slideshowInterval = setInterval(() => {
    i = (i + 1) % local.bgImages.length;
    setBackgroundImage(local.bgImages[i]);
  }, 8000);
}
function stopSlideshow() {
  if (slideshowInterval) clearInterval(slideshowInterval);
  slideshowInterval = null;
}
function refreshSlideshowBtn() {
  const btn = document.getElementById('slideshowBtn');
  btn.textContent = sync.slideshowOn ? 'Slideshow: On' : 'Slideshow: Off';
  btn.classList.toggle('active-toggle', sync.slideshowOn);
}

document.getElementById('uploadBtn').addEventListener('click', () => {
  document.getElementById('fileInput').click();
});
document.getElementById('fileInput').addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  let remaining = files.length;
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      local.bgImages.push(ev.target.result);
      remaining--;
      if (remaining === 0) {
        local.bgSingle = null;
        setBackgroundImage(local.bgImages[0]);
        if (sync.slideshowOn) startSlideshow();
        saveLocal();
      }
    };
    reader.readAsDataURL(file);
  });
});
document.getElementById('urlBtn').addEventListener('click', () => {
  const url = document.getElementById('urlInput').value.trim();
  if (!url) return;
  local.bgSingle = url;
  local.bgImages = [];
  stopSlideshow();
  sync.slideshowOn = false;
  refreshSlideshowBtn();
  setBackgroundImage(url);
  saveLocal(); saveSync();
});
document.getElementById('clearBgBtn').addEventListener('click', () => {
  local.bgImages = [];
  local.bgSingle = null;
  stopSlideshow();
  sync.slideshowOn = false;
  refreshSlideshowBtn();
  setBackgroundImage(null);
  saveLocal(); saveSync();
});
document.getElementById('slideshowBtn').addEventListener('click', () => {
  if (local.bgImages.length < 2) {
    alert('Upload at least 2 background images to start a slideshow.');
    return;
  }
  sync.slideshowOn = !sync.slideshowOn;
  refreshSlideshowBtn();
  if (sync.slideshowOn) startSlideshow(); else stopSlideshow();
  saveSync();
});

accentPicker.addEventListener('input', (e) => {
  sync.accent = e.target.value;
  applyTheme();
  saveSync();
});
modeBtn.addEventListener('click', () => {
  sync.mode = sync.mode === 'light' ? 'dark' : 'light';
  applyTheme();
  saveSync();
});

/* ══════ CALENDAR ══════ */
function iconFor(s) { if (s == 1) return '···'; if (s == 2) return '✓'; return ''; }

function updateGauge() {
  const cleared = Object.values(local.marks).filter(v => v === 2).length;
  const pct = Math.round((cleared / TOTAL_DAYS) * 100);
  gaugeFill.style.width = pct + '%';
  gaugeText.textContent = `${cleared} / ${TOTAL_DAYS} cleared`;
}

function buildCalendar() {
  calendarRoot.innerHTML = '';
  PHASES.forEach(phase => {
    const section = document.createElement('div');
    section.className = 'cal-phase';
    if (local.phaseCollapsed[phase.name]) section.classList.add('collapsed');

    const banner = document.createElement('div');
    banner.className = 'cal-phase-banner';
    banner.innerHTML = `<h2>${phase.name}</h2><span class="range">${phase.range}</span><span class="cal-phase-toggle">▾</span>`;
    banner.addEventListener('click', () => {
      const collapsed = section.classList.toggle('collapsed');
      local.phaseCollapsed[phase.name] = collapsed;
      saveLocal();
    });
    section.appendChild(banner);

    const collapseWrap = document.createElement('div');
    collapseWrap.className = 'cal-phase-collapse';
    const inner = document.createElement('div');
    inner.className = 'cal-phase-inner';

    const grid = document.createElement('div');
    grid.className = 'day-grid';
    let posInPhase = 0;
    for (let d = phase.start; d <= phase.end; d++) {
      const card = document.createElement('div');
      card.className = 'day-card day-card-in';
      card.style.animationDelay = `${(posInPhase % 14) * 0.025}s`;
      card.dataset.state = local.marks[d] || 0;
      posInPhase++;

      const head = document.createElement('div');
      head.className = 'day-card-head';
      head.innerHTML = `<span class="num">Day ${d}</span><span class="icon">${iconFor(local.marks[d] || 0)}</span>`;
      head.addEventListener('click', () => {
        const next = ((local.marks[d] || 0) + 1) % 3;
        local.marks[d] = next;
        card.dataset.state = next;
        head.querySelector('.icon').textContent = iconFor(next);
        updateGauge();
        saveLocal();

        card.classList.remove('pulse');
        void card.offsetWidth; // restart animation
        card.classList.add('pulse');

        if (next === 2) {
          burstConfetti(head);
          showDayToast(`Day ${d} cleared 🎉`);
        }
      });
      card.appendChild(head);

      const note = document.createElement('textarea');
      note.className = 'day-note';
      note.placeholder = `Notes for day ${d}...`;
      note.value = local.notes[d] || '';
      let noteTimer;
      note.addEventListener('input', () => {
        local.notes[d] = note.value;
        clearTimeout(noteTimer);
        noteTimer = setTimeout(saveLocal, 500);
      });
      card.appendChild(note);

      grid.appendChild(card);
    }
    inner.appendChild(grid);
    collapseWrap.appendChild(inner);
    section.appendChild(collapseWrap);
    calendarRoot.appendChild(section);
  });
  updateGauge();
}

/* ---- Small delight effects ---- */
function burstConfetti(anchorEl) {
  const rect = anchorEl.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const count = 8;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'confetti-particle';
    const angle = (Math.PI * 2 * i) / count;
    const dist = 34 + Math.random() * 18;
    p.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
    p.style.position = 'fixed';
    p.style.left = originX + 'px';
    p.style.top = originY + 'px';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 650);
  }
}

let dayToastTimer;
function showDayToast(message) {
  let toast = document.getElementById('dayToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'dayToast';
    toast.className = 'day-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(dayToastTimer);
  dayToastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

document.getElementById('clearMarksBtn').addEventListener('click', () => {
  if (!confirm('Clear all 365 day marks and notes? This cannot be undone.')) return;
  local.marks = {};
  local.notes = {};
  saveLocal();
  buildCalendar();
});

/* ══════ COLLAPSIBLE WIDGETS ══════ */
function applyCollapsedStates() {
  document.querySelectorAll('.panel[data-widget]').forEach(panel => {
    const key = panel.dataset.widget;
    panel.classList.toggle('collapsed', !!sync.collapsed[key]);
  });
}
function wireCollapseToggles() {
  document.querySelectorAll('.panel[data-widget] > .panel-head > .panel-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const panel = btn.closest('.panel');
      const key = panel.dataset.widget;
      const collapsed = panel.classList.toggle('collapsed');
      sync.collapsed[key] = collapsed;
      saveSync();
    });
  });
}
document.getElementById('collapseAllBtn').addEventListener('click', () => {
  document.querySelectorAll('.panel[data-widget]').forEach(panel => {
    panel.classList.add('collapsed');
    sync.collapsed[panel.dataset.widget] = true;
  });
  saveSync();
});
document.getElementById('expandAllBtn').addEventListener('click', () => {
  document.querySelectorAll('.panel[data-widget]').forEach(panel => {
    panel.classList.remove('collapsed');
    sync.collapsed[panel.dataset.widget] = false;
  });
  saveSync();
});

/* ══════ QUICK LINK ICONS (add / edit / delete) ══════ */
function buildIcons() {
  iconsGrid.innerHTML = '';
  sync.icons.forEach((icon, idx) => {
    const tile = document.createElement('a');
    tile.className = 'icon-tile';
    tile.href = icon.url;
    tile.target = '_blank';
    tile.rel = 'noopener noreferrer';
    tile.innerHTML = `
      <span class="icon-edit" data-idx="${idx}">✎</span>
      <span class="icon-remove" data-idx="${idx}">✕</span>
      <span class="icon-circle">${icon.glyph || icon.name.charAt(0).toUpperCase()}</span>
      <span class="icon-name">${icon.name}</span>`;
    tile.querySelector('.icon-remove').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      sync.icons.splice(idx, 1);
      buildIcons(); saveSync();
    });
    tile.querySelector('.icon-edit').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const newName = prompt('Edit name:', icon.name);
      if (newName === null) return;
      let newUrl = prompt('Edit URL:', icon.url);
      if (newUrl === null) return;
      if (!/^https?:\/\//i.test(newUrl)) newUrl = 'https://' + newUrl;
      sync.icons[idx] = { name: newName, url: newUrl, glyph: newName.charAt(0).toUpperCase() };
      buildIcons(); saveSync();
    });
    iconsGrid.appendChild(tile);
  });

  const addTile = document.createElement('div');
  addTile.className = 'icon-tile add-tile';
  addTile.innerHTML = `<span class="icon-circle">+</span><span class="icon-name">Add link</span>`;
  addTile.addEventListener('click', () => {
    const name = prompt('Name for this shortcut (e.g. Spotify):');
    if (!name) return;
    let url = prompt('URL (e.g. https://spotify.com):');
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    sync.icons.push({ name, url, glyph: name.charAt(0).toUpperCase() });
    buildIcons(); saveSync();
  });
  iconsGrid.appendChild(addTile);
}

/* ══════ SEARCH (multiple engines) ══════ */
const engineToggle = document.getElementById('engineToggle');
function applyEngineLabel() {
  engineToggle.textContent = ENGINES[sync.searchEngineIdx].label;
  engineToggle.title = `Switch search engine (currently ${ENGINES[sync.searchEngineIdx].name})`;
}
engineToggle.addEventListener('click', () => {
  sync.searchEngineIdx = (sync.searchEngineIdx + 1) % ENGINES.length;
  applyEngineLabel();
  saveSync();
});
document.getElementById('searchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = document.getElementById('searchInput').value.trim();
  if (!q) return;
  window.open(ENGINES[sync.searchEngineIdx].build(q), '_blank');
});

/* ══════ DAILY QUOTE ══════ */
function dayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}
function showQuote(idx) {
  sync.quoteIdx = idx;
  document.getElementById('quoteText').textContent = `"${QUOTES[idx]}"`;
}
document.getElementById('quoteShuffleBtn').addEventListener('click', () => {
  let idx;
  do { idx = Math.floor(Math.random() * QUOTES.length); } while (idx === sync.quoteIdx && QUOTES.length > 1);
  showQuote(idx);
  saveSync();
});

/* ══════ TO-DO LIST ══════ */
const todoList = document.getElementById('todoList');
function buildTodos() {
  todoList.innerHTML = '';
  sync.todos.forEach((todo, idx) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '');
    li.innerHTML = `
      <input type="checkbox" ${todo.done ? 'checked' : ''} data-idx="${idx}">
      <span class="todo-text">${todo.text}</span>
      <button class="todo-del" data-idx="${idx}">✕</button>`;
    li.querySelector('input').addEventListener('change', (e) => {
      sync.todos[idx].done = e.target.checked;
      buildTodos(); saveSync();
    });
    li.querySelector('.todo-del').addEventListener('click', () => {
      sync.todos.splice(idx, 1);
      buildTodos(); saveSync();
    });
    todoList.appendChild(li);
  });
}
document.getElementById('todoForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('todoInput');
  const text = input.value.trim();
  if (!text) return;
  sync.todos.push({ text, done: false });
  input.value = '';
  buildTodos(); saveSync();
});

/* ══════ POMODORO TIMER ══════ */
const pomoModeEl  = document.getElementById('pomoMode');
const pomoTimeEl  = document.getElementById('pomoTime');
const pomoWorkInput  = document.getElementById('pomoWorkInput');
const pomoBreakInput = document.getElementById('pomoBreakInput');

let pomoSecondsLeft = sync.pomoWork * 60;
let pomoRunning = false;
let pomoOnBreak = false;
let pomoInterval = null;

function pomoFormat(s) {
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${m}:${sec}`;
}
function pomoRender() {
  pomoTimeEl.textContent = pomoFormat(Math.max(0, pomoSecondsLeft));
  pomoModeEl.textContent = pomoOnBreak ? 'BREAK' : 'FOCUS';
}
function pomoBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 660;
    osc.connect(gain); gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (e) { /* ignore */ }
}
function pomoTick() {
  pomoSecondsLeft--;
  if (pomoSecondsLeft <= 0) {
    pomoBeep();
    pomoOnBreak = !pomoOnBreak;
    pomoSecondsLeft = (pomoOnBreak ? sync.pomoBreak : sync.pomoWork) * 60;
  }
  pomoRender();
}
document.getElementById('pomoStartBtn').addEventListener('click', () => {
  if (pomoRunning) return;
  pomoRunning = true;
  pomoInterval = setInterval(pomoTick, 1000);
});
document.getElementById('pomoPauseBtn').addEventListener('click', () => {
  pomoRunning = false;
  clearInterval(pomoInterval);
});
document.getElementById('pomoResetBtn').addEventListener('click', () => {
  pomoRunning = false;
  pomoOnBreak = false;
  clearInterval(pomoInterval);
  pomoSecondsLeft = sync.pomoWork * 60;
  pomoRender();
});
pomoWorkInput.addEventListener('change', (e) => {
  sync.pomoWork = Math.max(1, parseInt(e.target.value) || 25);
  if (!pomoOnBreak && !pomoRunning) pomoSecondsLeft = sync.pomoWork * 60;
  pomoRender(); saveSync();
});
pomoBreakInput.addEventListener('change', (e) => {
  sync.pomoBreak = Math.max(1, parseInt(e.target.value) || 5);
  if (pomoOnBreak && !pomoRunning) pomoSecondsLeft = sync.pomoBreak * 60;
  pomoRender(); saveSync();
});

/* ══════ WEATHER (Open-Meteo, no API key) ══════ */
const WEATHER_CODES = {
  0: "Clear sky", 1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Freezing fog",
  51: "Light drizzle", 53: "Drizzle", 55: "Dense drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain",
  71: "Light snow", 73: "Snow", 75: "Heavy snow",
  80: "Rain showers", 81: "Rain showers", 82: "Violent showers",
  95: "Thunderstorm", 96: "Thunderstorm w/ hail", 99: "Severe thunderstorm"
};
function weatherDesc(code) { return WEATHER_CODES[code] || "Weather unknown"; }

async function fetchWeather(lat, lon) {
  const weatherBody = document.getElementById('weatherBody');
  weatherBody.innerHTML = `<span class="weather-desc">Loading...</span>`;
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius`);
    const data = await res.json();
    const cw = data.current_weather;
    let place = "Your location";
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&count=1`);
      const geoData = await geoRes.json();
      if (geoData.results && geoData.results[0]) {
        place = `${geoData.results[0].name}${geoData.results[0].country_code ? ', ' + geoData.results[0].country_code : ''}`;
      }
    } catch (e) { /* keep generic place label */ }

    weatherBody.innerHTML = `
      <div class="weather-temp">${Math.round(cw.temperature)}°C</div>
      <div class="weather-desc">${weatherDesc(cw.weathercode)} · wind ${Math.round(cw.windspeed)} km/h</div>
      <div class="weather-place">${place}</div>`;
  } catch (e) {
    weatherBody.innerHTML = `<span class="weather-desc">Couldn't load weather.</span>`;
  }
}
document.getElementById('weatherLocBtn').addEventListener('click', () => {
  if (!navigator.geolocation) {
    document.getElementById('weatherBody').innerHTML = `<span class="weather-desc">Geolocation not supported.</span>`;
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
    () => { document.getElementById('weatherBody').innerHTML = `<span class="weather-desc">Location permission denied.</span>`; }
  );
});

/* ══════ SCRATCHPAD ══════ */
const scratchpadEl = document.getElementById('scratchpad');
let scratchTimer;
scratchpadEl.addEventListener('input', () => {
  sync.scratchpad = scratchpadEl.value;
  clearTimeout(scratchTimer);
  scratchTimer = setTimeout(saveSync, 600);
});

/* ══════ CLOCK ══════ */
function tickClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  document.getElementById('clockTime').textContent = `${h}:${m}:${s}`;
  const dateStr = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  document.getElementById('clockDate').textContent = dateStr.toUpperCase();
}
tickClock();
setInterval(tickClock, 1000);

/* ══════ STOPWATCH ══════ */
const swTimeEl = document.getElementById('swTime');
let swElapsed = 0, swStartedAt = null, swInterval = null;
function formatSw(ms) {
  const t = Math.floor(ms);
  const h = String(Math.floor(t / 3600000)).padStart(2, '0');
  const m = String(Math.floor((t % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((t % 60000) / 1000)).padStart(2, '0');
  const d = Math.floor((t % 1000) / 100);
  return `${h}:${m}:${s}.${d}`;
}
function renderSw() {
  const current = swStartedAt ? swElapsed + (Date.now() - swStartedAt) : swElapsed;
  swTimeEl.textContent = formatSw(current);
}
document.getElementById('swStartBtn').addEventListener('click', () => {
  if (swStartedAt) return;
  swStartedAt = Date.now();
  swInterval = setInterval(renderSw, 100);
});
document.getElementById('swPauseBtn').addEventListener('click', () => {
  if (!swStartedAt) return;
  swElapsed += Date.now() - swStartedAt;
  swStartedAt = null;
  clearInterval(swInterval);
  renderSw();
});
document.getElementById('swResetBtn').addEventListener('click', () => {
  swElapsed = 0; swStartedAt = null;
  clearInterval(swInterval);
  renderSw();
});

/* ══════ VIDEO PLAYER ══════ */
function youTubeId(url) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}
function loadVideo(url) {
  const frame = document.getElementById('videoFrame');
  if (!url) { frame.innerHTML = `<span class="media-placeholder">No video loaded</span>`; return; }
  const ytId = youTubeId(url);
  if (ytId) {
    frame.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  } else {
    frame.innerHTML = `<video src="${url}" controls></video>`;
  }
}
document.getElementById('videoLoadBtn').addEventListener('click', () => {
  const url = document.getElementById('videoUrlInput').value.trim();
  if (!url) return;
  local.lastVideoUrl = url;
  loadVideo(url);
  saveLocal();
});

/* ══════ SPOTIFY PLAYER ══════ */
function spotifyEmbedUrl(url) {
  try {
    const u = new URL(url);
    if (!u.hostname.includes('spotify.com')) return null;
    const parts = u.pathname.split('/').filter(Boolean); // [type, id]
    if (parts.length < 2) return null;
    return `https://open.spotify.com/embed/${parts[0]}/${parts[1]}`;
  } catch { return null; }
}
function loadSpotify(url) {
  const frame = document.getElementById('spotifyFrame');
  const embed = spotifyEmbedUrl(url);
  if (!embed) {
    frame.innerHTML = `<span class="media-placeholder">Paste a valid open.spotify.com link</span>`;
    return;
  }
  frame.innerHTML = `<iframe src="${embed}" allow="encrypted-media; autoplay; clipboard-write; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
}
document.getElementById('spotifyLoadBtn').addEventListener('click', () => {
  const url = document.getElementById('spotifyUrlInput').value.trim();
  if (!url) return;
  local.lastSpotifyUrl = url;
  loadSpotify(url);
  saveLocal();
});

/* ══════ RIPPLE EFFECT (all buttons) ══════ */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement('span');
  const size = Math.max(rect.width, rect.height);
  ripple.className = 'ripple';
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

/* ══════ BOOT ══════ */
loadAll(() => {
  applyTheme();
  applyBackground();
  refreshSlideshowBtn();
  if (sync.slideshowOn) startSlideshow();

  buildCalendar();
  buildIcons();
  buildTodos();
  applyEngineLabel();
  applyCollapsedStates();
  wireCollapseToggles();

  const idx = (sync.quoteIdx !== null && sync.quoteIdx < QUOTES.length) ? sync.quoteIdx : (dayOfYear() % QUOTES.length);
  showQuote(idx);

  pomoWorkInput.value = sync.pomoWork;
  pomoBreakInput.value = sync.pomoBreak;
  pomoSecondsLeft = sync.pomoWork * 60;
  pomoRender();

  scratchpadEl.value = sync.scratchpad || '';

  if (local.lastVideoUrl) {
    document.getElementById('videoUrlInput').value = local.lastVideoUrl;
    loadVideo(local.lastVideoUrl);
  }
  if (local.lastSpotifyUrl) {
    document.getElementById('spotifyUrlInput').value = local.lastSpotifyUrl;
    loadSpotify(local.lastSpotifyUrl);
  }
});
