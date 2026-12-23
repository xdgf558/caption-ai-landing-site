import { macCopy } from './catDiaryMac.js';
import { stationHref, catDiaryMacHref } from './routes.js';
import { islandGame, artRoot, islandCopy, platformLabel } from './island.js';
import { escapeMusicHtml as e } from './musicRender.js';

export function gameShareData({ game, locale, mode }) {
  const entry = islandGame(game, locale);
  const mac = mode === 'mac';
  const path = mac ? catDiaryMacHref(locale) : entry.href;
  const url = new URL(path, 'https://wwwstationcat.org').href;
  const title = entry.name + (mac ? ' · Mac' : '');
  const card = entry.place ? artRoot + 'share/' + locale + '/' + game.slug + (mac ? '-mac' : '') + '.jpg' : null;
  return { title, url, card, entry };
}

export function renderGameShare(model) {
  const { title, url, card } = gameShareData(model);
  const en = model.locale === 'en';
  const intent = 'https://twitter.com/intent/tweet?' + new URLSearchParams({ text: title + ' · Station Cat', url });
  return `<div class="is-share">
    <button class="is-btn" type="button" data-share-open aria-haspopup="dialog"><svg aria-hidden="true" width="19" height="19"><use href="#sc-game-share"></use></svg>${en ? 'Share' : '分享遊戲'}</button>
    <dialog aria-labelledby="is-share-title" data-share-box data-url="${e(url)}" data-title="${e(title)}">
      <div class="is-share-head"><h2 id="is-share-title">${en ? 'Share ' : '分享'}${e(title)}</h2>
        <form method="dialog"><button aria-label="${en ? 'Close' : '關閉'}"><svg aria-hidden="true" width="24" height="24"><use href="#sc-game-close"></use></svg></button></form>
      </div>
      ${card ? `<img width="1200" height="600" loading="lazy" src="${card}" alt="${e(title)} · ${en ? 'Scan for game details' : '掃碼看遊戲介紹'}">
        <p>${en ? 'For WeChat, save or long-press the image and send it to friends. The QR code opens this game page.' : '微信分享可儲存或長按上方圖片，再傳給好友。掃描圖中 QR Code 即可開啟遊戲介紹。'}</p>` : ''}
      <div class="is-share-actions">
        ${card ? `<a class="is-btn is-primary" href="${card}" download>${en ? 'Save card' : '儲存分享卡'}</a>` : ''}
        <a class="is-btn" href="${e(intent)}" rel="noopener noreferrer" target="_blank">${en ? 'Post on X' : '分享到 X'}</a>
        <button class="is-btn" data-copy-link>${en ? 'Copy link' : '複製連結'}</button>
        <button class="is-btn" data-device-share hidden>${en ? 'Share via…' : '系統分享'}</button>
      </div>
      <input readonly hidden aria-label="URL" value="${e(url)}"><output aria-live="polite"></output>
    </dialog>
  </div>`;
}

export function islandMetadata(model, origin) {
  const { locale, mode, category, game, items } = model, c = islandCopy[locale];
  const entry = game && islandGame(game, locale);
  const mac = mode === 'mac';
  const title = mac ? macCopy[locale].title : entry?.title || c[category || mode] || c.catalog;
  const description = mac ? macCopy[locale].summary : entry?.summary || [title, c.summary, ...items.slice(0,6).map(g => g.name)].join(' · ');
  const path = mac ? catDiaryMacHref(locale) : game?.href || (mode === 'home' ? stationHref(locale, 'home') :
    stationHref(locale, 'games') + (category ? category + '/' : ''));
  const url = origin + path;
  const card = game && gameShareData(model).card;
  const image = new URL(card || entry?.cover || '/images/games/social-card.jpg', origin).href;
  const data = { '@context': 'https://schema.org', '@type': game ? 'VideoGame' : 'CollectionPage',
    name: title, description, url, image, inLanguage: locale,
    ...(entry ? { genre: entry.genre || undefined, gamePlatform: mac ? ['Mac'] : entry.platforms.map(id => platformLabel(id, c)),
      author: { '@type': 'Organization', name: 'Station Cat' } } :
      { mainEntity: { '@type': 'ItemList', itemListElement: items.map((g,i) => ({
        '@type':'ListItem', position:i+1, url:origin + g.href, name:g.name })) } }) };
  const tags = { 'og:title': title + ' | Station Cat', 'og:type': 'website', 'og:url': url, 'og:image': image, 'og:description': description };
  const twitter = { 'twitter:card':'summary_large_image', 'twitter:title':tags['og:title'], 'twitter:description':description, 'twitter:image':image, 'twitter:image:alt':title };
  if (card) Object.assign(tags, { 'og:image:width':'1200', 'og:image:height':'600', 'og:image:type':'image/jpeg', 'og:image:alt':title });
  return `<title>${e(title)} | Station Cat</title><meta name="description" content="${e(description)}"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${e(url)}">
    ${Object.entries(tags).map(([k,v]) => `<meta property="${k}" content="${e(v)}">`).join('')}${Object.entries(twitter).map(([k,v]) => `<meta name="${k}" content="${e(v)}">`).join('')}
    ${model.error ? '' : `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`}`;
}
