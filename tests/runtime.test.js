const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const de = JSON.parse(fs.readFileSync(path.join(root, 'locales/de.json'), 'utf8'));
const en = JSON.parse(fs.readFileSync(path.join(root, 'locales/en.json'), 'utf8'));
const boilerplateDe = JSON.parse(fs.readFileSync(path.join(root, 'templates/one-pager-boilerplate/locales/de.json'), 'utf8'));
const boilerplateEn = JSON.parse(fs.readFileSync(path.join(root, 'templates/one-pager-boilerplate/locales/en.json'), 'utf8'));
const boilerplateConfig = JSON.parse(fs.readFileSync(path.join(root, 'templates/one-pager-boilerplate/config.json'), 'utf8'));
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const boilerplateHtml = fs.readFileSync(path.join(root, 'templates/one-pager-boilerplate/index.html'), 'utf8');
const mainJs = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');

function getTranslations() {
  const match = mainJs.match(/const translations = (\{[\s\S]*?\n  \});/);
  if (!match) throw new Error('Could not parse translations from main.js');
  return eval('(' + match[1] + ')');
}

function getValue(object, pathStr) {
  return pathStr.split('.').reduce((value, key) => value?.[key], object);
}

test('Homepage template previews do not trigger outer-page fragment scrolling', () => {
  const previewSources = [...indexHtml.matchAll(/<iframe\b[^>]*class="(?:desktop-preview-frame|phone-preview-frame)"[^>]*src="([^"]+)"/g)]
    .map((match) => match[1]);

  assert.equal(previewSources.length, 2, 'Expected desktop and mobile preview iframes');
  for (const source of previewSources) {
    assert.equal(source, 'templates/one-pager-boilerplate/index.html');
    assert.equal(new URL(source, 'https://gkhndgl.github.io/GD-Webdesign/').hash, '');
  }

  assert.match(indexHtml, /<section id="hero"/, 'Agency homepage must retain its own hero section');
});

test('Locale URL path resolution works for GitHub Pages subpath and Netlify root', () => {
  const testCases = [
    {
      scriptUrl: 'https://gkhndgl.github.io/GD-Webdesign/assets/js/main.js',
      expectedDe: 'https://gkhndgl.github.io/GD-Webdesign/locales/de.json',
      expectedEn: 'https://gkhndgl.github.io/GD-Webdesign/locales/en.json'
    },
    {
      scriptUrl: 'https://agency.netlify.app/assets/js/main.js',
      expectedDe: 'https://agency.netlify.app/locales/de.json',
      expectedEn: 'https://agency.netlify.app/locales/en.json'
    },
    {
      scriptUrl: 'http://localhost:8000/assets/js/main.js',
      expectedDe: 'http://localhost:8000/locales/de.json',
      expectedEn: 'http://localhost:8000/locales/en.json'
    },
    {
      scriptUrl: 'http://localhost:8000/templates/one-pager-boilerplate/../../assets/js/main.js',
      expectedDe: 'http://localhost:8000/locales/de.json',
      expectedEn: 'http://localhost:8000/locales/en.json'
    }
  ];

  for (const { scriptUrl, expectedDe, expectedEn } of testCases) {
    const resolvedDe = new URL(`../../locales/de.json`, scriptUrl).href;
    const resolvedEn = new URL(`../../locales/en.json`, scriptUrl).href;
    assert.equal(resolvedDe, expectedDe);
    assert.equal(resolvedEn, expectedEn);
  }
});

test('Every translation map key exists in both locales with string values', () => {
  const translations = getTranslations();
  for (const key of Object.keys(translations)) {
    const valDe = getValue(de, key);
    const valEn = getValue(en, key);
    assert.equal(typeof valDe, 'string', `Missing or non-string key in de.json: ${key}`);
    assert.equal(typeof valEn, 'string', `Missing or non-string key in en.json: ${key}`);
  }
});

test('Root locale files contain agency-specific content and no generic business placeholders', () => {
  const genericPlaceholders = [
    'Ihr Firmenname',
    'Your Business Name',
    'Gute Arbeit. Klare Lösungen. Für Sie.',
    'Quality Work. Clear Solutions. For You.',
    'Unsere Hauptleistung',
    'Our Main Service'
  ];

  const deStr = JSON.stringify(de);
  const enStr = JSON.stringify(en);

  for (const placeholder of genericPlaceholders) {
    assert.ok(!deStr.includes(placeholder), `de.json still contains generic placeholder: "${placeholder}"`);
    assert.ok(!enStr.includes(placeholder), `en.json still contains generic placeholder: "${placeholder}"`);
  }

  assert.equal(de.nav.brand, 'GDesign');
  assert.equal(en.nav.brand, 'GDesign');
  assert.match(de.hero.title, /Auftritt, der überzeugt/);
  assert.match(en.hero.title, /website that makes an impression/);
  assert.ok(indexHtml.includes(de.hero.title), 'index.html hero title should match German locale');
});

test('Contact form placeholders exist in both locales', () => {
  for (const locale of [de, en]) {
    assert.ok(locale.contact && locale.contact.placeholders, 'Missing contact placeholders object');
    for (const field of ['name', 'email', 'subject', 'message']) {
      assert.equal(typeof locale.contact.placeholders[field], 'string', `Missing placeholder: ${field}`);
    }
    assert.equal(typeof locale.contact.privacy_prefix, 'string');
    assert.equal(typeof locale.contact.privacy_link, 'string');
  }
});

