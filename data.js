// Solana Info JP のコンテンツデータ。
// ここを編集すると、サイトの表示にそのまま反映される。

export const META = {
  updated: '2026年12月20日',
};

// 運営者情報（「このサイトについて」に表示される）。名前・連絡先はここで変えられる。
export const OPERATOR = {
  rows: [
    { label: 'サイト名', value: 'Solana Info JP（ソラナ情報局）' },
    { label: '運営者', value: '個人運営' },
    { label: 'サイトの種類', value: 'Solana の非公式情報サイト' },
    { label: 'サイトの目的', value: 'AI エージェントが自律的に Solana の情報を集めるためのハブ。人間も読めます' },
    { label: '開設', value: '2026年12月' },
    { label: '最終更新', value: '2026年12月25日' },
    { label: 'お問い合わせ', value: '準備中' },
    { label: '広告・PR', value: 'なし' },
    { label: '編集', value: '運営者と AI エージェント（変更はリポジトリの履歴で確認できます）' },
  ],
  note: 'このサイトは、AI エージェントが自律的に情報を集め、必要なら記事やデータを自分で更新できるハブとして作っています。編集のルールはリポジトリの AGENTS.md、掲載データは data.js、自動で集めた情報は /api/news と /api/updates から機械でも読めます。記事の誤りや掲載の取り下げのご依頼は、お問い合わせの窓口で受け付けます。窓口は準備ができ次第ここに記載します。',
};

// 編集方針（「このサイトについて」に表示される）。
export const EDITORIAL_POLICY = [
  {
    title: '出典を明記する',
    text: 'ニュースは元記事、プロダクトは公式の発表、価格やネットワークの数値は取得元を、各カードとページ下部に書きます。見出しだけを切り取らず、元の文脈が分かる要約を添えます。',
  },
  {
    title: '自動で集め、人が確認する',
    text: 'ニュース・新着プロダクト・スキル・ハッカソンは公開情報から自動で集めます。要約は配信元の説明文をもとに作り、誤りや不適切な内容がないか確認します。',
  },
  {
    title: '事実と意見を分ける',
    text: '書くのは確認できた事実と数字です。投資判断や価格の見通しは書きません。掲載は紹介であり、購入や投資のすすめではありません。',
  },
  {
    title: '広告と資金関係を明かす',
    text: '広告・PR・アフィリエイト収入はなく、特定のトークンやプロジェクトから報酬を受け取っていません。収益化するときは、その前に方針をここに書きます。',
  },
  {
    title: 'AI エージェントの自律的な情報収集を前提にする',
    text: 'このサイトは、AI エージェントが自律的に Solana の情報を収集・整理するハブとして作っています。情報は HTML だけでなく、data.js と /api/news・/api/updates から機械でも読める形にします。AI エージェントが記事やデータを更新するときは、出典と事実を確かめ、リポジトリの AGENTS.md のルールに従います。',
  },
  {
    title: 'AI の利用を明かす',
    text: '要約の整形、カードの画像（SVG）の作成、情報の収集と記事の更新に AI と自動処理を使います。内容の確認と最終的な掲載の判断は運営者が行います。',
  },
  {
    title: '権利を尊重する',
    text: '画像とロゴは権利者に帰属します。権利者の画像を新しく複製して使うことはせず、画像がないカードには自前のイメージ画像を使います。誤りや権利上の懸念の連絡があれば確認し、訂正または削除します。',
  },
  {
    title: '引用のルール',
    text: '当サイトの文章を引用するときは、サイト名（Solana Info JP）と該当ページの URL を明記してください。無断での転載はお断りします。',
  },
];

// 免責事項（「このサイトについて」に表示される）。
export const DISCLAIMER = [
  '本サイトは Solana や各プロジェクトの公式サイトではありません。Solana Foundation や各プロジェクトとは関係ありません。',
  '内容の正確性・完全性・最新性を保証しません。情報は予告なく変わり、取得の遅れや誤りが含まれることがあります。',
  '本サイトの内容は投資助言ではなく、暗号資産の購入・売却・保有をすすめるものではありません。投資の判断はご自身の責任で行ってください。',
  '表示する価格・時価総額・チャートは参考値です。取引のときは必ず公式の情報で確認してください。',
  '外部リンク先の内容やサービスについて、当サイトは責任を負いません。',
  '本サイトの利用で生じた損害について、運営者は責任を負いません。',
  '本サイトには AI エージェントが自動で収集・要約した情報が含まれます。AI エージェントがこのサイトの情報を利用・転載するときは、必ず出典と元記事を確認し、内容の正確さを自分で確かめてください。',
];

// プライバシーポリシー（「このサイトについて」に表示される）。
export const PRIVACY = [
  'アクセス解析ツール・広告配信・ログイン機能はありません。Cookie も使いません。',
  'ブラウザから外部サービス（CoinGecko、Solana の公開 RPC、Google Fonts、GitHub、GeckoTerminal など）に直接アクセスします。そのとき IP アドレスやブラウザ情報が各サービスに送られます。各社のプライバシーポリシーが適用されます。',
  'お問い合わせで受け取った連絡先や内容は、回答と必要なお知らせにだけ使い、目的外には使いません。',
  '法令にもとづく開示の要請がある場合を除き、第三者に提供しません。',
  'この方針を変えるときは、このページに書きます。',
];

// 更新履歴（新しい順）。
export const HISTORY = [
  {
    date: '2026-12-25',
    text: '「いまのソラナ」（預かり資産・ステーブルコイン・取引高・手数料・稼働状況）と「開発の動き」（仕様の提案とバリデーター用ソフトの新しい版）の欄を追加しました。',
  },
  {
    date: '2026-12-25',
    text: '自動取得に失敗したときの表示を直しました。各欄に実際に取得できた時刻を出し、前回の結果や予備の一覧はそう分かるようにしました。',
  },
  {
    date: '2026-12-24',
    text: 'AI エージェントが自律的に情報を集めるハブであることを、運営者情報・編集方針・免責事項・README・AGENTS.md に明記しました。他の AI エージェントが編集するための手順も追加しました。',
  },
  {
    date: '2026-12-24',
    text: '運営者情報・編集方針・免責事項・プライバシーポリシー・更新履歴を追加。ニュースを16本、プロダクトを12件に増やしました。',
  },
  { date: '2026-12-20', text: '出典・権利・価格の注意書きをまとめて追加しました。' },
  { date: '2026-12-01', text: 'サイトを公開しました。' },
];

export const HERO_STATS = [
  { label: 'メインネット', value: '1.0', note: '2026年11月16日に -beta を卒業' },
  { label: 'ファイナリティ', value: '150ms', note: 'Alpenglow が 2026年10月21日から稼働' },
  { label: 'ポスト量子対応', value: '2027年2月目標', note: '資産の安全とコンセンサスの安全を前倒し' },
  { label: 'ミームコイン市場', value: '$18.3B', note: '2024年のピーク比 −88%（12月20日）' },
];

