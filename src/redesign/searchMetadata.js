import { musicWebRetired, routeMigrationEnabled, migrationPath, migrationServicePath, publicSearchRoute, brandHref, routeParts, flagOn, legacyFamily, chapterRoute } from './routeMigrationPaths.js';
import { islandGameLinks, stationCopy, stationSections, stationLanguageHref, stationHref } from './routes.js';
import { escapeMusicHtml as e } from './musicRender.js';
import { legacyContentClosed, closedLegacyExtraPage, webVipRedemptionPaused } from './legacyClosure.js';

export const searchOrigin = url => ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ? url.origin : 'https://wwwstationcat.org';
// The real production host and a separately reviewed switch are both required.
export const searchIndexing = (url, env) => url.origin === 'https://wwwstationcat.org' && flagOn(env.STATION_SEARCH_INDEXING_ENABLED);
const selectors = 'meta[name="robots"], link[rel="canonical"], link[rel="alternate"][hreflang]';
export function applyMigrationMetadata(request, env, response) {
  if (!routeMigrationEnabled(env) || !['GET','HEAD'].includes(request.method)) return response;
  const url = new URL(request.url), path = migrationPath(url.pathname);
  if (!path || /^\/(?:api|admin|admin-v2|auth|downloads|music\/site-shell|games\/cat-life)(?:\/|$)/.test(path) ||
    !response.headers.get('content-type')?.includes('text/html') || response.status !== 200) return response;
  const route = publicSearchRoute(path), collection = url.searchParams.has('collection');
  const indexable = route && !response.headers.has('X-Island-Empty') && !collection && !['q','sort','cursor'].some(key => url.searchParams.has(key)) && searchIndexing(url, env);
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'private, no-store'); headers.set('X-Content-Type-Options', 'nosniff');
  headers.delete('X-Island-Empty');
  headers.delete('Content-Length'); headers.delete('ETag');
  if (indexable) headers.delete('X-Robots-Tag'); else headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (request.method === 'HEAD') return new Response(null, { status: response.status, statusText: response.statusText, headers });
  const locale = route?.locale || routeParts(path).locale, copy = stationCopy[locale], origin = searchOrigin(url);
  const retired = musicWebRetired(env);
  const links = stationSections.filter(key => !retired || key !== 'music').map(section => `<a href="${brandHref(locale, section)}">${e(copy[section])}</a>`).join('');
  const production = url.origin === 'https://wwwstationcat.org';
  const verification = production && url.pathname === '/'
    ? '<meta name="google-site-verification" content="wJexb0J2mw5BC5qzEMXJOvTDzGcjz1LLUIMjV_0uOeU">' : '';
  const metadata = verification + `<meta name="robots" content="${indexable ? 'index,follow' : 'noindex,nofollow'}">` +
    (route && !collection ? `<link rel="canonical" href="${e(origin + route.href)}">` + route.alternates.map(([lang, href]) =>
      `<link rel="alternate" hreflang="${lang}" href="${e(origin + href)}">`).join('') : '');
  const rewrite = new HTMLRewriter()
    .on(selectors, { element(node) { node.remove(); } })
    .on('head', { element(node) { node.append(metadata, { html: true }); } })
    .on('[data-sc-web-stats]', { element(node) {
      if (indexable && ['home', 'games', 'about'].includes(route.section) && route.href === url.pathname) {
        node.setAttribute('data-sc-web-stats', route.href);
      } else node.remove();
    } })
    .on('html', { element(node) { node.setAttribute('data-sc-route-profile', 'brand'); } })
    .on('[data-sc-language]', { element(node) { const lang = node.getAttribute('data-sc-language'); node.setAttribute('href', stationLanguageHref(lang, path, url.search, { brandRoutes: true })); } })
    .on('[data-sc-service-nav]', { element(node) {
      node.setInnerContent(islandGameLinks(locale).map(({ section, href, label }) =>
        `<a href="${e(href)}" data-section="${e(section)}">${e(label)}</a>`).join(''), { html: true });
      node.removeAttribute('data-sc-service-nav');
    } })
    .on('[data-sc-service-home]', { element(node) {
      node.after(`<a href="${brandHref(locale, 'games')}">${e(copy.games)}</a>`, { html: true });
      node.removeAttribute('data-sc-service-home');
    } })
    .on('.night-desktop-nav, .night-mobile-menu > nav, .site-header .nav-links', { element(node) { node.setInnerContent(links, { html: true }); } })
    .on('.night-footer nav, .site-footer .footer-links', { element(node) {
      node.setInnerContent(links +
        `<a href="/${locale === 'zh-Hans' ? 'zh-hans' : locale === 'zh-Hant' ? 'zh-hant' : locale}/privacy/">${e(copy.privacy)}</a>` +
        `<a href="/${locale === 'zh-Hans' ? 'zh-hans' : locale === 'zh-Hant' ? 'zh-hant' : locale}/terms/">${e(copy.terms)}</a>`, { html: true });
    } })
    .on('a[href]', { element(node) {
      if (node.getAttribute('data-sc-language') !== null) return;
      const raw = node.getAttribute('href');
      if (!raw?.startsWith('/') || raw.startsWith('//')) return;
      let target; try { target = new URL(raw, origin); } catch { return; }
      const targetPath = migrationPath(target.pathname);
      if (!targetPath) return;
      const parts = routeParts(targetPath);
      if (retired && parts.segments[0] === 'music') { node.remove(); return; }
      if (parts.segments.length === 1 && parts.segments[0] === 'about') node.setAttribute('href', brandHref(locale, 'about'));
      const family = legacyFamily(targetPath);
      if (legacyContentClosed(env) && (chapterRoute(targetPath) || closedLegacyExtraPage(targetPath))) {
        // A retired directory entry has no surrounding sentence to preserve.
        if (node.getAttribute('data-sc-policy-link') !== null) node.remove();
        else node.removeAndKeepContent();
        return;
      }
      if (family && !migrationServicePath(targetPath) && !chapterRoute(targetPath)) {
        if (family.game) node.setAttribute('href', brandHref(family.explicit ? family.locale : 'en', 'games') + 'cat-life-game/');
        else node.removeAndKeepContent();
      }
    } });
  if (legacyContentClosed(env)) {
    const paused = webVipRedemptionPaused(env);
    rewrite.on('[data-sc-legacy-offer]', { element(node) { node.remove(); } })
      .on('[data-sc-vip-paused]', { element(node) {
        const summary = node.getAttribute(paused ? 'data-sc-vip-paused' : 'data-sc-vip-summary');
        if (summary) node.setInnerContent(summary);
        node.removeAttribute('data-sc-vip-summary');
        node.removeAttribute('data-sc-vip-paused');
      } });
    if (paused) {
      rewrite.on('[data-sc-vip-offer]', { element(node) { node.remove(); } })
        .on('#reader-membership-panel', { element(node) { node.setAttribute('data-redemption-paused', ''); } });
    }
  }
  if (retired) {
    // Remove the entry itself, including the search result row and local-only
    // playlists, without deleting saved tracks or changing account access.
    rewrite.on('[data-sc-music-entry], .sc-member-music, [data-music-member-return], [data-sc-player-dock], .sc-social button[disabled]', {
      element(node) { node.remove(); }
    });
  }
  return rewrite.transform(new Response(response.body, { status: response.status, statusText: response.statusText, headers }));
}
