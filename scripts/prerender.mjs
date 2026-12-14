import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';
import { imageAlts } from '../assets/site-images.js';
import { locales, loadStrings } from '../assets/site-locales.js';
import { escapeHtml, humanSize, renderReleaseList } from '../assets/release-view.js';
import { guidePages, writeGuides } from './guides.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const base = 'https://logcaton.com';
const template = await readFile(join(root, 'index.html'), 'utf8');
const data = JSON.parse(await readFile(join(dist, 'releases.json'), 'utf8'));
const releases = data.releases ?? [];
const latest = releases[0];
const assetHash = async name => createHash('sha256').update(await readFile(join(root, name))).digest('hex').slice(0, 12);
const [styleVersion, scriptVersion] = await Promise.all(['assets/app.css', 'assets/app.js'].map(assetHash));
const homeAlternates = locales.map(({ tag, path }) => ({ lang: tag, path }));
homeAlternates.push({ lang: 'x-default', path: '/' });
const pages = [...locales.map(({ tag, path }) => ({ lang: tag, path, alternates: homeAlternates })), ...guidePages];
const publicFiles = ['.nojekyll', 'robots.txt', 'google86229c58688d70fc.html', 'bd7f09c5510dff62fcf2a0addf3aa865.txt', ...['record-signal', 'app', 'search', 'monitor', 'device'].map(name => `video/${name}.mp4`)];

await mkdir(join(dist, 'video'), { recursive: true });
await Promise.all([
  ...publicFiles.map(path => cp(join(root, path), join(dist, path))),
  cp(join(root, 'assets'), join(dist, 'assets'), { recursive: true, filter: path => basename(path) !== '.DS_Store' }),
]);

