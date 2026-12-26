/* ---------- ニュース（各媒体の RSS から見出しを集め、注目度の順に並べる） ---------- */
/* ローカルの server.mjs と公開用の sites/worker.mjs から使う。 */

import { limitPerSource, rankStories } from './trends.mjs';
import { NEWS_JA } from './news-ja.js';

export const NEWS_TTL_MS = 10 * 60 * 1000;
// 取得に失敗したあと、次に取りに行くまでの間隔。止まっている取得元を毎回待たないようにする。
const RETRY_MS = 60 * 1000;
// 注目の1本と、一覧の15本で16本。
const NEWS_LIMIT = 16;
const MAX_PER_SOURCE = 4;

// 取得元は、各媒体が自分で配っている RSS だけにする。
// 検索サイトの RSS（Bing・Google）と、規約で商用利用や自動収集を禁じている媒体
// （CoinDesk・Cointelegraph・CryptoSlate・BitTimes）は使わない。
const FEEDS = {
  ja: [
    ['https://coinpost.jp/?feed=rss2', 'CoinPost'],
    ['https://www.neweconomy.jp/feed', 'あたらしい経済'],
    ['https://crypto-times.jp/feed/', 'CRYPTO TIMES'],
    ['https://jinacoin.ne.jp/feed/', 'JinaCoin'],
    ['https://jp.beincrypto.com/feed/', 'BeInCrypto Japan'],
  ],
  en: [
    ['https://solanafloor.com/rss', 'SolanaFloor'],
    ['https://www.helius.dev/blog/rss.xml', 'Helius'],
    ['https://www.theblock.co/rss.xml', 'The Block'],
    ['https://decrypt.co/feed', 'Decrypt'],
    ['https://blockworks.co/feed', 'Blockworks'],
    ['https://www.dlnews.com/arc/outboundfeeds/rss/', 'DL News'],
    ['https://thedefiant.io/api/feed', 'The Defiant'],
    ['https://crypto.news/tag/solana/feed/', 'crypto.news'],
    ['https://cryptopotato.com/feed/', 'CryptoPotato'],
    ['https://bitcoinist.com/tag/solana/feed/', 'Bitcoinist'],
    ['https://ambcrypto.com/feed/', 'AMBCrypto'],
    ['https://beincrypto.com/feed/', 'BeInCrypto'],
    ['https://financefeeds.com/feed/', 'FinanceFeeds'],
    ['https://u.today/rss', 'U.Today'],
    ['https://cryptonews.com/news/feed/', 'Cryptonews'],
    ['https://cryptoticker.io/en/feed/', 'CryptoTicker'],
  ],
};
// 価格の見通しは載せない方針なので、英語の記事に多い予想・煽りの見出しは除く。
const PRICE_TALK =
  /price (?:prediction|forecast|analysis|target|outlook)|presale|\b(?:could|will|can|may|might)\b.{0,40}(?:\$\s?\d|\d+x\b|rally|surge|crash|soar)|\b(?:next|best) .{0,20}\b(?:crypto|coin|altcoin)s? to buy|\?\s*$|\bpredicts?\b|^(?:top )?\d+ (?:top|best)\b|^top \d+\b|\bprice (?:climbs|slips|falls|drops|jumps|rises|holds|eyes|tests|breaks)/i;

const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
// 日付が壊れた記事が先頭に居座らないように、1日より先の日付は載せない。
const MAX_FUTURE_MS = 24 * 60 * 60 * 1000;
const SOLANA_KEYWORD = /solana|ソラナ|\$SOL|\bSOL\b/i;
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

function categoryInJapanese(name) {
  const i = NEWS_CATEGORY_RULES_EN.findIndex(([en]) => en === name);
  return i < 0 ? 'エコシステム' : NEWS_CATEGORY_RULES[i][0];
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

function makeItem({ title, url, source, pub }, lang) {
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
  return {
    title: title.replace(/\s+/g, ' ').trim(),
    url,
    source,
    category: categorize(title, lang),
    date: jst.toISOString().slice(0, 10),
    time: jst.toISOString().slice(11, 16),
    publishedAt: time.toISOString(),
  };
}

// 配信元の説明文は写さない。見出し・リンク・媒体名・時刻だけを使う。
function parseFeed(xml, source, lang) {
  const blocks = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/g) || [];
  return blocks
    .map((block) =>
      makeItem(
        {
          title: decodeXml(decodeXml(xmlTag(block, 'title'))),
          url: decodeXml(xmlTag(block, 'link')),
          source,
          pub: decodeXml(xmlTag(block, 'pubDate') || xmlTag(block, 'dc:date')),
        },
        lang,
      ),
    )
    .filter(Boolean);
}

function uniqueByUrl(items) {
  const seen = new Set();
  return items.filter((it) => !seen.has(it.url) && seen.add(it.url));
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

// 英語の記事を日本語版に出すときの形。訳がまだない見出しは、英語のまま出す。
function forJapanese(story) {
  return {
    ...story,
    title: NEWS_JA[story.url] || story.title,
    category: categoryInJapanese(story.category),
    foreign: true,
  };
}

// 媒体ごとの前回の結果。1つの取得元が一時的に落ちても、順位が大きく変わらないようにする。
const lastFeed = new Map();

async function readFeed(url, source, lang) {
  try {
    const xml = await fetchText(url);
    if (!/<(?:rss|rdf:RDF|channel)\b/i.test(xml)) throw new Error('not a feed');
    const items = parseFeed(xml, source, lang);
    lastFeed.set(url, items);
    return { items, failed: false };
  } catch {
    return { items: lastFeed.get(url) || [], failed: true };
  }
}

async function fetchNews(lang) {
  const lists = await Promise.all(FEEDS[lang].map(([url, source]) => readFeed(url, source, lang)));
  if (lists.every((list) => list.failed)) throw new Error('no feed available');
  const items = uniqueByUrl(lists.flatMap((list) => list.items));
  let stories = rankStories(items);
  if (lang === 'ja') {
    // 日本語の記事だけでは少ないので、世界の記事と合わせて並べる。
    const world = await getNews('en');
    stories = [...stories, ...world.items.map(forJapanese)].sort((a, b) => b.score - a.score);
  }
  const top = limitPerSource(stories, NEWS_LIMIT, MAX_PER_SOURCE);
  if (!top.length) throw new Error('no news available');
  return top;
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
