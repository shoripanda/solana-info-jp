// 初めて開いた人は、ブラウザの言語に合わせる。一度選んだ言語は覚える。
(function () {
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var inside = document.referrer.indexOf(location.origin + '/') === 0;
  var bot = /bot|crawl|spider|preview/i.test(navigator.userAgent);
  var other = !/^ja/i.test(navigator.language || 'ja');
  if (!inside && !bot && (saved ? saved === 'en' : other)) location.replace('./en/' + location.hash);
})();
