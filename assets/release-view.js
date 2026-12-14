// Shared by the static site build and the source-directory preview.
export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function humanSize(b) {
  if (b == null) return '';
  if (b >= 1e9) return (b / 1e9).toFixed(2) + ' GB';
  if (b >= 1e6) return (b / 1e6).toFixed(1) + ' MB';
  if (b >= 1e3) return (b / 1e3).toFixed(0) + ' KB';
  return b + ' B';
}

const DOT = {
  added: 'dot-added', fixed: 'dot-fixed', changed: 'dot-changed',
  removed: 'dot-removed', security: 'dot-security', deprecated: 'dot-other', other: 'dot-other',
};

const CARET = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
const DL_ICON = '<svg class="adl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
const OS_ICON = {
  macos: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 12.7c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.6.9s-1.9-.9-3.1-.8c-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.1 1.2 9.5.8 1.1 1.7 2.4 3 2.4 1.2 0 1.6-.8 3.1-.8s1.9.8 3.1.7c1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.6-1-2.6-3.8zM14 5.2c.7-.8 1.1-1.9 1-3-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.5z"/></svg>',
  windows: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5l7.5-1v7H3zM11.5 4.3L21 3v8.5h-9.5zM3 12.5h7.5v7L3 18.5zM11.5 12.5H21V21l-9.5-1.3z"/></svg>',
  linux: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c-2 0-3 1.7-3 3.6 0 1.4-.3 2.2-1.1 3.3C6.6 10.6 6 12 6 13.8c0 1-.6 1.9-1 2.6-.6 1-.3 2.1 1 2.4 1 .2 2 .6 2.8 1.2.9.7 1.9 1 3.2 1s2.3-.3 3.2-1c.8-.6 1.8-1 2.8-1.2 1.3-.3 1.6-1.4 1-2.4-.4-.7-1-1.6-1-2.6 0-1.8-.6-3.2-1.9-4.9-.8-1.1-1.1-1.9-1.1-3.3C15 3.7 14 2 12 2z"/></svg>',
  other: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
};

function renderSections(sections) {
  return sections
    .map((s) => {
      const header = s.title
        ? `<h4><u class="${DOT[s.category] ?? DOT.other}"></u>${escapeHtml(s.title)}</h4>`
        : '';
      const paragraphs = s.paragraphs.map((p) => `<p>${p}</p>`).join('');
      const items = s.items.length ? `<ul>${s.items.map((it) => `<li>${it}</li>`).join('')}</ul>` : '';
      return `<div class="rel-sec" lang="en" dir="auto">${header}${paragraphs}${items}</div>`;
    })
    .join('');
}

function renderAssetRow(a, platform, strings) {
  return `<a class="arow" data-download-os="${platform}" href="${escapeHtml(a.url)}" download>
      <span class="an">${escapeHtml(a.name)}</span>
      ${a.kind !== 'other' ? `<span class="ak">${strings['kind.' + a.kind]}</span>` : ''}
      <span class="as">${humanSize(a.sizeBytes)}</span>${DL_ICON}
    </a>`;
}

function renderAssets(release, anchorId, strings) {
  if (!release.assetCount) return '';
  const groups = ['macos', 'windows', 'linux', 'other']
    .filter((p) => release.assets[p].length)
    .map((p) => `<div class="agroup"><h5>${OS_ICON[p]}${strings['group.' + p]}</h5>${release.assets[p].map(asset => renderAssetRow(asset, p, strings)).join('')}</div>`)
    .join('');

  return `<div class="rel-assets"${anchorId ? ` id="${anchorId}"` : ''}>
      <details class="assets">
        <summary><span class="rel-cv">${CARET}</span>${strings['assets.title']}<span class="assets-n">${release.assetCount}</span></summary>
        <div>${groups}</div>
      </details>
    </div>`;
}

function renderBadge(release, isLatest, strings) {
  if (release.prerelease) return `<span class="tag pre">${strings['releases.prerelease']}</span>`;
  if (isLatest) return `<span class="tag">${strings['releases.latest']}</span>`;
  return '';
}

function renderLatest(release, strings, date) {
  return `<div class="rel-latest">
      <div class="rel-top">
        ${renderBadge(release, true, strings)}
        <h3>${escapeHtml(release.name)}</h3>
        <span class="rel-when">${date.format(new Date(release.publishedAt))}</span>
      </div>
      <div class="rel-body md">
        ${renderSections(release.sections)}
        ${renderAssets(release, 'latest-assets', strings)}
      </div>
    </div>`;
}

function renderOlder(release, strings, date) {
  return `<details class="rel-old">
      <summary>
        <span class="rel-cv">${CARET}</span>${escapeHtml(release.name)}
        ${renderBadge(release, false, strings)}
        <span class="rel-when">${date.format(new Date(release.publishedAt))}</span>
      </summary>
      <div class="rel-body md">
        ${renderSections(release.sections)}
        ${renderAssets(release, null, strings)}
      </div>
    </details>`;
}

export function renderReleaseList(releases, strings, locale) {
  if (!releases.length) return '';
  const date = new Intl.DateTimeFormat(locale, {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul',
  });
  const [latest, ...older] = releases;
  const archive = older.length ? `<details class="archive">
    <summary>${strings['releases.older']}</summary>
    ${older.map(release => renderOlder(release, strings, date)).join('')}
  </details>` : '';
  return renderLatest(latest, strings, date) + archive;
}
