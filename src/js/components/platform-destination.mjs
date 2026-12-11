import { linkedCombo } from './combo-link.mjs';

// Keep direct offer links on the matching tier after fonts and carousel layout settle.
function positionPlatformDestination() {
  const heading = linkedCombo()?.closest('.hb-plan-tier');
  if (!heading) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height || 80;
    window.scrollTo({ top: window.scrollY + heading.getBoundingClientRect().top - headerHeight - 24, behavior: 'instant' });
  }));
}
function ready() {
  Promise.resolve(window.hbFontsReady).then(positionPlatformDestination);
}
if (document.readyState === 'complete') ready();
else window.addEventListener('load', ready, { once: true });
window.addEventListener('hashchange', ready);
