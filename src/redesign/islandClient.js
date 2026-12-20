// Keep browsing state in the fragment so it survives a return from a detail
// page without creating search/index URLs for every combination of filters.
export function mountIsland(root) {
  const controller = new AbortController();
  const listen = (target, type, fn) => target?.addEventListener(type, fn, { signal: controller.signal });
  const languages = document.querySelector('.is-languages');
  listen(document, 'click', event => {
    if (languages?.open && !languages.contains(event.target)) languages.open = false;
  });
  listen(document, 'keydown', event => {
    if (event.key === 'Escape' && languages?.open) {
      languages.open = false;
      languages.querySelector('summary').focus();
    }
  });
  const box = root.querySelector('[data-share-box]');
  if (box) {
    const { url, title } = box.dataset;
    const en = document.documentElement.lang === 'en';
    const status = box.querySelector('output');
    const input = box.querySelector('input');
    const device = box.querySelector('[data-device-share]');
    const card = box.querySelector('img');
    let file;
    listen(root.querySelector('[data-share-open]'), 'click', async () => {
      status.textContent = '';
      input.hidden = true;
      box.showModal();
      device.hidden = !navigator.share;
      if (!file && card && navigator.canShare) {
        try {
          const response = await fetch(card.src, { signal: controller.signal });
          if (response.ok && response.headers.get('content-type')?.startsWith('image/jpeg')) {
            file = new File([await response.blob()], 'Station-Cat.jpg', { type: 'image/jpeg' });
          }
        } catch { /* The link and downloadable card still work independently. */ }
      }
    });
    listen(box.querySelector('[data-copy-link]'), 'click', async () => {
      try {
        await navigator.clipboard.writeText(url);
        status.textContent = en ? 'Link copied' : '連結已複製';
      } catch {
        input.hidden = false;
        input.select();
        status.textContent = en ? 'Copy this link' : '請複製上方連結';
      }
    });
    listen(device, 'click', async () => {
      try {
        const files = file ? [file] : [];
        await navigator.share(files.length && navigator.canShare({ files }) ? { files, title } : { url, title });
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = en ? 'Save the card or copy its link instead.' : '請改用儲存分享卡或複製連結。';
      }
    });
  }
  const state = new URLSearchParams(location.hash.slice(1));
  const remember = () => {
    const hash = state.size ? '#' + state : '';
    history.replaceState(history.state, '', location.pathname + location.search + hash);
    for (const a of document.querySelectorAll('.is-languages a')) a.hash = hash;
  };
  const pins = [...root.querySelectorAll('[data-pin]')];
  if (pins.length) {
    const panels = [...root.querySelectorAll('[data-info]')];
    const choose = slug => {
      pins.forEach(pin => pin.setAttribute('aria-current', String(pin.dataset.pin === slug)));
      panels.forEach(panel => { panel.hidden = panel.dataset.info !== slug; });
      state.set('game', slug);
      remember();
    };
    if (pins.some(pin => pin.dataset.pin === state.get('game'))) choose(state.get('game'));
    for (const pin of pins) {
      listen(pin, 'click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        choose(pin.dataset.pin);
      });
      listen(pin, 'keydown', event => {
        if (event.key === ' ') { event.preventDefault(); choose(pin.dataset.pin); }
      });
    }
  }

  const library = root.querySelector('[data-library]');
  const input = library?.querySelector('input');
  if (input) {
    const select = library.querySelector('select');
    const cards = [...library.querySelectorAll('[data-game-slug]')];
    const pager = library.querySelector('.is-pager');
    const prev = pager.querySelector('[data-prev]'), next = pager.querySelector('[data-next]');
    const empty = library.querySelector('.is-empty');
    input.value = (state.get('q') || '').slice(0, 80);
    select.value = state.get('platform') || '';
    if (!select.value) select.value = '';
    let page = Math.max(0, parseInt(state.get('page'), 10) - 1 || 0);
    const draw = () => {
      const perPage = Number(getComputedStyle(library).getPropertyValue('--page-size')) || 3;
      const keywords = input.value.toLowerCase().trim().split(/\s+/);
      const matches = cards.filter(card =>
        (!select.value || card.dataset.platforms.split(' ').includes(select.value)) &&
        keywords.every(word => card.dataset.keywords.toLowerCase().includes(word)));
      const total = Math.ceil(matches.length / perPage);
      page = Math.max(0, Math.min(page, total - 1));
      const visible = matches.slice(page * perPage, (page + 1) * perPage);
      cards.forEach(card => {
        card.hidden = !visible.includes(card);
        card.classList.toggle('is-first', card === visible[0]);
      });
      pager.hidden = total === 0;
      empty.hidden = total > 0;
      prev.disabled = page === 0;
      next.disabled = page + 1 >= total;
      pager.querySelector('output').textContent = (page + 1) + ' / ' + total;
      for (const [key, value] of [['page', page ? page + 1 : ''], ['q', input.value], ['platform',select.value]]) {
        if (value) state.set(key, value);
        else state.delete(key);
      }
      remember();
    };
    listen(input, 'input', () => { page = 0; draw(); });
    listen(select, 'change', () => { page = 0; draw(); });
    listen(prev, 'click', () => { page--; draw(); });
    listen(next, 'click', () => { page++; draw(); });
    listen(library.querySelector('[data-clear]'), 'click', () => {
      page = 0;
      input.value = select.value = '';
      draw();
      input.focus();
    });
    listen(window, 'resize', draw);
    draw();
    library.classList.add('is-ready');
  }
  return () => controller.abort();
}
