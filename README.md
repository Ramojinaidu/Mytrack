# PulseBoard — Modular Todoist & Muscle-Based Workout Tracker

An offline-first, mobile-friendly personal productivity and fitness web application built with vanilla **HTML5, CSS3, and ES6+ JavaScript modules** — zero frameworks, zero bundlers, and zero external runtime dependencies.

Styled with a **Dark Neo-Brutalist Pastel** UI (`#181818` dot-grid canvas, `2px solid #000` borders, `4px 4px 0 #000` hard offset shadows, pastel cards with `#111111` ink text) and strictly relative paths for seamless **GitHub Pages** deployment.

---

## Features

- **Insights Dashboard (`#insights`):** Date Navigator bar, 3-column pastel KPI strip (**Done %**, **Focus / Lift Time**, **Free Time**), interactive 7-day **Weekly Completion** bar chart with `BEST` badge, and **Categories** progress breakdown.
- **Todoist Task Tracking (`#tasks`):** Priority tags (`P1`–`P4`), category chips, filter tabs, optimistic completion toggles, and **Todoist REST API v2** sync with seamless **Offline/Local Mode** fallback.
- **Muscle-Based Workout Cards (`#workouts`):** Interactive **Push**, **Pull**, **Legs**, and **Core** cards with inline set/rep/weight logging, last-session **progressive overload** comparison (`↑ PR!`), and an inline countdown **rest timer**.
- **Universal Quick-Add (`+`):** Bottom-sheet modal to capture either a Task or a custom Exercise into any split.
- **Backup & Config:** Locally stored Todoist API token, `kg`/`lb` weight unit toggle, daily awake/focus settings, JSON export/import backup, and demo data reset.
- **Installable PWA:** Relative `manifest.json`, SVG icons, and offline-first `sw.js` app shell caching.

---

## 6-Phase Implementation Roadmap

- [x] **Phase 1 — App Shell, Design System & PWA Foundation**
  - `index.html`, `manifest.json`, `sw.js`, `.nojekyll`, `.github/workflows/deploy.yml`, `assets/icons/*`, `css/*`
- [x] **Phase 2 — Reactive Store, Utilities & Domain Services**
  - `js/utils/dateUtils.js`, `js/utils/domUtils.js`, `js/store.js`, `js/services/workoutData.js`, `js/services/todoistApi.js`
- [x] **Phase 3 — Header, Date Navigator & Insights Dashboard**
  - `js/components/header.js`, `js/components/kpiStrip.js`, `js/components/weeklyChart.js`, `js/components/categoriesCard.js`
- [x] **Phase 4 — Todoist Task List View & Sync Integration**
  - `js/components/taskList.js`
- [x] **Phase 5 — Muscle-Group Workout Cards & Rest Timer**
  - `js/components/workoutCards.js`
- [x] **Phase 6 — Quick-Add Modal, Settings/Backup, Router & Verification**
  - `js/components/quickAddModal.js`, `js/components/settingsModal.js`, `js/app.js`

---

## Local Development

No install or build step required. Serve the directory with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## Connecting Todoist (Optional)

1. Tap **Config** in the bottom navigation bar.
2. Paste your personal **Todoist REST API v2 token** (stored strictly in your browser's `localStorage`).
3. Tap **Save Settings**, then tap **Sync** on the Tasks view.

Without a token, PulseBoard runs seamlessly in **Local Mode** with full persistence.

---

## GitHub Pages Deployment

The included `.github/workflows/deploy.yml` automatically deploys pushes on `main` to GitHub Pages. Enable **Pages → Source: GitHub Actions** in your repository settings.