const groups = document.body.classList.contains('form-page-body') ? [] : document.querySelectorAll('.hb-plans--combos .hb-plan__apps, .hb-plans--combos .hb-plan__combo-part--tv, .hb-plans--combos .hb-plan__combo-part--premier');
if (groups.length) {
  const tooltip = document.createElement('div');
  tooltip.id = 'hb-app-tooltip';
  tooltip.className = 'hb-app-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.innerHTML = '<span class="streaming-menu-cta-motion" aria-hidden="true"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span>Clique para ver tudo</span>';
  document.body.append(tooltip);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0;
  let activeGroup;

  function draw() {
    frame = 0;
    const ease = reducedMotion.matches ? 1 : 0.22;
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    tooltip.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.1) frame = requestAnimationFrame(draw);
  }
  function show(clientX, clientY) {
    targetX = Math.max(8, Math.min(innerWidth - tooltip.offsetWidth - 8, clientX + 14));
    targetY = Math.max(8, clientY - tooltip.offsetHeight - 14);
    if (!tooltip.classList.contains('is-visible')) {
      x = targetX;
      y = targetY;
    }
    tooltip.classList.add('is-visible');
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function hide() {
    tooltip.classList.remove('is-visible');
    cancelAnimationFrame(frame);
    frame = 0;
  }
  groups.forEach(group => {
    if (!group.classList.contains('hb-plan__apps')) {
      const images = [...group.querySelectorAll(':scope > img')];
      if (images.length) {
        // As marcas de cada bloco ficam juntas num link só: área de toque maior e sem espaço entre elas.
        const link = document.createElement('a');
        link.className = 'hb-plan__channel-link';
        link.href = '/tv-e-streaming/';
        link.setAttribute('aria-label', 'Ver tudo em TV e Streaming, ' + images.map(image => image.alt).join(', '));
        images[0].before(link);
        link.append(...images);
      }
    }
    group.querySelectorAll('a').forEach(link => link.setAttribute('aria-describedby', tooltip.id));
    group.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      activeGroup = group;
      show(event.clientX, event.clientY);
    });
    group.addEventListener('pointerleave', () => { activeGroup = null; hide(); });
    group.addEventListener('focusin', event => {
      if (!event.target.matches('a:focus-visible')) return;
      const rect = event.target.getBoundingClientRect();
      show(rect.left + rect.width / 2, rect.top);
    });
    group.addEventListener('focusout', event => {
      if (!group.contains(event.relatedTarget) && activeGroup !== group) hide();
    });
  });
  window.addEventListener('scroll', hide, { passive: true, capture: true });
  window.addEventListener('resize', hide);
}
