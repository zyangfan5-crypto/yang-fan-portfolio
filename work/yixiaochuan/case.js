(()=>{const header=document.querySelector('.header');const dark=[...document.querySelectorAll('[data-dark]')];let scheduled=false;function update(){scheduled=false;const y=header.getBoundingClientRect().height/2;header.classList.toggle('on-dark',dark.some(el=>{const r=el.getBoundingClientRect();return r.top<=y&&r.bottom>y}))}function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update();const v=document.querySelector('.case-cover');v.addEventListener('error',()=>{v.poster='assets/video-poster.jpg';});if(matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause();v.controls=true}if(location.protocol==='file:'){// Standalone preview only. The deployed shell owns the real player.
const audio=new Audio('https://assets.mixkit.co/music/371/371.mp3');audio.loop=true;audio.volume=.26;const b=document.createElement('button');b.className='preview-music';b.type='button';b.setAttribute('aria-label','Play background music');b.innerHTML='<span class="disc">▶</span><span class="state">Paused</span><span class="sep"></span><span>Cat Walk · Arulo</span>';b.onclick=async()=>{if(!audio.paused){audio.pause();return}try{await audio.play()}catch(e){b.querySelector('.state').textContent='Unavailable'}};function sync(){b.querySelector('.disc').textContent=audio.paused?'▶':'Ⅱ';b.querySelector('.state').textContent=audio.paused?'Paused':'Playing';b.setAttribute('aria-label',audio.paused?'Play background music':'Pause background music')}audio.addEventListener('play',sync);audio.addEventListener('pause',sync);document.body.append(b)} })();


