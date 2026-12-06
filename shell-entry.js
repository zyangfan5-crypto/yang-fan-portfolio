/* Direct visits use the persistent shell; embedded pages delegate navigation. */
(() => {
  if (!/^https?:$/.test(location.protocol)) return;
  if (window.self !== window.top) {
    // Install before rendering, rather than waiting for every image/video to load.
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const a = event.target.closest?.('a[href]');
      if (!a || a.hasAttribute('download')) return;
      const target = (a.getAttribute('target') || '').toLowerCase();
      if (target && target !== '_self') return;
      let url;
      try { url = new URL(a.getAttribute('href'), document.baseURI); } catch (_) { return; }
      if (!/^https?:$/.test(url.protocol)) return;
      try {
        if (window.parent.YFPortfolio?.navigate(url.href)) { event.preventDefault(); return; }
        if (window.parent.YFPortfolio) { a.target='_blank'; a.rel='noopener noreferrer'; }
      } catch (_) { /* External embedding is not controlled by the portfolio shell. */ }
    }, true);
    document.addEventListener('DOMContentLoaded', () => {
      try { window.parent.YFPortfolio?.ready(window); } catch (_) {}
    }, {once:true});
    return;
  }
  const base = new URL('./', document.currentScript.src);
  if (!location.pathname.startsWith(base.pathname)) return;
  const relative = location.pathname.slice(base.pathname.length) + location.hash;
  const shell = new URL(base);
  shell.searchParams.set('page', relative);
  location.replace(shell.href);
})();
