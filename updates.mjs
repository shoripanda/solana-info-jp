/* ---------- 各セクションの自動更新データ ---------- */
/* ローカルの server.mjs と公開用の sites/worker.mjs から使う。 */
/* スキル・MCP: GitHub 検索 / ハッカソン: hackathons.solana.com / */
/* 新着プロダクト: フィード / 話題のトークン: GeckoTerminal / */
/* チェーンの指標: DefiLlama と status.solana.com / 開発の動き: GitHub */

import { PRODUCTS, SIMD_NOTES } from './data.js';

const REQUEST_HEADERS = { 'user-agent': 'Mozilla/5.0 (compatible; SolanaInfoJP/1.0)' };
const TTL = {
  skills: 30 * 60 * 1000,
  hackathons: 10 * 60 * 1000,
  products: 10 * 60 * 1000,
  trending: 5 * 60 * 1000,
  chain: 15 * 60 * 1000,
  dev: 30 * 60 * 1000,
};

// 取得に失敗したあと、次に取りに行くまでの間隔。止まっている取得元を毎回待たないようにする。
const RETRY_MS = 60 * 1000;
// 1つの欄を待つ上限。遅い取得元があっても、ほかの欄の表示を止めない。
const SECTION_TIMEOUT_MS = 12 * 1000;

const cache = {};
const failedAt = {};

// 欄ごとの結果。updatedAt は、その内容を実際に取得できた時刻（予備のデータや空のときは null）。
function section(items, { at = 0, stale = false, snapshotDate = '' } = {}) {
  const info = { updatedAt: at ? new Date(at).toISOString() : null, stale };
  if (snapshotDate) info.snapshotDate = snapshotDate;
  return { items, info };
}

async function cached(key, loader, fallback = null, empty = []) {
  const hit = cache[key];
  if (hit && Date.now() - hit.at < TTL[key]) return section(hit.data, { at: hit.at });

  if (!failedAt[key] || Date.now() - failedAt[key] >= RETRY_MS) {
    let timer = null;
    try {
      const load = loader().then((data) => {
        // 上限を過ぎてから届いた結果も、次の表示で使えるように残す。
        cache[key] = { at: Date.now(), data };
        delete failedAt[key];
      });
      const limit = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('section timeout')), SECTION_TIMEOUT_MS);
      });
      await Promise.race([load, limit]);
      return section(cache[key].data, { at: cache[key].at });
    } catch {
      failedAt[key] = Date.now();
    } finally {
      clearTimeout(timer);
    }
  }

  // 取得に失敗したときは、前回の結果を使う。無ければ予備のデータを使う。
  if (hit) return section(hit.data, { at: hit.at, stale: true });
  if (fallback) return section(fallback.items, { stale: true, snapshotDate: fallback.date });
  return section(empty, { stale: true });
}

