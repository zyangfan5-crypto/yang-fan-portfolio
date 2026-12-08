/* ORIGIN v3.2 — first visit only; animate the actual iframe elements and persistent player. */
(() => {
  'use strict';
  const html = document.documentElement, seed = document.querySelector('#yf-origin-seed');
  if (!html.classList.contains('yf-origin-pending') || !seed) return;
  const host = document.querySelector('#page-host'), player = document.querySelector('.music-control');
  const words = ['YANG FAN','BRAND','PRODUCT','DIGITAL','SIGMA','NEXDESK','WHIZZ','YANG FAN'];
  const glyphs = '01#%&@+?<>/';
  const start = performance.now(), deadline = start + 6200;
  const animations = []; let stopped = false, raf = 0, last = -100, frameDoc, child, watchdog, locked = [];
  const sleep = ms => new Promise(r => setTimeout(r,ms));
  const decode = (word,t) => Array.from(word,(c,i) => c===' ' || i<Math.floor(t*word.length) ? c : glyphs[Math.floor(Math.random()*glyphs.length)]).join('');
  function tick(now){if(stopped)return;if(now-last>=42){const phase=(now-start)/410;seed.textContent=decode(words[Math.floor(phase)%words.length],Math.min(1,(phase%1)*1.8));last=now;}raf=requestAnimationFrame(tick);}
  raf=requestAnimationFrame(tick);
  function finish(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);clearTimeout(watchdog);clearTimeout(window.__yfOriginWatchdog);html.classList.remove('yf-origin-pending','yf-origin-running');for(const a of animations)a.cancel();for(const [el,prop,value,priority] of locked){if(value)el.style.setProperty(prop,value,priority);else el.style.removeProperty(prop);}locked=[];try{sessionStorage.setItem('yf-origin-seen-v32','1');}catch(_){}window.removeEventListener('keydown',escape);window.removeEventListener('pagehide',finish);window.removeEventListener('resize',resize);}
  function escape(e){if(e.key==='Escape')finish();}
  function resize(){if(html.classList.contains('yf-origin-running'))finish();}
  window.addEventListener('keydown',escape);window.addEventListener('pagehide',finish);window.addEventListener('resize',resize);
  watchdog=setTimeout(finish,10500);
  function lock(el,prop,value){locked.push([el,prop,el.style.getPropertyValue(prop),el.style.getPropertyPriority(prop)]);el.style.setProperty(prop,value);}
  function anim(el,frames,opts){const a=el.animate(frames,{fill:'both',...opts});animations.push(a);return a;}
  const isHome = () => {try { const u=new URL(child.location.href);return /\/work\/index\.html$/.test(u.pathname) && (!u.hash||u.hash==='#top'); }catch(_){return false;}};
  async function ready(){
    while(!stopped && performance.now()<deadline){
      const f=host?.querySelector('iframe');
      try{child=f?.contentWindow;frameDoc=f?.contentDocument;if(frameDoc && isHome() && frameDoc.readyState!=='loading' && frameDoc.querySelector('.hero-stage video') && frameDoc.querySelector('.header'))break;}catch(_){}
      await sleep(45);
    }
    if(stopped||!frameDoc||!isHome()||!frameDoc.querySelector('.hero-stage video'))return finish();
    const video=frameDoc.querySelector('.hero-stage video');
    // Prepare visible first frame and all six poster images; do not wait for entire videos.
    const posters=[...new Set([...frameDoc.querySelectorAll('video[poster]')].map(v=>v.poster))];
    const images=posters.map(url=>new Promise(resolve=>{const im=new child.Image();im.onload=im.onerror=resolve;im.src=url;if(im.complete)resolve();}));
    const videoReady=new Promise(resolve=>{if(video.readyState>=2)return resolve();video.addEventListener('loadeddata',resolve,{once:true});video.addEventListener('error',resolve,{once:true});});
    const fonts=frameDoc.fonts?.ready || Promise.resolve();
    const cssReady=new Promise(resolve=>{if(frameDoc.readyState==='complete'||[...frameDoc.querySelectorAll('link[rel=stylesheet]')].every(l=>l.sheet))return resolve();const poll=setInterval(()=>{if(stopped||frameDoc.readyState==='complete'||[...frameDoc.querySelectorAll('link[rel=stylesheet]')].every(l=>l.sheet)){clearInterval(poll);resolve();}},50);});
    await Promise.race([Promise.allSettled([videoReady,fonts,cssReady,...images]),sleep(Math.max(0,deadline-performance.now()))]);
    await sleep(Math.max(0,1650-(performance.now()-start)));
    if(stopped||!isHome())return finish();
    cancelAnimationFrame(raf);seed.textContent='YANG FAN';await sleep(130);if(stopped)return;
    // Real elements only; no duplicate icons, text, or player.
    const pieces=[...frameDoc.querySelectorAll('.identity strong,.identity > span,.header nav a,.header-right .icon-link,.hero-copy h1,.hero-copy p'),player].filter(el=>el&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0);
    if(!pieces.length)return finish();
    lock(host,'pointer-events','none');lock(player,'pointer-events','none');
    child.addEventListener('pagehide',finish,{once:true});child.addEventListener('keydown',escape,{once:true});
    // Hiding the other homepage sections during the flight prevents scrolling into partially revealed content.
    const cx=innerWidth/2,cy=innerHeight/2;
    const flights=pieces.map((el,i)=>{const r=el.getBoundingClientRect(), ui=el===player||el.classList.contains('icon-link'), style=el.ownerDocument.defaultView.getComputedStyle(el), s=Math.min(1,(ui?13:11)/(parseFloat(style.fontSize)||13),(ui?96:125)/r.width,ui ? .45 : 1),dx=cx-r.left-r.width/2+(i%3-1)*7,dy=cy-r.top-r.height/2+(Math.floor(i/3)-1)*7;return anim(el,[{opacity:0,transform:`translate(${dx}px,${dy}px) scale(${s})`,filter:'blur(1px)',offset:0},{opacity:1,transform:`translate(${dx*.86}px,${dy*.86}px) scale(${s+(1-s)*.14})`,filter:'blur(.5px)',offset:.17},{opacity:1,transform:'translate(0,0) scale(1)',filter:'blur(0px)',offset:1}],{duration:1060,delay:i*42+(ui?80:0),easing:'cubic-bezier(.22,1,.36,1)'});});
    // Animate video rather than its positioned container, preserving original centering and mask.
    const focus=anim(video,[{opacity:0,filter:'brightness(1.035) blur(27px)',transform:'scale(1.075)',offset:0},{opacity:.82,filter:'brightness(1.035) blur(13px)',transform:'scale(1.035)',offset:.32},{opacity:1,filter:'brightness(1.035) blur(0px)',transform:'scale(1)',offset:1}],{duration:1350,delay:Math.max(...pieces.map((el,i)=>1060+i*42+((el===player||el.classList.contains('icon-link'))?80:0))),easing:'cubic-bezier(.22,.75,.25,1)'});
    anim(seed,[{opacity:1,filter:'blur(0px)'},{opacity:0,filter:'blur(2px)'}],{duration:220,easing:'ease-out'});
    html.classList.add('yf-origin-running');html.classList.remove('yf-origin-pending');
    await Promise.allSettled([...flights,focus].map(a=>a.finished));finish();
  }
  ready().catch(finish);
})();
