// Pure serverless invitation landing page for Cat Diary iOS Friend Visit (v1.2.0 M4).
// Zero database/R2 access, zero client-side JavaScript, zero free-text user input.

const APP_STORE_URL = 'https://apps.apple.com/app/id6830428076';
const MAX_LEVEL = 10;
const MAX_PHOTOS = 36;
const FURNITURE_COUNT = 34;

const COPY = {
  'zh-Hans': {
    htmlLang: 'zh-Hans',
    appName: '养猫日记本 · 小橘与雪球',
    badgeVisit: '猫房串门邀请',
    badgeReply: '串门回信卡片',
    headlineVisit: '有位朋友邀请你来猫房串门',
    headlineReply: '有位朋友来过猫房，捎来一句问候',
    headlineFallback: '推开木门，遇见属于你的小橘与雪球',
    subVisit: '安装《养猫日记本》后点击下方按钮，即可直接走进朋友布置的房间摸摸小橘。',
    subFallback: '免费单机手绘治愈系合成养猫手账，在安静的小屋里收集每一张拍立得回忆。',
    wechatTipTitle: '正在微信内打开',
    wechatTipBody: '请点击右上角「···」选择「在默认浏览器中打开」，即可一键唤起《养猫日记本》进屋串门。',
    roomLabel: '初始房间',
    bondLabel: '亲密度',
    bondValue: lv => `Lv.${lv}`,
    diaryLabel: '日记收集',
    diaryValue: p => `${p} / ${MAX_PHOTOS}`,
    furnLabel: '摆设家具',
    furnValue: n => `${n} 件`,
    duoTag: '小橘与雪球都在家',
    openInApp: '在《养猫日记本》中打开串门',
    downloadAppStore: '前往 App Store 免费下载',
    learnMore: '查看游戏介绍',
    learnMoreHref: '/zh-hant/games/cat-life-game/',
    privacyNote: '无账号登录 · 本地存档 · 串门链接含家具布局、进度数字与随机串门编号（用于识别自己的卡片与回信）；回信另含收件编号与预设问候编号，不含任何个人信息',
    rooms: { l: '客厅', b: '卧室', e: '玄关', y: '阳台', t: '小阁楼' },
    replies: [
      '小橘好可爱，摸摸！',
      '你家布置得真舒服',
      '我家小橘也想认识它',
      '下次还来串门'
    ]
  },
  'zh-Hant': {
    htmlLang: 'zh-Hant',
    appName: '養貓日記本 · 小橘與雪球',
    badgeVisit: '貓房串門邀請',
    badgeReply: '串門回信卡片',
    headlineVisit: '有位朋友邀請你來貓房串門',
    headlineReply: '有位朋友來過貓房，捎來一句問候',
    headlineFallback: '推開木門，遇見屬於你的小橘與雪球',
    subVisit: '安裝《養貓日記本》後點擊下方按鈕，即可直接走進朋友佈置的房間摸摸小橘。',
    subFallback: '免費單機手繪療癒系合成養貓手帳，在安靜的小屋裡收集每一張拍立得回憶。',
    wechatTipTitle: '正在微信內開啟',
    wechatTipBody: '請點擊右上角「···」選擇「在預設瀏覽器中開啟」，即可一鍵喚起《養貓日記本》進屋串門。',
    roomLabel: '初始房間',
    bondLabel: '親密度',
    bondValue: lv => `Lv.${lv}`,
    diaryLabel: '日記收集',
    diaryValue: p => `${p} / ${MAX_PHOTOS}`,
    furnLabel: '擺設家具',
    furnValue: n => `${n} 件`,
    duoTag: '小橘與雪球都在家',
    openInApp: '在《養貓日記本》中開啟串門',
    downloadAppStore: '前往 App Store 免費下載',
    learnMore: '查看遊戲介紹',
    learnMoreHref: '/games/cat-life-game/',
    privacyNote: '免帳號登入 · 本機存檔 · 串門連結含家具佈局、進度數字與隨機串門編號（用於識別自己的卡片與回信）；回信另含收件編號與預設問候編號，不含任何個人資訊',
    rooms: { l: '客廳', b: '臥室', e: '玄關', y: '陽台', t: '小閣樓' },
    replies: [
      '小橘好可愛，摸摸！',
      '你家佈置得真舒服',
      '我家小橘也想認識牠',
      '下次還來串門'
    ]
  },
  en: {
    htmlLang: 'en',
    appName: 'Cat Diary · Marmalade & Snowball',
    badgeVisit: 'Cat Room Invitation',
    badgeReply: 'Friend Visit Reply',
    headlineVisit: 'A friend invited you to visit their cat room',
    headlineReply: 'A friend dropped by and left a warm greeting',
    headlineFallback: 'Step inside a sunlit sketchbook home with Marmalade',
    subVisit: 'If Cat Diary is installed on your iPhone or iPad, tap below to step right into their decorated room and pet Marmalade.',
    subFallback: 'A cozy offline-first hand-painted cat companionship & merge-crafting diary for iPhone and iPad.',
    wechatTipTitle: 'Opened inside WeChat',
    wechatTipBody: 'Tap “···” in the top-right corner and choose “Open in Default Browser” to jump straight into Cat Diary.',
    roomLabel: 'Room',
    bondLabel: 'Bond',
    bondValue: lv => `Lv.${lv}`,
    diaryLabel: 'Diary',
    diaryValue: p => `${p} / ${MAX_PHOTOS}`,
    furnLabel: 'Placed Decor',
    furnValue: n => `${n} items`,
    duoTag: 'Marmalade & Snowball at home',
    openInApp: 'Open Room in Cat Diary',
    downloadAppStore: 'Download Free on the App Store',
    learnMore: 'Explore Cat Diary',
    learnMoreHref: '/en/games/cat-life-game/',
    privacyNote: 'No account required · Local saves · Visit links include decor layout, progress numbers, and a random visit ID (to recognize your own card and replies); replies add the recipient ID and preset greeting number, with no personal data',
    rooms: { l: 'Living Room', b: 'Bedroom', e: 'Entrance', y: 'Balcony', t: 'Attic Loft' },
    replies: [
      'Marmalade is adorable—gentle pets!',
      'Your room feels so warm and cozy',
      'My cat would love to meet Marmalade',
      "I'll come visit again soon"
    ]
  }
};

