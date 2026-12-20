import { MAC_APP_STORE_URL } from './gamePlatforms.js';
import { escapeMusicHtml as e } from './musicRender.js';

export const macCopy = {
  'zh-Hant': {
    title: '養貓日記本 · Mac 版',
    name: '養貓日記本',
    back: '查看所有版本',
    subtitle: '下班了，回家陪貓。',
    summary: '從一隻小橘貓、一間小屋開始。在貓町找份工作，替窗邊添張軟墊，再留點時間陪牠玩。',
    availability: 'Mac App Store 正式上架',
    requirements: '付費遊戲 · 需要 macOS 14 或以上版本',
    homeAlt: 'Mac 版遊戲畫面：小橘坐在貓跳台旁，右側可查看心情和餵食選項',
    workAlt: '打工畫面：選擇工作，查看工時、體力與報酬',
    day: '在貓町的一天',
    moments: [
      ['出門前，先餵飽小橘', '看一眼牠的心情和體力，梳梳毛，陪牠追一會兒毛線球。'],
      ['挑一份今天的工作', '從街角發傳單到寵物店助理，看看報酬和體力消耗，決定今天要忙多久。'],
      ['把賺到的金幣帶回家', '買張貓床，挪一挪貓跳台。去貓町拜訪鄰居，說不定還會領養新夥伴。'],
    ],
    notes: '在 Mac 上遊玩',
    facts: [['操作', '滑鼠與鍵盤。用滾輪縮放，按 Q 或 E 轉動視角。'], ['語言', '繁體中文、簡體中文、英文。'], ['存檔', '進度保存在這台 Mac，可匯出和匯入備份，與其他版本分開儲存。']],
  },
  en: {
    title: 'Cat Diary: Cat Life for Mac',
    name: 'Cat Diary: Cat Life',
    back: 'See all editions',
    subtitle: 'Clock out. Come home to a cat.',
    summary: 'Start with a little orange tabby and a room of your own. Find a job in Cat Town, put a cushion by the window and save some time to play.',
    availability: 'Now on the Mac App Store',
    requirements: 'Paid game · Requires macOS 14 or later',
    homeAlt: 'Sunny in a furnished room, with mood and feeding controls on the right',
    workAlt: 'Job selection screen showing shift length, energy and pay in the Chinese interface',
    day: 'A day in Cat Town',
    moments: [
      ['Breakfast with Sunny', 'Check how your tabby feels, fill the food bowl and make time for a game of chase.'],
      ['Pick a shift', 'Hand out flyers or help at the pet shop. Weigh the pay against the energy you’ll spend before you head out.'],
      ['Bring something home', 'Spend your coins on a cat bed, move the scratching post or visit a neighbor. You might even adopt another cat.'],
    ],
    notes: 'Playing on Mac',
    facts: [['Controls', 'Use your mouse and keyboard. Scroll to zoom and press Q or E to rotate the room.'], ['Languages', 'English, Traditional Chinese and Simplified Chinese.'], ['Saves', 'Progress stays on your Mac. Import and export backups separately from other editions.']],
  },
};

export function renderCatDiaryMac({ locale, game }, cta, share = '') {
  const c = macCopy[locale];
  const store = `<a class="sc-button" href="${MAC_APP_STORE_URL}" target="_blank" rel="noopener noreferrer">${e(cta)}<svg width="17" height="17" aria-hidden="true"><use href="#sc-game-external"></use></svg></a>`;
  const shot = (name, alt, loading) => `<a class="diary-screen" href="/images/games/cat-life-art/mac-${name}.jpg" target="_blank" rel="noopener"><img src="/images/games/cat-life-art/mac-${name}.jpg" width="1440" height="900" alt="${e(alt)}" loading="${loading}" decoding="async"></a>`;
  return `<article class="sc-game-page sc-container diary-mac">
    <div class="is-detail-nav"><a class="sc-game-back" href="${e(game.href)}"><svg width="18" height="18" aria-hidden="true"><use href="#sc-game-arrow"></use></svg>${e(c.back)}</a>${share}</div>
    <header class="diary-hero">
      <div>
        <p class="sc-game-kicker">${e(c.availability)}</p>
        <h1>${e(c.name)}</h1>
        <p class="diary-tagline">${e(c.subtitle)}</p>
        <p class="sc-game-lede">${e(c.summary)}</p>
        <div class="sc-game-actions">${store}</div>
        <small>${e(c.requirements)}</small>
      </div>
      ${shot(locale === 'en' ? 'en' : 'home', c.homeAlt, 'eager')}
    </header>
    <section class="diary-day">
      <div>
        <h2>${e(c.day)}</h2>
        ${c.moments.map(([title, text], i) => `<div class="diary-moment"><img src="/images/games/cat-life-art/feature-${['care','work','home'][i]}.webp" width="68" height="68" alt="" loading="lazy"><div><h3>${e(title)}</h3><p>${e(text)}</p></div></div>`).join('')}
      </div>
      ${shot('work', c.workAlt, 'lazy')}
    </section>
    <section class="sc-game-facts">
      <h2>${e(c.notes)}</h2>
      <dl>${c.facts.map(([key, text]) => `<div><dt>${e(key)}</dt><dd>${e(text)}</dd></div>`).join('')}</dl>
    </section>
  </article>`;
}
