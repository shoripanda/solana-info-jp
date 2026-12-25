import {
  DEV_FALLBACK,
  DISCLAIMER,
  EDITORIAL_POLICY,
  HACKATHONS,
  HACKATHON_PROJECTS,
  HERO_STATS,
  MEME_COINS,
  MEME_STATS,
  MEME_TOOLS,
  MEME_WATCH,
  META,
  NEWS,
  OPERATOR,
  PRIVACY,
  HISTORY,
  PRODUCTS,
  PULSE_FALLBACK,
  SIMD_NOTES,
  SKILLS,
  SOL_FALLBACK,
  SOURCES,
} from './data.js';
import { artText, contentArt } from './art.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function esc(value) {
  return String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
}

const unique = (list) => [...new Set(list)];

function fmtDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${m}月${d}日`;
}

function fmtDateLong(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y}年${m}月${d}日`;
}

function fmtPct(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  return `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(2)}%`;
}

function fmtJpy(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  if (n >= 100) return `¥${n.toLocaleString('ja-JP', { maximumFractionDigits: 0 })}`;
  if (n >= 1) return `¥${n.toLocaleString('ja-JP', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `¥${n.toLocaleString('ja-JP', { maximumSignificantDigits: 4 })}`;
}

function fmtCapJpy(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  if (n >= 1e12) return `¥${(n / 1e12).toFixed(2)}兆`;
  if (n >= 1e8) return `¥${(n / 1e8).toLocaleString('ja-JP', { maximumFractionDigits: 0 })}億`;
  return `¥${(n / 1e4).toFixed(1)}万`;
}

const pctClass = (v) => (Number(v) < 0 ? 'down' : Number(v) > 0 ? 'up' : 'flat');

function nowLabel() {
  return new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
}

const extIcon =
  '<span class="ext" aria-hidden="true">↗</span><span class="sr-only">（新しいタブで開く）</span>';

/* ---------- 絞り込みタブ（件数つき） ---------- */

function setupTabs(bar, values, items, field, onChange, initial = 'すべて') {
  let active = initial;
  const countFor = (v) =>
    v === 'すべて' ? items.length : items.filter((it) => it[field] === v).length;

  const options = ['すべて', ...values];
  bar.innerHTML = options
    .map((v) => {
      const safe = esc(v);
      return `<button type="button" class="filter-btn" aria-pressed="${v === active}" data-value="${safe}">${safe}<span class="tab-count">${countFor(v)}</span></button>`;
    })
    .join('');

  bar.onclick = (event) => {
    const btn = event.target.closest('button[data-value]');
    if (!btn || btn.dataset.value === active) return;
    active = btn.dataset.value;
    for (const b of bar.querySelectorAll('button[data-value]')) {
      b.setAttribute('aria-pressed', String(b.dataset.value === active));
    }
    onChange(active);
  };
}

/* ---------- ティッカー ---------- */

function renderTicker() {
  const group = HERO_STATS.map(
    (s) =>
      `<span class="tick"><span class="tick-label">${esc(s.label)}</span><span class="tick-value">${esc(s.value)}</span><span class="tick-note">${esc(s.note)}</span></span><span class="tick-sep" aria-hidden="true"></span>`,
  ).join('');
  $('#ticker-track').innerHTML = `<div class="ticker-group">${group}</div><div class="ticker-group" aria-hidden="true">${group}</div>`;
}

/* ---------- ティッカーの一時停止 ---------- */

function setupTickerToggle() {
  const ticker = $('.ticker');
  const btn = $('#ticker-toggle');
  if (!ticker || !btn) return;
  btn.addEventListener('click', () => {
    const paused = ticker.classList.toggle('is-paused');
    btn.textContent = paused ? '流す' : '止める';
  });
}

/* ---------- 市況ボード ---------- */

function paintSolBoard(data, liveInfo) {
  const change = Number(data.change24);
  $('#sol-jpy').textContent = fmtJpy(data.jpy);
  $('#sol-usd').textContent = `$${Number(data.usd).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
  $('#sol-mcap').textContent = fmtCapJpy(data.mcapJpy);

  const pill = $('#sol-change');
  pill.textContent = fmtPct(change);
  pill.className = `change-pill ${pctClass(change)}`;
  pill.setAttribute('aria-label', `24時間の変化率 ${fmtPct(change)}`);

  const status = $('#sol-status');
  status.textContent = liveInfo ? `CoinGecko から ${liveInfo.time} に更新` : `参考値（${META.updated}時点）`;
  status.classList.toggle('is-live', Boolean(liveInfo));

  if (data.spark) {
    const sparkBox = $('#sol-spark');
    if (sparkBox) sparkBox.innerHTML = sparkSvg(data.spark, 'sol');
  }

  if (liveInfo) {
    const board = $('#sol-board');
    board.classList.remove('is-updated');
    void board.offsetWidth;
    board.classList.add('is-updated');
  }
}

/* ---------- ニュース ---------- */

function metaHtml(item, extra = '') {
  const when = item.time ? `${fmtDate(item.date)} ${item.time}` : fmtDate(item.date);
  return `
    <div class="meta-row">
      ${extra}
      <span class="tag tag-cat">${esc(item.category)}</span>
      <time datetime="${esc(item.date)}">${esc(when)}</time>
      <span class="src">${esc(item.source)}</span>
    </div>`;
}

// 画像がない・読み込めないカードには、内容に合わせた自前のイメージ画像（art.js）を使う。
const CATEGORY_ART = {
  アップグレード: 'upgrade',
  '決済・機関': 'finance',
  開発者: 'dev',
  プロダクト: 'product',
  マーケット: 'market',
  エコシステム: 'ecosystem',
};

function categoryArt(category) {
  return CATEGORY_ART[category] || 'ecosystem';
}

function placeholderThumb(label, cls = 'thumb', kind = 'ecosystem', item = null) {
  const text = String(label || 'NEWS').trim();
  const art = contentArt(item || { title: text }, kind);
  return `<span class="${cls} thumb-fallback" data-fallback="${esc(text)}" aria-hidden="true"><img src="${art}" alt="" loading="lazy" decoding="async" /></span>`;
}

function thumbHtml(item, cls = 'thumb', fallback = '', kind = 'ecosystem') {
  const attrs = `data-fallback="${esc(fallback)}" data-fallback-kind="${esc(kind)}" data-art-text="${esc(
    artText(item),
  )}"`;
  if (!item.image) {
    return `<span class="${cls} thumb-fallback" ${attrs} aria-hidden="true"><img src="${contentArt(
      item,
      kind,
    )}" alt="" loading="lazy" decoding="async" /></span>`;
  }
  return `<a class="${cls}" ${attrs} href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><img src="${esc(
    item.image,
  )}" alt="" loading="lazy" decoding="async" /></a>`;
}

function fmtUsd(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  if (n >= 1) return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${n.toLocaleString('en-US', { maximumSignificantDigits: 3 })}`;
}

function newsItemHtml(n) {
  return `
    <article class="news-item">
      ${thumbHtml(n, 'thumb', n.source, categoryArt(n.category))}
      ${metaHtml(n)}
      <h3><a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">${esc(n.title)} ${extIcon}</a></h3>
      ${n.summary ? `<p>${esc(n.summary)}</p>` : ''}
    </article>`;
}

let newsState = { items: NEWS, live: false, updatedAt: null, stale: false };
let newsFilter = 'すべて';

function renderNews() {
  const all = newsFilter === 'すべて';
  const items = [...newsState.items]
    .sort((a, b) => ((a.publishedAt || a.date) < (b.publishedAt || b.date) ? 1 : -1))
    .filter((n) => all || n.category === newsFilter);
  const lead = all ? items[0] : null;
  const rest = lead ? items.slice(1) : items;

  $('#news-featured').innerHTML = lead
    ? `
    <article class="lead">
      ${thumbHtml(lead, 'thumb lead-thumb', lead.source, categoryArt(lead.category))}
      ${metaHtml(lead, '<span class="tag tag-lead">注目</span>')}
      <h3 class="lead-title"><a href="${esc(lead.url)}" target="_blank" rel="noopener noreferrer">${esc(lead.title)} ${extIcon}</a></h3>
      ${lead.summary ? `<p>${esc(lead.summary)}</p>` : ''}
      <a class="entry-link" href="${esc(lead.url)}" target="_blank" rel="noopener noreferrer">元記事を読む ${extIcon}</a>
    </article>`
    : '';

  $('#news-list').innerHTML =
    rest.map(newsItemHtml).join('') ||
    '<p class="empty">この条件のニュースはありません。「すべて」に戻すと全件を表示します。</p>';

  $('#news-count').textContent = all ? `全${items.length}本` : `${items.length}本`;
}

function syncNewsFilters() {
  const values = unique(newsState.items.map((n) => n.category));
  if (!values.includes(newsFilter)) newsFilter = 'すべて';
  setupTabs(
    $('#news-filters'),
    values,
    newsState.items,
    'category',
    (value) => {
      newsFilter = value;
      renderNews();
    },
    newsFilter,
  );
}

// 取得できた時刻の表示。今日でなければ日付も付け、古い結果が新しく見えないようにする。
function updatedLabel(iso, stale) {
  const at = new Date(iso);
  const sameDay = at.toDateString() === new Date().toDateString();
  const text = at.toLocaleString('ja-JP', {
    ...(sameDay ? {} : { month: 'numeric', day: 'numeric' }),
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${text} 更新${stale ? '（前回の結果）' : ''}`;
}

function paintNewsStatus() {
  const status = $('#news-status');
  if (!status) return;
  status.textContent = newsState.live
    ? updatedLabel(newsState.updatedAt, newsState.stale)
    : `参考情報（${META.updated}時点）`;
  status.classList.toggle('is-live', newsState.live && !newsState.stale);
}

/* ---------- 新着ニュースの取得（5分ごと） ---------- */

const NEWS_REFRESH_MS = 5 * 60 * 1000;
// 注目の1本と、横5列の一覧3段（15本）で16本。一覧を空きなく埋める。
const NEWS_TARGET = 16;

function newsTitleKey(title) {
  return String(title || '')
    .replace(/[\s　「」『』、。・（）()【】\[\]！!？?：:—–\-…,.]/g, '')
    .toLowerCase();
}

function sharedLongText(a, b) {
  const short = a.length <= b.length ? a : b;
  const long = a.length <= b.length ? b : a;
  for (let i = 0; i + 5 <= short.length; i += 1) {
    if (long.includes(short.slice(i, i + 5))) return true;
  }
  return false;
}

// 同じ記事・同じ話題かどうかを、URL と見出しの重なりで見分ける。
function isSameStory(a, b) {
  if (a.url && a.url === b.url) return true;
  const ka = newsTitleKey(a.title);
  const kb = newsTitleKey(b.title);
  if (ka === kb) return true;
  if (ka.length >= 5 && kb.length >= 5 && sharedLongText(ka, kb)) return true;
  const wordsB = new Set(kb.match(/[a-z0-9]{4,}/g) || []);
  return (ka.match(/[a-z0-9]{4,}/g) || []).some((w) => wordsB.has(w));
}

// 自動で集めた本数が16本に届かないときは、data.js のニュースから足す。
function fillNews(items) {
  const out = [...items];
  for (const item of [...NEWS].sort((a, b) => (a.date < b.date ? 1 : -1))) {
    if (out.length >= NEWS_TARGET) break;
    if (out.some((n) => isSameStory(n, item))) continue;
    out.push(item);
  }
  return out;
}

async function loadNews() {
  try {
    const res = await fetch('/api/news', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (!data || data.ok === false || !data.updatedAt || !Array.isArray(data.items) || !data.items.length) return;
    newsState = {
      items: fillNews(data.items),
      live: true,
      updatedAt: data.updatedAt,
      stale: Boolean(data.stale),
    };
    syncNewsFilters();
    renderNews();
    paintNewsStatus();
  } catch {
    // 取得できないときは、前回表示した内容をそのまま残す
  }
}

/* ---------- 新規プロダクト ---------- */

function renderProducts(filter = 'すべて') {
  const items = PRODUCTS.filter((p) => filter === 'すべて' || p.category === filter).sort((a, b) =>
    a.date < b.date ? 1 : -1,
  );
  $('#product-grid').innerHTML =
    items
      .map(
        (p) => `
      <article class="entry">
        ${thumbHtml(p, 'thumb', p.category, 'product')}
        <div class="meta-row">
          <span class="tag tag-cat">${esc(p.category)}</span>
          <time datetime="${esc(p.date)}">${fmtDate(p.date)}</time>
        </div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.description)}</p>
        <a class="entry-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">発表を見る ${extIcon}</a>
      </article>`,
      )
      .join('') ||
    '<p class="empty">この条件のプロダクトはありません。「すべて」に戻すと全件を表示します。</p>';

  $('#products-count').textContent = filter === 'すべて' ? `全${items.length}件` : `${items.length}件`;
}

/* ---------- スキル・MCP ---------- */

const tagClassByType = {
  公式スキル: 'tag-official',
  'MCPサーバー': 'tag-mcp',
  エージェントキット: 'tag-kit',
};

function renderSkills(filter = 'すべて') {
  const items = SKILLS.filter((s) => filter === 'すべて' || s.type === filter);
  $('#skill-grid').innerHTML =
    items
      .map((s) => {
        const tagClass = tagClassByType[s.type] || 'tag-neutral';
        return `
      <article class="entry">
        <div class="meta-row">
          <span class="tag ${tagClass}">${esc(s.type)}</span>
        </div>
        <h3>${esc(s.name)}</h3>
        <p>${esc(s.description)}</p>
        ${
          s.install
            ? `<div class="cmd"><code>${esc(s.install)}</code><button class="copy-btn" type="button" data-copy="${esc(s.install)}" aria-label="コマンドをコピー"><span>コピー</span></button></div>`
            : ''
        }
        ${s.note ? `<p class="entry-note">${esc(s.note)}</p>` : ''}
        <a class="entry-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">詳しく見る ${extIcon}</a>
      </article>`;
      })
      .join('') ||
    '<p class="empty">この条件の項目はありません。「すべて」に戻すと全件を表示します。</p>';

  $('#skills-count').textContent = filter === 'すべて' ? `全${items.length}件` : `${items.length}件`;
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 下の予備の方法を使う
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function setupCopyButtons() {
  const timers = new WeakMap();
  $('#skill-grid').addEventListener('click', async (event) => {
    const btn = event.target.closest('.copy-btn');
    if (!btn) return;
    const label = btn.querySelector('span');
    const ok = await copyText(btn.dataset.copy || '');
    label.textContent = ok ? 'コピーしました' : 'コピーできません';
    btn.classList.toggle('is-done', ok);
    const sr = $('#sr-status');
    if (sr) {
      sr.textContent = '';
      setTimeout(() => {
        sr.textContent = ok
          ? 'コマンドをコピーしました。'
          : 'コピーできませんでした。コマンドを選んで手動でコピーしてください。';
      }, 50);
    }
    clearTimeout(timers.get(btn));
    timers.set(
      btn,
      setTimeout(() => {
        label.textContent = 'コピー';
        btn.classList.remove('is-done');
      }, 1800),
    );
  });
}

/* ---------- ハッカソン ---------- */

const awardClassByLevel = {
  優勝: 'tag-award',
  上位入賞: 'tag-cat',
  トラック入賞: 'tag-official',
  大学賞: 'tag-neutral',
  公共財賞: 'tag-neutral',
};

function renderHackathons() {
  const byId = new Map(HACKATHONS.map((h) => [h.id, h]));

  $('#hackathon-list').innerHTML = HACKATHONS.map((h) => {
    const shown = HACKATHON_PROJECTS.filter((p) => p.hackathon === h.id).length;
    return `
      <article class="entry hack">
        ${thumbHtml(h, 'thumb', h.short || h.name, 'hackathon')}
        <div class="meta-row">
          <span class="tag tag-cat">${esc(h.edition)}</span>
          ${h.announced ? `<time datetime="${esc(h.announced)}">${fmtDate(h.announced)} 発表</time>` : ''}
        </div>
        <h3>${esc(h.name)}</h3>
        <p class="hack-meta">${esc(h.dates)}・${esc(h.season)}</p>
        <p>${esc(h.summary)}</p>
        ${
          h.projects
            ? `<dl class="hack-stats">
          <div><dt>応募プロジェクト</dt><dd>${h.projects.toLocaleString('en-US')}件</dd></div>
          ${shown ? `<div><dt>このサイトで紹介</dt><dd>${shown}件</dd></div>` : ''}
        </dl>`
            : ''
        }
        ${h.prize ? `<p class="hack-meta">賞金: ${esc(h.prize)}</p>` : ''}
        <div class="entry-links">
          <a class="entry-link" href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">公式ページ ${extIcon}</a>
          ${h.resultsUrl ? `<a class="entry-link" href="${esc(h.resultsUrl)}" target="_blank" rel="noopener noreferrer">受賞者の発表 ${extIcon}</a>` : ''}
        </div>
      </article>`;
  }).join('');

  $('#hackathon-grid').innerHTML = HACKATHON_PROJECTS.map((p) => {
    const h = byId.get(p.hackathon);
    const tagClass = awardClassByLevel[p.award] || 'tag-neutral';
    return `
      <article class="entry">
        ${thumbHtml(p, 'thumb', p.name, 'hackathon')}
        <div class="meta-row">
          <span class="tag ${tagClass}">${esc(p.award)}</span>
          <span class="tag tag-neutral">${esc(p.category)}</span>
          <span class="src">${esc(h ? h.short : '')}</span>
        </div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.description)}</p>
        <p class="entry-note">${esc(p.awardLabel)}${p.prize ? `・賞金 ${esc(p.prize)}` : ''}</p>
        <div class="entry-links">
          ${p.site ? `<a class="entry-link" href="${esc(p.site)}" target="_blank" rel="noopener noreferrer">公式サイト ${extIcon}</a>` : ''}
          ${p.repo ? `<a class="entry-link" href="${esc(p.repo)}" target="_blank" rel="noopener noreferrer">GitHub リポジトリ ${extIcon}</a>` : ''}
          <a class="entry-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">紹介ページ ${extIcon}</a>
        </div>
      </article>`;
  }).join('');

  $('#hackathons-count').textContent = `入賞作 ${HACKATHON_PROJECTS.length}件`;
}

/* ---------- ミームコイン ---------- */

function renderMemeStats() {
  $('#meme-stats').innerHTML = MEME_STATS.map(
    (s) => `
      <div class="fact">
        <p class="fact-label">${esc(s.label)}</p>
        <p class="fact-value">${esc(s.value)}</p>
        <p class="fact-note">${esc(s.note)}</p>
      </div>`,
  ).join('');
}

// 7日分の価格から小さな折れ線チャートを作る。
function sparkSvg(values, id) {
  if (!Array.isArray(values) || values.length < 2) return '';
  const w = 120;
  const h = 40;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [
    ((i / (values.length - 1)) * w).toFixed(1),
    (h - 2 - ((v - min) / span) * (h - 4)).toFixed(1),
  ]);
  const line = pts.map((pt) => pt.join(',')).join(' ');
  const up = values[values.length - 1] >= values[0];
  const color = up ? 'var(--up)' : 'var(--down)';
  const gid = `spark-${id}`;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity="0.3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${line} ${w},${h} 0,${h}" fill="url(#${gid})"/>
    <polyline points="${line}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

function weekChange(values) {
  if (!Array.isArray(values) || values.length < 2) return null;
  const first = values[0];
  const last = values[values.length - 1];
  if (!first) return null;
  return (last / first - 1) * 100;
}

function tradeLinksHtml(coin) {
  if (!coin.mint) return '';
  const m = encodeURIComponent(coin.mint);
  const links = [
    [`https://jup.ag/swap/SOL-${m}`, `${coin.symbol} を取引`],
    [`https://dexscreener.com/solana/${m}`, 'チャート'],
    [`https://pump.fun/coin/${m}`, 'pump.fun'],
  ];
  return `<div class="meme-links">${links
    .map(
      ([url, label]) =>
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${esc(label)} ${extIcon}</a>`,
    )
    .join('')}</div>`;
}

function renderMemeCards(live, time = '') {
  $('#meme-grid').innerHTML = MEME_COINS.map((c) => {
    const week = weekChange(c.spark);
    return `
      <article class="meme-card">
        <div class="meme-head">
          ${c.image ? `<img class="coin-logo" data-letter="${esc(c.symbol.slice(0, 2))}" src="${esc(c.image)}" alt="" width="36" height="36" loading="lazy" decoding="async" />` : `<span class="coin-logo coin-logo-fallback">${esc(c.symbol.slice(0, 2))}</span>`}
          <div>
            <h3>${esc(c.name)}</h3>
            <span class="sym">$${esc(c.symbol)}</span>
          </div>
        </div>
        <div class="meme-chart">${sparkSvg(c.spark, c.id)}</div>
        <div class="meme-price">
          <span class="meme-jpy">${fmtJpy(c.jpy)}</span>
          <span class="change-pill ${pctClass(c.change24)}">${fmtPct(c.change24)}</span>
          <span class="meme-change-label">24時間</span>
        </div>
        <dl class="meme-facts">
          <div><dt>時価総額</dt><dd>${fmtCapJpy(c.mcapJpy)}</dd></div>
          <div><dt>7日</dt><dd class="${week === null ? '' : pctClass(week)}">${week === null ? '—' : fmtPct(week)}</dd></div>
        </dl>
        ${tradeLinksHtml(c)}
      </article>`;
  }).join('');

  const status = $('#meme-status');
  status.textContent = live
    ? `CoinGecko から ${time} に更新（円換算・チャートは7日）`
    : `参考値（${META.updated}時点・円換算）`;
  status.classList.toggle('is-live', Boolean(live));
}

function renderMemeTools() {
  $('#meme-tools').innerHTML = MEME_TOOLS.map(
    (t) =>
      `<a class="tool-link" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">${esc(t.label)} ${extIcon}</a>`,
  ).join('');
}

