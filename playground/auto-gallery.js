/* The GitHub Pages build lists uploaded image names; no API token, service or manual manifest. */
(() => {
  'use strict';
  const gallery = document.querySelector('.playground-main .gallery');
  if (!gallery || location.protocol === 'file:') return;
  const valid = name => typeof name === 'string' && !/[\/\\]/.test(name) && !name.startsWith('.') && /\.(?:jpe?g|png|webp|gif|avif)$/i.test(name);
  const controller = new AbortController();
  const timer=setTimeout(()=>controller.abort(),5000);
  fetch(new URL('auto-gallery.json',document.baseURI),{cache:'no-cache',signal:controller.signal})
    .then(response=>{if(!response.ok)throw new Error('Gallery index unavailable');return response.json();})
    .then(names=>{
      if (!Array.isArray(names)) return;
      const batch=document.createDocumentFragment();
      for(const name of new Set(names.filter(valid))){
        const figure=document.createElement('figure');figure.className='gallery-item yf-upload-item';
        const media=document.createElement('div');media.className='gallery-media';
        const image=document.createElement('img');image.loading='lazy';image.decoding='async';
        const caption=name.replace(/\.[^.]+$/,'').replace(/^\d{8}[-_]?/,'').replace(/[-_]+/g,' ').trim()||name;
        image.alt=caption;image.style.aspectRatio='auto 4 / 3';
        image.addEventListener('error',()=>figure.remove(),{once:true});
        image.src=new URL('uploads/'+encodeURIComponent(name),document.baseURI).href;
        const text=document.createElement('figcaption');text.textContent=caption;
        media.append(image);figure.append(media,text);batch.append(figure);
      }
      gallery.prepend(batch);
    }).catch(()=>{/* Keep the original gallery available even if the new index fails. */})
    .finally(()=>clearTimeout(timer));
})();