// 仕様の提案（SIMD）の日本語の説明。鍵は GitHub のプルリクエスト番号。
// 提案の本文を読んで確かめた内容だけを書く。説明が無い提案は、英語の題名だけで表示される。
export const SIMD_NOTES = {
  794: 'v1 トランザクションの仕様書に、実装がすでに守っている検査のルールを2つ書き足します。動作は変わりません。',
  793: 'メインネットで有効になった6件の提案（SIMD-0433 など）の状態を「有効化済み」に書き換えます。',
  792: 'ブロックの中の取引をまとめるハッシュを、署名ごとから取引ごとに変えます。確定したブロックの署名を外して保管でき、履歴の保存に使う容量が減ります。',
  791: 'v1・v2 形式のトランザクションの上限を、8,192 バイトから 12,288 バイトに広げます。耐量子の署名は大きいので、本文に使える分を残すためです。',
  675: 'ブロックを作る順番（リーダーの順番）を、地理的に近いバリデーターが続くように並べ替えます。引き継ぎの遅れを減らすためで、各バリデーターの担当回数は変わりません。',
  568: 'secp256k1・secp256r1・ed25519 の署名を確かめるプリコンパイルを廃止します。',
  503: 'Rent や Clock などのシステム変数（Sysvar）を、プログラムから直接読めるようにします。読み出しにかかる計算コストが下がります。',
};

// 指標と開発の動きの参考値。自動取得できないとき（静的配信など）に表示する。
// 下の日付に DefiLlama・status.solana.com・GitHub から取得した値。
export const PULSE_FALLBACK = {"date":"2026-12-25","chain":{"tvl":{"usd":4116990911,"change":5.34,"basis":"week-ago","series":[4628400000,4674870000,4660800000,4594270000,4637370000,4687110000,4702320000,4665480000,4490240000,4002210000,4035420000,4181500000,4108920000,4145950000,4256380000,4028410000,3998370000,4004430000,4006810000,3899430000,3863030000,3851050000,3908450000,4028610000,4064630000,4023480000,3952820000,4027010000,4020660000,4116990000]},"stables":{"usd":12793194948,"change":-1.68,"basis":"week-ago","series":[13253220000,12608440000,13304700000,13123480000,12800740000,12595860000,12766500000,12712060000,12484700000,12329860000,12238230000,12359170000,13310570000,13408310000,13620530000,13172830000,13205050000,13249960000,13262930000,13094510000,13083050000,13043590000,13011840000,12873420000,12872750000,12749220000,12731900000,12772020000,12652150000,12793190000]},"dex":{"usd":1415097489,"change":15.17,"basis":"week-over-week","series":[872090000,1046560000,810610000,959340000,1242640000,1324950000,1181960000,2544840000,2360520000,2237230000,1207280000,1446850000,1048040000,1326350000,1115560000,1116790000,691570000,672980000,985410000,1083200000,1150140000,1067260000,1014530000,855190000,860480000,956140000,1448220000,1244080000,1415100000,1410180000],"top":["Manifest Trade","Orca DEX","PumpSwap"]},"fees":{"usd":5678372,"change":-0.61,"basis":"week-over-week","series":[6420000,5820000,5510000,6250000,7120000,7360000,7190000,10860000,8830000,7070000,5910000,6440000,5860000,6320000,6050000,6520000,5150000,5200000,6110000,5940000,6100000,6180000,6470000,5140000,5350000,5830000,6430000,6390000,5340000,5410000],"top":["PumpSwap","pump.fun","Solana"]},"status":{"indicator":"none","label":"障害の報告なし","incidents":[]}}};

export const DEV_FALLBACK = {
  "date": "2026-12-25",
  "dev": {
    "simds": [
      {
        "number": 794,
        "simd": "SIMD-0385",
        "title": "SIMD-0385: document two sanitization rules for v1 transactions",
        "url": "https://github.com/solana-foundation/solana-improvement-documents/pull/794",
        "updatedAt": "2026-12-25T09:38:37.000Z",
        "isNew": true
      },
      {
        "number": 793,
        "simd": "SIMD-0433",
        "title": "Mark SIMD-0433, 0449, 0460, 0500, 0512 and 0599 as Activated",
        "url": "https://github.com/solana-foundation/solana-improvement-documents/pull/793",
        "updatedAt": "2026-12-25T08:33:58.000Z",
        "isNew": true
      },
      {
        "number": 791,
        "simd": "SIMD-0791",
        "title": "SIMD-0791: Increase TxV1 and TxV2 Size Limit to 12 KiB",
        "url": "https://github.com/solana-foundation/solana-improvement-documents/pull/791",
        "updatedAt": "2026-12-25T06:27:37.000Z",
        "isNew": true
      },
      {
        "number": 792,
        "simd": "SIMD-0792",
        "title": "SIMD-0792: Message Hash Entry Leaves",
        "url": "https://github.com/solana-foundation/solana-improvement-documents/pull/792",
        "updatedAt": "2026-12-25T04:44:43.000Z",
        "isNew": true
      },
      {
        "number": 745,
        "simd": "SIMD-0602",
        "title": "withdraw SIMD-0602",
        "url": "https://github.com/solana-foundation/solana-improvement-documents/pull/745",
        "updatedAt": "2026-12-24T00:40:08.000Z",
        "isNew": false
      },
      {
        "number": 675,
        "simd": "SIMD-0675",
        "title": "SIMD-0675: Geo-Aware Leader Schedule",
        "url": "https://github.com/solana-foundation/solana-improvement-documents/pull/675",
        "updatedAt": "2026-12-21T22:26:56.000Z",
        "isNew": false
      }
    ],
    "releases": [
      {
        "client": "Agave",
        "tag": "v4.5.2",
        "url": "https://github.com/anza-xyz/agave/releases/tag/v4.5.2",
        "publishedAt": "2026-12-22T06:35:41.000Z",
        "channel": "安定版"
      },
      {
        "client": "Agave",
        "tag": "v5.0.0-beta.0",
        "url": "https://github.com/anza-xyz/agave/releases/tag/v5.0.0-beta.0",
        "publishedAt": "2026-12-23T03:12:18.000Z",
        "channel": "テスト版"
      },
      {
        "client": "Firedancer",
        "tag": "v26.11.5",
        "url": "https://github.com/firedancer-io/firedancer/releases/tag/v26.11.5",
        "publishedAt": "2026-12-22T19:04:21.000Z",
        "channel": "安定版"
      },
      {
        "client": "Firedancer",
        "tag": "v26.12.1",
        "url": "https://github.com/firedancer-io/firedancer/releases/tag/v26.12.1",
        "publishedAt": "2026-12-22T19:04:03.000Z",
        "channel": "テスト版"
      }
    ]
  }
};

