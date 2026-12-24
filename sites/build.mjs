// 公開用の静的ファイルを sites/assets にコピーする。
import { copyFile, cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, '..');
const out = join(here, 'assets');
const files = ['index.html', 'styles.css', 'app.js', 'art.js', 'data.js', 'favicon.svg', 'llms.txt', 'AGENTS.md'];
const dirs = ['img'];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const name of files) {
  await copyFile(join(root, name), join(out, name));
}
for (const name of dirs) {
  await cp(join(root, name), join(out, name), { recursive: true });
}

console.log(`Copied ${files.length} files and ${dirs.join(', ')} to ${out}`);
