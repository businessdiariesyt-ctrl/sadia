# CLAUDE.md — sadia

A small birthday website for Sadia: a birthday greeting, a gift page with a YouTube playlist, then a glass card asking "Will you be my best friend forever?" with a Yes button and a runaway No button.

## Stack (from Zahin, 2026-12-12)

- **GitHub:** https://github.com/businessdiariesyt-ctrl/sadia (public, branch `main`). This folder is the git repo.
- **Vercel:** hosts the static `index.html` plus one serverless function, `api/track.js` (CommonJS, no dependencies, no build step). Needs the env vars `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set in Vercel. Never put the service key in the code.
- **Supabase:** stores every click in `click_events` (schema in `supabase/schema.sql`, RLS on with no policies, so only the service key can write). `click_summary` is a per-button totals view. README.md has the setup steps and count queries.
- **Click tracking** in `index.html`: `track(event, label)` posts to `/api/track` with sendBeacon. Events: `page_view`, `click` (every click; label from the element's `data-track`, or `background`), and `no_dodge` (fired in `moveNo`). It is skipped on `file://`. When adding a new button or link, give it a `data-track="name"`.

## Layout

- `index.html` — the whole site, single self-contained file (embedded CSS/JS, no build step). Open it directly in a browser.
- `api/track.js`, `supabase/schema.sql`, `README.md`, `.gitignore` — see Stack above.
- The pages are steps inside one card, switched by `data-step` on `<main class="card">`: `birthday` → `gift` → `question` → `done`.
  1. "Happy Birthday Sadia!" + "Forever ton tonaton kochi" + button "Give me my birthday gift 🎁".
  2. "If I could I would give the whole world to you right now but I cannot so here goes…" + "Exactly 28 songs for the kochi kochi ku" (medium size, pink) + "Remember the good old days and look out for better days, inshaAllah." + playlist card + button "Thanks for the gift, take me to the main page".
  3. "Hey Sadia, Will you be my best friend forever?" with Yes and the runaway No.
  4. "Best friends forever" after Yes, with a green "Whatsapp your new friend" button linking to `https://wa.me/8801763341155` (Zahin's own number, added at their request 2026-12-12; wa.me needs digits only, no + or brackets).
- **Playlist link:** `const PLAYLIST_URL` near the top of the `<script>` (set 2026-12-12 to the URL Zahin gave). If it's ever emptied, clicking the playlist card shows "The playlist is still being made" instead of opening anything.
- **Mobile:** the page scrolls vertically if a step is taller than the screen (never sideways). There are breakpoints at ≤480px (tighter card, full-width step buttons), ≤350px, and short landscape screens, and hover effects are turned off on touch screens.

## Notes

- Visual style follows the "Dreamy" button theme from nododger.com/create/dreamy (2026-12-12): pink gradient Yes pill, frosted white No pill, glass card on a pink-to-lavender gradient, Clash Display + General Sans (Fontshare) and Caveat (Google Fonts).
- The No button (rules from Zahin, 2026-12-12):
  - Moves only when the cursor actually lands on it (`pointerenter`), when it's tapped, or on keyboard Enter/Space. No "nearby" trigger: Zahin wants it to move only when they go to click it.
  - Always stays inside the card (the card grows taller on the first escape to give it room).
  - Its text changes on every move, cycling: "Keno? ami muslim dekhe" → "Keno? ami toh bhalo adorsho chele" → "Go wear some full pants" → "Yes dao bandhobi" → "Ektu body language use kore yes ta dao".
  - About 35% of moves (after the first) it drops to the bottom of the card with gravity and bounces; otherwise it glides to a random spot with a slight tilt, like the reference.
  - Yes grows a little each time (capped at 1.4x). The line under the heading stays "Choose wisely ✨"; the escape counter ("No has escaped N times") was removed at Zahin's request (2026-12-12).
- Pressing Yes shows a "Best friends forever" success state with a heart burst.
