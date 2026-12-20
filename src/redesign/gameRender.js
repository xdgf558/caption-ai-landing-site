import { renderGameShare } from './gameShare.js';
import { renderLibrary, renderMap, islandGame } from './island.js';
import { gameCopy, gamePlatformCopy, gameFeatureCopy } from './gameCopy.js';
import { gameHostCopy } from './gameHostCopy.js';
import { GAME_PLATFORMS, resolveGameCopy, resolveGameDistribution } from './gamePlatforms.js';
import { renderCatDiaryMac } from './catDiaryMac.js';
import { stationHref, catDiaryMacHref } from './routes.js';
import { escapeMusicHtml as e } from './musicRender.js';

const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#sc-game-${name}"></use></svg>`;

const platformMeta = platform => GAME_PLATFORMS[platform] || { icon: 'gamepad', tone: 'default' };

const devicePills = (game, copy) =>
  (game.supportedDevices || [])
    .map(device => `<span>${['desktop', 'mobile'].includes(device) ? icon(device, 16) : ''}${e(copy[device] || device)}</span>`)
    .join('');

function channelLabel(channel, pCopy) {
  const name = pCopy.platforms[channel.platform] || channel.platform;
  return channel.channel ? `${name} · ${channel.channel}` : name;
}

const isChannelOpen = ch => Boolean(ch.href || ch.qr || ch.searchOnly);

function channelPills(channels, pCopy) {
  return channels.map(ch => {
    const meta = platformMeta(ch.platform);
    const statusText = ch.status && pCopy.statuses[ch.status] ? pCopy.statuses[ch.status] : '';
    return `<span class="sc-game-pill sc-game-pill-${e(meta.tone)}${isChannelOpen(ch) ? ' is-open' : ''}" data-platform="${e(ch.platform)}">${icon(meta.icon, 15)}<span>${e(channelLabel(ch, pCopy))}</span>${statusText ? `<em class="sc-game-pill-status sc-game-status-${e(ch.status)}">${e(statusText)}</em>` : ''}</span>`;
  }).join('');
}

function channelCopyFor(ch, copy, pCopy) {
  const preset = ch.copyKey && pCopy.channels[ch.copyKey];
  const name = pCopy.platforms[ch.platform] || ch.platform;
  return {
    title: preset?.title || ch.title || name,
    intro: preset?.intro || ch.intro || '',
    cta: preset?.cta || ch.cta || `${copy.openChannel} ${name}`,
    shortCta: preset?.shortCta || ch.shortCta || name,
    steps: preset?.steps || ch.steps || '',
  };
}

function artImage(art, alt, { className = '', eager = false, sizes = '(max-width: 900px) 100vw, 50vw' } = {}) {
  if (!art) return `<div class="${className} sc-game-art-placeholder" aria-hidden="true">${icon('gamepad', 40)}</div>`;
  const srcset = art.small ? ` srcset="${e(art.small)} 720w, ${e(art.url)} ${art.width}w" sizes="${sizes}"` : '';
  return `<img class="${className}" src="${e(art.url)}"${srcset} alt="${e(alt)}" width="${art.width}" height="${art.height}" ${eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function openChannelActions(channels, copy, pCopy, { short = false, allSecondary = false, detailHref = '' } = {}) {
  return channels
    .filter(isChannelOpen)
    .map((ch, index) => {
      const c = channelCopyFor(ch, copy, pCopy);
      const cls = allSecondary || index > 0 ? 'sc-button sc-button-secondary' : 'sc-button';
      const label = short ? c.shortCta : c.cta;
      if (ch.href) {
        return `<a class="${cls}" href="${e(ch.href)}" target="_blank" rel="noopener noreferrer">${icon(platformMeta(ch.platform).icon, 18)}${e(label)}</a>`;
      }
      const anchor = `${detailHref}#sc-game-channel-${e(ch.platform)}`;
      return `<a class="${cls}" href="${anchor}">${icon(platformMeta(ch.platform).icon, 18)}${e(label)}</a>`;
    })
    .join('');
}

