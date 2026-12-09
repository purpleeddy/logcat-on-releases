import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const site = 'https://logcaton.com';
const languages = ['en', 'ko'];
const sample = '/assets/guides/checkout-crash.txt';

const labels = {
  en: {
    home: '/', name: 'English', locale: 'en_US', skip: 'Skip to guide',
    menu: 'Site navigation', download: 'Download', downloadApp: 'Download LogcatOn',
    guides: 'Android logcat guides', contents: 'On this page', related: 'Related guide',
    fullImage: 'View full-size image',
  },
  ko: {
    home: '/ko/', name: '한국어', locale: 'ko_KR', skip: '본문으로 바로가기',
    menu: '사이트 탐색', download: '다운로드', downloadApp: 'LogcatOn 다운로드',
    guides: '안드로이드 로그캣 가이드', contents: '이 글의 목차', related: '함께 읽을 가이드',
    fullImage: '이미지 크게 보기',
  },
};

const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function codeBlock(text) {
  return `<pre tabindex="0"><code>${escapeHtml(text)}</code></pre>`;
}

function screenshot(image, caption, lang) {
  return `<figure><img src="${image.path}" width="${image.width}" height="${image.height}" alt="${escapeHtml(image.alt[lang])}" loading="lazy" decoding="async">
    <figcaption>${caption} <a href="${image.path}">${labels[lang].fullImage}</a></figcaption></figure>`;
}

const pickerImage = {
  path: '/assets/features/app-picker.webp', width: 1600, height: 1005,
  alt: {
    en: 'The Devices panel with the emulator and com.example.brew selected beside the filtered log.',
    ko: 'Devices 패널에서 에뮬레이터와 com.example.brew를 선택하자 오른쪽에 해당 앱의 로그가 표시된 화면.',
  },
};
const reportImage = {
  path: '/assets/1.2.0/feature_copy_crash_report.png', width: 1732, height: 768,
  alt: {
    en: 'LogcatOn crash row context menu and the pasted report with the device, Android version and stack trace.',
    ko: 'LogcatOn 크래시 줄의 메뉴와 기기 정보, 안드로이드 버전, 스택 트레이스가 담긴 보고서를 붙여 넣은 예시.',
  },
};

const restartLog = `12-01 14:21:09.120  5821  5821 I BrewStart: menu ready
12-01 14:22:04.013  7146  7146 I BrewStart: menu ready`;
const findUid = 'adb shell pm list packages -U --user current com.example.brew';
const followUid = 'adb logcat --uid=10234 -v threadtime';
const crashBuffer = 'adb logcat -b crash -v threadtime -d > crash.txt';
const cause = `Caused by: java.lang.IllegalArgumentException: Coupon code is blank
    at com.example.brew.CouponValidator.check(CouponValidator.kt:27)`;

