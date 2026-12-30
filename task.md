# Tasks

- [x] Create `Mytrack` repository
- [x] Add `README.md`
- [x] Add `task.md`
- [x] Add project description and goals

---

# PulseBoard — Modular Todoist & Muscle-Based Workout Tracker

A modular, offline-first, mobile-friendly personal productivity and fitness web application built with vanilla **HTML5, CSS3, and ES6+ JavaScript** (no frameworks or build tools). Combines **Todoist task tracking** with **muscle-group workout cards** inside a **Dark Neo-Brutalist Pastel** interface, ready to publish on **GitHub Pages**.

---

## 1. Visual Design System

The UI follows a **Dark Neo-Brutalist Pastel** aesthetic:

### Color Palette (CSS Custom Properties)
- **Canvas Background:** `#181818` with a subtle `radial-gradient` dot-grid pattern (`#2A2A2A`, `1px` dots, `20px` spacing).
- **Surface Dark (Nav / Inputs):** `#222222`
- **Hard Border & Shadow:** `#000000` (`2px solid #000` borders, `4px 4px 0px #000` hard offset shadows, `10px`–`12px` border-radius).
- **Pastel Card Accents (with `#111111` ink text):**
  - `--pastel-blue: #9EE7FF` (Task Completion / Pull)
  - `--pastel-lime: #B9F66B` (Focus / Workout Time / Push)
  - `--pastel-peach: #FFB894` (Free Time / Recovery / Legs)
  - `--pastel-cream: #FFF8DC` (Weekly Analytics / Charts)
  - `--pastel-pink: #F792C2` (Primary CTA `+` button & Active Tab)
  - `--pastel-yellow: #FFE959` (Badges / Personal Bests / Core)
  - `--pastel-lavender: #E0D4FC` (Categories / Secondary Cards)

### Typography
- **Display / Headings:** Geometric Sans-Serif (`Space Grotesk` or `Inter`, bold).
- **Labels, Dates & Metrics:** Monospace (`JetBrains Mono` or `0xProto`, uppercase tracking for labels, tabular numerals for stats).

---

## 2. Mobile & Phone Compatibility Requirements

- **Dynamic Viewport & Safe Areas:** Use `min-height: 100dvh`, `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">`, and `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` padding so notches and gesture bars never obscure the header or bottom navigation.
- **Touch Ergonomics:** Minimum `44px × 44px` tap targets, `touch-action: manipulation` (disables double-tap zoom delay), `-webkit-tap-highlight-color: transparent`, and active press states (`translate(2px, 2px)` shadow collapse).
- **No Accidental Zoom:** All `<input>`, `<select>`, and `<textarea>` elements must use `font-size: 16px` or larger on mobile to prevent iOS Safari auto-zoom.
- **Installable PWA:** Include `manifest.json`, app icons, `theme-color` (`#181818`), `apple-mobile-web-app-capable`, and a lightweight `sw.js` service worker so the app installs cleanly to Android and iOS home screens with offline shell caching.
- **Responsive Shell:** Full-bleed mobile layout (`360px`–`480px`), centered `480px` app shell on desktop/tablet with optional wide-screen grid scaling.

---

## 3. Modular File Architecture

All paths must be **relative** (`./css/...`, `./js/...`, `./manifest.json`) so the app works identically on localhost and GitHub Pages subpaths (`https://<username>.github.io/<repo>/`).

```text
/pulseboard
├── .nojekyll                   # Bypass Jekyll processing on GitHub Pages
├── .github/
│   └── workflows/
│       └── deploy.yml          # Automated GitHub Pages deployment workflow
├── index.html                  # App shell, PWA meta tags, semantic landmarks
├── manifest.json               # Web App Manifest (Add to Home Screen)
├── sw.js                       # Offline-first service worker (relative cache paths)
├── README.md                   # Project specification & phase-wise roadmap
├── assets/
│   └── icons/                  # PWA SVG/PNG icons (192x192, 512x512)
├── css/
│   ├── tokens.css              # Colors, typography, shadows, spacing
│   ├── base.css                # Reset, dot-grid background, safe-area utilities
│   ├── components.css          # Neo-brutalist cards, buttons, badges, modals
│   └── layout.css              # Header, date bar, grids, bottom nav, mobile breakpoints
└── js/
    ├── app.js                  # Entry point, hash router, SW registration
    ├── store.js                # Reactive state manager + localStorage persistence
    ├── services/
    │   ├── todoistApi.js       # Todoist Unified API v1 wrapper + local fallback
    │   └── workoutData.js      # Default Push/Pull/Legs/Core routines & exercise library
    ├── components/
    │   ├── header.js           # Dynamic header & date navigator
    │   ├── kpiStrip.js         # 3-column pastel metric cards
    │   ├── weeklyChart.js      # 7-day completion bar chart (SVG/CSS)
    │   ├── taskList.js         # Todoist task cards, checkboxes, priority tags
    │   ├── workoutCards.js     # Muscle-group cards + inline set logger & rest timer
    │   └── quickAddModal.js    # Universal `+` bottom-sheet modal (Task or Exercise)
    └── utils/
        ├── dateUtils.js        # Date formatting, week calculation, streaks
        └── domUtils.js         # Safe DOM creation helpers
```

