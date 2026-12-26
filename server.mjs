import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getNews } from './news.mjs';
import { getUpdates } from './updates.mjs';
import { TEMPLATED, siteHeaders } from './respond.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT) || 8000;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

createServer(async (req, res) => {
  const host = req.headers.host || `localhost:${port}`;
  const hostname = host.replace(/:\d+$/, '');
  for (const [name, value] of Object.entries(siteHeaders(hostname))) res.setHeader(name, value);
  try {
    const url = new URL(req.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === '/en') {
      res.writeHead(301, { location: '/en/' }).end();
      return;
    }

    if (pathname === '/api/news' || pathname === '/api/updates') {
      const payload = pathname === '/api/news' ? await getNews(url.searchParams.get('lang')) : await getUpdates();
      res.writeHead(200, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      });
      res.end(JSON.stringify(payload));
      return;
    }

    const rel = normalize(pathname.endsWith('/') ? `${pathname}index.html` : pathname).replace(/^([/\\])+/, '');
    const file = join(root, rel);
    // .git などの隠しファイルは配らない。
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || /(^|[/\\])\./.test(rel)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    const body = await readFile(file);
    let text = null;
    if (TEMPLATED.has(pathname)) {
      // 配信する URL に合わせて __SITE_URL__ を置き換える。
      const scheme = req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
      text = body.toString('utf8').replaceAll('__SITE_URL__', `${scheme}://${host}`);
    }
    res.writeHead(200, {
      'content-type': types[extname(file).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-cache',
    });
    res.end(text ?? body);
  } catch {
    const page = await readFile(join(root, '404.html')).catch(() => 'Not found');
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }).end(page);
  }
}).listen(port, '0.0.0.0', () => {
  console.log(`Solana Info JP: http://localhost:${port}`);
});