async function fetchText(url, headers = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { ...REQUEST_HEADERS, ...headers } });
    if (!res.ok) throw new Error(`status ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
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

function plainText(html) {
  const text = String(html).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  return decodeXml(text.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function clip(text, max = 120) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('. '), cut.lastIndexOf(' '));
  return end > max * 0.5 ? `${cut.slice(0, end).trim()}…` : `${cut}…`;
}

// 1件ずつ変換する。形が壊れた項目だけを飛ばし、残りは使う。
function convertEach(list, convert) {
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    try {
      const item = convert(raw);
      if (item) out.push(item);
    } catch {
      /* 次の項目へ */
    }
  }
  return out;
}

function jstDate(value) {
  const t = new Date(value);
  if (Number.isNaN(t.getTime())) return '';
  return new Date(t.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/* ---------- スキル・MCP（GitHub 検索） ---------- */

// Solana に関係するリポジトリだけを残すための言葉。
const SOLANA_RELEVANT =
  /solana|\$sol\b|\bsol\b|\bspl\b|anchor|jupiter|raydium|pump\.?fun|bonk|helius|meteora|drift|kamino|phantom|backpack|magicblock|jito|orca|sanctum|birdeye|dexscreener|metaplex|token-2022|pinocchio|kora/i;

async function searchGithub(query, type, { minStars = 20, sort = 'stars', perPage = 15 } = {}) {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=${sort}&order=desc&per_page=${perPage}`;
  let res = null;
  // 一時的な制限（403 / 429）のときは、少し待って1回だけやり直す。
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, 1500));
    res = await fetch(url, {
      headers: { ...REQUEST_HEADERS, accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(9000),
    });
    if (res.ok || (res.status !== 403 && res.status !== 429)) break;
  }
  if (!res || !res.ok) throw new Error(`github status ${res ? res.status : 'error'}`);
  const data = await res.json();
  return convertEach(data.items, (r) => {
    if (r.archived || r.disabled || r.stargazers_count < minStars) return null;
    // 名前・説明・トピックのどれかに Solana 関連の言葉があるものだけにする。
    const text = `${r.full_name} ${r.description || ''} ${(r.topics || []).join(' ')}`;
    if (!SOLANA_RELEVANT.test(text)) return null;
    // 説明が空、または短すぎるものは中身が分からないので省く。
    if (!r.description || r.description.trim().length < 12) return null;
    // まとめサイト系の一覧リポジトリは、スキルや MCP 本体ではないので省く。
    if (/\bawesome\b|curated (map|list)|collection of|list of/i.test(`${r.full_name} ${r.description}`)) return null;
    // 名前か説明に MCP またはスキルの言葉があるものだけにする。
    if (!/\bmcp\b|model context protocol|skills?\b|skill\.md/i.test(`${r.full_name} ${r.description}`)) return null;

    const desc = r.description || '';
    const isMcp = /\bmcp\b|model context protocol/i.test(`${r.full_name} ${desc}`);
    const isSkill = /skills?\b|skill\.md/i.test(`${r.full_name} ${desc}`);
    // 中身に合わせて種類を決め直す。
    const kind = isMcp && !isSkill ? 'MCPサーバー' : isSkill && !isMcp ? 'スキル' : type;
    return {
      name: r.full_name,
      url: r.html_url,
      description: clip(desc, 100),
      stars: r.stargazers_count,
      language: r.language || '',
      topics: (r.topics || []).slice(0, 4),
      updatedAt: (r.pushed_at || '').slice(0, 10),
      type: kind,
    };
  });
}

