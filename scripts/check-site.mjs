import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOMParser, parseHTML } from 'linkedom';
import { locales, loadStrings, legacyDestination } from '../assets/site-locales.js';
import { guidePages } from './guides.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const base = 'https://logcaton.com';
const published = [...locales, ...guidePages];
const paths = published.map(page => page.path);
const documents = new Map();
for (const path of paths) {
  const html = await readFile(join(dist, path, 'index.html'), 'utf8');
  documents.set(path, parseHTML(html).document);
}
const xml = new DOMParser().parseFromString(await readFile(join(dist, 'sitemap.xml'), 'utf8'), 'text/xml');
const entries = [...xml.querySelectorAll('url')];
const locations = entries.map(node => node.querySelector('loc').textContent);
assert.deepEqual(locations.sort(), paths.map(path => base + path).sort(), 'sitemap URL inventory');
const data = JSON.parse(await readFile(join(dist, 'releases.json'), 'utf8'));
for (const { tag, sections } of data.releases) {
  for (const { title, paragraphs } of sections) {
    assert.ok(!paragraphs.includes('---'), tag + ' ' + title + ' contains a raw Markdown divider');
  }
}
const allDownloads = data.releases.flatMap(release => Object.values(release.assets).flat().map(asset => asset.url)).sort();
const sourceEnglish = await loadStrings('en');
const files = new Set();
const alternates = nodes => [...nodes].map(el => [el.getAttribute('hreflang'), el.getAttribute('href')]).sort();

