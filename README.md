# DayTrack

A mobile-first, dark-mode personal productivity Progressive Web App (PWA) for organizing your daily tasks, habits, Naira (`₦`) expenses, and notes — built with React, Vite, and Vanilla CSS, with automatic local persistence.

## Features

- **Dashboard**: Daily greeting, today's date, combined daily progress ring, completed/pending task stats, weekly habit consistency, remaining balance (`₦`), quick-complete priority tasks, today's habits check-in, and pinned note preview.
- **Task Manager**: Create, edit, delete (with Undo), and complete tasks with priorities (`High`, `Medium`, `Low`), deadlines (date + optional time), search, and filters (`All`, `Today`, `Pending`, `Done`).
- **Habit Tracker**: Create, edit, delete habits with custom accent colours, daily check-ins, interactive 7-day consistency grid, streak tracking, and overall weekly consistency progress.
- **Expense Tracker (`₦`)**: Record income and expenses, categorise transactions, view remaining balance (with privacy eye-toggle), inspect spending breakdown by category, and filter by month or all-time.
- **Notes**: Write, edit, delete (with Undo), pin/unpin, search, and organise notes by category tags with list/grid layout switching.
- **Offline-Ready PWA**: Includes web app manifest, maskable Android icons, quick home-screen shortcuts, service worker caching, and JSON export/import backup inside Settings.

## Running Locally

```bash
npm install
npm run dev
```

To build for production and preview:

```bash
npm run build
npm run preview
```

## Installing on Android

Host the contents of `dist/` over HTTPS (for example on Netlify, Vercel, Cloudflare Pages, or GitHub Pages), open the link in Chrome on Android, then tap **⋮ → Install app** (or **Add to Home screen**). DayTrack also includes an in-app install button inside **Settings** when supported by your browser.

## Project Structure

- `src/styles/` — Design tokens, global mobile shell, component styles, and view styles
- `src/data/` — Shared constants and starter seed data
- `src/utils/` — Naira formatter, date/deadline helpers, streaks, and ID generator
- `src/store/` — `localStorage`-backed React Context store (`useDayTrackStore.jsx`)
- `src/components/` — Bottom navigation, bottom sheet modal, progress ring, toast, empty state, and settings sheet
- `src/views/` — `DashboardView`, `TasksView`, `HabitsView`, `ExpensesView`, and `NotesView`
- `public/` — `manifest.json`, `sw.js`, and PWA icons
