export const GAME_PLATFORMS = {
  macos: { icon: 'laptop', tone: 'mac' },
  ios: { icon: 'mobile', tone: 'ios' },
  wechat: { icon: 'wechat', tone: 'wechat' },
  steam: { icon: 'gamepad', tone: 'steam' },
  web: { icon: 'web', tone: 'web' },
  android: { icon: 'mobile', tone: 'android' },
};

export const ECOSYSTEM_PLATFORMS = ['ios', 'macos', 'wechat', 'steam'];

export const MAC_APP_STORE_URL = 'https://apps.apple.com/app/id6834426813';
export const IOS_APP_STORE_URL = 'https://apps.apple.com/app/id6830428076';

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

// Shared hub artwork for the games catalog (CG illustration, not a device capture).
export const GAMES_HUB_ART = {
  panorama: { url: ART + 'street.webp', width: 2400, height: 480 },
};

export const GAME_RELEASES = {
  'cat-life-game': {
    webRetired: true,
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
};

export function resolveGameCopy(game, locale) {
  const release = game?.slug ? GAME_RELEASES[game.slug] : null;
  const localized = release?.copy?.[locale] || release?.copy?.['zh-Hant'];
  return {
    title: localized?.title || game?.title || '',
    summary: localized?.summary || game?.summary || '',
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
  const webRetired = Boolean(release?.webRetired);
  const supportsBrowserLaunch = !webRetired && game?.launchPath === '/games/cat-life/';
  return {
    channels,
    screenshots,
    keyArt,
    panorama: release?.art?.panorama || null,
    features: release?.features || [],
    webRetired,
    supportsBrowserLaunch,
  };
}