function macIntro(game, locale, pCopy) {
  if (game.slug !== 'cat-life-game') return '';
  return `<a class="sc-game-text-link" href="${catDiaryMacHref(locale)}">${e(pCopy.channels.catLifeMac.learn)}${icon('arrow', 16)}</a>`;
}

/* ---------- Detail ---------- */

function renderFeatures(dist, copy, meta, locale) {
  const fCopy = gameFeatureCopy[locale] || gameFeatureCopy['zh-Hant'];
  const features = dist.features.filter(f => fCopy[f.key]);
  if (!features.length) return '';

  // Illustrated collections (cats and mining) already have game-specific art.
  // Other releases use a short walkthrough alongside a screen or key art.
  const illustrated = features.every(f => f.image);
  const media = dist.screen || dist.keyArt;
  const story = !illustrated && media;
  const cards = features.map(f => {
    const art = f.image
      ? `<div class="sc-game-feature-art"><img src="${e(f.image)}" alt="" width="${f.width}" height="${f.height}" loading="lazy" decoding="async"></div>`
      : '';
    return `<article class="sc-game-feature" data-feature="${e(f.key)}">
      ${art}
      <h3>${e(fCopy[f.key].title)}</h3>
      <p>${e(fCopy[f.key].text)}</p>
    </article>`;
  }).join('');
  const figure = story ? `<figure class="is-story-art">
    <a href="${e(media.url)}" target="_blank" rel="noopener">${artImage(media, meta.title + ' · ' + (dist.screen ? copy.alt : copy.artAlt))}</a>
    ${dist.screen ? `<figcaption>${e(copy.screen)}</figcaption>` : ''}
  </figure>` : '';
  const kicker = meta?.featuresKicker || copy.featuresKicker;
  const heading = meta?.featuresTitle || copy.featuresTitle;
  return `<section class="sc-game-features${story ? ' is-story' : ''}" aria-labelledby="sc-game-features-title">
    ${figure}
    <div>
      <header class="sc-game-section-head">${kicker ? `<p class="sc-game-kicker">${e(kicker)}</p>` : ''}<h2 id="sc-game-features-title">${e(heading)}</h2></header>
      <div class="${story ? 'is-story-text' : 'sc-game-feature-grid'}">${cards}</div>
    </div>
  </section>`;
}

function renderQrBlock(qr, copy) {
  const altBase = (qr.altKey && copy[qr.altKey]) || copy.wechatQrAlt;
  const alt = qr.searchName ? `${altBase} · ${qr.searchName}` : altBase;
  const caption = (qr.captionKey && copy[qr.captionKey]) || copy.wechatSearchLabel;
  return `<div class="sc-game-qr-box">
    <a class="sc-game-qr-link" href="${e(qr.url)}" target="_blank" rel="noopener" aria-label="${e(altBase)}">
      <img class="sc-game-qr-img" src="${e(qr.url)}" alt="${e(alt)}" width="${qr.width}" height="${qr.height}" loading="lazy" decoding="async">
    </a>
    <div class="sc-game-qr-meta">
      <span>${e(caption)}</span>
      ${qr.searchName ? `<strong class="sc-game-search-name">${e(qr.searchName)}</strong>` : ''}
    </div>
  </div>`;
}

