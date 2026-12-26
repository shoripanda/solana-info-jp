import * as DATA from './data.js';
import { contentArt } from './art.js';
import { isEn, localize, t } from './i18n.js';

const {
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
  TERMS,
} = localize({ ...DATA });

const ALL = t('すべて');

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function esc(value) {
  return String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
}

const unique = (list) => [...new Set(list)];

// 日付だけの文字列（2026-12-25）を、表示中の言語の書き方にする。
const isoAsDate = (iso) => new Date(`${iso}T00:00:00Z`);

function fmtDate(iso) {
  if (isEn) return isoAsDate(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const [, m, d] = iso.split('-').map(Number);
  return `${m}月${d}日`;
}

function fmtDateLong(iso) {
  if (isEn) return isoAsDate(iso).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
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

// 日本語版は円、英語版は米ドルで表示する。
const CURRENCY = isEn ? 'usd' : 'jpy';
const fmtPrice = (v) => (isEn ? fmtUsd(v) : fmtJpy(v));
const fmtCap = (v) => (isEn ? fmtUsd(v) : fmtCapJpy(v));

const pctClass = (v) => (Number(v) < 0 ? 'down' : Number(v) > 0 ? 'up' : 'flat');

function nowLabel() {
  return new Date().toLocaleTimeString(isEn ? 'en-US' : 'ja-JP', { hour: isEn ? 'numeric' : '2-digit', minute: '2-digit' });
}

const extIcon = `<span class="ext" aria-hidden="true">↗</span><span class="sr-only">${t('（新しいタブで開く）')}</span>`;

/* ---------- 絞り込みタブ（件数つき） ---------- */

function setupTabs(bar, values, items, field, onChange, initial = ALL) {
  let active = initial;
  const countFor = (v) =>
    v === ALL ? items.length : items.filter((it) => it[field] === v).length;

  const options = [ALL, ...values];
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
    btn.textContent = t(paused ? '流す' : '止める');
  });
}

/* ---------- 市況ボード ---------- */

