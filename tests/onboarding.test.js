const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('Public contact form requires only name, email and message', () => {
  const html = read('kontakt.html');
  const form = html.slice(html.indexOf('<form'), html.indexOf('</form>') + 7);
  for (const id of ['name', 'email', 'message']) {
    const field = form.match(new RegExp('<(?:input|textarea)\\b[^>]*id="' + id + '"[^>]*>'));
    assert.ok(field, id);
    assert.match(field[0], /\\brequired\\b/, id);
    assert.match(form, new RegExp('<label[^>]*for="' + id + '"'), id);
  }
  assert.equal((form.match(/\\brequired\\b/g) || []).length, 3);
  for (const id of ['project-type', 'budget', 'timeline', 'subject']) {
    assert.doesNotMatch(form, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /unverbindlich/i);
  assert.match(html, /mailto:/);
});

test('Public pages do not link to a detailed onboarding journey', () => {
  for (const page of ['index.html', 'kontakt.html', 'projekte.html']) {
    assert.doesNotMatch(read(page), /onboarding\\.html|data-onboarding-text/);
  }
  assert.equal(fs.existsSync(path.join(root, 'onboarding.html')), false);
  assert.equal(fs.existsSync(path.join(root, 'assets/js/onboarding.js')), false);
});

test('German and English locale files have matching key hierarchies', () => {
  const de = JSON.parse(read('locales/de.json'));
  const en = JSON.parse(read('locales/en.json'));
  const keys = (value) => Object.keys(value).sort().map((key) => [
    key,
    value[key] && typeof value[key] === 'object' && !Array.isArray(value[key]) ? keys(value[key]) : typeof value[key]
  ]);
  assert.deepEqual(keys(de), keys(en));
});

test('Existing public navigation and showcase remain linked to the contact journey', () => {
  const index = read('index.html');
  const projects = read('projekte.html');
  const contact = read('kontakt.html');
  assert.match(index, /id="template-showcase"/);
  assert.match(index, /href="kontakt\\.html"/);
  assert.match(projects, /href="kontakt\\.html"/);
  assert.match(contact, /id="direct-contact"/);
  assert.match(contact, /href="mailto:/);
});

test('GitHub Pages limitations are documented without claiming Netlify Forms works there', () => {
  const readme = read('README.md');
  assert.match(readme, /GitHub Pages does not process Netlify Forms/);
  assert.match(readme, /direct contact option/);
  assert.match(readme, /after a contract has been agreed/);
});
