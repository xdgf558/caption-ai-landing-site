// Offline, deterministic share assets. QR codes go to the game's own page,
// never directly to a store, so the recipient can choose their platform.
import sharp from 'sharp';
import qrcode from 'qrcode-generator';
import jsQR from 'jsqr';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { GAME_RELEASES } from '../src/redesign/gamePlatforms.js';
import { gameShareData } from '../src/redesign/gameShare.js';
import { stationHref, stationLocales } from '../src/redesign/routes.js';

const fontfile = resolve('public/fonts/music/NotoSerifSC-Bold.otf');
const ink = '#f5f5f3';
async function textLayer(str, left, top, size, max, color = ink) {
  const escaped = str.replaceAll('&','&amp;').replaceAll('<','&lt;');
  const layer = sharp({ text:{ text:`<span foreground="${color}">${escaped}</span>`, font:`Noto Serif SC Bold ${size}`, fontfile, rgba:true } });
  return { input:await layer.resize({width:max,withoutEnlargement:true}).png().toBuffer(),left,top };
}

for (const locale of stationLocales) {
  const en = locale === 'en';
  for (const slug of Object.keys(GAME_RELEASES)) {
    for (const mode of slug === 'cat-life-game' ? ['detail','mac'] : ['detail']) {
      const game = { slug, href:stationHref(locale,'games') + slug + '/' };
      const { card, title, url, entry } = gameShareData({ locale, mode, game });
      if (!card) continue;
      const qr = qrcode(0, 'Q');
      qr.addData(url); qr.make();
      // Six pixels per module retain whole cells at half size. Center smaller
      // symbols in the same square, including a quiet zone of four modules.
      const margin = (270 - qr.getModuleCount() * 6) / 2;
      if (margin < 24) throw new Error('Share URL exceeds the card QR area: ' + url);
      const input = Buffer.from(qr.createDataURL(6,margin).split(',')[1], 'base64');
      const cover = await sharp('public' + entry.cover).resize(582,600,{position:entry.place.art === 'frontier' ? 'east' : 'centre'}).png().toBuffer();
      const mark = await sharp('public/images/station-gentle/cat-mark.webp').resize(44,44)
        .extend({top:6,bottom:6,left:6,right:6,background:'#fff'}).flatten({background:'#fff'})
        .composite([{input:Buffer.from('<svg width="56" height="56"><rect width="56" height="56" rx="16"/></svg>'),blend:'dest-in'}]).png().toBuffer();
      const image = await sharp({create:{width:1200,height:600,channels:3,background:'#0b0b0d'}})
        .composite([
          {input:cover,left:0,top:0}, {input:mark,left:638,top:45},
          await textLayer('Station Cat',710,57,34,375),
          await textLayer(title,638,145, en ? 49 : 72,510),
          await textLayer(mode === 'mac' ? 'Mac App Store' : entry.line,640,249,29,505,'#ffb481'),
          {input,left:614,top:298},
          await textLayer(en ? 'Scan for details' : '掃碼看遊戲介紹',892,390,32,265),
          await textLayer('wwwstationcat.org',892,447,24,268,'#a9a9b0')
        ]).jpeg({quality:93,chromaSubsampling:'4:4:4'}).toBuffer();
      const compressed = await sharp(image).resize(600).jpeg({ quality:65 }).toBuffer();
      for (const variant of [image, compressed]) {
        const {data,info} = await sharp(variant).ensureAlpha().raw().toBuffer({resolveWithObject:true});
        if (jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data !== url) {
          throw new Error(`QR validation failed at ${info.width}px for ${url}`);
        }
      }
      const file = resolve('public' + card);
      await mkdir(dirname(file), {recursive:true});
      await writeFile(file, image);
      console.log(card, url);
    }
  }
}

// Small covers for the home page picker.
await mkdir('public/images/games/island/small', {recursive:true});
for (const name of ['angler','thunderforge','frontier','affix','ashfall','boba','miner','cat','coin','tank']) {
  await sharp(`public/images/games/island/${name}.webp`).resize(360,360,{fit:'outside',withoutEnlargement:true}).webp({quality:76}).toFile(`public/images/games/island/small/${name}.webp`);
}

// Preview image for the home and about pages: the games themselves, no text.
const tiles = [['angler',0,0,474,630],['affix',486,0,351,630],['ashfall',849,0,351,309],['coin',849,321,351,309]];
const position = { ashfall:'top' };
await sharp({create:{width:1200,height:630,channels:3,background:'#0b0b0d'}})
  .composite(await Promise.all(tiles.map(async ([name,left,top,width,height]) => ({ left, top,
    input:await sharp(`public/images/games/island/${name}.webp`).resize(width,height,{fit:'cover',position:position[name] || 'centre'}).png().toBuffer() }))))
  .jpeg({quality:88}).toFile(resolve('public/images/games/social-card.jpg'));
