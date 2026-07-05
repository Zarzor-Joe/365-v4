# 365-Day Calendar (v4)

A Chrome new-tab replacement built around a full-year progress calendar, with a rich set of transitions and micro-animations layered across every widget.

---

## ✨ Features

- 🗓️ **365-day calendar** across 4 seasonal quarters (Winter/Spring/Summer/Autumn), click-to-cycle status (not started → in progress → cleared), with a notes box on every day
- ✅ To-Do list with add / check-off / delete
- 🍅 Pomodoro timer with adjustable focus/break lengths and a completion chime
- 🌤️ Weather widget (Open-Meteo, no API key needed — uses your browser location)
- 🔗 Customizable quick links — add, edit, and delete your own shortcuts
- 🔍 Multiple search engines (Google, Bing, DuckDuckGo, YouTube) — click the letter badge to cycle
- 📝 Scratchpad notes widget (separate from the day-by-day calendar notes)
- 💬 Daily quote, changes automatically each day (or shuffle manually)
- 🖼️ Background slideshow — upload multiple images and they'll rotate automatically, now with a smooth crossfade
- 🎵 Spotify mini-player — paste any track/playlist/album link to embed and play it
- 🎬 Video player — paste a YouTube link or a direct video file URL to play it in a small resizable window
- ⏱️ Stopwatch
- 🕒 Live clock & date
- 🎨 Theme color picker + light/dark mode
- ↕️ Collapse/expand any widget with one click — plus "Collapse All" / "Expand All" — and each calendar quarter can be minimized too
- ☁️ Settings sync across your signed-in Chrome devices (see note below)

---

## 🎬 Animations & transitions (new in v4)

- **Staggered page load** — every section fades and rises into place in sequence when a new tab opens
- **Day cards** — cascade in with a wave effect when a quarter expands; pulse when you click them; a small confetti burst + toast ("Day cleared 🎉") when you mark a day complete
- **Buttons** — ripple on press, subtle squash on click
- **Quick links** — lift and tilt on hover
- **Search bar** — glows on focus
- **Progress gauge** — a light shimmer sweeps continuously across the filled bar
- **Background slideshow** — images now crossfade instead of cutting instantly
- **Collapse/expand** — springy chevron rotation, content eases open/closed
- **Mode toggle** — icon does a full flourish-spin on click
- Respects `prefers-reduced-motion` — if that's on in your OS, all animations shorten to near-instant automatically

---

## 🚀 Installation

1. Unzip this folder.
2. Open Chrome → `chrome://extensions`.
3. Enable **Developer Mode**.
4. Click **Load unpacked** → select this folder.
5. Open a new tab.

---

## ☁️ About "Chrome Sync"

Settings that are small (theme color, mode, to-do list, scratchpad, quick links, Pomodoro lengths, search engine choice, daily quote) are stored with `chrome.storage.sync`, so they follow you to any Chrome you're signed into.

Your **365-day calendar marks/notes** and **background images** are stored with `chrome.storage.local` instead — Chrome's sync storage has a very small size cap (100KB total), and daily notes plus photos would blow past that instantly. These stay on the device you're using.

---

## 🌤️ Weather

Uses the free [Open-Meteo](https://open-meteo.com) API — no signup, no API key. Click "Use my location" and allow the browser's location prompt.

## 🎵 Spotify

This is an embedded player for any public Spotify link (paste a track, album, or playlist URL from Spotify). It is **not** connected to your Spotify account, so it can't show "what you're currently playing elsewhere" — that requires Spotify's OAuth login, which isn't included here. You can, however, play full tracks directly inside the widget if you have Spotify Premium (or 30-second previews without it).

## 🎬 Video Player

Paste a YouTube link (any format) or a direct link to a video file (`.mp4`, `.webm`, etc.) and click Load. The player window is resizable — drag its bottom-right corner.

---

## 🛠 Technologies

- HTML / CSS / JavaScript
- Chrome Extension Manifest V3
- `chrome.storage.sync` + `chrome.storage.local`
- [Open-Meteo](https://open-meteo.com) weather API

---

## License

MIT
