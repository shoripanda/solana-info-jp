// カードの絵（SVG）を、内容に合わせて作る。写真や会社のロゴは使わない。
// 1) figure がある項目 … 確かめた数字の図解
// 2) 国が分かる項目 … 国の形（形を持たない国は国名）
// 3) そのほか … 話題の記号
import { COUNTRIES, ICONS } from './shapes.js';
import { isEn } from './i18n.js';

const PALETTES = [
  { bg: '#24124a', bg2: '#170c30', fg: '#c9a6ff', hi: '#14f195' },
  { bg: '#0a2f4a', bg2: '#071c2e', fg: '#5fd0f5', hi: '#ffd166' },
  { bg: '#451330', bg2: '#290b1d', fg: '#ff8fb0', hi: '#ffd166' },
  { bg: '#0c3a30', bg2: '#07231d', fg: '#3fe6ae', hi: '#c9a6ff' },
  { bg: '#47300a', bg2: '#291b05', fg: '#ffcf5c', hi: '#ff8fb0' },
  { bg: '#1b2260', bg2: '#10143a', fg: '#9fb2ff', hi: '#14f195' },
];

const THEMES = [
  { id: 'quantum', label: ['量子耐性', 'Quantum security'], re: /耐量子|ポスト量子|量子|Quantum/i },
  { id: 'stable', label: ['ステーブルコイン', 'Stablecoins'], re: /ステーブルコイン|stablecoin|USDC|USDT/i },
  { id: 'etf', label: ['ETF・機関投資', 'Institutions'], re: /ETF|institution|上場投資|機関投資|BlackRock|VanEck|Grayscale|グレースケール/i },
  { id: 'ai', label: ['AI・エージェント', 'AI and agents'], re: /\bAI\b|エージェント|\bagent\b|MCP|LLM|チャットボット/i },
  { id: 'mobile', label: ['モバイル', 'Mobile'], re: /モバイル|スマホ|スマートフォン|Seeker|携帯|iPhone|Android|\bmobile\b/i },
  { id: 'game', label: ['ゲーム', 'Games'], re: /ゲーム|game|eスポーツ|esports/i },
  { id: 'art', label: ['NFT・アート', 'NFTs and art'], re: /NFT|アート|コレクション|ミュージアム/i },
  { id: 'swap', label: ['DEX・取引', 'Trading'], re: /DEX|スワップ|swap|取引所|Jupiter|流動性|AMM|オーダーブック|exchange|trading/i },
  { id: 'bridge', label: ['ブリッジ', 'Bridges'], re: /ブリッジ|bridge|クロスチェーン|相互運用|Wormhole|LayerZero/i },
  { id: 'rwa', label: ['トークン化・RWA', 'Tokenized assets'], re: /RWA|トークン化|現実資産|不動産|国債|債券|tokenized|real[- ]world asset/i },
  { id: 'stake', label: ['ステーキング', 'Staking'], re: /ステーキング|staking|stake|バリデーター|validator|委任|インフレ|報酬/i },
  { id: 'wallet', label: ['ウォレット・署名', 'Wallets'], re: /ウォレット|wallet|署名|秘密鍵|signing/i },
  { id: 'security', label: ['セキュリティ', 'Security'], re: /セキュリティ|security|ハッキング|攻撃|hack(?:ed|er)?\b|脆弱性|漏洩|監査|詐欺|scam|exploit|breach/i },
  { id: 'payment', label: ['決済・金融', 'Payments'], re: /決済|payment|支払|送金|Visa|Mastercard|PayPal|\bbank|銀行|金融/i },
  { id: 'depin', label: ['DePIN・ネットワーク', 'Infrastructure'], re: /DePIN|depin|ネットワーク|通信|インフラ|RPC|ノード|IoT/i },
  { id: 'market', label: ['相場', 'Markets'], re: /価格|相場|trader|rally|時価総額|マーケット|上昇|下落|高値|安値|出来高|取引高|急騰|急落|\bprice\b|market cap/i },
  { id: 'upgrade', label: ['アップグレード', 'Upgrades'], re: /アップグレード|upgrade|consensus|Alpenglow|Firedancer|Agave|メインネット|プロトコル|SIMD|次期/i },
  { id: 'dev', label: ['開発ツール', 'Developer tools'], re: /開発|SDK|API|ツール|テスト|Devnet|コード|エンジニア|ライブラリ|フレームワーク|コンパイラ|developer/i },
  { id: 'hackathon', label: ['ハッカソン', 'Hackathons'], re: /ハッカソン|hackathon|\bhacks?\b|Colosseum|入賞|受賞|優勝|賞金|グラント|助成/i },
  { id: 'launch', label: ['新製品・ローンチ', 'Launches'], re: /ローンチ|新製品|新機能|リリース|開始|スタート|提供|発表|プロダクト|\blaunch/i },
  { id: 'ecosystem', label: ['エコシステム', 'Ecosystem'], re: /エコシステム|partner|提携|パートナー|統合|参入|買収|コミュニティ|財団|基金/i },
];

