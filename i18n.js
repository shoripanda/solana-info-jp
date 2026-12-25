// 表示する言語。ページの <html lang> で決まる（/ は日本語、/en/ は英語）。
// 日本語の文がそのまま鍵になり、英語は en.js の対訳表から引く。無い文は日本語のまま出る。
export const lang = document.documentElement.lang === 'en' ? 'en' : 'ja';
export const isEn = lang === 'en';

const EN = isEn ? (await import('./en.js')).default : {};

// t('全{n}件', { n: 3 }) のように、{ } の中を差し替える。
export function t(text, vars) {
  const base = isEn && Object.hasOwn(EN, text) ? EN[text] : text;
  if (!vars) return base;
  return String(base).replace(/\{(\w+)\}/g, (all, key) => (key in vars ? String(vars[key]) : all));
}

// data.js の中の文字列を、まとめて表示中の言語にする。URL などは対訳表に無いので変わらない。
export function localize(value) {
  if (!isEn) return value;
  if (typeof value === 'string') return t(value);
  if (Array.isArray(value)) return value.map(localize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v)]));
  }
  return value;
}
