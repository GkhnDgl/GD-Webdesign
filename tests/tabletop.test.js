const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const css = read('assets/css/tabletop.css');
const script = read('assets/js/tabletop.js');
const de = JSON.parse(read('locales/de.json')).tabletop;
const en = JSON.parse(read('locales/en.json')).tabletop;

test('Tabletop content and accessible labels are translated in both languages', () => {
  for (const [, key] of html.matchAll(/data-(?:copy|label)="([^"]+)"/g)) {
    assert.ok(de[key], `Missing German copy: ${key}`);
    assert.ok(en[key], `Missing English copy: ${key}`);
  }
  assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
});

test('Tabletop keeps a relative live preview and a path back to the story', () => {
  assert.match(html, /<iframe[^>]+src="templates\/one-pager-boilerplate\/index\.html"[^>]+title=/);
  assert.match(html, /class="preview-return" href="#studio"/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(script, /requestAnimationFrame\(update\)/);
  assert.match(script, /new URL\(`locales\/\$\{next\}\.json`, document\.baseURI\)/);
});