function renderChannels(channels, copy, pCopy, meta = null) {
  const cards = channels.map(ch => {
    const metaInfo = platformMeta(ch.platform);
    const c = channelCopyFor(ch, copy, pCopy);
    const statusText = ch.status && pCopy.statuses[ch.status] ? pCopy.statuses[ch.status] : '';
    const unavailable = ch.status === 'closed' ? copy.closedAction : copy.comingSoonAction;
    let action;
    let heading = e(c.title);
    if (channels.length === 1 && ch.href && ch.qr) {
      // The hero already has the primary launch button. Keep a text link by the code for phones.
      heading = `<a href="${e(ch.href)}" target="_blank" rel="noopener noreferrer">${heading}${icon('external', 16)}</a>`;
      action = `<div class="sc-game-channel-combo">${renderQrBlock(ch.qr, copy)}</div>`;
    } else if (ch.href && ch.qr) {
      action = `<div class="sc-game-channel-combo">
        <div class="sc-game-channel-action"><a class="sc-button${ch.primary ? '' : ' sc-button-secondary'}" href="${e(ch.href)}" target="_blank" rel="noopener noreferrer">${e(c.cta)}${icon('external', 16)}</a></div>
        ${renderQrBlock(ch.qr, copy)}
      </div>`;
    } else if (ch.href) {
      action = `<div class="sc-game-channel-action"><a class="sc-button${ch.primary ? '' : ' sc-button-secondary'}" href="${e(ch.href)}" target="_blank" rel="noopener noreferrer">${e(c.cta)}${icon('external', 16)}</a></div>`;
    } else if (ch.qr) {
      action = renderQrBlock(ch.qr, copy);
    } else if (ch.searchOnly) {
      action = `<div class="sc-game-search-box">
        <span class="sc-game-search-icon" aria-hidden="true">${icon('search', 18)}</span>
        <div class="sc-game-qr-meta">
          <span>${e(copy.wechatSearchMiniPrompt)}</span>
          <strong class="sc-game-search-name">${e(ch.searchOnly.searchName)}</strong>
        </div>
      </div>`;
    } else {
      action = `<div class="sc-game-channel-action"><span class="sc-game-channel-soon">${e(unavailable)}</span></div>`;
    }
    return `<article class="sc-game-channel sc-game-channel-${e(metaInfo.tone)}${isChannelOpen(ch) ? ' is-open' : ' is-closed'}" id="sc-game-channel-${e(ch.platform)}" data-channel-id="${e(ch.id || ch.platform)}">
      <span class="sc-game-channel-icon">${icon(metaInfo.icon, 26)}</span>
      <div class="sc-game-channel-body">
        <div class="sc-game-channel-head">
          <span class="sc-game-channel-label">${e(channelLabel(ch, pCopy))}</span>
          ${statusText ? `<span class="sc-game-status-tag sc-game-status-${e(ch.status)}">${e(statusText)}</span>` : ''}
        </div>
        <h3>${heading}</h3>
        ${c.intro ? `<p>${e(c.intro)}</p>` : ''}
        ${action}
        ${c.steps ? `<p class="sc-game-channel-steps">${e(c.steps)}</p>` : ''}
      </div>
    </article>`;
  }).join('');
  return `<section class="sc-game-channels" id="sc-game-channels" aria-labelledby="sc-game-channels-title">
    <header class="sc-game-section-head"><h2 id="sc-game-channels-title">${copy.platformsTitle}</h2><p>${e(meta?.platformsIntro || copy.platformsIntro)}</p></header>
    <div class="sc-game-channel-grid${channels.length === 1 ? ' is-single' : ''}">${cards}</div>
  </section>`;
}

function renderFacts(dist, copy, pCopy, meta, locale) {
  const platforms = dist.channels.map(ch => `<span>${e(pCopy.platforms[ch.platform] || ch.platform)}<small>${e(pCopy.statuses[ch.status] || '')}</small></span>`).join('');
  const thirdFact = dist.webRetired
    ? `<div><dt>${copy.webRetiredLabel}</dt><dd>${copy.webRetiredNote} <a class="sc-game-member" href="${stationHref(locale, 'member')}" data-astro-reload>${copy.member}${icon('arrow', 14)}</a></dd></div>`
    : (meta?.notesLabel && meta?.notesText ? `<div><dt>${e(meta.notesLabel)}</dt><dd>${e(meta.notesText)}</dd></div>` : '');
  return `<section class="sc-game-facts" aria-labelledby="sc-game-facts-title">
    <h2 id="sc-game-facts-title">${copy.factsTitle}</h2>
    <dl>
      <div><dt>${copy.availableOn}</dt><dd class="sc-game-fact-platforms">${platforms}</dd></div>
      <div><dt>${copy.languagesLabel}</dt><dd>${e(meta?.languages || copy.languageNative)}</dd></div>
      ${thirdFact}
    </dl>
  </section>`;
}

