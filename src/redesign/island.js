import { GAME_RELEASES, resolveGameCopy, resolveGameDistribution } from './gamePlatforms.js';
import { catDiaryMacHref, stationHref } from './routes.js';
import { escapeMusicHtml as e } from './musicRender.js';

export const artRoot = '/images/games/island/';
export const categories = ['single-player', 'online'];
export const islandCopy = {
  'zh-Hant': {
    home: '貓站遊戲島', choose: '選一個地點，開始冒險。', list: '列表模式', detail: '遊戲詳情',
    catalog: '遊戲圖鑑', 'single-player': '單機遊戲', online: '網路遊戲',
    search: '搜尋遊戲', platforms: '所有平台', play: '立即遊玩', try: '立即試玩', store: '前往 TapTap', select: '選擇平台',
    prev: '上一頁', next: '下一頁', reset: '清除篩選', empty: '找不到符合條件的遊戲', more: '查看更多遊戲',
    onlineTitle: '島上的網路遊戲還沒開張。', onlineNote: '先去湖邊釣魚，或到山崖開間奶茶店吧。', browseSolo: '看看單機遊戲',
    noGames: '目前沒有上架的遊戲', noPageMatches: '這一頁沒有符合條件的遊戲', all: '全部遊戲', web: '網頁', wechat: '微信',
    summary: '探索 Station Cat 自製的獨立遊戲，查看玩法、支援平台與官方遊玩入口。'
  },
  en: {
    home: 'Station Cat Island', choose: 'Pick a spot to start your adventure.', list: 'List view', detail: 'Game details',
    catalog: 'Game Library', 'single-player': 'Single-player', online: 'Online games',
    search: 'Search games', platforms: 'Platforms', play: 'Play now', try: 'Try now', store: 'View on TapTap', select: 'Choose platform',
    prev: 'Previous page', next: 'Next page', reset: 'Clear filters', empty: 'No matching games', more: 'See more games',
    onlineTitle: 'No online games on the island yet.', onlineNote: 'Try fishing at the lake or running the tea shop on the cliff.', browseSolo: 'See single-player games',
    noGames: 'No games in this category yet', noPageMatches: 'No matching games on this page', all: 'All games', web: 'Web', wechat: 'WeChat',
    summary: 'Discover independent games by Station Cat. Explore gameplay, supported platforms and official links to play.'
  },
};

// Keys are the published game slugs. Distribution and availability come from the existing catalog.
const places = {
  'reed-hat-angler': { art: 'angler', action: 'play', alias: '苇帽渔铺',
    zh: ['葦帽漁鋪', '休閒釣魚', '陪小橘走遍三座湖，釣齊十二種珍魚。', 'TapTap Play · 瀏覽器即玩'],
    en: ['Reed Hat Angler', 'Fishing', 'Reel in twelve rare fish across three lakes.', 'TapTap Play · Browser'] },
  'affix-outbreak-greed': { art: 'affix', action: 'play', alias: '词条失控：贪婪试炼 3D 肉鸽 roguelike roguelite',
    landmark: { art: 'mimic', width: 300, height: 313 },
    pin: { 'zh-Hant': '詞條失控', en: 'Affix Outbreak' },
    zh: ['詞條失控：貪婪試煉', '動作肉鴿', '打倒寶箱王，帶走金幣還是再闖一層？', 'TapTap Play · 瀏覽器即玩'],
    en: ['Affix Outbreak: Greed', 'Action roguelite', 'Beat the Mimic King. Cash out or go deeper?', 'TapTap Play · Browser'] },
  'ashfall-outpost': { art: 'ashfall', action: 'play', alias: '余烬哨站 末日生存 17 號營地 survival',
    landmark: { art: 'camp', width: 480, height: 300 },
    zh: ['餘燼哨站', '末日生存', '守住 17 號營地，找回電池修好求救電台。', 'TapTap Play · 瀏覽器即玩'],
    en: ['Ashfall Outpost', 'Survival', 'Defend Outpost 17 and repair the SOS radio.', 'TapTap Play · Browser'] },
  'boba-tycoon': { art: 'boba', action: 'try', alias: '打工首富记 奶茶店',
    landmark: { art: 'kiosk', width: 480, height: 400 },
    zh: ['打工首富記', '放置經營', '從奶茶店起家，蓋出你的商業大樓。', 'TapTap · 試玩版'],
    en: ['Boba Tycoon', 'Idle tycoon', 'Grow a tea shop into a business empire.', 'TapTap · Demo'] },
  'starfall-miner': { art: 'miner', action: 'try', alias: '星陨矿主',
    zh: ['星隕礦主', '採礦冒險', '五分鐘下礦，帶著稀有礦石安全撤離。', 'CrazyGames · 微信小遊戲'],
    en: ['Starfall Miner', 'Mining', 'Mine rare crystals and escape in five minutes.', 'CrazyGames · WeChat'] },
  'cat-life-game': { art: 'cat', action: 'select', alias: '养猫日记本',
    zh: ['養貓日記本', '模擬養成', '和小橘、雪球一起佈置新家，出門逛逛貓町。', 'iOS · Mac · 微信小遊戲'],
    en: ['Cat Diary', 'Simulation', 'Make a home for Marmalade and Snowball.', 'iOS · Mac · WeChat'] },
  'antique-coin-match': { art: 'coin', action: 'store', alias: '古泉翻翻乐',
    zh: ['古泉翻翻樂', '益智消除', '在夜市翻找古錢，辨別真偽，收集二十八枚古泉。', 'TapTap · 36 道關卡'],
    en: ['Antique Coin Match', 'Puzzle', 'Spot fakes and collect 28 coins at the night market.', 'TapTap · 36 levels'] },
  'starfall-trail': { art: 'tank', action: 'store', alias: '铁履逐星',
    zh: ['鐵履逐星', '坦克冒險', '駕駛三款戰車，穿越六大戰役，守住星隕要塞。', 'TapTap · 36 道關卡'],
    en: ['Starfall Trail', 'Tank action', 'Take three tanks through six campaigns.', 'TapTap · 36 missions'] },
};

