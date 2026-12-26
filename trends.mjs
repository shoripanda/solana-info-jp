/* ---------- 注目度（何社が同じ話題を報じたか）の計算 ---------- */
/*
 * 見出しの似かたと、固有名詞の重なりで、同じ話題の記事をまとめる。
 * まとめ方は last30days-skill（MIT, Copyright (c) 2026 Matt Van Horn）の
 * dedupe.py・cluster.py・entity_extract.py の一部を JavaScript に移したもの。
 * 許諾の全文は THIRD_PARTY.md にある。
 */

// どの記事にも出る言葉は、同じ話題かどうかの手がかりにならない。
const STOPWORDS = new Set(
  ('the a an to for how is in of on and with from by at this that it what are do can as its was has new says said ' +
    'will about after now all not out up more also but who year first over into than they their could ' +
    'solana sol crypto cryptocurrency blockchain token tokens network price market news').split(' '),
);
const TITLE_THRESHOLD = 0.42;
const ENTITY_THRESHOLD = 0.45;
const MIN_SHARED_ENTITIES = 2;
// 同じ話題とみなす、公開時刻の差の上限。
const MAX_GAP_MS = 3 * 24 * 60 * 60 * 1000;

const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/solana|ソラナ/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function ngrams(text) {
  const set = new Set();
  for (let i = 0; i + 3 <= text.length; i++) set.add(text.slice(i, i + 3));
  return set;
}

function shared(a, b) {
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return n;
}

function jaccard(a, b) {
  const n = shared(a, b);
  return n ? n / (a.size + b.size - n) : 0;
}

// 大文字で始まる語・数字を含む語・カタカナや漢字の語を、固有名詞の候補にする。
function entities(title) {
  const words = title.match(/[A-Za-z][A-Za-z0-9.-]*|\d[\d,.]+|[ァ-ヶー]{3,}|[一-龠]{2,}/g) || [];
  return new Set(
    words
      .map((w) => w.replace(/[.,-]+$/, ''))
      .filter((w) => w.length > 2 || /\d|[一-龠]/.test(w))
      // 年は話題の手がかりにならない。
      .filter((w) => !/^20\d\d$/.test(w))
      .filter((w) => /^[A-Z]|\d|[ァ-ヶ一-龠]/.test(w))
      .map((w) => w.toLowerCase())
      .filter((w) => !STOPWORDS.has(w) && !['ソラナ', '仮想通貨', '暗号資産', '発表', '開始'].includes(w)),
  );
}

function prepare(item) {
  const text = normalize(item.title);
  return {
    item,
    time: Date.parse(item.publishedAt),
    grams: ngrams(text),
    words: new Set(text.split(' ').filter((w) => w.length > 1 && !STOPWORDS.has(w))),
    names: entities(item.title),
  };
}

function sameStory(a, b) {
  if (Math.abs(a.time - b.time) > MAX_GAP_MS) return false;
  if (Math.max(jaccard(a.grams, b.grams), jaccard(a.words, b.words)) >= TITLE_THRESHOLD) return true;
  const n = shared(a.names, b.names);
  return n >= MIN_SHARED_ENTITIES && n / Math.min(a.names.size, b.names.size) >= ENTITY_THRESHOLD;
}

// 報じた媒体の数を主に、新しさを従にした点数。1日半たつごとに半分になる。
function score(outlets, time, now) {
  const days = Math.max(0, now - time) / (24 * 60 * 60 * 1000);
  return (1 + 2 * Math.log2(outlets)) * 0.5 ** (days / 1.5);
}

// 上位を1つの媒体が占めないように、媒体ごとの本数に上限をつける。
export function limitPerSource(stories, limit, max) {
  const used = new Map();
  const out = [];
  for (const story of stories) {
    const n = used.get(story.source) || 0;
    if (n >= max) continue;
    used.set(story.source, n + 1);
    out.push(story);
    if (out.length >= limit) break;
  }
  return out;
}

/** 記事を話題ごとにまとめ、注目度の高い順に返す。各話題は、いちばん新しい記事で代表する。 */
export function rankStories(items, now = Date.now()) {
  const groups = [];
  const prepared = items.map(prepare).sort((a, b) => b.time - a.time);
  for (const entry of prepared) {
    // 先頭の記事とだけ比べる。つながりで別の話題まで広がるのを防ぐ。
    const group = groups.find((g) => sameStory(g[0], entry));
    if (group) group.push(entry);
    else groups.push([entry]);
  }
  return groups
    .map((group) => {
      const seen = new Set();
      const coverage = group
        .filter(({ item }) => !seen.has(item.source) && seen.add(item.source))
        .map(({ item }) => ({ source: item.source, url: item.url }));
      return { ...group[0].item, coverage, score: score(coverage.length, group[0].time, now) };
    })
    .sort((a, b) => b.score - a.score || (a.publishedAt < b.publishedAt ? 1 : -1));
}
