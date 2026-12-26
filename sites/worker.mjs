import { getNews } from './news.mjs';
import { getUpdates } from './updates.mjs';
import { TEMPLATED, siteHeaders } from './respond.mjs';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const response = await route(request, env, url);
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(siteHeaders(url.hostname))) headers.set(name, value);
    return new Response(response.body, { status: response.status, headers });
  },
};

async function route(request, env, url) {
  const { pathname } = url;
  if (pathname === '/en') {
    return new Response(null, { status: 301, headers: { location: `${url.origin}/en/` } });
  }
  if (pathname === '/api/news') return json(await getNews(url.searchParams.get('lang')));
  if (pathname === '/api/updates') return json(await getUpdates());

  // 書き換えるファイルは、古い内容の「変更なし（304）」を返さないように、条件なしで取りにいく。
  const asset = await env.ASSETS.fetch(TEMPLATED.has(pathname) ? new Request(url) : request);
  // 無いファイルの代わりに先頭のページが返ることがある。そのときは 404 にする。
  const isHtml = (asset.headers.get('content-type') || '').includes('text/html');
  const missing = asset.status === 404 || (asset.ok && isHtml && !TEMPLATED.has(pathname));
  if (missing) return notFound(env, url);
  if (!asset.ok || !TEMPLATED.has(pathname)) return asset;

  const text = (await asset.text()).replaceAll('__SITE_URL__', url.origin);
  return new Response(text, {
    headers: {
      // Markdown は、ダウンロードにならないように文字として返す。
      'content-type': isHtml || pathname.endsWith('.xml') ? asset.headers.get('content-type') : 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=0, must-revalidate',
    },
  });
}

async function notFound(env, url) {
  const page = await env.ASSETS.fetch(new Request(new URL('/404.html', url)));
  return new Response(page.ok ? page.body : 'Not found', {
    status: 404,
    headers: { 'content-type': page.ok ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8' },
  });
}

function json(payload) {
  return new Response(JSON.stringify(payload), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}
