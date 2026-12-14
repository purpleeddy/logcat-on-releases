import { locales, loadStrings, matchLocale, legacyDestination } from './site-locales.js';
import { escapeHtml, humanSize, renderReleaseList } from './release-view.js';

const THEME_KEY = 'logcaton.theme';
const LANGUAGE_KEY = 'logcaton.lang';
// GoatCounter 사이트 코드. 공개 화면에서 방문수를 숨겨도 집계는 계속한다.
const GOATCOUNTER_CODE = 'logcaton';
const THEME_COLOR = { dark: '#07080B', light: '#FFFCF4' };

const locale = matchLocale(document.documentElement.lang) ?? locales[0];
const baked = document.getElementById('page-data');
const pageData = baked ? JSON.parse(baked.textContent) : null;
const strings = pageData?.strings ?? await loadStrings(locale.id);
const state = { os: detectOS(), data: null };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ helpers

const $ = (id) => document.getElementById(id);

function t(key) {
  return strings[key];
}

function detectOS() {
  const p = (navigator.userAgentData?.platform || navigator.platform || '').toLowerCase();
  const ua = navigator.userAgent.toLowerCase();
  if (/android|iphone|ipad|ipod/.test(ua)) return null; // 데스크톱 빌드만 제공
  if (p.includes('mac') || ua.includes('mac')) return 'macos';
  if (p.includes('win') || ua.includes('win')) return 'windows';
  if (p.includes('linux') || ua.includes('x11')) return 'linux';
  return null;
}

// -------------------------------------------------------------------- 테마
// 기본은 다크. <head> 인라인 스크립트가 렌더 전에 이미 확정해 두므로 여기서는
// 토글과 저장만 담당한다.

function setTheme(next, x, y) {
  const root = document.documentElement;
  root.style.setProperty('--wx', x + 'px');
  root.style.setProperty('--wy', y + 'px');
  const apply = () => {
    root.setAttribute('data-theme', next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[next]);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* 프라이빗 모드 */ }
  };
  if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
  else apply();
}

function setupTheme() {
  const btn = $('themeBtn');
  if (!btn) return;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLOR[document.documentElement.getAttribute('data-theme')] ?? THEME_COLOR.dark);
  btn.addEventListener('click', () => {
    const r = btn.getBoundingClientRect();
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(next, r.left + r.width / 2, r.top + r.height / 2);
  });
}

// ----------------------------------------------------------------- i18n 적용

// h1 번역의 <br>로 제목 줄을 나눈다. 줄마다 마스크 리빌을 걸기 위해
// 각 줄을 .ln > span 으로 감싼다 — 사전에는 마크업을 넣지 않는다.
function wrapHeroLines() {
  const h1 = $('heroHeading');
  if (!h1) return;
  const lines = h1.innerHTML.split(/<br\s*\/?>/i);
  h1.innerHTML = lines
    .map((line, i) => `<span class="ln"><span style="animation-delay:${i * 0.09}s">${line.trim()}</span></span>`)
    .join('');
}

// {tag}/{size} 처럼 데이터가 필요한 문자열은 사전 적용 뒤에 따로 채운다.
function applyDynamicText() {
  const latest = state.data?.releases?.[0];
  const badge = $('heroBadge');
  if (badge && latest) badge.textContent = t('hero.badge').replace('{tag}', latest.tag);

  if (latest && $('downloadVersion')) $('downloadVersion').textContent = latest.tag + ' ·';
  const meta = $('primaryDownloadMeta');
  if (meta && latest) {
    const primary = state.os ? latest.primary[state.os] : null;
    meta.innerHTML = t('hero.meta').replace('{size}', primary?.sizeBytes ? humanSize(primary.sizeBytes) : escapeHtml(latest.tag));
  }
}

