/* ---------- 新着ニュース（日本語のフィードから見出しと要約を取得） ---------- */
/* ローカルの server.mjs と公開用の sites/worker.mjs から使う。 */

export const NEWS_TTL_MS = 5 * 60 * 1000;
// 取得に失敗したあと、次に取りに行くまでの間隔。止まっている取得元を毎回待たないようにする。
const RETRY_MS = 60 * 1000;
// 注目の1本と、横5列の一覧3段（15本）で16本。一覧を空きなく埋める。
const NEWS_LIMIT = 16;

// 取得元。概要文が入っている Bing ニュースと日本語メディアのフィードを使う。
const BING_FEED_URLS = ['Solana', 'ソラナ', 'Solana ソラナ'].map(
  (q) => `https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=RSS&setlang=ja&cc=jp`,
);
const EXTRA_FEEDS = [
  { url: 'https://coinpost.jp/?feed=rss2', source: 'CoinPost' },
  { url: 'https://www.neweconomy.jp/feed', source: 'あたらしい経済' },
];

const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
// 日付が壊れた記事が先頭に居座らないように、1日より先の日付は載せない。
const MAX_FUTURE_MS = 24 * 60 * 60 * 1000;
const SOLANA_KEYWORD = /solana|ソラナ|\$SOL|\bSOL\b/i;
const SUMMARY_LENGTH = 140;
const REQUEST_HEADERS = { 'user-agent': 'Mozilla/5.0 (compatible; SolanaInfoJP/1.0)' };

// 見出しの言葉から、ニュースの絞り込み用の分類を決める。
const NEWS_CATEGORY_RULES = [
  ['アップグレード', /耐量子|ポスト量子|量子|アップグレード|Alpenglow|Firedancer|Agave|メインネット|プロトコル|バリデーター|インフレ|Ed25519|署名|投票/],
  ['決済・機関', /決済|銀行|ステーブルコイン|トークン化|ファンド|ETF|機関|規制|提携|BlackRock|VanEck|Circle|PayPal|Visa|Mastercard|証券|大手|格付け/],
  ['開発者', /開発|SDK|RPC|ERPC|API|テスト|Devnet|ハッカソン|ツール|コード|エンジニア|Validator/],
  ['プロダクト', /開始|ローンチ|公開|リリース|提供|新機能|ウォレット|アプリ|対応|発表/],
  ['マーケット', /価格|相場|時価総額|上昇|下落|高値|安値|取引高|出来高|ミーム|\$SOL|市場|買い|売り/],
];

function categorize(title) {
  for (const [name, pattern] of NEWS_CATEGORY_RULES) {
    if (pattern.test(title)) return name;
  }
  return 'エコシステム';
}

// 範囲外の文字番号は例外になり、フィード全体が読めなくなるので、空にする。
function codePoint(n) {
  return n <= 0x10ffff ? String.fromCodePoint(n) : '';
}

function decodeXml(text) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => codePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => codePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();
}

function xmlTag(block, name) {
  const tag = name.replace(/[^\w-]/g, '\\$&');
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? m[1] : '';
}

