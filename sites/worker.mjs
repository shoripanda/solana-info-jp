import { getNews } from './news.mjs';
import { getUpdates } from './updates.mjs';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/news') {
      return json(await getNews());
    }
    if (pathname === '/api/updates') {
      return json(await getUpdates());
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