function render() {
  renderGitHubStars();
  const releases = state.data?.releases ?? [];
  const emptyEl = $('emptyState');
  const listEl = $('releases');
  const downloadEl = $('downloadArea');

  if (!releases.length) {
    emptyEl.classList.remove('hidden');
    listEl.innerHTML = '';
    downloadEl.classList.add('hidden');
    $('statsLine').classList.add('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  const latest = releases[0];
  if (!pageData) listEl.innerHTML = renderReleaseList(releases, strings, locale.tag);

  renderDownloadButton(latest, downloadEl);
  renderOsCards(latest);
  const files = document.querySelector('#latest-assets details');
  if (files) {
    if (location.hash === '#latest-assets') files.open = true;
    for (const link of document.querySelectorAll('a[href="#latest-assets"]')) {
      link.addEventListener('click', () => { files.open = true; });
    }
  }
  applyDynamicText();
}

// OS 자동감지 메인 다운로드 버튼. 감지 실패/해당 OS 자산 없음 → "모든 다운로드 보기".
function renderDownloadButton(latest, downloadEl) {
  const btn = $('primaryDownload');
  const label = $('primaryDownloadLabel');
  const primary = state.os ? latest.primary[state.os] : null;

  if (primary) {
    btn.href = primary.url;
    btn.dataset.downloadOs = state.os;
    btn.setAttribute('download', '');
    label.textContent = t('download.for').replace('{os}', { macos: 'macOS', windows: 'Windows', linux: 'Linux' }[state.os]);
  } else {
    btn.href = '#latest-assets';
    btn.removeAttribute('download');
    label.textContent = t('download.viewAll');
  }
  $('otherPlatforms').textContent = t('download.otherPlatforms');
  $('otherPlatforms').classList.toggle('hidden', !primary);
  downloadEl.classList.remove('hidden');
  downloadEl.classList.add('flex');
  renderStats(latest);
}

// 다운로드 섹션의 OS 카드 3장 — 해당 OS 빌드가 없으면 카드를 숨긴다.
function renderOsCards(latest) {
  for (const os of ['macos', 'windows', 'linux']) {
    const el = $('os' + os[0].toUpperCase() + os.slice(1));
    if (!el) continue;
    const p = latest.primary[os];
    const small = el.querySelector('small');
    if (!p) { el.classList.add('hidden'); continue; }
    el.classList.remove('hidden');
    el.href = p.url;
    el.dataset.downloadOs = os;
    el.classList.toggle('os-current', os === state.os);
    el.setAttribute('download', '');
    const ext = p.name.includes('.') ? '.' + p.name.split('.').pop() : '';
    small.textContent = p.sizeBytes ? `${ext} · ${humanSize(p.sizeBytes)}` : ext;
  }
}

// ------------------------------------------------------- 누적 스탯 (다운로드·방문)

let visitsCache = null; // GoatCounter TOTAL — 세션당 1회만 fetch
let gcInjected = false;

// 방문 카운트 스크립트 주입(멱등) — 집계는 릴리즈 유무와 무관하게 모든 방문에서
// 무조건 1회 실행돼야 한다.
function ensureGoatCounter() {
  if (!GOATCOUNTER_CODE || gcInjected) return;
  gcInjected = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
  document.body.appendChild(s);
}

// 숫자는 곧바로 찍는다. 카운트업 애니메이션을 쓰면 (1) 완성된 값이 보이기까지
// 1.4초가 걸려 "지금 값"이라는 인상이 약해지고, (2) 구운 값으로 굴러가던 루프가
// 나중에 도착한 라이브 방문수를 매 프레임 덮어써 옛 숫자로 끝나는 문제가 있었다.
const fmtNum = (n) => new Intl.NumberFormat(locale.tag).format(n);

// GitHub API 조회는 빌드에서만 한다. 데이터가 없으면 숫자 없이 링크만 남긴다.
function renderGitHubStars() {
  const link = $('githubStars');
  const countEl = $('githubStarCount');
  if (!link || !countEl) return;
  const count = state.data ? state.data.stats?.githubStars : Number(countEl.dataset.count);
  const hasCount = Number.isSafeInteger(count) && count >= 0;
  countEl.textContent = hasCount ? fmtNum(count) : '';
  countEl.classList.toggle('hidden', !hasCount);
  const label = hasCount ? t('nav.starsCount').replace('{count}', fmtNum(count)) : t('nav.stars');
  link.title = label;
  link.setAttribute('aria-label', label);
}

// count 가 숫자로 확정되기 전에는 숨김 — 그 외에는 0 이라도 항상 표시한다.
function showStat(id, count) {
  const el = $(id);
  if (!el) return;
  if (typeof count !== 'number' || Number.isNaN(count)) { el.classList.add('hidden'); return; }
  el.querySelector('b').textContent = fmtNum(count);
  el.classList.remove('hidden');
  $('statsLine').classList.remove('hidden');
  $('statsLine').classList.add('flex');
}

function renderStats(latest) {
  const ver = $('statVersion');
  if (ver && latest) {
    ver.querySelector('b').textContent = latest.tag.replace(/^v/, '');
    ver.classList.remove('hidden');
    $('statsLine').classList.remove('hidden');
    $('statsLine').classList.add('flex');
  }

  showStat('statDownloads', state.data?.stats?.totalDownloads);

  // 집계·조회는 유지한다. 공개 방문수 요소가 없어 showStat 은 표시를 건너뛴다.
  const baked = state.data?.stats?.visits;
  showStat('statVisits', visitsCache ?? baked);

  if (!GOATCOUNTER_CODE) return;
  ensureGoatCounter();
  if (visitsCache !== null) return;
  // 기존 방문수 조회는 유지하되 공개 화면에는 표시하지 않는다.
  fetch(`https://${GOATCOUNTER_CODE}.goatcounter.com/counter/TOTAL.json`)
    .then((res) => (res.ok ? res.json() : null))
    .then((json) => {
      if (!json) return;
      const n = parseInt(String(json.count).replace(/\D/g, ''), 10);
      if (Number.isNaN(n)) return;
      visitsCache = n;
      showStat('statVisits', n);
    })
    .catch(() => { /* 차단·네트워크 실패 — 구운 값 유지 */ });
}

// ------------------------------------------------------ 히어로 라이브 로그 데모
// 실제 앱 UI 를 저해상도로 재현한다. 여기 문자열은 제품 UI 라 번역하지 않는다.

function setupHeroDemo() {
  const stream = $('stream'), inner = $('streamInner');
  if (!stream || !inner) return;
  const mm = $('mm'), mmView = $('mmView'), sThumb = $('sThumb');
  const bell = $('bell'), bellCnt = $('bellCnt');
  const sigPanel = $('sigPanel'), spCnt = $('spCnt'), spFatal = $('spFatal');
  const cnt = $('cnt'), cnt2 = $('cnt2'), statText = $('statText');

  const NORMAL = [
    ['D', 'SatelliteControll', 'getConfigParser: domain=satellite', 1083, 1220],
    ['V', 'TelephonyConfigUp', 'satelliteConfigParser is not ready', 1083, 1220],
    ['D', 'SatelliteControll', 'isSatelliteAttachSupportedViaConfigupdater: return null', 1083, 1220],
    ['I', 'adbd', "service requested 'shell,v2,raw:cat /proc/stat'", 495, 495],
    ['D', 'IpClient/wlan0', 'interfaceLinkStateChanged: ifindex 16 up', 1058, 1188],
    ['V', 'SatelliteControll', 'getCarrierRoamingNtnConnectType: config: null', 1083, 1220],
    ['I', 'Ads', 'SDK version: afma-sdk-a-v260480999.254715000.1', 8244, 8713],
    ['W', 'skia', 'AGTM parsing failed flags.readFromStream() at 159', 492, 574],
    ['D', 'BrewCheckout', 'MainActivity onResume()', 3594, 3594],
    ['I', 'HalDevMgr', 'bestIfaceCreationProposal is null', 651, 833],
    ['V', 'Choreographer', 'doFrame 16.6ms', 3594, 3594],
    ['D', 'OkHttp', '--> GET /v1/session (0-byte body)', 3594, 3612],
    ['I', 'BrewCheckout', 'button clicked — dispatching', 3594, 3594],
    ['W', 'ActivityThread', 'Skipped 34 frames! main thread busy', 3594, 3594],
  ];
  const CRASH = [
    ['D', 'AndroidRuntime', 'Shutting down VM', 3594, 3594],
    ['E', 'AndroidRuntime', 'FATAL EXCEPTION: main', 3594, 3594, true],
    ['E', 'AndroidRuntime', 'Process: com.example.brew, PID: 3594', 3594, 3594],
    ['E', 'AndroidRuntime', 'java.lang.IllegalArgumentException: Coupon code is blank', 3594, 3594],
    ['E', 'AndroidRuntime', '  at com.example.brew.CouponValidator.check(CouponValidator.kt:27)', 3594, 3594],
    ['E', 'AndroidRuntime', '  at android.view.View.performClick(View.java:8241)', 3594, 3594],
  ];
  const LV = { V: 'v', D: 'd', I: 'i', W: 'w', E: 'e' };
  // 태그별 고정 색 — 앱의 "태그 색상" 기능처럼 태그마다 다른 색이 붙는다
  const TAGC = {
    SatelliteControll: '--tg-6', TelephonyConfigUp: '--tg-4', adbd: '--tg-2',
    'IpClient/wlan0': '--tg-2', Ads: '--tg-1', skia: '--tg-3', BrewCheckout: '--tg-1',
    HalDevMgr: '--tg-2', Choreographer: '--tg-4', OkHttp: '--tg-5',
    ActivityThread: '--tg-3', AndroidRuntime: '--tg-5',
  };

  let signals = 3, fatals = 1, sigTimers = [], paused = false;
  let n = 1470, total = 0, tick = 0, inCrash = -1;
  let pendingFatal = null, pendingTick = null, sigDelay = 0;
  let scrollPos = 0, jumpIdx = 0, cycleMode = 0;   // 0 = 트레이 사이클, 1 = 미니맵 사이클
  // 크래시 주기(30행 + 블록 6행 = 36행)의 2.5배. 발생 지점이 항상 2건 남아 있어야
  // "이전 발생 지점으로 순차 이동"이 매 사이클 성립한다.
  const BUFFER_ROWS = 90;
  const viewH = () => stream.clientHeight;
  const maxScroll = () => Math.max(0, inner.offsetHeight - viewH());

  function setScroll(y, dur) {
    scrollPos = Math.max(0, Math.min(y, maxScroll()));
    inner.style.transition = `transform ${dur}ms cubic-bezier(.16,1,.3,1)`;
    inner.style.transform = `translateY(${-scrollPos}px)`;
    syncIndicators();
  }
  const tail = (dur = 140) => setScroll(maxScroll(), dur);

  // 미니맵 뷰포트 박스와 오른쪽 스크롤바 썸을 현재 위치에 맞춘다
  function syncIndicators() {
    const ih = inner.offsetHeight || 1, vh = viewH();
    const pct = Math.min(1, vh / ih), top = (scrollPos / ih) * 100;
    for (const el of [mmView, sThumb]) {
      el.style.height = Math.max(8, pct * 100) + '%';
      el.style.top = top + '%';
    }
  }

  // 미니맵 마커 — 버퍼 전체에서 그 시그널이 어디쯤인지 점으로 표시. 위치는 행을 따라간다.
  function syncTicks() {
    const ih = inner.offsetHeight || 1;
    for (const el of mm.querySelectorAll('.tick')) {
      const row = el._row;
      if (!row || !row.isConnected) { el.remove(); continue; }
      el.style.top = ((row.offsetTop + row.offsetHeight / 2) / ih * 100) + '%';
    }
  }
  function addTick(row, varName) {
    const el = document.createElement('div');
    el.className = 'tick';
    el.style.background = `var(${varName})`;
    el._row = row;
    mm.appendChild(el);
    return el;
  }

  function addRow(lv, tag, msg, pid, tid, fatal) {
    const d = document.createElement('div');
    // .fatal 은 크래시 블록의 모든 E 행에 붙지만 .sig 는 시그널 앵커 행 하나뿐이다.
    // 점프 대상은 .sig — 아니면 같은 크래시의 옆줄로 이동해 움직임이 안 보인다.
    d.className = 'row ' + LV[lv] + (fatal ? ' fatal sig flash' : (lv === 'E' && inCrash >= 0 ? ' fatal' : ''));
    d.style.setProperty('--tgc', 'var(' + (TAGC[tag] || '--tg-6') + ')');
    d.innerHTML =
      `<span class="n">${n++}</span><span class="lv">${lv}</span>` +
      `<span class="pid">${pid}</span><span class="tid">${tid}</span>` +
      `<span class="tg">${escapeHtml(tag)}</span><span class="ms">${escapeHtml(msg)}</span>` +
      (fatal ? '<span class="badge">FATAL EXCEPTION</span>' : '');
    inner.appendChild(d);
    while (inner.children.length > BUFFER_ROWS) inner.removeChild(inner.firstChild);
    const shown = (++total + 1470).toLocaleString();
    cnt.textContent = shown;
    cnt2.textContent = shown;
    syncTicks();
    if (!paused) tail();
    return d;
  }

  // 목록이 실제로 그 행까지 스크롤되고 도착한 행이 잠깐 밝아진다 —
  // "이동했다"는 느낌은 이 두 가지로만 만들어진다.
  function jumpTo(row) {
    if (!row || !row.isConnected) return;
    setScroll(row.offsetTop + row.offsetHeight / 2 - viewH() / 2, 620);
    row.classList.remove('landed'); void row.offsetWidth; row.classList.add('landed');
  }

  // 크래시가 뜨는 순간: 미니맵에 마커가 찍히고 벨이 울린다. 로그는 계속 흐른다.
  function markSignal(fatalRow) {
    const el = addTick(fatalRow, '--app-crash');
    syncTicks();
    signals++; fatals++;
    bellCnt.textContent = signals;
    spCnt.textContent = fatals;
    bell.classList.remove('ring'); bellCnt.classList.remove('pop');
    void bell.offsetWidth;
    bell.classList.add('ring'); bellCnt.classList.add('pop');
    return el;
  }

  // 시그널로 가는 길은 두 개다. 한 사이클에 몰아넣으면 트레이가 열린 채로 미니맵을
  // 누르게 되어 "미니맵 점만으로도 이동된다"가 드러나지 않는다 — 사이클마다 교대.
  function raiseSignal(fatalRow, tickEl) {
    sigTimers.forEach(clearTimeout); sigTimers = [];
    paused = true;                       // 앱에서도 Pause 를 눌러 크래시를 보는 흐름
    statText.textContent = 'paused';

    const useTray = cycleMode === 0;
    cycleMode ^= 1;
    const done = (ms) => sigTimers.push(setTimeout(() => {
      sigPanel.classList.remove('on');
      tickEl.classList.remove('hot', 'press');
      paused = false;
      statText.textContent = 'ready';
      tail(600);                         // 다시 최신 로그로 복귀
    }, ms));

    if (useTray) {
      // 사이클 A — 트레이를 펼쳐 시그널 이름을 누른다 → 이전 발생 지점으로 순차 이동
      const targets = [...inner.querySelectorAll('.row.sig')];
      jumpIdx = targets.indexOf(fatalRow);
      sigTimers.push(setTimeout(() => sigPanel.classList.add('on'), 420));
      sigTimers.push(setTimeout(() => {
        spFatal.classList.remove('tap'); void spFatal.offsetWidth; spFatal.classList.add('tap');
        jumpIdx = targets.length > 1 ? (jumpIdx - 1 + targets.length) % targets.length : jumpIdx;
        jumpTo(targets[jumpIdx] || fatalRow);
      }, 1200));
      done(3400);
    } else {
      // 사이클 B — 트레이는 접힌 채, 왼쪽 미니맵 점만 눌러 바로 이동
      sigTimers.push(setTimeout(() => tickEl.classList.add('hot'), 500));
      sigTimers.push(setTimeout(() => tickEl.classList.add('press'), 1100));
      sigTimers.push(setTimeout(() => { tickEl.classList.remove('press'); jumpTo(fatalRow); }, 1250));
      sigTimers.push(setTimeout(() => tickEl.classList.remove('hot'), 2400));
      done(3100);
    }
  }

  function step() {
    // 탭이 가려져 있으면 굴리지 않는다 — 백그라운드 CPU 낭비 방지
    if (paused || document.hidden) { setTimeout(step, 250); return; }
    tick++;
    if (inCrash >= 0) {
      const [lv, tag, msg, pid, tid, f] = CRASH[inCrash];
      const el = addRow(lv, tag, msg, pid, tid, f);
      // 블록의 첫/마지막 행에 가로선을 붙여 크래시 구간을 감싼다
      if (inCrash === 0) el.classList.add('rail', 'blk-top');
      if (inCrash === CRASH.length - 1) el.classList.add('blk-bot');
      if (f) { pendingFatal = el; pendingTick = markSignal(el); }
      if (++inCrash >= CRASH.length) { inCrash = -1; sigDelay = 18; }
      setTimeout(step, 130);
      return;
    }
    const r = NORMAL[Math.floor(Math.random() * NORMAL.length)];
    const el = addRow(r[0], r[1], r[2], r[3], r[4]);
    if (r[0] === 'W') addTick(el, '--app-warn');
    // 크래시가 로그에 밀려 화면 밖으로 올라간 뒤에 "되돌아가기"를 보여준다.
    // 방금 생긴 행으로 점프하면 이미 눈앞에 있어 움직임이 보이지 않는다.
    if (sigDelay > 0 && --sigDelay === 0 && pendingFatal) {
      raiseSignal(pendingFatal, pendingTick);
      pendingFatal = null; pendingTick = null;
    }
    if (tick % 30 === 0) inCrash = 0;   // 주기적으로 크래시 재현
    setTimeout(step, 95 + Math.random() * 90);
  }

  // 버퍼를 미리 채운다. 지나간 크래시 한 건을 심어 둬야 첫 사이클부터
  // "이전 발생 지점으로 되돌아가기"가 성립한다.
  const push = (r) => {
    const el = addRow(r[0], r[1], r[2], r[3], r[4], r[5]);
    if (r[0] === 'W') addTick(el, '--app-warn');
    return el;
  };
  for (let i = 0; i < 20; i++) push(NORMAL[i % NORMAL.length]);
  inCrash = 0;                          // addRow 가 E 행을 크래시로 인식하도록
  let prev = null;
  for (const c of CRASH) { const el = push(c); if (c[5]) prev = el; inCrash++; }
  inCrash = -1;
  if (prev) addTick(prev, '--app-crash');
  for (let i = 0; i < 18; i++) push(NORMAL[i % NORMAL.length]);

  requestAnimationFrame(() => { syncTicks(); tail(0); });
  if (!reduceMotion) setTimeout(step, 700);
}

// ------------------------------------------------------------ 데모 밴드 영상
function setupBandVideo() {
  const v = $('bandVideo'), media = $('bandMedia');
  if (!v || !media) return;
  const chapters = document.querySelector('.chapters');
  if (chapters) {
    const buttons = [...chapters.querySelectorAll('[data-time]')];
    let current;
    const markChapter = () => {
      const active = buttons.findLast(button => Number(button.dataset.time) <= v.currentTime);
      if (active === current) return;
      current?.removeAttribute('aria-current');
      active?.setAttribute('aria-current', 'time');
      current = active;
    };
    for (const button of buttons) {
      button.addEventListener('click', () => {
        v.currentTime = Number(button.dataset.time);
        v.play().catch(() => {});
      });
    }
    v.addEventListener('timeupdate', markChapter);
    v.addEventListener('seeked', markChapter);
    markChapter();
    chapters.hidden = false;
  }
  const start = media.querySelector('.start-film');
  if (start) {
    start.hidden = false;
    start.addEventListener('click', () => v.play().catch(() => { start.hidden = true; }));
  }
  v.addEventListener('playing', () => {
    media.classList.add('playing');
    if (start) start.hidden = true;
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) v.pause();
    else if (!reduceMotion) v.play().catch(() => {});
  }, { threshold: 0.25 }).observe(media);
}

// Feature videos remain ordinary links without JavaScript.
function setupShowcase() {
  const dialog = $('demoDialog');
  const player = dialog.querySelector('video');
  for (const clip of document.querySelectorAll('.clips .clip')) {
    clip.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      $('bandVideo').pause();
      $('demoName').textContent = clip.querySelector('strong').textContent;
      player.src = clip.href;
      dialog.showModal();
      player.play().catch(() => {});
    });
  }
  dialog.setAttribute('aria-labelledby', 'demoName');
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
  });
}

