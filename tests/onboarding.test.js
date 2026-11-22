const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('onboarding.html');
const script = read('assets/js/onboarding.js');
const de = JSON.parse(read('locales/de.json')).onboarding;
const en = JSON.parse(read('locales/en.json')).onboarding;

test('Onboarding strings and metadata are available in both languages', () => {
  assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
  for (const key of Object.keys(de)) {
    assert.ok(de[key] && en[key], key);
  }
  for (const [, key] of html.matchAll(/data-onboarding-text="([^"]+)"/g)) {
    assert.ok(de[key] && en[key], key);
  }
  assert.match(read('assets/js/main.js'), /locale\.onboarding\[element\.getAttribute\('data-onboarding-text'\)\]/);
  assert.match(read('assets/js/main.js'), /pageTitle = locale\.onboarding\.meta_title/);
});

test('Form uses labeled groups, native validation, consent and no upload control', () => {
  for (const id of ['business', 'industry', 'person', 'onboarding-email', 'address', 'services', 'goals', 'consent']) {
    assert.match(html, new RegExp(`<label for="${id}"`));
    assert.match(html, new RegExp(`<(?:input|textarea)\\b[^>]*id="${id}"[^>]*\\brequired\\b`));
  }
  for (const id of ['legal-name', 'phone', 'website', 'assets', 'notes']) {
    const tag = html.match(new RegExp(`<(?:input|textarea)\\b[^>]*id="${id}"[^>]*>`))[0];
    assert.doesNotMatch(tag, /\brequired\b/);
  }
  assert.match(html, /<input id="onboarding-email"[^>]*type="email"/);
  assert.match(html, /<input id="website"[^>]*type="url"/);
  assert.match(html, /<input id="consent"[^>]*type="checkbox" required/);
  assert.match(html, /href="datenschutz\.html"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /<fieldset>[\s\S]*?<legend/g);
  assert.doesNotMatch(html, /type="file"/);
  assert.match(html, /data-endpoint=""/);
  assert.match(html, /type="submit"[^>]*disabled/);
  assert.doesNotMatch(html, /\sstyle\s*=|<script(?![^>]*src=)/i);
});

test('Onboarding is linked independently of the existing enquiry forms', () => {
  for (const page of ['index.html', 'projekte.html', 'kontakt.html']) {
    assert.match(read(page), /href="onboarding\.html"/);
  }
  assert.match(read('index.html'), /name="contact"[^>]*data-netlify="true"/);
  assert.match(read('kontakt.html'), /name="contact-anfrage"[^>]*data-netlify="true"/);
  assert.match(html, /href="kontakt\.html"/);
  assert.match(html, /href="kontakt\.html#direct-contact"/);
  assert.match(read('kontakt.html'), /id="direct-contact"[^>]*class="direct-contact-section"/);
});

function setup(endpoint, response) {
  const handlers = {};
  const button = { disabled: true };
  const unavailable = { hidden: false };
  const states = ['sending', 'success', 'changed', 'failure'].map((state) => ({ dataset: { state }, hidden: true }));
  const status = { querySelectorAll: () => states };
  const form = {
    dataset: { endpoint },
    querySelector: () => button,
    addEventListener: (name, handler) => { handlers[name] = handler; },
    reportValidity: () => true
  };
  const document = {
    baseURI: 'https://example.com/project/onboarding.html',
    addEventListener: (name, handler) => handler(),
    querySelector: (selector) => ({ '#onboarding-form': form, '#onboarding-unavailable': unavailable, '#onboarding-status': status })[selector]
  };
  const requests = [];
  vm.runInNewContext(script, {
    document, window: { location: { origin: 'https://example.com' } }, URL, URLSearchParams,
    FormData: class { *[Symbol.iterator]() { yield ['business', 'Example']; } },
    fetch: async (...args) => { requests.push(args); if (response instanceof Error) throw response; return response; }
  });
  return { handlers, button, unavailable, states, requests, form };
}

test('Unconfigured and cross-origin receivers remain disabled', async () => {
  for (const endpoint of ['', 'https://other.example/receive', 'javascript:alert(1)', 'http://[bad']) {
    const view = setup(endpoint);
    assert.equal(view.button.disabled, true);
    assert.equal(view.unavailable.hidden, false);
    await view.handlers.submit({ preventDefault() {} });
    assert.equal(view.requests.length, 0);
  }
});

test('Delivery is confirmed only by a successful explicit acknowledgement', async () => {
  for (const [response, expected] of [
    [{ ok: true, json: async () => ({ accepted: true }) }, 'success'],
    [{ ok: false, json: async () => ({ accepted: true }) }, 'failure'],
    [{ ok: true, json: async () => ({ accepted: false }) }, 'failure'],
    [{ ok: true, json: async () => ({ accepted: 'true' }) }, 'failure'],
    [{ ok: true, json: async () => { throw new Error('not JSON'); } }, 'failure'],
    [new Error('offline'), 'failure']
  ]) {
    const view = setup('api/onboarding', response);
    assert.equal(view.button.disabled, false);
    assert.equal(view.unavailable.hidden, true);
    await view.handlers.submit({ preventDefault() {} });
    assert.equal(view.states.find((item) => !item.hidden).dataset.state, expected);
    assert.equal(view.button.disabled, false);
    assert.equal(view.requests.length, 1);
    assert.equal(view.requests[0][0], 'https://example.com/project/api/onboarding');
    assert.equal(view.requests[0][1].redirect, 'error');
  }
});

test('Invalid fields expose and clear their invalid state', () => {
  const view = setup('api/onboarding');
  const attrs = {};
  const target = {
    validity: { valid: false },
    setAttribute: (key, value) => { attrs[key] = value; },
    removeAttribute: (key) => { delete attrs[key]; }
  };
  view.handlers.invalid({ target });
  assert.equal(attrs['aria-invalid'], 'true');
  target.validity.valid = true;
  view.handlers.input({ target });
  assert.equal(attrs['aria-invalid'], undefined);
});

test('Edits during and after submission do not appear to have been sent', async () => {
  let resolveResponse;
  const responseBody = new Promise((resolve) => { resolveResponse = resolve; });
  const view = setup('api/onboarding', { ok: true, json: () => responseBody });
  const pending = view.handlers.submit({ preventDefault() {} });
  view.handlers.input({ target: {} });
  resolveResponse({ accepted: true });
  await pending;
  assert.equal(view.states.find((item) => !item.hidden).dataset.state, 'changed');
  view.handlers.input({ target: {} });
  assert.equal(view.states.every((item) => item.hidden), true);
});
