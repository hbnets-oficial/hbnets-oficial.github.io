const carousels = document.querySelectorAll('[data-streaming-film-marquee]');

for (const carousel of carousels) {
  const cards = Array.from(carousel.children);
  if (cards.length < 2) continue;
  carousel.style.setProperty('--streaming-film-unique-count', String(cards.length));
  const track = document.createElement('div');
  track.className = 'streaming-film-carousel__track';
  const originalGroup = document.createElement('div');
  originalGroup.className = 'streaming-film-carousel__group';
  originalGroup.setAttribute('role', 'list');
  const label = carousel.getAttribute('aria-label') || 'Filmes em destaque';
  originalGroup.setAttribute('aria-label', label);
  originalGroup.append(...cards);
  const repeatedGroup = document.createElement('div');
  repeatedGroup.className = 'streaming-film-carousel__group';
  repeatedGroup.setAttribute('aria-hidden', 'true');
  repeatedGroup.inert = true;
  track.append(originalGroup, repeatedGroup);
  carousel.replaceChildren(track);
  // The list role now lives on the group; the outer box is only the moving window.
  carousel.removeAttribute('role');
  carousel.removeAttribute('aria-label');
  // With reduced motion the artwork scrolls sideways instead of moving: keyboard users need to reach it.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const syncScrollAccess = () => {
    if (reducedMotion.matches) {
      carousel.tabIndex = 0;
      carousel.setAttribute('role', 'region');
      carousel.setAttribute('aria-label', label);
    } else {
      carousel.removeAttribute('tabindex');
      carousel.removeAttribute('role');
      carousel.removeAttribute('aria-label');
    }
  };
  syncScrollAccess();
  reducedMotion.addEventListener?.('change', syncScrollAccess);

  const duplicate = (card) => {
    const copy = card.cloneNode(true);
    copy.classList.add('streaming-film-card--repeat');
    copy.removeAttribute('role');
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    return copy;
  };
  const resize = () => {
    originalGroup.querySelectorAll('.streaming-film-card--repeat').forEach((card) => card.remove());
    // Fill the viewport before duplicating a complete cycle, avoiding empty space in wide screens.
    const baseWidth = originalGroup.getBoundingClientRect().width;
    if (!baseWidth) return;
    const cycles = Math.max(1, Math.ceil(carousel.clientWidth / baseWidth));
    for (let index = 1; index < cycles; index++) originalGroup.append(...cards.map(duplicate));
    repeatedGroup.replaceChildren(...Array.from(originalGroup.children, duplicate));
    const distance = originalGroup.getBoundingClientRect().width;
    carousel.style.setProperty('--streaming-film-marquee-duration', `${Math.max(30, distance / 52)}s`);
  };
  const start = async () => {
    const images = cards.flatMap((card) => Array.from(card.querySelectorAll('img')));
    await Promise.allSettled(images.map((img) => { img.loading = 'eager'; return img.decode(); }));
    resize();
    carousel.classList.add('is-marquee-ready');
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(carousel);
    else window.addEventListener('resize', resize, { passive: true });
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      start();
    }, { rootMargin: '800px 0px' });
    observer.observe(carousel);
  } else start();
}
