document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#onboarding-form');
  if (!form) return;

  const button = form.querySelector('button[type="submit"]');
  const unavailable = document.querySelector('#onboarding-unavailable');
  const status = document.querySelector('#onboarding-status');
  const configured = form.dataset.endpoint.trim();
  let endpoint;
  try {
    if (configured) {
      const url = new URL(configured, document.baseURI);
      if (url.origin === window.location.origin && /^https?:$/.test(url.protocol) && !url.username && !url.password && !url.hash) endpoint = url.href;
    }
  } catch (_) { /* Invalid configuration must not enable delivery. */ }

  if (endpoint) {
    button.disabled = false;
    unavailable.hidden = true;
  }

  let version = 0;
  let currentState = '';
  const showStatus = (state) => {
    currentState = state;
    status.querySelectorAll('[data-state]').forEach((item) => { item.hidden = item.dataset.state !== state; });
  };
  form.addEventListener('invalid', (event) => {
    event.target.setAttribute('aria-invalid', 'true');
  }, true);
  form.addEventListener('input', (event) => {
    version += 1;
    if (currentState === 'success' || currentState === 'changed') showStatus('');
    if (event.target.validity && event.target.validity.valid) event.target.removeAttribute('aria-invalid');
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!endpoint || button.disabled || !form.reportValidity()) return;
    button.disabled = true;
    const submittedVersion = version;
    showStatus('sending');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new URLSearchParams(new FormData(form)),
        credentials: 'same-origin',
        redirect: 'error',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok || (await response.json()).accepted !== true) throw new Error('Submission not confirmed');
      showStatus(version === submittedVersion ? 'success' : 'changed');
    } catch (_) {
      showStatus('failure');
    } finally {
      button.disabled = false;
    }
  });
});
