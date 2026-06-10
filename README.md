# Mentorship Register — GD & Mock Interview Tracker

A React (Vite) app for the mentor–mentee committee to track group discussions,
mock interviews, CV reviews and HR-blank sessions. Mentors and mentees carry
Name, Roll No. and Specialisation. Data persists in the browser (localStorage).

## Run it locally

1. Install Node.js (v18+) from https://nodejs.org if you don't have it.
2. Open this folder in VS Code, then in the terminal:

```bash
npm install
npm run dev
```

3. Open the URL Vite prints (usually http://localhost:5173).
4. Click "Load sample data" to see the dashboard populated.

## Build for deployment

```bash
npm run build
```

The production files land in `dist/` — drop them on Vercel/Netlify or any static host.

## Project structure

```
src/
  data.js                  storage, stats, CSV export, seed data
  App.jsx                  state + actions, tabs, toast
  components/
    Dashboard.jsx          stat cards, mentor ledger, mentee coverage
    LogSession.jsx         session logging form (GD multi-participant)
    People.jsx             add mentors/mentees + allocations
    History.jsx            full session log
  styles.css               design system
```

## Notes

- "Idle" = mentor has no session logged in the last 10 days (change IDLE_DAYS in src/data.js).
- A GD credits the conducting mentor once and every selected mentee as an attendee.
- Data lives in each browser. To share one live database across the committee,
  swap the functions in src/data.js for Supabase/Firebase calls — the UI won't need to change.