const DEFAULT_THEME = {
  upgrade: 'upgrade',
  finance: 'payment',
  dev: 'dev',
  product: 'launch',
  market: 'market',
  ecosystem: 'ecosystem',
  hackathon: 'hackathon',
};

// 見出しに出る国・地域。[見つけ方, 日本語, 英語]
const PLACES = {
  JP: [/日本|\bJapan(?:ese)?\b/i, '日本', 'Japan'],
  KR: [/韓国|\b(?:South )?Korean?\b/i, '韓国', 'South Korea'],
  VN: [/ベトナム|\bVietnam(?:ese)?\b/i, 'ベトナム', 'Vietnam'],
  HK: [/香港|\bHong Kong\b/i, '香港', 'Hong Kong'],
  SG: [/シンガポール|\bSingapore\b/i, 'シンガポール', 'Singapore'],
  CH: [/スイス|\bSwiss\b|\bSwitzerland\b/i, 'スイス', 'Switzerland'],
  DE: [/ドイツ|\bGerman(?:y)?\b/i, 'ドイツ', 'Germany'],
  FR: [/フランス|\bFrance\b|\bFrench\b/i, 'フランス', 'France'],
  GB: [/英国|イギリス|\bUK\b|\bU\.K\.|\bBritain\b/, 'イギリス', 'United Kingdom'],
  IT: [/イタリア|\bItal(?:y|ian)\b/i, 'イタリア', 'Italy'],
  NL: [/オランダ|\bNetherlands\b|\bDutch\b/i, 'オランダ', 'Netherlands'],
  PL: [/ポーランド|\bPoland\b/i, 'ポーランド', 'Poland'],
  BR: [/ブラジル|\bBrazil(?:ian)?\b/i, 'ブラジル', 'Brazil'],
  CO: [/コロンビア|\bColombian?\b/i, 'コロンビア', 'Colombia'],
  MX: [/メキシコ|\bMexic(?:o|an)\b/i, 'メキシコ', 'Mexico'],
  NG: [/ナイジェリア|\bNigerian?\b/i, 'ナイジェリア', 'Nigeria'],
  CA: [/カナダ|\bCanad(?:a|ian)\b/i, 'カナダ', 'Canada'],
  AU: [/オーストラリア|\bAustralian?\b/i, 'オーストラリア', 'Australia'],
  US: [/米国|アメリカ|米(?:商|財|証券|議会|大統領|\s?[A-Z])|\bU\.S\.|\bUS\b|\bUnited States\b/, 'アメリカ', 'United States'],
};

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const xml = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// 文字の幅を、全角 1・半角 0.6 で見積もる。
const widthOf = (text) => [...text].reduce((n, c) => n + (c.charCodeAt(0) > 0x2e7f ? 1 : 0.6), 0);

// 長い名前は、切れ目で2行に分ける。
function lines(text, max) {
  if (widthOf(text) <= max) return [text];
  const words = text.split(/(?<=[ （/])/);
  let first = '';
  while (words.length > 1 && widthOf(first + words[0]) <= Math.max(max, widthOf(text) / 2)) first += words.shift();
  if (!first) return [text];
  return [first.trim(), words.join('').trim()];
}

// 左下にそろえて置く見出し。枠からはみ出さない大きさにする。
// 注目記事では上下が切れるので、文字は上下 150〜520 の間に収める。
function title(text, { x = 64, bottom = 495, max = 1070, size = 92, fill = '#fff' } = {}) {
  const rows = lines(text, max / size);
  const fit = Math.min(size, ...rows.map((r) => max / Math.max(1, widthOf(r))));
  return rows
    .map(
      (r, i) =>
        `<text x="${x}" y="${Math.round(bottom - (rows.length - 1 - i) * fit * 1.16)}" font-size="${Math.round(fit)}" font-weight="800" fill="${fill}">${xml(r)}</text>`,
    )
    .join('');
}

const small = (text, x, y, fill, size = 38) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="600" fill="${fill}">${xml(text)}</text>`;

function icon(id, x, y, size, color, width = 1.5, opacity = 1) {
  const paths = (ICONS[id] || ICONS.ecosystem).map((d) => `<path d="${d}"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}">${paths}</g>`;
}

/* ---------- 3) 話題の記号 ---------- */

// 同じ話題が並んでも単調にならないよう、置き方を4つ持つ。
const LAYOUTS = [
  (id, p) => icon(id, 640, 70, 520, p.fg),
  (id, p) => icon(id, 690, 20, 640, p.fg, 0.9, 0.8),
  (id, p) =>
    [0, 1, 2, 3, 4, 5]
      .map((i) => icon(id, 700 + (i % 3) * 160, 175 + Math.floor(i / 3) * 180, 125, i === 1 ? p.hi : p.fg, 1.6, i === 1 ? 1 : 0.6))
      .join(''),
  (id, p) => `<circle cx="900" cy="330" r="235" fill="${p.fg}"/>${icon(id, 750, 180, 300, p.bg2, 1.6)}`,
];

