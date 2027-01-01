export const GAME_PLATFORMS = {
  macos: { icon: 'laptop', tone: 'mac' },
  ios: { icon: 'mobile', tone: 'ios' },
  wechat: { icon: 'wechat', tone: 'wechat' },
  crazygames: { icon: 'web', tone: 'crazygames' },
  taptap: { icon: 'zap', tone: 'taptap' },
  bilibili: { icon: 'gamepad', tone: 'bilibili' },
  steam: { icon: 'gamepad', tone: 'steam' },
  web: { icon: 'web', tone: 'web' },
  android: { icon: 'mobile', tone: 'android' },
};

export const ECOSYSTEM_PLATFORMS = ['ios', 'macos', 'wechat', 'crazygames', 'taptap', 'steam'];

export const MAC_APP_STORE_URL = 'https://apps.apple.com/app/id6834426813';
export const IOS_APP_STORE_URL = 'https://apps.apple.com/app/id6830428076';
export const STARFALL_MINER_CRAZYGAMES_URL = 'https://www.crazygames.com/game/starfall-miner-huf?bypassCache=ks29r';
export const STARFALL_TRAIL_TAPTAP_URL = 'https://www.taptap.cn/app/1141281';
export const REED_HAT_ANGLER_TAPTAP_PLAY_URL = 'https://play.taptap.com/g/nqy8c5-wei-mao-yu-pu';
export const THUNDER_1945_TAPTAP_PLAY_URL = 'https://play.taptap.com/g/84mbyf-thunder-1945-rogue-skies';
export const THUNDER_1945_BILIBILI_URL = 'https://www.bilibili.com/toy/thunder-1945/index.html';
export const THUNDERFORGE_TAPTAP_PLAY_URL = 'https://play.taptap.com/g/n58vqu-heaven-s-thunderforge';
export const AFFIX_OUTBREAK_TAPTAP_PLAY_URL = 'https://play.taptap.com/g/fsdgkg-affix-outbreak-greed';
export const ASHFALL_OUTPOST_TAPTAP_PLAY_URL = 'https://play.taptap.com/g/js4bht-ashfall-outpost';
export const BOBA_TYCOON_TAPTAP_URL = 'https://www.taptap.cn/app/1146741';
export const ANTIQUE_COIN_MATCH_TAPTAP_URL = 'https://www.taptap.cn/app/1138130';

const iosChannel = {
  id: 'ios-appstore',
  platform: 'ios',
  channel: 'App Store',
  status: 'live',
  primary: true,
  href: IOS_APP_STORE_URL,
  copyKey: 'catLifeIosAppStore',
};

const macChannel = {
  id: 'macos-appstore',
  platform: 'macos',
  channel: 'App Store',
  status: 'live',
  primary: false,
  href: MAC_APP_STORE_URL,
  copyKey: 'catLifeMac',
};

// Extensible per-game release channels for the frontend layout.
// Note: Content Admin publishing validation still expects browser runtime fields
// today; backend support for publishing native-only games is a separate follow-up.
const ART = '/images/games/cat-life-art/';
const ANGLER_ART = '/images/games/reed-hat-angler/';
const THUNDER_1945_ART = '/images/games/thunder-1945-rogue-skies/';
const THUNDERFORGE_ART = '/images/games/heaven-s-thunderforge/';
const AFFIX_ART = '/images/games/affix-outbreak-greed/';
const ASHFALL_ART = '/images/games/ashfall-outpost/';
const BOBA_ART = '/images/games/boba-tycoon/';
const COIN_ART = '/images/games/antique-coin-match/';
const MINER_ART = '/images/games/starfall-miner/';
const TRAIL_ART = '/images/games/starfall-trail/';

const wechatChannel = {
  id: 'wechat-minigame',
  platform: 'wechat',
  status: 'live',
  primary: false,
  href: null,
  qr: {
    url: ART + 'wechat-qr.jpg',
    width: 258,
    height: 258,
    searchName: '养猫日记本',
  },
  copyKey: 'catLifeWechat',
};

const starfallMinerCrazyGamesChannel = {
  id: 'crazygames-web',
  platform: 'crazygames',
  status: 'live',
  primary: true,
  href: STARFALL_MINER_CRAZYGAMES_URL,
  qr: {
    url: MINER_ART + 'crazygames-qr.svg',
    width: 240,
    height: 240,
    captionKey: 'crazygamesQrHint',
    altKey: 'crazygamesQrAlt',
  },
  copyKey: 'starfallMinerCrazyGames',
};

