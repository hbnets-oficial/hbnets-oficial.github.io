// Carrosséis de combos e planos da página inicial: quando o foco do teclado entra
// em um cartão que está fora da área visível, o carrossel rola até mostrar o
// cartão inteiro. Assim nenhum botão recebe foco escondido.

function revealCard(grid, card) {
  const gridBox = grid.getBoundingClientRect();
  const cardBox = card.getBoundingClientRect();
  const style = window.getComputedStyle(grid);
  const startInset = parseFloat(style.scrollPaddingLeft) || parseFloat(style.paddingLeft) || 0;
  const endInset = parseFloat(style.scrollPaddingRight) || parseFloat(style.paddingRight) || 0;
  const visibleStart = gridBox.left + startInset;
  const visibleEnd = gridBox.right - endInset;
  let delta = 0;
  if (cardBox.left < visibleStart - 1) delta = cardBox.left - visibleStart;
  else if (cardBox.right > visibleEnd + 1) delta = cardBox.right - visibleEnd;
  if (delta) grid.scrollBy({ left: delta, behavior: "instant" });
}

document.querySelectorAll(".home-page [data-js-plan-carousel]").forEach((grid) => {
  grid.addEventListener("focusin", (event) => {
    const card = event.target instanceof Element ? event.target.closest("[data-js-plan]") : null;
    if (!card || !grid.contains(card)) return;
    window.requestAnimationFrame(() => revealCard(grid, card));
  });
});