const RESERVED_KEYS = new Set(['v', 't', 'k', 'to', 'm', 'rm', 'xrm', 'sk', 'xq', 'r', 'rf', 'rn', 'f', 'lv', 'p']);
const RESPONSE_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function parseStrictInt(raw) {
  if (typeof raw !== 'string' || !/^-?[0-9]{1,9}$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : null;
}

function parseBase36Low64Bits(raw) {
  if (typeof raw !== 'string' || !/^[0-9a-z]{1,24}$/.test(raw)) return null;
  const mod = 1n << 64n;
  let acc = 0n;
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    const digit = code <= 0x39 ? BigInt(code - 0x30) : BigInt(code - 0x61 + 10);
    acc = (acc * 36n + digit) % mod;
  }
  return acc;
}

function collectKnownBits(mask, seenBits) {
  for (let bit = 0; bit < FURNITURE_COUNT; bit++) {
    if (((mask >> BigInt(bit)) & 1n) === 1n) {
      seenBits.add(bit);
    }
  }
}

export function parseCatDiaryVisit(searchParams) {
  const params = searchParams instanceof URLSearchParams ? searchParams : new URLSearchParams(searchParams || '');
  const dict = Object.create(null);
  for (const [key, value] of params.entries()) {
    if (RESERVED_KEYS.has(key) && Object.prototype.hasOwnProperty.call(dict, key)) {
      return null;
    }
    dict[key] = value;
  }

  if (dict.v !== '1') return null;
  if (dict.t !== 'h' && dict.t !== 'r') return null;
  if (typeof dict.k !== 'string' || !/^[0-9a-z]{8}$/.test(dict.k)) return null;
  if (typeof dict.rm !== 'string' || !/^[lbey]$/.test(dict.rm)) return null;

  let displayRoom = dict.rm;
  let hasLoftRoom = false;
  if (dict.xrm !== undefined) {
    if (dict.xrm !== 't') return null;
    hasLoftRoom = true;
    displayRoom = 't';
  }

  const rawLv = parseStrictInt(dict.lv);
  const rawPhotos = parseStrictInt(dict.p);
  if (rawLv === null || rawPhotos === null) return null;

  let skinIndex = 0;
  if (dict.sk !== undefined) {
    const rawSk = parseStrictInt(dict.sk);
    if (rawSk === null) return null;
    skinIndex = Math.min(3, Math.max(0, rawSk));
  }

  let hasXueqiu = false;
  if (dict.xq !== undefined) {
    if (dict.xq !== '0' && dict.xq !== '1') return null;
    hasXueqiu = dict.xq === '1';
  }

  const seenBits = new Set();
  const canonicalRoomMasks = [];
  let canonicalLegacyMask = null;
  if (dict.r !== undefined && dict.r !== '') {
    const parts = dict.r.split('-');
    if (parts.length > 4) return null;
    for (const part of parts) {
      const mask = parseBase36Low64Bits(part);
      if (mask === null) return null;
      const knownMask = mask & ((1n << BigInt(FURNITURE_COUNT)) - 1n);
      canonicalRoomMasks.push(knownMask);
      collectKnownBits(knownMask, seenBits);
    }
    while (canonicalRoomMasks.length > 0 && canonicalRoomMasks[canonicalRoomMasks.length - 1] === 0n) {
      canonicalRoomMasks.pop();
    }
  } else if (dict.f !== undefined && dict.f !== '') {
    const mask = parseBase36Low64Bits(dict.f);
    if (mask === null) return null;
    const knownMask = mask & ((1n << BigInt(FURNITURE_COUNT)) - 1n);
    if (knownMask > 0n) {
      canonicalLegacyMask = knownMask;
      collectKnownBits(knownMask, seenBits);
    }
  }

  let canonicalLoftMask = null;
  if (dict.rf !== undefined && dict.rf !== '') {
    const mask = parseBase36Low64Bits(dict.rf);
    if (mask === null) return null;
    const knownMask = mask & ((1n << BigInt(FURNITURE_COUNT)) - 1n);
    if (knownMask > 0n) {
      canonicalLoftMask = knownMask;
      collectKnownBits(knownMask, seenBits);
    }
  }

  let loftRenovation = null;
  if (dict.rn !== undefined && dict.rn !== '') {
    if (!/^[01][0-3]{4}$/.test(dict.rn)) return null;
    if (dict.rn !== '00000') {
      loftRenovation = dict.rn;
    }
  }

  let to = null;
  let messageIndex = null;
  if (dict.t === 'r') {
    if (typeof dict.to !== 'string' || !/^[0-9a-z]{8}$/.test(dict.to)) return null;
    const rawM = parseStrictInt(dict.m);
    if (rawM === null || rawM < 0 || rawM >= 4) return null;
    to = dict.to;
    messageIndex = rawM;
  }

  const level = Math.min(MAX_LEVEL, Math.max(1, rawLv));
  const photos = Math.min(MAX_PHOTOS, Math.max(0, rawPhotos));

  const canonicalPairs = [
    ['v', '1'],
    ['t', dict.t],
    ['k', dict.k]
  ];
  if (dict.t === 'r') {
    canonicalPairs.push(['to', to], ['m', String(messageIndex)]);
  }
  canonicalPairs.push(['rm', dict.rm]);
  if (hasLoftRoom) canonicalPairs.push(['xrm', 't']);
  if (skinIndex > 0) canonicalPairs.push(['sk', String(skinIndex)]);
  if (hasXueqiu) canonicalPairs.push(['xq', '1']);
  if (canonicalRoomMasks.length > 0) {
    canonicalPairs.push(['r', canonicalRoomMasks.map(m => m.toString(36)).join('-')]);
  } else if (canonicalLegacyMask !== null) {
    canonicalPairs.push(['f', canonicalLegacyMask.toString(36)]);
  }
  if (canonicalLoftMask !== null) canonicalPairs.push(['rf', canonicalLoftMask.toString(36)]);
  if (loftRenovation !== null) canonicalPairs.push(['rn', loftRenovation]);
  canonicalPairs.push(['lv', String(level)], ['p', String(photos)]);
  const canonicalQuery = canonicalPairs.map(([k, v]) => `${k}=${v}`).join('&');

  return {
    kind: dict.t,
    from: dict.k,
    to,
    messageIndex,
    room: displayRoom,
    skinIndex,
    hasXueqiu,
    furnitureCount: seenBits.size,
    loftRenovation,
    level,
    photos,
    canonicalQuery,
    customSchemeHref: `catlife://visit?${canonicalQuery}`
  };
}