// GitHub が一時的に使えないとき（キャッシュも無いとき）に出す予備の一覧。
// 下の日付に GitHub の検索結果から作ったもの。画面にも予備の一覧と日付を出す。
const SKILLS_SNAPSHOT_DATE = '2026-12-24';
const SKILLS_SNAPSHOT = [
  { name: 'solanabr/auditor-skill', url: 'https://github.com/solanabr/auditor-skill', description: 'Claude Code / agentic security skill for Solana programs and software. Full audit-firm lifecycle,…', stars: 70, language: 'Shell', topics: ['anchor-lang', 'audit-skill', 'claude-skills', 'defi-security'], updatedAt: '2026-12-24', type: 'スキル' },
  { name: 'chainstacklabs/pumpclaw', url: 'https://github.com/chainstacklabs/pumpclaw', description: 'Agent skill for trading on pump.fun and Raydium LaunchLab launchpads (letsbonk.fun, StonkFun)…', stars: 17, language: 'Shell', topics: ['agent-skills', 'ai-agents', 'bonkfun', 'claude-code'], updatedAt: '2026-12-24', type: 'スキル' },
  { name: 'solana-foundation/solana-dev-skill', url: 'https://github.com/solana-foundation/solana-dev-skill', description: 'Skills for agentic development on Solana', stars: 606, language: 'TypeScript', topics: ['claude', 'codex', 'skills-sh', 'solana'], updatedAt: '2026-12-23', type: 'スキル' },
  { name: 'blsssdsavip/ai-trading-desk', url: 'https://github.com/blsssdsavip/ai-trading-desk', description: 'A full AI trading desk on any model, in one repo: Grok Bots, open-source bots, MCP servers, skills,…', stars: 142, language: 'Python', topics: ['ai-agents', 'ai-trading', 'algorithmic-trading', 'awesome-list'], updatedAt: '2026-12-23', type: 'スキル' },
  { name: 'quicknode/solana-finance-claude-plugin', url: 'https://github.com/quicknode/solana-finance-claude-plugin', description: 'The Solana and Anchor Claude skill', stars: 108, language: '', topics: [], updatedAt: '2026-12-23', type: 'スキル' },
  { name: 'vybenetwork/solana-mcp-vybe', url: 'https://github.com/vybenetwork/solana-mcp-vybe', description: 'Public Solana MCP registry metadata for Vybe Solana API', stars: 3707, language: '', topics: ['claude', 'cursor', 'mcp', 'mcp-client'], updatedAt: '2026-12-17', type: 'MCPサーバー' },
  { name: 'solana-foundation/pay', url: 'https://github.com/solana-foundation/pay', description: 'Building blocks (CLI + MCP) for Agentic payments (x402, MPP).', stars: 1817, language: 'Rust', topics: [], updatedAt: '2026-12-23', type: 'MCPサーバー' },
  { name: 'GMGNAI/gmgn-skills', url: 'https://github.com/GMGNAI/gmgn-skills', description: 'GMGN OpenAPI skills for AI Agent — query tokens, wallets, and market data, and execute on-chain…', stars: 806, language: 'Python', topics: ['ai-agents', 'api', 'cli-tool', 'crypto'], updatedAt: '2026-12-16', type: 'スキル' },
  { name: 'YichengYang-Ethan/oracle3-prediction-market-agent', url: 'https://github.com/YichengYang-Ethan/oracle3-prediction-market-agent', description: 'Oracle3: open-source trading engine and MCP server for prediction markets. Finds fee-adjusted…', stars: 644, language: 'Python', topics: ['agentic-ai', 'ai-agents', 'algorithmic-trading', 'arbitrage'], updatedAt: '2026-12-22', type: 'MCPサーバー' },
  { name: 'nirholas/three.ws', url: 'https://github.com/nirholas/three.ws', description: 'Give your AI agent a 3D body: text or photo to rigged GLB avatars and 3D models through a free MCP…', stars: 312, language: 'JavaScript', topics: ['3d', '3d-generation', '3d-models', 'ai-agents'], updatedAt: '2026-12-23', type: 'MCPサーバー' },
  { name: 'bitget-wallet-ai-lab/bitget-wallet-skill', url: 'https://github.com/bitget-wallet-ai-lab/bitget-wallet-skill', description: 'AI agent skill for Bitget Wallet — token swap, cross-chain bridge, and gasless transactions via…', stars: 265, language: 'Python', topics: ['ai-agent', 'bitget-wallet', 'cross-chain', 'defi'], updatedAt: '2026-10-30', type: 'スキル' },
  { name: 'sendaifun/solana-new', url: 'https://github.com/sendaifun/solana-new', description: 'think. build. ship. tasteful & useful crypto apps. using a curated skills + knowledge base for AI…', stars: 183, language: 'TypeScript', topics: [], updatedAt: '2026-10-02', type: 'スキル' },
];

function dateDaysAgo(days) {
  return new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
}