const starfallMinerWechatChannel = {
  id: 'wechat-minigame',
  platform: 'wechat',
  status: 'live',
  primary: false,
  href: null,
  searchOnly: {
    searchName: '星陨矿主',
  },
  copyKey: 'starfallMinerWechat',
};

const starfallTrailTapTapChannel = {
  id: 'taptap-store',
  platform: 'taptap',
  status: 'live',
  primary: true,
  href: STARFALL_TRAIL_TAPTAP_URL,
  qr: {
    url: TRAIL_ART + 'taptap-qr.svg',
    width: 240,
    height: 240,
    captionKey: 'taptapQrHint',
    altKey: 'taptapQrAlt',
  },
  copyKey: 'starfallTrailTapTap',
};

const tapTapPlayChannel = (href, art, copyKey) => ({
  id: 'taptap-play',
  platform: 'taptap',
  channel: 'Play',
  status: 'live',
  primary: true,
  href,
  qr: {
    url: art + 'taptap-play-qr.svg',
    width: 240,
    height: 240,
    captionKey: 'taptapPlayQrHint',
    altKey: 'taptapPlayQrAlt',
  },
  copyKey,
});

const antiqueCoinMatchTapTapChannel = {
  id: 'taptap-store',
  platform: 'taptap',
  status: 'live',
  primary: true,
  href: ANTIQUE_COIN_MATCH_TAPTAP_URL,
  qr: {
    url: COIN_ART + 'taptap-qr.svg',
    width: 240,
    height: 240,
    captionKey: 'taptapQrHint',
    altKey: 'taptapQrAlt',
  },
  copyKey: 'antiqueCoinMatchTapTap',
};

// Shared hub artwork for the games catalog (CG illustration, not a device capture).
export const GAMES_HUB_ART = {
  panorama: { url: ART + 'street.webp', width: 2400, height: 480 },
};