function parseLanguageQuality(parts) {
  let q = 1;
  for (let i = 1; i < parts.length; i++) {
    const param = parts[i].trim();
    if (!param) continue;
    const eq = param.indexOf('=');
    if (eq === -1) continue;
    const name = param.slice(0, eq).trim().toLowerCase();
    if (name !== 'q') continue;
    const val = param.slice(eq + 1).trim();
    if (!/^(?:0(?:\.[0-9]{1,3})?|1(?:\.0{1,3})?)$/.test(val)) return 0;
    q = Number(val);
  }
  return q;
}

export function resolveCatDiaryVisitLocale(searchParams, acceptLanguage = '') {
  const explicit = searchParams.get('lang')?.trim().toLowerCase();
  if (explicit === 'en') return 'en';
  if (explicit === 'zh-hant' || explicit === 'zh-tw' || explicit === 'zh-hk') return 'zh-Hant';
  if (explicit === 'zh-hans' || explicit === 'zh-cn' || explicit === 'zh') return 'zh-Hans';

  const weighted = String(acceptLanguage)
    .split(',')
    .map((raw, idx) => {
      const parts = raw.split(';');
      const tag = parts[0].trim().toLowerCase().replaceAll('_', '-');
      return { tag, q: parseLanguageQuality(parts), idx };
    })
    .filter(item => item.tag && item.q > 0)
    .sort((a, b) => (b.q - a.q) || (a.idx - b.idx));

  for (const { tag } of weighted) {
    if (tag === 'en' || tag.startsWith('en-')) return 'en';
    if (tag === 'zh' || tag.startsWith('zh-')) {
      if (tag.includes('hant') || tag.includes('-tw') || tag.includes('-hk') || tag.includes('-mo')) {
        return 'zh-Hant';
      }
      return 'zh-Hans';
    }
  }
  return 'zh-Hans';
}