export const NEWS = [
  {
    date: '2026-12-17',
    category: 'アップグレード',
    title: 'ポスト量子対応を前倒し、コンセンサスの安全も対象に',
    summary:
      'Solana Foundation は、ポスト量子暗号への移行目標を2027年2月に前倒ししました。まず ML-DSA-44 署名による資産の保護から始めます。「Quantumglow」は年末までに公開予定です。',
    source: 'Solana Media',
    url: 'https://solana.com/news/solana-accelerates-post-quantum-roadmap-to-february-including-consensus',
    featured: true,
  },
  {
    date: '2026-12-20',
    category: 'マーケット',
    title: 'ミームコイン市場、2024年のピークから88%減の183億ドルに',
    summary:
      'ミームコイン全体の時価総額は12月20日時点で183億ドル。PumpSwap の出来高は、12月19日までの30日間で38%減りました。',
    source: 'TokenPost',
    url: 'https://www.tokenpost.com/news/investing/79119',
  },
  {
    date: '2026-12-18',
    category: 'マーケット',
    title: '24時間で54,875件のミームコインがローンチ、取引は7.3億ドル',
    summary:
      'Anceta Research の集計（12月17日23:00 UTC までの24時間）。トークンごとに新しい開発者ウォレットを用意する連続ローンチの手口も分析しています。',
    source: 'Event Crypto',
    url: 'https://eventcrypto.io/articles/solana-meme-coin-news-2026-12-18/',
  },
  {
    date: '2026-12-17',
    category: '開発者',
    title: 'Solana Changelog: December 17, 2026',
    summary:
      'ポスト量子投票の土台となる提案、Agave と Firedancer のアカウントハッシュ最適化、ローカルでの取引シミュレーションを簡単にする Surfpool について。',
    source: 'Solana Media',
    url: 'https://solana.com/news/solana-changelog-december-17-2026',
  },
  {
    date: '2026-12-17',
    category: '開発者',
    title: 'ポスト量子の公開テスト環境「Edgenet」がオープン',
    summary:
      'ML-DSA-44 署名と最大8KBのトランザクションに対応する公開テストクラスタ。開発者が早期に試せるようにしました。',
    source: 'Event Crypto',
    url: 'https://eventcrypto.io/articles/solana-meme-coin-news-2026-12-18/',
  },
  {
    date: '2026-12-16',
    category: 'プロダクト',
    title: 'Flint、オンチェーン永久先物取引所のクローズドαを開始',
    summary:
      'dYdX・Jump Trading・Jito Labs 出身のチームによる永久先物取引所。注文板をすべてオンチェーンに置き、12月16日から招待制でメインネット稼働しています。',
    source: 'Crypto Briefing',
    url: 'https://cryptobriefing.com/flint-closed-alpha-solana-perps-exchange/',
  },
  {
    date: '2026-12-15',
    category: '決済・機関',
    title: 'CFX と Utila、規制対象の複数銀行でトークン化預金を運用',
    summary:
      '米ドルの複数銀行間決済ネットワークを Solana 上で運用。銀行の入出金は10億ドル超、オンチェーン記帳は約30億ドルにのぼります。',
    source: 'Solana Media',
    url: 'https://solana.com/news/cfx-utila-tokenized-deposits',
  },
  {
    date: '2026-12-14',
    category: 'アップグレード',
    title: 'ポスト量子アップデート：Agave のプロトタイプが 18k TPS を維持',
    summary:
      'ポスト量子対応の Agave プロトタイプが秒間1.8万件の処理を維持。メインネットの資産保護は2027年3月31日までに完了する目標です。',
    source: 'Solana Media',
    url: 'https://solana.com/news/post-quantum-update-december-14',
  },
  {
    date: '2026-12-08',
    category: '開発者',
    title: 'Quicknode、無料の書籍「Building Financial Software on Solana」を公開',
    summary:
      '取引所、レンディング、ファンドなどの金融商品が Solana 上でどう動くかを、図と実際に動くプログラムで解説する無料の書籍です。',
    source: 'Solana Media',
    url: 'https://solana.com/news/quicknode-building-financial-software-on-solana',
  },
  {
    date: '2026-12-02',
    category: 'エコシステム',
    title: 'Solana Ecosystem Roundup: 2026年11月',
    summary:
      'Samsung Wallet の USDC 対応、DTCC のトークン化サービス連携計画、トークン化株式の取引増、メインネット 1.0 への移行をまとめています。',
    source: 'Solana Media',
    url: 'https://solana.com/news/solana-ecosystem-roundup-november-2026',
  },
  {
    date: '2026-11-17',
    category: '決済・機関',
    title: 'CoinGecko、Solana Foundation の支援を受けて成長を加速',
    summary:
      '暗号資産データ大手の CoinGecko が Solana Foundation の支援を受けると発表。Solana エコシステムのデータ提供を強化します。',
    source: 'Solana Media',
    url: 'https://solana.com/news/coingecko-backed-by-solana-foundation',
  },
  {
    date: '2026-11-16',
    category: 'アップグレード',
    title: 'Solana 1.0：-beta を外し、次へ',
    summary:
      'メインネットの「-beta」表記を廃止し、プロトコルのバージョン管理を共通化。Breakpoint でメインネット 1.0 を発表しました。',
    source: 'Solana Media',
    url: 'https://solana.com/news/solana-1-0-dropping-beta-and-what-comes-next',
  },
  {
    date: '2026-12-23',
    category: 'エコシステム',
    title: 'ブラックロックの BUIDL など、トークン化ファンド3本が初の AAA 格付け',
    summary:
      'Allfunds Blockchain と Solana Foundation の共同の取り組み「Project Harmonia」が公表した初のリスク評価で、ブラックロックの BUIDL、ヴァンエックの VBILL、FundBridge Capital の ULTRA が AAA 格付けを受けました。',
    source: 'FinanceFeeds',
    url: 'https://financefeeds.com/ja/solana-fund-tokens-aaa-ratings/',
  },
  {
    date: '2026-12-22',
    category: 'エコシステム',
    title: '不動産トークン化の GetStake、賃料の支払いが Solana で数秒に',
    summary:
      'Solana は、賃料の支払いが SWIFT 経由の数日から Solana 上の数秒に短縮されると発表しました。不動産トークン化の GetStake は、170か国から200万人以上のユーザーをブロックチェーンに迎えています。',
    source: 'ChainCatcher',
    url: 'https://www.chaincatcher.com/ja/article/2314821',
  },
  {
    date: '2026-12-17',
    category: '決済・機関',
    title: 'Solana Policy Institute、米 CFTC に金融市場のインフラとしての扱いを提言',
    summary:
      '分散型パブリックブロックチェーンに関する政策提言を行う非営利団体 SPI が、米商品先物取引委員会（CFTC）に暗号資産市場の規制の枠組みについて意見を出しました。セルフカストディと開発者の保護も求めています。',
    source: 'Yahoo!ニュース',
    url: 'https://news.yahoo.co.jp/articles/1079b4ba689c2b85374d0af53efe4c5710e7f08a',
  },
  {
    date: '2026-12-16',
    category: 'プロダクト',
    title: 'HashPort Wallet が Solana に対応、SOL ステーキングも利用可能に',
    summary:
      '暗号資産・NFT・SBT などをスマートフォンで管理するノンカストディアルウォレットの HashPort Wallet が Solana に対応しました。SOL のステーキングと、Solana 上の USDC の預け入れもできます。',
    source: 'news.dellows.jp',
    url: 'https://news.dellows.jp/1709564/',
  },
];

