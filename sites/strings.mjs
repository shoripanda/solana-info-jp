// 訳が必要な日本語の文を、画面・データ・スクリプトから集める。build-en.mjs が使う。
import { readFile } from 'node:fs/promises';
import * as DATA from '../data.js';

export const JA = /[ぁ-んァ-ヶ一-龠]/;
const INLINE = new Set(['a', 'br', 'span', 'code', 'strong', 'time']);
const tidy = (s) => s.replace(/\s+/g, ' ').trim();

// HTML を「文のかたまり」ごとに map へ渡し、返った文に置き換える。
// かたまりは、ブロック要素の間にある文字と、文中で使う要素（a・span など）のまとまり。
export function mapHtml(html, map) {
  const tokens = html.match(/<!--[\s\S]*?-->|<(script|style|svg)[\s\S]*?<\/\1>|<[^>]+>|[^<]+/g) || [];
  let out = '';
  let run = '';
  const flush = () => {
    const [, before, body, after] = run.match(/^(\s*)([\s\S]*?)(\s*)$/);
    out += before + (JA.test(body.replace(/<[^>]+>/g, '')) ? map(tidy(body)) : body) + after;
    run = '';
  };
  for (const token of tokens) {
    const tag = (token.match(/^<\/?([a-z0-9]+)/i) || [])[1];
    if (token[0] !== '<' || INLINE.has(tag)) {
      run += token;
      continue;
    }
    flush();
    out += token;
  }
  flush();
  // 読み上げ用のラベルなど、属性の文。
  return out.replace(/(aria-label|content)="([^"]*)"/g, (all, name, value) =>
    JA.test(value) ? `${name}="${map(value).replace(/"/g, '&quot;')}"` : all,
  );
}

const root = new URL('../', import.meta.url);
export const read = (name) => readFile(new URL(name, root), 'utf8');

// updates.mjs が返す、画面で訳す短い語。
const API_LABELS = [
  'スキル', '安定版', 'テスト版', '開催中', '審査中', '予定', 'スポンサー募集中', '終了',
  '障害の報告なし', '一部に不具合の報告あり', '大きな障害の報告あり', '重大な障害の報告あり', 'メンテナンス中',
];

export async function collect() {
  const found = new Set(API_LABELS);
  mapHtml(await read('index.html'), (s) => (found.add(s), s));
  const walk = (v) => {
    if (typeof v === 'string') JA.test(v) && found.add(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk({ ...DATA });
  const app = await read('app.js');
  for (const m of app.matchAll(/\bt\(\s*([^()]*?'[^']*'(?:\s*:\s*'[^']*')?)/g)) {
    for (const q of m[1].matchAll(/'([^']*)'/g)) if (JA.test(q[1])) found.add(q[1]);
  }
  return found;
}
