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
const videos = [...document.querySelectorAll('video')];
if ('IntersectionObserver' in window) {
 const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting&&!reduce){target.play().catch(()=>{});}else{target.pause();}}),{threshold:0.08});
 videos.forEach(v=>{v.muted=true; if(reduce)v.removeAttribute('autoplay');io.observe(v);});
}
const rotating=document.querySelector('.rotating');
const words=['project','idea','brand','product'];let word=0;
if(!reduce&&rotating){const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ';setInterval(()=>{const next=words[++word%words.length];let i=0;const anim=setInterval(()=>{rotating.textContent=next.slice(0,i)+Array.from({length:next.length-i},()=>chars[Math.floor(Math.random()*chars.length)].toLowerCase()).join('');if(i++>=next.length){clearInterval(anim);rotating.textContent=next;rotating.setAttribute('aria-label',next);}},38);},2600);}
const clock=document.querySelector('#clock');function update(){clock.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date())+' CST';}update();setInterval(update,1000);
// Portfolio background music: Cat Walk by Arulo (Mixkit Stock Music Free License).
// Browsers may block autoplay with sound; the fixed player remains available for manual start.
const audio=document.querySelector('#music'),button=document.querySelector('.music-control');
audio.src='https://assets.mixkit.co/music/371/371.mp3';
audio.volume=0.26;
button.hidden=false;
button.addEventListener('click',async()=>{
  if(audio.paused){
    try{await audio.play();}catch(error){
      button.querySelector('.music-state').textContent='Tap to play';
      return;
    }
  }else audio.pause();
});
function sync(){button.setAttribute('aria-pressed',String(!audio.paused));button.querySelector('.music-state').textContent=audio.paused?'Paused':'Playing';button.querySelector('.play-symbol').textContent=audio.paused?'▶':'Ⅱ';}audio.addEventListener('play',sync);audio.addEventListener('pause',sync);audio.addEventListener('error',()=>{button.querySelector('.music-state').textContent='Unavailable';});
audio.play().catch(()=>{});
})();
