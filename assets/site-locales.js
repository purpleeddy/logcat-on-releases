// Paths identify published translations. English at / also serves the x-default audience.
export const locales = [
  { id: 'en', tag: 'en', path: '/', name: 'English', og: 'en_US', guides: 'Debugging guides' },
  { id: 'ko', tag: 'ko', path: '/ko/', name: '한국어', og: 'ko_KR', guides: '안드로이드 디버깅 가이드' },
  { id: 'ja', tag: 'ja', path: '/ja/', name: '日本語', og: 'ja_JP', guides: 'デバッグガイド' },
  { id: 'zh', tag: 'zh-Hans', path: '/zh-hans/', name: '简体中文', og: 'zh_CN', guides: '调试指南' },
  { id: 'zh-hant', tag: 'zh-Hant', path: '/zh-hant/', name: '繁體中文', og: 'zh_TW', guides: '除錯指南' },
  { id: 'es', tag: 'es', path: '/es/', name: 'Español', og: 'es_ES', guides: 'Guías de depuración' },
  { id: 'pt-br', tag: 'pt-BR', path: '/pt-br/', name: 'Português (Brasil)', og: 'pt_BR', guides: 'Guias de depuração' },
  { id: 'fr', tag: 'fr', path: '/fr/', name: 'Français', og: 'fr_FR', guides: 'Guides de débogage' },
  { id: 'de', tag: 'de', path: '/de/', name: 'Deutsch', og: 'de_DE', guides: 'Anleitungen zur Fehlersuche' },
  { id: 'id', tag: 'id', path: '/id/', name: 'Bahasa Indonesia', og: 'id_ID', guides: 'Panduan debugging' },
  { id: 'hi', tag: 'hi', path: '/hi/', name: 'हिन्दी', og: 'hi_IN', guides: 'डीबगिंग गाइड' },
  { id: 'ar', tag: 'ar', path: '/ar/', name: 'العربية', og: 'ar_SA', dir: 'rtl', guides: 'أدلة تصحيح الأخطاء' },
];

export function matchLocale(value) {
  if (!value) return undefined;
  try {
    const language = new Intl.Locale(value.replaceAll('_', '-'));
    if (language.language === 'zh') {
      const id = language.maximize().script === 'Hant' ? 'zh-hant' : 'zh';
      return locales.find(locale => locale.id === id);
    }
    return locales.find(locale => locale.tag.split('-')[0] === language.language);
  } catch {
    return undefined;
  }
}

export async function loadStrings(id) {
  if (['en', 'ko', 'ja', 'zh'].includes(id)) {
    return (await import('./i18n.js')).STRINGS[id];
  }
  if (!locales.some(locale => locale.id === id)) throw new Error('Unknown site language');
  return (await import(`./locales/${id}.js`)).default;
}

// GitHub Pages serves the same file for every query string. Translate legacy bookmarks on arrival.
export function legacyDestination(href) {
  const url = new URL(href);
  const locale = matchLocale(url.searchParams.get('lang'));
  const path = url.pathname.replace(/\/index\.html$/, '/');
  if (!locale || !locales.some(home => home.path === path)) return undefined;
  url.pathname = locale.path;
  url.searchParams.delete('lang');
  return url;
}
