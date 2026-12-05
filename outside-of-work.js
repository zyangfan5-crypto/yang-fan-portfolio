(() => {
  'use strict';
  document.querySelectorAll('[data-life-carousel]').forEach(carousel => {
    const slides = [...carousel.querySelectorAll('.life-slide')];
    const dots = [...carousel.querySelectorAll('[data-life-dot]')];
    const pauseButton = carousel.querySelector('[data-life-pause]');
    const counter = carousel.querySelector('[data-life-count]');
    const announcement = carousel.querySelector('[data-life-announcement]');
    if (slides.length < 2) return;
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0;
    let userPaused = motionPreference.matches;
    let hovered = false;
    let focused = false;
    let visible = false;
    let timer = null;
    let pointerStart = null;

    function stopTimer() {
      if (timer !== null) clearInterval(timer);
      timer = null;
    }
    function updatePauseButton() {
      pauseButton.setAttribute('aria-pressed', String(userPaused));
      pauseButton.setAttribute('aria-label', userPaused ? '开始照片轮播' : '暂停照片轮播');
      pauseButton.firstElementChild.textContent = userPaused ? '▷' : 'Ⅱ';
    }
    function updateTimer() {
      stopTimer();
      if (userPaused || hovered || focused || !visible || document.hidden) return;
      timer = setInterval(() => showSlide(index + 1, false), 4200);
    }
    function preloadNext() {
      const image = slides[(index + 1) % slides.length].querySelector('img');
      if (image) image.loading = 'eager';
    }
    function showSlide(nextIndex, manual = true) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === index);
        slide.setAttribute('aria-hidden', String(i !== index));
        if (i === index) slide.querySelector('img').loading = 'eager';
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
        dot.setAttribute('aria-current', String(i === index));
      });
      counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      if (manual) {
        announcement.textContent = `第 ${index + 1} 张，共 ${slides.length} 张：${slides[index].querySelector('img').alt}`;
        updateTimer();
      }
      preloadNext();
    }
    carousel.querySelector('[data-life-prev]').addEventListener('click', () => showSlide(index - 1));
    carousel.querySelector('[data-life-next]').addEventListener('click', () => showSlide(index + 1));
    dots.forEach(dot => dot.addEventListener('click', () => showSlide(Number(dot.dataset.lifeDot))));
    pauseButton.addEventListener('click', () => {
      userPaused = !userPaused;
      updatePauseButton();
      updateTimer();
    });
    carousel.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      hovered = true;
      updateTimer();
    });
    carousel.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      hovered = false;
      updateTimer();
    });
    carousel.addEventListener('focusin', () => {
      focused = true;
      updateTimer();
    });
    carousel.addEventListener('focusout', event => {
      if (carousel.contains(event.relatedTarget)) return;
      focused = false;
      updateTimer();
    });
    carousel.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        showSlide(index + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    carousel.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' || event.target.closest('button')) return;
      pointerStart = { x: event.clientX, y: event.clientY };
    }, { passive: true });
    carousel.addEventListener('pointerup', event => {
      if (!pointerStart) return;
      const dx = event.clientX - pointerStart.x;
      const dy = event.clientY - pointerStart.y;
      pointerStart = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) showSlide(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
    carousel.addEventListener('pointercancel', () => { pointerStart = null; }, { passive: true });
    document.addEventListener('visibilitychange', updateTimer);
    motionPreference.addEventListener('change', event => {
      userPaused = event.matches;
      updatePauseButton();
      updateTimer();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        updateTimer();
      }, { threshold: .1 }).observe(carousel);
    } else {
      visible = true;
      updateTimer();
    }
    updatePauseButton();
    preloadNext();
  });
})();
