// 画像がない・読み込めない記事やカードに使う、内容に合わせたイメージ画像（SVG）。
// 見出し・要約・分類からテーマを選び、色・形・言葉を変える。図形はすべてこのサイトで作ったもの。

const PALETTES = [
  { c1: '#9945ff', c2: '#14f195', bg1: '#0f0a20', bg2: '#122036' },
  { c1: '#3b82f6', c2: '#22d3ee', bg1: '#081428', bg2: '#0b2333' },
  { c1: '#f97316', c2: '#ec4899', bg1: '#1c0d14', bg2: '#281126' },
  { c1: '#84cc16', c2: '#2dd4bf', bg1: '#0a1a12', bg2: '#0d2620' },
  { c1: '#f59e0b', c2: '#a855f7', bg1: '#1a1208', bg2: '#1f1226' },
  { c1: '#f43f5e', c2: '#fb923c', bg1: '#1e0a12', bg2: '#2a1410' },
  { c1: '#6366f1', c2: '#38bdf8', bg1: '#0b0d24', bg2: '#0c1c34' },
  { c1: '#10b981', c2: '#a3e635', bg1: '#071a16', bg2: '#132114' },
];

const THEMES = [
  { id: 'quantum', label: '量子耐性', re: /耐量子|ポスト量子|量子|Quantum/i },
  { id: 'stable', label: 'ステーブルコイン', re: /ステーブルコイン|stablecoin|USDC|USDT/i },
  { id: 'etf', label: 'ETF・機関投資', re: /ETF|上場投資|機関投資|BlackRock|VanEck|Grayscale|グレースケール/i },
  { id: 'ai', label: 'AI・エージェント', re: /\bAI\b|エージェント|\bagent\b|MCP|LLM|チャットボット/i },
  { id: 'mobile', label: 'モバイル', re: /モバイル|スマホ|スマートフォン|Seeker|携帯|iPhone|Android|\bmobile\b/i },
  { id: 'game', label: 'ゲーム', re: /ゲーム|game|eスポーツ|esports/i },
  { id: 'art', label: 'NFT・アート', re: /NFT|アート|コレクション|ミュージアム/i },
  { id: 'swap', label: 'DEX・取引', re: /DEX|スワップ|swap|取引所|Jupiter|流動性|AMM|オーダーブック|exchange|trading/i },
  { id: 'bridge', label: 'ブリッジ', re: /ブリッジ|bridge|クロスチェーン|相互運用|Wormhole|LayerZero/i },
  { id: 'rwa', label: 'トークン化・RWA', re: /RWA|トークン化|現実資産|不動産|国債|債券|tokenized|real[- ]world asset/i },
  { id: 'stake', label: 'ステーキング', re: /ステーキング|staking|stake|バリデーター|validator|委任|インフレ|報酬/i },
  { id: 'wallet', label: 'ウォレット・署名', re: /ウォレット|wallet|署名|秘密鍵|signing/i },
  { id: 'security', label: 'セキュリティ', re: /セキュリティ|security|ハッキング|攻撃|脆弱性|漏洩|監査|詐欺|scam|exploit|breach/i },
  { id: 'payment', label: '決済・金融', re: /決済|payment|支払|送金|Visa|Mastercard|PayPal|銀行|金融/i },
  { id: 'depin', label: 'DePIN・ネットワーク', re: /DePIN|depin|ネットワーク|通信|インフラ|RPC|ノード|IoT/i },
  { id: 'market', label: '相場', re: /価格|相場|時価総額|マーケット|上昇|下落|高値|安値|出来高|取引高|急騰|急落|\bprice\b|market cap/i },
  { id: 'upgrade', label: 'アップグレード', re: /アップグレード|Alpenglow|Firedancer|Agave|メインネット|プロトコル|SIMD|次期/i },
  { id: 'dev', label: '開発ツール', re: /開発|SDK|API|ツール|テスト|Devnet|コード|エンジニア|ライブラリ|フレームワーク|コンパイラ|developer/i },
  { id: 'hackathon', label: 'ハッカソン', re: /ハッカソン|hackathon|\bhacks?\b|Colosseum|入賞|受賞|優勝|賞金|グラント|助成/i },
  { id: 'launch', label: '新製品・ローンチ', re: /ローンチ|新製品|新機能|リリース|開始|スタート|提供|発表|プロダクト|\blaunch/i },
  { id: 'ecosystem', label: 'エコシステム', re: /エコシステム|提携|パートナー|統合|参入|買収|コミュニティ|財団|基金/i },
];

