/* Persistent music + same-origin iframe routing. No frameworks or build step.
 * The iframe deliberately isolates each page's original CSS and JavaScript.
 * Add future pages to ROUTES and include shell-entry.js in their head.
 */
(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  const ROUTES = {
    work: {file:'work/index.html?v=perf-1', public:'', aliases:['','index.html','work','work/','work/index.html']},
    playground: {file:'playground/index.html?v=perf-1', public:'playground/', aliases:['playground','playground/','playground/index.html','playground.html']},
    about: {file:'about/index.html?v=perf-1', public:'about/', aliases:['about','about/','about/index.html','about.html']},
    whizz: {file:'work/whizz/index.html?v=perf-1', public:'work/whizz/', aliases:['work/whizz','work/whizz/','work/whizz/index.html','whizz.html']},
    bip: {file:'work/bip/index.html?v=perf-1', public:'work/bip/', aliases:['work/bip','work/bip/','work/bip/index.html','bip.html']},
    nexdesk: {file:'work/nexdesk/index.html?v=perf-1', public:'work/nexdesk/', aliases:['work/nexdesk','work/nexdesk/','work/nexdesk/index.html','nexdesk.html']},
    yixiaochuan: {file:'work/yixiaochuan/index.html?v=perf-1', public:'work/yixiaochuan/', aliases:['work/yixiaochuan','work/yixiaochuan/','work/yixiaochuan/index.html','yixiaochuan.html']},
    sigma: {file:'work/sigma/index.html?v=perf-1', public:'work/sigma/', aliases:['work/sigma','work/sigma/','work/sigma/index.html','sigma.html']},
    jiaxing: {file:'work/jiaxing/index.html?v=perf-1', public:'work/jiaxing/', aliases:['work/jiaxing','work/jiaxing/','work/jiaxing/index.html','jiaxing.html']}
  };
  const pending = new Set();
  const host = document.querySelector('#page-host');
  const notice = document.querySelector('#site-notice');
  const audio = document.querySelector('#site-music');
  const button = document.querySelector('.music-control');
  const stateLabel = button.querySelector('.music-state');
  const playSymbol = button.querySelector('.play-symbol');
  let noticeTimer;
  function showNotice(message) {
    notice.textContent = message; notice.hidden = false;
    clearTimeout(noticeTimer); noticeTimer = setTimeout(() => { notice.hidden = true; }, 3200);
  }
  function sync() {
    button.setAttribute('aria-pressed', String(!audio.paused));
    button.setAttribute('aria-label', audio.paused ? 'Play background music' : 'Pause background music');
    stateLabel.textContent = audio.paused ? 'Paused' : 'Playing';
    playSymbol.textContent = audio.paused ? '▶' : 'Ⅱ';
  }
  audio.volume = .26;
  // Do not force audible autoplay: browsers require a user gesture.
  button.addEventListener('click', async () => {
    if (!audio.paused) { audio.pause(); return; }
    try { await audio.play(); } catch (_) { stateLabel.textContent = 'Tap to retry'; }
  });
  audio.addEventListener('play', sync); audio.addEventListener('pause', sync);
  audio.addEventListener('error', () => {stateLabel.textContent = 'Unavailable';});
  sync();
  if (location.protocol === 'file:') {
    host.innerHTML = '<div style="padding:32px;max-width:650px;line-height:1.6">请使用本地 HTTP 服务预览全站，或上传至 GitHub Pages。<br>运行 <code>python3 -m http.server 8000</code> 后打开 <a href="http://localhost:8000/">localhost:8000</a>。<br>单独双击 <a href="work/index.html">Work</a> 可预览其视觉布局，但不能测试跨页音乐。</div>';
    return;
  }
  function resolve(url) {
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return null;
    const path = url.pathname.slice(base.pathname.length);
    for (const [key, route] of Object.entries(ROUTES)) if (route.aliases.includes(path)) return {key, hash:url.hash || ''};
    if (pending.has(path)) return {key:'pending',hash:''};
    return null;
  }
  function publicURL(route) { return new URL(ROUTES[route.key].public + route.hash, base).href; }
  let active = null, ready = false, targetScroll = null, frame;
  let progressTimer, progressTimeout;
  const prefetched=new Set();
  function stopProgress(){clearTimeout(progressTimer);clearTimeout(progressTimeout);host.classList.remove('yf-route-loading');}
  function startProgress(){stopProgress();progressTimer=setTimeout(()=>{if(!ready && !document.documentElement.classList.contains('yf-origin-pending'))host.classList.add('yf-route-loading');},180);progressTimeout=setTimeout(stopProgress,12000);}
  function prefetch(href){
    const connection=navigator.connection;
    if(connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType||'') || document.hidden)return;
    let route;try{route=resolve(new URL(href,base));}catch(_){return;}
    if(!route || route.key==='pending' || route.key===active?.key)return;
    const src=new URL(ROUTES[route.key].file,base).href;
    if(prefetched.has(src)||prefetched.size>=4)return;
    const link=document.createElement('link');if(!link.relList?.supports('prefetch'))return;
    prefetched.add(src);link.rel='prefetch';link.href=src;document.head.append(link);
    link.addEventListener('error',()=>{prefetched.delete(src);link.remove();},{once:true});
  }
  try { history.scrollRestoration = 'manual'; } catch (_) {}
  const params = new URLSearchParams(location.search);
  const fromDirect = params.get('page');
  let initial = null;
  if (fromDirect) { try { initial = resolve(new URL(fromDirect,base)); } catch (_) {} }
  initial = initial || resolve(new URL(location.href)) || {key:'work',hash:location.hash};
  if (initial.key === 'pending') initial = {key:'work',hash:''};
  function currentScroll() { try {return frame?.contentWindow.scrollY || 0;} catch (_) {return 0;} }
  function saveScroll() {
    if (!active || !ready) return;
    history.replaceState({portfolio:true,key:active.key,hash:active.hash,scroll:currentScroll()},'',publicURL(active));
  }
  function scrollWithin(route, saved, smooth) {
    if (!ready) return;
    const w=frame.contentWindow, d=frame.contentDocument;
    const behavior=smooth && !w.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant';
    if (Number.isFinite(saved)) { w.scrollTo({top:saved,behavior:'instant'}); return; }
    if (route.hash) {
      let id=route.hash.slice(1); try{id=decodeURIComponent(id);}catch(_){}
      const el=d.getElementById(id) || [...d.getElementsByName(id)][0];
      if (el) {el.scrollIntoView({block:'start',behavior});return;}
    }
    w.scrollTo({top:0,behavior});
  }
  function navigate(route, mode='push', saved=null) {
    if (!route || route.key==='pending') {showNotice('Playground — coming soon');return;}
    const same=active?.key===route.key;
    if (mode==='push') saveScroll();
    if (mode!=='pop') {
      const state={portfolio:true,key:route.key,hash:route.hash,scroll:null};
      if (mode==='replace' || (same && active.hash===route.hash)) history.replaceState(state,'',publicURL(route));
      else history.pushState(state,'',publicURL(route));
    }
    active=route; targetScroll=saved;
    if (same && ready) {scrollWithin(route,saved,mode==='push');return;}
    if (same && !ready && frame) return;
    ready=false; startProgress();
    const src=new URL(ROUTES[route.key].file,base).href;
    if (!frame) {
      frame=document.createElement('iframe');
      frame.title='Portfolio content'; frame.id='portfolio-frame';
      frame.addEventListener('load', onFrameLoad);
      frame.src=src; host.appendChild(frame);
    } else {
      // Replace the iframe's history entry so Back/Forward belongs to the outer shell.
      frame.contentWindow.location.replace(src);
    }
  }
  function updateScrollbar() {
    try {document.documentElement.style.setProperty('--frame-scrollbar', Math.max(0,frame.contentWindow.innerWidth-frame.contentDocument.documentElement.clientWidth)+'px');} catch (_) {}
  }
  let boundDocument=null;
  function onFrameLoad() {
    let d,w,loaded;
    try {d=frame.contentDocument;w=frame.contentWindow;loaded=resolve(new URL(w.location.href));} catch (_) {return;}
    if (!d || !loaded || loaded.key!==active?.key) return;
    updateScrollbar();
    if (boundDocument===d && ready) return;
    boundDocument=d; ready=true; stopProgress(); document.title=d.title || 'YANG FAN — Portfolio';
    w.addEventListener('resize',updateScrollbar,{passive:true});
    w.addEventListener('pagehide',()=>{if(boundDocument===d) ready=false;});
    scrollWithin(active,targetScroll,false);
    targetScroll=null;
    if (d.fonts?.ready) d.fonts.ready.then(updateScrollbar).catch(()=>{});
  }
  window.YFPortfolio={
    prefetch,
    navigate(href){
      const route=resolve(new URL(href,base));
      if (!route) return false;
      navigate(route); return true;
    },
    ready(child){if(frame && child===frame.contentWindow) onFrameLoad();}
  };
  window.addEventListener('popstate', e => {
    const route=resolve(new URL(location.href));
    if(route && route.key!=='pending') navigate(route,'pop',e.state?.scroll??null);
  });
  navigate(initial,'replace');
})();
