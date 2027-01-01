import { GAME_RELEASES, resolveGameCopy, resolveGameDistribution } from './gamePlatforms.js';
import { frontierPlayLabel } from './gameCopy.js';
import { catDiaryMacHref, stationHref } from './routes.js';
import { escapeMusicHtml as e } from './musicRender.js';

export const artRoot = '/images/games/island/';
export const categories = ['single-player', 'online'];
export const islandCopy = {
  'zh-Hant': {
    home: 'Station Cat 獨立遊戲', choose: '一個人做的遊戲，全部在這裡。', pick: '選擇遊戲', detail: '遊戲詳情',
    genres: '遊戲類型', catalog: '遊戲圖鑑', 'single-player': '單機遊戲', online: '網路遊戲',
    search: '搜尋遊戲', platforms: '所有平台', play: '立即遊玩', try: '立即試玩', pilot: frontierPlayLabel['zh-Hant'], store: '前往 TapTap', select: '選擇平台',
    prev: '上一頁', next: '下一頁', reset: '清除篩選', empty: '找不到符合條件的遊戲', more: '查看更多遊戲',
    onlineTitle: '目前還沒有網路遊戲。', onlineNote: '單機遊戲都已經可以玩了，先挑一款吧。', browseSolo: '看看單機遊戲',
    noGames: '目前沒有上架的遊戲', noPageMatches: '這一頁沒有符合條件的遊戲', all: '全部遊戲', web: '網頁', wechat: '微信',
    summary: '探索 Station Cat 自製的獨立遊戲，查看玩法、支援平台與官方遊玩入口。'
  },
  en: {
    home: 'Station Cat Games', choose: 'Every game by one independent developer.', pick: 'Choose a game', detail: 'Game details',
    genres: 'Game genres', catalog: 'Game Library', 'single-player': 'Single-player', online: 'Online games',
    search: 'Search games', searchHint: 'Search', platforms: 'Platforms', play: 'Play now', try: 'Try now', pilot: frontierPlayLabel.en, store: 'View on TapTap', select: 'Choose platform',
    prev: 'Previous page', next: 'Next page', reset: 'Clear filters', empty: 'No matching games', more: 'See more games',
    onlineTitle: 'No online games yet.', onlineNote: 'All the single-player games are ready to play.', browseSolo: 'See single-player games',
    noGames: 'No games in this category yet', noPageMatches: 'No matching games on this page', all: 'All games', web: 'Web', wechat: 'WeChat',
    summary: 'Discover independent games by Station Cat. Explore gameplay, supported platforms and official links to play.'
  },
};