function symbolArt(item, theme, p, seed) {
  const label = theme.label[isEn ? 1 : 0];
  const name = item.name || '';
  const art = LAYOUTS[(seed >>> 4) % LAYOUTS.length](theme.id, p);
  const shade = `<rect width="1200" height="675" fill="url(#side)"/>`;
  return name
    ? `${art}${shade}${title(name, { max: 600, size: 88 })}${small(label, 64, 195, p.hi)}`
    : `${art}${shade}${title(label, { max: 540, size: 88 })}`;
}

/* ---------- 2) 国 ---------- */

function placeArt(code, p, item) {
  const [, ja, en] = PLACES[code];
  const name = isEn ? en : ja;
  const shape = COUNTRIES[code];
  const who = item.name ? small(item.name, 64, 195, p.hi, 44) : '';
  // 形を持たない国は、国名を大きく出す。
  if (!shape) {
    return `${who}${title(name, { bottom: 410, size: 190 })}<rect x="64" y="470" width="150" height="14" rx="7" fill="${p.hi}"/>`;
  }
  const [w, h, d] = shape;
  const s = Math.min(1, 440 / h, 620 / w);
  return `<path transform="translate(${Math.round(1136 - w * s)} ${Math.round(338 - (h * s) / 2)}) scale(${s.toFixed(3)})" d="${d}" fill="${p.fg}" stroke="${p.bg2}" stroke-width="2"/><rect width="1200" height="675" fill="url(#side)"/>${who}${title(name, { max: 760, size: 104 })}`;
}

/* ---------- 1) 数字の図解 ---------- */

function figureArt(f, p) {
  if (f.from !== undefined) {
    const top = Math.max(f.from, f.to);
    const bar = (v, y, color) => `<rect x="64" y="${y}" width="${Math.max(24, Math.round((v / top) * 760))}" height="92" rx="14" fill="${color}"/>${`<text x="${64 + Math.max(24, Math.round((v / top) * 760)) + 28}" y="${y + 72}" font-size="78" font-weight="800" fill="#fff">${xml(v.toLocaleString('en-US'))}</text>`}`;
    return `${small(f.label, 64, 200, '#fff', 46)}${bar(f.from, 250, p.fg)}${bar(f.to, 380, p.hi)}`;
  }
  return `<circle cx="1010" cy="200" r="330" fill="${p.fg}" opacity=".13"/><circle cx="1010" cy="200" r="210" fill="${p.fg}" opacity=".16"/>${title(f.value, { bottom: lines(f.label, 1070 / 50).length > 1 ? 365 : 390, size: 240, fill: p.hi })}${title(f.label, { bottom: lines(f.label, 1070 / 50).length > 1 ? 515 : 490, size: 50 })}`;
}

/* ---------- 選んで組み立てる ---------- */

// 見出し・分類を先に見て、見つからないときだけ説明文を見る。
function themeOf(item, text, kind) {
  // 大会そのものは、説明に出てくる技術ではなく「ハッカソン」として描く。
  if (kind === 'hackathon' && !item.category) return THEMES.find((theme) => theme.id === 'hackathon');
  const head = [item.title, item.name, item.category, item.type].filter(Boolean).join(' ');
  const id = DEFAULT_THEME[kind] || 'ecosystem';
  return (
    THEMES.find((theme) => theme.re.test(head)) ||
    THEMES.find((theme) => theme.re.test(text)) ||
    THEMES.find((theme) => theme.id === id)
  );
}

function placeOf(item) {
  if (item.country && PLACES[item.country]) return item.country;
  const found = Object.keys(PLACES).filter((code) => PLACES[code][0].test(item.title || ''));
  // 2か国以上が出てくる見出しは、どちらの話か決められないので使わない。
  return found.length === 1 ? found[0] : '';
}

// 内容に合わせた絵を data URI で返す。
export function contentArt(item = {}, kind = 'ecosystem') {
  const text = [item.title, item.name, item.description, item.summary, item.category, item.type].filter(Boolean).join(' ');
  const theme = themeOf(item, text, kind);
  const seed = hash(`${item.title || item.name || text}|${theme.id}`);
  const p = PALETTES[seed % PALETTES.length];
  const place = placeOf(item);
  const art = item.figure ? figureArt(item.figure, p) : place ? placeArt(place, p, item) : symbolArt(item, theme, p, seed);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" font-family="'Space Grotesk','Zen Kaku Gothic New','Hiragino Sans','Noto Sans JP',system-ui,sans-serif"><defs><linearGradient id="side" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="${p.bg2}" stop-opacity=".92"/><stop offset=".72" stop-color="${p.bg2}" stop-opacity="0"/></linearGradient><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.bg}"/><stop offset="1" stop-color="${p.bg2}"/></linearGradient></defs><rect width="1200" height="675" fill="url(#bg)"/>${art}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