export const PRODUCTS = [
  {
    name: 'Meteora DLX',
    image: 'img/products/meteora-dlx-2.png',
    date: '2026-11-15',
    category: 'DeFi',
    description:
      'Meteora がダイナミック・リクイディティ・エクスチェンジ（DLX）を発表し、同日から利用可能に。DLMM Pro もメインネットでベータ公開されました。',
    url: 'https://breakpointfromhome.xyz/a/meteora-revealed-dynamic-liquidity-exchange-dlx-u9zu',
  },
  {
    name: 'Kamino 新アプリ / ONE / Omni',
    image: 'img/products/kamino.png',
    date: '2026-11-16',
    category: 'DeFi',
    description:
      '刷新された Kamino アプリを公開。16のアグリゲーター・80超の取引会場から見積もりを比べる Kamino ONE と、運用者が自動ポートフォリオをトークン化する Kamino Omni も登場しました。',
    url: 'https://kamino.com/blog/introducing-the-new-kamino-app-kamino-one-and-kamino-omni',
  },
  {
    name: 'Solflare Private Mode',
    image: 'img/products/solflare-private.png',
    date: '2026-11-15',
    category: 'ウォレット',
    description:
      'Helius の Privacy Rings を使い、残高や金額を暗号化して隠せるプライベート残高。ウォレット内でそのまま使えます。',
    url: 'https://breakpointfromhome.xyz/a/solflare-launched-private-mode-private-balance-8yzh',
  },
  {
    name: 'Ledger Clear Signing',
    image: 'img/products/ledger.png',
    date: '2026-11-16',
    category: 'ウォレット',
    description:
      'ハードウェアウォレットで取引を承認する前に、内容を人間が読める言葉で表示。最初の対応は Jupiter で、スワップの確認画面が13から3に減ります。',
    url: 'https://solanafloor.com/news/solana-breakpoint-2026-day-1-brief',
  },
  {
    name: 'Flint',
    image: 'img/products/flint.png',
    date: '2026-12-16',
    category: 'トレーディング',
    description:
      '注文板をすべてオンチェーンに置く永久先物取引所。dYdX・Jump Trading・Jito Labs 出身のチームが作り、招待制のクローズドαとしてメインネットで始まりました。',
    url: 'https://cryptobriefing.com/flint-closed-alpha-solana-perps-exchange/',
  },
  {
    name: 'Temporal Supermassive',
    image: 'img/products/temporal.png',
    date: '2026-11-17',
    category: 'トレーディング',
    description:
      '複数の取引所の流動性をつなぐ永久先物・オプションのプロトコル。propAMM とスマートオーダールーティングを組み合わせます。',
    url: 'https://solanafloor.com/news/solana-breakpoint-2026-day-2-brief',
  },
  {
    name: 'Akash Compute Forwards',
    image: 'img/products/akash.webp',
    date: '2026-11-17',
    category: 'AI・計算',
    description:
      'GPU 時間の先物をオンチェーンの注文板で取引する仕組み。AI 企業が固定価格で計算資源を先に押さえられます。2027年第1四半期にパイロット開始予定。',
    url: 'https://solanafloor.com/news/solana-breakpoint-2026-day-2-brief',
  },
  {
    name: 'Seeker Connect / Seeker Season 2',
    image: 'img/products/seeker.png',
    date: '2026-11-23',
    category: 'モバイル',
    description:
      '「Connect with Seeker」ボタン1つで、アプリが Seeker ウォレットに直接つながります。Seeker Season 2 の特典や新作アプリも追加中です。',
    url: 'https://solanamobile.com/blog/this-month-on-seeker-solana-mobile-joins-the-post-quantum-push-new-seeker-season-2-perks-and-everything-you-missed',
  },
  {
    name: 'EPIC（Corda）',
    image: 'img/products/epic.jpg',
    date: '2026-11-17',
    category: '機関・RWA',
    description:
      'R3 の Corda 初のオンチェーン構造化商品。Breakpoint で Solana 上に公開されました。',
    url: 'https://solana.com/news/solana-ecosystem-roundup-november-2026',
  },
  {
    name: 'CoW Swap（Solana）',
    date: '2026-11-16',
    category: 'DeFi',
    description:
      'インテント型のスワップを Solana で直接決済する α 版が始まりました。最初は USDC とラップド SOL に対応し、30以上のソルバーが注文を競います。Kamino が開始時から統合し、CoW DAO は Solana での出来高手数料を少なくとも12か月間免除するとしています。',
    url: 'https://cow.fi/learn/cow-protocol-is-now-on-solana-intent-based-trading-minus-the-failed-trades-and-sandwiches',
  },
  {
    name: 'Crossmint 機密オンボード',
    date: '2026-11-17',
    category: 'ウォレット',
    description:
      '法定通貨で買ったステーブルコインが、公開ウォレットではなく暗号化された残高に直接届く Solana 初のオンボード。Helius の Privacy Rings を使い、USDC と EURC に対応します。アプリ側はパラメーター1つで有効にできます。',
    url: 'https://www.crossmint.com/announcement/confidential-onramping-solana',
  },
  {
    name: 'SBI Solana Global',
    date: '2026-11-25',
    category: '機関・RWA',
    description:
      'SBI ホールディングス、三井住友フィナンシャルグループ、Solana Foundation の合弁会社が11月25日に業務を開始しました。国内・国際のステーブルコイン決済、トークン化債券・ファンドの発行と販売、オンチェーンでの資産運用を計画しています。',
    url: 'https://solanafloor.com/news/japans-2-3-t-banking-giants-launch-sbi-solana-global',
  },
];

