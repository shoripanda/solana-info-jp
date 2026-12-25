/* ---------- 新着ニュース（日本語と英語、それぞれの出典から見出しと要約を取得） ---------- */
/* ローカルの server.mjs と公開用の sites/worker.mjs から使う。 */

export const NEWS_TTL_MS = 5 * 60 * 1000;
// 取得に失敗したあと、次に取りに行くまでの間隔。止まっている取得元を毎回待たないようにする。
const RETRY_MS = 60 * 1000;
// 注目の1本と、横5列の一覧3段（15本）で16本。一覧を空きなく埋める。
const NEWS_LIMIT = 16;

// 取得元。概要文が入っている Bing ニュースと日本語メディアのフィードを使う。
// 英語版の見出しは訳したものではなく、英語の記事から別に集める。
const bing = (locale) => (q) =>
  `https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=RSS&${locale}`;
const FEEDS = {
  ja: {
    bing: ['Solana', 'ソラナ', 'Solana ソラナ'].map(bing('setlang=ja&cc=jp')),
    extra: [
      { url: 'https://coinpost.jp/?feed=rss2', source: 'CoinPost' },
      { url: 'https://www.neweconomy.jp/feed', source: 'あたらしい経済' },
    ],
  },
  en: {
    bing: ['Solana', 'Solana Foundation', 'Solana network', 'Solana stablecoin', 'Solana developers'].map(
      bing('setlang=en&cc=us'),
    ),
    extra: [],
  },
};
// 価格の見通しは載せない方針なので、英語の記事に多い予想・煽りの見出しは除く。
const PRICE_TALK =
  /price (?:prediction|forecast|analysis|target|outlook)|presale|\b(?:could|will|can|may|might)\b.{0,40}(?:\$\s?\d|\d+x\b|rally|surge|crash|soar)|\b(?:next|best) .{0,20}\b(?:crypto|coin|altcoin)s? to buy|\?\s*$/i;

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

const NEWS_CATEGORY_RULES_EN = [
  ['Upgrades', /quantum|upgrade|Alpenglow|Firedancer|Agave|mainnet|protocol change|validator|inflation|consensus|governance|\bSIMD/i],
  ['Payments and institutions', /payment|\bbank|stablecoin|tokeni[sz]|\bfunds?\b|\bETFs?\b|institution|regulat|partner|BlackRock|VanEck|Circle|PayPal|Visa|Mastercard|securities|rating|\bMOU\b/i],
  ['Developers', /developer|\bSDK\b|\bRPC\b|\bAPI\b|testnet|devnet|hackathon|\btools?\b|\bcode\b|engineer/i],
  ['Products', /launch|release|unveil|introduc|debut|wallet|\bapps?\b|goes live|rolls? out/i],
  ['Markets', /price|market|\btrad(?:e|er|ing)|rall(?:y|ies)|\bfalls?\b|\bdrops?\b|volume|memecoin|meme coin|inflow|outflow|\$SOL/i],
];

function categorize(title, lang) {
  const en = lang === 'en';
  for (const [name, pattern] of en ? NEWS_CATEGORY_RULES_EN : NEWS_CATEGORY_RULES) {
    if (pattern.test(title)) return name;
  }
  return en ? 'Ecosystem' : 'エコシステム';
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
  // 配信元の決まり文句は、記事の内容ではないので外す。
  const text = plainText(html).replace(/^要約は\s*AI\s*生成[^。]*。\s*/, '');
  if (text.length <= SUMMARY_LENGTH) return text;
  const cut = text.slice(0, SUMMARY_LENGTH);
  const end = Math.max(...['。', '．', '！', '？', '. ', '! ', '? '].map((mark) => cut.lastIndexOf(mark)));
  if (end >= 60) return cut.slice(0, end + 1);
  // 英語は単語の途中で切らない。
  const space = cut.lastIndexOf(' ');
  return `${space > SUMMARY_LENGTH - 20 ? cut.slice(0, space) : cut}…`;
}

