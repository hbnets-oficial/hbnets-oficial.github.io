// Links diretos para um combo, como /#combo-700-app: leva o carrossel do celular até o card certo.
// Links antigos (de outra velocidade) abrem o mesmo combo, agora em 700 Mega.
export function linkedCombo() {
  const kind = location.hash.match(/^#combo-\d+-(app|tv)$/)?.[1];
  return kind ? document.getElementById(`combo-700-${kind}`) : null;
}

function followLinkedCombo() {
  const card = linkedCombo();
  const root = card?.closest('[data-js-plan-carousel-root]');
  if (!root?.hbCarousel) return;
  const index = Array.from(root.querySelectorAll('[data-js-plan]')).indexOf(card);
  root.hbCarousel.goTo(index, { behavior: 'auto', source: 'link' });
}

followLinkedCombo();
window.addEventListener('hashchange', followLinkedCombo);