export function islandGame(game, locale) {
  const place = Object.hasOwn(places, game.slug) ? places[game.slug] : null;
  const { title, summary } = resolveGameCopy(game, locale);
  const { channels, cardArt, supportsBrowserLaunch } = resolveGameDistribution(game);
  const platforms = [...new Set(channels.filter(ch => ch.status !== 'closed' && ch.status !== 'coming').map(ch => ch.platform))];
  if (supportsBrowserLaunch && !platforms.length) platforms.push('web');
  const [name, genre, teaser, line] = place?.[locale === 'en' ? 'en' : 'zh'] || [title, '', summary, ''];
  return { ...game, name, genre, teaser, line, platforms, place, title, summary, channels,
    cover: place ? artRoot + place.art + '.webp' : cardArt?.url,
    category: game.category || GAME_RELEASES[game.slug]?.category };
}

export function islandItems(items, locale, category) {
  const order = Object.keys(places);
  const rank = slug => order.includes(slug) ? order.indexOf(slug) : order.length;
  return items.map(game => islandGame(game, locale))
    .filter(game => !category || game.category === category)
    .sort((a, b) => rank(a.slug) - rank(b.slug));
}

const icon = name => `<svg aria-hidden="true" width="24" height="24"><use href="#sc-game-${name}"></use></svg>`;
const thumb = (game, lazy = false) => game.cover ? `<img src="${e(game.cover)}" alt="" ${lazy ? 'loading="lazy"' : ''} decoding="async">` : '';
export const platformLabel = (id, c) => ({ macos: 'Mac', ios: 'iOS', taptap: 'TapTap', crazygames: 'CrazyGames', steam: 'Steam',
  android: 'Android', wechat: c.wechat, web: c.web })[id] || id;

export function renderMap(model) {
  const c = islandCopy[model.locale], list = stationHref(model.locale, 'games');
  const games = model.items.filter(g => g.place);
  return `<section class="is-map" data-map>
    <div class="is-scene">
      <div class="is-title"><h1>${c.home}</h1><p>${c.choose}</p></div>
      <a class="is-btn is-list" href="${list}">${icon('list')}${c.list}</a>
      <div class="is-terrain">
        <picture>
          <source media="(max-aspect-ratio:2/3), (min-width:761px) and (max-aspect-ratio:17/20)" width="900" height="1020" srcset="${artRoot}map-mobile.webp">
          <img width="1800" height="954" src="${artRoot}map.webp" fetchpriority="high" alt="">
        </picture>
        ${games.map((game, i) => {
          const { art, landmark, pin } = game.place;
          return `<a class="is-pin pin-${art}" href="${e(game.href)}" data-home-game="${game.slug}" data-pin="${game.slug}" aria-controls="info-${game.slug}" aria-current="${i === 0}"${pin ? ` aria-label="${e(game.name)}"` : ''}>
            <span>${e(pin?.[model.locale] || game.name)}</span>${landmark ? `<img class="is-${landmark.art}" width="${landmark.width}" height="${landmark.height}" src="${artRoot}${landmark.art}.webp" alt="">` : ''}
          </a>`;
        }).join('')}
      </div>
    </div>
    <div class="is-selection" aria-live="polite">
      ${games.map((game, i) => {
        const link = game.channels.find(ch => ch.primary && ch.status === 'live' && ch.href);
        const external = game.place.action !== 'select' && link;
        const line = game.slug === 'cat-life-game' ? e(game.line).replace('Mac', `<a href="${catDiaryMacHref(model.locale)}">Mac</a>`) : e(game.line);
        return `<article id="info-${game.slug}" data-info="${game.slug}" ${i ? 'hidden' : ''}>
          ${thumb(game, i > 0)}
          <div class="is-summary"><h2>${e(game.name)}</h2><p>${e(game.teaser)}</p><small>${line}</small></div>
          <a class="is-details" href="${e(game.href)}">${c.detail}${icon('arrow')}</a>
          <a class="is-btn is-gold is-launch" href="${e(external ? link.href : game.href + '#sc-game-channels')}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>${icon('play')}${c[external ? game.place.action : 'select']}</a>
        </article>`;
      }).join('')}
    </div>
  </section>`;
}