for (const page of published) {
  const path = page.path;
  const doc = documents.get(path);
  const tag = page.tag ?? page.lang;
  const url = base + path;
  assert.equal(doc.documentElement.lang, tag, path + ' HTML language');
  assert.equal(doc.querySelectorAll('h1').length, 1, path + ' main heading');
  assert.ok(doc.querySelector('h1').textContent.trim(), path + ' unrendered headline');
  assert.ok(doc.querySelector('meta[name="description"]').getAttribute('content').trim(), path + ' description');
  assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'), url, path + ' canonical');
  assert.equal(doc.querySelector('meta[property="og:url"]').getAttribute('content'), url, path + ' sharing URL');
  assert.ok(doc.querySelector('meta[property="og:title"]').getAttribute('content'), path + ' sharing title');
  assert.ok(doc.querySelector('meta[name="twitter:card"]'), path + ' Twitter card');
  assert.equal(doc.querySelector('meta[name="robots"]').getAttribute('content'), 'max-image-preview:large', path + ' image previews');
  const links = alternates(doc.querySelectorAll('link[rel="alternate"][hreflang]'));
  const entry = entries.find(el => el.querySelector('loc').textContent === url);
  assert.deepEqual(links, alternates([...entry.children].filter(el => el.hasAttribute('hreflang'))), path + ' sitemap alternates');
  assert.ok(links.some(([lang, href]) => lang === tag && href === url), path + ' self alternate');
  assert.equal(links.filter(([lang]) => lang === 'x-default').length, 1, path + ' fallback language');
  for (const [, href] of links) {
    const sibling = documents.get(new URL(href).pathname);
    assert.deepEqual(alternates(sibling.querySelectorAll('link[rel="alternate"][hreflang]')), links, path + ' reciprocal alternates');
  }
  for (const node of doc.querySelectorAll('[src], a[href], link[href]')) {
    const ref = node.getAttribute('src') ?? node.getAttribute('href');
    const target = new URL(ref, url);
    if (target.origin !== base) continue;
    if (documents.has(target.pathname)) {
      if (target.hash && !(target.hash === '#latest-assets' && !allDownloads.length)) {
        assert.ok(documents.get(target.pathname).getElementById(target.hash.slice(1)), path + ' missing fragment ' + ref);
      }
    } else files.add(target.pathname);
  }
  if (!page.tag) continue;
  const support = doc.querySelector('footer #support a.coffee');
  assert.equal(support?.getAttribute('href'), 'https://buymeacoffee.com/purpleeddy', tag + ' support link');
  assert.equal(support.getAttribute('target'), '_blank', tag + ' support link target');
  const strings = await loadStrings(page.id);
  assert.deepEqual(Object.keys(strings).sort(), Object.keys(sourceEnglish).sort(), tag + ' complete dictionary');
  for (const [name, str] of Object.entries(strings)) {
    assert.ok(str.trim(), tag + ' empty translation ' + name);
    assert.doesNotMatch(str, /Signal issues|Jump to time|시그널 이슈|シグナルイシュー/i, tag + ' obsolete menu label in ' + name);
    assert.deepEqual(str.match(/\{\w+\}/g)?.sort() ?? [], sourceEnglish[name].match(/\{\w+\}/g)?.sort() ?? [], tag + ' ' + name);
  }
  assert.equal(doc.title, strings['meta.title'], tag + ' localized HTML title');
  assert.equal(doc.querySelector('meta[property="og:description"]').getAttribute('content'), strings['meta.description']);
  assert.equal(doc.querySelector('.lede').textContent, strings['hero.lede'], tag + ' localized first paragraph');
  const chapters = [...doc.querySelectorAll('.chapters button')];
  assert.deepEqual(chapters.map(el => el.getAttribute('data-time')), ['0', '7', '11', '16', '25', '29'], tag + ' chapter order');
  for (const button of chapters) {
    const label = button.querySelector('[data-i18n]');
    assert.equal(label.textContent, strings[label.getAttribute('data-i18n')], tag + ' chapter label');
  }
  assert.equal(doc.querySelector('.f-l b').textContent, 'PurpleEddy', tag + ' author display name');
  const demos = [doc.getElementById('bandVideo').getAttribute('src'),
    ...[...doc.querySelectorAll('.clips a.clip')].map(link => link.getAttribute('href'))];
  assert.deepEqual(demos.map(url => new URL(url, base).pathname),
    ['record-signal', 'app', 'search', 'monitor', 'device'].map(id => '/video/' + id + '.mp4'), tag + ' demo videos');
  assert.equal(doc.getElementById('downloadVersion').textContent.trim(), data.releases.length ? data.releases[0].tag + ' ·' : '', tag + ' download version');
  const groups = doc.querySelectorAll('.tool-set');
  assert.equal(groups.length, 3, tag + ' tool groups');
  for (const group of groups) {
    const tools = group.querySelectorAll('button.tool-choice[aria-haspopup="dialog"]');
    assert.equal(tools.length, 3);
    for (const tool of tools) {
      const dialog = doc.getElementById(tool.getAttribute('aria-controls'));
      assert.ok(dialog.matches('dialog.tool-preview'));
      assert.equal(dialog.querySelector('h3').textContent, tool.querySelector('span').textContent);
      assert.ok(dialog.querySelector('button').getAttribute('aria-label'));
      const image = dialog.querySelector('.tool-example img');
      assert.ok(image.getAttribute('alt'));
      const mobile = dialog.querySelector('source');
      if (mobile) {
        const path = image.getAttribute('src').replace(/\.webp$/, '-small.webp');
        assert.equal(mobile.getAttribute('srcset'), path);
        assert.ok(path.endsWith(page.id === 'ko' ? '-ko-small.webp' : '-en-small.webp'));
        files.add(path);
      }
      assert.ok(tool.querySelector('.tool-description')?.textContent.trim());
    }
  }
  const images = [...doc.querySelectorAll('img[data-site-image]')].map(image => image.getAttribute('alt'));
  assert.equal(new Set(images).size, 6, tag + ' distinct screenshot descriptions');
  assert.ok(images.every(alt => alt && alt !== 'undefined'));
  assert.equal(doc.querySelectorAll('#langMenu a[href]').length, locales.length, tag + ' native language links');
  assert.equal(doc.querySelector('#langMenu a[aria-current="page"]').getAttribute('href'), path);
  assert.equal(doc.querySelectorAll('#guideLinks a').length, guidePages.filter(guide => guide.lang === (tag === 'ko' ? 'ko' : 'en')).length);
  assert.deepEqual([...doc.querySelectorAll('#releases a[download]')].map(el => el.getAttribute('href')).sort(), allDownloads, tag + ' release downloads');
  const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)['@graph'];
  assert.ok(graph.some(node => node['@type'] === 'WebPage' && node.inLanguage === tag && node.url === url));
  assert.ok(graph.some(node => node['@type'] === 'SoftwareApplication' && node.name === 'LogcatOn'));
}
await Promise.all([...files].map(async path => {
  try { await access(join(dist, decodeURIComponent(path))); }
  catch { throw new Error('Missing local link or asset ' + path); }
}));
for (const [legacy, expected] of [['ko','/ko/'], ['zh','/zh-hans/'], ['zh-HK','/zh-hant/'], ['ja','/ja/'], ['en','/'], ['pt_BR','/pt-br/']]) {
  assert.equal(legacyDestination(base + '/?utm_source=launch&lang=' + legacy + '#download').href, base + expected + '?utm_source=launch#download');
}
assert.equal(legacyDestination(base + '/index.html?lang=ko&utm_medium=bookmark#releases').href, base + '/ko/?utm_medium=bookmark#releases');
assert.equal(legacyDestination(base + '/ko/?utm_source=launch#download'), undefined);
assert.equal(legacyDestination(base + '/?lang=invalid-XYZ'), undefined);
const robots = await readFile(join(dist, 'robots.txt'), 'utf8');
assert.match(robots, /User-agent:\s*\*\s+Allow:\s*\/\s/);
assert.ok(robots.includes('Sitemap: ' + base + '/sitemap.xml'));
console.log(`Verified ${paths.length} static pages, reciprocal alternate links, ${allDownloads.length} downloads per homepage and ${files.size} local files.`);