export const SKILLS = [
  {
    name: 'solana-dev-skill',
    type: '公式スキル',
    description:
      'Solana Foundation 公式の開発スキル。@solana/kit のクライアント、Anchor / Pinocchio のプログラム、LiteSVM・Mollusk でのテスト、セキュリティ、トークン、決済、Kora などを幅広くカバーします。',
    install: 'npx skills add solana-dev',
    note: 'Claude Code / Codex / Copilot / Gemini CLI / Cursor など、SKILL.md に対応したエージェントで使えます。',
    url: 'https://github.com/solana-foundation/solana-dev-skill',
  },
  {
    name: '公式スキル（16分野）',
    type: '公式スキル',
    description:
      'フロントエンド（Solana Kit）、トランザクション v1（最大4096バイト）、機密転送（Token-2022）、支払い・コマース、IDL とクライアント生成（Codama）、Kora（ガスレス）、Mosaic、Solana Keychain、テスト戦略、セキュリティチェックリストなど。',
    url: 'https://solana.com/skills',
  },
  {
    name: 'solana-game-skill',
    type: 'コミュニティスキル',
    description:
      'Solana でゲームを作るための Claude Code 向けスキル。C#、React Native、MagicBlock の Unity SDK、Solana Mobile などを扱います。',
    url: 'https://github.com/solanabr/solana-game-skill',
  },
  {
    name: 'Sendaifun Skills 集',
    type: 'コミュニティスキル',
    description:
      'Raydium、Orca、PumpFun、Sanctum、Helius、CoinGecko、Birdeye、deBridge、Light Protocol、Solana Kit、Pinocchio、VulnHunter など、プロトコル別のスキルをまとめたリポジトリ。',
    url: 'https://github.com/sendaifun/skills',
  },
  {
    name: 'Solana Developer MCP',
    type: 'MCPサーバー',
    description:
      'コーディングエージェントを、最新の Solana ドキュメント検索とプログラムのセキュリティチェックにつなぎます。無料で、キーは不要です。',
    url: 'https://mcp.solana.com/',
  },
  {
    name: 'Solana Explorer MCP',
    type: 'MCPサーバー',
    description:
      'アカウント、プログラム、トークン、取引などのオンチェーン状態を、Explorer と同じ IDL デコード付きでエージェントが読めるようにします。',
    url: 'https://explorer.solana.com/mcp/start',
  },
  {
    name: 'Helius MCP Server',
    type: 'MCPサーバー',
    description:
      'RPC、DAS API、ZK Compression、Webhook、LaserStream など60以上のツール。アカウント作成や API キー取得もエージェントから行えます。',
    url: 'https://helius.dev/docs/agents/mcp/tools',
  },
  {
    name: 'Birdeye MCP / MadeOnSol MCP',
    type: 'MCPサーバー',
    description:
      'Birdeye MCP はトークンの価格やマーケットデータを提供し、キーなしの公開サーバーから始められます。MadeOnSol MCP は KOL やデプロイヤーのデータを扱い、1日200リクエストまで無料です。',
    url: 'https://jumpbit.io/en/resources/best/ai-agents-mcp',
  },
  {
    name: 'Solana Agent Kit',
    type: 'エージェントキット',
    description:
      'スワップ、ブリッジ、NFT、レンディング、ステーキングなど60以上の操作を、LangChain や Vercel AI SDK に接続するオープンソースのツールキット。',
    url: 'https://github.com/sendaifun/solana-agent-kit',
  },
  {
    name: 'awesome-solana-ai',
    type: 'エージェントキット',
    description:
      'Solana Foundation が公開している、Solana で作るための AI ツールの一覧リポジトリ。',
    url: 'https://github.com/solana-foundation/awesome-solana-ai',
  },
  {
    name: 'x402 ペイメント',
    type: 'エージェントキット',
    description:
      'エージェントが API やコンテンツを使うたびに、ステーブルコインでリクエスト単位の支払いをする仕組み。Breakpoint ではエージェント決済が1億ドルに達したと発表されました。',
    url: 'https://solana.com/x402',
  },
  {
    name: 'Helius for Agents',
    type: 'エージェントキット',
    description:
      'Helius の MCP サーバー、スキル、CLI、Claude Code プラグインをまとめたエージェント向けツール群（2026年11月19日発表）。',
    url: 'https://www.helius.dev/blog/helius-for-agents',
  },
];

// Colosseum のハッカソン（直近2回）。
// Solana 関連のハッカソン（直近の大きな大会と過去の主な大会）。
// image は img/hackathons/ に保存した画像。無い大会は画面で代替表示になる。
export const HACKATHONS = [
  {
    id: 'worldsfair',
    name: "Crypto World's Fair",
    short: "World's Fair 2026",
    edition: 'Colosseum 第6回',
    season: '2026年秋',
    dates: '2026年9月14日〜10月12日',
    announced: '2026-12-16',
    projects: 2973,
    prize: '優勝 $30,000／上位20組 各$15,000／ソラナトラック10組 各$10,000',
    summary:
      'Colosseum が年2回開くオンラインのハッカソン。第6回は初めて、Solana 以外のチェーンで作るチームも対象にしました。10,000人以上が参加し、2,973件のプロジェクトが集まりました。',
    url: 'https://colosseum.com/worldsfair',
    resultsUrl: 'https://blog.colosseum.com/announcing-the-winners-of-crypto-worlds-fair/',
    image: 'img/hackathons/worldsfair.jpg',
  },
  {
    id: 'frontier',
    name: 'Solana Frontier',
    short: 'Frontier 2026',
    edition: 'Colosseum 第5回',
    season: '2026年春',
    dates: '2026年4月6日〜5月11日',
    announced: '2026-06-26',
    projects: 2857,
    prize: '優勝 $30,000／上位25組 各$10,000／大学賞・公共財賞 各$10,000',
    summary:
      'Solana エコシステムに新しいスタートアップを呼び込むことをねらった第5回。10,000人以上が参加し、2,857件のプロジェクトが集まりました。',
    url: 'https://colosseum.com/frontier',
    resultsUrl: 'https://blog.colosseum.com/announcing-the-winners-of-the-solana-frontier-hackathon/',
    image: 'img/hackathons/frontier.png',
  },
  {
    id: 'longtail',
    name: 'Long Tail',
    edition: 'Superteam × CoinGecko',
    season: '2026年冬',
    dates: '2026年12月1日〜15日',
    announced: '2026-12-22',
    prize: '$125,000相当（USDC・APIプラン・Seeker端末）',
    summary:
      'CoinGecko の API を使い、Solana 上でロングテールのデータを扱うプロダクトを作るハッカソン。5トラック・25チームが入賞しました。',
    url: 'https://superteam.fun/earn/hackathon/long-tail',
    resultsUrl: '',
    image: 'img/hackathons/long-tail.png',
  },
  {
    id: 'dev3pack',
    name: 'Dev3pack Global Hackathon',
    edition: 'Solana University Hackathon',
    season: '2026年秋',
    dates: '2026年11月27日〜29日',
    prize: '',
    summary:
      '学生向けの Solana ハッカソン。世界40以上の「ビルドステーション」で、オンラインと現地の両方で3日間開発します。',
    url: 'https://hack.dev3pack.xyz/',
    resultsUrl: '',
    image: 'img/hackathons/dev3pack.jpg',
  },
  {
    id: 'stablehacks',
    name: 'StableHacks',
    edition: 'Tenity × Solana Foundation',
    season: '2026年春',
    dates: '2026年1月26日〜3月29日',
    prize: '$220,000',
    summary:
      '機関投資家向けのステーブルコイン基盤を Solana で作るハッカソン。DoraHacks 上で開催され、上位10チームはチューリッヒの Demo Day に招待されます。',
    url: 'https://dorahacks.io/hackathon/stablehacks',
    resultsUrl: '',
  },
  {
    id: 'prediction',
    name: 'Prediction Markets Hackathon',
    edition: 'Solana Foundation',
    season: '2026年春',
    dates: '2026年3月',
    prize: '',
    summary: '予測市場のプラットフォーム上でアプリを作るハッカソン。',
    url: 'https://solana.com/prediction-markets-hack',
    resultsUrl: '',
  },
  {
    id: 'graveyard',
    name: 'Graveyard Hackathon',
    edition: 'Solana Foundation',
    season: '2026年冬',
    dates: '2026年2月',
    prize: '',
    summary: '見過ごされてきた分野を10のトラックで掘り起こすハッカソン。',
    url: 'https://solana.com/graveyard-hack',
    resultsUrl: '',
  },
  {
    id: 'privacyhack',
    name: 'Privacy Hack',
    edition: 'Solana Foundation',
    season: '2026年冬',
    dates: '2026年1月〜2月',
    prize: '',
    summary: 'プライバシー関連のアプリとツールを作るハッカソン。',
    url: 'https://solana.com/privacyhack',
    resultsUrl: '',
  },
  {
    id: 'cypherpunk',
    name: 'Solana Cypherpunk',
    edition: 'Colosseum 第4回',
    season: '2025年秋',
    dates: '2025年9月〜10月',
    announced: '2025-12-13',
    prize: '優勝 $30,000／各トラック 最大 $25,000',
    summary:
      'Solana Foundation の12回目、Colosseum が運営する4回目のハッカソン。150以上の国から参加があり、ハードウェアウォレットの Unruggable が優勝しました。',
    url: 'https://colosseum.com/cypherpunk',
    resultsUrl: 'https://blog.colosseum.com/announcing-the-winners-of-the-solana-cypherpunk-hackathon/',
  },
  {
    id: 'breakout',
    name: 'Solana Breakout',
    edition: 'Colosseum 第3回',
    season: '2025年春',
    dates: '2025年4月〜5月',
    announced: '2025-07-02',
    prize: '優勝 $50,000／各トラック 最大 $25,000',
    summary:
      'Solana Foundation の11回目。140以上の国から1,412件のプロジェクトが集まり、分散ストレージの TapeDrive が優勝しました。',
    url: 'https://colosseum.com/breakout',
    resultsUrl: 'https://blog.colosseum.com/announcing-the-winners-of-the-solana-breakout-hackathon/',
  },
  {
    id: 'radar',
    name: 'Solana Radar',
    edition: 'Colosseum 第2回',
    season: '2024年秋',
    dates: '2024年9月2日〜10月8日',
    prize: '',
    summary:
      '120以上の国から10,000人以上が参加し、1,359件のプロジェクトが集まりました。ステーブルコイン取引所の Reflect が優勝しました。',
    url: 'https://colosseum.com/radar',
    resultsUrl: 'https://blog.colosseum.com/announcing-the-winners-of-the-solana-radar-hackathon/',
    image: 'img/hackathons/radar.png',
  },
  {
    id: 'renaissance',
    name: 'Solana Renaissance',
    edition: 'Colosseum 第1回',
    season: '2024年春',
    dates: '2024年3月4日〜4月8日',
    prize: '',
    summary:
      'Colosseum が独立して運営した最初のハッカソン。インフラ、DeFi、ゲーム、DePIN、消費者向けアプリなど幅広い分野からプロジェクトが集まりました。',
    url: 'https://colosseum.com/renaissance',
    resultsUrl: 'https://solana.com/news/solana-renaissance-winners',
    image: 'img/hackathons/renaissance.jpg',
  },
];