// Reveal only once; all content remains visible without JavaScript.
(()=>{const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduce||!('IntersectionObserver' in window))return;const io=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;e.target.classList.add('is-entering');io.unobserve(e.target)}},{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>{el.querySelectorAll('.phone,.note,.ip-card').forEach((child,i)=>child.style.setProperty('--delay',`${Math.min(i*75,375)}ms`));io.observe(el)});})();
// Hover swaps only the hovered character. Touch and keyboard activate independently.
(()=>{let touch=false;const cards=[...document.querySelectorAll('.ip-card')];function set(card,on){card.classList.toggle('is-active',on);card.setAttribute('aria-pressed',String(on))}cards.forEach(card=>{card.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'||e.pointerType==='pen'});card.addEventListener('click',e=>{if(!touch&&e.detail!==0&&matchMedia('(hover:hover) and (pointer:fine)').matches)return;const on=!card.classList.contains('is-active');cards.forEach(c=>set(c,c===card&&on));touch=false});card.addEventListener('keydown',e=>{if(e.key==='Escape'){set(card,false);card.blur()}})});})();

// Preserve the original PDF's eleven callout routes; track existing motion and resizes.
(()=>{
 const configs=[[{"note":0,"phone":0,"points":[[105.5,203.89],[105.5,275.89],[234.5,275.89]],"noteRect":[17,133.89,177,70],"phoneRect":[209.115,31.166,211.984,433.39]},{"note":1,"phone":0,"points":[[195,373.89],[227,373.89],[227,395.89],[352,395.89],[352,401.89]],"noteRect":[18,331.89,177,70],"phoneRect":[209.115,31.166,211.984,433.39]},{"note":2,"phone":1,"points":[[762.5,203.89],[762.5,318.89],[649.5,318.89]],"noteRect":[674,133.89,177,70],"phoneRect":[448.213,32.214,211.042,431.464]}],[{"note":0,"phone":0,"points":[[176.5,254.89],[176.5,296.89],[350,296.89]],"noteRect":[103,193.89,155,61],"phoneRect":[329.213,31.214,211.042,431.464]},{"note":1,"phone":0,"points":[[607,183.39],[576,183.39],[576,208.39],[483,208.39]],"noteRect":[607,149.89,155,61],"phoneRect":[329.213,31.214,211.042,431.464]},{"note":2,"phone":0,"points":[[665,316.89],[665,277.89],[507,277.89]],"noteRect":[593,316.89,155,61],"phoneRect":[329.213,31.214,211.042,431.464]}],[{"note":0,"phone":0,"points":[[169,182.89],[279,182.89]],"noteRect":[18,145.89,151,70],"phoneRect":[208.744,31.684,211.042,431.464]},{"note":1,"phone":0,"points":[[169,337.89],[248,337.89]],"noteRect":[18,295.89,151,70],"phoneRect":[208.744,31.684,211.042,431.464]},{"note":2,"phone":1,"points":[[681,147.09],[637.5,147.09]],"noteRect":[681,110.89,161,70],"phoneRect":[448.213,31.215,211.042,431.464]},{"note":3,"phone":1,"points":[[754.5,230.89],[754.5,217.39],[633.5,217.39]],"noteRect":[690,230.89,139,53],"phoneRect":[448.213,31.215,211.042,431.464]},{"note":4,"phone":1,"points":[[778,366.89],[778,334.89],[640,334.89]],"noteRect":[712,366.89,139,53],"phoneRect":[448.213,31.215,211.042,431.464]}]];
 const ns='http://www.w3.org/2000/svg', mq=matchMedia('(min-width:701px)');
 document.querySelectorAll('[data-board]').forEach(board=>{
  const cfg=configs[Number(board.dataset.board)],notes=[...board.querySelectorAll('.note')],phones=[...board.querySelectorAll('.phone')];
  const svg=board.querySelector('.annotation-lines');
  const paths=[...svg.querySelectorAll('path')];
  let raf=0, until=0;
  function draw(){
   raf=0;if(!mq.matches)return;
   const b=board.getBoundingClientRect();if(!b.width||!b.height)return;
   function anchor(el,orig,point){const r=el.getBoundingClientRect();return [(r.left-b.left+(point[0]-orig[0])/orig[2]*r.width)*868/b.width,(r.top-b.top+(point[1]-orig[1])/orig[3]*r.height)*493/b.height]}
   cfg.forEach((c,i)=>{const pts=c.points.map(p=>p.slice()), first=pts[0].slice(),last=pts[pts.length-1].slice();
    const a=anchor(notes[c.note],c.noteRect,first),z=anchor(phones[c.phone],c.phoneRect,last);
    // Shift orthogonal segments that meet an endpoint; intermediate bends follow their associated axis.
    const orig=pts.map(p=>p.slice());
    for(let k=0;k<pts.length;k++){
     for(let axis=0;axis<2;axis++){
      if(Math.abs(orig[k][axis]-first[axis])<.001)pts[k][axis]+=a[axis]-first[axis];
      else if(Math.abs(orig[k][axis]-last[axis])<.001)pts[k][axis]+=z[axis]-last[axis];
     }
    }
    pts[0]=a;pts[pts.length-1]=z;
    // A straight horizontal leader remains orthogonal if one endpoint moves vertically.
    if(pts.length===2 && Math.abs(a[1]-z[1])>.05){const mid=(a[0]+z[0])/2;pts.splice(1,0,[mid,a[1]],[mid,z[1]])}
    paths[i].setAttribute('d',pts.map((pt,k)=>(k?'L':'M')+pt.map(x=>x.toFixed(2)).join(' ')).join(' '));
   });
   if(performance.now()<until)raf=requestAnimationFrame(draw);
  }
  function refresh(ms=0){until=Math.max(until,performance.now()+ms);if(!raf)raf=requestAnimationFrame(draw)}
  if('ResizeObserver' in window){const ro=new ResizeObserver(()=>refresh());ro.observe(board);notes.forEach(n=>ro.observe(n));phones.forEach(n=>ro.observe(n))}
  board.addEventListener('pointerover',()=>refresh(550));board.addEventListener('pointerout',()=>refresh(550));
  board.addEventListener('animationstart',()=>refresh(1000));board.addEventListener('animationend',()=>refresh());
  phones.forEach(el=>el.addEventListener('load',()=>refresh()));window.addEventListener('resize',()=>refresh(100));
  if(document.fonts?.ready)document.fonts.ready.then(()=>refresh());refresh();
 });
})();