function renderMemeWatch() {
  $('#meme-watch').innerHTML = MEME_WATCH.map(
    (m) => `
      <article class="entry">
        <div class="meta-row">
          <span class="watch-cap">${esc(m.cap)}</span>
          <time datetime="${esc(m.date)}">${fmtDate(m.date)}</time>
        </div>
        <h3>${esc(m.name)} <span class="sym">$${esc(m.ticker)}</span></h3>
        <p>${esc(m.description)}</p>
        <a class="entry-link" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">出典を見る ${extIcon}</a>
      </article>`,
  ).join('');

  const status = $('#meme-watch-status');
  if (status) status.textContent = '参考情報（2026年12月16日〜20日の発表から）';
  renderMemeTools();
}

function renderTrendingMemes(items) {
  if (!Array.isArray(items) || !items.length) return;
  $('#meme-watch').innerHTML = items
    .map((t) => {
      const links = [
        t.mint ? [`https://jup.ag/swap/SOL-${encodeURIComponent(t.mint)}`, `${t.symbol} を取引`] : null,
        t.pool ? [`https://dexscreener.com/solana/${encodeURIComponent(t.pool)}`, 'チャート'] : null,
      ].filter(Boolean);
      const facts = [
        `価格 ${fmtUsd(t.priceUsd)}`,
        `24時間 ${fmtPct(t.change24)}`,
        t.marketCapUsd ? `時価総額 ${fmtUsd(t.marketCapUsd)}` : '',
        t.volume24 ? `出来高 ${fmtUsd(t.volume24)}` : '',
      ].filter(Boolean);
      const sym = String(t.symbol || '?');
      const logo = t.image
        ? `<img class="coin-logo" data-letter="${esc(sym.slice(0, 2))}" src="${esc(t.image)}" alt="" width="30" height="30" loading="lazy" decoding="async" />`
        : `<span class="coin-logo coin-logo-fallback">${esc(sym.slice(0, 2))}</span>`;
      return `
      <article class="entry">
        <div class="meta-row">
          <span class="tag tag-cat">トレンド</span>
          ${t.createdAt ? `<span class="src">${esc(String(t.createdAt).slice(0, 10))} 作成</span>` : ''}
        </div>
        <h3 class="trend-name">${logo}<span>${esc(t.symbol)} <span class="sym">${esc(t.pair)}</span></span></h3>
        <p>${esc(facts.join('・'))}</p>
        <div class="entry-links">
          ${links
            .map(
              ([url, label]) =>
                `<a class="entry-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${extIcon}</a>`,
            )
            .join('')}
        </div>
      </article>`;
    })
    .join('');
  $('#meme-watch-status').textContent = 'Solana のトレンドトークン・自動取得';
  renderMemeTools();
}

/* ---------- 各セクションの自動更新（プロダクト・スキル・ハッカソン・トレンド） ---------- */

function renderLiveProducts(items) {
  const head = $('#product-live-head');
  const grid = $('#product-live');
  if (!grid) return;
  if (!Array.isArray(items) || !items.length) {
    head.hidden = true;
    grid.hidden = true;
    return;
  }
  grid.innerHTML = items
    .map(
      (p) => `
      <article class="entry">
        ${thumbHtml(p, 'thumb', p.source, 'product')}
        <div class="meta-row">
          <span class="tag tag-official">ローンチ</span>
          <time datetime="${esc(p.date)}">${fmtDate(p.date)}</time>
          <span class="src">${esc(p.source)}</span>
        </div>
        <h3><a class="entry-title-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.title)} ${extIcon}</a></h3>
        ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}
      </article>`,
    )
    .join('');
  head.hidden = false;
  grid.hidden = false;
  $('#product-live-status').textContent = `${items.length}件・記事から自動抽出`;
}

function renderLiveSkills(items) {
  const head = $('#skill-live-head');
  const grid = $('#skill-live');
  if (!grid) return;
  const known = new Set(SKILLS.map((s) => s.url.replace(/\/$/, '').toLowerCase()));
  const fresh = (Array.isArray(items) ? items : [])
    .filter((s) => !known.has(String(s.url).replace(/\/$/, '').toLowerCase()))
    .slice(0, 6);
  if (!fresh.length) {
    head.hidden = true;
    grid.hidden = true;
    return;
  }
  grid.innerHTML = fresh
    .map((s) => {
      const topics = (Array.isArray(s.topics) ? s.topics : []).slice(0, 4);
      const updated = s.updatedAt ? `${daysAgo(s.updatedAt)}に更新` : '';
      const facts = [
        `★ ${Number(s.stars).toLocaleString('en-US')}`,
        s.language ? esc(s.language) : '',
        updated ? `<time datetime="${esc(s.updatedAt)}">${esc(updated)}</time>` : '',
      ]
        .filter(Boolean)
        .join(' ・ ');
      return `
      <article class="entry">
        <div class="meta-row">
          <span class="tag ${s.type === 'MCPサーバー' ? 'tag-mcp' : 'tag-official'}">${esc(s.type)}</span>
          <span class="src">${facts}</span>
        </div>
        <h3><a class="entry-title-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)} ${extIcon}</a></h3>
        ${s.description ? `<p>${esc(s.description)}</p>` : ''}
        ${
          topics.length
            ? `<p class="entry-note">${topics.map((t) => `#${esc(t)}`).join(' ')}</p>`
            : ''
        }
      </article>`;
    })
    .join('');
  head.hidden = false;
  grid.hidden = false;
  $('#skill-live-status').textContent = `Solana 関連のみ・GitHub の新着と人気順・${fresh.length}件`;
}

function daysAgo(iso) {
  const t = new Date(`${iso}T00:00:00Z`).getTime();
  if (Number.isNaN(t)) return '';
  const days = Math.floor((Date.now() - t) / 86400000);
  if (days <= 0) return '今日';
  if (days === 1) return '昨日';
  if (days < 30) return `${days}日前`;
  if (days < 365) return `${Math.floor(days / 30)}か月前`;
  return `${Math.floor(days / 365)}年前`;
}

function renderLiveHackathons(items) {
  const head = $('#hackathon-live-head');
  const grid = $('#hackathon-live');
  if (!grid) return;
  if (!Array.isArray(items) || !items.length) {
    head.hidden = true;
    grid.hidden = true;
    return;
  }
  grid.innerHTML = items
    .map((h) => {
      const dateText = h.start
        ? `${fmtDate(h.start.slice(0, 10))}${h.deadline ? `〜${fmtDate(h.deadline.slice(0, 10))}` : ''}`
        : '';
      const money = h.prizeUsd
        ? `賞金 $${Number(h.prizeUsd).toLocaleString('en-US')}`
        : h.status === 'funding' && h.goalUsd
          ? `賞金目標 $${Number(h.goalUsd).toLocaleString('en-US')} を募集中`
          : '';
      const deadlineMs = h.deadline ? new Date(h.deadline).getTime() : 0;
      const daysLeft = deadlineMs > Date.now() ? Math.ceil((deadlineMs - Date.now()) / 86400000) : 0;
      return `
      <article class="entry">
        ${thumbHtml(h, 'thumb', h.title, 'hackathon')}
        <div class="meta-row">
          <span class="tag ${h.status === 'completed' ? 'tag-neutral' : 'tag-award'}">${esc(h.statusLabel)}</span>
          ${daysLeft ? `<span class="tag tag-official">締切まであと${daysLeft}日</span>` : ''}
          ${dateText ? `<time datetime="${esc((h.start || h.deadline).slice(0, 10))}">${esc(dateText)}</time>` : ''}
        </div>
        <h3><a class="entry-title-link" href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">${esc(h.title)} ${extIcon}</a></h3>
        ${h.description ? `<p>${esc(h.description)}</p>` : ''}
        ${money ? `<p class="entry-note">${esc(money)}</p>` : ''}
      </article>`;
    })
    .join('');
  head.hidden = false;
  grid.hidden = false;
  $('#hackathon-live-status').textContent = 'hackathons.solana.com から自動取得';
}

/* ---------- いまのソラナ（指標） ---------- */

const PULSE_METRICS = [
  ['tvl', '預かり資産（TVL）', 'DeFi のアプリに預けられている資産の合計'],
  ['stables', 'ステーブルコイン', 'Solana の上で発行されている残高'],
  ['dex', 'DEX の取引高', '分散型取引所での直近24時間の売買額'],
  ['fees', '手数料', '利用者がアプリとチェーンに払った直近24時間の額'],
];
const CHANGE_BASIS = { 'week-ago': '7日前より', 'week-over-week': '前の週より' };

// 金額を日本語の単位で表す。数字と単位は大きさを変えて表示するので分けて返す。
function usdParts(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return ['—', ''];
  if (n >= 1e8) return [(n / 1e8).toFixed(1), '億ドル'];
  if (n >= 1e4) return [Math.round(n / 1e4).toLocaleString('en-US'), '万ドル'];
  return [Math.round(n).toLocaleString('en-US'), 'ドル'];
}

// 30日の動き。増減の色は直近7日の差と食い違うことがあるので、線には付けない。
function trendSvg(values) {
  if (!Array.isArray(values) || values.length < 2) return '';
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const points = values
    .map((v, i) => `${((i / (values.length - 1)) * 120).toFixed(1)},${(38 - ((v - min) / span) * 36).toFixed(1)}`)
    .join(' ');
  return `<svg class="pulse-trend" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}

