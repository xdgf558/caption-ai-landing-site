// Keep browsing state in the fragment so it survives a return from a detail
// page without creating search/index URLs for every combination of filters.
export function mountIsland(root) {
  const controller = new AbortController();
  const listen = (target, type, fn) => target?.addEventListener(type, fn, { signal: controller.signal });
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
            const filename = new URL(card.src).pathname.split('/').pop();
            file = new File([await response.blob()], filename, { type: 'image/jpeg' });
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
  const initial = new URLSearchParams(location.hash.slice(1));
  const remember = values => {
    // Serialize only the current view's fields. A normal anchor (e.g.
    // #station-main) belongs to the page until the user selects a new state.
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) if (value) params.set(key, value);
    const hash = params.size ? '#' + params : '';
    if (hash !== location.hash) {
      const current = new URLSearchParams(location.hash.slice(1));
      if (hash || Object.keys(values).some(key => current.has(key))) {
        try {
          history.replaceState(history.state, '', location.pathname + location.search + hash);
        } catch (error) {
          // WebKit may rate-limit even genuine edits. Keep the controls usable.
          if (error.name !== 'SecurityError') throw error;
        }
      }
    }
    for (const a of document.querySelectorAll('.is-languages a')) if (a.hash !== hash) a.hash = hash;
  };
  const pins = [...root.querySelectorAll('[data-pin]')];
  if (pins.length) {
    const panels = [...root.querySelectorAll('[data-info]')];
    const choose = slug => {
      pins.forEach(pin => pin.setAttribute('aria-current', String(pin.dataset.pin === slug)));
      panels.forEach(panel => { panel.hidden = panel.dataset.info !== slug; });
      remember({ game: slug });
    };
    if (pins.some(pin => pin.dataset.pin === initial.get('game'))) choose(initial.get('game'));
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
    const genres = [...library.querySelectorAll('[data-genre]')];
    let genre = genres.find(button => button.dataset.genre === initial.get('genre'))?.dataset.genre || 'all';
    const pager = library.querySelector('.is-pager');
    const prev = pager.querySelector('[data-prev]'), next = pager.querySelector('[data-next]');
    const empty = library.querySelector('.is-empty');
    input.value = (initial.get('q') || '').slice(0, 80);
    select.value = initial.get('platform') || '';
    if (!select.value) select.value = '';
    let page = Math.max(0, parseInt(initial.get('page'), 10) - 1 || 0);
    const pageSize = () => Number(getComputedStyle(library).getPropertyValue('--page-size')) || 12;
    let perPage = pageSize();
    const draw = () => {
      const keywords = input.value.toLowerCase().trim().split(/\s+/);
      const filtered = cards.filter(card =>
        (!select.value || card.dataset.platforms.split(' ').includes(select.value)) &&
        keywords.every(word => card.dataset.keywords.toLowerCase().includes(word)));
      const matches = filtered.filter(card => genre === 'all' || card.dataset.gameGenre === genre);
      library.classList.toggle('is-pair', genre !== 'all' && matches.length === 2);
      for (const button of genres) {
        const id = button.dataset.genre;
        button.setAttribute('aria-pressed', String(id === genre));
        button.querySelector('[data-count]').textContent = String(id === 'all' ? filtered.length :
          filtered.filter(card => card.dataset.gameGenre === id).length);
      }
      const total = Math.ceil(matches.length / perPage);
      page = Math.max(0, Math.min(page, total - 1));
      const visible = matches.slice(page * perPage, (page + 1) * perPage);
      cards.forEach(card => {
        card.hidden = !visible.includes(card);
      });
      pager.hidden = total < 2;
      empty.hidden = total > 0;
      prev.disabled = page === 0;
      next.disabled = page + 1 >= total;
      pager.querySelector('output').textContent = (page + 1) + ' / ' + total;
      remember({ page: page ? page + 1 : '', q: input.value, platform: select.value, genre: genre === 'all' ? '' : genre });
    };
    for (const button of genres) listen(button, 'click', () => {
      genre = button.dataset.genre;
      page = 0;
      draw();
    });
    listen(input, 'input', () => { page = 0; draw(); });
    listen(select, 'change', () => { page = 0; draw(); });
    listen(prev, 'click', () => { page--; draw(); });
    listen(next, 'click', () => { page++; draw(); });
    listen(library.querySelector('[data-clear]'), 'click', () => {
      page = 0;
      genre = 'all';
      input.value = select.value = '';
      draw();
      input.focus();
    });
    listen(window, 'resize', () => {
      const size = pageSize();
      if (size === perPage) return;
      perPage = size;
      draw();
    });
    draw();
    library.classList.add('is-ready');
  }
  return () => controller.abort();
}
