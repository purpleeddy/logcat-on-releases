import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const site = 'https://logcaton.com';
const languages = ['en', 'ko'];
const sample = '/assets/guides/checkout-crash.txt';

const labels = {
  en: {
    home: '/', name: 'English', locale: 'en_US', skip: 'Skip to guide',
    menu: 'Site navigation', download: 'Download', downloadApp: 'Download LogcatOn',
    guides: 'Android logcat guides', contents: 'On this page', related: 'Related guides',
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
  const img = `<img src="${image.path}" width="${image.width}" height="${image.height}" alt="${escapeHtml(image.alt[lang])}" loading="lazy" decoding="async">`;
  const visual = image.mobile
    ? `<picture><source media="(max-width: 680px)" srcset="${image.mobile}" width="840" height="1524">${img}</picture>`
    : img;
  return `<figure>${visual}
    <figcaption>${caption} <a href="${image.path}">${labels[lang].fullImage}</a></figcaption></figure>`;
}

const pickerImage = {
  path: '/assets/features/app-picker.webp', width: 1600, height: 1000,
  alt: {
    en: 'The Devices panel with the emulator and com.example.brew selected beside the filtered log.',
    ko: 'Devices 패널에서 에뮬레이터와 com.example.brew를 선택하자 오른쪽에 해당 앱의 로그가 표시된 화면.',
  },
};
function reportImage(lang) {
  return {
    path: `/assets/details/report-${lang}.webp`, width: 1880, height: 1138,
    mobile: `/assets/details/report-${lang}-small.webp`,
    alt: {
      en: 'Copy crash report in the row menu and the resulting report for com.example.brew, including CouponValidator.kt:27.',
      ko: '크래시 리포트 복사 메뉴와 CouponValidator.kt 27번째 줄이 담긴 com.example.brew 리포트.',
    },
  };
}

function restartExample(lang) {
  const ko = lang === 'ko';
  return `<figure>
    <video controls muted playsinline preload="none" poster="${pickerImage.path}" width="1600" height="1000"
      aria-labelledby="restart-caption" src="/video/app.mp4"></video>
    <figcaption id="restart-caption">${ko ? '예시 데이터 · 10초 · 무음. 5초부터 앱 이름 아래의 PID를 보세요.' : 'Sample data · 10 seconds · Silent. Watch the PID under the package name from 0:05.'}</figcaption>
  </figure>
  <table>
    <caption>${ko ? '영상 8초 지점의 로그에서 발췌' : 'Log rows visible at 0:08'}</caption>
    <thead><tr><th scope="col">${ko ? '시점' : 'Launch'}</th><th scope="col">Line</th><th scope="col">PID</th><th scope="col">Tag</th></tr></thead>
    <tbody>
      <tr><th scope="row">${ko ? '재시작 전' : 'Before'}</th><td>284</td><td>7146</td><td>BrewOrder</td></tr>
      <tr><th scope="row">${ko ? '재시작 후' : 'After'}</th><td>285</td><td>7820</td><td>OkHttp</td></tr>
    </tbody>
  </table>`;
}

const findUid = 'adb shell pm list packages -U --user current com.example.brew';
const followUid = 'adb logcat --uid=10234 -v threadtime';
const crashBuffer = 'adb logcat -b crash -v threadtime -d > crash.txt';
const crashStart = `FATAL EXCEPTION: main
Process: com.example.brew, PID: 7146
java.lang.IllegalStateException: Could not apply coupon
    at com.example.brew.CheckoutScreen.applyCoupon(CheckoutScreen.kt:51)`;
const cause = `Caused by: java.lang.IllegalArgumentException: Coupon code is blank
    at com.example.brew.CouponValidator.check(CouponValidator.kt:27)
    at com.example.brew.CheckoutScreen.applyCoupon(CheckoutScreen.kt:48)`;

const paymentSample = '/assets/guides/payment-retry.txt';
const searchImage = {
  path: '/assets/features/search.webp', width: 1600, height: 1000,
  alt: {
    en: 'A logcat search for declined OR timeout in LogcatOn.',
    ko: 'LogcatOn에서 declined OR timeout으로 로그를 검색한 화면.',
  },
};

function searchDemo(lang) {
  return `<figure>
    <video controls muted playsinline preload="none" poster="${searchImage.path}" width="1600" height="1000"
      aria-labelledby="search-caption" src="/video/search.mp4"></video>
    <figcaption id="search-caption">${lang === 'ko'
      ? '검색과 JSON 상세 보기 사용법을 보여주는 11초 무음 영상입니다. 영상 속 데이터는 실습 파일과 다릅니다.'
      : 'Search and inspect JSON in LogcatOn. This 11-second silent demo uses a different log from the exercise.'}</figcaption>
  </figure>`;
}

const topics = [
  {
    slug: 'logcat-without-android-studio', image: pickerImage,
    en: {
      title: 'View Android logs without Android Studio',
      description: 'Connect a phone over USB, authorize ADB, filter live logcat by app and save the log for a bug report on Mac, Windows or Linux.',
      intro: 'If you can reproduce a bug on your phone, you can capture the logs without opening a project. LogcatOn includes ADB, so you don’t need to install Android Studio or the Android SDK.',
      sections: [
        { id: 'connect', heading: 'Connect your phone over USB', body: `
          <ol>
            <li><a href="/#download">Download LogcatOn</a> for your computer and open it.</li>
            <li>On your phone, turn on <strong>USB debugging</strong> in <strong>Developer options</strong>. If the menu is hidden, follow <a href="https://developer.android.com/studio/debug/dev-options#enable">Android’s instructions for enabling it</a>.</li>
            <li>Unlock the phone and connect it with a USB data cable. If the phone asks whether to allow USB debugging, approve the request only for a computer you trust.</li>
            <li>In <strong>Devices</strong>, select your phone. If the device is marked <strong>unauthorized</strong>, check the phone for the prompt. If the phone is missing entirely, try another data cable or USB port.</li>
          </ol>` },
        { id: 'live', heading: 'Check that the log is live', body: `
          <p>Open your app on the phone. Under <strong>App package</strong>, search for its package name and select it. Check the name next to your device in the top bar.</p>
          ${screenshot(pickerImage, 'In this example the selected app is com.example.brew. Choose the package installed on your phone.', 'en')}
          <p>Note the time and repeat the action that triggers the bug. Look for new rows at that time. If nothing appears, clear the app selection and check whether other processes are logging. If they are, check the package name, log level and any filters you entered.</p>
          <p>If messages stop after a restart, <a href="/guides/filter-logcat-by-package/">check for a stale PID filter</a>.</p>` },
        { id: 'save', heading: 'Save the evidence', body: `
          <p>In <strong>Files</strong>, choose <strong>Save filtered</strong> for just the matching rows. Use <strong>Save raw</strong> if the developer also needs surrounding system messages. Check the file for tokens and personal information before sharing it.</p>
          <p>Include the time you reproduced the issue and the action you took. The recipient can <a href="/guides/open-logcat-file/">open the saved file without your phone</a>.</p>` },
      ],
    },
    ko: {
      title: 'Android Studio 없이 안드로이드 실시간 로그 보기',
      description: 'Mac, Windows, Linux에서 USB로 연결한 휴대전화의 로그를 확인하고, 오류가 발생한 앱의 로그만 골라 파일로 저장하는 방법입니다.',
      intro: '휴대전화에서 오류를 재현할 수 있다면 소스 코드가 없어도 로그를 수집할 수 있습니다. LogcatOn에 ADB가 포함되어 있어 Android Studio나 Android SDK를 따로 설치할 필요가 없습니다.',
      sections: [
        { id: 'connect', heading: 'USB로 휴대전화 연결하기', body: `
          <ol>
            <li>컴퓨터에 맞는 <a href="/ko/#download">LogcatOn을 내려받아</a> 실행하세요.</li>
            <li>휴대전화의 <strong>개발자 옵션</strong>에서 <strong>USB 디버깅</strong>을 켜세요. 메뉴가 보이지 않으면 <a href="https://developer.android.com/studio/debug/dev-options?hl=ko#enable">개발자 옵션을 켜는 방법</a>을 참고하세요.</li>
            <li>잠금을 풀고 데이터 전송이 가능한 USB 케이블로 연결하세요. USB 디버깅 허용 창이 나타나면 신뢰하는 컴퓨터인지 확인한 뒤 허용하세요.</li>
            <li>LogcatOn의 <strong>디바이스</strong>에서 휴대전화를 선택하세요. <strong>인증 필요</strong>라고 나오면 휴대전화에서 허용 창을 확인하세요. 목록에 기기가 없다면 케이블이나 USB 포트를 바꿔 보세요.</li>
          </ol>` },
        { id: 'live', heading: '지금 실행한 동작의 로그 찾기', body: `
          <p>휴대전화에서 앱을 여세요. LogcatOn의 <strong>앱 패키지</strong>에서 패키지 이름을 검색해 선택하고 상단의 기기 이름 옆에 표시되는지 확인하세요.</p>
          ${screenshot(pickerImage, '예제 앱의 패키지 이름은 com.example.brew입니다. 테스트할 앱의 패키지를 선택하세요.', 'ko')}
          <p>시각을 메모하고 오류가 나는 동작을 다시 해 보세요. 그 시각의 로그가 없다면 앱 선택을 해제해 다른 프로세스의 로그가 들어오는지 확인하세요. 다른 로그가 보인다면 패키지 이름과 로그 레벨, 직접 입력한 필터를 확인하세요.</p>
          <p>앱을 다시 시작한 뒤부터 로그가 끊겼다면 <a href="/ko/guides/filter-logcat-by-package/">이전 PID가 필터에 남아 있는지 확인하세요</a>.</p>` },
        { id: 'save', heading: '개발자에게 전달할 로그 저장하기', body: `
          <p><strong>파일 → 필터 결과 저장</strong>을 누르면 조건에 맞는 로그만 저장됩니다. 오류 전후의 시스템 메시지도 필요하다면 <strong>원본 저장</strong>을 선택하세요. 파일을 공유하기 전에 인증 토큰과 개인정보가 있는지 확인하세요.</p>
          <p>문제가 발생한 시각과 직전에 한 동작을 함께 알려 주세요. 개발자는 <a href="/ko/guides/open-logcat-file/">기기 없이도 파일을 열어</a> 해당 시각을 확인할 수 있습니다.</p>` },
      ],
    },
  },
  {
    slug: 'open-logcat-file', image: searchImage,
    en: {
      title: 'Open a saved logcat file without an Android device',
      description: 'Open a .txt or .log file in LogcatOn, search messages and inspect JSON. Try a seven-line Android log to see whether a payment retry succeeded.',
      intro: 'A tester sent you a log with a declined payment and a timeout. Did the customer’s next attempt go through? You can check the file on your computer without connecting the phone.',
      sections: [
        { id: 'open', heading: 'Open the text file', body: `
          <p><a href="${paymentSample}" download>Download the sample logcat file (.txt)</a>. In <a href="/#download">LogcatOn</a>, select <strong>Files → Open log</strong> and choose the file. The sample contains seven log entries. Clear any filters before you start.</p>
          <p>If you have your own <code>.log</code> or <code>.txt</code> file, open it the same way. The sample uses the Android <code>threadtime</code> format. Each row includes a date, time, process ID, thread ID, priority, tag and message.</p>
          ${codeBlock('12-01 14:22:10.071  7146  7202 W MenuSync: timeout fetching menu')}` },
        { id: 'search', heading: 'Separate the two warnings', body: `
          <p>Enter <code>declined OR timeout</code> in the message filter with regex off. Two warnings match. Check the tags. <code>Payment</code> reports the declined card, while <code>MenuSync</code> timed out fetching the menu.</p>
          <p>Double-click the <code>Payment</code> row to inspect the JSON. The order is <code>BR-274</code>. The field <code>"retry":true</code> alone doesn’t tell you whether the next attempt succeeded.</p>
          ${searchDemo('en')}` },
        { id: 'verify', heading: 'Follow the order number', body: `
          <p>Replace the filter with <code>BR-274</code>. Five rows match. At <code>14:22:12.110</code> the second attempt uses a wallet. The next two entries show authorization and order confirmation.</p>
          ${codeBlock('14:22:12.411  Payment    {"order":"BR-274","status":"authorized","method":"wallet"}\n14:22:12.690  BrewOrder  order=BR-274 confirmed')}
          <p>The retry succeeded. Filtering only for warnings would have hidden both of these informational messages. If a file ends at the warning, ask for the raw log covering the next attempt.</p>` },
      ],
    },
    ko: {
      title: '기기 없이 저장된 로그캣 파일 열기',
      description: 'LogcatOn에서 안드로이드 .txt 또는 .log 파일을 열고 JSON을 확인하세요. 예제 로그 7줄에서 결제 재시도 결과를 찾습니다.',
      intro: '테스터가 보낸 로그에 카드 결제 거절과 타임아웃이 연달아 찍혔습니다. 두 번째 결제는 성공했을까요? 테스트에 쓴 휴대전화 없이 파일만으로 확인해 봅니다.',
      sections: [
        { id: 'open', heading: '텍스트 파일 열기', body: `
          <p><a href="${paymentSample}" download>예제 로그캣 파일(.txt)</a>을 내려받으세요. <a href="/ko/#download">LogcatOn</a>에서 <strong>파일 → 로그 열기</strong>를 누르고 예제 파일을 선택하세요. 기존 필터를 해제하면 로그 7줄이 보입니다.</p>
          <p>전달받은 <code>.log</code>나 <code>.txt</code> 파일도 같은 방법으로 열 수 있습니다. 예제는 안드로이드의 <code>threadtime</code> 형식입니다. 날짜, 시각, 프로세스 ID, 스레드 ID, 로그 레벨, 태그, 메시지 순으로 읽으세요.</p>
          ${codeBlock('12-01 14:22:10.071  7146  7202 W MenuSync: timeout fetching menu')}` },
        { id: 'search', heading: '두 경고가 같은 문제인지 확인하기', body: `
          <p>정규식을 끄고 메시지 필터에 <code>declined OR timeout</code>을 입력하세요. 두 줄이 남습니다. 태그를 보면 카드 결제 거절을 기록한 쪽은 <code>Payment</code>이고, 타임아웃은 <code>MenuSync</code>가 메뉴를 가져오다가 발생했습니다.</p>
          <p><code>Payment</code> 줄을 더블클릭해 JSON을 열어 보세요. 주문 번호는 <code>BR-274</code>입니다. <code>"retry":true</code>만으로는 재시도 결과를 알 수 없습니다.</p>
          ${searchDemo('ko')}` },
        { id: 'verify', heading: '주문 번호로 재시도 결과 확인하기', body: `
          <p>메시지 필터를 <code>BR-274</code>로 바꾸면 다섯 줄이 남습니다. <code>14:22:12.110</code>에 두 번째 결제 수단으로 전자 지갑을 선택했고, 다음 두 줄에 결제 승인과 주문 확정이 기록됐습니다.</p>
          ${codeBlock('14:22:12.411  Payment    {"order":"BR-274","status":"authorized","method":"wallet"}\n14:22:12.690  BrewOrder  order=BR-274 confirmed')}
          <p>두 번째 결제는 성공했습니다. 경고 레벨만 보면 이 두 줄은 정보 레벨이라 보이지 않습니다. 받은 파일이 경고에서 끝난다면 재시도 시점까지 포함한 원본 로그를 요청하세요.</p>` },
      ],
    },
  },
  {
    slug: 'filter-logcat-by-package', image: pickerImage,
    en: {
      title: 'Keep filtering logcat by app after a restart',
      description: 'Filter Android logcat by package in LogcatOn. Check that new messages appear when the PID changes, or follow the app by UID with adb.',
      intro: 'A process ID (PID) can change when an app restarts. If your filter still points to the old PID, new logs won’t appear. Select the package name to follow the app across restarts.',
      sections: [
        { id: 'select-package', heading: 'Select the package', body: `
          <ol>
            <li>Connect your phone with USB debugging enabled and approve the prompt on the phone, or start an emulator.</li>
            <li>In LogcatOn, open <strong>Devices</strong> and select the device.</li>
            <li>Clear the <strong>PID</strong> field if you entered a number. Under <strong>App package</strong>, search for your app’s package name and select it. The example uses <code>com.example.brew</code>.</li>
          </ol>
          ${screenshot(pickerImage, 'Check the top bar. The package name should appear next to the device.', 'en')}` },
        { id: 'verify-restart', heading: 'Check the PID before and after a restart', body: `
          <p>Keep the package selected. Hover over the running app in the list and click <strong>Restart</strong>. Compare the PID under the package name with the <strong>PID</strong> column in the newest rows.</p>
          ${restartExample('en')}
          <p>In the video, <code>com.example.brew</code> stays selected. Line 284 came from PID <strong>7146</strong>. Line 285 came from the new process, <strong>7820</strong>. A filter set to 7146 would hide line 285.</p>
          <p>Your numbers will differ. The check is whether a row logged after the restart has the new PID while the same package is selected.</p>` },
        { id: 'missing-logs', heading: 'If no new rows appear', body: `
          <ol>
            <li>Check that the app is running on the selected device. If its entry has no PID, open the app on the device.</li>
            <li>Check that log capture is running. Clear any search, tag or level filters and keep the package selected.</li>
            <li>Repeat an action that you know writes a log. If the row is still missing, select <strong>All apps (no filter)</strong> and repeat it. If the row appears there, compare its PID with the app’s running PIDs. A system service may have written it.</li>
          </ol>` },
        { id: 'adb', heading: 'In a terminal, filter by UID', body: `
          <p>Use the app’s Android user ID (UID) to follow it across restarts. With one device connected and adb on your path, replace <code>com.example.brew</code> with your package name.</p>
          ${codeBlock(findUid)}
          <p>Find the exact package in the output. If you see <code>package:com.example.brew uid:10234</code>, use <code>10234</code> below.</p>
          ${codeBlock(followUid)}
          <p>Restart the app while the command runs. Its UID stays the same for this installation and Android user. You’ll see all processes that share that UID. Press <kbd>Ctrl+C</kbd> to stop.</p>
          <p>If <code>adb logcat --help</code> doesn’t list <code>--uid</code>, run <code>adb shell pidof com.example.brew</code> while the app is open. For PID 7820, use <code>adb logcat --pid=7820 -v threadtime</code>. Repeat after each restart.</p>
          <p><a href="https://developer.android.com/tools/logcat">Android logcat command reference</a></p>` },
      ],
    },
    ko: {
      title: '앱 재시작 후 로그가 안 보일 때 PID 필터 확인하기',
      description: 'LogcatOn에서 패키지 이름으로 앱을 선택하고, 재시작 전후의 PID와 로그를 비교합니다. 터미널에서는 adb logcat의 UID 필터를 사용합니다.',
      intro: '앱을 재시작한 뒤 이전 로그만 보인다면 PID 필터를 확인하세요. PID는 실행 중인 프로세스의 번호라서 앱을 다시 시작하면 바뀔 수 있습니다. PID 입력란을 비우고 패키지 이름으로 앱을 선택하면 새 프로세스의 로그도 볼 수 있습니다.',
      sections: [
        { id: 'select-package', heading: '패키지 이름으로 앱 선택하기', body: `
          <ol>
            <li>휴대전화에서 USB 디버깅을 켜고 컴퓨터에 연결한 뒤, 휴대전화에 뜨는 디버깅 요청을 허용하세요. 에뮬레이터를 쓴다면 에뮬레이터를 실행하세요.</li>
            <li>LogcatOn 왼쪽의 <strong>디바이스</strong>에서 기기를 선택하세요.</li>
            <li>필터에서 <strong>PID</strong>에 직접 입력한 숫자가 있다면 지우세요.</li>
            <li><strong>앱 패키지</strong> 검색창에 패키지 이름을 입력하고 목록에서 앱을 클릭하세요. 예제에서는 <code>com.example.brew</code>를 선택했습니다.</li>
          </ol>
          ${screenshot(pickerImage, '상단 기기 이름 옆에 선택한 패키지 이름이 보입니다.', 'ko')}` },
        { id: 'verify-restart', heading: '재시작 전후의 PID 비교하기', body: `
          <p>실행 중인 앱 이름 아래에서 PID를 확인하세요. 앱 목록에서 해당 앱에 마우스를 올리고 <strong>재시작</strong>을 누릅니다. 앱이 다시 열리면 이름 아래에 표시된 PID와 최신 로그의 <strong>PID</strong> 열을 비교하세요.</p>
          ${restartExample('ko')}
          <p>PID 필터에 <code>7146</code>을 입력했다면 285번 줄은 보이지 않습니다. 영상에서는 <code>com.example.brew</code>를 선택했기 때문에 PID가 <code>7820</code>으로 바뀐 뒤에도 로그가 이어집니다.</p>
          <p>직접 확인할 때는 <strong>재시작 후 앱 이름 아래에 표시된 PID</strong>가 새 로그의 PID 열에도 있는지 보세요.</p>` },
        { id: 'missing-logs', heading: '새 로그가 보이지 않을 때', body: `
          <ol>
            <li><strong>앱 실행 상태를 확인하세요.</strong> 선택한 기기의 앱 이름 아래에 PID가 없다면 기기에서 앱을 여세요.</li>
            <li><strong>로그 수집과 필터를 확인하세요.</strong> 수집이 일시 정지돼 있으면 재개하세요. 패키지 선택은 유지하고 검색어, 태그, 로그 레벨 제한을 해제하세요.</li>
            <li><strong>로그를 남긴 프로세스를 확인하세요.</strong> <strong>모든 앱 (필터 없음)</strong>을 선택한 뒤 문제가 생겼던 동작을 반복하세요. 찾던 로그가 나타나면 그 줄의 PID를 확인하세요. 앱의 PID와 다르면 시스템 서비스 등 다른 프로세스가 남긴 로그입니다.</li>
          </ol>` },
        { id: 'adb', heading: '터미널에서는 UID로 로그 보기', body: `
          <p>터미널에서는 안드로이드가 앱에 부여한 사용자 ID(UID)로 로그를 걸러낼 수 있습니다. 기기 한 대를 연결한 뒤 아래 명령으로 UID를 찾으세요. <code>com.example.brew</code>는 내 앱의 패키지 이름으로 바꿔 주세요.</p>
          ${codeBlock(findUid)}
          <p>검색 결과에서 패키지 이름이 일치하는 줄을 찾아 <code>uid:</code> 뒤의 숫자를 확인하세요. 결과가 <code>package:com.example.brew uid:10234</code>라면 이렇게 입력합니다.</p>
          ${codeBlock(followUid)}
          <p>명령을 실행한 채로 앱을 다시 열어 보세요. 같은 사용자 계정에 설치된 앱은 재시작해도 UID가 유지됩니다. UID를 공유하는 다른 프로세스의 로그도 함께 보입니다. 종료하려면 <kbd>Ctrl+C</kbd>를 누르세요.</p>
          <p><strong>기기가 UID 필터를 지원하지 않는 경우</strong></p>
          <p><code>adb logcat --help</code>에 <code>--uid</code>가 없다면 앱을 연 뒤 <code>adb shell pidof com.example.brew</code>로 PID를 찾으세요. 결과가 7820이면 <code>adb logcat --pid=7820 -v threadtime</code>을 실행합니다. 이때는 앱을 다시 시작할 때마다 PID를 새로 확인해야 합니다.</p>
          <p><a href="https://developer.android.com/tools/logcat?hl=ko">안드로이드 로그캣 명령어 문서</a></p>` },
      ],
    },
  },
  {
    slug: 'android-crash-logcat',
    en: {
      title: 'Trace a FATAL EXCEPTION to a line of code',
      description: 'Use a sample Android logcat file to identify the crashed app, trace an empty coupon to a line of code and share a reproducible bug report.',
      intro: 'Brew closes when you tap Apply with the coupon field empty. The first error says “Could not apply coupon.” A few lines later, the log tells you which value was missing and where the app checked it.',
      sections: [
        { id: 'open-log', heading: 'Find the crash in logcat', body: `
          <p><a href="${sample}" download>Download the sample log (.txt)</a> and open it in LogcatOn under <strong>Files → Open log</strong>. You don’t need a device for this example.</p>
          <p>Click the bell at the top right and choose <strong>FATAL EXCEPTION</strong> under <strong>Detected signals</strong>. You can also search for <code>FATAL EXCEPTION</code>.</p>
          ${codeBlock(crashStart)}
          <p>Check the time and the <code>Process</code> line before reading further. The sample crash happened at <code>14:22:10.342</code> in <code>com.example.brew</code>. The word <code>main</code> names the thread that crashed.</p>` },
        { id: 'read-stack', heading: 'Follow the cause to the source file', body: `
          <p>The first exception, <code>IllegalStateException</code> at <code>CheckoutScreen.kt:51</code>, tells you that applying the coupon failed. Find the last <code>Caused by</code> in this crash. The next two lines show where the exception arose and which code called that function.</p>
          ${codeBlock(cause)}
          <p>The validator received a blank coupon. Just before the crash, the app logged <code>Apply tapped, coupon length=0</code>.</p>
          <p>Open <code>CouponValidator.kt</code> at line <strong>27</strong>. The next line in the trace points to <code>CheckoutScreen.kt:48</code>, where the checkout screen called the validator.</p>
          <p>The trace alone can’t tell you which file to change. Check how the caller handles empty input and what it does when validation throws.</p>
          <p>If there’s no <code>Caused by</code>, start at the first exception below <code>Process</code> and look for the first line from your code there.</p>` },
        { id: 'share-report', heading: 'Share the steps and the stack trace', body: `
          <p>Right-click the <code>FATAL EXCEPTION</code> line and select <strong>Copy crash report</strong>. Paste the full report into the issue and add the steps above it.</p>
          ${codeBlock('Steps: Open Checkout, leave Coupon blank and tap Apply.\nExpected: A prompt to enter a coupon.\nActual: The app closed at 14:22:10.')}
          <p>Fill in any missing app version, Android version or device model. Remove personal information and access tokens before sharing.</p>
          ${screenshot(reportImage('en'), 'Copy line saves only the selected line. Choose Copy crash report to include the exception and stack trace.', 'en')}` },
        { id: 'adb', heading: 'Save a crash from your own device', body: `
          <p>Connect a device with USB debugging enabled and accept the prompt. Reproduce the crash, note the time and run this command on your computer with adb installed.</p>
          ${codeBlock(crashBuffer)}
          <p>Open <code>crash.txt</code> in the current folder. It contains the crashes still in the device’s crash buffer. Match the time and process to your app. The crash buffer may omit earlier app messages such as <code>Apply tapped</code>.</p>
          <p>If the entry is missing, run <code>adb logcat -b crash -v threadtime</code> before reproducing the crash. Press <kbd>Ctrl+C</kbd> to stop.</p>
          <p><a href="https://developer.android.com/topic/performance/issues/crash#reading-stack-traces">Read a stack trace in the Android documentation</a></p>` },
      ],
    },
    ko: {
      title: 'FATAL EXCEPTION에서 예외가 발생한 코드 찾기',
      description: '안드로이드 로그캣 예제에서 앱이 종료된 시각과 프로세스를 확인하고, Caused by 아래에서 예외가 발생한 파일과 줄 번호를 찾습니다.',
      intro: '예제 앱 Brew에서 쿠폰을 입력하지 않고 적용 버튼을 누르자 앱이 꺼졌습니다. 로그에는 CheckoutScreen.kt의 51번째 줄과 48번째 줄이 모두 나옵니다. 두 줄이 왜 다른지는 각각 어떤 예외 아래에 적혀 있는지 보면 알 수 있습니다.',
      sections: [
        { id: 'open-log', heading: '내 앱에서 난 크래시인지 확인하기', body: `
          <p><a href="${sample}" download>예제 로그(.txt)</a>를 내려받으세요. LogcatOn에서 <strong>파일 → 로그 열기</strong>를 누르고 이 파일을 선택하세요. 기기를 연결하지 않아도 됩니다.</p>
          <p>오른쪽 위 종 아이콘을 누르고 <strong>감지된 시그널</strong>에서 <strong>FATAL EXCEPTION</strong>을 선택하세요. 로그에서 <code>FATAL EXCEPTION</code>을 직접 검색해도 됩니다.</p>
          ${codeBlock(crashStart)}
          <p>예제에서 오류가 기록된 시각은 <code>14:22:10.342</code>입니다. <code>Process</code>는 앱의 프로세스 이름(<code>com.example.brew</code>), <code>main</code>은 예외가 발생한 스레드입니다. 여러 앱의 오류가 섞여 있다면 발생 시각과 프로세스 이름이 모두 맞는 기록을 고르세요.</p>` },
        { id: 'read-stack', heading: '오류 메시지에서 코드 위치 찾기', body: `
          <p>위의 <code>CheckoutScreen.kt:51</code>은 쿠폰 적용 실패를 알리는 <code>IllegalStateException</code>이 발생한 곳입니다. 무엇 때문에 실패했는지 보려면 같은 크래시 안에서 마지막 <code>Caused by</code>와 그 아래 두 줄을 읽으세요.</p>
          ${codeBlock(cause)}
          <p><code>Coupon code is blank</code>는 쿠폰 검증 함수에 빈 값이 들어왔다는 뜻입니다. 크래시 직전 로그에도 <code>Apply tapped, coupon length=0</code>이 남아 있습니다.</p>
          <ol>
            <li><strong>예외 발생 위치</strong> — <code>CouponValidator.kt:27</code>은 파일 이름과 줄 번호입니다. 이 파일의 27번째 줄에서 <code>check</code>가 예외를 던졌습니다.</li>
            <li><strong>호출 위치</strong> — <code>CheckoutScreen.kt:48</code>에서 결제 화면의 <code>applyCoupon</code>이 <code>check</code>를 호출했습니다.</li>
          </ol>
          <p>로그만으로는 어느 파일을 고쳐야 할지 결정할 수 없습니다. 먼저 48번째 줄에서 빈 값을 그대로 넘기는지, 27번째 줄에서 던진 예외를 호출한 쪽에서 어떻게 처리하는지 확인하세요.</p>
          <p><code>Caused by</code>가 없다면 <code>Process</code> 다음에 나오는 예외 메시지부터 읽으세요. 그 아래에서 내 앱 코드가 처음 나오는 줄을 찾으면 됩니다.</p>` },
        { id: 'share-report', heading: '재현 방법과 로그를 함께 공유하기', body: `
          <p><code>FATAL EXCEPTION</code> 줄을 우클릭하고 <strong>크래시 리포트 복사</strong>를 선택하세요. 복사한 내용을 이슈에 붙여 넣고 위에 재현 방법을 적습니다.</p>
          ${codeBlock('재현 방법: 결제 화면에서 쿠폰을 비워 두고 적용 버튼을 누름\n기대한 결과: 쿠폰을 입력하라는 안내가 나옴\n실제 결과: 14:22:10에 앱이 종료됨')}
          <p>앱 버전, 안드로이드 버전, 기기 모델이 빠져 있으면 추가하세요. 공유하기 전에 개인정보와 인증 토큰은 지워 주세요.</p>
          ${screenshot(reportImage('ko'), '‘줄 복사’는 선택한 한 줄만 복사합니다. 예외 메시지와 호출 기록을 함께 보내려면 ‘크래시 리포트 복사’를 선택하세요.', 'ko')}` },
        { id: 'adb', heading: '내 기기의 크래시 로그를 파일로 저장하기', body: `
          <p>USB 디버깅을 켠 기기를 연결하고 디버깅 요청을 허용하세요. 크래시를 재현한 직후 시각을 기록하고, adb가 설치된 컴퓨터의 터미널에서 아래 명령을 실행하세요.</p>
          ${codeBlock(crashBuffer)}
          <p>현재 폴더에 생긴 <code>crash.txt</code>를 열면 기기에 남아 있는 크래시 로그를 볼 수 있습니다. 발생 시각과 <code>Process</code>가 일치하는 부분을 찾으세요. 이 명령은 크래시 버퍼만 저장하므로 예제의 <code>Apply tapped</code> 같은 일반 로그는 빠질 수 있습니다.</p>
          <p>기록이 없다면 <code>adb logcat -b crash -v threadtime</code>을 먼저 실행하고 크래시를 다시 재현하세요. 기록을 마치려면 <kbd>Ctrl+C</kbd>를 누르세요.</p>
          <p><a href="https://developer.android.com/topic/performance/issues/crash?hl=ko#reading-stack-traces">안드로이드 스택 트레이스 읽기</a></p>` },
      ],
    },
  },
];

const guidePath = (slug, lang) => `${labels[lang].home}guides/${slug}/`;
const articles = topics.flatMap((topic) => {
  const alternates = languages.map((lang) => ({ lang, path: guidePath(topic.slug, lang) }));
  alternates.push({ lang: 'x-default', path: guidePath(topic.slug, 'en') });
  return languages.map((lang) => ({
    ...topic[lang], image: topic.image ?? reportImage(lang), path: guidePath(topic.slug, lang), lang, alternates,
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
