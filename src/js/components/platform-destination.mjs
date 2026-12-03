// Keep direct offer links on the matching tier after fonts and carousel layout settle.
function positionPlatformDestination() {
  if (!/^#combo-(250|350|650)-(app|tv)$/.test(location.hash)) return;
  const card = document.getElementById(location.hash.slice(1));
  const tier = card?.closest('.hb-plan-tier');
  const heading = tier?.closest('.plans-shell')?.querySelector('.hb-combo-speeds') || tier;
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
