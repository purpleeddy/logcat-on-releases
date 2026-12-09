// Compare with the currently published site before deployment. Volatile counts don't
// change search content. The old sitemap also identifies addresses removed by this build.
import { appendFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOMParser, parseHTML } from 'linkedom';

const base = 'https://logcaton.com';
const dist = fileURLToPath(new URL('../dist/', import.meta.url));

function sitemapUrls(xml) {
  const document = new DOMParser().parseFromString(xml, 'text/xml');
  return [...document.querySelectorAll('url > loc')].map(el => new URL(el.textContent))
    .filter(url => url.origin === base).map(url => url.href);
}

async function published(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000), redirect: 'manual' });
    return response.ok ? await response.text() : '';
  } catch {
    return '';
  }
}

function searchContent(html) {
  const { document } = parseHTML(html);
  const attributes = (selector, names) => [...document.querySelectorAll(selector)]
    .map(node => names.map(name => node.getAttribute(name)));
  const metadata = attributes('head meta', ['name', 'property', 'content']);
  const links = attributes('head link[rel="canonical"], head link[hreflang]', ['rel', 'hreflang', 'href']);
  const schema = [...document.querySelectorAll('script[type="application/ld+json"]')].map(node => node.textContent.trim());
  for (const node of document.body.querySelectorAll('script, style, svg, #githubStarCount, #statsLine')) node.remove();
  // HTML comments are not visible text. The DOM parser already excludes them from textContent.
  return JSON.stringify([document.documentElement.lang, document.title, metadata, links, schema,
    document.body.textContent.replace(/\s+/g, ' ').trim(),
    attributes('body a[href]', ['href', 'hreflang']), attributes('body img', ['src', 'alt'])]);
}

const current = sitemapUrls(await readFile(join(dist, 'sitemap.xml'), 'utf8'));
const previous = sitemapUrls(await published(base + '/sitemap.xml'));
const changed = previous.filter(url => !current.includes(url));
const inspect = async url => {
  if (!previous.includes(url) || process.env.GITHUB_EVENT_NAME === 'workflow_dispatch') return true;
  const oldPage = await published(url);
  if (!oldPage) return true;
  const nextPage = await readFile(join(dist, new URL(url).pathname, 'index.html'), 'utf8');
  return searchContent(oldPage) !== searchContent(nextPage);
};
// Bound requests to the public site when the number of languages grows.
for (let at = 0; at < current.length; at += 4) {
  const batch = current.slice(at, at + 4);
  const results = await Promise.all(batch.map(inspect));
  changed.push(...batch.filter((url, index) => results[index]));
}
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, 'urls=' + JSON.stringify(changed) + '\n');
console.log(`IndexNow: ${changed.length} new, changed or retired URLs.`);
