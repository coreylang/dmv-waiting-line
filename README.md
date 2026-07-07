# DMV Waiting Line — React

A DMV-style waiting-line / queue-management concept. Customers take a numbered ticket
from a **Kiosk**, staff call and serve them from a **Counter Console (Staff)**, and a
public **Display** board shows who is being served — all in one page, three views.

**Entirely client-side. No backend, no database, no accounts, no network calls.** State
lives in `localStorage` and syncs across browser tabs, so you can put the Kiosk, Staff
console, and Display board on three separate screens and they stay in step. This makes it
a perfect fit for static hosting like GitHub Pages.

This is a React port of a single-file vanilla-JS prototype.

## Tech stack

- **React 18** + **Vite** (no router — the three views are toggled by header tabs)
- **Tailwind CSS 3** (proper PostCSS build; component classes live in `src/index.css`)
- State persisted to `localStorage` (`dmv_queue_state_v1`), cross-tab sync via
  `BroadcastChannel` (`dmv_queue`) with a `storage`-event fallback

## Project layout

```
index.html                 — Vite entry; inline pre-paint theme script
src/
  main.jsx                 — React root
  App.jsx                  — view switching + wiring
  config.js                — SERVICES, COUNTERS, storage keys (edit to add services/counters)
  components/               — Header, Kiosk, Staff, Board
  hooks/
    useQueue.js            — state + localStorage + cross-tab sync (the "save() contract")
    useTheme.js            — light/dark (Tailwind `dark` class on <html>)
    useNow.js              — ticking clock / relative wait-label refresh
  lib/
    queue.js               — pure state actions + selectors
    format.js              — ticket-number padding, time/wait formatting
  index.css                — Tailwind layers + @apply component classes
```

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
```

Open the app in two or three tabs (or windows) and switch each to Kiosk / Staff / Display
to see the cross-tab sync.

## Build

```bash
npm run build      # outputs static site to dist/
npm run preview    # serve the built dist/ locally
```

`vite.config.js` sets `base: "./"` (relative asset paths), so the built `dist/` works from
any GitHub Pages path without hard-coding the repository name.

## Deploy to GitHub Pages

A workflow at `.github/workflows/deploy.yml` builds and deploys on every push to `main`.

1. Push this repo to GitHub.
2. In the repo, go to **Settings → Pages → Build and deployment** and set **Source** to
   **GitHub Actions**.
3. Push to `main` (or run the workflow manually). The site publishes to
   `https://<user>.github.io/<repo>/`.

## Adding services or counters

Edit the `SERVICES` and `COUNTERS` arrays in `src/config.js`. The kiosk grid, staff
dropdowns, display board, and ticket numbering all derive from them.
