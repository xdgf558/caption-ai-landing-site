// Only the public web client ID reaches GIS. A credential lives solely in the
// callback/confirmation closure. No Google tokens are put in URLs or storage.
let sdk;
function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (!sdk) sdk = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = window.setTimeout(() => reject(Error('timeout')), 15000);
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.referrerPolicy = 'origin';
    script.onload = () => { clearTimeout(timer); resolve(window.google?.accounts?.id); };
    script.onerror = () => { clearTimeout(timer); reject(Error('unavailable')); };
    document.head.append(script);
  }).catch(error => { sdk = null; throw error; });
  return sdk;
}

async function post(step, body) {
  const response = await fetch('/api/readers/google/' + step, {
    method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'X-Station-Login': 'google' },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok || data.ok !== true) throw Error(data.code || 'unavailable');
  return data;
}

export function readerGoogleControls({ locale, withReaderSessionChange, onLogin }) {
  const enabled = !!document.querySelector('meta[name="station-google-login"]');
  if (!enabled) return { enabled, show() {}, totp() {} };
  const el = id => document.getElementById('google-' + id);
  const t = (zh, en) => locale === 'en' ? en : zh;
  const copy = {
    GOOGLE_REGISTER_FIRST: t('此信箱由其他服務管理。請先註冊或登入網站，再到「帳戶安全」綁定 Google。',
      'Your email is hosted outside Google. Register or sign in here first, then link Google in Account security.'),
    GOOGLE_EXISTING: t('此信箱已有會員。請先用原帳號登入，再到「帳戶安全」綁定 Google。',
      'This email already has a membership. Sign in as usual, then link Google in Account security.'),
    GOOGLE_CONFLICT: t('這個 Google 帳號或信箱已被使用，請換一個帳號。',
      'This Google account or email is in use. Choose another account.'),
    GOOGLE_REAUTH: t('網站密碼或兩步驗證碼有誤，請重新選擇 Google 帳號。',
      'Check your password and verification code, then select your Google account again.'),
    GOOGLE_EXPIRED: t('授權已失效，請重新選擇 Google 帳號。', 'Sign-in expired. Choose your Google account again.'),
    GOOGLE_SESSION: t('登入狀態已改變，請重新整理。', 'Your session changed. Refresh the page.'),
    GOOGLE_INACTIVE: t('帳號目前無法登入。', 'This account is unavailable.'),
    GOOGLE_PASSWORD_REQUIRED: t('此帳號尚未設定站內密碼，請聯絡客服。', 'This account has no password. Please contact support.')
  };
  const login = el('login'), link = el('link'), form = el('confirm');
  let active, expiry;
  function reset() {
    clearTimeout(expiry);
    active?.observer?.disconnect();
    active = null;
    form.onsubmit = null;
    form.reset();
    form.hidden = true;
    for (const node of [login, link]) {
      node.hidden = true;
      node.querySelector('[data-google-button]').replaceChildren();
      node.querySelector('[data-google-status]').textContent = '';
    }
  }
  async function show(mode, accountId = 0, message = '') {
    if (active && active.mode === mode && active.accountId === accountId && !message) return;
    reset();
    if (!mode) return;
    const ctx = active = { mode, accountId };
    const linking = mode === 'link', root = linking ? link : login;
    const button = root.querySelector('[data-google-button]');
    const status = root.querySelector('[data-google-status]');
    const retry = () => show(mode, accountId, t('請重新選擇帳號。', 'Choose an account again.'));
    const linked = () => {
      clearTimeout(expiry);
      status.textContent = t('已綁定 Google，下次可直接使用 Google 登入。', 'Google linked. You can sign in with Google next time.');
      button.replaceChildren();
      root.hidden = false;
    };
    function unavailable() {
      status.textContent = t('暫時無法連線至 Google。', 'Google is temporarily unavailable.');
      const again = document.createElement('button');
      again.type = 'button';
      again.textContent = t('重試', 'Retry');
      again.onclick = retry;
      button.replaceChildren(again);
      root.hidden = false;
    }
    async function finish(payload) {
      if (ctx !== active || ctx.pending) return;
      ctx.pending = true;
      ctx.observer?.disconnect();
      clearTimeout(expiry);
      form.onsubmit = null;
      form.reset();
      form.hidden = true;
      button.replaceChildren();
      status.textContent = t('正在驗證…', 'Verifying…');
      try {
        const send = () => post('complete', { mode, accountId, ...payload });
        const result = await (linking ? send() : withReaderSessionChange(send));
        if (ctx !== active) return;
        if (linking && result.linked) linked();
        else if (!linking && result.authenticated) onLogin();
        else unavailable();
      } catch (err) {
        if (ctx === active) show(mode, accountId, copy[err.message] ||
          t('Google 驗證未完成，請再試一次。', 'Google sign-in did not finish. Try again.'));
      }
    }
    try {
      const start = await post('start', ctx);
      if (ctx !== active) return;
      if (start.linked) { linked(); return; }
      root.hidden = false;
      status.textContent = t('正在載入 Google 登入…', 'Loading Google sign-in…');
      const gis = await loadGoogle();
      if (ctx !== active) return;
      status.textContent = message || (linking
        ? t('選擇 Google 帳號後，用網站密碼確認綁定。', 'Choose a Google account, then confirm with your Station Cat password.')
        : t('新會員可用 Gmail 或 Google Workspace 直接註冊。', 'New members can sign up with Gmail or Google Workspace.'));
      gis.initialize({ client_id: start.client, nonce: start.nonce, auto_select: false,
        ux_mode: 'popup', callback({ credential }) {
          if (ctx !== active || ctx.pending || !credential) return;
          if (!linking) { finish({ credential }); return; }
          // Explicit confirmation after the account chooser. Nothing is linked
          // until the current website password and any active TOTP are verified.
          button.replaceChildren();
          // Display hint only. Only the Worker verifies the identity and decides ownership.
          let hint = '';
          try {
            const raw = atob(credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'));
            const { email } = JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0))));
            if (typeof email === 'string' && email.length <= 254) hint = email;
          } catch {}
          status.textContent = t('請輸入網站密碼以綁定 Google 帳號 ', 'Enter your Station Cat password to link ') + hint;
          form.hidden = false;
          el('password').focus();
          el('cancel').onclick = retry;
          form.onsubmit = event => {
            event.preventDefault();
            finish({ credential, password: el('password').value, totpCode: el('code').value });
          };
        }
      });
      let width;
      function render() {
        const next = Math.min(360, Math.max(200, root.clientWidth - 6));
        if (width === next || ctx !== active || ctx.pending || !form.hidden || !root.clientWidth) return;
        width = next;
        button.replaceChildren();
        gis.renderButton(button, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill',
          text: linking ? 'continue_with' : 'signin_with', locale: locale === 'en' ? 'en' : 'zh_TW', width });
      }
      render();
      ctx.observer = new ResizeObserver(render);
      ctx.observer.observe(root);
      expiry = window.setTimeout(() => {
        if (ctx === active) show(mode, accountId, copy.GOOGLE_EXPIRED);
      }, 590000);
    } catch (err) {
      if (ctx !== active) return;
      if (copy[err.message]) { root.hidden = false; status.textContent = copy[err.message]; }
      else unavailable();
    }
  }
  return { enabled, show, totp(value) { el('code-label').hidden = !value; el('code').required = value; } };
}