function platformLink(game, platform, copy) {
  const channel = game.channels.find(ch => ch.platform === platform && ch.status === 'live');
  const label = platform === 'taptap' && channel?.channel === 'Play' ? 'TapTap Play' : platformLabel(platform, copy);
  if (!channel) return e(label);
  const href = channel.href || game.href + '#sc-game-channel-' + platform;
  return `<a href="${e(href)}" data-platform="${e(platform)}" ${channel.href ? 'target="_blank" rel="noopener noreferrer"' : ''}>${e(label)}</a>`;
}

export function renderLibrary(model) {
  const c = islandCopy[model.locale], list = stationHref(model.locale, 'games');
  const games = model.items.map(g => g.platforms ? g : islandGame(g, model.locale));
  const platforms = [...new Set(games.flatMap(g => g.platforms))];
  const heading = c[model.category || 'catalog'];
  const emptyOnline = model.category === 'online' && model.emptyCategory && !games.length && !model.nextCursor;
  const emptyLabel = model.nextCursor || (model.category && model.emptyCategory === false) ? c.noPageMatches : c.noGames;
  const more = model.nextCursor ? `<a class="is-btn" href="${list}${model.category ? model.category + '/' : ''}?cursor=${encodeURIComponent(model.nextCursor)}">${c.more}</a>` : '';
  return `<section class="is-library" data-library>
    <header class="is-tools">
      <h1><img src="${artRoot}book.webp" alt="">${heading}</h1>
      ${games.length ? `<div class="is-filters">
        <label>${icon('search')}<input type="search" aria-label="${c.search}" placeholder="${c.search}" maxlength="80"></label>
        <label>${icon('desktop')}<select aria-label="${c.platforms}"><option value="">${c.platforms}</option>${platforms.map(p => `<option value="${e(p)}">${e(platformLabel(p, c))}</option>`).join('')}</select>${icon('down')}</label>
      </div>` : ''}
    </header>
    <div class="is-shelf" aria-live="polite">
      ${games.map((g, i) => {
        const aliases = [g.name,g.title,g.genre,g.place?.alias,g.place?.zh[0],g.place?.en[0],g.slug].join(' ');
        const line = g.platforms.map(p => platformLink(g, p, c)).join(' / ');
        return `<article class="is-card" data-game-slug="${e(g.slug)}" data-keywords="${e(aliases)}" data-platforms="${e(g.platforms.join(' '))}">
          ${thumb(g, i >= 3)}
          <div><h2><a href="${e(g.href)}" aria-label="${e(g.name + ' · ' + c.detail)}">${e(g.name)}</a></h2>
            <p>${[e(g.genre),line].filter(Boolean).join(' · ') || e(g.summary)}</p>
            <span class="is-btn">${c.detail}${icon('arrow')}</span>
          </div>
        </article>`;
      }).join('')}
    </div>
    <div class="is-empty" ${games.length ? 'hidden' : ''} role="status">
      <h2>${emptyOnline ? c.onlineTitle : games.length ? c.empty : emptyLabel}</h2>
      ${emptyOnline ? `<p>${c.onlineNote}</p>` : ''}
      ${games.length ? `<button class="is-btn" data-clear>${c.reset}</button>` : ''}
      <a class="is-btn is-gold" href="${emptyOnline ? list + 'single-player/' : list}">${emptyOnline ? c.browseSolo : c.all}${icon('arrow')}</a>
    </div>
    <div class="is-bottom">
      ${model.category && games.length ? `<a class="is-all" href="${list}">${c.all}</a>` : ''}
      <div class="is-pager" hidden><button aria-label="${c.prev}" data-prev>${icon('left')}</button><output></output><button aria-label="${c.next}" data-next>${icon('right')}</button></div>
      ${more}
    </div>
  </section>`;
}
