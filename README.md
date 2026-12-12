# sadia

A small birthday website for Sadia: a birthday greeting, a gift page with a YouTube playlist, then "Will you be my best friend forever?" with a Yes button and a No button that runs away. Every click is counted in Supabase.

**Stack:** static `index.html` (no build step) · Vercel (hosting + one serverless function) · Supabase (click counts) · GitHub (code).

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole site: HTML, CSS and JS in one file |
| `api/track.js` | Vercel function at `POST /api/track` that saves each click to Supabase |
| `supabase/schema.sql` | Creates the `click_events` table and the `click_summary` view |

## Setup (once)

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste everything from [`supabase/schema.sql`](supabase/schema.sql) and press **Run**.
3. Open **Project Settings → API Keys** (or **Data API**) and copy:
   - the **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - the **service_role** secret key

Keep the service_role key secret. It only goes into Vercel, never into the code or GitHub.

### 2. Vercel

1. At [vercel.com](https://vercel.com) choose **Add New → Project** and import this GitHub repo.
2. Framework preset: **Other**. Leave the build and output settings empty.
3. Before deploying, open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | your Project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | your service_role key |

4. Press **Deploy**. Every push to `main` deploys again automatically.

If you add the variables after the first deploy, redeploy (**Deployments → ⋯ → Redeploy**) so the function picks them up.

## Seeing the clicks

In Supabase, open **Table Editor → click_summary** for totals per button, or run these in the **SQL Editor**:

```sql
-- total clicks on the website
select count(*) from click_events where event = 'click';

-- clicks per button
select * from click_summary;

-- how many times someone tried to press No
select count(*) from click_events where event = 'no_dodge';

-- visits (one per browser tab) and clicks per day
select date(created_at) as day,
       count(distinct visit_id) as visits,
       count(*) filter (where event = 'click') as clicks
from click_events group by 1 order by 1 desc;
```

### What gets recorded

| `event` | When |
|---|---|
| `page_view` | the site is opened |
| `click` | any click; `label` says what was clicked (`birthday_gift`, `playlist`, `thanks_gift`, `yes`, `no`, `whatsapp`, or `background` for anywhere else) |
| `no_dodge` | someone went for the No button (hovered onto it or tapped it) and it ran away |

Each row also stores the page they were on (`step`), `mobile`/`tablet`/`desktop`, and a random per-tab `visit_id`. No names, IP addresses or cookies are stored.

## Editing

- **Playlist link:** `const PLAYLIST_URL` near the top of the `<script>` in `index.html`.
- **No button texts:** the `noTexts` list in the same script.
- Opening `index.html` straight from your computer works for checking the design. Clicks are only sent when the site runs on Vercel.