// A broad genre groups related games. Each card keeps its more specific gameplay label.
const genres = {
  all: { 'zh-Hant': '全部', en: 'All', path: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z' },
  casual: { 'zh-Hant': '休閒益智', en: 'Casual & Puzzle', compact: 'Casual',
    path: 'M4 5h5a3 3 0 1 1 6 0h4v5a3 3 0 1 1 0 6v4h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 0 0-6z' },
  simulation: { 'zh-Hant': '經營養成', en: 'Simulation',
    path: 'M12 21v-6C12 8 16 4 22 4c0 6-3 10-10 10ZM12 17C6 17 2 14 2 8c6 0 10 3 10 9ZM6 21h12' },
  action: { 'zh-Hant': '動作戰鬥', en: 'Action',
    path: 'M8 13 18 3h3v3L11 16M5 12l7 7M3 21l5-5M3 19l2 2M9 10 3 4V3h3l5 5M15 14l6 6M17 19l2-2M14 18l4-4' },
  survival: { 'zh-Hant': '生存探索', en: 'Survival & Exploration', compact: 'Survival',
    path: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.5 5.5L8 16l2.5-5.5z' },
};

// Keys are the published game slugs. Distribution and availability come from the existing catalog.
// `tile` is the game's shape in the home page grid, picked to suit its artwork (see site.css).
// `keyArt` marks games whose promotional art is larger than the cover used in lists.
const places = {
  'reed-hat-angler': { art: 'angler', genre: 'casual', tile: 'large', keyArt: true, action: 'play', alias: '苇帽渔铺',
    zh: ['葦帽漁鋪', '休閒釣魚', '陪小橘走遍三座湖，釣齊十二種珍魚。', 'TapTap Play · 瀏覽器即玩'],
    en: ['Reed Hat Angler', 'Fishing', 'Reel in twelve rare fish across three lakes.', 'TapTap Play · Browser'] },
  'thunder-1945-rogue-skies': { art: 'thunder1945', genre: 'action', tile: 'large', action: 'play',
    alias: '雷霆1945 雷霆 1945 肉鸽空战 飞机大战 弹幕射击 空戰 射擊 街機 B站 哔哩哔哩 Bilibili Thunder1945 bullet hell roguelite shmup arcade',
    zh: ['雷霆 1945', '彈幕射擊', '擦彈蓄力，鬆手齊射，拆下首領的砲裝到自己機翼上。', 'TapTap Play · 嗶哩嗶哩'],
    en: ['Thunder 1945', 'Arcade shooter', 'Dodge the barrage, then turn the boss’s guns against it.', 'TapTap Play · Bilibili'] },
  'heaven-s-thunderforge': { art: 'thunderforge', genre: 'simulation', tile: 'large', action: 'play', alias: '天劫炼器宗 修仙 炼器 西游 收集 锻造 Heaven’s Thunderforge',
    short: { en: 'Thunderforge' },
    zh: ['天劫煉器宗', '煉器養成', '引雷煉出法寶，上照妖臺挑戰大聖分身。', 'TapTap Play · 瀏覽器即玩'],
    en: ["Heaven's Thunderforge", 'Relic crafting', 'Forge a relic with lightning and face the Monkey King’s double.', 'TapTap Play · Browser'] },
  'shanhe-yexing': { art: 'shanhe', genre: 'action', tile: 'large', action: 'play', alias: '山河夜行 洛阳遗城 洛陽遺城 武侠 武俠 水墨 九州 Google 武者 方士 灵祝 靈祝 wuxia RPG shanhe yexing',
    short: { en: 'Shanhe' },
    zh: ['山河夜行', '武俠 RPG', '選武者、方士或靈祝，從洛陽出發，與其他俠客同遊九境。', 'Google 帳號登入 · 簡體中文'],
    en: ['Shanhe Yexing', 'Wuxia RPG', 'Choose a warrior, mage or healer and explore nine realms with other players.', 'Google sign-in · Simplified Chinese'] },
  'frontier-legends': { art: 'frontier', genre: 'survival', tile: 'large', action: 'pilot', alias: '拓荒者传奇 松溪谷 家園 建造 探索 遠征 遠征倉 據點 远征 据点 outposts expedition',
    short: { en: 'Frontier' },
    zh: ['拓荒者傳奇', '探索建造', '在松溪谷建造家園，從營旗出發，爭奪六個據點。', '會員登入 · 24 人同時遊玩，滿員候補'],
    en: ['Frontier Legends', 'Exploration & building', 'Build a home in Pinevale and compete for six outposts.', 'Member sign-in · 24 seats, queue when full'] },
  'affix-outbreak-greed': { art: 'affix', genre: 'action', tile: 'tall', action: 'play', alias: '词条失控：贪婪试炼 3D 肉鸽 roguelike roguelite',
    short: { 'zh-Hant': '詞條失控', en: 'Affix Outbreak' },
    zh: ['詞條失控：貪婪試煉', '動作肉鴿', '打倒寶箱王，帶走金幣還是再闖一層？', 'TapTap Play · 瀏覽器即玩'],
    en: ['Affix Outbreak: Greed', 'Action roguelite', 'Beat the Mimic King. Cash out or go deeper?', 'TapTap Play · Browser'] },
  'ashfall-outpost': { art: 'ashfall', genre: 'survival', tile: 'tall', action: 'play', alias: '余烬哨站 末日生存 17 號營地 survival',
    zh: ['餘燼哨站', '末日生存', '守住 17 號營地，找回電池修好求救電台。', 'TapTap Play · 瀏覽器即玩'],
    en: ['Ashfall Outpost', 'Survival', 'Defend Outpost 17 and repair the SOS radio.', 'TapTap Play · Browser'] },
  'boba-tycoon': { art: 'boba', genre: 'simulation', tile: 'wide', action: 'try', alias: '打工首富记 奶茶店',
    zh: ['打工首富記', '放置經營', '從奶茶店起家，蓋出你的商業大樓。', 'TapTap · 試玩版'],
    en: ['Boba Tycoon', 'Idle tycoon', 'Grow a tea shop into a business empire.', 'TapTap · Demo'] },
  'starfall-miner': { art: 'miner', genre: 'survival', tile: 'wide', keyArt: true, action: 'try', alias: '星陨矿主',
    zh: ['星隕礦主', '採礦冒險', '五分鐘下礦，帶著稀有礦石安全撤離。', 'CrazyGames · 微信小遊戲'],
    en: ['Starfall Miner', 'Mining', 'Mine rare crystals and escape in five minutes.', 'CrazyGames · WeChat'] },
  'cat-life-game': { art: 'cat', genre: 'simulation', tile: 'large', keyArt: true, action: 'select', alias: '养猫日记本',
    zh: ['養貓日記本', '模擬養成', '和小橘、雪球一起佈置新家，出門逛逛貓町。', 'iOS · Mac · 微信小遊戲'],
    en: ['Cat Diary', 'Simulation', 'Make a home for Marmalade and Snowball.', 'iOS · Mac · WeChat'] },
  'antique-coin-match': { art: 'coin', genre: 'casual', tile: 'split', action: 'store', alias: '古泉翻翻乐',
    zh: ['古泉翻翻樂', '益智消除', '在夜市翻找古錢，辨別真偽，收集二十八枚古泉。', 'TapTap · 36 道關卡'],
    en: ['Antique Coin Match', 'Puzzle', 'Spot fakes and collect 28 coins at the night market.', 'TapTap · 36 levels'] },
  'starfall-trail': { art: 'tank', genre: 'action', tile: 'split', action: 'store', alias: '铁履逐星',
    zh: ['鐵履逐星', '坦克冒險', '駕駛三款戰車，穿越六大戰役，守住星隕要塞。', 'TapTap · 36 道關卡'],
    en: ['Starfall Trail', 'Tank action', 'Take three tanks through six campaigns.', 'TapTap · 36 missions'] },
};

export function islandGame(game, locale) {
  const place = Object.hasOwn(places, game.slug) ? places[game.slug] : null;
  const { title, summary } = resolveGameCopy(game, locale);
  const { channels, cardArt, keyArt, supportsBrowserLaunch } = resolveGameDistribution(game);
  const platforms = [...new Set(channels.filter(ch => ch.status !== 'closed' && ch.status !== 'coming').map(ch => ch.platform))];
  if (supportsBrowserLaunch && !platforms.length) platforms.push('web');
  const [name, genre, teaser, line] = place?.[locale === 'en' ? 'en' : 'zh'] || [title, '', summary, ''];
  return { ...game, name, genre, teaser, line, platforms, place, title, summary, channels, keyArt,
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

// Small covers for the picker and the blurred hero backdrop. `npm run build:games:cards` creates them.
const smallCover = game => e(artRoot + 'small/' + game.place.art + '.webp');
const icon = name => `<svg aria-hidden="true" width="24" height="24"><use href="#sc-game-${name}"></use></svg>`;
const thumb = (game, lazy = false) => game.cover ? `<img ${game.place ? `data-art="${game.place.art}"` : ''} src="${e(game.cover)}" alt="" ${lazy ? 'loading="lazy"' : ''} decoding="async">` : '';
export const platformLabel = (id, c) => ({ macos: 'Mac', ios: 'iOS', taptap: 'TapTap', crazygames: 'CrazyGames', steam: 'Steam',
  android: 'Android', bilibili: 'Bilibili', wechat: c.wechat, web: c.web })[id] || id;

// Browser and store links open the game directly. Games with several editions go to the platform list.
function launchLink(game, c) {
  const link = game.channels.find(ch => ch.primary && ch.status === 'live' && ch.href);
  const external = game.place.action !== 'select' && link;
  return {
    external: Boolean(external),
    label: c[external ? game.place.action : 'select'],
    attrs: external ? `href="${e(link.href)}" target="_blank" rel="noopener noreferrer"` : `href="${e(game.href + '#sc-game-channels')}"`,
  };
}

function largeArt(game, className, { lazy = true, sizes = '(max-width:640px) 100vw, 800px' } = {}) {
  const { art, keyArt } = game.place;
  const big = keyArt && game.keyArt;
  return `<img ${className ? `class="${className}"` : ''} data-art="${art}" src="${e(big ? big.url : game.cover)}" ${big?.small ? `srcset="${e(big.small)} 720w, ${e(big.url)} ${big.width}w" sizes="${sizes}"` : ''} alt="" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`;
}

function renderTile(game, c) {
  const launch = launchLink(game, c);
  return `<article class="tile" data-tile="${game.place.tile || 'small'}">
    ${largeArt(game)}
    <div class="tile-copy">
      <div><h3><a href="${e(game.href)}">${e(game.name)}</a></h3><p>${e(game.genre)}</p><p class="tile-teaser">${e(game.teaser)}</p></div>
      <a class="tile-play" ${launch.attrs} aria-label="${e(launch.label + ' · ' + game.name)}">${icon(launch.external ? 'play' : 'arrow')}</a>
    </div>
  </article>`;
}

function heroPanel(game, model, c, i, listing = false) {
  const launch = launchLink(game, c);
  const line = game.slug === 'cat-life-game' ? e(game.line).replace('Mac', `<a href="${catDiaryMacHref(model.locale)}">Mac</a>`) : e(game.line);
  return `<article ${listing ? `data-game-slug="${e(game.slug)}"` : `id="info-${game.slug}" data-info="${game.slug}"`} ${i ? 'hidden' : ''}>
    <img class="hero-glow" src="${smallCover(game)}" alt="" loading="lazy" decoding="async">
    ${largeArt(game, 'hero-art', { lazy: i > 0 })}
    <div class="hero-copy">
      <p class="hero-genre">${e(game.genre)}</p>
      <h2>${e(game.name)}</h2>
      <p class="hero-teaser">${e(game.teaser)}</p>
      <div class="hero-actions">
        <a class="is-btn is-primary" ${launch.attrs}>${launch.external ? icon('play') : ''}${launch.label}</a>
        <a class="is-btn" href="${e(game.href)}" aria-label="${e(c.detail + ' · ' + game.name)}">${c.detail}</a>
      </div>
      <small>${line}</small>
    </div>
  </article>`;
}

export function renderHome(model) {
  const c = islandCopy[model.locale];
  const games = model.items.filter(g => g.place);
  // The hero opens on the first game, so the grid opens on another one to avoid repeating its art.
  const tiles = [...games];
  const first = tiles.findIndex(g => g.place.tile === 'large'), last = tiles.findLastIndex(g => g.place.tile === 'large');
  if (first >= 0) [tiles[first], tiles[last]] = [tiles[last], tiles[first]];
  return `<section class="home" data-showcase>
    <header class="home-head"><h1>${c.home}</h1><p>${c.choose}</p></header>
    <div class="hero" aria-live="polite">
      ${games.map((game, i) => heroPanel(game, model, c, i)).join('')}
    </div>
    <nav class="picker" aria-label="${c.pick}">
      ${games.map((game, i) => `<a href="${e(game.href)}" data-home-game="${game.slug}" data-pin="${game.slug}" aria-controls="info-${game.slug}" aria-current="${i === 0}">
        <img data-art="${game.place.art}" src="${smallCover(game)}" alt="" decoding="async"><span>${e(game.place.short?.[model.locale] || game.name)}</span>
      </a>`).join('')}
    </nav>
    <header class="home-all"><h2>${c.all}</h2><a class="is-btn" href="${stationHref(model.locale, 'games')}">${c.catalog}${icon('arrow')}</a></header>
    <div class="bento">${tiles.map(game => renderTile(game, c)).join('')}</div>
  </section>`;
}

function platformLink(game, platform, copy) {
  const channel = game.channels.find(ch => ch.platform === platform && ch.status === 'live');
  const label = platform === 'taptap' && channel?.channel === 'Play' ? 'TapTap Play' : platformLabel(platform, copy);
  if (!channel) return e(label);
  const href = channel.href || game.href + '#sc-game-channel-' + platform;
  const text = channel.copyKey === 'frontierWeb' ? copy.pilot : label;
  return `<a href="${e(href)}" data-platform="${e(platform)}" ${channel.href ? 'target="_blank" rel="noopener noreferrer"' : ''}>${e(text)}</a>`;
}

function genreFilters(games, locale) {
  const groups = Object.keys(genres).filter(id => id === 'all' || games.some(game => game.place?.genre === id));
  if (groups.length < 3) return ''; // No choice beyond “All” and a single genre.
  return `<div class="is-genres" role="group" aria-label="${islandCopy[locale].genres}">
    ${groups.map(id => {
      const group = genres[id], name = group[locale];
      const short = locale === 'en' && group.compact;
      return `<button type="button" data-genre="${id}" aria-pressed="${id === 'all'}">
        <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="${group.path}"/></svg>
        <span>${short ? `${short}<span class="is-genre-extra">${name.slice(short.length)}</span>` : name}</span>
        <span data-count></span>
      </button>`;
    }).join('')}
  </div>`;
}

export function renderLibrary(model) {
  const c = islandCopy[model.locale], list = stationHref(model.locale, 'games');
  const games = model.items.map(g => g.platforms ? g : islandGame(g, model.locale));
  const platforms = [...new Set(games.flatMap(g => g.platforms))];
  const heading = c[model.category || 'catalog'];
  if (model.category === 'online' && games.length > 0 && games.length <= 2 && !model.nextCursor && games.every(game => game.place)) {
    return `<section class="library ${games.length === 2 ? 'is-online-pair' : 'is-online'}">
      <header class="is-tools"><h1>${heading}</h1></header>
      <div class="online-features">
        ${games.map(game => `<div class="hero">${heroPanel(game, model, c, 0, true)}</div>`).join('')}
      </div>
    </section>`;
  }
  const emptyOnline = model.category === 'online' && model.emptyCategory && !games.length && !model.nextCursor;
  const emptyLabel = model.nextCursor || (model.category && model.emptyCategory === false) ? c.noPageMatches : c.noGames;
  const more = model.nextCursor ? `<a class="is-btn" href="${list}${model.category ? model.category + '/' : ''}?cursor=${encodeURIComponent(model.nextCursor)}">${c.more}</a>` : '';
  return `<section class="library" data-library>
    <header class="is-tools">
      <h1>${heading}</h1>
      ${games.length ? `<div class="is-filters">
        <label>${icon('search')}<input type="search" aria-label="${c.search}" placeholder="${c.searchHint || c.search}" maxlength="80"></label>
        <label>${icon('desktop')}<select aria-label="${c.platforms}"><option value="">${c.platforms}</option>${platforms.map(p => `<option value="${e(p)}">${e(platformLabel(p, c))}</option>`).join('')}</select>${icon('down')}</label>
      </div>` : ''}
    </header>
    ${genreFilters(games, model.locale)}
    <div class="is-shelf" aria-live="polite">
      ${games.map((g, i) => {
        const genre = g.place?.genre, group = genres[genre];
        const aliases = [g.name,g.title,g.genre,group?.['zh-Hant'],group?.en,g.place?.alias,g.place?.zh[0],g.place?.en[0],g.slug].join(' ');
        const line = g.platforms.map(p => platformLink(g, p, c)).join(' / ');
        return `<article class="is-card" data-game-slug="${e(g.slug)}" data-game-genre="${genre || ''}" data-keywords="${e(aliases)}" data-platforms="${e(g.platforms.join(' '))}">
          ${thumb(g, i >= 4)}
          <div><h2><a href="${e(g.href)}" aria-label="${e(g.name + ' · ' + c.detail)}">${e(g.name)}</a></h2>
            <p>${[e(g.genre),line].filter(Boolean).join(' · ') || e(g.summary)}</p>
            ${g.teaser ? `<p class="is-teaser">${e(g.teaser)}</p>` : ''}
          </div>
        </article>`;
      }).join('')}
    </div>
    <div class="is-empty" ${games.length ? 'hidden' : ''} role="status">
      <h2>${emptyOnline ? c.onlineTitle : games.length ? c.empty : emptyLabel}</h2>
      ${emptyOnline ? `<p>${c.onlineNote}</p>` : ''}
      ${games.length ? `<button class="is-btn" data-clear>${c.reset}</button>` : ''}
      <a class="is-btn is-primary" href="${emptyOnline ? list + 'single-player/' : list}">${emptyOnline ? c.browseSolo : c.all}${icon('arrow')}</a>
    </div>
    <div class="is-bottom">
      ${model.category && games.length ? `<a class="is-all" href="${list}">${c.all}</a>` : ''}
      <div class="is-pager" hidden><button aria-label="${c.prev}" data-prev>${icon('left')}</button><output></output><button aria-label="${c.next}" data-next>${icon('right')}</button></div>
      ${more}
    </div>
  </section>`;
}