// テーマが決まらないときの、分類やセクションごとの予備。
const DEFAULT_THEME = {
  upgrade: 'upgrade',
  finance: 'payment',
  dev: 'dev',
  product: 'launch',
  market: 'market',
  ecosystem: 'ecosystem',
  hackathon: 'hackathon',
};

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function randomFrom(seed) {
  let s = seed || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function xmlEsc(value) {
  return String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
}

function star(x, y, r, fill = '#ffffff', o = 0.85) {
  return `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${fill}" opacity="${o}"/>`;
}

function chip(label, p) {
  const width = [...label].reduce(
    (sum, ch) => sum + (/[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/.test(ch) ? 47 : ch === '・' ? 34 : 27),
    0,
  );
  const w = Math.round(width + 96);
  return `<g>
    <rect x="46" y="462" width="${w}" height="84" rx="24" fill="#07060f" fill-opacity=".82" stroke="url(#grad)" stroke-opacity=".55" stroke-width="2.5"/>
    <rect x="46" y="462" width="${w}" height="84" rx="24" fill="none" stroke="#ffffff" stroke-opacity=".08" stroke-width="1.5"/>
    <path d="M82 490 L97 505 L82 520 L67 505 Z" fill="${p.c2}"/>
    <path d="M82 496 L90 505 L82 514 L74 505 Z" fill="#07060f" opacity=".55"/>
    <text x="112" y="522" fill="#ffffff" font-family="'Zen Kaku Gothic New','Hiragino Sans','Yu Gothic',system-ui,sans-serif" font-size="46" font-weight="700" letter-spacing="1">${xmlEsc(label)}</text>
  </g>`;
}

// テーマごとの絵。どれも 1200x675 の中央（だいたい y=100〜470）に収まるように描く。
const SCENES = {
  quantum: (p) => `
    <g transform="translate(600 285)">
      <circle r="210" fill="url(#blur)" opacity=".55"/>
      <g fill="none" stroke="url(#grad)" stroke-width="6" opacity=".85">
        <ellipse rx="280" ry="88"/>
        <ellipse rx="280" ry="88" transform="rotate(60)"/>
        <ellipse rx="280" ry="88" transform="rotate(-60)"/>
      </g>
      <circle r="58" fill="url(#grad)"/>
      <circle r="88" fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width="3"/>
      <circle cx="280" cy="0" r="18" fill="${p.c2}"/>
      <circle cx="-140" cy="121" r="14" fill="${p.c1}"/>
      <circle cx="-140" cy="-121" r="14" fill="#ffffff"/>
    </g>
    ${star(230, 150, 12)}${star(975, 390, 10, p.c2)}${star(900, 130, 8, p.c1)}`,

  stable: (p) => `
    <g>
      <circle cx="385" cy="295" r="135" fill="url(#blur)" opacity=".55"/>
      <circle cx="385" cy="295" r="112" fill="#110d20" stroke="url(#grad)" stroke-width="10"/>
      <circle cx="385" cy="295" r="82" fill="none" stroke="${p.c2}" stroke-width="4" opacity=".55"/>
      <text x="385" y="335" text-anchor="middle" font-family="system-ui,sans-serif" font-size="112" font-weight="800" fill="url(#grad)">$</text>
      <circle cx="805" cy="300" r="84" fill="#110d20" stroke="url(#grad)" stroke-width="8"/>
      <text x="805" y="330" text-anchor="middle" font-family="system-ui,sans-serif" font-size="84" font-weight="800" fill="${p.c2}">$</text>
      <path d="M540 140 Q730 70 930 140" fill="none" stroke="url(#grad)" stroke-width="10" stroke-linecap="round"/>
      <path d="M900 100 L944 140 L892 158" fill="none" stroke="url(#grad)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M700 470 Q510 520 310 450" fill="none" stroke="${p.c2}" stroke-width="10" stroke-linecap="round"/>
      <path d="M346 416 L298 448 L348 484" fill="none" stroke="${p.c2}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    ${star(1030, 230, 12)}${star(190, 190, 10, p.c2)}`,

  etf: (p) => `
    <g>
      <circle cx="480" cy="300" r="235" fill="url(#blur)" opacity=".4"/>
      <path d="M265 268 L480 148 L695 268 Z" fill="url(#grad)"/>
      <rect x="305" y="290" width="350" height="14" rx="6" fill="${p.c1}" opacity=".6"/>
      ${[0, 1, 2, 3]
        .map(
          (i) =>
            `<rect x="${340 + i * 84}" y="320" width="40" height="120" rx="8" fill="url(#gradV)" opacity="${0.9 - i * 0.12}"/>`,
        )
        .join('')}
      <rect x="305" y="452" width="350" height="18" rx="8" fill="url(#grad)"/>
      <g stroke-linecap="round">
        <line x1="760" y1="450" x2="960" y2="450" stroke="#ffffff" stroke-opacity=".2" stroke-width="4"/>
        ${[0, 1, 2, 3, 4]
          .map(
            (i) =>
              `<rect x="${770 + i * 38}" y="${440 - i * 52}" width="22" height="${24 + i * 52}" rx="6" fill="${p.c2}" opacity="${0.45 + i * 0.12}"/>`,
          )
          .join('')}
        <path d="M775 400 L835 330 L890 350 L965 220" fill="none" stroke="url(#grad)" stroke-width="8"/>
        <circle cx="965" cy="220" r="12" fill="${p.c2}"/>
      </g>
    </g>
    ${star(230, 140, 12, p.c2)}${star(1010, 130, 10)}`,

  ai: (p) => `
    <g transform="translate(600 290)">
      <circle r="230" fill="url(#blur)" opacity=".45"/>
      <line x1="0" y1="-150" x2="0" y2="-196" stroke="url(#grad)" stroke-width="8" stroke-linecap="round"/>
      <circle cx="0" cy="-210" r="20" fill="url(#grad)"/>
      <rect x="-160" y="-150" width="320" height="290" rx="74" fill="#120e24" stroke="url(#grad)" stroke-width="8"/>
      <rect x="-108" y="-92" width="216" height="120" rx="46" fill="#0a0814" stroke="#ffffff" stroke-opacity=".14" stroke-width="3"/>
      <circle cx="-54" cy="-32" r="26" fill="url(#grad)"/>
      <circle cx="54" cy="-32" r="26" fill="url(#grad)"/>
      <rect x="-58" y="76" width="116" height="16" rx="8" fill="${p.c2}" opacity=".85"/>
      <rect x="-208" y="-60" width="34" height="96" rx="16" fill="url(#grad)" opacity=".7"/>
      <rect x="174" y="-60" width="34" height="96" rx="16" fill="url(#grad)" opacity=".7"/>
      <g fill="none" stroke="${p.c2}" stroke-width="5" opacity=".6" stroke-linecap="round">
        <path d="M-208 10 L-260 40 L-260 100"/><circle cx="-260" cy="112" r="10" fill="${p.c2}" stroke="none"/>
        <path d="M208 10 L262 40 L262 100"/><circle cx="262" cy="112" r="10" fill="${p.c1}" stroke="none"/>
      </g>
    </g>
    ${star(260, 150, 12)}${star(940, 160, 14, p.c2)}${star(990, 420, 9, p.c1)}`,

  mobile: (p) => `
    <g transform="translate(600 270)">
      <circle r="220" fill="url(#blur)" opacity=".45"/>
      <rect x="-142" y="-210" width="284" height="420" rx="48" fill="#120e24" stroke="url(#grad)" stroke-width="8"/>
      <rect x="-114" y="-176" width="228" height="352" rx="30" fill="#0a0814"/>
      <rect x="-88" y="-144" width="82" height="82" rx="22" fill="url(#grad)"/>
      <rect x="6" y="-144" width="82" height="82" rx="22" fill="${p.c1}" opacity=".55"/>
      <rect x="-88" y="-44" width="176" height="16" rx="8" fill="#ffffff" opacity=".22"/>
      <rect x="-88" y="-14" width="124" height="16" rx="8" fill="#ffffff" opacity=".12"/>
      <rect x="-88" y="42" width="82" height="82" rx="22" fill="${p.c2}" opacity=".6"/>
      <rect x="6" y="42" width="82" height="82" rx="22" fill="${p.c1}" opacity=".38"/>
      <circle cx="0" cy="-194" r="5" fill="#ffffff" opacity=".4"/>
      <rect x="170" y="-150" width="190" height="62" rx="20" fill="#130f26" stroke="url(#grad)" stroke-width="4"/>
      <rect x="192" y="-128" width="108" height="12" rx="6" fill="#ffffff" opacity=".35"/>
      <circle cx="330" cy="-119" r="10" fill="${p.c2}"/>
      <rect x="-360" y="60" width="190" height="62" rx="20" fill="#130f26" stroke="url(#grad)" stroke-width="4"/>
      <rect x="-338" y="82" width="108" height="12" rx="6" fill="#ffffff" opacity=".35"/>
      <circle cx="-190" cy="91" r="10" fill="${p.c1}"/>
    </g>
    ${star(280, 150, 11, p.c2)}${star(960, 390, 12)}`,

  game: (p) => `
    <g transform="translate(600 295)">
      <circle r="235" fill="url(#blur)" opacity=".45"/>
      <path d="M-260 -30 C-260 -112 -170 -138 -96 -116 L96 -116 C170 -138 260 -112 260 -30 C260 72 210 136 138 136 C76 136 52 96 0 96 C-52 96 -76 136 -138 136 C-210 136 -260 72 -260 -30 Z" fill="#130f26" stroke="url(#grad)" stroke-width="8"/>
      <rect x="-196" y="-64" width="118" height="34" rx="10" fill="url(#grad)"/>
      <rect x="-154" y="-106" width="34" height="118" rx="10" fill="url(#grad)"/>
      <circle cx="150" cy="-46" r="28" fill="url(#gradV)"/>
      <circle cx="204" cy="8" r="28" fill="${p.c2}" opacity=".85"/>
      <circle cx="150" cy="62" r="28" fill="url(#grad)" opacity=".8"/>
      <circle cx="96" cy="8" r="28" fill="${p.c1}" opacity=".65"/>
      <circle cx="0" cy="-18" r="10" fill="#ffffff" opacity=".25"/>
      <circle cx="0" cy="26" r="10" fill="#ffffff" opacity=".25"/>
    </g>
    <g opacity=".8">
      <rect x="220" y="150" width="22" height="22" rx="6" fill="${p.c2}" transform="rotate(18 231 161)"/>
      <rect x="980" y="180" width="18" height="18" rx="5" fill="${p.c1}" transform="rotate(-20 989 189)"/>
      <rect x="300" y="420" width="16" height="16" rx="4" fill="${p.c1}" transform="rotate(28 308 428)"/>
      <rect x="920" y="380" width="20" height="20" rx="5" fill="${p.c2}" transform="rotate(-14 930 390)"/>
    </g>
    ${star(330, 130, 12)}${star(960, 140, 10, p.c2)}`,

  art: (p) => `
    <g transform="translate(600 290)">
      <circle r="235" fill="url(#blur)" opacity=".45"/>
      <g transform="rotate(-6)">
        <rect x="-235" y="-175" width="470" height="340" rx="20" fill="#130f26" stroke="url(#grad)" stroke-width="8"/>
        <rect x="-200" y="-140" width="400" height="270" rx="10" fill="#0a0814"/>
        <circle cx="-80" cy="-52" r="52" fill="url(#grad)"/>
        <path d="M-200 130 L-64 12 L16 86 L92 26 L200 130 Z" fill="${p.c2}" opacity=".6"/>
        <circle cx="112" cy="-72" r="20" fill="${p.c1}"/>
        <path d="M-200 -140 H-110 M-200 -140 V-60" stroke="#ffffff" stroke-opacity=".25" stroke-width="5"/>
      </g>
      <g transform="translate(235 -175) rotate(14)">
        <rect x="-58" y="-58" width="116" height="116" rx="26" fill="url(#grad)"/>
        <path d="M0 -34 L34 0 L0 34 L-34 0 Z" fill="#0f0a1e" opacity=".7"/>
        <circle cx="0" cy="0" r="9" fill="${p.c2}"/>
      </g>
    </g>
    ${star(230, 150, 12, p.c2)}${star(980, 400, 11)}`,

  swap: (p) => `
    <g>
      <circle cx="600" cy="285" r="230" fill="url(#blur)" opacity=".4"/>
      <circle cx="355" cy="310" r="98" fill="#120e24" stroke="url(#grad)" stroke-width="9"/>
      <rect x="322" y="277" width="66" height="66" rx="12" fill="${p.c1}" transform="rotate(45 355 310)"/>
      <circle cx="845" cy="295" r="98" fill="#120e24" stroke="url(#grad)" stroke-width="9"/>
      <circle cx="845" cy="295" r="44" fill="none" stroke="${p.c2}" stroke-width="10"/>
      <path d="M500 175 Q600 110 700 175" fill="none" stroke="url(#grad)" stroke-width="12" stroke-linecap="round"/>
      <path d="M666 138 L712 180 L656 200" fill="none" stroke="url(#grad)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M700 435 Q600 500 500 435" fill="none" stroke="${p.c2}" stroke-width="12" stroke-linecap="round"/>
      <path d="M534 472 L488 430 L544 410" fill="none" stroke="${p.c2}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    ${star(1030, 180, 12)}${star(170, 200, 10, p.c2)}`,

  bridge: (p) => `
    <g>
      <circle cx="600" cy="270" r="235" fill="url(#blur)" opacity=".35"/>
      <path d="M210 350 Q600 70 990 350" fill="none" stroke="url(#grad)" stroke-width="8"/>
      <g stroke="#ffffff" stroke-opacity=".22" stroke-width="4">
        <line x1="490" y1="228" x2="490" y2="400"/>
        <line x1="600" y1="212" x2="600" y2="400"/>
        <line x1="710" y1="228" x2="710" y2="400"/>
      </g>
      <rect x="378" y="170" width="24" height="230" rx="8" fill="url(#grad)"/>
      <rect x="798" y="170" width="24" height="230" rx="8" fill="url(#grad)"/>
      <rect x="170" y="388" width="860" height="22" rx="10" fill="url(#gradV)"/>
      <g fill="none" stroke="${p.c2}" stroke-width="5" stroke-linecap="round" opacity=".55">
        <path d="M220 452 q40 -18 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"/>
        <path d="M300 482 q40 -18 80 0 t80 0 t80 0 t80 0 t80 0 t80 0" opacity=".6"/>
      </g>
      <circle cx="600" cy="112" r="30" fill="#120e24" stroke="url(#grad)" stroke-width="6"/>
      <path d="M600 98 L610 112 L600 126 L590 112 Z" fill="${p.c2}"/>
    </g>
    ${star(240, 170, 11)}${star(1000, 150, 12, p.c2)}`,

  rwa: (p) => `
    <g>
      <circle cx="600" cy="280" r="235" fill="url(#blur)" opacity=".4"/>
      <rect x="250" y="300" width="120" height="170" rx="8" fill="#130f26" stroke="url(#grad)" stroke-width="5"/>
      <rect x="390" y="220" width="130" height="250" rx="8" fill="#130f26" stroke="url(#grad)" stroke-width="5"/>
      <rect x="305" y="180" width="98" height="290" rx="8" fill="#130f26" stroke="${p.c1}" stroke-width="4" opacity=".75"/>
      ${[0, 1, 2, 3, 4]
        .map(
          (i) =>
            `<rect x="416" y="${252 + i * 38}" width="26" height="18" rx="4" fill="${p.c2}" opacity=".75"/><rect x="458" y="${252 + i * 38}" width="26" height="18" rx="4" fill="#ffffff" opacity=".28"/>`,
        )
        .join('')}
      <rect x="230" y="470" width="330" height="14" rx="7" fill="url(#grad)"/>
      <circle cx="810" cy="300" r="118" fill="#120e24" stroke="url(#grad)" stroke-width="11"/>
      <circle cx="810" cy="300" r="84" fill="none" stroke="${p.c2}" stroke-width="4" opacity=".5"/>
      <path d="M752 322 L810 258 L868 322 V364 H752 Z" fill="none" stroke="${p.c2}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M788 364 V320 H832 V364" fill="none" stroke="${p.c1}" stroke-width="7"/>
    </g>
    ${star(1010, 160, 12, p.c2)}${star(200, 160, 10)}`,

  stake: (p) => `
    <g>
      <circle cx="520" cy="300" r="235" fill="url(#blur)" opacity=".4"/>
      ${[0, 1, 2]
        .map(
          (i) =>
            `<rect x="330" y="${382 - i * 74}" width="370" height="70" rx="30" fill="#130f26" stroke="url(#grad)" stroke-width="6"/><rect x="360" y="${404 - i * 74}" width="150" height="10" rx="5" fill="#ffffff" opacity=".16"/>`,
        )
        .join('')}
      <circle cx="515" cy="164" r="34" fill="url(#grad)"/>
      <rect x="760" y="330" width="42" height="110" rx="8" fill="${p.c1}" opacity=".55"/>
      <rect x="822" y="270" width="42" height="170" rx="8" fill="${p.c1}" opacity=".75"/>
      <rect x="884" y="200" width="42" height="240" rx="8" fill="${p.c2}" opacity=".8"/>
      <path d="M770 240 L870 140" fill="none" stroke="url(#grad)" stroke-width="9" stroke-linecap="round"/>
      <path d="M870 140 H812 M870 140 V198" fill="none" stroke="url(#grad)" stroke-width="9" stroke-linecap="round"/>
    </g>
    ${star(230, 170, 12, p.c2)}${star(980, 120, 10)}`,

  wallet: (p) => `
    <g transform="translate(600 290)">
      <circle r="230" fill="url(#blur)" opacity=".45"/>
      <rect x="-130" y="-190" width="250" height="170" rx="26" fill="#130f26" stroke="url(#grad)" stroke-width="7" transform="rotate(-10)"/>
      <rect x="-100" y="-160" width="180" height="14" rx="7" fill="${p.c1}" opacity=".7" transform="rotate(-10)"/>
      <rect x="-260" y="-90" width="460" height="290" rx="42" fill="#130f26" stroke="url(#grad)" stroke-width="9"/>
      <rect x="70" y="-30" width="170" height="120" rx="34" fill="url(#grad)"/>
      <circle cx="150" cy="30" r="18" fill="#0f0a1e"/>
      <rect x="-220" y="-40" width="190" height="16" rx="8" fill="#ffffff" opacity=".18"/>
      <rect x="-220" y="-6" width="130" height="16" rx="8" fill="#ffffff" opacity=".1"/>
    </g>
    ${star(260, 150, 12, p.c2)}${star(980, 380, 11)}${star(920, 140, 9, p.c1)}`,

  security: (p) => `
    <g transform="translate(600 285)">
      <circle r="220" fill="url(#blur)" opacity=".45"/>
      <circle r="200" fill="none" stroke="url(#grad)" stroke-opacity=".3" stroke-width="4"/>
      <circle r="250" fill="none" stroke="url(#grad)" stroke-opacity=".14" stroke-width="3"/>
      <path d="M0 -172 L178 -108 V48 C178 138 96 198 0 220 C-96 198 -178 138 -178 48 V-108 Z" fill="#130f26" stroke="url(#grad)" stroke-width="10"/>
      <rect x="-64" y="-14" width="128" height="102" rx="20" fill="url(#grad)"/>
      <path d="M-38 -14 V-48 A38 38 0 0 1 38 -48 V-14" fill="none" stroke="${p.c2}" stroke-width="12" stroke-linecap="round"/>
      <circle cx="0" cy="30" r="14" fill="#0f0a1e"/>
      <rect x="-6" y="34" width="12" height="30" rx="6" fill="#0f0a1e"/>
    </g>
    ${star(250, 160, 12)}${star(950, 400, 11, p.c2)}`,

  payment: (p) => `
    <g>
      <circle cx="600" cy="285" r="235" fill="url(#blur)" opacity=".4"/>
      <g transform="rotate(-8 430 300)">
        <rect x="220" y="190" width="420" height="250" rx="28" fill="url(#gradV)"/>
        <rect x="220" y="250" width="420" height="38" fill="#0f0a1e" opacity=".35"/>
        <rect x="256" y="316" width="66" height="50" rx="10" fill="#f7d774" opacity=".9"/>
        <rect x="256" y="392" width="150" height="14" rx="7" fill="#0f0a1e" opacity=".45"/>
        <rect x="430" y="392" width="150" height="14" rx="7" fill="#0f0a1e" opacity=".3"/>
      </g>
      <g transform="rotate(6 830 310)">
        <rect x="726" y="150" width="220" height="330" rx="38" fill="#120e24" stroke="url(#grad)" stroke-width="8"/>
        <rect x="748" y="190" width="176" height="250" rx="20" fill="#0a0814"/>
        <circle cx="836" cy="290" r="44" fill="none" stroke="${p.c2}" stroke-width="8"/>
        <path d="M814 290 L830 306 L860 272" fill="none" stroke="${p.c2}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="784" y="360" width="104" height="14" rx="7" fill="#ffffff" opacity=".25"/>
        <circle cx="836" cy="166" r="5" fill="#ffffff" opacity=".35"/>
      </g>
      <g fill="none" stroke="url(#grad)" stroke-width="7" stroke-linecap="round" opacity=".85">
        <path d="M632 262 q24 -24 48 0"/>
        <path d="M632 292 q44 -44 88 0"/>
      </g>
    </g>
    ${star(230, 160, 12, p.c2)}${star(1030, 150, 10)}`,

  depin: (p) => `
    <g>
      <circle cx="600" cy="270" r="235" fill="url(#blur)" opacity=".4"/>
      <g fill="none" stroke="url(#grad)" stroke-width="6" stroke-linecap="round" opacity=".8">
        <circle cx="600" cy="120" r="34"/>
        <path d="M552 104 A52 52 0 0 1 648 104"/>
        <path d="M524 78 A84 84 0 0 1 676 78"/>
        <path d="M496 52 A116 116 0 0 1 704 52"/>
      </g>
      <path d="M600 154 L540 430 H660 Z" fill="none" stroke="url(#grad)" stroke-width="10" stroke-linejoin="round"/>
      <line x1="566" y1="280" x2="634" y2="280" stroke="url(#grad)" stroke-width="7"/>
      <line x1="554" y1="350" x2="646" y2="350" stroke="url(#grad)" stroke-width="7"/>
      <g fill="none" stroke="${p.c2}" stroke-opacity=".35" stroke-width="3" stroke-dasharray="8 8">
        <line x1="600" y1="330" x2="310" y2="290"/>
        <line x1="600" y1="360" x2="890" y2="320"/>
        <line x1="580" y1="420" x2="370" y2="430"/>
        <line x1="620" y1="420" x2="840" y2="430"/>
      </g>
      ${[
        [310, 290],
        [890, 320],
        [370, 430],
        [840, 430],
      ]
        .map(
          ([x, y], i) =>
            `<circle cx="${x}" cy="${y}" r="34" fill="#130f26" stroke="url(#grad)" stroke-width="6"/><circle cx="${x}" cy="${y}" r="11" fill="${i % 2 ? p.c1 : p.c2}"/>`,
        )
        .join('')}
    </g>
    ${star(240, 140, 12)}${star(950, 150, 11, p.c2)}`,

  market: (p) => `
    <g transform="translate(0 -20)">
      <circle cx="600" cy="320" r="250" fill="url(#blur)" opacity=".3"/>
      <path d="M150 470 L300 430 L390 450 L500 360 L600 390 L720 300 L820 330 L950 220 L1060 180 L1060 530 L150 530 Z" fill="url(#area)"/>
      <path d="M150 470 L300 430 L390 450 L500 360 L600 390 L720 300 L820 330 L950 220 L1060 180" fill="none" stroke="url(#grad)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <g stroke-linecap="round">
        <line x1="240" y1="430" x2="240" y2="520" stroke="${p.c2}" stroke-width="4" opacity=".6"/><rect x="228" y="452" width="24" height="46" rx="5" fill="${p.c2}" opacity=".75"/>
        <line x1="360" y1="380" x2="360" y2="490" stroke="#ff5c7a" stroke-width="4" opacity=".6"/><rect x="348" y="408" width="24" height="50" rx="5" fill="#ff5c7a" opacity=".7"/>
        <line x1="480" y1="330" x2="480" y2="440" stroke="${p.c2}" stroke-width="4" opacity=".6"/><rect x="468" y="352" width="24" height="58" rx="5" fill="${p.c2}" opacity=".75"/>
        <line x1="600" y1="310" x2="600" y2="420" stroke="${p.c2}" stroke-width="4" opacity=".6"/><rect x="588" y="336" width="24" height="52" rx="5" fill="${p.c1}" opacity=".8"/>
        <line x1="720" y1="250" x2="720" y2="360" stroke="${p.c2}" stroke-width="4" opacity=".6"/><rect x="708" y="276" width="24" height="58" rx="5" fill="${p.c2}" opacity=".75"/>
        <line x1="840" y1="230" x2="840" y2="340" stroke="#ff5c7a" stroke-width="4" opacity=".6"/><rect x="828" y="256" width="24" height="50" rx="5" fill="#ff5c7a" opacity=".7"/>
        <line x1="960" y1="170" x2="960" y2="280" stroke="${p.c2}" stroke-width="4" opacity=".6"/><rect x="948" y="196" width="24" height="58" rx="5" fill="${p.c2}" opacity=".8"/>
      </g>
      <circle cx="950" cy="220" r="11" fill="${p.c2}"/><circle cx="950" cy="220" r="24" fill="none" stroke="${p.c2}" stroke-opacity=".35" stroke-width="3"/>
    </g>
    ${star(260, 170, 12, p.c1)}${star(1070, 400, 10)}`,

  upgrade: (p) => `
    <g transform="translate(0 -34)">
      <g filter="url(#blur)" opacity=".7">
        <path d="M420 340 L740 260 L800 330 L480 410 Z" fill="url(#grad)"/>
      </g>
      <g transform="rotate(-12 600 340)">
        <path d="M380 400 L760 400 L800 452 L420 452 Z" fill="${p.c1}" opacity=".55"/>
        <path d="M410 330 L790 330 L830 382 L450 382 Z" fill="${p.c1}" opacity=".35"/>
        <path d="M440 260 L820 260 L860 312 L480 312 Z" fill="url(#grad)"/>
        <path d="M470 190 L850 190 L890 242 L510 242 Z" fill="none" stroke="${p.c2}" stroke-opacity=".55" stroke-width="3" stroke-dasharray="14 10"/>
      </g>
      <g fill="none" stroke="url(#grad)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
        <path d="M940 330 L980 290 L1020 330"/>
        <path d="M940 270 L980 230 L1020 270" opacity=".65"/>
        <path d="M940 210 L980 170 L1020 210" opacity=".35"/>
      </g>
    </g>
    ${star(320, 150, 13, p.c2)}${star(1080, 440, 10)}${star(240, 440, 9, p.c1)}`,

  dev: (p) => `
    <g transform="translate(0 -26)">
      <g filter="url(#blur)" opacity=".55"><rect x="420" y="220" width="360" height="240" rx="26" fill="url(#grad)"/></g>
      <rect x="390" y="160" width="460" height="355" rx="22" fill="#110d20" stroke="#ffffff" stroke-opacity=".18" stroke-width="2"/>
      <circle cx="424" cy="196" r="7" fill="#ff5c7a" opacity=".8"/>
      <circle cx="448" cy="196" r="7" fill="#ffd166" opacity=".8"/>
      <circle cx="472" cy="196" r="7" fill="${p.c2}" opacity=".8"/>
      <line x1="390" y1="224" x2="850" y2="224" stroke="#ffffff" stroke-opacity=".1"/>
      <g stroke-linecap="round">
        <path d="M440 275 L462 293 L440 311" fill="none" stroke="${p.c2}" stroke-width="7"/>
        <rect x="478" y="286" width="150" height="14" rx="7" fill="url(#grad)"/>
        <rect x="430" y="346" width="96" height="12" rx="6" fill="${p.c1}" opacity=".85"/>
        <rect x="540" y="346" width="180" height="12" rx="6" fill="#ffffff" opacity=".32"/>
        <rect x="464" y="386" width="128" height="12" rx="6" fill="${p.c2}" opacity=".8"/>
        <rect x="606" y="386" width="96" height="12" rx="6" fill="#ffffff" opacity=".22"/>
        <rect x="464" y="426" width="70" height="12" rx="6" fill="#ffffff" opacity=".28"/>
        <rect x="548" y="426" width="130" height="12" rx="6" fill="${p.c1}" opacity=".7"/>
      </g>
      <g fill="none" stroke="url(#grad)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".9">
        <path d="M290 270 Q250 340 290 410"/>
        <path d="M950 270 Q990 340 950 410"/>
      </g>
    </g>
    ${star(300, 160, 12)}${star(950, 450, 14, p.c2)}${star(250, 450, 9, p.c1)}`,

  hackathon: (p) => `
    <g transform="translate(0 -30)">
      <g opacity=".5" stroke="url(#grad)" stroke-width="3">
        <line x1="600" y1="300" x2="600" y2="10"/>
        <line x1="600" y1="300" x2="260" y2="30"/>
        <line x1="600" y1="300" x2="940" y2="30"/>
        <line x1="600" y1="300" x2="120" y2="170"/>
        <line x1="600" y1="300" x2="1080" y2="170"/>
      </g>
      <g filter="url(#blur)" opacity=".8"><path d="M480 170 H720 V300 A120 120 0 0 1 480 300 Z" fill="url(#grad)"/></g>
      <g fill="none" stroke="url(#grad)" stroke-width="14" stroke-linecap="round">
        <path d="M486 196 H400 A62 62 0 0 0 524 258"/>
        <path d="M714 196 H800 A62 62 0 0 1 676 258"/>
      </g>
      <path d="M486 160 H714 V296 A114 114 0 0 1 486 296 Z" fill="url(#gradV)"/>
      <path d="M486 160 H714 V296 A114 114 0 0 1 486 296 Z" fill="none" stroke="#ffffff" stroke-opacity=".3" stroke-width="2"/>
      ${star(600, 262, 34, '#0b0914', 0.55)}
      <rect x="576" y="410" width="48" height="78" rx="10" fill="${p.c1}" opacity=".85"/>
      <rect x="510" y="488" width="180" height="30" rx="12" fill="url(#grad)"/>
      <rect x="470" y="518" width="260" height="26" rx="12" fill="#1a1433" stroke="#ffffff" stroke-opacity=".2" stroke-width="2"/>
      <g opacity=".9">
        <rect x="250" y="220" width="16" height="16" rx="4" fill="${p.c2}" transform="rotate(18 258 228)"/>
        <rect x="930" y="260" width="14" height="14" rx="4" fill="${p.c1}" transform="rotate(-22 937 267)"/>
        <rect x="320" y="420" width="12" height="12" rx="3" fill="${p.c2}" transform="rotate(30 326 426)"/>
        <rect x="880" y="430" width="12" height="12" rx="3" fill="${p.c1}" transform="rotate(-16 886 436)"/>
      </g>
    </g>
    ${star(290, 140, 16)}${star(920, 130, 13, p.c2)}${star(1040, 380, 10, p.c1)}${star(170, 360, 9)}`,

  launch: (p) => `
    <g>
      <circle cx="600" cy="290" r="235" fill="url(#blur)" opacity=".45"/>
      <g transform="rotate(32 600 300)">
        <path d="M600 96 C666 160 688 268 664 384 H536 C512 268 534 160 600 96 Z" fill="#130f26" stroke="url(#grad)" stroke-width="9"/>
        <path d="M600 96 C640 136 664 190 676 250 C650 228 628 214 600 210 Z" fill="${p.c2}" opacity=".5"/>
        <circle cx="600" cy="238" r="34" fill="#0a0814" stroke="${p.c2}" stroke-width="6"/>
        <path d="M536 320 L470 420 L540 392 Z" fill="url(#grad)"/>
        <path d="M664 320 L730 420 L660 392 Z" fill="url(#grad)"/>
        <path d="M576 392 Q600 470 560 500 Q600 470 624 500 Q648 470 624 392 Z" fill="${p.c2}" opacity=".85"/>
        <path d="M590 392 Q600 430 584 452 Q600 430 610 452 Q618 430 610 392 Z" fill="#ffffff" opacity=".7"/>
      </g>
      <g fill="none" stroke="url(#grad)" stroke-width="5" stroke-linecap="round" opacity=".6">
        <path d="M250 370 Q330 330 400 350"/>
        <path d="M200 420 Q300 390 370 410" opacity=".55"/>
        <path d="M880 180 Q940 150 1000 170"/>
      </g>
      <circle cx="300" cy="210" r="34" fill="none" stroke="${p.c2}" stroke-opacity=".5" stroke-width="5"/>
      <ellipse cx="300" cy="210" rx="64" ry="20" fill="none" stroke="${p.c2}" stroke-opacity=".35" stroke-width="4" transform="rotate(-18 300 210)"/>
    </g>
    ${star(930, 140, 13)}${star(240, 130, 10, p.c2)}${star(1010, 300, 10, p.c1)}`,

  ecosystem: (p) => `
    <g transform="translate(600 285)">
      <g fill="none" stroke="#ffffff" stroke-opacity=".16" stroke-width="2">
        <ellipse rx="390" ry="150" transform="rotate(-12)"/>
        <ellipse rx="300" ry="205" transform="rotate(28)"/>
      </g>
      <g stroke="url(#grad)" stroke-width="2.5" opacity=".55" fill="none">
        <path d="M-330 120 L-170 -90 L0 20 L190 -120 L380 60"/>
        <path d="M-170 -90 L-20 150 L190 -120"/>
        <path d="M-330 120 L0 20 L380 60"/>
      </g>
      <circle r="80" fill="url(#blur)" opacity=".8"/>
      <circle r="60" fill="url(#grad)"/>
      <circle r="84" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="2"/>
      ${[
        [-330, 120, 20, p.c1],
        [-170, -90, 24, p.c2],
        [190, -120, 22, p.c1],
        [380, 60, 18, p.c2],
        [-20, 150, 20, p.c2],
        [300, 170, 12, '#ffffff'],
      ]
        .map(
          ([x, y, r, c]) =>
            `<circle cx="${x}" cy="${y}" r="${r + 10}" fill="${c}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="#130f26" stroke="${c}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${Math.round(r * 0.36)}" fill="${c}"/>`,
        )
        .join('')}
    </g>
    ${star(1070, 140, 11)}${star(160, 160, 10, p.c2)}`,
};

// 見出し・分類を先に見て、見つからないときだけ説明文を見る。
function themeId(item, text, kind) {
  const head = [item.title, item.name, item.category, item.type].filter(Boolean).join(' ');
  for (const theme of THEMES) if (theme.re.test(head)) return theme.id;
  for (const theme of THEMES) if (theme.re.test(text)) return theme.id;
  return DEFAULT_THEME[kind] || 'ecosystem';
}

function frame(art, p, label, seed) {
  const rand = randomFrom(seed);
  const g1x = Math.round(140 + rand() * 260);
  const g1y = Math.round(110 + rand() * 160);
  const g2x = Math.round(760 + rand() * 260);
  const g2y = Math.round(300 + rand() * 160);
  const rot = Math.round((rand() * 6 - 3) * 10) / 10;
  const dy = Math.round(rand() * 18 - 9);
  const flip = rand() < 0.5 ? -1 : 1;
  // 背景の飾り。カードごとに位置と角度を変える。
  const beamY = Math.round(70 + rand() * 200);
  const beamH = Math.round(70 + rand() * 110);
  const beamRot = Math.round(-24 + rand() * 34);
  const ringX = Math.round(540 + rand() * 120);
  const ringY = Math.round(270 + rand() * 40);
  const ringR = Math.round(250 + rand() * 60);
  const bgFlip = rand() < 0.5;
  const dust = Array.from({ length: 26 }, () => {
    const x = Math.round(50 + rand() * 1100);
    const y = Math.round(115 + rand() * 350);
    const r = Math.round((0.9 + rand() * 1.7) * 10) / 10;
    const o = Math.round((0.14 + rand() * 0.32) * 100) / 100;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="${o}"/>`;
  }).join('');
  const bracket = (x, y, sx, sy) =>
    `<path d="M${x} ${y + sy * 42} V${y} H${x + sx * 42}" fill="none" stroke="#ffffff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>`;
  const grainSeed = (seed % 89) + 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bg" x1="${bgFlip ? 1 : 0}" y1="0" x2="${bgFlip ? 0 : 1}" y2="1"><stop offset="0" stop-color="${p.bg1}"/><stop offset="1" stop-color="${p.bg2}"/></linearGradient>
    <radialGradient id="glowA"><stop offset="0" stop-color="${p.c1}" stop-opacity=".55"/><stop offset="1" stop-color="${p.c1}" stop-opacity="0"/></radialGradient>
    <radialGradient id="glowB"><stop offset="0" stop-color="${p.c2}" stop-opacity=".4"/><stop offset="1" stop-color="${p.c2}" stop-opacity="0"/></radialGradient>
    <radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${p.c2}" stop-opacity=".26"/><stop offset=".55" stop-color="${p.c1}" stop-opacity=".1"/><stop offset="1" stop-color="${p.c1}" stop-opacity="0"/></radialGradient>
    <radialGradient id="vig" cx=".5" cy=".46" r=".78"><stop offset=".56" stop-color="#05040c" stop-opacity="0"/><stop offset="1" stop-color="#05040c" stop-opacity=".62"/></radialGradient>
    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c1}"/><stop offset="1" stop-color="${p.c2}"/></linearGradient>
    <linearGradient id="gradV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.c1}"/><stop offset="1" stop-color="${p.c2}"/></linearGradient>
    <linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.c2}" stop-opacity=".3"/><stop offset="1" stop-color="${p.c2}" stop-opacity="0"/></linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".08"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07060f" stop-opacity="0"/><stop offset="1" stop-color="#07060f" stop-opacity=".92"/></linearGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#ffffff" stroke-opacity=".055"/></pattern>
    <filter id="blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="depth" x="-15%" y="-15%" width="130%" height="140%"><feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#03020a" flood-opacity=".55"/></filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${grainSeed}" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <circle cx="${g1x}" cy="${g1y}" r="380" fill="url(#glowA)"/>
  <circle cx="${g2x}" cy="${g2y}" r="360" fill="url(#glowB)"/>
  <g transform="rotate(${beamRot} 600 300)" opacity=".8">
    <rect x="-80" y="${beamY}" width="1360" height="${beamH}" fill="url(#sheen)"/>
    <rect x="-80" y="${beamY}" width="1360" height="3" fill="${p.c2}" opacity=".22"/>
    <rect x="-80" y="${beamY + beamH}" width="1360" height="3" fill="${p.c1}" opacity=".18"/>
  </g>
  <g fill="none" stroke="#ffffff">
    <circle cx="${ringX}" cy="${ringY}" r="${ringR}" stroke-opacity=".07" stroke-width="2"/>
    <circle cx="${ringX}" cy="${ringY}" r="${ringR + 78}" stroke-opacity=".045" stroke-width="2" stroke-dasharray="14 18"/>
    <circle cx="${ringX}" cy="${ringY}" r="${ringR - 70}" stroke-opacity=".05" stroke-width="2" stroke-dasharray="4 16"/>
  </g>
  <rect width="1200" height="675" fill="url(#grid)"/>
  <circle cx="600" cy="280" r="360" fill="url(#halo)"/>
  ${dust}
  <rect width="1200" height="675" fill="url(#vig)"/>
  <ellipse cx="600" cy="492" rx="320" ry="28" fill="#03020a" opacity=".55" filter="url(#blur)"/>
  <g transform="translate(0 ${dy}) rotate(${rot} 600 300)"><g filter="url(#depth)"><g transform="translate(600 0) scale(${flip} 1) translate(-600 0)">${art}</g></g></g>
  <rect y="424" width="1200" height="251" fill="url(#fade)"/>
  ${bracket(36, 120, 1, 1)}${bracket(1164, 120, -1, 1)}${bracket(1164, 504, -1, -1)}
  <text x="1152" y="519" text-anchor="end" fill="#ffffff" fill-opacity=".55" font-family="'Space Grotesk',system-ui,sans-serif" font-size="20" font-weight="600" letter-spacing="3.5">SOLANA INFO JP</text>
  ${chip(label, p)}
  <rect width="1200" height="675" filter="url(#grain)" opacity=".1" style="mix-blend-mode:overlay"/>
</svg>`;
}

// カードの内容を、テーマ判定に使うひとつの文章にまとめる。
export function artText(item = {}) {
  return [item.title, item.name, item.description, item.summary, item.category, item.type, item.note]
    .filter(Boolean)
    .join(' ')
    .slice(0, 400);
}

// 内容に合わせたイメージ画像を data URI で返す。
export function contentArt(item = {}, kind = 'ecosystem') {
  const text = artText(item);
  const id = themeId(item, text || kind, kind);
  const theme = THEMES.find((t) => t.id === id) || THEMES[THEMES.length - 1];
  const scene = SCENES[id] || SCENES.ecosystem;
  const seed = hash(`${item.title || item.name || text || id}|${id}`);
  const palette = PALETTES[seed % PALETTES.length];
  const svg = frame(scene(palette), palette, theme.label, seed);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s{2,}/g, ' ').trim())}`;
}
