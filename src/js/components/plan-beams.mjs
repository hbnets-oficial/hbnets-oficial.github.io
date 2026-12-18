// Feixes de luz no topo dos cartões de plano.
//
// Cada feixe recebe uma única animação longa, com todos os voos já sorteados (hora, altura e
// duração), que se repete. Como ela só mexe em `transform`, quem toca é a placa de vídeo: depois
// de criada, não há temporizador, leitura de estilo nem troca de classe, e o resto da página fica
// livre para responder aos toques e deslizar sem engasgar.

const SPEED_FACTORS = [0.96, 1.03, 0.985, 1.05, 0.97, 1.02, 0.955, 1.04, 0.99, 1];
const BEAM_HEIGHT = 6;
const START = "180%";
const END = "-180%";

const layers = new Map();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const supported = "animate" in Element.prototype && "ResizeObserver" in window && "IntersectionObserver" in window;

const between = (min, max) => min + Math.random() * (max - min);

// Sorteia os voos: em média, um feixe novo a cada (duração / quantidade de feixes).
function planFlights(count, duration, loop) {
  const flights = Array.from({ length: count }, () => []);
  const freeAt = new Array(count).fill(0);
  let clock = 0;
  while (clock < loop) {
    const free = freeAt.map((time, index) => (time <= clock ? index : -1)).filter(index => index !== -1);
    if (!free.length) {
      clock = Math.min(...freeAt);
      continue;
    }
    const index = free[Math.floor(Math.random() * free.length)];
    const flight = duration * SPEED_FACTORS[index % SPEED_FACTORS.length] * between(0.97, 1.03);
    if (clock + flight <= loop) flights[index].push({ start: clock, end: clock + flight });
    freeAt[index] = clock + flight;
    clock += (duration / count) * between(0.68, 1.72);
  }
  return flights;
}

function flightKeyframes(flights, loop, randomTop) {
  const frames = [];
  const at = (time, x, y) => frames.push({ offset: time / loop, transform: `translate3d(${x}, ${y}px, 0)` });
  let top = randomTop();
  at(0, START, top);
  flights.forEach(({ start, end }) => {
    // Fora do cartão, o feixe troca de altura antes do próximo voo.
    at(start, START, top);
    top = randomTop();
    at(start, START, top);
    at(end, END, top);
    at(end, START, top);
  });
  at(loop, START, top);
  return frames;
}

function stop(state) {
  state.animations.forEach(animation => animation.cancel());
  state.animations = [];
}

function play(state) {
  state.animations.forEach(animation => (state.visible ? animation.play() : animation.pause()));
}

function rebuild(layer, state) {
  stop(state);
  if (reducedMotion.matches || !state.height) return;
  const style = getComputedStyle(layer);
  const duration = parseFloat(style.getPropertyValue("--beam-duration")) || 2.4;
  const shift = parseFloat(style.getPropertyValue("--beam-y-shift")) || 0;
  const lowest = Math.max(0, state.height - BEAM_HEIGHT);
  const highest = Math.min(lowest, Math.max(0, (state.height * shift) / 100));
  const randomTop = () => Math.round(between(highest, lowest));
  // Feixe rápido repete antes; assim nenhum cartão precisa de centenas de voos prontos.
  const loop = Math.min(8, Math.max(3, duration * 9));
  const flights = planFlights(state.beams.length, duration, loop);
  const startAt = between(0, loop * 500);
  state.animations = state.beams.map((beam, index) => {
    const animation = beam.animate(flightKeyframes(flights[index], loop, randomTop), {
      duration: loop * 1000,
      iterations: Infinity
    });
    animation.currentTime = startAt;
    return animation;
  });
  play(state);
}

// Monta um cartão por quadro: vários de uma vez atrasariam a animação da página que os traz.
const waiting = new Set();
function buildNext() {
  const [layer] = waiting;
  waiting.delete(layer);
  const state = layers.get(layer);
  if (state) rebuild(layer, state);
  if (waiting.size) requestAnimationFrame(buildNext);
}
function scheduleBuild(layer) {
  if (!waiting.size) requestAnimationFrame(buildNext);
  waiting.add(layer);
}

const sizes = supported && new ResizeObserver(entries => entries.forEach(({ target, contentRect }) => {
  const state = layers.get(target);
  const height = Math.round(contentRect.height);
  // Altura zero é um cartão escondido: guarda as animações para quando ele voltar.
  if (!state || !height || Math.abs(height - state.height) < 2) return;
  state.height = height;
  scheduleBuild(target);
}));

const visibility = supported && new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  const state = layers.get(target);
  if (!state || state.visible === isIntersecting) return;
  state.visible = isIntersecting;
  play(state);
}));

function register(layer) {
  const beams = [...layer.querySelectorAll(".hb-plan__beam")];
  if (!beams.length || layers.has(layer)) return;
  layers.set(layer, { beams, animations: [], height: 0, visible: false });
  layer.classList.add("is-beam-managed");
  sizes.observe(layer);
  visibility.observe(layer);
}

function unregister(layer) {
  const state = layers.get(layer);
  if (!state || layer.isConnected) return;
  stop(state);
  sizes.unobserve(layer);
  visibility.unobserve(layer);
  layers.delete(layer);
}

function visit(node, callback) {
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  if (node.matches(".hb-plan__beams")) callback(node);
  node.querySelectorAll(".hb-plan__beams").forEach(callback);
}

if (supported) {
  visit(document.documentElement, register);
  new MutationObserver(records => records.forEach(({ addedNodes, removedNodes }) => {
    removedNodes.forEach(node => visit(node, unregister));
    addedNodes.forEach(node => visit(node, register));
  })).observe(document.body, { childList: true, subtree: true });
  reducedMotion.addEventListener?.("change", () => layers.forEach((state, layer) => rebuild(layer, state)));
}
