const header = document.querySelector('.site-header');
const reveals = document.querySelectorAll('.reveal');
const cursor = document.querySelector('.cursor');
const projects = document.querySelectorAll('.project');
const autoplayVideos = document.querySelectorAll('video[autoplay]');
const backgroundMusic = document.querySelector('#background-music');
const soundControl = document.querySelector('.sound-control');
const soundStatus = soundControl?.querySelector('.sound-status');

if (backgroundMusic) backgroundMusic.volume = .38;

if (header) {
  addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 24), { passive: true });
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .14, rootMargin: '0px 0px -6% 0px' });

reveals.forEach((el, index) => {
  el.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`;
  observer.observe(el);
});

if (cursor && matchMedia('(pointer:fine)').matches) {
  addEventListener('pointermove', event => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
  });
  projects.forEach(project => {
    project.addEventListener('pointerenter', () => cursor.classList.add('active'));
    project.addEventListener('pointerleave', () => cursor.classList.remove('active'));
  });
}

document.addEventListener('visibilitychange', () => {
  autoplayVideos.forEach(video => {
    if (document.hidden) video.pause(); else video.play().catch(() => {});
  });
});

soundControl?.addEventListener('click', async () => {
  if (backgroundMusic.paused) {
    try {
      await backgroundMusic.play();
      soundControl.setAttribute('aria-pressed', 'true');
      soundControl.setAttribute('aria-label', '暂停背景音乐');
      soundControl.classList.add('is-playing');
      soundStatus.textContent = 'Playing';
    } catch (_) {
      soundStatus.textContent = 'Try again';
    }
  } else {
    backgroundMusic.pause();
    soundControl.setAttribute('aria-pressed', 'false');
    soundControl.setAttribute('aria-label', '播放背景音乐');
    soundControl.classList.remove('is-playing');
    soundStatus.textContent = 'Paused';
  }
});

const scrambleCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789]\\`/.@$#&*!<>-_[]{}—=+^?%';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrambleAnimations = new WeakMap();

function stopScramble(element, finalText) {
  const frame = scrambleAnimations.get(element);
  if (frame) cancelAnimationFrame(frame);
  scrambleAnimations.delete(element);
  element.textContent = finalText || element.dataset.scrambleText || element.textContent.trim();
}

function scramble(element, requestedText) {
  const finalText = requestedText || element.dataset.scrambleText || element.textContent.trim();
  const characters = [...finalText];
  const holdDuration = 220;
  const revealDuration = 380;
  const totalDuration = holdDuration + revealDuration;
  const noiseInterval = 38;

  stopScramble(element, finalText);
  element.dataset.scrambleText = finalText;
  element.setAttribute('aria-label', finalText);

  if (reducedMotion) return;

  const startedAt = performance.now();
  let noiseTick = -1;
  let noiseCharacters = [];

  function draw(now) {
    const elapsed = now - startedAt;
    const nextNoiseTick = Math.floor(elapsed / noiseInterval);
    const revealProgress = Math.max(0, Math.min(1, (elapsed - holdDuration) / revealDuration));
    const revealedCount = Math.floor(revealProgress * characters.length);

    if (nextNoiseTick !== noiseTick) {
      noiseTick = nextNoiseTick;
      noiseCharacters = characters.map(character => character === ' '
        ? ' '
        : scrambleCharacters[Math.floor(Math.random() * scrambleCharacters.length)]);
    }

    element.textContent = characters.map((character, index) => {
      if (character === ' ') return ' ';
      return index < revealedCount ? character : noiseCharacters[index];
    }).join('');

    if (elapsed < totalDuration) {
      scrambleAnimations.set(element, requestAnimationFrame(draw));
      return;
    }

    stopScramble(element, finalText);
  }

  scrambleAnimations.set(element, requestAnimationFrame(draw));
}

document.querySelectorAll('.site-header nav [data-scramble]').forEach(element => {
  const finalText = element.textContent.trim();
  element.dataset.scrambleText = finalText;
  element.setAttribute('aria-label', finalText);
  element.style.width = `${Math.ceil(element.getBoundingClientRect().width)}px`;
  element.addEventListener('pointerenter', () => scramble(element, finalText));
  element.addEventListener('pointerdown', () => stopScramble(element, finalText));
  element.addEventListener('focus', () => {
    if (element.matches(':focus-visible')) scramble(element, finalText);
  });
  element.addEventListener('blur', () => stopScramble(element, finalText));
  element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') stopScramble(element, finalText);
  });
});

const footerWord = document.querySelector('.footer-rotating-word');
const footerHeadline = footerWord?.closest('.footer-headline');
const footerWords = footerWord?.dataset.words?.split(',').map(word => word.trim()).filter(Boolean) || [];
let footerWordIndex = Math.max(0, footerWords.indexOf(footerWord?.textContent.trim()));

function rotateFooterWord() {
  if (!footerWord || !footerWords.length) return;
  footerWordIndex = (footerWordIndex + 1) % footerWords.length;
  scramble(footerWord, footerWords[footerWordIndex]);
}

footerHeadline?.addEventListener('pointerenter', rotateFooterWord);
footerHeadline?.addEventListener('focus', () => {
  if (footerHeadline.matches(':focus-visible')) rotateFooterWord();
});

const clocks = document.querySelectorAll('.footer-clock');
const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false
});

function updateClock() {
  const time = clockFormatter.format(new Date());
  clocks.forEach(clock => { clock.textContent = `${time} CST`; });
}

if (clocks.length) {
  updateClock();
  setInterval(updateClock, 1000);
}

const facts = [...document.querySelectorAll('.about-fact')];
const factCounter = document.querySelector('.about-counter');
const factProgress = document.querySelector('.about-progress span');
let factIndex = 0;

function showFact(index) {
  if (!facts.length) return;
  factIndex = (index + facts.length) % facts.length;
  facts.forEach((fact, position) => fact.classList.toggle('is-active', position === factIndex));
  if (factCounter) factCounter.textContent = `${String(factIndex + 1).padStart(2, '0')} / ${String(facts.length).padStart(2, '0')}`;
  if (factProgress) factProgress.style.width = `${((factIndex + 1) / facts.length) * 100}%`;
}

document.querySelectorAll('[data-about-direction]').forEach(button => {
  button.addEventListener('click', () => {
    showFact(factIndex + (button.dataset.aboutDirection === 'next' ? 1 : -1));
  });
});

showFact(0);
