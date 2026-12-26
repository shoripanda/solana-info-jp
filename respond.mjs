// 配信のときに付けるヘッダーと、URL の差し込み。server.mjs と sites/worker.mjs で共用する。

// 配信する URL に合わせて __SITE_URL__ を置き換えるファイル。
export const TEMPLATED = new Set(['/', '/index.html', '/en/', '/en/index.html', '/llms.txt', '/AGENTS.md', '/robots.txt', '/sitemap.xml']);

const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data:",
  "connect-src 'self' https://api.coingecko.com https://solana-rpc.publicnode.com https://api.mainnet-beta.solana.com",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const SECURITY = {
  'content-security-policy': CSP,
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};

// 確認用の URL は検索に出さない。
const isPreview = (hostname) => /-preview\.|\.trycloudflare\.com$|^localhost$|^127\./.test(hostname);

export function siteHeaders(hostname) {
  return isPreview(hostname) ? { ...SECURITY, 'x-robots-tag': 'noindex' } : SECURITY;
}
