(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Fast, left-to-right decode. Each character keeps its original width.
const glyphs = '!@#$%&*+?<>/{}[]~^=01:;';
const narrowGlyphs = '!|:;./';
document.querySelectorAll('.header nav a').forEach(link => {
  const label = link.textContent.trim();
  link.setAttribute('aria-label', label);
  if (reduce) return;
  const cells = [...label].map(char => {
    const cell = document.createElement('span');
    cell.className = 'nav-char is-final';
    cell.dataset.char = char;
    cell.setAttribute('aria-hidden', 'true');
    const ink = document.createElement('span');
    ink.textContent = char;
    cell.append(ink);
    return {cell, ink, char};
  });
  link.replaceChildren(...cells.map(x => x.cell));
  let raf = 0;
  const restore = () => cells.forEach(({cell,ink,char}) => {cell.classList.add('is-final');ink.textContent = char;});
  function decode() {
    cancelAnimationFrame(raf);
    const start = performance.now();
    const lead = 55, step = 75, refresh = 45;
    let last = -Infinity;
    const end = lead + step * cells.length;
    function tick(now) {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= end) { restore(); raf = 0; return; }
      if (elapsed - last >= refresh || last < 0) {
        last = elapsed;
        const resolved = Math.max(0, Math.floor((elapsed-lead)/step));
        cells.forEach(({cell,ink,char}, i) => {
          const settled = i < resolved;
          cell.classList.toggle('is-final', settled);
          const pool = /[ilIjtfr]/.test(char) ? narrowGlyphs : glyphs;
          ink.textContent = settled ? char : pool[Math.floor(Math.random()*pool.length)];
        });
      }
      raf = requestAnimationFrame(tick);
    }
    tick(start);
  }
  link.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') decode(); });
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) decode(); });
});
// Work-only enhancements. No changes to shell navigation or project URLs.
const workGrid = document.querySelector('#work .work-grid');
const heroCopy = document.querySelector('.hero .hero-copy');
const workHeader = document.querySelector('.header');
if (workGrid && heroCopy && workHeader) {
  // Fade the intro only when it approaches the fixed navigation, including manual scrolling.
  let scrollFrame = 0;
  const updateIntro = () => {
    scrollFrame = 0;
    const clearance = heroCopy.getBoundingClientRect().top - workHeader.getBoundingClientRect().bottom;
    heroCopy.style.setProperty('--intro-opacity', String(Math.max(0, Math.min(1, clearance / 36))));
  };
  const requestIntro = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateIntro); };
  window.addEventListener('scroll', requestIntro, {passive:true});
  window.addEventListener('resize', requestIntro, {passive:true});
  window.addEventListener('pageshow', requestIntro);
  updateIntro();

  // A fixed-width, cursor-following label; the original link remains the click target.
  const finePointer = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  workGrid.querySelectorAll('.project').forEach(project => {
    const media = project.querySelector('.project-media');
    const name = project.querySelector('.project-text h3')?.textContent.trim();
    if (!media || !name) return;
    const linked = media.matches('a[href]');
    const label = document.createElement('span');
    label.className = 'project-hover-label';
    label.setAttribute('aria-hidden','true');
    const text = document.createElement('span');
    text.className = 'project-hover-text';
    const cells = Array.from((linked ? 'View ' : '') + name).map(char => {
      const cell = document.createElement('span');
      cell.className = 'project-hover-char';
      cell.dataset.char = char;
      const ink = document.createElement('span');
      ink.textContent = char;
      cell.append(ink); text.append(cell);
      return {char, ink};
    });
    label.append(text);
    if (linked) {
      const arrow = document.createElement('span');
      arrow.className = 'project-hover-arrow'; arrow.textContent = '›'; label.append(arrow);
    }
    media.append(label);
    let frame = 0, hovered = false, focused = false;
    const restore = () => cells.forEach(({char,ink}) => {ink.textContent = char;});
    function decodeLabel() {
      cancelAnimationFrame(frame); restore();
      if (reduce) return;
      const start = performance.now(), lead = 50, step = Math.min(45, 540 / cells.length);
      let last = -Infinity;
      function tick(now) {
        const elapsed = now - start;
        if (elapsed >= lead + step * cells.length) { restore(); frame = 0; return; }
        if (elapsed - last >= 35) {
          last = elapsed;
          const resolved = Math.max(0, Math.floor((elapsed - lead) / step));
          cells.forEach(({char,ink}, i) => {
            ink.textContent = i < resolved || /\s/.test(char) ? char : glyphs[Math.floor(Math.random()*glyphs.length)];
          });
        }
        frame = requestAnimationFrame(tick);
      }
      tick(start);
    }
    function position(x,y) {
      const rect = media.getBoundingClientRect();
      const w = label.offsetWidth, h = label.offsetHeight, pad = 8, offset = 15;
      const right = x + offset + w <= rect.width - pad ? x + offset : x - w - offset;
      const below = y + offset + h <= rect.height - pad ? y + offset : y - h - offset;
      label.style.left = Math.max(pad, Math.min(rect.width - w - pad, right)) + 'px';
      label.style.top = Math.max(pad, Math.min(rect.height - h - pad, below)) + 'px';
    }
    function follow(e) {
      const r = media.getBoundingClientRect(); position(e.clientX-r.left,e.clientY-r.top);
    }
    function show() { if (!label.classList.contains('is-visible')) { label.classList.add('is-visible'); decodeLabel(); } }
    function hide() { if (!hovered && !focused) { label.classList.remove('is-visible'); cancelAnimationFrame(frame); restore(); } }
    media.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || !finePointer.matches) return;
      hovered = true; follow(e); show();
    });
    media.addEventListener('pointermove', e => { if (hovered && e.pointerType !== 'touch') follow(e); });
    media.addEventListener('pointerleave', () => { hovered = false; if (focused) position(0,0); hide(); });
    media.addEventListener('pointercancel', () => { hovered = false; hide(); });
    media.addEventListener('focus', () => { if (media.matches(':focus-visible')) { focused = true; if (!hovered) position(0,0); show(); } });
    media.addEventListener('blur', () => { focused = false; hide(); });
  });
}
const videos = [...document.querySelectorAll('video')];
const managedVideos = videos.filter(v=>v.closest('.project-media') || v.closest('.hero-stage') || v.hasAttribute('autoplay'));
const visible = new Set();
function prepareVideo(v){let changed=false;v.querySelectorAll('source[data-src]').forEach(source=>{source.src=source.dataset.src;source.removeAttribute('data-src');changed=true;});if(changed)v.load();}
function syncVideo(v){if(!reduce && !document.hidden && visible.has(v)){prepareVideo(v);v.play().catch(()=>{});}else v.pause();}
if ('IntersectionObserver' in window) {
 const near=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting && !reduce){prepareVideo(target);near.unobserve(target);}}),{rootMargin:'200px 0px'});
 const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting)visible.add(target);else visible.delete(target);syncVideo(target);}),{threshold:0.08});
 managedVideos.forEach(v=>{v.muted=true;v.removeAttribute('autoplay');if(v.querySelector('source[data-src]'))near.observe(v);io.observe(v);});
 document.addEventListener('visibilitychange',()=>managedVideos.forEach(syncVideo));
}else if(!reduce){managedVideos.forEach(v=>{prepareVideo(v);v.play().catch(()=>{});});}
const rotating=document.querySelector('.rotating');
const words=['project','idea','brand','product'];let word=0;
if(!reduce&&rotating){const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ';setInterval(()=>{const next=words[++word%words.length];let i=0;const anim=setInterval(()=>{rotating.textContent=next.slice(0,i)+Array.from({length:next.length-i},()=>chars[Math.floor(Math.random()*chars.length)].toLowerCase()).join('');if(i++>=next.length){clearInterval(anim);rotating.textContent=next;rotating.setAttribute('aria-label',next);}},38);},2600);}
const clock=document.querySelector('#clock');function update(){clock.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date())+' CST';}update();setInterval(update,1000);
})();
