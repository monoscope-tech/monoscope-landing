// Sends a first-time visitor on an English page to its translation in their language, once.
// The browser's Accept-Language decides; the visitor's country only counts when the browser
// sends no language. A `lang` cookie (set by the language switcher) always wins, so a visitor
// who picks a language, English included, is never redirected again. Bots are never redirected.
const LANGS = ['es', 'pt', 'fr'];
const COUNTRY_LANG = {
  BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', GT: 'es', CU: 'es',
  BO: 'es', DO: 'es', HN: 'es', PY: 'es', SV: 'es', NI: 'es', CR: 'es', PA: 'es', UY: 'es', PR: 'es',
  FR: 'fr', BE: 'fr', LU: 'fr', MC: 'fr', SN: 'fr', CI: 'fr', CM: 'fr', ML: 'fr', BF: 'fr', NE: 'fr',
};
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|quora|whatsapp|telegram|lighthouse|headless/i;

// Preferred language from Accept-Language, in q order: 'en' or one of LANGS, or null when absent.
export function fromAcceptLanguage(header) {
  const prefs = (header || '').split(',').map((part, i) => {
    const [tag, ...params] = part.trim().toLowerCase().split(';');
    const q = Number((params.find(p => p.trim().startsWith('q=')) || 'q=1').trim().slice(2));
    return { lang: tag.split('-')[0], q: Number.isNaN(q) ? 0 : q, i };
  }).filter(p => p.lang && p.lang !== '*' && p.q > 0).sort((a, b) => b.q - a.q || a.i - b.i);
  const first = prefs.find(p => p.lang === 'en' || LANGS.includes(p.lang));
  return first ? first.lang : prefs.length ? 'en' : null;
}

export function pickLanguage({ cookie, acceptLanguage, country }) {
  const chosen = /(?:^|;\s*)lang=([a-z]{2})/.exec(cookie || '')?.[1];
  if (chosen) return chosen;
  return fromAcceptLanguage(acceptLanguage) ?? COUNTRY_LANG[country] ?? 'en';
}

export async function onRequest({ request, next, env }) {
  const url = new URL(request.url);
  const isPage = request.method === 'GET' && !/\.[a-z0-9]+$/i.test(url.pathname)
    && (request.headers.get('accept') || '').includes('text/html');
  if (!isPage || BOT.test(request.headers.get('user-agent') || '')) return next();

  const lang = pickLanguage({
    cookie: request.headers.get('cookie'),
    acceptLanguage: request.headers.get('accept-language'),
    country: request.cf?.country,
  });
  if (!LANGS.includes(lang)) return next();

  const target = new URL(`/${lang}${url.pathname.endsWith('/') ? url.pathname : url.pathname + '/'}`, url);
  const exists = await env.ASSETS.fetch(new Request(target, { method: 'HEAD' }));
  if (!exists.ok) return next();
  target.search = url.search;
  return new Response(null, {
    status: 302,
    headers: { location: target.pathname + target.search, vary: 'Accept-Language, Cookie', 'cache-control': 'private, no-store' },
  });
}