function jsonScript(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function writeHead(doc, locale, strings) {
  const url = base + locale.path;
  const title = strings['meta.title'];
  const description = strings['meta.description'];
  const insert = (element, attrs) => {
    const node = doc.createElement(element);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    doc.head.appendChild(node);
  };
  doc.documentElement.lang = locale.tag;
  doc.documentElement.setAttribute('dir', locale.dir ?? 'ltr');
  doc.title = title;
  doc.querySelector('link[href="/assets/app.css"]').setAttribute('href', '/assets/app.css?v=' + styleVersion);
  const entry = doc.getElementById('site-entry');
  entry.textContent = entry.textContent.replace("'/assets/app.js'", "'/assets/app.js?v=" + scriptVersion + "'");
  doc.querySelector('link[rel="canonical"]').setAttribute('href', url);
  for (const { lang, path } of homeAlternates) insert('link', { rel: 'alternate', hreflang: lang, href: base + path });
  for (const [selector, value] of [
    ['[name="description"]', description], ['[property="og:title"]', title],
    ['[property="og:description"]', description], ['[property="og:url"]', url],
    ['[property="og:locale"]', locale.og], ['[name="twitter:title"]', title],
    ['[name="twitter:description"]', description],
  ]) doc.querySelector('meta' + selector).setAttribute('content', value);
  for (const alternate of locales) {
    if (alternate !== locale) insert('meta', { property: 'og:locale:alternate', content: alternate.og });
  }
  if (locale.path === '/') {
    for (const [name, token] of [['naver-site-verification', process.env.NAVER_SITE_VERIFICATION], ['msvalidate.01', process.env.BING_SITE_VERIFICATION]]) {
      if (token?.trim()) insert('meta', { name, content: token.trim() });
    }
  }

  const block = doc.querySelector('script[type="application/ld+json"]');
  const app = JSON.parse(block.textContent);
  delete app['@context'];
  app['@id'] = base + '/#software';
  app.description = description;
  if (latest) {
    app.softwareVersion = latest.tag.replace(/^v/, '');
    app.dateModified = latest.publishedAt.slice(0, 10);
  }
  const site = { '@type': 'WebSite', '@id': base + '/#website', name: 'LogcatOn', url: base + '/', inLanguage: locales.map(item => item.tag) };
  const page = { '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description, inLanguage: locale.tag,
    isPartOf: { '@id': site['@id'] }, mainEntity: { '@id': app['@id'] } };
  block.textContent = jsonScript({ '@context': 'https://schema.org', '@graph': [site, page, app] });
}

function writeContent(doc, locale, strings) {
  const byId = id => doc.getElementById(id);
  for (const el of doc.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    if (!Object.hasOwn(strings, key)) throw new Error(locale.tag + ' missing ' + key);
    el.innerHTML = strings[key];
  }
  for (const el of doc.querySelectorAll('[data-i18n-title]')) {
    const label = strings[el.getAttribute('data-i18n-title')];
    el.setAttribute('title', label);
    el.setAttribute('aria-label', label);
  }
  for (const el of doc.querySelectorAll('[data-site-image]')) {
    el.setAttribute('alt', imageAlts[locale.id][el.dataset.siteImage]);
  }
  for (const picture of doc.querySelectorAll('picture[data-guide]')) {
    const key = picture.dataset.guide;
    const language = locale.id === 'ko' ? 'ko' : 'en';
    const path = `/assets/details/${key}-${language}`;
    picture.querySelector('source').setAttribute('srcset', path + '-small.webp');
    const image = picture.querySelector('img');
    image.setAttribute('src', path + '.webp');
    image.setAttribute('alt', strings[`details.${key}.desc`]);
  }
  byId('langToggleLabel').textContent = locale.name;
  byId('langMenu').innerHTML = locales.map(item => {
    const current = item === locale;
    const mark = current ? '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m3.5 8 3 3 6-6"/></svg>' : '';
    return `<li><a href="${item.path}" data-lang="${item.id}" lang="${item.tag}" hreflang="${item.tag}"${current ? ' aria-current="page"' : ''}><bdi>${escapeHtml(item.name)}</bdi>${mark}</a></li>`;
  }).join('\n');
  const guideLang = locale.tag === 'ko' ? 'ko' : 'en';
  byId('guidesTitle').textContent = locale.guides;
  byId('guideLinks').innerHTML = guidePages.filter(guide => guide.lang === guideLang).map(guide =>
    `<li><a href="${guide.path}" hreflang="${guide.lang}" lang="${guide.lang}">${escapeHtml(guide.title)}</a>${guideLang === locale.tag ? '' : ' <small lang="en">(English)</small>'}</li>`).join('\n');

  byId('heroBadge').textContent = latest ? strings['hero.badge'].replace('{tag}', latest.tag) : 'macOS · Windows · Linux';
  if (latest) {
    byId('downloadVersion').textContent = latest.tag + ' ·';
    byId('releases').innerHTML = renderReleaseList(releases, strings, locale.tag);
    byId('downloadArea').classList.remove('hidden');
    byId('downloadArea').classList.add('flex');
    byId('primaryDownloadLabel').textContent = strings['download.viewAll'];
    byId('otherPlatforms').classList.add('hidden');
    byId('primaryDownloadMeta').innerHTML = strings['hero.meta'].replace('{size}', escapeHtml(latest.tag));
    for (const [os, button] of [['macos', 'osMacos'], ['windows', 'osWindows'], ['linux', 'osLinux']]) {
      const asset = latest.primary?.[os];
      if (!asset) continue;
      const node = byId(button);
      node.classList.remove('hidden');
      node.setAttribute('href', asset.url);
      node.setAttribute('download', '');
      node.setAttribute('data-download-os', os);
      node.querySelector('small').textContent = '.' + asset.name.split('.').pop() + (asset.sizeBytes ? ' · ' + humanSize(asset.sizeBytes) : '');
    }
  } else {
    byId('emptyState').classList.remove('hidden');
  }
  const starLink = byId('githubStars');
  starLink.setAttribute('title', strings['nav.stars']);
  starLink.setAttribute('aria-label', strings['nav.stars']);
  const count = data.stats?.githubStars;
  if (Number.isSafeInteger(count) && count >= 0) {
    const number = new Intl.NumberFormat(locale.tag).format(count);
    const node = byId('githubStarCount');
    node.classList.remove('hidden');
    node.dataset.count = String(count);
    node.textContent = number;
    const label = strings['nav.starsCount'].replace('{count}', number);
    byId('githubStars').setAttribute('title', label);
    byId('githubStars').setAttribute('aria-label', label);
  }

  // Release notes and links already exist in the HTML. The browser needs only OS-specific
  // download details, localized control labels, and counters to enhance the static page.
  const dynamicKeys = ['hero.badge', 'hero.meta', 'download.for', 'download.viewAll', 'download.otherPlatforms', 'nav.starsCount', 'nav.stars'];
  const payload = doc.createElement('script');
  payload.id = 'page-data';
  payload.setAttribute('type', 'application/json');
  payload.textContent = jsonScript({
    releases: latest ? [{ tag: latest.tag, primary: latest.primary }] : [],
    stats: data.stats ?? {},
    strings: Object.fromEntries(dynamicKeys.map(key => [key, strings[key]])),
  });
  doc.body.appendChild(payload);
}

for (const locale of locales) {
  const strings = await loadStrings(locale.id);
  const { document } = parseHTML(template);
  writeHead(document, locale, strings);
  writeContent(document, locale, strings);
  const folder = join(dist, locale.path);
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, 'index.html'), document.toString());
}
await writeGuides(dist);

const entries = pages.map(({ path, alternates }) => {
  const links = alternates.map(item =>
    `    <xhtml:link rel="alternate" hreflang="${escapeHtml(item.lang)}" href="${escapeHtml(base + item.path)}"/>`);
  return [`  <url><loc>${escapeHtml(base + path)}</loc>`, ...links, '  </url>'].join('\n');
});
const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...entries, '</urlset>', ''].join('\n');
await writeFile(join(dist, 'sitemap.xml'), xml);
console.log(`Built ${locales.length} language homes, ${guidePages.length} guides and ${releases.length} releases.`);