export const GAME_RELEASES = {
  'shanhe-yexing': {
    category: 'online',
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '山河夜行',
        summary: '洛陽城門前，選一把橫刀、一柄靈杖，或一支拂塵。從「洛陽遺城」啟程，與其他俠客同遊九境。',
        featuresKicker: '三宗武學',
        featuresTitle: '踏入洛陽，你想走哪一條路？',
        platformsIntro: '用電腦或手機瀏覽器打開遊戲，選好門派，再用 Google 帳號登入洛陽服。',
        languages: '簡體中文',
        notesLabel: '角色進度',
        notesText: '遊戲會將俠客修為同步到雲端。換裝置時，請在遊戲內使用相同的 Google 帳號。',
      },
      en: {
        title: 'Shanhe Yexing',
        summary: 'At the gates of Luoyang, choose a blade, a staff or a ritual whisk. Start in the old city and explore nine realms alongside other players in this ink-wash martial arts RPG.',
        featuresKicker: 'Three schools',
        featuresTitle: 'Who will you be in Luoyang?',
        platformsIntro: 'Open the game on a computer or phone, choose a class and sign in with Google on the Luoyang server.',
        languages: 'Simplified Chinese',
        notesLabel: 'Character progress',
        notesText: 'The game saves your progress in the cloud. Sign in with the same Google account when you switch devices.',
      },
    },
    art: {
      key: { url: '/images/games/island/shanhe.webp', width: 1280, height: 720 },
      screen: { url: '/images/games/shanhe-yexing/luoyang.webp', width: 1140, height: 1440 },
    },
    features: [{ key: 'shanheWarrior' }, { key: 'shanheMage' }, { key: 'shanheHealer' }],
    channels: [{ id: 'shanhe-web', platform: 'web', status: 'live', primary: true,
      href: 'https://stationcat.cloud.run/', copyKey: 'shanheWeb' }],
  },
  'frontier-legends': {
    category: 'online',
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '拓荒者傳奇',
        summary: '在松溪谷安家，搭起風力工坊。備好乾糧，從營旗出發，和其他拓荒者爭奪六個據點。',
        featuresKicker: '邊境爭奪',
        featuresTitle: '從營旗出發',
        platformsIntro: '登入或註冊 Station Cat 會員即可遊玩。最多 24 人同時在線，滿員時依序候補。',
        languages: '繁體中文、英文',
        notesLabel: '如何接續進度',
        notesText: '原有角色可直接接續，進度儲存在雲端。換裝置前請在「角色存檔」選擇「立即保存」，等到待確認筆數歸零。',
      },
      en: {
        title: 'Frontier Legends',
        summary: 'Build a wind-powered workshop in Pinevale. Pack rations and set out from your banner to compete for six outposts.',
        featuresKicker: 'Frontier outposts',
        featuresTitle: 'Set out from your banner',
        platformsIntro: 'Sign in or register with Station Cat to play. Up to 24 players can be online at once. Join the queue when full.',
        languages: 'Traditional Chinese and English',
        notesLabel: 'Continuing your journey',
        notesText: 'Continue your existing character with cloud saves. Before switching devices, choose Save now and wait for zero pending actions.',
      },
    },
    art: {
      key: { url: '/images/games/island/frontier.webp', width: 1200, height: 675 },
      screen: { url: '/images/games/frontier-legends/pinevale.webp', width: 1280, height: 720 },
    },
    features: [{ key: 'frontierScout' }, { key: 'frontierSupplies' }, { key: 'frontierReports' }],
    channels: [{ id: 'frontier-web', platform: 'web', status: 'live', primary: true,
      href: '/games/frontier-2a/', copyKey: 'frontierWeb' }],
  },
  'cat-life-game': {
    category: 'single-player',
    webRetired: true,
    modernLayout: true,
    copy: {
      'zh-Hant': {
        title: '養貓日記本 · 小橘與雪球',
        summary: '在 Mac 上打工賺金幣，為貓咪佈置新家，出門逛逛貓町。喜歡手作？在 iPhone 或 iPad 上合成玩具，和小橘、雪球一起收集日記照片。',
      },
      en: {
        title: 'Cat Diary · Marmalade',
        summary: 'Take a job, furnish a home for your cats and explore Cat Town on Mac. On iPhone and iPad, craft toys and fill a photo diary with Marmalade and Snowball.',
      },
    },
    // Key art and feature sprites are promotional CG illustrations from the
    // native game's art set; they intentionally replace device screenshots.
    art: {
      key: { url: ART + 'key-art.webp', small: ART + 'key-art-720.webp', width: 1200, height: 1200 },
      panorama: GAMES_HUB_ART.panorama,
    },
    features: [
      { key: 'work', image: ART + 'feature-work.webp', width: 400, height: 492 },
      { key: 'care', image: ART + 'feature-care.webp', width: 480, height: 378 },
      { key: 'home', image: ART + 'feature-home.webp', width: 400, height: 416 },
      { key: 'town', image: ART + 'feature-town.webp', width: 400, height: 470 },
    ],
    channels: [iosChannel, macChannel, wechatChannel],
  },
  'reed-hat-angler': {
    category: 'single-player',
    webRetired: false,
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '葦帽漁鋪',
        summary: '戴上葦帽，陪小橘游釣蘆花湖、楓峽湖與霜鏡湖。浮漂沉水時提竿收線，賣魚升級釣具與魚餌，找齊十二種湖中珍魚。',
        featuresKicker: 'COZY FISHING',
        featuresTitle: '魚往外衝時，先鬆手',
        platformsIntro: '支援在 TapTap Play 瀏覽器即點即玩，也可手機掃碼隨時甩竿。',
        languages: '遊戲介面支援簡體中文與 English。',
        notesLabel: '遊玩與存檔說明',
        notesText: '在 TapTap Play 打開即玩，無需下載安裝；遊戲內支援存檔碼備份與 TapTap 排行榜紀錄。',
        closingTitle: '戴上葦帽，到湖邊甩出一竿。',
        closingText: '立即前往 TapTap Play 免費即開即玩，或掃碼在手機上體驗《葦帽漁鋪》。',
      },
      en: {
        title: 'Reed Hat Angler',
        summary: 'Put on your reed hat and fish Reed Lake, Maple Lake, and Frost Lake. Hold to reel before tension hits red, trade your catch to upgrade tackle, and land all twelve species.',
        featuresKicker: 'COZY FISHING',
        featuresTitle: 'When the fish runs, let the line out',
        platformsIntro: 'Play instantly in your browser on TapTap Play, or scan the QR code on your phone.',
        languages: 'Game interface supports English and Simplified Chinese.',
        notesLabel: 'Play & saves',
        notesText: 'Launch free right inside TapTap Play with zero download; includes in-game backup codes and TapTap leaderboards.',
        closingTitle: 'Pull on your reed hat and cast a line.',
        closingText: 'Jump straight into Reed Hat Angler on TapTap Play, or scan the QR code on mobile.',
      },
    },
    art: {
      key: { url: ANGLER_ART + 'key-art.webp', small: ANGLER_ART + 'key-art-720.webp', width: 1000, height: 1000 },
    },
    features: [
      { key: 'anglerLakes', icon: 'waves', tone: 'slate' },
      { key: 'anglerCast', icon: 'fish', tone: 'warm' },
      { key: 'anglerShop', icon: 'store', tone: 'amber' },
      { key: 'anglerBook', icon: 'book', tone: 'sage' },
    ],
    channels: [tapTapPlayChannel(REED_HAT_ANGLER_TAPTAP_PLAY_URL, ANGLER_ART, 'reedHatAnglerTapTapPlay')],
  },
  'thunder-1945-rogue-skies': {
    category: 'single-player',
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '雷霆 1945：肉鴿空戰',
        summary: '空中堡壘的兩門大砲，先拆哪一門？瞄準一側機翼，擊落砲塔，衝進白圈接住它。接下來的 20 秒，這門砲就裝在你的戰機上。',
        featuresKicker: 'THUNDER 1945',
        featuresTitle: '穿過彈幕，搶下首領的砲',
        platformsIntro: '在 TapTap Play 或嗶哩嗶哩開啟遊戲，手機和電腦都能玩。',
        languages: '繁體中文、簡體中文、英文',
        notesLabel: '操作方式',
        notesText: '按住拖動戰機，鬆手發射飛彈。用鍵盤時，以方向鍵移動，空白鍵引爆炸彈。',
      },
      en: {
        title: 'Thunder 1945: Rogue Skies',
        summary: 'The flying fortress has two cannons. Which one do you want? Shoot a turret off its wing, then fly into the white ring to catch it. For the next 20 seconds, that cannon is yours.',
        featuresKicker: 'THUNDER 1945',
        featuresTitle: 'Fly through the barrage and steal a cannon',
        platformsIntro: 'Play on a phone or computer with TapTap Play or Bilibili.',
        languages: 'English, Traditional Chinese and Simplified Chinese',
        notesLabel: 'Controls',
        notesText: 'Drag to steer and release to fire your missiles. On a keyboard, use the arrow keys to move and Space to drop a bomb.',
      },
    },
    art: {
      key: { url: '/images/games/island/thunder1945.webp', width: 1200, height: 900 },
      screen: { url: THUNDER_1945_ART + 'fortress.webp', width: 780, height: 1688 },
    },
    features: [{ key: 'thunderVolley' }, { key: 'thunderGraze' }, { key: 'thunderBuild' }, { key: 'thunderTurret' }],
    channels: [
      tapTapPlayChannel(THUNDER_1945_TAPTAP_PLAY_URL, THUNDER_1945_ART, 'thunderTapTapPlay'),
      {
        id: 'bilibili-toy', platform: 'bilibili', status: 'live', primary: false,
        href: THUNDER_1945_BILIBILI_URL, copyKey: 'thunderBilibili',
        qr: { url: THUNDER_1945_ART + 'bilibili-qr.svg', width: 240, height: 240,
          captionKey: 'bilibiliQrHint', altKey: 'bilibiliQrAlt' },
      },
    ],
  },
  'heaven-s-thunderforge': {
    category: 'single-player',
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '天劫煉器宗',
        summary: '一件仙寶已經出爐，你還敢再敲三錘嗎？在《天劫煉器宗》裡引雷鍛打，收集 112 種法寶。渡過天劫後，帶著得意之作登上照妖臺，試試能否破開齊天大聖的分身。',
        featuresKicker: 'THUNDERFORGE',
        featuresTitle: '這一爐，收錘還是再賭一把？',
        platformsIntro: '在電腦或手機瀏覽器開啟 TapTap Play，無需安裝。',
        languages: '支援繁體中文、簡體中文、英文等多種語言。',
        notesLabel: '操作方式',
        notesText: '點按「引雷鍛打」累積靈力，留意下方的爐溫。準備好時，點按「開爐渡劫」。',
      },
      en: {
        title: "Heaven's Thunderforge",
        summary: "Your relic is ready. Would you risk three more strikes? Call down lightning to forge 112 different relics, weather the heavenly trial, then test your best creation against the Monkey King's double.",
        featuresKicker: 'THUNDERFORGE',
        featuresTitle: 'Stop here or risk three more strikes?',
        platformsIntro: 'Play in a desktop or mobile browser on TapTap Play. No installation required.',
        languages: 'Available in English, Traditional Chinese, Simplified Chinese and more.',
        notesLabel: 'Controls',
        notesText: 'Click or tap to hammer the relic. Watch the energy and heat gauges, then open the furnace to face the storm.',
      },
    },
    art: {
      key: { url: '/images/games/island/thunderforge.webp', width: 600, height: 800 },
      screen: { url: THUNDERFORGE_ART + 'forge.webp', width: 390, height: 844 },
    },
    features: [
      { key: 'forgeHammer' },
      { key: 'forgeStorm' },
      { key: 'forgeDuel' },
      { key: 'forgeDisplay' },
    ],
    channels: [tapTapPlayChannel(THUNDERFORGE_TAPTAP_PLAY_URL, THUNDERFORGE_ART, 'thunderforgeTapTapPlay')],
  },
  'affix-outbreak-greed': {
    category: 'single-player',
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '詞條失控：貪婪試煉',
        summary: '血怒劍讓你每揮一刀就掉 2 點生命。你會帶著它去挑戰寶箱王嗎？在這款 3D 動作肉鴿遊戲裡，每一波都能換上新裝備。打贏之後，還得決定要帶著戰利品回城，還是賭上這一趟的收穫再闖一層。',
        featuresKicker: 'MIMIC KING',
        featuresTitle: '藍門回城，還是紅門再戰？',
        platformsIntro: '在手機或電腦瀏覽器開啟 TapTap Play，無需安裝。',
        languages: '支援簡體中文與英文。',
        notesLabel: '操作方式',
        notesText: '拖曳移動，靠近敵人會自動連斬。看見地上的紅圈，點一下就能突進閃避。',
      },
      en: {
        title: 'Affix Outbreak: Greed',
        summary: 'Blood Edge costs you 2 HP with every swing. Would you take it into a fight with the Mimic King? Pick new gear between waves in this 3D action roguelite, then decide whether to bank your loot or push on to the next floor.',
        featuresKicker: 'MIMIC KING',
        featuresTitle: 'Take the blue gate or push through the red?',
        platformsIntro: 'Open TapTap Play in a phone or desktop browser. No installation required.',
        languages: 'Available in Simplified Chinese and English.',
        notesLabel: 'Controls',
        notesText: 'Drag to move. Your knight swings automatically at close range. When a red circle appears, tap to dash clear.',
      },
    },
    art: {
      key: { url: '/images/games/island/affix.webp', width: 600, height: 800 },
      screen: { url: AFFIX_ART + 'arena.webp', width: 390, height: 844 },
    },
    features: [
      { key: 'affixArena' },
      { key: 'affixStorm' },
      { key: 'affixMimic' },
      { key: 'affixGates' },
    ],
    channels: [tapTapPlayChannel(AFFIX_OUTBREAK_TAPTAP_PLAY_URL, AFFIX_ART, 'affixTapTapPlay')],
  },
  'ashfall-outpost': {
    category: 'single-player',
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '餘燼哨站',
        summary: '天黑前只有 60 秒。在廢棄公路上搜集物資、架起木牆，守住 17 號營地。想讓求救電台重新響起，還得離開火堆，去找重型感染者身上的電池。',
        featuresKicker: 'OUTPOST 17',
        featuresTitle: '先做矛，還是先築牆？',
        platformsIntro: '在手機或電腦瀏覽器開啟 TapTap Play，無需安裝。',
        languages: '支援繁體中文、簡體中文、英文等 14 種語言。',
        notesLabel: '操作方式',
        notesText: '點一下目標就能走近，按住攻擊鍵可連續採集或出招。使用鍵盤時，以方向鍵移動，空白鍵攻擊，Enter 鍵互動。',
      },
      en: {
        title: 'Ashfall Outpost',
        summary: 'You have 60 seconds until dark. Scavenge the abandoned highway and fortify Outpost 17 before the infected arrive. To get the SOS radio working, leave the fire and hunt down the heavies carrying its batteries.',
        featuresKicker: 'OUTPOST 17',
        featuresTitle: 'A spear or a wall before nightfall?',
        platformsIntro: 'Open TapTap Play in a phone or desktop browser. No installation required.',
        languages: 'Available in 14 languages, including English, Traditional Chinese and Simplified Chinese.',
        notesLabel: 'Controls',
        notesText: 'Tap a target to approach it. Hold the attack button to gather or fight. On a keyboard, use the arrow keys to move, Space to attack and Enter to interact.',
      },
    },
    art: {
      key: { url: '/images/games/island/ashfall.webp', width: 600, height: 800 },
      screen: { url: ASHFALL_ART + 'night-watch.webp', width: 390, height: 844 },
    },
    features: [
      { key: 'ashfallSpear' },
      { key: 'ashfallCamp' },
      { key: 'ashfallNight' },
      { key: 'ashfallRadio' },
    ],
    channels: [tapTapPlayChannel(ASHFALL_OUTPOST_TAPTAP_PLAY_URL, ASHFALL_ART, 'ashfallTapTapPlay')],
  },
  'boba-tycoon': {
    category: 'single-player',
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '打工首富記',
        summary: '實習時被主管搶走提案，還丟了工作。從一間奶茶店重新出發，招募夥伴、升級店面，把生意一路做到商業航太。',
        featuresKicker: 'IDLE TYCOON',
        featuresTitle: '從一杯奶茶到一座商業大樓',
        platformsIntro: '《打工首富記》目前在 TapTap 提供試玩版。',
        languages: '遊戲介面為簡體中文，採用直向螢幕。',
        notesLabel: '試玩說明',
        notesText: '離線期間仍有收益。想領取額外的廣告獎勵，需完整看完影片。',
        closingTitle: '今天要開哪一層？',
        closingText: '到 TapTap 試玩《打工首富記》，從第一杯奶茶開始。',
      },
      en: {
        title: 'Boba Tycoon',
        summary: 'Your boss takes credit for your pitch and fires you. Start over at a bubble tea counter, hire a team and grow your business floor by floor, all the way to spaceflight.',
        featuresKicker: 'IDLE TYCOON',
        featuresTitle: 'From a tea counter to an office tower',
        platformsIntro: 'The Boba Tycoon demo is available on TapTap under the name 打工首富记.',
        languages: 'The game uses Simplified Chinese and a portrait layout.',
        notesLabel: 'About the demo',
        notesText: 'Earn income while away. Bonus ad rewards require watching the full video.',
        closingTitle: 'What will you open upstairs?',
        closingText: 'Try the TapTap demo and serve your first cup of bubble tea.',
      },
    },
    art: {
      key: { url: BOBA_ART + 'milktea.jpg', width: 940, height: 529 },
      screen: { url: BOBA_ART + 'tower.webp', width: 390, height: 760 },
    },
    features: [
      { key: 'bobaStore', icon: 'store', tone: 'warm' },
      { key: 'bobaFloors', icon: 'layers', tone: 'amber' },
      { key: 'bobaTeam', icon: 'trophy', tone: 'sage' },
      { key: 'bobaIdle', icon: 'sparkles', tone: 'slate' },
    ],
    channels: [{
      id: 'taptap-store', platform: 'taptap', status: 'live', primary: true,
      href: BOBA_TYCOON_TAPTAP_URL, copyKey: 'bobaTycoonTapTap',
      qr: { url: BOBA_ART + 'taptap-qr.svg', width: 240, height: 240, captionKey: 'taptapQrHint', altKey: 'taptapQrAlt' },
    }],
  },
  'antique-coin-match': {
    category: 'single-player',
    webRetired: false,
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '古泉翻翻樂',
        summary: '夜色老城古玩街挑燈開攤，在墨綠絨布的舊物堆中翻找歷代古錢。收齊三枚消除續時，用放大鏡識破鐵芯假幣，輕刷包漿評級入冊，收藏 28 枚古泉圖錄。',
        featuresKicker: 'ANTIQUE PUZZLE',
        featuresTitle: '這枚古錢，該不該放進托盤？',
        platformsIntro: '現已登陸 TapTap，零內購、無強制廣告，點擊直達或手機掃碼即可體驗。',
        languages: '遊戲介面提供簡體中文，收錄三首原創古風場景配樂。',
        notesLabel: '平台與玩法說明',
        notesText: '在 TapTap 免費體驗完整兩大章節（老城古玩街與古都鬼市共 36 關），支持隨時重新開檔。',
        closingTitle: '挑燈開攤，細辨真品古泉。',
        closingText: '前往 TapTap 官方頁面或掃碼開啟《古泉翻翻樂》，一口氣清完整攤！',
      },
      en: {
        title: 'Antique Coin Match',
        summary: 'Open a lantern-lit stall on an old antique street. Match triples of historic bronze coins on emerald velvet, spot iron-core fakes with a loupe, brush patina in your study, and catalog 28 rare coins.',
        featuresKicker: 'ANTIQUE PUZZLE',
        featuresTitle: 'Does this coin belong in your tray?',
        platformsIntro: 'Available free on TapTap with zero ads or in-app purchases — open directly or scan the QR code.',
        languages: 'Game interface is in Simplified Chinese, accompanied by three original traditional-style tracks.',
        notesLabel: 'Platform & chapters',
        notesText: 'Play free on TapTap across 36 stages spanning the Old Antique Street and the candlelight Ghost Market.',
        closingTitle: 'Light the lantern and inspect the stall.',
        closingText: 'Open Antique Coin Match on TapTap or scan the QR code to start sorting historic coins.',
      },
    },
    art: {
      key: { url: COIN_ART + 'card-art.webp', small: COIN_ART + 'card-art-720.webp', width: 1200, height: 675 },
    },
    features: [
      { key: 'coinMatch', icon: 'layers', tone: 'warm' },
      { key: 'coinLoupe', icon: 'search', tone: 'amber' },
      { key: 'coinBrush', icon: 'sparkles', tone: 'sage' },
      { key: 'coinAtlas', icon: 'book', tone: 'slate' },
    ],
    channels: [antiqueCoinMatchTapTapChannel],
  },
  'starfall-miner': {
    category: 'single-player',
    webRetired: false,
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '星隕礦主',
        summary: '五分鐘一局的深層星礦掘金與撤離冒險：挖穿星隕礦脈、搭配局內肉鴿強化，帶回珍稀礦石鍛造隨機詞條工具，把礦主小屋裝滿星際藏品。',
        featuresKicker: 'CORE LOOP',
        featuresTitle: '還剩幾秒，要再挖一塊嗎？',
        platformsIntro: '支援瀏覽器即時公開試玩，也可在微信小遊戲裡直接搜尋遊玩。',
        languages: 'CrazyGames 網頁版支援英文與簡體中文；微信小遊戲版提供簡體中文。',
        notesLabel: '遊玩與進度說明',
        notesText: 'CrazyGames 打開網頁即可免費即時試玩；手機端可掃碼前往，或直接打開微信小遊戲搜尋「星陨矿主」隨時開局。',
        closingTitle: '拎起星能礦鎬，立刻下礦。',
        closingText: '五分鐘就能跑完一趟撤離循環——馬上在 CrazyGames 試玩，或到微信小遊戲搜尋「星陨矿主」。',
      },
      en: {
        title: 'Starfall Miner',
        summary: 'A punchy 5-minute deep-mining and extraction loop: carve through meteoric veins, stack roguelite upgrades mid-run, forge random-affix tools, and deck out your miner cabin with relics.',
        featuresKicker: 'CORE LOOP',
        featuresTitle: 'One more crystal or time to head back?',
        platformsIntro: 'Jump straight in on CrazyGames in your browser, or search inside WeChat Mini Games.',
        languages: 'CrazyGames supports English and Simplified Chinese; the WeChat Mini Game is in Simplified Chinese.',
        notesLabel: 'Play & saves',
        notesText: 'Play free right in your browser on CrazyGames with zero download, scan the QR code on mobile, or search "星陨矿主" in WeChat Mini Games.',
        closingTitle: 'Grab your drill and head underground.',
        closingText: 'Run a full 5-minute mining extraction on CrazyGames, or search "星陨矿主" inside WeChat Mini Games.',
      },
    },
    art: {
      key: { url: MINER_ART + 'key-art.webp', small: MINER_ART + 'key-art-720.webp', width: 1200, height: 675 },
    },
    features: [
      { key: 'minerDig', image: MINER_ART + 'feature-mine.webp', width: 400, height: 433 },
      { key: 'minerBuild', image: MINER_ART + 'feature-roguelite.webp', width: 320, height: 866 },
      { key: 'minerForge', image: MINER_ART + 'feature-forge.webp', width: 420, height: 576 },
      { key: 'minerCabin', image: MINER_ART + 'feature-cabin.webp', width: 400, height: 525 },
    ],
    channels: [starfallMinerCrazyGamesChannel, starfallMinerWechatChannel],
  },
  'starfall-trail': {
    category: 'single-player',
    webRetired: false,
    modernLayout: true,
    staticCatalog: true,
    copy: {
      'zh-Hant': {
        title: '鐵履逐星',
        summary: '明快手繪賽璐璐風格的俯視角坦克動作冒險：駕駛三款特色戰車，橫跨六大戰役 36 道關卡，改造車間火力與星隼導彈，衝擊賽季遠征榜單。',
        featuresKicker: 'TANK ACTION',
        featuresTitle: '開進下一場戰役前，先選一輛戰車',
        platformsIntro: '現已登陸 TapTap，支援點擊直達或手機掃碼進入官方頁面體驗。',
        languages: '遊戲介面提供簡體中文。',
        notesLabel: '平台與體驗說明',
        notesText: '透過 TapTap 進入官方頁面，手機可直接掃描二維碼打開，隨時開啟單局爽快戰役與賽季遠征。',
        closingTitle: '發動履帶，駛向星隕要塞。',
        closingText: '前往 TapTap 官方頁面或掃碼開啟《鐵履逐星》，體驗 36 關戰役與車間改裝。',
      },
      en: {
        title: 'Starfall Trail',
        summary: 'Cel-shaded top-down tank action across 6 hand-painted campaigns and 36 missions. Pilot three distinct tanks, upgrade twin secondary weapons in the workshop, and climb seasonal expedition leaderboards.',
        featuresKicker: 'TANK ACTION',
        featuresTitle: 'Pick a tank for the next mission',
        platformsIntro: 'Available on TapTap — open the official page directly or scan the QR code on your phone.',
        languages: 'Game interface is in Simplified Chinese.',
        notesLabel: 'Platform & access',
        notesText: 'Open the official TapTap page directly or scan the QR code on mobile to launch into campaigns and seasonal expeditions.',
        closingTitle: 'Roll out toward the Starfall Fortress.',
        closingText: 'Visit the official TapTap page or scan the QR code to jump into Starfall Trail.',
      },
    },
    art: {
      key: { url: TRAIL_ART + 'key-art.webp', small: TRAIL_ART + 'key-art-720.webp', width: 1200, height: 675 },
      emblem: { url: TRAIL_ART + 'emblem.webp', width: 400, height: 400 },
    },
    features: [
      { key: 'trailCampaigns', icon: 'map', tone: 'warm' },
      { key: 'trailTanks', icon: 'crosshair', tone: 'sage' },
      { key: 'trailWorkshop', icon: 'wrench', tone: 'amber' },
      { key: 'trailSeason', icon: 'trophy', tone: 'slate' },
    ],
    channels: [starfallTrailTapTapChannel],
  },
};

