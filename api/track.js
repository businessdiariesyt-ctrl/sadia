// Vercel serverless function: POST /api/track
// Receives one click/page-view event from index.html and saves it to Supabase.
//
// Needs two environment variables in Vercel (Project → Settings → Environment Variables):
//   SUPABASE_URL               e.g. https://abcdefgh.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY  Supabase → Project Settings → API Keys → service_role (secret)
// The service key stays on the server; it never reaches the browser or GitHub.

const EVENTS = new Set(['page_view', 'click', 'no_dodge']);
const STEPS = new Set(['birthday', 'gift', 'question', 'done']);
const SAFE = /^[a-z0-9_-]{1,64}$/i;

const clean = (value) => (typeof value === 'string' && SAFE.test(value) ? value : null);

function deviceFrom(userAgent = '') {
  if (/iPad|Tablet/i.test(userAgent)) return 'tablet';
  if (/Mobi|Android|iPhone/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('track: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set');
    return res.status(500).json({ error: 'Tracking is not configured' });
  }

  // sendBeacon sends JSON as a Blob; Vercel parses it, but accept a raw string too
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  if (!body || typeof body !== 'object' || !EVENTS.has(body.event)) {
    return res.status(400).json({ error: 'Unknown event' });
  }

  const row = {
    event: body.event,
    label: clean(body.label),
    step: STEPS.has(body.step) ? body.step : null,
    visit_id: clean(body.visit),
    path: typeof body.path === 'string' ? body.path.slice(0, 200) : null,
    device: deviceFrom(req.headers['user-agent']),
  };

  try {
    const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/click_events`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
    });
    if (!response.ok) {
      console.error('track: Supabase rejected the insert', response.status, await response.text());
      return res.status(502).json({ error: 'Could not save the event' });
    }
  } catch (error) {
    console.error('track: could not reach Supabase', error);
    return res.status(502).json({ error: 'Could not save the event' });
  }

  return res.status(204).end();
};