// ---------------------------------------------------------------- 잔여 UI 장치

function setupChrome() {
  // 커서를 따라다니는 스포트라이트
  const spot = $('spot');
  if (spot) addEventListener('pointermove', (e) => {
    spot.style.setProperty('--mx', e.clientX + 'px');
    spot.style.setProperty('--my', e.clientY + 'px');
  });

  const nav = $('nav');
  if (nav) addEventListener('scroll', () => nav.classList.toggle('stuck', scrollY > 20));

  // 마그네틱 CTA
  const mag = $('primaryDownload');
  if (mag) {
    mag.addEventListener('pointermove', (e) => {
      const r = mag.getBoundingClientRect();
      mag.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * 0.16) + 'px');
      mag.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * 0.26) + 'px');
    });
    mag.addEventListener('pointerleave', () => {
      mag.style.setProperty('--tx', '0px'); mag.style.setProperty('--ty', '0px');
    });
  }

  // 마퀴 — 앱이 잡아내는 시그널 이름들(제품 UI 라 번역하지 않는다)
  const track = $('track');
  if (track) {
    const T = ['FATAL EXCEPTION', 'ANR in {package}', 'SIGSEGV', 'OutOfMemoryError',
      'Skipped 120 frames', 'StrictMode violation', 'SIGABRT', 'ActivityManager: Force stopping',
      'NetworkOnMainThread', 'SQLiteException', 'SSLHandshakeException', 'Input dispatching timed out'];
    track.innerHTML = [...T, ...T].map((x) => `<span><u>›</u> ${x}</span>`).join('');
  }

  // 스크롤 진입 리빌
  if (reduceMotion) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.14 });
  document.documentElement.classList.add('reveal');
  document.querySelectorAll('.rv').forEach((el, i) => {
    el.style.transitionDelay = (i % 3 * 70) + 'ms';
    io.observe(el);
  });
}

