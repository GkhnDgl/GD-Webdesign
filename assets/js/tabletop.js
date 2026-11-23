(() => {
  const button = document.querySelector('.language');
  const opening = document.querySelector('.opening');
  const sticky = document.querySelector('.opening-sticky');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let language = 'de';
  let scheduled = false;

  async function setLanguage(next) {
    try {
      const response = await fetch(new URL(`locales/${next}.json`, document.baseURI));
      if (!response.ok) return;
      const locale = await response.json();
      document.querySelectorAll('[data-copy]').forEach((element) => {
        const value = locale.tabletop[element.dataset.copy];
        if (typeof value === 'string') element.textContent = value;
      });
      document.querySelectorAll('[data-label]').forEach((element) => {
        const value = locale.tabletop[element.dataset.label];
        if (typeof value === 'string') element.setAttribute(element.tagName === 'IFRAME' ? 'title' : 'aria-label', value);
      });
      language = next;
      document.documentElement.lang = next;
      button.textContent = next === 'de' ? 'EN' : 'DE';
      button.setAttribute('aria-label', next === 'de' ? 'Switch language to English' : 'Zur deutschen Sprache wechseln');
      button.setAttribute('aria-pressed', String(next === 'en'));
      try { localStorage.setItem('preferred_language', next); } catch (_) { /* Storage is optional. */ }
      const frame = document.querySelector('.screen iframe');
      if (frame.contentWindow) frame.contentWindow.location.reload();
    } catch (_) {
      // The German HTML remains readable if translations cannot be loaded.
    }
  }

  button.addEventListener('click', () => setLanguage(language === 'de' ? 'en' : 'de'));
  try {
    if (localStorage.getItem('preferred_language') === 'en') setLanguage('en');
  } catch (_) { /* Storage is optional. */ }

  function update() {
    scheduled = false;
    if (motion.matches) return;
    const distance = opening.offsetHeight - sticky.offsetHeight;
    const progress = distance > 0 ? Math.max(0, Math.min(1, -opening.getBoundingClientRect().top / distance)) : 0;
    sticky.style.setProperty('--progress', progress);
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  motion.addEventListener('change', schedule);
  schedule();
})();