// HTML のタグを除いて、要約用のただの文章にする。
function plainText(html) {
  return decodeXml(
    html
      // 先に CDATA の囲みを外す。タグと一緒に消すと、末尾の ]]> が要約に残る。
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function summarize(html) {
  const text = plainText(html);
  if (text.length <= SUMMARY_LENGTH) return text;
  const cut = text.slice(0, SUMMARY_LENGTH);
  const end = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('．'), cut.lastIndexOf('！'), cut.lastIndexOf('？'));
  return end >= 60 ? cut.slice(0, end + 1) : `${cut}…`;
}

function firstImage(html) {
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? decodeXml(m[1]) : '';
}

function makeItem({ title, url, source, pub, summary, image = '' }) {
  if (!title || !/^https?:\/\//i.test(url)) return null;
  if (/\p{Extended_Pictographic}/u.test(title)) return null;
  if (!SOLANA_KEYWORD.test(title)) return null;

  const time = new Date(pub);
  if (Number.isNaN(time.getTime())) return null;
  if (Date.now() - time.getTime() > MAX_AGE_MS) return null;
  if (time.getTime() - Date.now() > MAX_FUTURE_MS) return null;

  const jst = new Date(time.getTime() + 9 * 60 * 60 * 1000);
  const cleanSummary = summarize(summary || '');
  return {
    title: title.replace(/\s+/g, ' ').trim(),
    url,
    source: source || 'ニュース',
    category: categorize(title),
    summary: cleanSummary,
    image: /^https?:\/\//.test(image) ? image.replace(/^http:/, 'https:') : '',
    date: jst.toISOString().slice(0, 10),
    time: jst.toISOString().slice(11, 16),
    publishedAt: time.toISOString(),
  };
}

function parseFeed(xml, readFields) {
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  return blocks.map((block) => makeItem(readFields(block))).filter(Boolean);
}

// Bing のリンクは転送用なので、元記事の URL を取り出す。
function bingArticleUrl(link) {
  const m = link.match(/[?&]url=([^&]+)/);
  if (!m) return link;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return link;
  }
}

function parseBingNews(xml) {
  return parseFeed(xml, (block) => ({
    title: decodeXml(xmlTag(block, 'title')),
    url: bingArticleUrl(decodeXml(xmlTag(block, 'link'))),
    source: decodeXml(xmlTag(block, 'News:Source')),
    pub: xmlTag(block, 'pubDate'),
    summary: xmlTag(block, 'description'),
    image: decodeXml(xmlTag(block, 'News:Image')),
  }));
}

function parseSimpleFeed(xml, source) {
  return parseFeed(xml, (block) => {
    const description = xmlTag(block, 'description');
    const enclosure = xmlTag(block, 'enclosure');
    const enclosureUrl = (enclosure.match(/url=["']([^"']+)["']/i) || [])[1] || '';
    return {
      title: decodeXml(xmlTag(block, 'title')),
      url: decodeXml(xmlTag(block, 'link')),
      source,
      pub: xmlTag(block, 'pubDate') || xmlTag(block, 'dc:date'),
      summary: description,
      image: firstImage(description) || enclosureUrl,
    };
  });
}

function newestFirst(lists) {
  const seen = new Set();
  const items = lists
    .flat()
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1))
    .filter((it) => {
      const key = it.title.replace(/\s+/g, '').toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, NEWS_LIMIT);

  // 同じ画像が複数の記事にあるときは、媒体のロゴなどなので表示しない。
  const imageCount = new Map();
  for (const it of items) {
    if (it.image) imageCount.set(it.image, (imageCount.get(it.image) || 0) + 1);
  }
  for (const it of items) {
    if (it.image && imageCount.get(it.image) > 1) it.image = '';
  }
  return items;
}

async function fetchText(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: REQUEST_HEADERS });
    if (!res.ok) throw new Error(`feed status ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchNews() {
  const feeds = [
    ...BING_FEED_URLS.map((url) => fetchText(url).then(parseBingNews)),
    ...EXTRA_FEEDS.map((f) => fetchText(f.url).then((xml) => parseSimpleFeed(xml, f.source))),
  ];
  const settled = await Promise.allSettled(feeds);
  const lists = settled.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  const items = newestFirst(lists);
  if (!items.length) throw new Error('no news available');
  return items;
}

let newsCache = { at: 0, items: [] };
let newsFailedAt = 0;
let newsPending = null;

function newsPayload(stale) {
  const payload = { ok: true, updatedAt: new Date(newsCache.at).toISOString(), items: newsCache.items };
  return stale ? { ...payload, stale: true } : payload;
}

// 取得できないときは、前回の結果があればそれを返す
function lastNews() {
  return newsCache.at ? newsPayload(true) : { ok: false, updatedAt: null, items: [] };
}

export async function getNews() {
  if (newsCache.at && Date.now() - newsCache.at < NEWS_TTL_MS) return newsPayload();
  if (newsFailedAt && Date.now() - newsFailedAt < RETRY_MS) return lastNews();

  if (!newsPending) {
    newsPending = fetchNews()
      .then((items) => {
        newsCache = { at: Date.now(), items };
        newsFailedAt = 0;
        return items;
      })
      .catch((error) => {
        newsFailedAt = Date.now();
        throw error;
      })
      .finally(() => {
        newsPending = null;
      });
  }

  try {
    await newsPending;
    return newsPayload();
  } catch {
    return lastNews();
  }
}