function checkSelectorMatchesHtml(selector, html, docName) {
  if (selector.startsWith('#') && selector.includes(' ')) {
    const [idPart, childPart] = selector.split(/\s+/);
    const id = idPart.replace('#', '');
    const tagMatch = html.match(new RegExp('<(section|article|div|header|main|footer)\\b[^>]*id=["\']' + id + '["\'][^>]*>[\\s\\S]*?<\\/\\1>'));
    assert.ok(tagMatch, `Container #${id} not found in ${docName}`);
    const containerHtml = tagMatch[0];
    if (childPart.startsWith('.')) {
      const cls = childPart.replace('.', '');
      assert.match(containerHtml, new RegExp(`class=["'][^"']*\\b${cls}\\b[^"']*["']`), `Selector "${selector}" failed in ${docName}`);
    } else {
      assert.match(containerHtml, new RegExp(`<${childPart}\\b`), `Selector "${selector}" failed in ${docName}`);
    }
  } else if (selector.startsWith('#')) {
    const id = selector.replace('#', '');
    assert.match(html, new RegExp(`id=["']${id}["']`), `Selector "${selector}" failed in ${docName}`);
  } else if (selector.startsWith('.')) {
    const cls = selector.replace('.', '').split(/\s+|>|:|\./)[0];
    assert.match(html, new RegExp(`class=["'][^"']*\\b${cls}\\b[^"']*["']`), `Selector "${selector}" failed in ${docName}`);
  } else if (selector.startsWith('label[')) {
    const forAttr = selector.match(/for="([^"]+)"/)[1];
    assert.match(html, new RegExp(`for=["']${forAttr}["']`), `Selector "${selector}" failed in ${docName}`);
  }
}