function renderPulse(chain) {
  $('#pulse-grid').innerHTML = PULSE_METRICS.map(([key, label, about]) => {
    const m = chain[key];
    if (!m) {
      return `<div class="pulse-item"><p class="fact-label">${label}</p><p class="pulse-value">—</p><p class="fact-note">いまは取得できていません。</p></div>`;
    }
    const [num, unit] = usdParts(m.usd);
    const change = Number.isFinite(m.change)
      ? `<p class="pulse-change ${pctClass(m.change)}">${CHANGE_BASIS[m.basis] || ''} ${fmtPct(m.change)}</p>`
      : '';
    const top = Array.isArray(m.top) && m.top.length ? `<br />多い順：${m.top.map(esc).join('、')}` : '';
    return `
      <div class="pulse-item">
        <p class="fact-label">${label}</p>
        <p class="pulse-value">${esc(num)}<span>${unit}</span></p>
        ${change}
        ${trendSvg(m.series)}
        <p class="fact-note">${about}${top}</p>
      </div>`;
  }).join('');

  const health = $('#pulse-health');
  const st = chain.status;
  if (!st) {
    health.textContent = '—';
    health.className = '';
    return;
  }
  const incident = Array.isArray(st.incidents) && st.incidents[0];
  health.className = st.indicator === 'none' ? 'is-ok' : 'is-warn';
  health.innerHTML =
    esc(st.label) +
    (incident && incident.url
      ? `<br /><a class="entry-link" href="${esc(incident.url)}" target="_blank" rel="noopener noreferrer">${esc(incident.name)} ${extIcon}</a>`
      : '');
}