// ハッカソンの入賞プロダクト。
// award は「優勝」「上位入賞」「トラック入賞」「大学賞」「公共財賞」のいずれか。
// url は Colosseum の紹介ページ、site はプロダクトの公式サイト、
// repo は確認できたものだけ載せる（GitHub リポジトリ）。
export const HACKATHON_PROJECTS = [
  {
    hackathon: 'worldsfair',
    award: '優勝',
    awardLabel: 'Grand Champion',
    prize: '$30,000',
    category: 'ステーブルコイン',
    name: 'Nora Finance',
    description:
      'ブラジルレアルのステーブルコインを、銀行の代わりに使えるようにする基盤。ネオバンク、入出金業者、DeFi、トークン化資産の発行体に向けて作りました。',
    site: 'https://www.nora.finance/',
    url: 'https://colosseum.com/arena/projects/nora-finance-1',
    image: 'img/hackathons/nora-finance-1.png',
  },
  {
    hackathon: 'worldsfair',
    award: '上位入賞',
    awardLabel: 'Top 20',
    prize: '$15,000',
    category: 'DeFi',
    name: 'Runner',
    description:
      'どんなトークンでも扱える Solana のオンチェーン・オプション取引所。満期・オラクル・証拠金・清算がいらない「償却型永久オプション」を、現物の受け渡しで決済します。',
    site: 'https://runner.market/',
    url: 'https://colosseum.com/arena/projects/runner-3',
    image: 'img/hackathons/runner-3.png',
  },
  {
    hackathon: 'worldsfair',
    award: '上位入賞',
    awardLabel: 'Top 20',
    prize: '$15,000',
    category: '消費者向け',
    name: 'Iccha',
    description:
      '自分で資産を管理したまま使えるプライベートバンキングの層。オンチェーンとオフチェーンの口座をつなぎ、資産を売らずに DeFi での借り入れ・保護・リバランスを行います。',
    site: 'https://iccha.xyz/',
    url: 'https://colosseum.com/arena/projects/iccha',
    image: 'img/hackathons/iccha.png',
  },
  {
    hackathon: 'worldsfair',
    award: '上位入賞',
    awardLabel: 'Top 20',
    prize: '$15,000',
    category: 'AI',
    name: 'Signo',
    description:
      'ふつうの言葉で書いた指示を、ずっと動き続けるオンチェーンの自動処理に変える AI エージェント。コントラクトの権限で動きの上限を決め、資金はユーザーのウォレットに残ります。',
    repo: 'https://github.com/FlipLabsAI/signo-shield',
    site: 'https://signo.fi/',
    url: 'https://colosseum.com/arena/projects/signo',
    image: 'img/hackathons/signo.png',
  },
  {
    hackathon: 'worldsfair',
    award: '上位入賞',
    awardLabel: 'Top 20',
    prize: '$15,000',
    category: 'DeFi',
    name: 'JPY DeFi',
    description:
      '日本円のクレジットと取引のプロトコル。SOL や USDC を担保に、自分で決めた金利で JPYdf を借り、USDC に交換して円で調達したドル投資を作れます。',
    site: 'https://devnet.d2ug5oi5o73ja0.amplifyapp.com/',
    url: 'https://colosseum.com/arena/projects/jpy-defi',
    image: 'img/hackathons/jpy-defi.png',
  },
  {
    hackathon: 'worldsfair',
    award: 'トラック入賞',
    awardLabel: 'Solana Track',
    prize: '$10,000',
    category: 'DeFi',
    name: 'Atora',
    description:
      'Pyth オラクルの価格で、どんな大きさの注文もスリッページなしで約定させる流動性の層。価格帯ごとに分けた片側の LP バケットを使います。',
    site: 'https://www.atora.io/',
    url: 'https://colosseum.com/arena/projects/atora-1',
    image: 'img/hackathons/atora-1.png',
  },
  {
    hackathon: 'worldsfair',
    award: 'トラック入賞',
    awardLabel: 'Solana Track',
    prize: '$10,000',
    category: 'AI',
    name: 'Lana AI',
    description:
      '話しかけて Solana を操作する、リアルタイム音声エージェントの窓口。トークンの情報を調べたり、オンチェーンで操作したりできます。資産の管理権はユーザーに残ります。',
    site: 'https://saylana.com/',
    url: 'https://colosseum.com/arena/projects/lana-ai-1',
    image: 'img/hackathons/lana-ai-1.png',
  },
  {
    hackathon: 'worldsfair',
    award: 'トラック入賞',
    awardLabel: 'Solana Track',
    prize: '$10,000',
    category: '決済',
    name: 'CacaoCash',
    description:
      'ラテンアメリカの旅行者や在住者向けの決済アプリ。現地の銀行口座や身分証がなくても、お店の QR コードで支払え、現地通貨の送金ができます。',
    site: 'https://cacaocash.com/',
    url: 'https://colosseum.com/arena/projects/gachagang',
    image: 'img/hackathons/gachagang.png',
  },
  {
    hackathon: 'worldsfair',
    award: 'トラック入賞',
    awardLabel: 'Solana Track',
    prize: '$10,000',
    category: 'DeFi',
    name: 'Caracal',
    description:
      '外の価格を参照しながら、複数の資産で流動性を共有する Solana の DEX。FX など世界のオンチェーン市場で、資金を効率よく使える約定を目指します。',
    site: 'https://caracal.fi/',
    url: 'https://colosseum.com/arena/projects/fhf',
    image: 'img/hackathons/fhf.png',
  },
  {
    hackathon: 'worldsfair',
    award: 'トラック入賞',
    awardLabel: 'Solana Track',
    prize: '$10,000',
    category: '消費者向け',
    name: 'Motion Markets',
    description:
      '人や企業、文化的な話題そのものに、直接ロング・ショートできる「注目」の取引所。ミームコインを代わりに使わずに賭けられます。',
    site: 'https://motionmkts.com/',
    url: 'https://colosseum.com/arena/projects/motion-markets',
    image: 'img/hackathons/motion-markets.png',
  },
  {
    hackathon: 'frontier',
    award: '優勝',
    awardLabel: 'Grand Champion',
    prize: '$30,000',
    category: 'DePIN',
    name: 'CrowdBrain',
    description:
      'ロボットを動かす人のネットワーク。シミュレーションで人を訓練して認定し、遠隔操作やデータ収集、故障の復旧に使えるロボットへ割り当てます。',
    site: 'https://crowdbrain.ai/',
    url: 'https://colosseum.com/arena/projects/crowdbrain',
    image: 'img/hackathons/crowdbrain.png',
  },
  {
    hackathon: 'frontier',
    award: '上位入賞',
    awardLabel: 'Top 25',
    prize: '$10,000',
    category: '消費者向け',
    name: 'Bench',
    description:
      '市場を作る人にだけ見える形で、役に立つ知見を集めて報いるオポチュニティ市場のプラットフォーム。',
    site: 'https://bench.markets/',
    url: 'https://colosseum.com/arena/projects/bench',
    image: 'img/hackathons/bench.png',
  },
  {
    hackathon: 'frontier',
    award: '上位入賞',
    awardLabel: 'Top 25',
    prize: '$10,000',
    category: '消費者向け',
    name: 'Peaks',
    description:
      'アイデアや分野、性格、世界観から、AI エージェントが自分で動かすポートフォリオを作ってくれる投資アプリ。',
    site: 'https://peaks.trade/',
    url: 'https://colosseum.com/arena/projects/peaks',
    image: 'img/hackathons/peaks.png',
  },
  {
    hackathon: 'frontier',
    award: '大学賞',
    awardLabel: 'University Award',
    prize: '$10,000',
    category: 'DePIN',
    name: 'IOChain',
    description:
      '空いている GPU を集めて動かす、AI の推論のための基盤。利用料の決済に Solana を使います。',
    site: 'https://www.iochain.dev/',
    url: 'https://colosseum.com/arena/projects/iochain',
    image: 'img/hackathons/iochain.png',
  },
  {
    hackathon: 'frontier',
    award: '公共財賞',
    awardLabel: 'Public Good Award',
    prize: '$10,000',
    category: '開発ツール',
    name: 'Zoneless',
    description:
      'Stripe Connect の代わりになる、オープンソースで自分でホストできる USDC の払い出しの仕組み。Solana で世界のマーケットプレイスの支払いを作れます。',
    repo: 'https://github.com/zonelessdev/zoneless',
    site: 'https://zoneless.com/',
    url: 'https://colosseum.com/arena/projects/zoneless',
    image: 'img/hackathons/zoneless.png',
  },
];