function paintSolBoard(data, liveInfo) {
  const change = Number(data.change24);
  const yen = fmtJpy(data.jpy);
  const usd = fmtUsd(data.usd);
  $('#sol-price').textContent = isEn ? usd : yen;
  $('#sol-other').textContent = isEn ? yen : usd;
  $('#sol-mcap').textContent = fmtCap(data.mcap);

  const pill = $('#sol-change');
  pill.textContent = fmtPct(change);
  pill.className = `change-pill ${pctClass(change)}`;
  pill.setAttribute('aria-label', t('24時間の変化率 {pct}', { pct: fmtPct(change) }));

  const status = $('#sol-status');
  status.textContent = liveInfo
    ? t('CoinGecko から {time} に更新', { time: liveInfo.time })
    : t('参考値（{date}時点）', { date: META.updated });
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
  // 日本語版は日本時間、英語版は見ている人の地域の時刻。
  let when = item.time ? `${fmtDate(item.date)} ${item.time}` : fmtDate(item.date);
  if (isEn && item.publishedAt) {
    when = new Date(item.publishedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  return `
    <div class="meta-row">
      ${extra}
      <span class="tag tag-cat">${esc(item.category)}</span>
      <time datetime="${esc(item.date)}">${esc(when)}</time>
      <span class="src">${esc(item.source)}</span>
    </div>`;
}

// カードの絵は、内容に合わせて art.js が作る。外部の画像は読み込まない。
const CATEGORY_ART = {
  [t('アップグレード')]: 'upgrade',
  [t('決済・機関')]: 'finance',
  [t('開発者')]: 'dev',
  [t('プロダクト')]: 'product',
  [t('マーケット')]: 'market',
  [t('エコシステム')]: 'ecosystem',
};

function thumbHtml(item, kind = 'ecosystem', cls = 'thumb') {
  return `<span class="${cls}" aria-hidden="true"><img src="${contentArt(item, kind)}" alt="" loading="lazy" decoding="async" /></span>`;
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

// 何社が報じたか。2社以上のときに、ほかの媒体の記事へのリンクと一緒に出す。
function coverageHtml(n) {
  const others = (n.coverage || []).filter((c) => c.url !== n.url);
  if (!others.length) return '';
  const links = others
    .slice(0, 4)
    .map((c) => `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.source)} ${extIcon}</a>`)
    .join(' ');
  return `<p class="coverage"><strong>${t('{n}社が報道', { n: others.length + 1 })}</strong> ${links}</p>`;
}

const foreignTag = (n) => (n.foreign ? `<span class="tag tag-foreign">${t('英語記事')}</span>` : '');

function newsItemHtml(n) {
  return `
    <article class="news-item">
      ${thumbHtml(n, CATEGORY_ART[n.category])}
      ${metaHtml(n, foreignTag(n))}
      <h3><a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">${esc(n.title)} ${extIcon}</a></h3>
      ${n.summary ? `<p>${esc(n.summary)}</p>` : ''}
      ${coverageHtml(n)}
    </article>`;
}

let newsState = { items: NEWS, live: false, updatedAt: null, stale: false };
let newsFilter = ALL;

function renderNews() {
  const all = newsFilter === ALL;
  const items = [...newsState.items]
    .filter((n) => all || n.category === newsFilter);
  const lead = all ? items[0] : null;
  const rest = lead ? items.slice(1) : items;

  $('#news-featured').innerHTML = lead
    ? `
    <article class="lead">
      ${thumbHtml(lead, CATEGORY_ART[lead.category], 'thumb lead-thumb')}
      ${metaHtml(lead, `<span class="tag tag-lead">${t('注目')}</span>${foreignTag(lead)}`)}
      <h3 class="lead-title"><a href="${esc(lead.url)}" target="_blank" rel="noopener noreferrer">${esc(lead.title)} ${extIcon}</a></h3>
      ${lead.summary ? `<p>${esc(lead.summary)}</p>` : ''}
      ${coverageHtml(lead)}
      <a class="entry-link" href="${esc(lead.url)}" target="_blank" rel="noopener noreferrer">${t('元記事を読む')} ${extIcon}</a>
    </article>`
    : '';

  $('#news-list').innerHTML =
    rest.map(newsItemHtml).join('') ||
    `<p class="empty">${t('この条件のニュースはありません。「すべて」に戻すと全件を表示します。')}</p>`;

  $('#news-count').textContent = t(all ? '全{n}本' : '{n}本', { n: items.length });
}

function syncNewsFilters() {
  const values = unique(newsState.items.map((n) => n.category));
  if (!values.includes(newsFilter)) newsFilter = ALL;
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
  const text = at.toLocaleString(isEn ? 'en-US' : 'ja-JP', {
    ...(sameDay ? {} : { month: 'numeric', day: 'numeric' }),
    hour: isEn ? 'numeric' : '2-digit',
    minute: '2-digit',
  });
  return t(stale ? '{time} 更新（前回の結果）' : '{time} 更新', { time: text });
}

function paintNewsStatus() {
  const status = $('#news-status');
  if (!status) return;
  status.textContent = newsState.live
    ? updatedLabel(newsState.updatedAt, newsState.stale)
    : t('参考情報（{date}時点）', { date: META.updated });
  status.classList.toggle('is-live', newsState.live && !newsState.stale);
}

/* ---------- ニュースの取得（5分ごと） ---------- */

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
  // 英語版では、日本語の記事につながる項目を足さない。
  const extra = isEn ? NEWS.filter((n) => !/\/ja\/|\.jp\//.test(n.url)) : [...NEWS];
  for (const item of extra.sort((a, b) => (a.date < b.date ? 1 : -1))) {
    if (out.length >= NEWS_TARGET) break;
    if (out.some((n) => isSameStory(n, item))) continue;
    out.push(item);
  }
  return out;
}

async function loadNews() {
  try {
    const res = await fetch(isEn ? '/api/news?lang=en' : '/api/news', { cache: 'no-store' });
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

function renderProducts(filter = ALL) {
  const items = PRODUCTS.filter((p) => filter === ALL || p.category === filter).sort((a, b) =>
    a.date < b.date ? 1 : -1,
  );
  $('#product-grid').innerHTML =
    items
      .map(
        (p) => `
      <article class="entry">
        ${thumbHtml(p, 'product')}
        <div class="meta-row">
          <span class="tag tag-cat">${esc(p.category)}</span>
          <time datetime="${esc(p.date)}">${fmtDate(p.date)}</time>
        </div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.description)}</p>
        <a class="entry-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${t('発表を見る')} ${extIcon}</a>
      </article>`,
      )
      .join('') ||
    `<p class="empty">${t('この条件のプロダクトはありません。「すべて」に戻すと全件を表示します。')}</p>`;

  $('#products-count').textContent = t(filter === ALL ? '全{n}件' : '{n}件', { n: items.length });
}

/* ---------- スキル・MCP ---------- */

const tagClassByType = {
  [t('公式スキル')]: 'tag-official',
  [t('MCPサーバー')]: 'tag-mcp',
  [t('エージェントキット')]: 'tag-kit',
};

function renderSkills(filter = ALL) {
  const items = SKILLS.filter((s) => filter === ALL || s.type === filter);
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
            ? `<div class="cmd"><code>${esc(s.install)}</code><button class="copy-btn" type="button" data-copy="${esc(s.install)}" aria-label="${t('コマンドをコピー')}"><span>${t('コピー')}</span></button></div>`
            : ''
        }
        ${s.note ? `<p class="entry-note">${esc(s.note)}</p>` : ''}
        <a class="entry-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${t('詳しく見る')} ${extIcon}</a>
      </article>`;
      })
      .join('') ||
    `<p class="empty">${t('この条件の項目はありません。「すべて」に戻すと全件を表示します。')}</p>`;

  $('#skills-count').textContent = t(filter === ALL ? '全{n}件' : '{n}件', { n: items.length });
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
    label.textContent = t(ok ? 'コピーしました' : 'コピーできません');
    btn.classList.toggle('is-done', ok);
    const sr = $('#sr-status');
    if (sr) {
      sr.textContent = '';
      setTimeout(() => {
        sr.textContent = t(
          ok ? 'コマンドをコピーしました。' : 'コピーできませんでした。コマンドを選んで手動でコピーしてください。',
        );
      }, 50);
    }
    clearTimeout(timers.get(btn));
    timers.set(
      btn,
      setTimeout(() => {
        label.textContent = t('コピー');
        btn.classList.remove('is-done');
      }, 1800),
    );
  });
}

/* ---------- ハッカソン ---------- */

const awardClassByLevel = {
  [t('優勝')]: 'tag-award',
  [t('上位入賞')]: 'tag-cat',
  [t('トラック入賞')]: 'tag-official',
  [t('大学賞')]: 'tag-neutral',
  [t('公共財賞')]: 'tag-neutral',
};

function renderHackathons() {
  const byId = new Map(HACKATHONS.map((h) => [h.id, h]));

  $('#hackathon-list').innerHTML = HACKATHONS.map((h) => {
    const shown = HACKATHON_PROJECTS.filter((p) => p.hackathon === h.id).length;
    return `
      <article class="entry hack">
        ${thumbHtml(h.projects && !h.figure ? { ...h, figure: { value: h.projects.toLocaleString('en-US'), label: t('{name} の応募プロジェクト', { name: h.name }) } } : h, 'hackathon')}
        <div class="meta-row">
          <span class="tag tag-cat">${esc(h.edition)}</span>
          ${h.announced ? `<time datetime="${esc(h.announced)}">${t('{date} 発表', { date: fmtDate(h.announced) })}</time>` : ''}
        </div>
        <h3>${esc(h.name)}</h3>
        <p class="hack-meta">${esc(h.dates)}${isEn ? ', ' : '・'}${esc(h.season)}</p>
        <p>${esc(h.summary)}</p>
        ${
          h.projects
            ? `<dl class="hack-stats">
          <div><dt>${t('応募プロジェクト')}</dt><dd>${t('{n}件', { n: h.projects.toLocaleString('en-US') })}</dd></div>
          ${shown ? `<div><dt>${t('このサイトで紹介')}</dt><dd>${t('{n}件', { n: shown })}</dd></div>` : ''}
        </dl>`
            : ''
        }
        ${h.prize ? `<p class="hack-meta">${t('賞金:')} ${esc(h.prize)}</p>` : ''}
        <div class="entry-links">
          <a class="entry-link" href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">${t('公式ページ')} ${extIcon}</a>
          ${h.resultsUrl ? `<a class="entry-link" href="${esc(h.resultsUrl)}" target="_blank" rel="noopener noreferrer">${t('受賞者の発表')} ${extIcon}</a>` : ''}
        </div>
      </article>`;
  }).join('');

  $('#hackathon-grid').innerHTML = HACKATHON_PROJECTS.map((p) => {
    const h = byId.get(p.hackathon);
    const tagClass = awardClassByLevel[p.award] || 'tag-neutral';
    return `
      <article class="entry">
        ${thumbHtml(p, 'hackathon')}
        <div class="meta-row">
          <span class="tag ${tagClass}">${esc(p.award)}</span>
          <span class="tag tag-neutral">${esc(p.category)}</span>
          <span class="src">${esc(h ? h.short : '')}</span>
        </div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.description)}</p>
        <p class="entry-note">${esc(p.awardLabel)}${p.prize ? esc(t('・賞金 {prize}', { prize: p.prize })) : ''}</p>
        <div class="entry-links">
          ${p.site ? `<a class="entry-link" href="${esc(p.site)}" target="_blank" rel="noopener noreferrer">${t('公式サイト')} ${extIcon}</a>` : ''}
          ${p.repo ? `<a class="entry-link" href="${esc(p.repo)}" target="_blank" rel="noopener noreferrer">${t('GitHub リポジトリ')} ${extIcon}</a>` : ''}
          <a class="entry-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${t('紹介ページ')} ${extIcon}</a>
        </div>
      </article>`;
  }).join('');

  $('#hackathons-count').textContent = t('入賞作 {n}件', { n: HACKATHON_PROJECTS.length });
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
    [`https://jup.ag/swap/SOL-${m}`, t('{symbol} を取引', { symbol: coin.symbol })],
    [`https://dexscreener.com/solana/${m}`, t('チャート')],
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
          <span class="coin-logo coin-logo-fallback" aria-hidden="true">${esc(c.symbol.slice(0, 2))}</span>
          <div>
            <h3>${esc(c.name)}</h3>
            <span class="sym">$${esc(c.symbol)}</span>
          </div>
        </div>
        <div class="meme-chart">${sparkSvg(c.spark, c.id)}</div>
        <div class="meme-price">
          <span class="meme-jpy">${fmtPrice(c.price)}</span>
          <span class="change-pill ${pctClass(c.change24)}">${fmtPct(c.change24)}</span>
          <span class="meme-change-label">${t('24時間')}</span>
        </div>
        <dl class="meme-facts">
          <div><dt>${t('時価総額')}</dt><dd>${fmtCap(c.mcap)}</dd></div>
          <div><dt>${t('7日')}</dt><dd class="${week === null ? '' : pctClass(week)}">${week === null ? '—' : fmtPct(week)}</dd></div>
        </dl>
        ${tradeLinksHtml(c)}
      </article>`;
  }).join('');

  const status = $('#meme-status');
  status.textContent = live
    ? t('CoinGecko から {time} に更新（円換算・チャートは7日）', { time })
    : t('参考値（{date}時点・円換算）', { date: META.updated });
  status.classList.toggle('is-live', Boolean(live));
}

function renderMemeTools() {
  $('#meme-tools').innerHTML = MEME_TOOLS.map(
    (tool) =>
      `<a class="tool-link" href="${esc(tool.url)}" target="_blank" rel="noopener noreferrer">${esc(tool.label)} ${extIcon}</a>`,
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
        <a class="entry-link" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${t('出典を見る')} ${extIcon}</a>
      </article>`,
  ).join('');

  const status = $('#meme-watch-status');
  if (status) status.textContent = t('参考情報（2026年12月16日〜20日の発表から）');
  renderMemeTools();
}

function renderTrendingMemes(items) {
  if (!Array.isArray(items) || !items.length) return;
  $('#meme-watch').innerHTML = items
    .map((c) => {
      const links = [
        c.mint ? [`https://jup.ag/swap/SOL-${encodeURIComponent(c.mint)}`, t('{symbol} を取引', { symbol: c.symbol })] : null,
        c.pool ? [`https://dexscreener.com/solana/${encodeURIComponent(c.pool)}`, t('チャート')] : null,
      ].filter(Boolean);
      const facts = [
        t('価格 {v}', { v: fmtUsd(c.priceUsd) }),
        t('24時間 {v}', { v: fmtPct(c.change24) }),
        c.marketCapUsd ? t('時価総額 {v}', { v: fmtUsd(c.marketCapUsd) }) : '',
        c.volume24 ? t('出来高 {v}', { v: fmtUsd(c.volume24) }) : '',
      ].filter(Boolean);
      const sym = String(c.symbol || '?');
      const logo = `<span class="coin-logo coin-logo-fallback" aria-hidden="true">${esc(sym.slice(0, 2))}</span>`;
      return `
      <article class="entry">
        <div class="meta-row">
          <span class="tag tag-cat">${t('トレンド')}</span>
          ${c.createdAt ? `<span class="src">${esc(t('{date} 作成', { date: String(c.createdAt).slice(0, 10) }))}</span>` : ''}
        </div>
        <h3 class="trend-name">${logo}<span>${esc(c.symbol)} <span class="sym">${esc(c.pair)}</span></span></h3>
        <p>${esc(facts.join(isEn ? ', ' : '・'))}</p>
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
  $('#meme-watch-status').textContent = t('Solana のトレンドトークン・自動取得');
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
        ${thumbHtml(p, 'product')}
        <div class="meta-row">
          <span class="tag tag-official">${t('ローンチ')}</span>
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
  $('#product-live-status').textContent = t('{n}件・記事から自動抽出', { n: items.length });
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
      const updated = s.updatedAt ? t('{when}に更新', { when: daysAgo(s.updatedAt) }) : '';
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
          <span class="tag ${s.type === 'MCPサーバー' ? 'tag-mcp' : 'tag-official'}">${esc(t(s.type))}</span>
          <span class="src">${facts}</span>
        </div>
        <h3><a class="entry-title-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)} ${extIcon}</a></h3>
        ${s.description ? `<p>${esc(s.description)}</p>` : ''}
        ${
          topics.length
            ? `<p class="entry-note">${topics.map((topic) => `#${esc(topic)}`).join(' ')}</p>`
            : ''
        }
      </article>`;
    })
    .join('');
  head.hidden = false;
  grid.hidden = false;
  $('#skill-live-status').textContent = t('Solana 関連のみ・GitHub の新着と人気順・{n}件', { n: fresh.length });
}

function daysAgo(iso) {
  const at = new Date(`${iso}T00:00:00Z`).getTime();
  if (Number.isNaN(at)) return '';
  const days = Math.floor((Date.now() - at) / 86400000);
  if (days <= 0) return t('今日');
  if (days === 1) return t('昨日');
  if (days < 30) return t('{n}日前', { n: days });
  if (days < 365) return t('{n}か月前', { n: Math.floor(days / 30) });
  return t('{n}年前', { n: Math.floor(days / 365) });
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
        ? `${fmtDate(h.start.slice(0, 10))}${h.deadline ? `${isEn ? ' to ' : '〜'}${fmtDate(h.deadline.slice(0, 10))}` : ''}`
        : '';
      const money = h.prizeUsd
        ? t('賞金 {v}', { v: `$${Number(h.prizeUsd).toLocaleString('en-US')}` })
        : h.status === 'funding' && h.goalUsd
          ? t('賞金目標 {v} を募集中', { v: `$${Number(h.goalUsd).toLocaleString('en-US')}` })
          : '';
      const deadlineMs = h.deadline ? new Date(h.deadline).getTime() : 0;
      const daysLeft = deadlineMs > Date.now() ? Math.ceil((deadlineMs - Date.now()) / 86400000) : 0;
      return `
      <article class="entry">
        ${thumbHtml({ name: h.title, description: h.description }, 'hackathon')}
        <div class="meta-row">
          <span class="tag ${h.status === 'completed' ? 'tag-neutral' : 'tag-award'}">${esc(t(h.statusLabel))}</span>
          ${daysLeft ? `<span class="tag tag-official">${t('締切まであと{n}日', { n: daysLeft })}</span>` : ''}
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
  $('#hackathon-live-status').textContent = t('hackathons.solana.com から自動取得');
}

/* ---------- いまのソラナ（指標） ---------- */

const PULSE_METRICS = [
  ['tvl', t('預かり資産（TVL）'), t('DeFi のアプリに預けられている資産の合計')],
  ['stables', t('ステーブルコイン'), t('Solana の上で発行されている残高')],
  ['dex', t('DEX の取引高'), t('分散型取引所での直近24時間の売買額')],
  ['fees', t('手数料'), t('利用者がアプリとチェーンに払った直近24時間の額')],
];
const CHANGE_BASIS = { 'week-ago': t('7日前より'), 'week-over-week': t('前の週より') };

// 金額を、日本語は億・万、英語は billion・million で表す。数字と単位は大きさを変えて表示するので分けて返す。
function usdParts(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return ['—', ''];
  if (isEn) {
    if (n >= 1e9) return [`$${(n / 1e9).toFixed(2)}`, ' billion'];
    if (n >= 1e6) return [`$${(n / 1e6).toFixed(1)}`, ' million'];
    return [`$${Math.round(n).toLocaleString('en-US')}`, ''];
  }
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
      return `<div class="pulse-item"><p class="fact-label">${label}</p><p class="pulse-value">—</p><p class="fact-note">${t('いまは取得できていません。')}</p></div>`;
    }
    const [num, unit] = usdParts(m.usd);
    const change = Number.isFinite(m.change)
      ? `<p class="pulse-change ${pctClass(m.change)}">${isEn ? `${fmtPct(m.change)} ${CHANGE_BASIS[m.basis] || ''}` : `${CHANGE_BASIS[m.basis] || ''} ${fmtPct(m.change)}`}</p>`
      : '';
    const top = Array.isArray(m.top) && m.top.length ? `<br />${t('多い順：')}${m.top.map(esc).join(isEn ? ', ' : '、')}` : '';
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
    esc(t(st.label)) +
    (incident && incident.url
      ? `<br /><a class="entry-link" href="${esc(incident.url)}" target="_blank" rel="noopener noreferrer">${esc(incident.name)} ${extIcon}</a>`
      : '');
}

/* ---------- 開発の動き（提案とバリデーター用ソフト） ---------- */

function isoDay(iso) {
  // 日本語版は日本時間、英語版は世界時の日付にする。
  const at = new Date(iso).getTime();
  return Number.isNaN(at) ? '' : new Date(at + (isEn ? 0 : 9 * 3600000)).toISOString().slice(0, 10);
}

function renderDev(dev) {
  const simds = Array.isArray(dev.simds) ? dev.simds : [];
  $('#dev-simds').innerHTML =
    simds
      .map((s) => {
        const day = isoDay(s.updatedAt);
        const note = s.note ? t(s.note) : SIMD_NOTES[s.number] || '';
        const link = `<a class="entry-title-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ${extIcon}</a>`;
        return `
      <article class="entry dev-item">
        <div class="meta-row">
          <span class="tag tag-mcp">${esc(s.simd)}</span>
          ${s.isNew ? `<span class="tag tag-official">${t('新しい提案')}</span>` : ''}
          ${day ? `<time datetime="${day}">${t('{when}に更新', { when: fmtDate(day) })}</time>` : ''}
        </div>
        ${note ? `<p class="dev-note">${esc(note)}</p><h4 class="dev-title">${link}</h4>` : `<h4 class="dev-title is-main">${link}</h4>`}
      </article>`;
      })
      .join('') || `<p class="empty">${t('いまは取得できていません。')}</p>`;

  const releases = Array.isArray(dev.releases) ? dev.releases : [];
  $('#dev-releases').innerHTML =
    releases
      .map((r) => {
        const day = isoDay(r.publishedAt);
        return `
      <article class="entry dev-release">
        <div class="meta-row">
          <span class="tag ${t(r.channel) === t('安定版') ? 'tag-official' : 'tag-neutral'}">${esc(t(r.channel))}</span>
          ${day ? `<time datetime="${day}">${fmtDate(day)}</time>` : ''}
        </div>
        <h4><a class="entry-title-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.client)} <span class="dev-tag">${esc(r.tag)}</span> ${extIcon}</a></h4>
      </article>`;
      })
      .join('') || `<p class="empty">${t('いまは取得できていません。')}</p>`;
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
  if (info.updatedAt) status.textContent += `${isEn ? '. ' : '・'}${updatedLabel(info.updatedAt, info.stale)}`;
  else if (info.snapshotDate) status.textContent += t('・予備の一覧（{date}時点）', { date: fmtDate(info.snapshotDate) });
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
    paintBoard('pulse-status', t('DefiLlama・Solana Status から自動取得'), info.chain, renderPulse, data.chain);
    paintBoard('dev-status', t('GitHub から自動取得'), info.dev, renderDev, data.dev);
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
  if (disclaimer) disclaimer.innerHTML = DISCLAIMER.map((text) => `<li>${esc(text)}</li>`).join('');

  const privacy = $('#privacy-list');
  if (privacy) privacy.innerHTML = PRIVACY.map((text) => `<li>${esc(text)}</li>`).join('');
  const terms = $('#terms-list');
  if (terms) terms.innerHTML = TERMS.map((text) => `<li>${esc(text)}</li>`).join('');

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
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${CURRENCY}&ids=solana,${ids}&order=market_cap_desc&sparkline=true&price_change_percentage=24h`,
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
        mcap: sol[`${CURRENCY}_market_cap`],
        spark: solMarket && solMarket.sparkline_in_7d ? solMarket.sparkline_in_7d.price : null,
      },
      { time },
    );

    let updated = 0;
    for (const m of markets) {
      const target = MEME_COINS.find((c) => c.id === m.id);
      if (!target || typeof m.current_price !== 'number') continue;
      target.price = m.current_price;
      if (typeof m.price_change_percentage_24h === 'number') {
        target.change24 = m.price_change_percentage_24h;
      }
      if (typeof m.market_cap === 'number') target.mcap = m.market_cap;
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
  const left = hours >= 1 ? t('約{n}時間', { n: Math.round(hours) }) : t('約{n}分', { n: Math.max(1, Math.round(hours * 60)) });
  $('#pulse-epoch').textContent = t('{epoch}（{pct}% 経過・次まで{left}）', {
    epoch: info.epoch,
    pct: Math.floor(ratio * 100),
    left,
  });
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
    $('#pulse-tps').textContent = t('1秒に約{n}件（投票を除く）', { n: Math.round(tps).toLocaleString('en-US') });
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

/* ---------- 言語の切り替え ---------- */

// 選んだ言語を覚え、いま見ている欄を保ったまま移る。
function setupLangSwitch() {
  for (const link of $$('.lang-switch a')) {
    link.addEventListener('click', () => {
      try {
        localStorage.setItem('lang', link.hreflang);
      } catch {
        // 保存できない設定でも、移動はできる
      }
      link.href = link.href.split('#')[0] + location.hash;
    });
  }
}

function init() {
  $('#meta-updated').textContent = META.updated;

  renderTicker();
  setupTickerToggle();
  setupLangSwitch();
  // data.js の参考値は円なので、英語版では同じ日の SOL の円・ドル価格の比で米ドルにする。
  const rate = isEn ? SOL_FALLBACK.usd / SOL_FALLBACK.jpy : 1;
  for (const coin of MEME_COINS) {
    coin.price = coin.jpy * rate;
    coin.mcap = coin.mcapJpy * rate;
  }
  paintSolBoard({ ...SOL_FALLBACK, mcap: SOL_FALLBACK.mcapJpy * rate }, null);

  renderPulse(PULSE_FALLBACK.chain);
  $('#pulse-status').textContent = t('参考値（{date}時点）', { date: fmtDate(PULSE_FALLBACK.date) });
  renderDev(DEV_FALLBACK.dev);
  $('#dev-status').textContent = t('参考情報（{date}時点）', { date: fmtDate(DEV_FALLBACK.date) });

  syncNewsFilters();
  renderNews();
  paintNewsStatus();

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
