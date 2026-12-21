// Feixes de luz no topo dos cartões de plano.
//
// Cada feixe usa a animação simples do CSS (hb-plan-beam-flow: entra pela direita e sai pela
// esquerda, sem parar). Aqui só sorteamos uma vez a altura, o ritmo e o ponto de partida de cada
// um; depois disso não há temporizador nem leitura de estilo.
//
// Não trocar por animações longas com muitos pontos (element.animate): no iPhone elas faziam sumir
// os feixes e tudo o que ficava por cima deles, inclusive o preço e o botão Continuar.

const PACES = [0.96, 1.03, 0.985, 1.05, 0.97, 1.02, 0.955, 1.04, 0.99, 1];
const layers = new WeakSet();
const between = (min, max) => min + Math.random() * (max - min);

function shuffledSlots(count) {
  const slots = Array.from({ length: count }, (_, index) => index);
  for (let index = count - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [slots[index], slots[other]] = [slots[other], slots[index]];
  }
  return slots;
}

// Fora da tela o feixe não fica animado: cada um ocuparia uma camada na memória do aparelho.
const visibility = "IntersectionObserver" in window && new IntersectionObserver(entries => {
  entries.forEach(({ target, isIntersecting }) => target.classList.toggle("is-beam-idle", !isIntersecting));
});

function register(layer) {
  const beams = [...layer.querySelectorAll(".hb-plan__beam")];
  if (!beams.length || layers.has(layer)) return;
  layers.add(layer);
  // Uma faixa de altura e uma vez de sair para cada feixe, para não andarem amontoados.
  const heights = shuffledSlots(beams.length);
  const turns = shuffledSlots(beams.length);
  beams.forEach((beam, index) => {
    beam.style.setProperty("--beam-place", ((heights[index] + between(0.1, 0.9)) / beams.length).toFixed(3));
    beam.style.setProperty("--beam-pace", (PACES[index % PACES.length] * between(0.97, 1.03)).toFixed(3));
    beam.style.setProperty("--beam-turn", ((turns[index] + between(0, 0.7)) / beams.length).toFixed(3));
  });
  layer.classList.add("is-beam-managed");
  if (visibility) {
    layer.classList.add("is-beam-idle");
    visibility.observe(layer);
  }
}

function unregister(layer) {
  if (!layers.has(layer) || layer.isConnected) return;
  layers.delete(layer);
  if (visibility) visibility.unobserve(layer);
}

function visit(node, callback) {
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  if (node.matches(".hb-plan__beams")) callback(node);
  node.querySelectorAll(".hb-plan__beams").forEach(callback);
}

visit(document.documentElement, register);
new MutationObserver(records => records.forEach(({ addedNodes, removedNodes }) => {
  removedNodes.forEach(node => visit(node, unregister));
  addedNodes.forEach(node => visit(node, register));
})).observe(document.body, { childList: true, subtree: true });