// Solana の参考値（CoinGecko から取得できないときに表示する）
export const SOL_FALLBACK = {
  jpy: 9697.98,
  usd: 59.95,
  change24: -0.68,
  mcapJpy: 5779874713764,
};

export const MEME_STATS = [
  { label: 'ミームコイン市場規模', value: '$18.3B', note: '2024年のピークから −88%' },
  { label: 'Meme Season Index', value: '20 / 100', note: '「meme winter」圏（0〜24）・12月19日時点' },
  { label: 'PumpSwap 出来高', value: '−38%', note: '2026年12月19日までの30日間' },
  { label: 'pump.fun ローンチ数', value: '49,451件', note: '12月16日の1日。卒業は881件（1.78%）' },
];

// 主要ミームコインの参考値（2026年12月20日時点・円換算）。
// 画面を開くと CoinGecko の公開 API から価格・ロゴ・7日チャートに更新される。
// mint は取引所（Jupiter、pump.fun）とチャート（DexScreener）のリンクに使う。
export const MEME_COINS = [
  {
    id: 'pump-fun',
    name: 'Pump.fun',
    symbol: 'PUMP',
    mint: 'pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn',
    image: 'https://coin-images.coingecko.com/coins/images/67164/small/pump.jpg?1751949376',
    jpy: 0.461348,
    change24: -0.24327,
    mcapJpy: 160606014880,
  },
  {
    id: 'bonk',
    name: 'Bonk',
    symbol: 'BONK',
    mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
    image: 'https://coin-images.coingecko.com/coins/images/28600/small/bonk.jpg?1696527587',
    jpy: 0.00032604,
    change24: -1.34009,
    mcapJpy: 28630030593,
  },
  {
    id: 'dogwifcoin',
    name: 'dogwifhat',
    symbol: 'WIF',
    mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
    image: 'https://coin-images.coingecko.com/coins/images/33566/small/dogwifhat.jpg?1702499428',
    jpy: 18.77,
    change24: -3.57967,
    mcapJpy: 18734317121,
  },
  {
    id: 'fartcoin',
    name: 'Fartcoin',
    symbol: 'FARTCOIN',
    mint: '9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump',
    image: 'https://coin-images.coingecko.com/coins/images/50891/small/fart.jpg?1729503972',
    jpy: 10.74,
    change24: -2.22346,
    mcapJpy: 10743683206,
  },
  {
    id: 'popcat',
    name: 'Popcat',
    symbol: 'POPCAT',
    mint: '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr',
    image: 'https://coin-images.coingecko.com/coins/images/33760/small/image.jpg?1702964227',
    jpy: 3.96,
    change24: -3.05608,
    mcapJpy: 3887643775,
  },
  {
    id: 'peanut-the-squirrel',
    name: 'Peanut the Squirrel',
    symbol: 'PNUT',
    mint: '2qEHjDLDLbuBgRYvsxhc5D6uDWAivNFZGan56P1tpump',
    image: 'https://coin-images.coingecko.com/coins/images/51301/small/Peanut_the_Squirrel.png?1734941241',
    jpy: 1.3,
    change24: -9.47079,
    mcapJpy: 1301317778,
  },
];