/* ---------- 開発の動き（提案とバリデーター用ソフト） ---------- */

function isoDay(iso) {
  // 日本時間の日付にする。
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? '' : new Date(t + 9 * 3600000).toISOString().slice(0, 10);
}

function renderDev(dev) {
  const simds = Array.isArray(dev.simds) ? dev.simds : [];
  $('#dev-simds').innerHTML =
    simds
      .map((s) => {
        const day = isoDay(s.updatedAt);
        const note = s.note || SIMD_NOTES[s.number] || '';
        const link = `<a class="entry-title-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ${extIcon}</a>`;
        return `
      <article class="entry dev-item">
        <div class="meta-row">
          <span class="tag tag-mcp">${esc(s.simd)}</span>
          ${s.isNew ? '<span class="tag tag-official">新しい提案</span>' : ''}
          ${day ? `<time datetime="${day}">${fmtDate(day)}に更新</time>` : ''}
        </div>
        ${note ? `<p class="dev-note">${esc(note)}</p><h4 class="dev-title">${link}</h4>` : `<h4 class="dev-title is-main">${link}</h4>`}
      </article>`;
      })
      .join('') || '<p class="empty">いまは取得できていません。</p>';

  const releases = Array.isArray(dev.releases) ? dev.releases : [];
  $('#dev-releases').innerHTML =
    releases
      .map((r) => {
        const day = isoDay(r.publishedAt);
        return `
      <article class="entry dev-release">
        <div class="meta-row">
          <span class="tag ${r.channel === '安定版' ? 'tag-official' : 'tag-neutral'}">${esc(r.channel)}</span>
          ${day ? `<time datetime="${day}">${fmtDate(day)}</time>` : ''}
        </div>
        <h4><a class="entry-title-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.client)} <span class="dev-tag">${esc(r.tag)}</span> ${extIcon}</a></h4>
      </article>`;
      })
      .join('') || '<p class="empty">いまは取得できていません。</p>';
}