function renderClosing(dist, copy, pCopy, meta) {
  const actions = openChannelActions(dist.channels, copy, pCopy);
  if (!actions) return '';
  const art = dist.panorama;
  const title = meta?.closingTitle || copy.closingTitle;
  const text = meta?.closingText || copy.closingText;
  return `<section class="sc-game-closing${art ? ' has-art' : ''}">
    <div class="sc-game-closing-copy"><h2>${e(title)}</h2><p>${e(text)}</p><div class="sc-game-actions">${actions}</div></div>
    ${art ? `<img class="sc-game-closing-art" src="${e(art.url)}" alt="" width="${art.width}" height="${art.height}" loading="lazy" decoding="async">` : ''}
  </section>`;
}

function renderLegacyDetail(game, dist, copy, locale) {
  const hostCopy = gameHostCopy[locale] || gameHostCopy['zh-Hant'];
  const gallery = `<div class="sc-game-gallery">
    <h2>${copy.screen}</h2>
    <div class="sc-game-gallery-grid${dist.screenshots.length > 1 ? ' has-multi' : ''}">
      ${dist.screenshots.map((shot, index) => `<a class="sc-game-shot" href="${e(shot.url)}" target="_blank" rel="noopener" aria-label="${e(copy.screen + ' ' + (index + 1))}"><img src="${e(shot.url)}" alt="${e(game.title + ' · ' + copy.alt + ' ' + (index + 1))}" width="${shot.width || 1280}" height="${shot.height || 900}" loading="${index ? 'lazy' : 'eager'}"></a>`).join('') || `<p class="sc-game-empty">${copy.screenPending}</p>`}
    </div>
  </div>`;
  const aside = `<aside class="sc-game-save">
    <span class="sc-game-save-icon">${icon('shield', 22)}</span>
    <h2>${copy.save}</h2>
    <p>${copy.saveNote}</p>
    ${dist.supportsBrowserLaunch ? `<div class="sc-game-check" data-sc-game-entry><p data-sc-game-status role="status">${copy.checking}</p><a class="sc-button" data-sc-game-launch hidden></a><button class="sc-button sc-button-secondary" type="button" data-sc-game-retry>${copy.retry}</button><section data-sc-game-feedback hidden><p data-sc-game-host-error role="status"></p><button type="button" class="sc-button sc-button-secondary" data-sc-game-host-retry>${hostCopy.retry}</button></section><noscript><p>${copy.saveNote}</p><a href="/games/cat-life/?sc_entry=1">${copy.enter}</a></noscript></div>` : `<p>${copy.unavailableLaunch}</p>`}
    <a class="sc-game-member" href="${stationHref(locale, 'member')}" data-astro-reload>${copy.member}</a>
    <details><summary>${copy.moreSave}</summary><p>${copy.otherSave}</p></details>
  </aside>`;
  return `<div class="sc-game-detail">${gallery}${aside}</div>
    <section class="sc-game-device-note"><h2>${copy.devices}</h2><div class="sc-game-devices">${devicePills(game, copy)}</div><p>${copy.deviceNote}</p>${dist.supportsBrowserLaunch ? `<p>${copy.language}</p>` : ''}</section>`;
}