function getSkills() {
  return cached(
    'skills',
    async () => {
      // 人気のものに加えて、最近作られた・最近更新されたリポジトリも探す。
      const activeSince = dateDaysAgo(14);
      const lists = await Promise.allSettled([
        searchGithub('solana mcp in:name,description,topics', 'MCPサーバー'),
        searchGithub('solana skill in:name,description,topics', 'スキル'),
        searchGithub(`solana mcp in:name,description,topics pushed:>${activeSince}`, 'MCPサーバー', {
          minStars: 10,
          sort: 'updated',
        }),
        searchGithub(`solana skill in:name,description,topics pushed:>${activeSince}`, 'スキル', {
          minStars: 10,
          sort: 'updated',
        }),
      ]);
      const freshMap = new Map();
      const popularMap = new Map();
      lists.forEach((r, i) => {
        if (r.status !== 'fulfilled') return;
        const target = i < 2 ? popularMap : freshMap;
        for (const item of r.value) {
          if (!target.has(item.url)) target.set(item.url, item);
        }
      });
      // 最近更新されたものを新しい順に、次にスター数の多い順に並べる。
      const fresh = [...freshMap.values()].sort(
        (a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0) || b.stars - a.stars,
      );
      const popular = [...popularMap.values()].sort((a, b) => b.stars - a.stars);
      const seen = new Set();
      const items = [];
      for (const item of [...fresh.slice(0, 5), ...popular, ...fresh]) {
        if (seen.has(item.url)) continue;
        seen.add(item.url);
        items.push(item);
        if (items.length >= 12) break;
      }
      // 取得できなかったときは例外にして、前回の結果か予備の一覧を使う。
      if (!items.length) throw new Error('no skills available');
      return items;
    },
    { items: SKILLS_SNAPSHOT, date: SKILLS_SNAPSHOT_DATE },
  );
}

/* ---------- ハッカソン（hackathons.solana.com） ---------- */

const HACKATHON_STATUS = {
  active: '開催中',
  judging: '審査中',
  scheduled: '予定',
  funding: 'スポンサー募集中',
  completed: '終了',
};

function isoDate(value) {
  if (typeof value !== 'string') return '';
  const date = value.startsWith('$D') ? value.slice(2) : value;
  return Number.isNaN(new Date(date).getTime()) ? '' : date;
}

function parseHackathonHtml(html) {
  const chunks = [...html.matchAll(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g)].map((m) =>
    m[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\'),
  );
  const text = chunks.join('\n');
  const found = [];
  let i = 0;
  while ((i = text.indexOf('{"id":"', i)) !== -1) {
    let depth = 0;
    let j = i;
    let inStr = false;
    let esc = false;
    for (; j < text.length; j += 1) {
      const ch = text[j];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === '\\') esc = true;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') inStr = true;
      else if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          j += 1;
          break;
        }
      }
    }
    try {
      const obj = JSON.parse(text.slice(i, j));
      if (obj.slug && obj.title && obj.status && !obj.hidden) found.push(obj);
    } catch {
      /* 次の候補へ */
    }
    i = j;
  }
  return found;
}

function getHackathons() {
  return cached('hackathons', async () => {
    const html = await fetchText('https://hackathons.solana.com/hackathons');
    const statusOrder = ['active', 'judging', 'scheduled', 'funding', 'completed'];
    const list = convertEach(parseHackathonHtml(html), (h) => {
      const prizes = Array.isArray(h.main_track_prizes) ? h.main_track_prizes : [];
      const prizeUsd = prizes.reduce((sum, p) => sum + (Number(p.amount_usdc) || 0), 0) / 100;
      const goalUsd = (Number(h.funding_goal) || 0) / 100;
      return {
        id: h.slug,
        title: h.title,
        url: `https://hackathons.solana.com/hackathons/${h.slug}`,
        status: h.status,
        statusLabel: HACKATHON_STATUS[h.status] || h.status,
        description: clip(plainText(h.description || ''), 120),
        start: isoDate(h.launch_date),
        deadline: isoDate(h.submission_deadline),
        image: h.banner_image_url
          ? h.banner_image_url.startsWith('http')
            ? h.banner_image_url
            : `https://hackathons.solana.com${h.banner_image_url}`
          : '',
        prizeUsd: prizeUsd > 0 ? prizeUsd : 0,
        goalUsd: prizeUsd > 0 ? 0 : goalUsd,
      };
    })
      .sort((a, b) => {
        const d = statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status);
        if (d !== 0) return d;
        return (b.start || '').localeCompare(a.start || '');
      })
      .slice(0, 8);
    if (!list.length) throw new Error('no hackathons available');
    return list;
  });
}

