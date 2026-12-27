# 公開の手順と、公開前に決めること

このファイルは運営者向けの手順書です。公開用のファイル（`sites/assets`）には入りません。`- [ ]` が残っている間は、`npm run check:release` が不合格になります。済んだら `- [x]` に変えてください。

## 1. 公開前に必ず決めること（運営者）

- [ ] **お問い合わせ先**: X の @reposapo と、運営者のテレグラムにします（2026年12月27日に決定）。`data.js` の `OPERATOR` には @reposapo だけを書いてあります。テレグラムのユーザー名を足したら `- [x]` にします。
- [x] **運営者名の出し方**: 「Shorixyz」と表示します（2026年12月27日に決定）。
- [ ] **サイト名**: Solana Foundation の商標のルール（https://solana.com/branding ）では、商標をほかの名前や一般的な語と組み合わせるには書面の許可が要るとされています。「Solana Info JP」はこれに当たる可能性があります。許可を取るか、Solana を含まない名前に変えます。ルールの原文は自動では開けなかったので、公開前に運営者が読んで確かめてください。
- [ ] **DefiLlama の数字**: 規約に「許可なくデータを再掲載しない」とあります。「いまのソラナ」の預かり資産・ステーブルコイン・取引高・手数料の4つが当たります。許可を取るか、4つを外します。

## 2. 公開の直前に行うこと

1. `node sites/translate-news.mjs` で、英語の見出しの訳を新しくする
2. `npm run build:sites` で公開用のファイルを作る
3. `npm run check:release` が合格するか見る
4. ブランチを `master` に取り込む
5. Freebuff の Sites 機能で、`sites/manifest.json` を指定してプレビューに出す
6. プレビューで、日本語版、英語版、`/api/news`、`/api/updates`、`/robots.txt`、`/sitemap.xml`、無い URL（404 になるか）を見る
7. 本番に出す

問題があったときは、1つ前のコミットに戻して、2から同じ手順で出し直します。

## 3. 公開したあと

- Google Search Console と Bing Webmaster Tools に登録し、`/sitemap.xml` を送る
- X などに URL を貼り、共有画像が出るか見る
- 独自ドメインを使うときは、規約とプライバシーポリシーの URL が変わらないうちに移す
- 見出しの訳は自動では増えない。`node sites/translate-news.mjs` を動かして出し直す。訳が無い記事は英語のまま出る

## 4. 広告を載せる前に行うこと

- プライバシーポリシーと編集方針を先に直し、広告の会社と、送られる情報を書く
- 広告の欄に「広告」「PR」と表示する
- CoinGecko の規約により、賭博に関わる広告は載せない。CoinGecko の広告に見えるものも避ける
- EU などの読者に向けた、同意の画面が要るか確かめる
- 規約が見つからなかった媒体に、下のひな形で許可を頼む

## 5. ニュースの媒体の利用条件（2026年12月26日に確認）

| 媒体 | 確認した結果 | 扱い |
| --- | --- | --- |
| Helius、AMBCrypto、CryptoTicker、あたらしい経済 | 開いた規約・免責のページに、見出しとリンクの掲載を禁じる記述は見つからなかった | 使う |
| CRYPTO TIMES、JinaCoin | 引用には URL・タイトル・サイト名の表記が要る | 表記して使う |
| Blockworks | データ製品の再配布を禁じている。ニュースの見出しについての記述は見つからなかった | 使う |
| SolanaFloor、DL News、Bitcoinist | 利用規約のページが見つからなかった | 使う。許可を頼む |
| U.Today、BeInCrypto、BeInCrypto Japan | 規約のページを開けなかった | 使う。許可を頼む |
| CoinPost | 私的利用以外の複製・公開を禁じている | 使わない |
| The Block | 自動での収集と、RSS リーダー以外での RSS の利用を禁じている | 使わない |
| Decrypt | 非商用に限る | 使わない |
| crypto.news、CryptoPotato | 商用と、公開の場での表示を禁じている | 使わない |
| Cryptonews、FinanceFeeds | 無断の複製を禁じている | 使わない |
| The Defiant | robots.txt で、RSS のある `/api/` を拒否している | 使わない |
| CoinDesk、CryptoSlate、Cointelegraph、BitTimes、Bing と Google ニュースの RSS | 非商用に限るか、自動での収集を禁じている | 使わない |

許可が取れた媒体は、`news.mjs` の `FEEDS` に足します。これは法律の専門家による確認ではありません。

## 6. 許可を頼むメールのひな形

### 日本語

件名: Solana Info JPでのRSS見出し等の掲載許可について

```text
[媒体名] ご担当者様

日本語と英語の非公式Solana情報サイト「Solana Info JP」（[サイトのURL]）を運営する[運営者名]です。

貴媒体のRSSの見出し・リンク・媒体名・日時だけを掲載したく、ご連絡しました。本文と画像は掲載しません。英語の見出しは、日本語訳を添えて並べることがあります。

現在は広告を掲載していませんが、将来は掲載する可能性があります。この利用をご許可いただけますか。条件や表記の決まりがありましたら、お知らせください。許可をいただくまで掲載しません。

よろしくお願いいたします。

[運営者名]
[連絡先]
```

### 英語

Subject: Permission to display RSS headlines and related details on Solana Info JP

```text
Dear [Outlet] team,

My name is [Operator name], and I run Solana Info JP ([Site URL]), an unofficial Solana information site in Japanese and English.

I would like permission to display only the headlines, links, outlet name, and dates and times from your RSS feed. We will not publish article text or images. We may display Japanese translations alongside English headlines.

The site currently has no advertising, but we may add it in the future. Would you allow this use? Please let us know if you have any conditions or attribution requirements. We will not publish this material until we receive your permission.

Thank you for considering this request.

[Operator name]
[Contact]
```

DefiLlama と Solana Foundation に頼むときは、「RSS の見出し」のところを、使いたい数字やサイト名に書き換えます。