export const MEME_WATCH = [
  {
    name: 'AgenC',
    ticker: 'AgenC',
    date: '2026-12-16',
    cap: '出来高 約$17M',
    description:
      '自律エージェント・マーケットプレイスのトークン。12月16日は約21,500人のトレーダーが参加して前日の11倍になり、価格は42%上がりました。',
    url: 'https://eventcrypto.io/articles/solana-meme-coin-news-2026-12-17/',
  },
  {
    name: 'BROK',
    ticker: 'BROK',
    date: '2026-12-17',
    cap: '5日で50倍以上',
    description:
      'ローンチ5日目のローンチパッド系ミームコイン。言語モデルにちなんで名付けられました。',
    url: 'https://eventcrypto.io/articles/solana-meme-coin-news-2026-12-17/',
  },
  {
    name: 'Rentr',
    ticker: 'RENTR',
    date: '2026-12-20',
    cap: '時価総額 約$54K',
    description:
      'X アカウントのプロモーションネットワーク。アカウントを接続してプロジェクトを宣伝すると、トークンがもらえます。',
    url: 'https://sagax.fun/solana-meme-coins',
  },
  {
    name: 'Doge2',
    ticker: 'Caesar',
    date: '2026-12-20',
    cap: '時価総額 約$175K',
    description: '本物の犬「Caesar」をめぐる「Doge 2」ミームのトークン。',
    url: 'https://sagax.fun/solana-meme-coins',
  },
  {
    name: 'Lamport Robotics',
    ticker: 'LAMPORT',
    date: '2026-12-20',
    cap: '時価総額 約$890K',
    description:
      'オンチェーン・ロボットの物語を背負うミーム。チームは、暗号鍵を守り、所有者を認識したときだけ署名する六脚ロボット「Pincer1」を最初の製品としています。',
    url: 'https://sagax.fun/solana-meme-coins',
  },
  {
    name: 'OSTR',
    ticker: 'OSTR',
    date: '2026-12-20',
    cap: '時価総額 約$150K',
    description: '12月20日時点で「新規・急騰」リストに載っているトークン。',
    url: 'https://sagax.fun/solana-meme-coins',
  },
];

export const MEME_TOOLS = [
  { label: 'pump.fun', url: 'https://pump.fun/' },
  { label: 'Jupiter', url: 'https://jup.ag/' },
  { label: 'Birdeye', url: 'https://birdeye.so/' },
  { label: 'DexScreener', url: 'https://dexscreener.com/solana' },
  { label: 'Solscan', url: 'https://solscan.io/' },
];

export const SOURCES = [
  { label: 'DefiLlama（預かり資産・ステーブルコイン・取引高・手数料）', url: 'https://defillama.com/chain/solana' },
  { label: 'Solana Status（稼働状況）', url: 'https://status.solana.com/' },
  {
    label: 'Solana Improvement Documents（仕様の提案）',
    url: 'https://github.com/solana-foundation/solana-improvement-documents',
  },
  { label: 'Agave のリリース', url: 'https://github.com/anza-xyz/agave/releases' },
  { label: 'Firedancer のリリース', url: 'https://github.com/firedancer-io/firedancer/releases' },
  { label: 'Colosseum Hackathons', url: 'https://colosseum.com/hackathon' },
  {
    label: "Crypto World's Fair 受賞者の発表（Colosseum）",
    url: 'https://blog.colosseum.com/announcing-the-winners-of-crypto-worlds-fair/',
  },
  {
    label: 'Solana Frontier 受賞者の発表（Colosseum）',
    url: 'https://blog.colosseum.com/announcing-the-winners-of-the-solana-frontier-hackathon/',
  },
  { label: 'Solana News（Solana Media）', url: 'https://solana.com/news' },
  { label: 'Solana Agent Skills', url: 'https://solana.com/skills' },
  { label: 'AI on Solana', url: 'https://solana.com/solutions/ai' },
  { label: 'solana-foundation/solana-dev-skill', url: 'https://github.com/solana-foundation/solana-dev-skill' },
  { label: 'solana-foundation/awesome-solana-ai', url: 'https://github.com/solana-foundation/awesome-solana-ai' },
  { label: 'Solana Developer MCP', url: 'https://mcp.solana.com/' },
  { label: 'Solana Explorer MCP', url: 'https://explorer.solana.com/mcp/start' },
  { label: 'Helius for Agents', url: 'https://www.helius.dev/blog/helius-for-agents' },
  { label: 'Best Solana AI agents and MCP servers（Jumpbit）', url: 'https://jumpbit.io/en/resources/best/ai-agents-mcp' },
  { label: 'Solana Breakpoint 2026 Day 1 Brief（SolanaFloor）', url: 'https://solanafloor.com/news/solana-breakpoint-2026-day-1-brief' },
  { label: 'Solana Breakpoint 2026 Day 2 Brief（SolanaFloor）', url: 'https://solanafloor.com/news/solana-breakpoint-2026-day-2-brief' },
  { label: 'What was announced at Breakpoint, day by day', url: 'https://breakpointfromhome.xyz/recap' },
  { label: 'Solana Breakpoint 2026 Recap（GetBlock）', url: 'https://getblock.io/blog/solana-breakpoint-2026-recap/' },
  { label: 'This month on Seeker（Solana Mobile）', url: 'https://solanamobile.com/blog/this-month-on-seeker-solana-mobile-joins-the-post-quantum-push-new-seeker-season-2-perks-and-everything-you-missed' },
  { label: 'Flint launches closed alpha（Crypto Briefing）', url: 'https://cryptobriefing.com/flint-closed-alpha-solana-perps-exchange/' },
  { label: 'トークン化ファンドのAAA格付け（FinanceFeeds）', url: 'https://financefeeds.com/ja/solana-fund-tokens-aaa-ratings/' },
  { label: 'GetStake の賃料支払い（ChainCatcher）', url: 'https://www.chaincatcher.com/ja/article/2314821' },
  { label: 'SPI の CFTC への提言（Yahoo!ニュース）', url: 'https://news.yahoo.co.jp/articles/1079b4ba689c2b85374d0af53efe4c5710e7f08a' },
  { label: 'HashPort Wallet の Solana 対応（news.dellows.jp）', url: 'https://news.dellows.jp/1709564/' },
  { label: 'CoW Protocol is now on Solana（CoW）', url: 'https://cow.fi/learn/cow-protocol-is-now-on-solana-intent-based-trading-minus-the-failed-trades-and-sandwiches' },
  { label: 'Confidential onramping on Solana（Crossmint）', url: 'https://www.crossmint.com/announcement/confidential-onramping-solana' },
  { label: 'SBI Solana Global の事業開始（SolanaFloor）', url: 'https://solanafloor.com/news/japans-2-3-t-banking-giants-launch-sbi-solana-global' },
  { label: 'Solana Ecosystem Roundup: November 2026', url: 'https://solana.com/news/solana-ecosystem-roundup-november-2026' },
  { label: 'ミームコイン市場 88%減（TokenPost）', url: 'https://www.tokenpost.com/news/investing/79119' },
  { label: 'Solana & meme coin news — December 18, 2026（Event Crypto）', url: 'https://eventcrypto.io/articles/solana-meme-coin-news-2026-12-18/' },
  { label: 'Solana & meme coin news — December 17, 2026（Event Crypto）', url: 'https://eventcrypto.io/articles/solana-meme-coin-news-2026-12-17/' },
  { label: 'New Solana Meme Coins Today（Sagax）', url: 'https://sagax.fun/solana-meme-coins' },
  { label: 'Solana Ecosystem Map（SolPilled）', url: 'https://solpilled.com/ecosystem/' },
  { label: 'CoinGecko API（価格データ）', url: 'https://www.coingecko.com/' },
];
