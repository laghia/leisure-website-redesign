/**
 * GitHub Pages preview gate — only active when window.__SITE_ACCESS__ is set by build-pages.
 */
(function () {
  const config = window.__SITE_ACCESS__;
  if (!config || !config.hash) return;

  const STORAGE_KEY = config.storageKey || 'racv-leisure-pages-access';
  const ACCESS_TOKEN = 'granted';

  async function hashValue(value) {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  function hasAccess() {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === ACCESS_TOKEN;
    } catch {
      return false;
    }
  }

  function grantAccess() {
    try {
      sessionStorage.setItem(STORAGE_KEY, ACCESS_TOKEN);
    } catch {
      // sessionStorage may be blocked; unlock for this page load only
    }
  }

  if (hasAccess()) return;

  document.documentElement.classList.add('site-access-locked');
  document.body.classList.add('site-access-locked');

  const gate = document.createElement('div');
  gate.className = 'site-access';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'site-access-title');
  gate.innerHTML = `
    <div class="site-access__card">
      <h1 id="site-access-title" class="site-access__title">RACV Travel &amp; Experiences</h1>
      <p class="site-access__intro">This prototype is password protected.</p>
      <form class="site-access__form">
        <label class="site-access__label" for="site-access-password">Password</label>
        <input
          id="site-access-password"
          class="site-access__input"
          type="password"
          name="password"
          autocomplete="current-password"
          required
        />
        <p class="site-access__error" hidden></p>
        <button class="site-access__submit" type="submit">Enter</button>
      </form>
    </div>
  `;

  const form = gate.querySelector('form');
  const input = gate.querySelector('#site-access-password');
  const error = gate.querySelector('.site-access__error');
  const submit = gate.querySelector('.site-access__submit');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Checking...';

    const hash = await hashValue(input.value.trim());
    if (hash === config.hash) {
      grantAccess();
      gate.remove();
      document.documentElement.classList.remove('site-access-locked');
      document.body.classList.remove('site-access-locked');
      return;
    }

    error.textContent = 'Incorrect password. Please try again.';
    error.hidden = false;
    submit.disabled = false;
    submit.textContent = 'Enter';
    input.focus();
    input.select();
  });

  const mount = () => {
    document.body.prepend(gate);
    input.focus();
  };

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
