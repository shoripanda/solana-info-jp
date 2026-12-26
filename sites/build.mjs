// 公開用の静的ファイルを sites/assets にコピーする。
import { copyFile, cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, '..');
const out = join(here, 'assets');
const files = ['index.html', 'styles.css', 'app.js', 'art.js', 'shapes.js', 'i18n.js', 'en.js', 'data.js', 'favicon.svg', 'llms.txt', 'AGENTS.md', 'THIRD_PARTY.md', 'lang.js', 'robots.txt', 'sitemap.xml', '404.html', 'og-ja.png', 'og-en.png', 'apple-touch-icon.png'];
const dirs = ['en'];

// 英語版のページを、日本語版と対訳表から作り直す。
await import('./build-en.mjs');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const name of files) {
  await copyFile(join(root, name), join(out, name));
}
for (const name of dirs) {
  await cp(join(root, name), join(out, name), { recursive: true });
}

console.log(`Copied ${files.length} files and ${dirs.join(', ')} to ${out}`);
