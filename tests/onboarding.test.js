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
    const field = form.match(new RegExp('<(?:input|textarea)\\\\b[^>]*id="' + id + '"[^>]*>'));
    assert.ok(field, id);
    assert.ok(field[0].includes('required'), id);
    assert.ok(form.includes('for="' + id + '"'), id);
  }
  assert.equal((form.match(/required/g) || []).length, 3);
  for (const id of ['project-type', 'budget', 'timeline', 'subject']) {
    assert.equal(form.includes('id="' + id + '"'), false, id);
  }
  assert.match(html, /unverbindlich/i);
  assert.match(html, /mailto:/);
});

test('Public pages do not link to a detailed onboarding journey', () => {
  for (const page of ['index.html', 'kontakt.html', 'projekte.html']) {
    const html = read(page);
    assert.equal(html.includes('onboarding.html'), false, page);
    assert.equal(html.includes('data-onboarding-text'), false, page);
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
  assert.ok(index.includes('id="template-showcase"'));
  assert.ok(index.includes('href="kontakt.html"'));
  assert.ok(projects.includes('href="kontakt.html"'));
  assert.ok(contact.includes('id="direct-contact"'));
  assert.ok(contact.includes('href="mailto:'));
});

test('GitHub Pages limitations are documented without claiming Netlify Forms works there', () => {
  const readme = read('README.md');
  assert.ok(readme.includes('GitHub Pages does not process Netlify Forms'));
  assert.ok(readme.includes('direct contact option'));
  assert.ok(readme.includes('after a contract has been agreed'));
});