const topics = [
  {
    slug: 'filter-logcat-by-package', image: pickerImage,
    en: {
      title: 'Filter Android logcat by package across app restarts',
      description: 'Follow one Android app in logcat even when its PID changes. Filter by package in LogcatOn or use the app’s UID with adb logcat.',
      intro: 'Android can give your app a new process ID (PID) each time it starts. To keep its logs in view, select its package in LogcatOn or follow its user ID (UID) with adb logcat.',
      sections: [
        { id: 'select-package', heading: 'Select the app in LogcatOn', body: `
          <ol>
            <li>Connect a phone with USB debugging enabled and accept the debugging prompt, or start an Android emulator. The LogcatOn desktop app for macOS, Windows and Linux includes adb.</li>
            <li>Open <strong>Devices</strong> in LogcatOn and select the device. Under <strong>App Package</strong>, search for your installed application ID, such as <code>com.example.brew</code>, and select that entry.</li>
            <li>Launch the app and perform an action that writes a log. Note the tag and PID on that line.</li>
          </ol>
          ${screenshot(pickerImage, 'The selected package appears beside the device in the top bar.', 'en')}` },
        { id: 'verify-restart', heading: 'Check that logs resume after a restart', body: `
          <p>Leave the package selected. On the device, force-stop your test app from its <strong>App info</strong> screen, then launch it again and repeat the action. A test app that logs <code>menu ready</code> on launch might produce these two lines.</p>
          ${codeBlock(restartLog)}
          <p>The first number after the time is the PID. Here it changes from <strong>5821</strong> to <strong>7146</strong>. Seeing the second <code>BrewStart</code> line under the same package selection confirms the filter followed the new process. If it stays quiet, clear any manual PID, tag or level filters and repeat the action.</p>` },
        { id: 'adb', heading: 'Follow the same app with adb logcat', body: `
          <p>With Android SDK Platform-Tools on your command line and one device connected, look up the package’s UID for the current Android user. Substitute your own application ID.</p>
          ${codeBlock(findUid)}
          <p>Find the exact package in the output. If it reads <code>package:com.example.brew uid:10234</code>, use that number in the next command.</p>
          ${codeBlock(followUid)}
          <p>Leave this running while you restart the app. Its UID stays the same for this installation and user, so the new process’s lines continue to appear. A UID filter includes all processes using that UID, including another package if the two share one. Press <kbd>Ctrl+C</kbd> when finished.</p>
          <p>If your device’s <code>adb logcat --help</code> has no <code>--uid</code> option, launch the app and run <code>adb shell pidof com.example.brew</code>. Use the returned PID in <code>adb logcat --pid=5821 -v threadtime</code> and repeat the lookup after each restart. <a href="https://developer.android.com/tools/logcat">Android logcat command reference</a></p>` },
      ],
    },
    ko: {
      title: '앱을 재시작해도 패키지별로 안드로이드 로그캣 보기',
      description: '앱을 다시 실행해 PID가 바뀌어도 같은 패키지의 로그를 보는 방법입니다. LogcatOn에서 앱을 선택하거나 adb logcat에서 UID로 필터링할 수 있습니다.',
      intro: '안드로이드는 앱을 다시 실행할 때 새 프로세스 ID(PID)를 부여할 수 있습니다. LogcatOn에서 패키지를 선택하거나 adb logcat에서 앱의 사용자 ID(UID)를 지정하면 재시작한 뒤에도 로그를 이어서 볼 수 있습니다.',
      sections: [
        { id: 'select-package', heading: 'LogcatOn에서 앱 선택하기', body: `
          <ol>
            <li>휴대전화에서 USB 디버깅을 켜고 컴퓨터에 연결한 뒤 디버깅을 허용합니다. 안드로이드 에뮬레이터로도 진행할 수 있습니다. macOS, Windows, Linux용 데스크톱 앱 LogcatOn에는 adb가 포함되어 있습니다.</li>
            <li>LogcatOn의 <strong>Devices</strong> 패널에서 기기를 선택합니다. <strong>App Package</strong>에서 <code>com.example.brew</code>처럼 기기에 설치된 앱의 패키지 이름을 검색해 선택합니다.</li>
            <li>앱을 실행하고 로그가 남는 동작을 해 봅니다. 해당 줄의 태그와 PID를 확인합니다.</li>
          </ol>
          ${screenshot(pickerImage, '상단 표시줄에서 기기 이름 옆에 선택한 패키지가 표시됩니다.', 'ko')}` },
        { id: 'verify-restart', heading: '재시작 후에도 로그가 들어오는지 확인하기', body: `
          <p>패키지를 선택한 상태에서 기기의 <strong>앱 정보</strong> 화면으로 이동해 테스트 앱을 강제 종료합니다. 앱을 다시 열고 같은 동작을 해 봅니다. 실행할 때마다 <code>menu ready</code>를 남기는 앱이라면 다음과 같은 두 줄을 볼 수 있습니다.</p>
          ${codeBlock(restartLog)}
          <p>시각 뒤의 첫 번째 숫자가 PID입니다. 여기서는 <strong>5821</strong>에서 <strong>7146</strong>으로 바뀌었습니다. 패키지를 다시 선택하지 않아도 두 번째 <code>BrewStart</code> 줄이 나타나면 새 프로세스의 로그가 정상적으로 들어오는 것입니다. 새 줄이 보이지 않으면 수동으로 설정한 PID, 태그, 로그 레벨 필터를 해제하고 같은 동작을 반복합니다.</p>` },
        { id: 'adb', heading: 'adb logcat에서 UID로 필터링하기', body: `
          <p>터미널에서 Android SDK Platform-Tools의 adb를 사용할 수 있고 기기 한 대가 연결된 상태에서 다음 명령을 실행합니다. 패키지 이름을 자신의 앱에 맞게 바꾸면 현재 안드로이드 사용자의 앱 UID를 확인할 수 있습니다.</p>
          ${codeBlock(findUid)}
          <p>출력에서 패키지 이름이 정확히 일치하는 줄을 찾습니다. 예를 들어 <code>package:com.example.brew uid:10234</code>가 나오면 다음 명령에 <code>10234</code>를 넣습니다.</p>
          ${codeBlock(followUid)}
          <p>명령을 실행한 채로 앱을 다시 엽니다. 같은 사용자에게 설치된 앱은 프로세스가 재시작돼도 UID가 유지됩니다. 같은 UID로 실행되는 프로세스는 모두 표시되므로 UID를 공유하는 다른 패키지의 로그도 포함될 수 있습니다. 기록을 마치려면 <kbd>Ctrl+C</kbd>를 누릅니다.</p>
          <p>기기에서 실행한 <code>adb logcat --help</code>에 <code>--uid</code>가 없다면 앱을 열고 <code>adb shell pidof com.example.brew</code>로 PID를 확인합니다. <code>adb logcat --pid=5821 -v threadtime</code>에 확인한 값을 넣고, 앱을 재시작할 때마다 새 PID로 다시 실행합니다. <a href="https://developer.android.com/tools/logcat?hl=ko">안드로이드 로그캣 명령어 문서</a></p>` },
      ],
    },
  },
  {
    slug: 'android-crash-logcat', image: reportImage,
    en: {
      title: 'Find and report a FATAL EXCEPTION in Android logcat',
      description: 'Use a sample Android crash log to find the exception, identify the first app stack frame and copy a crash report a developer can reproduce.',
      intro: 'When an uncaught Java or Kotlin exception closes an Android app, look for FATAL EXCEPTION in logcat. The lines underneath tell you which process crashed and where to start reading the code.',
      sections: [
        { id: 'open-log', heading: 'Open a crash log', body: `
          <p>In this fictional example, the Brew app closes when someone taps <strong>Apply</strong> with an empty coupon field. <a href="${sample}" download>Download the sample Android crash log (.txt)</a> and open it from <strong>Files</strong> in the LogcatOn desktop app. You can work through it on macOS, Windows or Linux without a device.</p>
          <p>For your own crash, connect a device with USB debugging enabled, accept the debugging prompt and select the device in LogcatOn. Note the device time and the last action you took before the app closed.</p>` },
        { id: 'read-stack', heading: 'Find the exception and the first app frame', body: `
          <ol>
            <li>Click the <strong>FATAL EXCEPTION</strong> entry in <strong>Signal issues</strong> to jump to the crash, or search for <code>FATAL EXCEPTION</code>. The sample starts with <code>FATAL EXCEPTION: main</code> at <code>14:22:10.342</code>. Here, <code>main</code> names the thread.</li>
            <li>Check the next <code>Process:</code> line. In the sample it names <code>com.example.brew</code> and PID <code>7146</code>. This keeps a different app’s crash out of your report.</li>
            <li>Read down the exception chain. Under the last <code>Caused by</code>, look for the first frame in your app’s package. For this sample, these are the two lines to give the developer.</li>
          </ol>
          ${codeBlock(cause)}
          <p>The exception says a blank coupon reached the validator. <code>CouponValidator.kt:27</code> gives the developer a file and line to inspect. Keep the surrounding stack so they can also see which checkout action called it.</p>` },
        { id: 'share-report', heading: 'Copy the crash report for a developer', body: `
          <p>Right-click the crash line and choose <strong>Copy crash report</strong>. Paste the result into your issue tracker. Add the app version or build number, Android version and device model if they are missing, especially when working from a saved text file.</p>
          ${screenshot(reportImage, 'A report copied from a connected device includes device details and the stack trace.', 'en')}
          <p>Give the developer a short reproduction alongside the trace. For the sample, you could write <q>Open Checkout, leave Coupon empty and tap Apply. I expected a validation message. The app closed at 14:22:10.</q> Remove any personal data or credentials from real logs before sharing.</p>` },
        { id: 'adb', heading: 'Save the crash buffer with adb', body: `
          <p>If you have Android SDK Platform-Tools, connect the device, reproduce the crash and run this command in a terminal on your computer.</p>
          ${codeBlock(crashBuffer)}
          <p><code>-b crash</code> selects the device’s crash buffer. <code>-d</code> writes the retained entries and exits. Open <code>crash.txt</code>, match the process and time, and copy the entire exception block. If the entry has already rolled out of the buffer, start <code>adb logcat -b crash -v threadtime</code> before reproducing it again. <a href="https://developer.android.com/topic/performance/issues/crash#reading-stack-traces">Android’s guide to reading a stack trace</a></p>` },
      ],
    },
    ko: {
      title: '안드로이드 로그캣에서 FATAL EXCEPTION 찾기',
      description: '예제 로그에서 FATAL EXCEPTION과 예외가 발생한 코드 줄을 찾고, 재현 단계와 스택 트레이스를 개발자에게 전달하는 방법을 알아봅니다.',
      intro: '자바나 코틀린 앱이 처리되지 않은 예외로 종료됐다면 로그캣에서 FATAL EXCEPTION을 찾습니다. 이어지는 줄에서 프로세스와 예외가 발생한 코드를 확인하고, 스택 트레이스와 재현 단계를 개발자에게 전달합니다.',
      sections: [
        { id: 'open-log', heading: '예제 파일이나 기기의 크래시 로그 열기', body: `
          <p>예제 속 가상 앱 Brew는 쿠폰 입력란이 빈 상태에서 <strong>Apply</strong>를 누르면 종료됩니다. <a href="${sample}" download>안드로이드 크래시 예제 로그(.txt)를 다운로드</a>한 뒤 데스크톱 앱 LogcatOn의 <strong>Files</strong>에서 엽니다. 기기가 없어도 macOS, Windows, Linux에서 따라 할 수 있습니다.</p>
          <p>실제 앱에서 크래시를 재현하려면 USB 디버깅을 켠 기기를 연결하고 디버깅을 허용한 뒤 LogcatOn에서 기기를 선택합니다. 앱이 종료된 기기 시각과 직전에 했던 동작을 기록합니다.</p>` },
        { id: 'read-stack', heading: '예외와 앱 코드의 첫 번째 스택 프레임 찾기', body: `
          <ol>
            <li><strong>Signal issues</strong>에서 <strong>FATAL EXCEPTION</strong> 항목을 클릭하거나 <code>FATAL EXCEPTION</code>을 검색해 크래시가 발생한 줄로 이동합니다. 예제에서는 <code>14:22:10.342</code>에 <code>FATAL EXCEPTION: main</code>이 기록됐습니다. <code>main</code>은 예외가 발생한 스레드 이름입니다.</li>
            <li>다음 <code>Process:</code> 줄에서 패키지와 PID를 확인합니다. 예제에서는 <code>com.example.brew</code>와 PID <code>7146</code>이므로 다른 앱의 크래시와 구분할 수 있습니다.</li>
            <li>예외가 이어진 순서를 따라 마지막 <code>Caused by</code>까지 읽습니다. 그 아래에서 앱 패키지에 속한 첫 번째 프레임을 찾습니다. 예제에서는 다음 두 줄이 단서입니다.</li>
          </ol>
          ${codeBlock(cause)}
          <p>예외 메시지를 보면 쿠폰 검증 함수에 빈 값이 전달됐음을 알 수 있습니다. <code>CouponValidator.kt:27</code>은 개발자가 확인할 파일과 줄 번호입니다. 어떤 결제 화면 동작이 이 함수를 호출했는지도 알 수 있도록 스택 전체를 보관합니다.</p>` },
        { id: 'share-report', heading: '개발자에게 전달할 크래시 보고서 복사하기', body: `
          <p>크래시가 표시된 줄을 마우스 오른쪽 버튼으로 클릭하고 <strong>Copy crash report</strong>를 선택합니다. 복사한 내용을 이슈에 붙여 넣고 앱 버전이나 빌드 번호, 안드로이드 버전, 기기 모델을 확인합니다. 텍스트 파일에서 열어 누락된 정보가 있다면 직접 적습니다.</p>
          ${screenshot(reportImage, '기기를 연결한 상태에서 복사한 보고서에는 기기 정보와 스택 트레이스가 함께 담깁니다.', 'ko')}
          <p>스택 옆에는 재현 단계와 기대한 결과를 적습니다. 예를 들어 <q>결제 화면에서 쿠폰 입력란을 비우고 Apply를 눌렀습니다. 입력 안내 메시지를 예상했는데 14:22:10에 앱이 종료됐습니다.</q> 실제 로그를 공유할 때는 개인정보나 인증 정보를 지웁니다.</p>` },
        { id: 'adb', heading: 'adb로 크래시 버퍼 저장하기', body: `
          <p>Android SDK Platform-Tools를 사용한다면 기기를 연결해 크래시를 재현한 직후 컴퓨터의 터미널에서 다음 명령을 실행합니다.</p>
          ${codeBlock(crashBuffer)}
          <p><code>-b crash</code>는 기기의 크래시 버퍼를 선택하고, <code>-d</code>는 현재 남아 있는 로그를 출력하고 종료합니다. <code>crash.txt</code>를 열어 프로세스와 발생 시각이 일치하는 예외 블록 전체를 복사합니다. 버퍼가 덮어써졌다면 <code>adb logcat -b crash -v threadtime</code>을 먼저 실행한 뒤 크래시를 다시 재현합니다. <a href="https://developer.android.com/topic/performance/issues/crash?hl=ko#reading-stack-traces">안드로이드의 스택 트레이스 읽기 가이드</a></p>` },
      ],
    },
  },
];