// 스크린샷 라이트박스 — 릴리즈 노트 이미지는 비동기로 추가되므로 위임 클릭으로 처리.
function setupLightbox() {
  for (const trigger of document.querySelectorAll('.tool-choice')) {
    const dialog = $(trigger.getAttribute('aria-controls'));
    trigger.addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('button, .tool-example')) dialog.close();
    });
  }

  const overlay = document.createElement('div');
  overlay.className = 'lightbox hidden';
  overlay.innerHTML = '<img alt="">';
  document.body.appendChild(overlay);
  const big = overlay.querySelector('img');
  const close = () => {
    overlay.classList.add('hidden');
    overlay.classList.remove('flex');
    document.body.style.overflow = '';
    big.removeAttribute('src');
  };
  document.addEventListener('click', (e) => {
    const img = e.target.closest('img[data-zoom]');
    if (!img) return;
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
    document.body.style.overflow = 'hidden'; // 확대 중 배경 스크롤 잠금
  });
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

// Native links work without script. Carry attribution and the current section across languages.
function setupLangMenu() {
  const picker = $('languagePicker');
  if (!picker) {
    // A pre-migration HTML document can load the new script from the Pages CDN.
    const destination = legacyDestination(location.href);
    if (destination) location.replace(destination.href);
    const oldMenu = $('langMenu');
    $('langToggle').addEventListener('click', () => oldMenu.classList.toggle('on'));
    for (const button of oldMenu.querySelectorAll('[data-lang]')) {
      button.addEventListener('click', () => {
        const target = new URL(location.href);
        target.pathname = matchLocale(button.dataset.lang).path;
        target.searchParams.delete('lang');
        location.assign(target.href);
      });
    }
    return;
  }
  const links = [...picker.querySelectorAll('[data-lang]')];
  const choice = $('languageSuggestion');
  let saved;
  try { saved = localStorage.getItem(LANGUAGE_KEY); } catch { /* storage optional */ }
  const preferred = [saved, ...navigator.languages].map(matchLocale).find(Boolean);
  if (locale.id === 'en' && preferred?.suggestion && choice) {
    choice.href = preferred.path;
    choice.lang = preferred.tag;
    choice.hreflang = preferred.tag;
    choice.dataset.lang = preferred.id;
    choice.textContent = preferred.suggestion;
    choice.hidden = false;
    links.push(choice);
  }
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  for (const link of links) {
    const target = new URL(link.href);
    target.search = url.search;
    target.hash = url.hash;
    link.href = target.href;
    link.addEventListener('click', () => {
      link.hash = location.hash;
      try { localStorage.setItem(LANGUAGE_KEY, link.dataset.lang); } catch { /* storage optional */ }
    });
  }
  // The hash can change after the menu was first built.
  picker.addEventListener('toggle', () => {
    if (picker.open) for (const link of links) link.hash = location.hash;
  });
  document.addEventListener('click', event => {
    if (!picker.contains(event.target)) picker.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && picker.open) {
      picker.open = false;
      $('langToggle').focus();
    }
  });
}

function trackDownloads() {
  document.addEventListener('click', event => {
    const link = event.target.closest('a[download][data-download-os]');
    if (link) window.goatcounter?.count?.({
      path: 'download/' + locale.tag + '/' + link.dataset.downloadOs,
      title: 'Download click', event: true,
    });
  });
}

// ------------------------------------------------------------------- 부트랩

async function loadData() {
  // 프로덕션: 워크플로가 dist/releases.json 생성. 로컬(레포 루트 서빙): 샘플 픽스처 폴백.
  for (const url of ['/releases.json', '/data/releases.sample.json']) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        if (url !== '/releases.json') console.info('[logcaton] using local sample fixture:', url);
        return await res.json();
      }
    } catch { /* 다음 후보 시도 */ }
  }
  return { releases: [] }; // 데이터 없음 → empty state
}

setupTheme();
setupLangMenu();
setupLightbox();
setupChrome();
setupHeroDemo();
setupBandVideo();
setupShowcase();
ensureGoatCounter();   // 방문 집계 — 릴리즈 유무와 무관하게 모든 방문에서
trackDownloads();
wrapHeroLines();
state.data = pageData ?? await loadData();
render();
