import { eventOptOutKey } from './analyticsClient.js';

const id = 'G-NRPSNLRLXY';
const preference = 'stationcat.ga4.v1';
const disabled = 'ga-disable-' + id;
let initialized = false;
let viewed;
let previousPage;

function gtag() {
  window.dataLayer.push(arguments);
}

function referringSite() {
  try {
    const url = new URL(document.referrer);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.origin + '/';
  } catch { /* Direct visit */ }
  return '';
}

function stop() {
  window[disabled] = true;
  for (const name of ['_ga', '_ga_' + id.slice(2)]) {
    // Browsers distinguish host-only cookies from GA's explicit Domain cookies.
    const expiry = name + '=; Max-Age=0; Path=/; Secure';
    document.cookie = expiry;
    document.cookie = expiry + '; Domain=' + location.hostname;
  }
}

function count(panel) {
  window[disabled] = false;
  if (viewed === panel) return; // Astro fires page-load on the initial render too.
  const page = {
    page_location: location.origin + panel.dataset.scWebStats,
    page_referrer: previousPage || referringSite(),
    page_title: document.title
  };
  if (!initialized) {
    initialized = true;
    window.dataLayer ||= [];
    // The tag can start collecting on the js command before it reads config.
    // Set the sanitized defaults first so even bootstrap cannot count a raw URL.
    const defaults = {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_domain: 'none', cookie_path: '/', cookie_flags: 'SameSite=Lax;Secure', ...page
    };
    gtag('set', defaults);
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, defaults);
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'origin';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  } else gtag('set', page);
  gtag('event', 'page_view', { send_to: id, ...page });
  previousPage = page.page_location;
  viewed = panel;
}

// Only the production Worker supplies a canonical path on eligible, successful pages.
// Never send the query, hash, raw referrer or member identity to Analytics.
export function syncWebStats() {
  const panel = document.querySelector('[data-sc-web-stats]');
  if (!panel || location.origin !== 'https://wwwstationcat.org' ||
      panel.dataset.scWebStats !== location.pathname || window.top !== window.self) {
    if (initialized) window[disabled] = true;
    return;
  }
  let choice;
  try {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
        sessionStorage.getItem(eventOptOutKey) === '1' || localStorage.getItem(eventOptOutKey) === '1') {
      panel.hidden = true;
      stop();
      return;
    }
    choice = localStorage.getItem(preference);
  } catch {
    panel.hidden = true;
    stop();
    return;
  }
  const allowed = choice === 'allow';
  const saved = allowed || choice === 'decline';
  const change = panel.querySelector('[data-change]');
  const en = document.documentElement.lang === 'en';
  const choose = value => {
    try { localStorage.setItem(preference, value); }
    catch { stop(); panel.hidden = true; return; }
    syncWebStats();
  };
  panel.querySelector('[data-yes]').onclick = () => choose('allow');
  panel.querySelector('[data-no]').onclick = () => choose('decline');
  panel.querySelector('[data-question]').hidden = saved;
  panel.querySelector('[data-saved]').hidden = !saved;
  panel.querySelector('[data-no]').hidden = saved;
  panel.querySelector('[data-yes]').hidden = saved;
  panel.toggleAttribute('data-choice', saved);
  change.hidden = !saved;
  change.textContent = allowed ? (en ? 'Turn off analytics' : '關閉統計') : (en ? 'Allow analytics' : '允許統計');
  change.onclick = () => choose(allowed ? 'decline' : 'allow');
  if (saved) document.querySelector('footer.sc-footer')?.before(panel);
  panel.hidden = false;
  if (allowed) count(panel);
  else if (saved || initialized) stop();
}