test('All translation map selectors match Master Template A and applicable homepage elements, including redesigned guards', () => {
  const translations = getTranslations();
  const templateOnlyKeys = new Set([
    'hero.badge',
    'hero.metric_code',
    'hero.metric_code_label',
    'hero.metric_speed',
    'hero.metric_speed_label',
    'hero.metric_accessibility',
    'hero.metric_accessibility_label',
    'nav.services',
    'nav.gallery',
    'nav.process',
    'nav.about',
    'nav.contact'
  ]);
  for (const [key, selectors] of Object.entries(translations)) {
    for (const selector of selectors) {
      checkSelectorMatchesHtml(selector, boilerplateHtml, 'templates/one-pager-boilerplate/index.html');
      if (!templateOnlyKeys.has(key)) {
        checkSelectorMatchesHtml(selector, indexHtml, 'index.html');
      }
    }
  }

  // Verify redesigned homepage elements have matching HTML targets and localization handlers in main.js
  assert.match(indexHtml, /class="hero-section hero-redesign"/);
  assert.match(indexHtml, /class="hero-copy"[\s\S]{0,200}class="badge"/);
  assert.match(mainJs, /redesignHero\.querySelector\('\.hero-copy > \.badge'\)/);
  assert.match(indexHtml, /class="hero-proof"/);
  assert.match(mainJs, /redesignHero\.querySelectorAll\('\.hero-proof span'\)/);
  assert.match(indexHtml, /class="hero-art-note-text"/);
  assert.match(indexHtml, /class="hero-browser-address"/);
  assert.match(indexHtml, /class="hero-browser-status"/);
  assert.match(indexHtml, /class="hero-art-caption"/);
  assert.match(indexHtml, /class="studio-marquee-track"/);
  assert.match(mainJs, /document\.querySelector\('\.studio-marquee-track'\)/);
  assert.match(indexHtml, /id="services"[\s\S]*?class="section-cta-row"[\s\S]*?class="btn btn-secondary"/);
  assert.match(mainJs, /#services \.section-cta-row \.btn-secondary/);
  assert.match(indexHtml, /id="contact"[\s\S]*?class="section-cta-row"[\s\S]*?class="btn btn-primary"/);
  assert.match(indexHtml, /id="contact"[\s\S]*?class="section-cta-row"[\s\S]*?class="btn btn-secondary"/);
  assert.match(mainJs, /#contact \.section-cta-row \.btn-primary/);
  assert.match(mainJs, /#contact \.section-cta-row \.btn-secondary/);
  assert.match(indexHtml, /id="tab-tablet"/);
  assert.match(indexHtml, /class="browser-url"/);
  assert.match(mainJs, /#tab-tablet \.tab-label/);
  assert.match(mainJs, /\.browser-url/);
});

test('DOM translation and accessibility updates function correctly during language switch', async () => {
  class MockElement {
    constructor(tagName, id = '', className = '', attrs = {}) {
      this.tagName = tagName.toUpperCase();
      this.id = id;
      this.className = className;
      this.attributes = { ...attrs };
      this.children = [];
      this.textContent = '';
      this.content = '';
      this.placeholder = '';
      this.href = '';
      this.listeners = {};
      this.classList = {
        add: (c) => { if (!this.className.includes(c)) this.className += ' ' + c; },
        remove: (c) => { this.className = this.className.replace(new RegExp('\\b' + c + '\\b', 'g'), '').trim(); },
        contains: (c) => this.className.split(' ').includes(c),
        toggle: (c, force) => {
          const has = this.className.includes(c);
          if (force === true || (force === undefined && !has)) this.classList.add(c);
          else if (force === false || (force === undefined && has)) this.classList.remove(c);
        }
      };
    }
    addEventListener(evt, fn) {
      if (!this.listeners[evt]) this.listeners[evt] = [];
      this.listeners[evt].push(fn);
    }
    click() {
      if (this.listeners['click']) {
        this.listeners['click'].forEach(fn => fn());
      }
    }
    setAttribute(k, v) { this.attributes[k] = String(v); }
    getAttribute(k) { return this.attributes[k] || null; }
    matches(sel) {
      if (sel === 'label') return this.tagName === 'LABEL';
      return false;
    }
    append(...nodes) {
      for (const n of nodes) {
        if (typeof n === 'string') this.textContent += n;
        else this.children.push(n);
      }
    }
    replaceChildren(...nodes) {
      this.children = [];
      this.textContent = '';
      this.append(...nodes);
    }
    querySelector(sel) { return null; }
    querySelectorAll(sel) { return []; }
  }

  const docElement = new MockElement('html');
  docElement.lang = 'de';
  docElement.style = { setProperty: () => {} };

  const menuBtn = new MockElement('button', '', 'mobile-menu-toggle', { 'aria-expanded': 'false', 'aria-label': 'Menü öffnen' });
  const nav = new MockElement('nav', 'primary-navigation', 'primary-navigation', { 'aria-label': 'Hauptnavigation' });
  const langBtn = new MockElement('button', 'language-toggle', 'language-toggle', { 'aria-label': 'Switch language to English', 'aria-pressed': 'false' });
  langBtn.textContent = 'EN';

  const heroTitle = new MockElement('h1', 'hero-title');
  const brandText = new MockElement('span', '', 'brand-text');
  const metricLabel1 = new MockElement('span', '', 'metric-label');
  const impressumTitle = new MockElement('h2', 'impressum-title');
  const impressumCopy = new MockElement('p', '', 'legal-copy');

  const datenschutzTitle = new MockElement('h2', 'datenschutz-title');
  const datenschutzCopy = new MockElement('p', '', 'legal-copy');

  const metaDesc = new MockElement('meta', '', '', { name: 'description', content: '' });
  const nameInput = new MockElement('input', 'name');
  const privacyNote = new MockElement('p', '', 'form-privacy-note');
  const brandEl = new MockElement('a', '', 'brand');

  const queryAll = (sel) => {
    if (sel === '#hero-title') return [heroTitle];
    if (sel === '.brand-text') return [brandText];
    if (sel === '#impressum h2') return [impressumTitle];
    if (sel === '#impressum .legal-copy') return [impressumCopy];
    if (sel === '#datenschutz h2') return [datenschutzTitle];
    if (sel === '#datenschutz .legal-copy') return [datenschutzCopy];
    if (sel === '.brand') return [brandEl];
    return [];
  };

  const listeners = {};
  const mockDoc = {
    documentElement: docElement,
    body: new MockElement('body', '', 'template-master-a'),
    baseURI: 'https://gkhndgl.github.io/GD-Webdesign/templates/one-pager-boilerplate/index.html',
    title: '',
    currentScript: { src: 'https://gkhndgl.github.io/GD-Webdesign/assets/js/main.js' },
    addEventListener: (evt, fn) => { listeners[evt] = fn; },
    querySelector: (sel) => {
      if (sel === '.mobile-menu-toggle') return menuBtn;
      if (sel === '.primary-navigation') return nav;
      if (sel === '#language-toggle') return langBtn;
      if (sel === 'meta[name="description"]') return metaDesc;
      if (sel === '#name') return nameInput;
      if (sel === '.form-privacy-note') return privacyNote;
      return queryAll(sel)[0] || null;
    },
    querySelectorAll: (sel) => {
      if (sel === '.metric-item:nth-child(1) .metric-label') return [metricLabel1];
      return queryAll(sel);
    },
    createTextNode: (txt) => txt,
    createElement: (tag) => new MockElement(tag)
  };

  const mockWindow = {
    addEventListener: () => {},
    innerWidth: 1024
  };

  const mockFetch = async (url) => {
    if (url.endsWith('config.json')) {
      return {
        ok: true,
        json: async () => boilerplateConfig
      };
    }
    assert.ok(url.includes('https://gkhndgl.github.io/GD-Webdesign/templates/one-pager-boilerplate/locales/'));
    const isEn = url.includes('en.json');
    const data = isEn ? en : de;
    return {
      ok: true,
      json: async () => data
    };
  };

  let storedLang = 'de';
  const mockStorage = {
    getItem: () => storedLang,
    setItem: (k, v) => { storedLang = v; }
  };

  const fn = new Function('document', 'window', 'fetch', 'localStorage', 'location', mainJs);
  // Execute top-level mainJs script execution
  fn(mockDoc, mockWindow, mockFetch, mockStorage, { href: 'https://gkhndgl.github.io/GD-Webdesign/' });

  // Simulate document.currentScript becoming null during DOMContentLoaded event dispatch per W3C HTML spec
  mockDoc.currentScript = null;

  assert.ok(listeners['DOMContentLoaded']);
  await listeners['DOMContentLoaded']();

  // Wait tick for initial setLanguage
  await new Promise(r => setTimeout(r, 10));

  // Initially German
  assert.equal(docElement.lang, 'de');
  assert.equal(brandText.textContent, boilerplateConfig.business.name);
  assert.equal(heroTitle.textContent, boilerplateConfig.content.hero.title.de);
  assert.equal(impressumTitle.textContent, de.legal.imprint_title);
  assert.equal(impressumCopy.textContent, boilerplateConfig.legal.imprintDetails.de);
  assert.equal(datenschutzTitle.textContent, de.legal.privacy_title);
  assert.equal(datenschutzCopy.textContent, boilerplateConfig.legal.privacyDetails.de);
  assert.equal(langBtn.textContent, 'EN');
  assert.equal(langBtn.getAttribute('aria-pressed'), 'false');
  assert.equal(langBtn.getAttribute('aria-label'), de.accessibility.switch_to_english);

  // Simulate menu toggle expand to test accessibility label handling
  menuBtn.setAttribute('aria-expanded', 'true');
  menuBtn.setAttribute('aria-label', de.accessibility.close_menu);

  // Switch language to EN
  langBtn.click();
  for (let i = 0; i < 50; i++) {
    if (docElement.lang === 'en') break;
    await new Promise(r => setTimeout(r, 10));
  }

  assert.equal(docElement.lang, 'en');
  assert.equal(brandText.textContent, boilerplateConfig.business.name);
  assert.equal(heroTitle.textContent, boilerplateConfig.content.hero.title.en);
  assert.equal(metricLabel1.textContent, en.hero.metric_code_label);
  assert.notEqual(en.hero.metric_code_label, de.hero.metric_code_label);
  assert.equal(impressumTitle.textContent, en.legal.imprint_title);
  assert.equal(impressumCopy.textContent, boilerplateConfig.legal.imprintDetails.en);
  assert.ok(impressumCopy.textContent.includes(boilerplateConfig.business.legalName));
  assert.equal(datenschutzTitle.textContent, en.legal.privacy_title);
  assert.equal(datenschutzCopy.textContent, boilerplateConfig.legal.privacyDetails.en);
  assert.ok(datenschutzCopy.textContent.includes(boilerplateConfig.business.legalName));
  assert.equal(langBtn.textContent, 'DE');
  assert.equal(langBtn.getAttribute('aria-pressed'), 'true');
  assert.equal(langBtn.getAttribute('aria-label'), en.accessibility.switch_to_german);
  assert.equal(menuBtn.getAttribute('aria-label'), en.accessibility.close_menu);
  assert.equal(storedLang, 'en');

  // Switch back to DE to verify bidirectional localization
  langBtn.click();
  for (let i = 0; i < 50; i++) {
    if (docElement.lang === 'de') break;
    await new Promise(r => setTimeout(r, 10));
  }

  assert.equal(docElement.lang, 'de');
  assert.equal(heroTitle.textContent, boilerplateConfig.content.hero.title.de);
  assert.equal(metricLabel1.textContent, de.hero.metric_code_label);
  assert.equal(impressumTitle.textContent, de.legal.imprint_title);
  assert.equal(langBtn.textContent, 'EN');
  assert.equal(langBtn.getAttribute('aria-pressed'), 'false');
  assert.equal(storedLang, 'de');
});


test('Missing, malformed, and schema-invalid template config show a localized error and hide sample content', async () => {
  const vm = require('node:vm');
  const cases = [
    { name: 'missing config', configResponse: { ok: false, status: 404 } },
    { name: 'malformed JSON', configResponse: { ok: true, json: async () => { throw new SyntaxError('Unexpected token'); } } },
    { name: 'schema-invalid config', configResponse: { ok: true, json: async () => ({ business: {} }) } }
  ];

  for (const scenario of cases) {
    const classes = new Set(['template-master-a']);
    const errorClasses = new Set(['hidden']);
    const bodyClassList = {
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name)
    };
    const errorClassList = {
      add: (name) => errorClasses.add(name),
      remove: (name) => errorClasses.delete(name),
      contains: (name) => errorClasses.has(name)
    };
    const configError = { textContent: '', classList: errorClassList };
    const runtimeErrors = [];
    const docElement = { lang: 'de', style: { setProperty() {} } };
    const listeners = {};
    const mockDocument = {
      baseURI: 'https://example.test/GD-Webdesign/templates/one-pager-boilerplate/',
      documentElement: docElement,
      body: { classList: bodyClassList },
      title: '',
      addEventListener: (name, callback) => { listeners[name] = callback; },
      querySelector: (selector) => {
        if (selector === '#config-error') return configError;
        return null;
      },
      querySelectorAll: () => [],
      createTextNode: (value) => value,
      createElement: () => ({})
    };
    const mockFetch = async (url) => {
      if (url.endsWith('/config.json')) return scenario.configResponse;
      if (url.endsWith('/locales/de.json')) return { ok: true, json: async () => boilerplateDe };
      if (url.endsWith('/locales/en.json')) return { ok: true, json: async () => boilerplateEn };
      throw new Error('Unexpected request: ' + url);
    };
    const context = {
      document: mockDocument,
      window: { addEventListener() {}, innerWidth: 1280 },
      fetch: mockFetch,
      localStorage: { getItem: () => 'de', setItem() {} },
      console: { warn() {}, error(...args) { runtimeErrors.push(args.map(String).join(' ')); } },
      URL,
      Promise,
      Set
    };

    vm.runInNewContext(mainJs, context);
    await listeners.DOMContentLoaded();
    for (let attempt = 0; attempt < 20 && !configError.textContent; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 5));
    }

    if (!configError.textContent) assert.fail(`${scenario.name}: config error was not rendered. Runtime errors: ${runtimeErrors.join(' | ')}`);
    assert.equal(bodyClassList.contains('config-invalid'), true, scenario.name);
    assert.equal(errorClassList.contains('hidden'), false, scenario.name);
    assert.equal(configError.textContent, boilerplateDe.config.error, scenario.name);
    const templateStyles = fs.readFileSync(path.join(root, 'templates/one-pager-boilerplate/style.css'), 'utf8');
    assert.ok(templateStyles.includes('.config-invalid .site-header'), scenario.name);
    assert.ok(templateStyles.includes('.config-invalid main'), scenario.name);
  }
});

test('Multi-page architecture: all 7 agency pages exist with shared assets, relative links, and strict CSP compliance', () => {
  const pages = [
    'index.html',
    'leistungen.html',
    'projekte.html',
    'ueber-uns.html',
    'kontakt.html',
    'impressum.html',
    'datenschutz.html'
  ];

  for (const pageName of pages) {
    const filePath = path.join(root, pageName);
    assert.ok(fs.existsSync(filePath), `Page file missing: ${pageName}`);
    const content = fs.readFileSync(filePath, 'utf8');

    // Shared CSS & JS assets
    assert.match(content, /assets\/css\/tailwind\.generated\.css/, `${pageName} must link tailwind.generated.css`);
    assert.match(content, /assets\/css\/style\.css/, `${pageName} must link style.css`);
    assert.match(content, /assets\/js\/main\.js/, `${pageName} must link main.js`);

    // Strict CSP compliance: no inline styles, no inline script tags
    assert.doesNotMatch(content, /\sstyle\s*=/i, `${pageName} contains inline style attribute violating CSP`);
    assert.doesNotMatch(content, /<script(?![^>]*src=)[^>]*>[\s\S]*?<\/script>/i, `${pageName} contains inline script block violating CSP`);

    // All internal navigation links must use relative paths without leading slash
    const hrefMatches = [...content.matchAll(/href=["']([^"']+)["']/g)].map(m => m[1]);
    for (const href of hrefMatches) {
      if (!href.startsWith('http') && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith('#')) {
        assert.ok(!href.startsWith('/'), `Absolute path with leading slash found in ${pageName}: "${href}". Use relative paths.`);
      }
    }

    // Every agency page has language toggle button
    assert.match(content, /id=["']language-toggle["']/, `${pageName} must have language toggle button`);
  }

  // Kontakt page Netlify form checks
  const kontaktHtml = fs.readFileSync(path.join(root, 'kontakt.html'), 'utf8');
  assert.match(kontaktHtml, /data-netlify="true"/);
  assert.match(kontaktHtml, /netlify-honeypot="bot-field"/);
  assert.match(kontaktHtml, /<p class="hidden-field hidden">[\s\S]*name="bot-field"/);
});


test('Homepage About CTA is translated when switching between German and English', () => {
  assert.equal(typeof de.about?.cta_link, 'string', 'Missing German homepage About CTA translation');
  assert.equal(typeof en.about?.cta_link, 'string', 'Missing English homepage About CTA translation');
  assert.notEqual(de.about.cta_link, en.about.cta_link, 'Homepage About CTA must differ by locale');
  assert.ok(indexHtml.includes('class="btn btn-secondary">Mehr über GDesign erfahren</a>'));
  assert.match(mainJs, /\.section-cta-row-left \.btn-secondary/);
  assert.match(mainJs, /locale\.about\.cta_link/);
});


test('Master Template A renders configured customer content and typed CTAs in both languages', async () => {
  const vm = require('node:vm');

  class Element {
    constructor(tag = 'div', className = '') {
      this.tagName = tag.toUpperCase();
      this.className = className;
      this.textContent = '';
      this.content = '';
      this.href = '';
      this.src = '';
      this.alt = '';
      this.target = '';
      this.rel = '';
      this.children = [];
      this.attributes = {};
      this.listeners = {};
      this.style = { setProperty(key, value) { this[key] = value; } };
      this.classList = {
        add: (...names) => {
          const list = this.className.split(/\s+/).filter(Boolean);
          for (const name of names) if (!list.includes(name)) list.push(name);
          this.className = list.join(' ');
        },
        remove: (...names) => {
          this.className = this.className.split(/\s+/).filter((name) => name && !names.includes(name)).join(' ');
        },
        contains: (name) => this.className.split(/\s+/).includes(name),
        toggle: () => {}
      };
    }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = [...children]; this.textContent = ''; }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    getAttribute(name) { return this.attributes[name] ?? null; }
    removeAttribute(name) { delete this.attributes[name]; }
    addEventListener(evt, fn) { this.listeners[evt] = fn; }
    matches() { return false; }
    querySelector() { return null; }
    querySelectorAll() { return []; }
  }

  const nodes = new Map();
  const getNode = (selector) => {
    if (!nodes.has(selector)) nodes.set(selector, new Element());
    return nodes.get(selector);
  };
  const body = new Element('body', 'template-master-a');
  const docElement = new Element('html');
  docElement.lang = 'de';
  const langBtn = new Element('button');
  langBtn.id = 'language-toggle';
  const ctas = Object.fromEntries(['nav-primary', 'hero-primary', 'hero-secondary'].map((placement) => [placement, new Element('a')]));
  const listeners = {};
  const mockDocument = {
    baseURI: 'https://example.github.io/GD-Webdesign/templates/one-pager-boilerplate/index.html',
    title: '',
    documentElement: docElement,
    body,
    addEventListener: (evt, fn) => { listeners[evt] = fn; },
    querySelector(selector) {
      if (selector === '#language-toggle') return langBtn;
      if (selector.startsWith('[data-cta-placement=')) {
        const placement = selector.match(/"([^"]+)"/)?.[1];
        return ctas[placement] || null;
      }
      return getNode(selector);
    },
    querySelectorAll(selector) {
      if (selector === '.brand-text') return [getNode('.brand-text')];
      if (selector === '.brand-logo') return [getNode('.brand-logo')];
      if (selector === '.footer-bottom p:first-child') return [getNode('.footer-bottom p:first-child')];
      if (selector.startsWith('[data-cta-placement=')) {
        const placement = selector.match(/"([^"]+)"/)?.[1];
        return ctas[placement] ? [ctas[placement]] : [];
      }
      return [];
    },
    createElement(tag) { return new Element(tag); },
    createTextNode(text) { return text; }
  };

  const config = structuredClone(boilerplateConfig);
  config.branding.logo = {
    image: '../../assets/images/customer-logo.svg',
    alt: { de: 'Kundenlogo', en: 'Customer logo' }
  };
  config.ctas[0] = { ...config.ctas[0], type: 'url', value: 'https://example.com/contact' };

  let storedLang = 'de';
  const context = {
    document: mockDocument,
    window: { addEventListener() {}, innerWidth: 1280 },
    fetch: async (url) => {
      if (url.endsWith('/config.json')) return { ok: true, json: async () => config };
      if (url.endsWith('/locales/de.json')) return { ok: true, json: async () => boilerplateDe };
      if (url.endsWith('/locales/en.json')) return { ok: true, json: async () => boilerplateEn };
      throw new Error('Unexpected fetch: ' + url);
    },
    localStorage: { getItem: () => storedLang, setItem: (_k, v) => { storedLang = v; } },
    console: { warn() {}, error() {} },
    URL,
    Promise,
    Set
  };

  vm.runInNewContext(mainJs, context);
  await listeners.DOMContentLoaded();
  for (let i = 0; i < 30 && !getNode('#hero-title').textContent; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
  }

  // Verify initial German rendering from config.json via observable DOM output
  assert.equal(body.classList.contains('config-invalid'), false);
  assert.equal(docElement.style['--color-primary'], config.branding.primaryColor);
  assert.equal(getNode('.brand-text').textContent, config.business.name);
  assert.equal(getNode('#hero-title').textContent, config.content.hero.title.de);
  assert.equal(getNode('#services .bento-grid').children.length, config.content.services.items.length);
  assert.equal(getNode('#process .process-grid').children.length, config.content.process.steps.length);
  assert.equal(getNode('#about .about-features').children.length, config.content.about.features.length);
  assert.equal(getNode('#gallery .gallery-grid').children.length, config.content.gallery.items.length);
  assert.equal(getNode('#gallery .gallery-grid').children[0].children[0].children[0].alt, config.content.gallery.items[0].alt.de);
  assert.equal(getNode('.contact-phone').href, 'tel:' + config.business.phone.replace(/[^+0-9]/g, ''));
  assert.equal(getNode('.contact-email').href, 'mailto:' + config.business.email);
  assert.equal(ctas['nav-primary'].href, 'https://example.com/contact');
  assert.equal(ctas['nav-primary'].target, '_blank');
  assert.equal(ctas['nav-primary'].rel, 'noopener noreferrer');
  assert.equal(mockDocument.title, config.seo.title.de);
  assert.equal(getNode('meta[name="description"]').content, config.seo.description.de);
  assert.equal(getNode('.brand-logo').children[0].alt, 'Kundenlogo');
  assert.equal(getNode('.footer-bottom p:first-child').textContent, boilerplateDe.footer.rights.replaceAll('{businessName}', config.business.name));

  // Switch to English and verify re-rendering
  langBtn.listeners.click();
  for (let i = 0; i < 30 && docElement.lang !== 'en'; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.equal(docElement.lang, 'en');
  assert.equal(storedLang, 'en');
  assert.equal(getNode('#hero-title').textContent, config.content.hero.title.en);
  assert.equal(getNode('#services .bento-grid').children[0].children[0].textContent, config.content.services.items[0].title.en);
  assert.equal(getNode('#gallery .gallery-grid').children[0].children[1].children[0].textContent, config.content.gallery.items[0].title.en);
  assert.equal(getNode('#impressum .legal-copy').textContent, config.legal.imprintDetails.en);
  assert.equal(getNode('#datenschutz .legal-copy').textContent, config.legal.privacyDetails.en);
  assert.equal(getNode('.brand-logo').children[0].alt, 'Customer logo');
  assert.equal(mockDocument.title, config.seo.title.en);
});

test('Homepage showcase and marquee accessibility labels and iframe titles localize in both directions', async () => {
  const vm = require('node:vm');

  // Verify initial German HTML fallback values match locales/de.json
  assert.ok(indexHtml.includes(`aria-label="${de.accessibility.studio_marquee}"`));
  assert.ok(indexHtml.includes(`aria-label="${de.accessibility.showcase_controls}"`));
  assert.ok(indexHtml.includes(`aria-label="${de.accessibility.showcase_tablet_frame}"`));
  assert.ok(indexHtml.includes(`title="${de.accessibility.showcase_desktop_preview}"`));
  assert.ok(indexHtml.includes(`title="${de.accessibility.showcase_tablet_preview}"`));
  assert.ok(indexHtml.includes(`title="${de.accessibility.showcase_mobile_preview}"`));
  assert.ok(indexHtml.includes(`<li>${de.services.list_one}</li>`), 'index.html German service list_one fallback must match locales/de.json');

  const createEl = (tag = 'div') => ({
    tagName: tag.toUpperCase(),
    textContent: '',
    title: '',
    content: '',
    attributes: {},
    listeners: {},
    classList: { add() {}, remove() {}, contains() { return false; }, toggle() {} },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return this.attributes[k] ?? null; },
    removeAttribute(k) { delete this.attributes[k]; },
    addEventListener(evt, fn) { this.listeners[evt] = fn; },
    matches() { return false; },
    append() {},
    replaceChildren() {},
    querySelector() { return null; },
    querySelectorAll() { return []; }
  });

  const nodes = {
    heroProof: createEl('div'),
    heroArt: createEl('div'),
    heroPhone: createEl('div'),
    heroDesktopIframe: createEl('iframe'),
    heroMobileIframe: createEl('iframe'),
    studioMarquee: createEl('div'),
    showcaseControls: createEl('div'),
    tabletFrame: createEl('div'),
    showcaseDesktopIframe: createEl('iframe'),
    showcaseTabletIframe: createEl('iframe'),
    showcaseMobileIframe: createEl('iframe'),
    langBtn: createEl('button')
  };

  const heroRoot = {
    querySelector(sel) {
      if (sel === '.hero-proof') return nodes.heroProof;
      if (sel === '.hero-art') return nodes.heroArt;
      if (sel === '.hero-phone') return nodes.heroPhone;
      if (sel === '.hero-browser-screen iframe') return nodes.heroDesktopIframe;
      if (sel === '.hero-phone iframe') return nodes.heroMobileIframe;
      return null;
    },
    querySelectorAll() { return []; }
  };

  const showcaseRoot = {
    querySelector(sel) {
      if (sel === '.showcase-controls') return nodes.showcaseControls;
      if (sel === '.tablet-frame') return nodes.tabletFrame;
      if (sel === '.desktop-preview-frame') return nodes.showcaseDesktopIframe;
      if (sel === '#view-tablet iframe') return nodes.showcaseTabletIframe;
      if (sel === '.phone-preview-frame') return nodes.showcaseMobileIframe;
      return null;
    },
    querySelectorAll() { return []; }
  };

  const docElement = createEl('html');
  docElement.lang = 'de';
  const listeners = {};
  const context = {
    document: {
      baseURI: 'https://example.test/GD-Webdesign/index.html',
      documentElement: docElement,
      body: createEl('body'),
      title: '',
      addEventListener: (evt, fn) => { listeners[evt] = fn; },
      querySelector(sel) {
        if (sel === '.hero-redesign') return heroRoot;
        if (sel === '.studio-marquee') return nodes.studioMarquee;
        if (sel === '#template-showcase') return showcaseRoot;
        if (sel === '#language-toggle') return nodes.langBtn;
        return null;
      },
      querySelectorAll() { return []; },
      createElement: createEl,
      createTextNode: (v) => v
    },
    window: { addEventListener() {}, innerWidth: 1280 },
    fetch: async (url) => {
      if (url.endsWith('/locales/de.json')) return { ok: true, json: async () => de };
      if (url.endsWith('/locales/en.json')) return { ok: true, json: async () => en };
      throw new Error('Unexpected fetch: ' + url);
    },
    localStorage: { getItem: () => 'de', setItem() {} },
    console: { warn() {}, error() {} },
    URL,
    Promise,
    Set
  };

  vm.runInNewContext(mainJs, context);
  await listeners.DOMContentLoaded();
  await new Promise((r) => setTimeout(r, 15));

  const checkLocale = (locale, lang) => {
    assert.equal(docElement.lang, lang);
    assert.equal(nodes.heroProof.getAttribute('aria-label'), locale.accessibility.hero_proof);
    assert.equal(nodes.heroArt.getAttribute('aria-label'), locale.accessibility.hero_art);
    assert.equal(nodes.heroPhone.getAttribute('aria-label'), locale.accessibility.hero_phone);
    assert.equal(nodes.heroDesktopIframe.title, locale.accessibility.hero_desktop_preview);
    assert.equal(nodes.heroMobileIframe.title, locale.accessibility.hero_mobile_preview);
    assert.equal(nodes.studioMarquee.getAttribute('aria-label'), locale.accessibility.studio_marquee);
    assert.equal(nodes.showcaseControls.getAttribute('aria-label'), locale.accessibility.showcase_controls);
    assert.equal(nodes.tabletFrame.getAttribute('aria-label'), locale.accessibility.showcase_tablet_frame);
    assert.equal(nodes.showcaseDesktopIframe.title, locale.accessibility.showcase_desktop_preview);
    assert.equal(nodes.showcaseTabletIframe.title, locale.accessibility.showcase_tablet_preview);
    assert.equal(nodes.showcaseMobileIframe.title, locale.accessibility.showcase_mobile_preview);
  };

  checkLocale(de, 'de');

  nodes.langBtn.listeners.click();
  for (let i = 0; i < 30 && docElement.lang !== 'en'; i++) await new Promise((r) => setTimeout(r, 5));
  checkLocale(en, 'en');

  nodes.langBtn.listeners.click();
  for (let i = 0; i < 30 && docElement.lang !== 'de'; i++) await new Promise((r) => setTimeout(r, 5));
  checkLocale(de, 'de');
});

