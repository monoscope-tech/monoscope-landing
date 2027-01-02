// Passes website activity to our own GTM system. The browser only calls this after the
// consent gate (components/signal.liquid). The visitor's IP address is never forwarded:
// only the country and network name that Cloudflare derives from it.
const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless/i;

export async function onRequestPost({ request, env, waitUntil }) {
  const done = new Response(null, { status: 204 });
  const origin = request.headers.get('origin');
  if (!env.SIGNAL_URL || !env.SIGNAL_SECRET || origin !== new URL(request.url).origin
    || BOT.test(request.headers.get('user-agent') || '')) return done;
  const body = await request.text();
  if (body.length > 2000) return done;
  let hit;
  try { hit = JSON.parse(body); } catch { return done; }
  const { visitor, kind, path, detail, email } = hit || {};
  const country = request.cf?.country, network = request.cf?.asOrganization;
  waitUntil(fetch(env.SIGNAL_URL, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.SIGNAL_SECRET}`, 'content-type': 'application/json' },
    body: JSON.stringify({ visitor, kind, path, detail, email, country, network }),
  }).then(r => r.ok || console.log('signal refused', r.status), e => console.log('signal failed', e.message)));
  return done;
}