// 指標と開発の動きは、取得できたときだけ描き直す。取れないときは前の表示を残す。
function paintBoard(statusId, base, info, render, data) {
  if (!data) return;
  try {
    render(data);
    $(`#${statusId}`).textContent = base;
    paintSectionStatus(statusId, info || {});
  } catch {
    // 表示に失敗しても、ほかの欄は更新する
  }
}

const UPDATES_REFRESH_MS = 5 * 60 * 1000;

const LIVE_SECTIONS = [
  ['products', renderLiveProducts, 'product-live-status'],
  ['skills', renderLiveSkills, 'skill-live-status'],
  ['hackathons', renderLiveHackathons, 'hackathon-live-status'],
  ['trending', renderTrendingMemes, 'meme-watch-status'],
];

function paintSectionStatus(id, info) {
  const status = document.getElementById(id);
  if (!status || !status.textContent) return;
  if (info.updatedAt) status.textContent += `・${updatedLabel(info.updatedAt, info.stale)}`;
  else if (info.snapshotDate) status.textContent += `・予備の一覧（${fmtDate(info.snapshotDate)}時点）`;
  status.classList.toggle('is-live', Boolean(info.updatedAt) && !info.stale);
}

async function loadUpdates() {
  try {
    const res = await fetch('/api/updates', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (!data || data.ok === false) return;
    for (const [key, render, statusId] of LIVE_SECTIONS) {
      // 取得できなかった欄は、前に表示した内容と時刻をそのまま残す。
      if (!Array.isArray(data[key]) || !data[key].length) continue;
      try {
        render(data[key]);
        paintSectionStatus(statusId, (data.sections && data.sections[key]) || {});
      } catch {
        // 1つの欄の表示に失敗しても、ほかの欄は更新する
      }
    }
    const info = data.sections || {};
    paintBoard('pulse-status', 'DefiLlama・Solana Status から自動取得', info.chain, renderPulse, data.chain);
    paintBoard('dev-status', 'GitHub から自動取得', info.dev, renderDev, data.dev);
  } catch {
    // 取得できないときは、前回表示した内容をそのまま残す
  }
}

/* ---------- 運営者情報・編集方針 ---------- */

function renderAbout() {
  const info = $('#operator-info');
  if (info) {
    info.innerHTML = OPERATOR.rows
      .map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd></div>`)
      .join('');
  }
  const note = $('#operator-note');
  if (note) note.textContent = OPERATOR.note || '';

  const policy = $('#editorial-policy');
  if (policy) {
    policy.innerHTML = EDITORIAL_POLICY.map(
      (p) => `<li><strong>${esc(p.title)}</strong><p>${esc(p.text)}</p></li>`,
    ).join('');
  }

  const disclaimer = $('#disclaimer-list');
  if (disclaimer) disclaimer.innerHTML = DISCLAIMER.map((t) => `<li>${esc(t)}</li>`).join('');

  const privacy = $('#privacy-list');
  if (privacy) privacy.innerHTML = PRIVACY.map((t) => `<li>${esc(t)}</li>`).join('');

  const history = $('#history-list');
  if (history) {
    history.innerHTML = HISTORY.map(
      (h) => `<li><time datetime="${esc(h.date)}">${esc(fmtDateLong(h.date))}</time><span>${esc(h.text)}</span></li>`,
    ).join('');
  }
}

/* ---------- 出典 ---------- */

function renderSources() {
  $('#sources-list').innerHTML = SOURCES.map(
    (s) =>
      `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ${extIcon}</a></li>`,
  ).join('');
}

/* ---------- 価格の取得（取れないときは参考値のまま） ---------- */

async function loadLive() {
  try {
    const ids = MEME_COINS.map((c) => c.id).join(',');
    const [solRes, memesRes] = await Promise.all([
      fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=jpy,usd&include_24hr_change=true&include_market_cap=true',
      ),
      fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=jpy&ids=solana,${ids}&order=market_cap_desc&sparkline=true&price_change_percentage=24h`,
      ),
    ]);
    if (!solRes.ok || !memesRes.ok) return;

    const sol = (await solRes.json()).solana;
    const markets = await memesRes.json();
    if (!sol || !Array.isArray(markets)) return;

    const time = nowLabel();
    const solMarket = markets.find((m) => m.id === 'solana');
    paintSolBoard(
      {
        jpy: sol.jpy,
        usd: sol.usd,
        change24: sol.usd_24h_change,
        mcapJpy: sol.jpy_market_cap,
        spark: solMarket && solMarket.sparkline_in_7d ? solMarket.sparkline_in_7d.price : null,
      },
      { time },
    );

    let updated = 0;
    for (const m of markets) {
      const target = MEME_COINS.find((c) => c.id === m.id);
      if (!target || typeof m.current_price !== 'number') continue;
      target.jpy = m.current_price;
      if (typeof m.price_change_percentage_24h === 'number') {
        target.change24 = m.price_change_percentage_24h;
      }
      if (typeof m.market_cap === 'number') target.mcapJpy = m.market_cap;
      if (m.image) target.image = m.image;
      if (m.sparkline_in_7d && Array.isArray(m.sparkline_in_7d.price)) {
        target.spark = m.sparkline_in_7d.price;
      }
      updated += 1;
    }
    if (updated > 0) renderMemeCards(true, time);
  } catch {
    // 通信できないときは参考値を表示したままにする
  }
}

