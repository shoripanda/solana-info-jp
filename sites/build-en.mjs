// 英語版のページ（en/index.html）を、index.html と en.js から作る。
// 訳が無い文や、訳の中のタグが元と違う文があれば、一覧を出して止める。
import { mkdir, writeFile } from 'node:fs/promises';
import EN from '../en.js';
import { JA, collect, mapHtml, read } from './strings.mjs';

const shape = (s) => (s.match(/<[^>]+>|\{\w+\}/g) || []).sort().join('');
const needed = await collect();
const problems = [];
for (const s of needed) {
  if (!Object.hasOwn(EN, s)) problems.push(`訳がない: ${s}`);
  else if (shape(s) !== shape(EN[s])) problems.push(`タグや差し込みが違う: ${s}`);
  else if (JA.test(EN[s].replace(/日本語/g, ''))) problems.push(`日本語が残っている: ${s}`);
}
for (const s of Object.keys(EN)) if (!needed.has(s)) problems.push(`使われていない訳: ${s}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const html = mapHtml(await read('index.html'), (s) => EN[s])
  .replace('<html lang="ja">', '<html lang="en">')
  // 日本語版だけに要る、最初の言語の振り分けを外す。
  .replace(/\n\s*<script src="\.\/lang\.js"><\/script>/, '')
  // 検索と共有のための情報を、英語版の URL と画像に替える。
  .replace(/(rel="canonical" href|og:url" content)="__SITE_URL__\/"/g, '$1="__SITE_URL__/en/"')
  .replace('content="ja_JP"', 'content="en_US"')
  .replace('/og-ja.png', '/og-en.png')
  .replaceAll('href="./en/"', 'href="@@EN"')
  .replaceAll('href="./"', 'href="../"')
  .replaceAll('href="@@EN"', 'href="./"')
  .replace(/(href|src)="\.\/(favicon\.svg|apple-touch-icon\.png|styles\.css|app\.js)"/g, '$1="../$2"')
  .replace('lang="en">English', 'lang="en" aria-current="true">English')
  .replace('lang="ja" aria-current="true">', 'lang="ja">');

await mkdir(new URL('../en/', import.meta.url), { recursive: true });
await writeFile(new URL('../en/index.html', import.meta.url), html);
console.log(`en/index.html を作りました（訳 ${needed.size} 文）`);
