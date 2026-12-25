import { getNews } from './news.mjs';
import { getUpdates } from './updates.mjs';

// AI エージェント向けのテキスト。配信する URL に合わせて __SITE_URL__ を置き換える。
const AGENT_FILES = new Set(['/llms.txt', '/AGENTS.md']);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (pathname === '/en') {
      return Response.redirect(`${url.origin}/en/`, 301);
    }
    if (pathname === '/api/news') {
      return json(await getNews(url.searchParams.get('lang')));
    }
    if (pathname === '/api/updates') {
      return json(await getUpdates());
    }
    if (AGENT_FILES.has(pathname)) {
      const asset = await env.ASSETS.fetch(request);
      if (!asset.ok) return asset;
      const text = (await asset.text()).replaceAll('__SITE_URL__', url.origin);
      return new Response(text, {
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'public, max-age=0, must-revalidate',
        },
      });
    }
    return env.ASSETS.fetch(request);
  },
};

function json(payload) {
  return new Response(JSON.stringify(payload), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}