test('Language switching ignores out-of-order responses and recovers cleanly from fetch errors', async () => {
  const vm = require('node:vm');
  const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
  };

  const createEl = (tag = 'div') => ({
    tagName: tag.toUpperCase(),
    textContent: '',
    title: '',
    content: '',
    attributes: {},
    listeners: {},
    classList: { add() {}, remove() {}, contains() { return false; }, toggle() {} },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return this.attributes[k] ?? null; },
    removeAttribute(k) { delete this.attributes[k]; },
    addEventListener(evt, fn) { this.listeners[evt] = fn; },
    matches() { return false; },
    append() {},
    replaceChildren() {},
    querySelector() { return null; },
    querySelectorAll() { return []; }
  });

  const docElement = createEl('html');
  docElement.lang = 'de';
  const heroTitle = createEl('h1');
  const showcaseControls = createEl('div');
  const langBtn = createEl('button');
  let storedLang = 'de';
  const listeners = {};
  const requests = [];
  const consoleErrors = [];

  const context = {
    document: {
      baseURI: 'https://example.test/GD-Webdesign/index.html',
      documentElement: docElement,
      body: createEl('body'),
      title: '',
      addEventListener: (evt, fn) => { listeners[evt] = fn; },
      querySelector(sel) {
        if (sel === '#language-toggle') return langBtn;
        if (sel === '#template-showcase') {
          return {
            querySelector(child) {
              return child === '.showcase-controls' ? showcaseControls : null;
            },
            querySelectorAll() { return []; }
          };
        }
        return null;
      },
      querySelectorAll(sel) {
        if (sel === '#hero-title') return [heroTitle];
        return [];
      },
      createElement: createEl,
      createTextNode: (v) => v
    },
    window: { addEventListener() {}, innerWidth: 1280 },
    fetch: (url) => {
      const d = deferred();
      requests.push({ url, ...d });
      return d.promise;
    },
    localStorage: { getItem: () => storedLang, setItem: (_k, v) => { storedLang = v; } },
    console: { warn() {}, error: (...args) => consoleErrors.push(args.join(' ')) },
    URL,
    Promise,
    Set
  };

  const flush = () => new Promise((r) => setTimeout(r, 15));

  vm.runInNewContext(mainJs, context);
  listeners.DOMContentLoaded();
  assert.equal(requests.length, 1);
  assert.ok(requests[0].url.endsWith('/locales/de.json'));
  requests[0].resolve({ ok: true, json: async () => de });
  await flush();
  assert.equal(docElement.lang, 'de');
  assert.equal(heroTitle.textContent, de.hero.title);

  // Rapidly click DE -> EN -> DE while EN is still pending
  langBtn.listeners.click();
  langBtn.listeners.click();
  assert.equal(requests.length, 3);
  assert.ok(requests[1].url.endsWith('/locales/en.json'), 'first click must request EN');
  assert.ok(requests[2].url.endsWith('/locales/de.json'), 'second rapid click must request DE');

  // Resolve the newer DE request FIRST, then the stale EN request SECOND
  requests[2].resolve({ ok: true, json: async () => de });
  await flush();
  assert.equal(docElement.lang, 'de');
  assert.equal(heroTitle.textContent, de.hero.title);
  assert.equal(showcaseControls.getAttribute('aria-label'), de.accessibility.showcase_controls);

  requests[1].resolve({ ok: true, json: async () => en });
  await flush();
  assert.equal(docElement.lang, 'de', 'stale EN response must not overwrite DE');
  assert.equal(heroTitle.textContent, de.hero.title, 'stale EN title must not overwrite DE');
  assert.equal(showcaseControls.getAttribute('aria-label'), de.accessibility.showcase_controls, 'stale EN aria-label must not overwrite DE');
  assert.equal(langBtn.textContent, 'EN');
  assert.equal(langBtn.getAttribute('aria-pressed'), 'false');
  assert.equal(storedLang, 'de');

  // Failed latest request must leave current language consistent and reset toggle state
  langBtn.listeners.click();
  assert.equal(requests.length, 4);
  assert.ok(requests[3].url.endsWith('/locales/en.json'));
  requests[3].reject(new Error('Network offline'));
  await flush();
  assert.equal(docElement.lang, 'de');
  assert.equal(heroTitle.textContent, de.hero.title);
  assert.equal(langBtn.textContent, 'EN');
  assert.equal(langBtn.getAttribute('aria-pressed'), 'false');
  assert.equal(consoleErrors.length, 1);

  // Next toggle click should retry EN cleanly (because requestedLanguage rolled back to DE)
  langBtn.listeners.click();
  assert.equal(requests.length, 5);
  assert.ok(requests[4].url.endsWith('/locales/en.json'));
  requests[4].resolve({ ok: true, json: async () => en });
  await flush();
  assert.equal(docElement.lang, 'en');
  assert.equal(heroTitle.textContent, en.hero.title);
  assert.equal(showcaseControls.getAttribute('aria-label'), en.accessibility.showcase_controls);
  assert.equal(langBtn.textContent, 'DE');
  assert.equal(langBtn.getAttribute('aria-pressed'), 'true');
  assert.equal(storedLang, 'en');
});
