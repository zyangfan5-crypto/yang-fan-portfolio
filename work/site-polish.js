(() => {
  'use strict';
  const hint = document.querySelector('.yf-scroll-hint');
  if (hint) {
    // The existing opening must remain visually unchanged until its final frame.
    try {
      const root = window.parent.document.documentElement;
      const sync = () => { hint.hidden = root.classList.contains('yf-origin-pending') || root.classList.contains('yf-origin-running'); };
      sync();
      const observer = new MutationObserver(sync);
      observer.observe(root,{attributes:true,attributeFilter:['class']});
      window.addEventListener('pagehide', () => observer.disconnect(), {once:true});
    } catch (_) { hint.hidden = false; }
    if ('IntersectionObserver' in window) {
      const visibility = new IntersectionObserver(entries => { for (const entry of entries) hint.toggleAttribute('data-offscreen',!entry.isIntersecting); });
      visibility.observe(hint);
      window.addEventListener('pagehide', () => visibility.disconnect(), {once:true});
    }
  }
  document.querySelectorAll('.yf-contact-options').forEach(group => {
    const button=group.querySelector('.yf-copy-email'), address=group.querySelector('.yf-email-address'), status=group.querySelector('.yf-copy-status'), label=button?.querySelector('span');
    if (!button || !address || !status || !label) return;
    button.hidden=false;
    let timer;
    button.addEventListener('click', async () => {
      const value=address.textContent.trim(); let copied=false;
      try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(value); copied=true; } } catch (_) {}
      if (!copied) {
        const select=window.getSelection(); const range=document.createRange(); range.selectNodeContents(address);
        select?.removeAllRanges(); select?.addRange(range);
        try { copied=document.execCommand('copy'); } catch (_) {}
        if (copied) select?.removeAllRanges();
      }
      clearTimeout(timer);
      label.textContent=copied?'Copied':'Copy';
      status.textContent=copied?'Email address copied.':'Select and copy the email address manually.';
      timer=setTimeout(()=>{label.textContent='Copy';status.textContent='';},2600);
    });
  });
})();