/* ---------- スロットとエポック（取得できなければ「—」のまま） ---------- */

const SLOT_MS = 400;
let chain = null;

function paintSlot() {
  if (!chain) return;
  const slot = chain.slot + Math.floor((performance.now() - chain.at) / SLOT_MS);
  $('#chain-slot').textContent = slot.toLocaleString('en-US');
}

// エポックの進み具合。残り時間は、1スロット 0.4 秒として見積もる。
function paintEpoch(info) {
  const index = Number(info.slotIndex);
  const total = Number(info.slotsInEpoch);
  if (!Number.isFinite(index) || !(total > 0)) return;
  const ratio = Math.min(1, Math.max(0, index / total));
  const hours = ((total - index) * SLOT_MS) / 3600000;
  const left = hours >= 1 ? `約${Math.round(hours)}時間` : `約${Math.max(1, Math.round(hours * 60))}分`;
  $('#pulse-epoch').textContent = `${info.epoch}（${Math.floor(ratio * 100)}% 経過・次まで${left}）`;
  $('#pulse-epoch-bar').style.width = `${(ratio * 100).toFixed(1)}%`;
}

// 直近1分の取引数から、1秒あたりの件数を出す。バリデーターの投票は数えない。
async function loadSpeed(endpoint) {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getRecentPerformanceSamples', params: [1] }),
    });
    if (!res.ok) return;
    const sample = ((await res.json()).result || [])[0];
    const tps = sample && Number(sample.numNonVoteTransactions) / Number(sample.samplePeriodSecs);
    if (!Number.isFinite(tps) || tps <= 0) return;
    $('#pulse-tps').textContent = `1秒に約${Math.round(tps).toLocaleString('en-US')}件（投票を除く）`;
  } catch {
    // 取得できないときは、前の表示のままにする
  }
}