function buildLangHref(canonicalQuery, lang) {
  const prefix = canonicalQuery ? `/visit?${canonicalQuery}&lang=` : '/visit?lang=';
  return `${prefix}${lang}`;
}

export function handleCatDiaryVisit(request) {
  const url = new URL(request.url);
  if (url.pathname !== '/visit' && url.pathname !== '/visit/') return null;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, {
      status: 405,
      headers: { ...RESPONSE_HEADERS, Allow: 'GET, HEAD' }
    });
  }
  if (request.method === 'HEAD') {
    return new Response(null, { status: 200, headers: RESPONSE_HEADERS });
  }

  const locale = resolveCatDiaryVisitLocale(url.searchParams, request.headers.get('accept-language') || '');
  const copy = COPY[locale];
  const visit = parseCatDiaryVisit(url.searchParams);
  const ua = request.headers.get('user-agent') || '';
  const isWeChat = /\bMicroMessenger\//i.test(ua);

  const isReply = visit?.kind === 'r' && visit.messageIndex !== null;
  const headline = visit ? (isReply ? copy.headlineReply : copy.headlineVisit) : copy.headlineFallback;
  const subtitle = visit ? copy.subVisit : copy.subFallback;
  const replyQuote = isReply ? copy.replies[visit.messageIndex] : null;
  const q = visit ? visit.canonicalQuery : '';

  const html = `<!doctype html>
<html lang="${escapeHtml(copy.htmlLang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex, nofollow">
  <title>${escapeHtml(headline)} · ${escapeHtml(copy.appName)}</title>
  <style>
    :root {
      --ground: #f6ede0;
      --paper: #fffaf2;
      --well: #f5ecde;
      --cedar: #dec09b;
      --ink: #4e3524;
      --muted: #6e503c;
      --persimmon: #c64c1a;
      --persimmon-deep: #9e3910;
      --gold-fill: #f2c14e;
      --gold-ink: #523620;
    }
    * { box-sizing: border-box; }
    ::selection {
      background: rgba(242, 193, 78, 0.45);
      color: var(--ink);
    }
    :focus-visible {
      outline: 2.5px solid var(--persimmon);
      outline-offset: 2px;
    }
    body {
      margin: 0;
      min-height: 100svh;
      font-family: ui-rounded, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", sans-serif;
      background: radial-gradient(circle at 50% 0%, #fff7eb 0%, var(--ground) 72%);
      color: var(--ink);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px 16px 32px;
    }
    .lang-bar {
      display: flex;
      gap: 8px;
      margin-bottom: 14px;
      font-size: 13px;
      font-weight: 700;
    }
    .lang-bar a {
      color: var(--muted);
      text-decoration: none;
      padding: 6px 11px;
      border-radius: 999px;
      background: rgba(255, 250, 242, 0.72);
      border: 1px solid rgba(222, 192, 155, 0.7);
    }
    .lang-bar a:hover {
      border-color: var(--ink);
      color: var(--ink);
    }
    .lang-bar a[aria-current="page"] {
      background: var(--ink);
      color: var(--paper);
      border-color: var(--ink);
    }
    .card {
      width: 100%;
      max-width: 440px;
      background: var(--paper);
      border: 1.5px solid var(--cedar);
      border-radius: 24px;
      padding: 22px 20px 24px;
      box-shadow: 0 12px 28px rgba(78, 53, 36, 0.10);
      position: relative;
    }
    .tape {
      width: 68px;
      height: 14px;
      background: rgba(198, 76, 26, 0.42);
      border-radius: 3px;
      margin: -29px auto 14px;
      transform: rotate(-1.5deg);
    }
    .wechat-banner {
      background: #fff3da;
      border: 1.5px solid var(--gold-fill);
      color: var(--gold-ink);
      border-radius: 14px;
      padding: 12px 14px;
      margin-bottom: 16px;
      font-size: 13.5px;
      line-height: 1.5;
    }
    .wechat-banner strong {
      display: block;
      font-size: 14px;
      margin-bottom: 3px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 22px;
      line-height: 1.3;
      font-weight: 800;
      letter-spacing: -0.01em;
      text-wrap: balance;
    }
    .sub {
      margin: 0 0 14px;
      font-size: 14.5px;
      line-height: 1.55;
      color: var(--muted);
    }
    .duo-pill {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--well);
      color: var(--muted);
      border: 1px solid var(--cedar);
      margin-bottom: 14px;
    }
    .art-frame {
      width: 100%;
      aspect-ratio: 16 / 10;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid var(--cedar);
      background: var(--well);
      margin-bottom: 16px;
    }
    .art-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .quote {
      margin: 0 0 16px;
      padding: 12px 14px;
      background: var(--well);
      border: 1px solid var(--cedar);
      border-radius: 14px;
      font-size: 15.5px;
      font-weight: 800;
      color: var(--persimmon-deep);
      text-align: center;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 18px;
    }
    .stat {
      background: var(--well);
      border: 1px solid rgba(222, 192, 155, 0.75);
      border-radius: 13px;
      padding: 9px 12px;
    }
    .stat-label {
      display: block;
      font-size: 11.5px;
      font-weight: 700;
      color: var(--muted);
      margin-bottom: 2px;
    }
    .stat-value {
      font-size: 15px;
      font-weight: 800;
      color: var(--ink);
      font-variant-numeric: tabular-nums;
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 48px;
      padding: 12px 18px;
      border-radius: 15px;
      font-size: 16px;
      font-weight: 800;
      text-decoration: none;
      text-align: center;
    }
    .btn-primary {
      background: var(--persimmon);
      color: #ffffff;
      box-shadow: 0 4px 10px rgba(158, 57, 16, 0.28);
    }
    .btn-primary:hover {
      background: var(--persimmon-deep);
    }
    .btn-secondary {
      background: var(--well);
      color: var(--ink);
      border: 1.4px solid var(--cedar);
    }
    .btn-secondary:hover {
      border-color: var(--ink);
    }
    @media (prefers-reduced-motion: no-preference) {
      .btn, .lang-bar a {
        transition: background-color 140ms ease-out, border-color 140ms ease-out, transform 120ms ease-out;
      }
      .btn:active {
        transform: translateY(1px);
      }
    }
    .footer-links {
      margin-top: 16px;
      text-align: center;
      font-size: 13px;
    }
    .footer-links a {
      color: var(--persimmon-deep);
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .privacy {
      margin: 14px 0 0;
      font-size: 11.5px;
      line-height: 1.5;
      color: var(--muted);
      text-align: center;
    }
  </style>
</head>
<body>
  <nav class="lang-bar" aria-label="Language">
    <a href="${escapeHtml(buildLangHref(q, 'zh-Hans'))}"${locale === 'zh-Hans' ? ' aria-current="page"' : ''}>简体</a>
    <a href="${escapeHtml(buildLangHref(q, 'zh-Hant'))}"${locale === 'zh-Hant' ? ' aria-current="page"' : ''}>繁體</a>
    <a href="${escapeHtml(buildLangHref(q, 'en'))}"${locale === 'en' ? ' aria-current="page"' : ''}>English</a>
  </nav>
  <main class="card">
    <div class="tape" aria-hidden="true"></div>
    ${isWeChat ? `<section class="wechat-banner" role="note"><strong>${escapeHtml(copy.wechatTipTitle)}</strong>${escapeHtml(copy.wechatTipBody)}</section>` : ''}
    <h1>${escapeHtml(headline)}</h1>
    <p class="sub">${escapeHtml(subtitle)}</p>
    ${visit?.hasXueqiu ? `<span class="duo-pill">${escapeHtml(copy.duoTag)}</span>` : ''}
    <div class="art-frame">
      <img src="/images/games/cat-life-art/feature-home.webp" alt="${escapeHtml(copy.appName)}" width="720" height="450">
    </div>
    ${replyQuote ? `<blockquote class="quote">“${escapeHtml(replyQuote)}”</blockquote>` : ''}
    ${visit ? `<section class="stats" aria-label="${escapeHtml(copy.badgeVisit)}">
      <div class="stat"><span class="stat-label">${escapeHtml(copy.roomLabel)}</span><span class="stat-value">${escapeHtml(copy.rooms[visit.room] || copy.rooms.l)}</span></div>
      <div class="stat"><span class="stat-label">${escapeHtml(copy.bondLabel)}</span><span class="stat-value">${escapeHtml(copy.bondValue(visit.level))}</span></div>
      <div class="stat"><span class="stat-label">${escapeHtml(copy.diaryLabel)}</span><span class="stat-value">${escapeHtml(copy.diaryValue(visit.photos))}</span></div>
      <div class="stat"><span class="stat-label">${escapeHtml(copy.furnLabel)}</span><span class="stat-value">${escapeHtml(copy.furnValue(visit.furnitureCount))}</span></div>
    </section>` : ''}
    <div class="actions">
      ${visit ? `<a class="btn btn-primary" href="${escapeHtml(visit.customSchemeHref)}" data-catlife-open>${escapeHtml(copy.openInApp)}</a>` : ''}
      <a class="btn ${visit ? 'btn-secondary' : 'btn-primary'}" href="${APP_STORE_URL}" rel="noopener noreferrer" data-catlife-appstore>${escapeHtml(copy.downloadAppStore)}</a>
    </div>
    <div class="footer-links">
      <a href="${escapeHtml(copy.learnMoreHref)}">${escapeHtml(copy.learnMore)}</a>
    </div>
    <p class="privacy">${escapeHtml(copy.privacyNote)}</p>
  </main>
</body>
</html>`;

  return new Response(html, { status: 200, headers: RESPONSE_HEADERS });
}