const STATIC_GAME_SLUGS = Object.keys(GAME_RELEASES).filter(key => GAME_RELEASES[key].staticCatalog);

function buildStaticGameDto(slug, locale) {
  const release = GAME_RELEASES[slug];
  if (!release || !release.staticCatalog) return null;
  const localized = release.copy?.[locale] || release.copy?.['zh-Hant'] || {};
  const prefix = locale === 'en' ? '/en' : '';
  return {
    id: `static-${slug}`,
    slug,
    href: `${prefix}/games/${slug}/`,
    title: localized.title || slug,
    summary: localized.summary || '',
    screenshots: [],
    supportedDevices: [],
    launchPath: null,
  };
}

export function staticCatalogItems(locale) {
  return STATIC_GAME_SLUGS.map(slug => buildStaticGameDto(slug, locale)).filter(Boolean);
}

export function findStaticGame(slug, locale) {
  return buildStaticGameDto(slug, locale);
}

export function resolveGameCopy(game, locale) {
  const release = game?.slug ? GAME_RELEASES[game.slug] : null;
  const localized = release?.copy?.[locale] || release?.copy?.['zh-Hant'];
  return {
    title: localized?.title || game?.title || '',
    summary: localized?.summary || game?.summary || '',
    featuresKicker: localized?.featuresKicker || null,
    featuresTitle: localized?.featuresTitle || null,
    platformsIntro: localized?.platformsIntro || null,
    languages: localized?.languages || null,
    notesLabel: localized?.notesLabel || null,
    notesText: localized?.notesText || null,
    closingTitle: localized?.closingTitle || null,
    closingText: localized?.closingText || null,
  };
}

export function resolveGameDistribution(game) {
  const release = game?.slug ? GAME_RELEASES[game.slug] : null;
  const channels = Array.isArray(game?.channels) && game.channels.length
    ? game.channels
    : (release?.channels || []);
  const screenshots = game?.screenshots || [];
  // Prefer curated key art; fall back to the first published screenshot for other games.
  const keyArt = release?.art?.key
    || (screenshots[0] ? { url: screenshots[0].url, width: screenshots[0].width || 1280, height: screenshots[0].height || 900 } : null);
  const cardArt = release?.art?.card || keyArt;
  const webRetired = Boolean(release?.webRetired);
  const modernLayout = Boolean(release?.modernLayout || webRetired);
  const supportsBrowserLaunch = !webRetired && game?.launchPath === '/games/cat-life/';
  return {
    channels,
    screenshots,
    keyArt,
    cardArt,
    panorama: release?.art?.panorama || null,
    screen: release?.art?.screen || null,
    features: release?.features || [],
    webRetired,
    modernLayout,
    supportsBrowserLaunch,
  };
}
