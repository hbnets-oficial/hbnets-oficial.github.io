// Neve leve caindo na página inteira. Cada floco é um elemento pequeno com a animação inteira calculada uma vez
// e entregue ao navegador, que a toca na placa de vídeo: nenhum código roda enquanto neva.
// Fica fora do formulário, para não distrair quem está preenchendo.
import { header } from "../header/elements.mjs";
import { isChristmas } from "./temporada.mjs";

const MARGIN = 16;
const POINTS = 12;

let sky = null;
let area = { width: 0, height: 0 };
let loose = 0;

// Caminho do floco: desce em linha e balança de um lado para o outro.
function fallPath(x, from, to, sway, turns) {
  return Array.from({ length: POINTS * turns + 1 }, (_, index) => {
    const progress = index / (POINTS * turns);
    const side = Math.sin(progress * turns * Math.PI * 2) * sway;
    return { transform: `translate3d(${(x + side).toFixed(1)}px, ${(from + (to - from) * progress).toFixed(1)}px, 0)` };
  });
}

function addFlake(x, from, options) {
  // Quanto mais longe, menor, mais lento e mais apagado.
  const depth = Math.random() ** 1.6;
  const flake = document.createElement("i");
  const size = 4 + depth * 9;
  flake.style.cssText = `width: ${size.toFixed(1)}px; height: ${size.toFixed(1)}px; opacity: ${(0.45 + depth * 0.45).toFixed(2)};`;
  sky.append(flake);
  const distance = area.height + MARGIN - from;
  const duration = distance / ((26 + depth * 44) * options.speed) * 1000;
  const turns = Math.max(1, Math.round(duration / 7000));
  const animation = flake.animate(fallPath(x, from, area.height + MARGIN, 8 + Math.random() * 16, turns), {
    duration, iterations: options.once ? 1 : Infinity
  });
  if (!options.once) animation.currentTime = Math.random() * duration;
  return animation;
}

function fillSky() {
  sky.replaceChildren();
  loose = 0;
  area = { width: sky.clientWidth, height: sky.clientHeight };
  const limit = area.width < 768 ? 20 : 44;
  const amount = Math.round(Math.min(limit, area.width * area.height / 15000) * ((navigator.hardwareConcurrency || 4) <= 4 ? 0.75 : 1));
  // Um floco por faixa, para a neve ficar espalhada por igual.
  for (let index = 0; index < amount; index += 1) {
    addFlake((index + Math.random()) * area.width / amount, -MARGIN, { speed: 1 });
  }
}

// Um punhado de neve que se solta do galho quando ele balança.
export function shakeSnow(x, y) {
  if (!sky || loose > 9) return;
  for (let index = 0; index < 3; index += 1) {
    loose += 1;
    const animation = addFlake(x + (Math.random() - 0.5) * 50, y + Math.random() * 12, { speed: 2, once: true });
    animation.onfinish = () => {
      animation.effect.target.remove();
      loose -= 1;
    };
  }
}

function setupSnow() {
  sky = document.createElement("div");
  sky.className = "hb-natal-neve";
  sky.setAttribute("aria-hidden", "true");
  header.before(sky);
  fillSky();
  // A barra do navegador no celular muda só a altura: não é motivo para recomeçar a neve.
  window.addEventListener("resize", () => { if (sky.clientWidth !== area.width) fillSky(); }, { passive: true });
}

if (isChristmas && header instanceof HTMLElement && !document.body.classList.contains("form-page-body")
  && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // Só começa depois que a página carregou, para não disputar com o vídeo e as fotos.
  if (document.readyState === "complete") setupSnow();
  else window.addEventListener("load", setupSnow, { once: true });
}