const RPC_ENDPOINTS = [
  'https://solana-rpc.publicnode.com',
  'https://api.mainnet-beta.solana.com',
];

async function loadChain() {
  for (const endpoint of RPC_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getEpochInfo' }),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const info = data && data.result;
      if (!info || !Number.isFinite(Number(info.absoluteSlot))) continue;
      chain = {
        slot: Number(info.absoluteSlot),
        epoch: Number(info.epoch),
        at: performance.now(),
      };
      $('#chain-epoch').textContent = String(info.epoch);
      paintSlot();
      paintEpoch(info);
      loadSpeed(endpoint);
      return;
    } catch {
      // 次の接続先を試す
    }
  }
  // 取得できないときは「—」のままにする
}

/* ---------- ナビの現在位置と進捗バー ---------- */

function setupScrollUi() {
  const links = $$('.nav a[data-spy]');
  const sections = links
    .map((a) => document.getElementById(a.dataset.spy))
    .filter(Boolean);
  const bar = $('#scroll-progress-bar');
  let ticking = false;

  const update = () => {
    ticking = false;

    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${ratio})`;

    const line = 140;
    let currentId = null;
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= line) currentId = sec.id;
    }
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
      currentId = sections[sections.length - 1].id;
    }

    for (const a of links) {
      const on = a.dataset.spy === currentId;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}

function init() {
  $('#meta-updated').textContent = META.updated;

  renderTicker();
  setupTickerToggle();
  paintSolBoard(SOL_FALLBACK, null);

  renderPulse(PULSE_FALLBACK.chain);
  $('#pulse-status').textContent = `参考値（${fmtDate(PULSE_FALLBACK.date)}時点）`;
  renderDev(DEV_FALLBACK.dev);
  $('#dev-status').textContent = `参考情報（${fmtDate(DEV_FALLBACK.date)}時点）`;

  syncNewsFilters();
  renderNews();
  paintNewsStatus();

  const onImageError = (event) => {
    const img = event.target;
    if (!img || img.tagName !== 'IMG') return;
    if (img.classList.contains('coin-logo')) {
      const span = document.createElement('span');
      span.className = 'coin-logo coin-logo-fallback';
      span.textContent = img.dataset.letter || '?';
      img.replaceWith(span);
      return;
    }
    const thumb = img.closest && img.closest('.thumb');
    if (thumb) {
      const art = contentArt(
        { title: thumb.dataset.artText || thumb.dataset.fallback || '' },
        thumb.dataset.fallbackKind || 'ecosystem',
      );
      // 画像が読み込めないときは、内容に合わせた自前のイメージ画像に差し替える。
      if (!img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = '1';
        img.src = art;
        return;
      }
      const box = document.createElement('span');
      box.className = `${thumb.classList.contains('lead-thumb') ? 'thumb lead-thumb' : 'thumb'} thumb-fallback`;
      box.innerHTML = `<img src="${art}" alt="" />`;
      thumb.replaceWith(box);
    }
  };
  for (const sel of ['#news-featured', '#news-list', '#product-grid', '#product-live', '#hackathon-list', '#hackathon-grid', '#hackathon-live', '#meme-grid', '#meme-watch']) {
    const box = $(sel);
    if (box) box.addEventListener('error', onImageError, true);
  }

  setupTabs(
    $('#product-filters'),
    unique(PRODUCTS.map((p) => p.category)),
    PRODUCTS,
    'category',
    renderProducts,
  );
  renderProducts();

  setupTabs($('#skill-filters'), unique(SKILLS.map((s) => s.type)), SKILLS, 'type', renderSkills);
  renderSkills();
  setupCopyButtons();

  renderHackathons();

  renderMemeStats();
  renderMemeCards(false);
  renderMemeWatch();
  renderAbout();
  renderSources();

  setupScrollUi();

  loadLive();
  loadChain();
  setInterval(paintSlot, SLOT_MS);
  setInterval(loadChain, 45000);

  loadNews();
  loadUpdates();
  setInterval(() => {
    if (!document.hidden) loadNews();
  }, NEWS_REFRESH_MS);
  setInterval(() => {
    if (!document.hidden) loadUpdates();
  }, UPDATES_REFRESH_MS);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      loadNews();
      loadUpdates();
    }
  });
}

init();
