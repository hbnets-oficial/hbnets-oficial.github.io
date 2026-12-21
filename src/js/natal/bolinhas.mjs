// Bolinhas de Natal penduradas no cabeçalho. Caem ao entrar no site, balançam com a rolagem e com o mouse,
// e o fio se recolhe quando a pessoa desce a página, para nunca cobrir o conteúdo.
import { header } from "../header/elements.mjs";
import { isChristmas } from "./temporada.mjs";

const SPRITE = "/imgs/natal/bolas.webp";
const CELL = 126;                    // cada bola ocupa 126 px na imagem, com 120 px de diâmetro
const RATIO = 1.26;                  // altura da bola com a tampinha, em relação ao diâmetro
const COLORS = [0, 1, 2, 5, 3, 4];   // vermelha, dourada, roxa, prata, magenta, verde
const LENGTHS = [0.5, 0.95, 0.3, 0.78, 0.44, 1, 0.62, 0.26, 0.86, 0.4, 0.7];
const SIZES = [1, 0.84, 1.08, 0.92, 0.8, 1.04, 0.88];
const GRAVITY = 2400;
const STEP = 1 / 120;

function setupBaubles(sprite) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Só a página inicial tem foto grande no topo; nas outras o título vem logo abaixo e o fio é curto.
  const isHome = Boolean(document.querySelector("[data-js-hero]"));
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  canvas.className = "hb-natal-bolinhas";
  canvas.setAttribute("aria-hidden", "true");
  // Fica logo atrás do cabeçalho, e não dentro: no celular ele corta o que passa da borda.
  header.before(canvas);

  let width = 0;
  let height = 0;
  let baubles = [];
  let frame = 0;
  let lastTime = 0;
  let pending = 0;
  let quietTime = 0;
  let lastScroll = window.scrollY;
  let headerBottom = 0;

  const isRolledUp = () => window.scrollY > window.innerHeight * (isHome ? 0.6 : 0.2);

  // Onde estão os textos e logos do começo da página, para nenhuma bolinha parar em cima deles.
  function readTexts(bottom) {
    const range = document.createRange();
    return Array.from(document.querySelectorAll("main :is(h1, h2, p, input, a, button, li, img)")).slice(0, 80).flatMap((element) => {
      range.selectNodeContents(element);
      const lines = element.matches("input, button, img") ? [] : Array.from(range.getClientRects());
      // Título sendo digitado ainda não tem linhas: vale a caixa dele.
      const boxes = lines.length ? lines : [element.getBoundingClientRect()];
      if (element.matches("img") && boxes[0].width > 200) return [];
      return boxes.filter((box) => box.width > 0 && box.top + window.scrollY < bottom + 220 && box.bottom + window.scrollY > bottom);
    });
  }

  function build() {
    width = header.clientWidth;
    const compact = width < 768;
    const reach = (compact ? 74 : 104) * (isHome ? 1 : 0.42);
    const diameter = compact ? 32 : 44;
    const count = Math.max(6, Math.min(20, Math.round(width / (compact ? 56 : 104))));
    height = Math.ceil(reach + diameter * 1.08 * RATIO + 26);
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    canvas.style.height = `${height}px`;
    context.setTransform(density, 0, 0, density, 0, 0);
    headerBottom = header.offsetHeight;
    canvas.style.top = `${headerBottom}px`;
    const gap = width / count;
    const texts = readTexts(headerBottom);
    baubles = Array.from({ length: count }, (_, index) => {
      const anchor = gap * (index + 0.5) + Math.sin(index * 2.4) * gap * 0.12;
      let size = diameter * SIZES[index % SIZES.length];
      let full = 10 + reach * LENGTHS[index % LENGTHS.length];
      const below = texts.filter((box) => box.left < anchor + size * 0.7 && box.right > anchor - size * 0.7);
      const room = Math.min(...below.map((box) => box.top + box.height * 0.12 + window.scrollY)) - headerBottom - 4;
      if (full + size * RATIO > room) {
        size = Math.min(size, (room - 8) / RATIO);
        full = room - size * RATIO;
      }
      return {
        color: COLORS[index % COLORS.length], size, anchor, full, length: 0,
        x: anchor, y: 0, speedX: 0, speedY: 0, angle: 0, spin: 0, wait: 0
      };
    }).filter((ball) => ball.size > 16);
  }

  function hang() {
    baubles.forEach((ball) => Object.assign(ball, {
      length: ball.full, x: ball.anchor, y: ball.full, speedX: 0, speedY: 0, angle: 0, spin: 0, wait: 0
    }));
  }

  // Todas começam escondidas atrás do cabeçalho e caem da esquerda para a direita.
  function drop() {
    baubles.forEach((ball, index) => Object.assign(ball, {
      length: ball.full, x: ball.anchor, y: -ball.size * RATIO - 8, speedY: 0,
      speedX: (index % 2 ? 1 : -1) * (50 + (index * 37) % 90), angle: 0, spin: (index % 2 ? -1 : 1) * 2.5,
      wait: 0.12 + index * (0.9 / baubles.length) + (index * 29 % 10) / 60
    }));
  }

  function stepBall(ball, rolledUp) {
    if (ball.wait > 0) { ball.wait -= STEP; return; }
    if (rolledUp) ball.length = Math.max(0, ball.length - 520 * STEP);
    else if (ball.length < ball.full) ball.length = Math.min(ball.full, ball.length + 900 * STEP);
    const limit = rolledUp ? ball.length - (1 - ball.length / ball.full) * (ball.size * RATIO + 10) : ball.length;

    ball.speedY += GRAVITY * STEP;
    ball.speedX *= 0.9945;
    ball.speedY *= 0.9985;
    ball.x += ball.speedX * STEP;
    ball.y += ball.speedY * STEP;

    if (limit <= 0) {
      ball.x += (ball.anchor - ball.x) * 0.1;
      ball.y = Math.min(ball.y, limit);
      ball.speedX = 0;
      ball.speedY = 0;
    } else {
      const dx = ball.x - ball.anchor;
      const distance = Math.hypot(dx, ball.y);
      if (distance > limit) {
        const nx = dx / distance;
        const ny = ball.y / distance;
        ball.x = ball.anchor + nx * limit;
        ball.y = ny * limit;
        const outward = ball.speedX * nx + ball.speedY * ny;
        if (outward > 0) {
          // O fio dá um tranco e devolve parte da velocidade.
          const back = outward * (outward > 60 ? 1.42 : 1);
          ball.speedX -= nx * back;
          ball.speedY -= ny * back;
          if (outward > 60) ball.spin += (nx || 0.1) * outward * 0.012;
        }
      }
    }

    // A bola gira em volta da argola, um pouco atrasada em relação ao fio.
    const target = ball.y > 4 ? Math.max(-1.1, Math.min(1.1, Math.atan2(ball.anchor - ball.x, ball.y))) : 0;
    ball.spin += ((target - ball.angle) * 210 - ball.spin * 3.2) * STEP;
    ball.angle += ball.spin * STEP;
  }

  function collide() {
    for (let index = 1; index < baubles.length; index += 1) {
      const left = baubles[index - 1];
      const right = baubles[index];
      if (left.wait > 0 || right.wait > 0) continue;
      const dx = right.x - left.x;
      const dy = right.y + right.size * 0.72 - left.y - left.size * 0.72;
      const reach = (left.size + right.size) / 2;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance >= reach) continue;
      const nx = dx / distance;
      const ny = dy / distance;
      const push = (reach - distance) / 2;
      left.x -= nx * push; left.y -= ny * push;
      right.x += nx * push; right.y += ny * push;
      const closing = (left.speedX - right.speedX) * nx + (left.speedY - right.speedY) * ny;
      if (closing <= 0) continue;
      const kick = closing * 0.85;
      left.speedX -= nx * kick; left.speedY -= ny * kick;
      right.speedX += nx * kick; right.speedY += ny * kick;
    }
  }

  // No celular o cabeçalho sobe ao descer a página: as bolinhas vão junto.
  function followHeader() {
    const offset = header.style.getPropertyValue("--header-scroll-offset") || "0px";
    canvas.style.transform = parseFloat(offset) ? `translateY(${offset})` : "";
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    baubles.forEach((ball) => {
      if (ball.y < -ball.size * RATIO) return;
      const slack = Math.sqrt(Math.max(0, ball.length ** 2 - (ball.x - ball.anchor) ** 2 - ball.y ** 2));
      const side = ball.speedX < 0 ? 1 : -1;
      context.beginPath();
      context.moveTo(ball.anchor, -2);
      context.quadraticCurveTo((ball.anchor + ball.x) / 2 + side * slack * 0.45, ball.y / 2 + slack * 0.25, ball.x, ball.y + 2);
      context.lineWidth = 2;
      context.strokeStyle = "rgba(60, 38, 4, .45)";
      context.stroke();
      context.lineWidth = 1.2;
      context.strokeStyle = "#dcb457";
      context.stroke();
      context.save();
      context.translate(ball.x, ball.y);
      context.rotate(ball.angle);
      const scale = ball.size / 120;
      context.drawImage(sprite, ball.color * CELL, 0, CELL, sprite.naturalHeight,
        -CELL * scale / 2, -4 * scale, CELL * scale, sprite.naturalHeight * scale);
      context.restore();
    });
  }

  function animate(time) {
    frame = 0;
    pending += Math.min(0.05, lastTime ? (time - lastTime) / 1000 : STEP);
    lastTime = time;

    // Descer a página joga as bolinhas para cima; subir puxa o fio.
    const scrolled = window.scrollY - lastScroll;
    lastScroll = window.scrollY;
    const rolledUp = isRolledUp();
    if (scrolled && !rolledUp) {
      const kick = Math.max(-420, Math.min(420, scrolled * 9));
      baubles.forEach((ball, index) => {
        if (ball.wait > 0) return;
        ball.speedY = Math.max(-620, Math.min(620, ball.speedY - kick * (0.7 + (index * 17 % 7) / 10)));
        ball.speedX += (index % 2 ? 1 : -1) * Math.abs(kick) * (0.12 + (index * 13 % 5) / 24);
      });
    }

    while (pending >= STEP) {
      pending -= STEP;
      baubles.forEach((ball) => stepBall(ball, rolledUp));
      collide();
    }
    followHeader();
    draw();

    const moving = scrolled || baubles.some((ball) => (
      ball.wait > 0 || Math.abs(ball.speedX) > 3 || Math.abs(ball.spin) > 0.05 || (!rolledUp && ball.length < ball.full)
      || (rolledUp && ball.length > 0)
    ));
    quietTime = moving ? 0 : quietTime + 1;
    if (quietTime < 30) frame = window.requestAnimationFrame(animate);
  }

  function wake() {
    if (reducedMotion.matches) {
      canvas.hidden = isRolledUp();
      return;
    }
    quietTime = 0;
    if (frame) return;
    lastTime = 0;
    pending = 0;
    frame = window.requestAnimationFrame(animate);
  }

  build();
  if (reducedMotion.matches) { hang(); draw(); } else drop();
  wake();

  window.addEventListener("scroll", () => {
    // Longe do topo não há nada para calcular.
    if (frame || !isRolledUp() || baubles.some((ball) => ball.length > 0)) wake();
    else lastScroll = window.scrollY;
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (header.clientWidth === width) return;
    build();
    hang();
    draw();
    wake();
  }, { passive: true });

  // Passar o mouse empurra as bolinhas.
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion.matches || event.clientY > headerBottom + height) return;
    let touched = false;
    baubles.forEach((ball) => {
      const dx = ball.x - event.clientX;
      const dy = headerBottom + ball.y + ball.size * 0.72 - event.clientY;
      if (Math.hypot(dx, dy) > ball.size * 0.75) return;
      ball.speedX += Math.max(-160, Math.min(160, event.movementX * 14));
      ball.speedY += Math.max(-120, Math.min(120, event.movementY * 8));
      touched = true;
    });
    if (touched) wake();
  }, { passive: true });
}

if (isChristmas && header instanceof HTMLElement) {
  const sprite = new Image();
  sprite.src = SPRITE;
  sprite.decode().then(() => setupBaubles(sprite), () => {});
}