function makeItem({ title, url, source, pub, summary }, lang) {
  if (!title || !/^https?:\/\//i.test(url)) return null;
  if (/\p{Extended_Pictographic}/u.test(title)) return null;
  if (!SOLANA_KEYWORD.test(title)) return null;
  // 日本語版に、ほかの言語の記事を混ぜない。
  if (lang === 'ja' && !/[ぁ-んァ-ヶ一-龠]/.test(title)) return null;
  if (lang === 'en' && (PRICE_TALK.test(title) || !/^[\x20-\x7e\u2010-\u203a\u20ac\u00a0-\u00ff]+$/.test(title))) return null;

  const time = new Date(pub);
  if (Number.isNaN(time.getTime())) return null;
  if (Date.now() - time.getTime() > MAX_AGE_MS) return null;
  if (time.getTime() - Date.now() > MAX_FUTURE_MS) return null;

  const jst = new Date(time.getTime() + 9 * 60 * 60 * 1000);
  const cleanSummary = summarize(summary || '');
  return {
    title: title.replace(/\s+/g, ' ').trim(),
    url,
    source: source || (lang === 'en' ? 'News' : 'ニュース'),
    category: categorize(title, lang),
    summary: cleanSummary,
    date: jst.toISOString().slice(0, 10),
    time: jst.toISOString().slice(11, 16),
    publishedAt: time.toISOString(),
  };
}

function parseFeed(xml, readFields, lang) {
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  return blocks.map((block) => makeItem(readFields(block), lang)).filter(Boolean);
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

function parseBingNews(xml, lang) {
  return parseFeed(xml, (block) => ({
    title: decodeXml(xmlTag(block, 'title')),
    url: bingArticleUrl(decodeXml(xmlTag(block, 'link'))),
    source: decodeXml(xmlTag(block, 'News:Source')),
    pub: xmlTag(block, 'pubDate'),
    summary: xmlTag(block, 'description'),
  }), lang);
}

function parseSimpleFeed(xml, source, lang) {
  return parseFeed(xml, (block) => {
    return {
      title: decodeXml(xmlTag(block, 'title')),
      url: decodeXml(xmlTag(block, 'link')),
      source,
      pub: xmlTag(block, 'pubDate') || xmlTag(block, 'dc:date'),
      summary: xmlTag(block, 'description'),
    };
  }, lang);
}

function newestFirst(lists) {
  const seen = new Set();
  return lists
    .flat()
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1))
    .filter((it) => {
      const key = it.title.replace(/\s+/g, '').toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, NEWS_LIMIT);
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

async function fetchNews(lang) {
  const feeds = [
    ...FEEDS[lang].bing.map((url) => fetchText(url).then((xml) => parseBingNews(xml, lang))),
    ...FEEDS[lang].extra.map((f) => fetchText(f.url).then((xml) => parseSimpleFeed(xml, f.source, lang))),
  ];
  const settled = await Promise.allSettled(feeds);
  const lists = settled.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  const items = newestFirst(lists);
  if (!items.length) throw new Error('no news available');
  return items;
}

// 言語ごとに、前回の結果と失敗した時刻を持つ。
const state = {
  ja: { at: 0, items: [], failedAt: 0, pending: null },
  en: { at: 0, items: [], failedAt: 0, pending: null },
};

function newsPayload(s, stale) {
  const payload = { ok: true, updatedAt: new Date(s.at).toISOString(), items: s.items };
  return stale ? { ...payload, stale: true } : payload;
}

// 取得できないときは、前回の結果があればそれを返す
function lastNews(s) {
  return s.at ? newsPayload(s, true) : { ok: false, updatedAt: null, items: [] };
}

export async function getNews(language) {
  const lang = language === 'en' ? 'en' : 'ja';
  const s = state[lang];
  if (s.at && Date.now() - s.at < NEWS_TTL_MS) return newsPayload(s);
  if (s.failedAt && Date.now() - s.failedAt < RETRY_MS) return lastNews(s);

  if (!s.pending) {
    s.pending = fetchNews(lang)
      .then((items) => {
        s.at = Date.now();
        s.items = items;
        s.failedAt = 0;
      })
      .catch((error) => {
        s.failedAt = Date.now();
        throw error;
      })
      .finally(() => {
        s.pending = null;
      });
  }

  try {
    await s.pending;
    return newsPayload(s);
  } catch {
    return lastNews(s);
  }
}
