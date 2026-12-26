// 公開してよい状態かを確かめる。1つでも残っていれば、一覧を出して不合格にする。
import { access, readFile } from 'node:fs/promises';
import { OPERATOR } from '../data.js';

const root = new URL('../', import.meta.url);
const read = (name) => readFile(new URL(name, root), 'utf8');
const problems = [];

// 運営者が決めること
for (const line of (await read('PUBLISH.md')).split('\n')) {
  const m = line.match(/^- \[ \] \*\*(.+?)\*\*/);
  if (m) problems.push(`未決定: ${m[1]}（PUBLISH.md）`);
}
if (OPERATOR.rows.some((row) => row.value === '準備中')) problems.push('運営者情報に「準備中」が残っている（data.js）');

// Worker が読み込むファイルが、すべて manifest.json にあるか
const manifest = JSON.parse(await read('sites/manifest.json'));
const modules = new Map(manifest.modules.map((m) => [m.name, new URL(m.path, new URL('sites/', root))]));
for (const [name, url] of modules) {
  const code = await readFile(url, 'utf8').catch(() => null);
  if (code === null) {
    problems.push(`manifest.json のファイルが無い: ${name}`);
    continue;
  }
  for (const m of code.matchAll(/(?:from|import)\s+'\.\/([^']+)'/g)) {
    if (!modules.has(m[1])) problems.push(`manifest.json に無い: ${m[1]}（${name} が読み込む）`);
  }
}

// 公開用のファイルがそろい、元のファイルと同じか
for (const name of ['index.html', 'en/index.html', 'app.js', 'data.js', 'en.js', 'styles.css', '404.html', 'robots.txt', 'sitemap.xml', 'og-ja.png', 'og-en.png']) {
  const built = await readFile(new URL(`sites/assets/${name}`, root)).catch(() => null);
  if (!built) problems.push(`公開用のファイルが無い: ${name}（npm run build:sites）`);
  else if (!built.equals(await readFile(new URL(name, root)))) problems.push(`公開用のファイルが古い: ${name}（npm run build:sites）`);
}

// HTML が読み込むファイルが、公開用のフォルダにあるか
for (const page of ['index.html', 'en/index.html']) {
  const base = new URL(`sites/assets/${page}`, root);
  const html = await readFile(base, 'utf8').catch(() => '');
  for (const m of html.matchAll(/(?:src|href)="(\.{1,2}\/[^"#]+\.\w+)"/g)) {
    await access(new URL(m[1], base)).catch(() => problems.push(`${page} が読み込む ${m[1]} が無い`));
  }
}

if (problems.length) {
  console.error(`公開の前に ${problems.length} 件残っています。\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('公開の準備ができています。');