/* ---------- 新着プロダクト（SolanaFloor と Helius のフィード） ---------- */

const PRODUCT_FEEDS = [
  { url: 'https://solanafloor.com/rss', source: 'SolanaFloor' },
  { url: 'https://www.helius.dev/blog/rss.xml', source: 'Helius' },
];
const PRODUCT_KEYWORD =
  /launch|introduc|unveil|announc|debut|releas|new .{0,20}(app|protocol|wallet|tool|platform|product|feature)|ships|live on|公開|発表|始め|開始|リリース|ローンチ/i;
// プロダクトの発表ではない記事（ルール変更・アップグレード・レポートなど）を除く。
const PRODUCT_EXCLUDE =
  /hackathon|accelerator|winners|report|codex|roundup|newsletter|weekly|simd-|goes live|epoch|\bfees?\b|upgrade|validator|governance|exploit|lawsuit|price prediction|analysis|opinion|podcast|interview|recap/i;
const PRODUCT_MAX_AGE = 45 * 24 * 60 * 60 * 1000;

function firstImage(html) {
  const m = String(html).match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? decodeXml(m[1]) : '';
}

function parseFeedProducts(xml, source) {
  const blocks = xml.match(/<item>[\s\S]*?<\/item>|<entry>[\s\S]*?<\/entry>/g) || [];
  return blocks.map((b) => {
    const title = plainText((b.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || '');
    const link =
      decodeXml((b.match(/<link[^>]*href=["']([^"']+)["']/i) || [])[1] || '') ||
      decodeXml((b.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '');
    const pub = ((b.match(/<(?:pubDate|updated)>([\s\S]*?)<\/(?:pubDate|updated)>/) || [])[1] || '').trim();
    const description =
      (b.match(/<description>([\s\S]*?)<\/description>/) || [])[1] ||
      (b.match(/<summary[^>]*>([\s\S]*?)<\/summary>/) || [])[1] ||
      '';
    const mediaUrl = (b.match(/<media:content[^>]*url=["']([^"']+)["']/i) || [])[1] || '';
    const enclosure = (b.match(/<enclosure[^>]*url=["']([^"']+)["']/i) || [])[1] || '';
    const time = new Date(pub).getTime();
    return {
      title,
      url: link.trim(),
      source,
      summary: clip(plainText(description), 110),
      image: mediaUrl || enclosure || firstImage(description),
      publishedAt: Number.isNaN(time) ? '' : new Date(time).toISOString(),
    };
  });
}

function getProducts() {
  return cached('products', async () => {
    const settled = await Promise.allSettled(
      PRODUCT_FEEDS.map((f) => fetchText(f.url).then((xml) => parseFeedProducts(xml, f.source))),
    );
    const known = new Set(PRODUCTS.map((p) => p.url));
    const seen = new Set();
    const items = [];
    for (const r of settled) {
      if (r.status !== 'fulfilled') continue;
      for (const item of r.value) {
        if (!item.title || !/^https?:\/\//i.test(item.url)) continue;
        if (known.has(item.url) || seen.has(item.url)) continue;
        if (!PRODUCT_KEYWORD.test(item.title) || PRODUCT_EXCLUDE.test(item.title)) continue;
        if (!item.publishedAt) continue;
        const age = Date.now() - new Date(item.publishedAt).getTime();
        // 古い記事と、日付が壊れて1日より先になっている記事は載せない。
        if (age > PRODUCT_MAX_AGE || age < -24 * 60 * 60 * 1000) continue;
        seen.add(item.url);
        items.push({
          title: item.title,
          url: item.url,
          source: item.source,
          summary: item.summary,
          image: /^https?:\/\//.test(item.image) ? item.image.replace(/^http:/, 'https:') : '',
          date: jstDate(item.publishedAt),
          publishedAt: item.publishedAt,
        });
      }
    }
    if (!items.length) throw new Error('no products available');
    // 横4列の一覧2段（8件）にそろえる。
    return items.sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1)).slice(0, 8);
  });
}

/* ---------- 話題のトークン（GeckoTerminal の Solana トレンド） ---------- */

async function geckoTerminalTrending() {
  const text = await fetchText('https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?page=1', {
    accept: 'application/json',
  });
  const data = JSON.parse(text);
  return convertEach(data.data, (p) => {
    const a = p.attributes || {};
    const base =
      p.relationships && p.relationships.base_token && p.relationships.base_token.data
        ? p.relationships.base_token.data.id
        : '';
    const symbol = String(a.name || '').split(' / ')[0];
    return {
      symbol,
      pair: a.name || symbol,
      mint: String(base).startsWith('solana_') ? base.slice(7) : '',
      pool: a.address || '',
      image: '',
      priceUsd: Number(a.base_token_price_usd),
      change24: Number(a.price_change_percentage && a.price_change_percentage.h24),
      marketCapUsd: Number(a.fdv_usd) || Number(a.market_cap_usd) || 0,
      volume24: Number(a.volume_usd && a.volume_usd.h24) || 0,
      createdAt: a.pool_created_at || '',
    };
  })
    .filter((t) => t.symbol && Number.isFinite(t.priceUsd) && t.priceUsd > 0)
    .slice(0, 6);
}

// GeckoTerminal に接続できないときは DexScreener の新しいトークンを使う。
async function dexScreenerTrending() {
  const profilesText = await fetchText('https://api.dexscreener.com/token-profiles/latest/v1');
  const profiles = JSON.parse(profilesText);
  const solanaProfiles = (Array.isArray(profiles) ? profiles : [])
    .filter((p) => p && p.chainId === 'solana' && p.tokenAddress)
    .slice(0, 10);
  if (!solanaProfiles.length) return [];

  const addresses = solanaProfiles.map((p) => p.tokenAddress).join(',');
  const pairsText = await fetchText(`https://api.dexscreener.com/tokens/v1/solana/${addresses}`);
  const pairs = JSON.parse(pairsText);
  const best = new Map();
  for (const pair of Array.isArray(pairs) ? pairs : []) {
    const mint = pair && pair.baseToken && pair.baseToken.address;
    if (!mint) continue;
    const volume = Number(pair.volume && pair.volume.h24) || 0;
    const prev = best.get(mint);
    if (!prev || volume > (Number(prev.volume && prev.volume.h24) || 0)) best.set(mint, pair);
  }

  return convertEach(solanaProfiles, (profile) => {
    const pair = best.get(profile.tokenAddress);
    if (!pair) return null;
    const base = pair.baseToken || {};
    return {
      symbol: base.symbol || '',
      pair: `${base.symbol || ''} / ${(pair.quoteToken && pair.quoteToken.symbol) || ''}`,
      mint: base.address || profile.tokenAddress,
      pool: pair.pairAddress || '',
      image: (pair.info && pair.info.imageUrl) || profile.icon || '',
      priceUsd: Number(pair.priceUsd),
      change24: Number(pair.priceChange && pair.priceChange.h24),
      marketCapUsd: Number(pair.marketCap) || Number(pair.fdv) || 0,
      volume24: Number(pair.volume && pair.volume.h24) || 0,
      createdAt: Number.isFinite(pair.pairCreatedAt) ? new Date(pair.pairCreatedAt).toISOString() : '',
    };
  })
    .filter((t) => t.symbol && Number.isFinite(t.priceUsd) && t.priceUsd > 0)
    .slice(0, 6);
}

function getTrending() {
  return cached('trending', async () => {
    let list = [];
    try {
      list = await geckoTerminalTrending();
    } catch {
      /* DexScreener に切り替える */
    }
    if (!list.length) {
      try {
        list = await dexScreenerTrending();
      } catch {
        /* 次の試行へ */
      }
    }
    if (!list.length) {
      // 一時的に取れないだけのときは、前回の結果を使う。
      await new Promise((resolve) => setTimeout(resolve, 600));
      list = await dexScreenerTrending();
    }
    if (!list.length) throw new Error('no trending tokens');
    return list;
  });
}

/* ---------- チェーンの指標（DefiLlama と status.solana.com） ---------- */

async function fetchJson(url, headers = {}) {
  return JSON.parse(await fetchText(url, { accept: 'application/json', ...headers }));
}

const SERIES_DAYS = 30;

// 日ごとの値の並びから、いまの値・7日前との差・30日分の動きを作る。
function fromDaily(points) {
  const series = points.filter((v) => Number.isFinite(v) && v > 0).slice(-SERIES_DAYS);
  if (series.length < 8) throw new Error('series too short');
  const usd = series[series.length - 1];
  const weekAgo = series[series.length - 8];
  return { usd, change: (usd / weekAgo - 1) * 100, basis: 'week-ago', series };
}

// 1日の合計（取引高・手数料）。差は「直近7日の合計」と「その前の7日の合計」で比べる。
function fromOverview(data) {
  const usd = Number(data && data.total24h);
  if (!Number.isFinite(usd) || usd <= 0) throw new Error('no total');
  const change = Number(data.change_7dover7d);
  const chart = Array.isArray(data.totalDataChart) ? data.totalDataChart : [];
  const top = convertEach(data.protocols, (p) =>
    p.name && Number(p.total24h) > 0 ? { name: String(p.name), usd: Number(p.total24h) } : null,
  )
    .sort((a, b) => b.usd - a.usd)
    .slice(0, 3)
    .map((p) => p.name);
  return {
    usd,
    change: Number.isFinite(change) ? change : null,
    basis: 'week-over-week',
    series: convertEach(chart, (row) => (Number(row[1]) > 0 ? Number(row[1]) : null)).slice(-SERIES_DAYS),
    top,
  };
}

const STATUS_LABEL = {
  none: '障害の報告なし',
  minor: '一部に不具合の報告あり',
  major: '大きな障害の報告あり',
  critical: '重大な障害の報告あり',
  maintenance: 'メンテナンス中',
};

async function networkStatus() {
  const data = await fetchJson('https://status.solana.com/api/v2/summary.json');
  const indicator = String((data.status && data.status.indicator) || '');
  if (!STATUS_LABEL[indicator]) throw new Error('unknown status');
  return {
    indicator,
    label: STATUS_LABEL[indicator],
    incidents: convertEach(data.incidents, (i) =>
      i.name ? { name: String(i.name), url: /^https:\/\//.test(i.shortlink) ? i.shortlink : '' } : null,
    ).slice(0, 2),
  };
}

function getChain() {
  return cached(
    'chain',
    async () => {
      const llama = 'https://api.llama.fi';
      const overview = (kind) =>
        fetchJson(`${llama}/overview/${kind}/solana?excludeTotalDataChartBreakdown=true`).then(fromOverview);
      const [tvl, stables, dex, fees, status] = await Promise.allSettled([
        fetchJson(`${llama}/v2/historicalChainTvl/Solana`).then((rows) =>
          fromDaily(convertEach(rows, (r) => Number(r.tvl))),
        ),
        fetchJson('https://stablecoins.llama.fi/stablecoincharts/Solana').then((rows) =>
          fromDaily(convertEach(rows, (r) => Number(r.totalCirculatingUSD.peggedUSD))),
        ),
        overview('dexs'),
        overview('fees'),
        networkStatus(),
      ]);
      const value = (r) => (r.status === 'fulfilled' ? r.value : null);
      const chain = {
        tvl: value(tvl),
        stables: value(stables),
        dex: value(dex),
        fees: value(fees),
        status: value(status),
      };
      // 1つも取れなかったときは例外にして、前回の結果を使う。
      if (!Object.values(chain).some(Boolean)) throw new Error('no chain data');
      return chain;
    },
    null,
    null,
  );
}

/* ---------- 開発の動き（仕様の提案とバリデーターの新しい版） ---------- */

const GITHUB_HEADERS = { accept: 'application/vnd.github+json' };
const SIMD_REPO = 'solana-foundation/solana-improvement-documents';
const CLIENTS = [
  { name: 'Agave', repo: 'anza-xyz/agave' },
  { name: 'Firedancer', repo: 'firedancer-io/firedancer' },
];
const NEW_PROPOSAL_MS = 7 * 24 * 60 * 60 * 1000;

async function openProposals() {
  const pulls = await fetchJson(
    `https://api.github.com/repos/${SIMD_REPO}/pulls?state=open&sort=updated&direction=desc&per_page=30`,
    GITHUB_HEADERS,
  );
  return convertEach(pulls, (p) => {
    // 提案の番号が題名にあるものだけにする（依存ライブラリの更新などを除く）。
    const ids = String(p.title).match(/SIMD-\d{4}/g);
    if (!ids || p.draft || !/^https:\/\/github\.com\//.test(p.html_url)) return null;
    const created = new Date(p.created_at).getTime();
    const updated = new Date(p.updated_at).getTime();
    if (Number.isNaN(created) || Number.isNaN(updated)) return null;
    return {
      number: p.number,
      simd: ids[0],
      title: clip(String(p.title).replace(/\s+/g, ' ').trim(), 110),
      // 日本語の説明は data.js の SIMD_NOTES にあるものだけ付ける。
      note: SIMD_NOTES[p.number] || '',
      url: p.html_url,
      updatedAt: new Date(updated).toISOString(),
      isNew: Date.now() - created < NEW_PROPOSAL_MS,
    };
  }).slice(0, 6);
}

async function clientReleases({ name, repo }) {
  const releases = await fetchJson(`https://api.github.com/repos/${repo}/releases?per_page=10`, GITHUB_HEADERS);
  const list = convertEach(releases, (r) => {
    const time = new Date(r.published_at).getTime();
    if (r.draft || !r.tag_name || Number.isNaN(time) || !/^https:\/\/github\.com\//.test(r.html_url)) return null;
    return {
      client: name,
      tag: String(r.tag_name),
      url: r.html_url,
      publishedAt: new Date(time).toISOString(),
      channel: r.prerelease ? 'テスト版' : '安定版',
    };
  }).sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
  // いちばん新しい安定版と、いちばん新しいテスト版を1つずつ。
  return ['安定版', 'テスト版'].map((c) => list.find((r) => r.channel === c)).filter(Boolean);
}

function getDev() {
  return cached(
    'dev',
    async () => {
      const [simds, ...clients] = await Promise.allSettled([openProposals(), ...CLIENTS.map(clientReleases)]);
      const dev = {
        simds: simds.status === 'fulfilled' ? simds.value : [],
        releases: clients.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])),
      };
      if (!dev.simds.length && !dev.releases.length) throw new Error('no dev data');
      return dev;
    },
    null,
    null,
  );
}

/* ---------- まとめて返す ---------- */

export async function getUpdates() {
  const [skills, hackathons, products, trending, chain, dev] = await Promise.all([
    getSkills(),
    getHackathons(),
    getProducts(),
    getTrending(),
    getChain(),
    getDev(),
  ]);
  const sections = {
    skills: skills.info,
    hackathons: hackathons.info,
    products: products.info,
    trending: trending.info,
    chain: chain.info,
    dev: dev.info,
  };
  const infos = Object.values(sections);
  const times = infos.map((s) => s.updatedAt).filter(Boolean).sort();
  const payload = {
    ok: true,
    // 欄ごとに時刻が違うので、いちばん古い取得時刻を全体の時刻にする。
    updatedAt: times[0] || null,
    sections,
    skills: skills.items,
    hackathons: hackathons.items,
    products: products.items,
    trending: trending.items,
    // 指標と開発の動きは、取得できていないとき null になる。
    chain: chain.items,
    dev: dev.items,
  };
  return infos.some((s) => s.stale) ? { ...payload, stale: true } : payload;
}