const guidePath = (slug, lang) => `${labels[lang].home}guides/${slug}/`;
const articles = topics.flatMap((topic) => {
  const alternates = languages.map((lang) => ({ lang, path: guidePath(topic.slug, lang) }));
  alternates.push({ lang: 'x-default', path: guidePath(topic.slug, 'en') });
  return languages.map((lang) => ({
    ...topic[lang], image: topic.image, path: guidePath(topic.slug, lang), lang, alternates,
  }));
});

export const guidePages = articles.map(({ path, lang, alternates, title }) => ({ path, lang, alternates, title }));

function renderGuide(article) {
  const { lang, path, alternates, sections, image } = article;
  const ui = labels[lang];
  const translation = alternates.find((entry) => entry.lang !== lang && entry.lang !== 'x-default');
  const title = escapeHtml(article.title);
  const pageTitle = `${title} | LogcatOn`;
  const description = escapeHtml(article.description);
  const imageAlt = escapeHtml(image.alt[lang]);
  const download = `${ui.home}#download`;
  const related = articles.filter((other) => other.lang === lang && other.path !== path);
  const schema = {
    '@context': 'https://schema.org', '@type': 'TechArticle', headline: article.title,
    description: article.description, inLanguage: lang, mainEntityOfPage: site + path,
    image: site + image.path, author: { '@type': 'Organization', name: 'LogcatOn', url: site + ui.home },
  };
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${pageTitle}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="${site}${path}">
  ${alternates.map((entry) => `<link rel="alternate" hreflang="${entry.lang}" href="${site}${entry.path}">`).join('\n  ')}
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="LogcatOn">
  <meta property="og:locale" content="${ui.locale}">
  <meta property="og:locale:alternate" content="${labels[translation.lang].locale}">
  <meta property="og:url" content="${site}${path}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${site}${image.path}">
  <meta property="og:image:width" content="${image.width}">
  <meta property="og:image:height" content="${image.height}">
  <meta property="og:image:alt" content="${imageAlt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${pageTitle}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${site}${image.path}">
  <meta name="twitter:image:alt" content="${imageAlt}">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
  <link rel="stylesheet" href="/assets/guides.css">
  <script>try { const theme = localStorage.getItem('logcaton.theme'); if (theme === 'light' || theme === 'dark') document.documentElement.style.colorScheme = theme; } catch {}</script>
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body>
  <a class="skip" href="#guide">${ui.skip}</a>
  <header class="site-header"><div class="container topbar">
    <a class="wordmark" href="${ui.home}"><img src="/assets/favicon-192.png" width="28" height="28" alt=""><span>Logcat<span class="accent">On</span></span></a>
    <nav aria-label="${ui.menu}">
      <a href="${translation.path}" lang="${translation.lang}" hreflang="${translation.lang}" rel="alternate">${labels[translation.lang].name}</a>
      <a class="download" href="${download}">${ui.download}</a>
    </nav>
  </div></header>
  <main id="guide" class="container" tabindex="-1"><article>
    <header class="article-header">
      <a class="breadcrumb" href="${ui.home}#guides"><span aria-hidden="true">←</span> ${ui.guides}</a>
      <h1>${title}</h1>
      <p class="intro">${escapeHtml(article.intro)}</p>
    </header>
    <div class="reading-layout">
      <nav class="toc" aria-labelledby="contents-heading"><p id="contents-heading">${ui.contents}</p>
        <ul>${sections.map(({ id, heading }) => `<li><a href="#${id}">${escapeHtml(heading)}</a></li>`).join('')}</ul>
      </nav>
      <div class="instructions">
        ${sections.map(({ id, heading, body }) => `<section aria-labelledby="${id}"><h2 id="${id}">${escapeHtml(heading)}</h2>${body}</section>`).join('\n        ')}
      </div>
    </div>
    <footer class="article-footer">
      <nav aria-label="${ui.related}"><p>${ui.related}</p>${related.map((other) => `<a href="${other.path}">${escapeHtml(other.title)}</a>`).join('')}</nav>
      <a class="download" href="${download}">${ui.downloadApp}</a>
    </footer>
  </article></main>
  <script data-goatcounter="https://logcaton.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
`;
}

export async function writeGuides(dist) {
  for (const article of articles) {
    const file = join(dist, article.path.slice(1), 'index.html');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, renderGuide(article));
  }
}