function renderDetail(model, copy, pCopy) {
  const game = model.game;
  const dist = resolveGameDistribution(game);
  const meta = resolveGameCopy(game, model.locale);
  const back = stationHref(model.locale, 'games');
  const badges = dist.channels.length ? `<div class="sc-game-badges">${channelPills(dist.channels, pCopy)}</div>` : '';
  const openChannels = dist.channels.filter(isChannelOpen);
  const heroActions = dist.channels.length
    ? `<div class="sc-game-actions">${openChannels.length > 3 ? openChannelActions(openChannels.slice(0, 1), copy, pCopy) + `<a class="sc-button sc-button-secondary" href="#sc-game-channels">${copy.allPlatforms}</a>` : openChannelActions(openChannels, copy, pCopy) + (openChannels.length < dist.channels.length ? `<a class="sc-button sc-button-secondary" href="#sc-game-channels">${copy.allPlatforms}</a>` : '')}</div>`
    : '';
  const entry = islandGame(game, model.locale);
  const cover = entry.place ? { url: entry.cover, width: 440, height: 420 } : dist.keyArt;
  const isWideArt = Boolean(cover && cover.width > cover.height * 1.3);
  const hero = `<header class="sc-game-hero${isWideArt ? ' sc-game-hero-wide' : ''}">
    <div class="sc-game-hero-body">
      <p class="sc-game-kicker">${e(entry.genre || copy.kicker)}</p>
      <h1 class="sc-heading">${e(meta.title)}</h1>
      <p class="sc-game-lede">${e(meta.summary)}</p>
      ${badges}
      ${heroActions}
      ${macIntro(game, model.locale, pCopy)}
    </div>
    <div class="sc-game-hero-art">${cover ? `<a href="${e(dist.keyArt?.url || cover.url)}" target="_blank" rel="noopener">${artImage(cover, meta.title + ' · ' + copy.artAlt, { eager: true })}</a>` : artImage(null)}</div>
  </header>`;

  const channels = dist.channels.length ? renderChannels(dist.channels, copy, pCopy, meta) : '';
  let body;
  if (dist.modernLayout) {
    // A feature without localized copy is omitted by renderFeatures.
    const sections = [
      ['sc-game-features-title', copy.gameplay, renderFeatures(dist, copy, meta, model.locale)],
      ['sc-game-channels', copy.platformsTitle, channels],
      ['sc-game-facts-title', copy.factsTitle, renderFacts(dist, copy, pCopy, meta, model.locale)],
    ].filter(([, , html]) => html);
    const tabs = sections.map(([id, label]) => `<a href="#${id}">${e(label)}</a>`).join('');
    body = `<nav class="is-tabs" aria-label="${e(copy.sections)}">${tabs}</nav>
      ${sections.map(([, , html]) => html).join('')}
      ${dist.channels.length === 1
        ? `<a href="${back}" class="is-return">${icon('arrow', 18)}${copy.back}</a>`
        : renderClosing(dist, copy, pCopy, meta)}`;
  } else {
    body = channels + renderLegacyDetail(game, dist, copy, model.locale);
  }

  return `<section class="sc-game-page sc-game-detail-page sc-container">
    <div class="is-detail-nav"><a class="sc-game-back" href="${back}">${icon('arrow', 18)}${copy.back}</a>${renderGameShare(model)}</div>
    ${hero}
    ${body}
  </section>`;
}

export function renderGamePage(model) {
  const copy = gameCopy[model.locale] || gameCopy['zh-Hant'];
  const pCopy = gamePlatformCopy[model.locale] || gamePlatformCopy['zh-Hant'];
  if (model.error) {
    const back = stationHref(model.locale, 'games');
    return `<section class="sc-game-page sc-container"><header class="sc-game-heading"><p class="sc-game-kicker">${copy.kicker}</p><h1 class="sc-heading">${e(model.game?.title || copy.title)}</h1><p>${e(model.game?.summary || copy.intro)}</p></header><div class="sc-game-empty"><h2>${copy.failed}</h2><a class="sc-button" href="${back}">${copy.retry}</a></div></section>`;
  }
  if (model.mode === 'mac') return renderCatDiaryMac(model, pCopy.channels.catLifeMac.cta, renderGameShare(model));
  if (model.mode === 'home') return renderMap(model);
  if (model.mode === 'catalog') return renderLibrary(model);
  return renderDetail(model, copy, pCopy);
}
