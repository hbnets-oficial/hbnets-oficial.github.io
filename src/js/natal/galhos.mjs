// Galhos de pinheiro nos cantos do topo, com bolinhas penduradas. O galho desce ao entrar no site e balança
// com a rolagem e o mouse; as bolinhas são pêndulos amarrados nos raminhos. Ao descer a página, tudo se recolhe.
import { header } from "../header/elements.mjs";
import { isChristmas } from "./temporada.mjs";
import { shakeSnow } from "./neve.mjs";

const BALLS = { src: "/imgs/natal/bolas.webp", cell: 156, diameter: 130, ratio: 1.27 };
const PURPLE = 0;
const MAGENTA = 1;
const SILVER = 2;

// at: ponto do raminho na imagem (0 a 1). size, cord: em relação à largura do galho.
const LEFT = {
  side: "left", src: "/imgs/natal/galho-esquerdo.webp", wide: 390,
  balls: [
    { at: [0.321, 0.42], color: PURPLE, size: 0.142, cord: 0.13 },
    { at: [0.51, 0.285], color: SILVER, size: 0.112, cord: 0.077, behind: true },
    { at: [0.785, 0.185], color: MAGENTA, size: 0.124, cord: 0.138 },
    { at: [0.172, 0.85], color: SILVER, size: 0.12, cord: 0.055, behind: true }
  ]
};
const RIGHT = {
  side: "right", src: "/imgs/natal/galho-direito.webp", wide: 250, narrow: 172,
  balls: [
    { at: [0.68, 0.52], color: MAGENTA, size: 0.158, cord: 0.118 },
    { at: [0.412, 0.265], color: PURPLE, size: 0.138, cord: 0.133 },
    { at: [0.14, 0.09], color: SILVER, size: 0.12, cord: 0.088 }
  ]
};

const SCALES = [1, 0.88, 0.77, 0.67, 0.58, 0.5];
const BLEED = 12;          // o galho passa um pouco da borda, para ela não aparecer quando ele gira
const GRAVITY = 2400;
const STEP = 1 / 120;
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

// Até onde o desenho do galho desce em cada coluna (0 a 1).
function readOutline(image) {
  const columns = 40;
  const rows = 40;
  const probe = document.createElement("canvas");
  probe.width = columns;
  probe.height = rows;
  const context = probe.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0, columns, rows);
  const { data } = context.getImageData(0, 0, columns, rows);
  return Array.from({ length: columns }, (_, column) => {
    for (let row = rows - 1; row >= 0; row -= 1) if (data[(row * columns + column) * 4 + 3] > 70) return (row + 1) / rows;
    return 0;
  });
}

// Textos e logos do começo da página: nenhum pode ficar atrás do enfeite.
function readTexts(top) {
  const range = document.createRange();
  return Array.from(document.querySelectorAll("main :is(h1, h2, p, input, a, button, li, img)")).slice(0, 80).flatMap((element) => {
    // Título sendo digitado: mede com o texto inteiro (guardado no aria-label) e devolve em seguida.
    const typed = element.matches(".hero-slide__title[aria-label]") ? Array.from(element.childNodes) : null;
    if (typed) element.textContent = element.getAttribute("aria-label");
    range.selectNodeContents(element);
    const lines = element.matches("input, button, img") ? [] : Array.from(range.getClientRects());
    if (typed) element.replaceChildren(...typed);
    const boxes = lines.length ? lines : [element.getBoundingClientRect()];
    if (element.matches("img") && boxes[0].width > 200) return [];
    return boxes.filter((box) => box.width > 0).map((box) => ({
      left: box.left, right: box.right,
      top: box.top + box.height * 0.12 + window.scrollY - top, bottom: box.bottom + window.scrollY - top
    })).filter((box) => box.bottom > 0 && box.top < 420);
  });
}

function setupGarland(plan, branch, sprite) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isRight = plan.side === "right";
  const outline = readOutline(branch);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  canvas.className = `hb-natal-galho hb-natal-galho--${plan.side}`;
  canvas.setAttribute("aria-hidden", "true");
  // Fica logo atrás do cabeçalho, e não dentro: no celular ele corta o que passa da borda.
  header.before(canvas);

  let screen = 0;
  let headerBottom = 0;
  let width = 0;
  let height = 0;
  let room = 0;
  let stage = { width: 0, height: 0 };
  let balls = [];
  let sway = { angle: 0, speed: 0 };
  let lift = { y: 0, speed: 0 };
  let frame = 0;
  let lastTime = 0;
  let pending = 0;
  let quiet = 0;
  let lastScroll = window.scrollY;

  // Recolhe um pouco antes de o texto chegar no enfeite, para nunca passar por cima do preço.
  const isAway = () => window.scrollY > Math.max(24, Math.min(room - 30, window.innerHeight * 0.5));

  function layout(base, scale) {
    const branchWidth = base * scale;
    const branchHeight = branchWidth * branch.naturalHeight / branch.naturalWidth;
    return {
      width: branchWidth, height: branchHeight,
      balls: plan.balls.map((ball) => ({
        ...ball, x: ball.at[0] * branchWidth, y: ball.at[1] * branchHeight,
        diameter: ball.size * branchWidth, length: ball.cord * branchWidth
      }))
    };
  }

  // O galho não pode encostar em texto; a bolinha que encostar fica de fora.
  // room: quanto a página pode rolar antes de algum texto chegar no enfeite.
  function fitToTexts(option, texts) {
    const origin = isRight ? screen - option.width : 0;
    const boxes = texts.map((box) => ({ left: box.left - origin, right: box.right - origin, top: box.top }));
    const column = option.width / outline.length;
    const roomUnder = (from, to, bottom) => Math.min(...boxes
      .filter((box) => box.left < to && box.right > from).map((box) => box.top - bottom - 4));
    const branchRoom = Math.min(...outline.map((depth, index) => roomUnder(index * column, (index + 1) * column, depth * option.height)));
    if (branchRoom < 0) return null;
    const kept = option.balls.map((ball) => ({
      ball, room: roomUnder(ball.x - ball.diameter / 2 - 6, ball.x + ball.diameter / 2 + 6, ball.y + ball.length + ball.diameter * BALLS.ratio)
    })).filter((item) => item.room >= 0);
    return { ...option, balls: kept.map((item) => item.ball), room: Math.min(branchRoom, ...kept.map((item) => item.room)) };
  }

  function build() {
    screen = header.clientWidth;
    headerBottom = header.offsetHeight;
    // No celular só cabe um galho.
    const base = screen < 768 ? plan.narrow : Math.min(plan.wide, screen * 0.3);
    const texts = readTexts(headerBottom);
    // De preferência com todas as bolinhas; sem espaço para todas, o maior galho que fique com ao menos duas.
    const options = base ? SCALES.map((scale) => fitToTexts(layout(base, scale), texts)) : [];
    const option = options.find((item, index) => item?.balls.length === plan.balls.length && SCALES[index] > 0.7)
      ?? options.find((item) => item?.balls.length > 1);
    canvas.hidden = !option;
    if (!option) { balls = []; return false; }
    width = option.width;
    height = option.height;
    room = option.room;
    stage = {
      width: Math.ceil(width + 24),
      height: Math.ceil(Math.max(height, ...option.balls.map((ball) => ball.y + ball.length + ball.diameter * BALLS.ratio)) + 26)
    };
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(stage.width * density);
    canvas.height = Math.round(stage.height * density);
    canvas.style.cssText = `top: ${headerBottom}px; width: ${stage.width}px; height: ${stage.height}px;`;
    context.setTransform(density, 0, 0, density, 0, 0);
    if (isRight) context.translate(stage.width - width, 0);
    balls = option.balls.map((ball) => ({ ...ball, anchor: { x: ball.x, y: ball.y }, speedX: 0, speedY: 0, angle: 0, spin: 0, wait: 0, tied: true }));
    return true;
  }

  // Onde o raminho está agora, com o galho girado e levantado.
  function anchorOf(ball) {
    const pivot = isRight ? width : 0;
    const x = ball.at[0] * width - pivot;
    const y = ball.at[1] * height;
    const cos = Math.cos(sway.angle);
    const sin = Math.sin(sway.angle);
    return { x: pivot + x * cos - y * sin, y: x * sin + y * cos + lift.y };
  }

  function rest() {
    sway = { angle: 0, speed: 0 };
    lift = { y: 0, speed: 0 };
    balls.forEach((ball) => {
      ball.anchor = anchorOf(ball);
      Object.assign(ball, { x: ball.anchor.x, y: ball.anchor.y + ball.length, speedX: 0, speedY: 0, angle: 0, spin: 0, wait: 0, tied: true });
    });
  }

  // Entrada: o galho desce de trás do cabeçalho e as bolinhas caem por último, até o fio esticar.
  function enter() {
    lift = { y: -stage.height, speed: 0 };
    sway = { angle: 0, speed: isRight ? -0.5 : 0.5 };
    balls.forEach((ball, index) => {
      ball.anchor = anchorOf(ball);
      Object.assign(ball, {
        x: ball.anchor.x, y: -ball.diameter * BALLS.ratio - 10, speedX: (index % 2 ? 1 : -1) * (30 + index * 22), speedY: 0,
        angle: 0, spin: index % 2 ? 2 : -2, wait: 0.42 + index * 0.17 + (isRight ? 0.12 : 0), tied: false
      });
    });
  }

  function stepBranch(away) {
    lift.speed += ((away ? -stage.height - 12 : 0) - lift.y) * 120 * STEP - lift.speed * 13 * STEP;
    lift.y += lift.speed * STEP;
    sway.speed += -sway.angle * 70 * STEP - sway.speed * 2.6 * STEP;
    sway.angle = clamp(sway.angle + sway.speed * STEP, 0.05);
  }

  function stepBall(ball) {
    const previous = ball.anchor;
    ball.anchor = anchorOf(ball);
    if (ball.wait > 0) { ball.wait -= STEP; ball.x = ball.anchor.x; return; }
    const pullX = (ball.anchor.x - previous.x) / STEP;
    const pullY = (ball.anchor.y - previous.y) / STEP;

    ball.speedY += GRAVITY * STEP;
    ball.speedX *= 0.992;
    ball.speedY *= 0.9985;
    ball.x += ball.speedX * STEP;
    ball.y += ball.speedY * STEP;
    // Na queda da entrada o fio só passa a valer quando a bolinha cruza o raminho.
    if (!ball.tied) {
      if (ball.y < ball.anchor.y) return;
      ball.tied = true;
    }

    const dx = ball.x - ball.anchor.x;
    const dy = ball.y - ball.anchor.y;
    const distance = Math.hypot(dx, dy) || 1;
    if (distance > ball.length) {
      const nx = dx / distance;
      const ny = dy / distance;
      ball.x = ball.anchor.x + nx * ball.length;
      ball.y = ball.anchor.y + ny * ball.length;
      const outward = (ball.speedX - pullX) * nx + (ball.speedY - pullY) * ny;
      if (outward > 0) {
        // O fio dá um tranco, devolve parte da velocidade e puxa o raminho junto.
        const hard = outward > 90;
        const back = outward * (hard ? 1.38 : 1);
        ball.speedX -= nx * back;
        ball.speedY -= ny * back;
        if (hard) {
          ball.spin += (nx || 0.1) * outward * 0.01;
          sway.speed += (isRight ? -1 : 1) * Math.min(outward, 700) * 0.00022;
        }
      }
    }

    // A bola gira em volta da argola, um pouco atrasada em relação ao fio.
    const target = dy > 3 ? clamp(Math.atan2(-dx, dy), 0.9) : 0;
    ball.spin += ((target - ball.angle) * 210 - ball.spin * 3.4) * STEP;
    ball.angle += ball.spin * STEP;
  }

  function drawBall(ball) {
    if (ball.wait > 0 || ball.y < -ball.diameter * BALLS.ratio) return;
    if (ball.tied) {
      const { anchor } = ball;
      const slack = Math.sqrt(Math.max(0, ball.length ** 2 - (ball.x - anchor.x) ** 2 - (ball.y - anchor.y) ** 2));
      context.beginPath();
      context.moveTo(anchor.x, anchor.y);
      context.quadraticCurveTo((anchor.x + ball.x) / 2 + slack * (ball.speedX < 0 ? 0.45 : -0.45), (anchor.y + ball.y) / 2 + slack * 0.25, ball.x, ball.y + 2);
      context.lineWidth = 2.2;
      context.strokeStyle = "rgba(24, 14, 44, .4)";
      context.stroke();
      context.lineWidth = 1.1;
      context.strokeStyle = "#efe9fb";
      context.stroke();
    }
    const scale = ball.diameter / BALLS.diameter;
    context.save();
    context.translate(ball.x, ball.y);
    context.rotate(ball.angle);
    context.drawImage(sprite, ball.color * BALLS.cell, 0, BALLS.cell, sprite.naturalHeight,
      -BALLS.cell * scale / 2, -6 * scale, BALLS.cell * scale, sprite.naturalHeight * scale);
    context.restore();
  }

  function draw() {
    // No celular o cabeçalho sobe ao descer a página: o galho vai junto.
    const offset = header.style.getPropertyValue("--header-scroll-offset") || "0px";
    canvas.style.transform = parseFloat(offset) ? `translateY(${offset})` : "";

    context.clearRect(-24, 0, stage.width + 24, stage.height);
    balls.forEach((ball) => { if (ball.behind) drawBall(ball); });
    const grow = 1 + BLEED / width;
    context.save();
    context.translate(isRight ? width : 0, lift.y);
    context.rotate(sway.angle);
    context.drawImage(branch, isRight ? -width - BLEED * 0.2 : -BLEED * 0.8, -BLEED * 0.8, width * grow, height * grow);
    context.restore();
    balls.forEach((ball) => { if (!ball.behind) drawBall(ball); });
  }

  // Um pouco da neve do galho se solta quando ele balança forte.
  function dropSnow() {
    const ball = balls[Math.floor(Math.random() * balls.length)];
    if (ball && lift.y > -20) shakeSnow((isRight ? screen - width : 0) + ball.anchor.x, headerBottom + ball.anchor.y);
  }

  function animate(time) {
    frame = 0;
    pending += Math.min(0.05, lastTime ? (time - lastTime) / 1000 : STEP);
    lastTime = time;

    const scrolled = window.scrollY - lastScroll;
    lastScroll = window.scrollY;
    const away = isAway();
    if (scrolled && !away) {
      const kick = clamp(scrolled * 7, 330);
      sway.speed = clamp(sway.speed - (isRight ? -1 : 1) * kick * 0.0011, 0.7);
      balls.forEach((ball, index) => {
        if (!ball.tied || ball.wait > 0) return;
        ball.speedY = clamp(ball.speedY - kick * (0.6 + (index * 3 % 4) / 8), 520);
        ball.speedX += (index % 2 ? 1 : -1) * Math.abs(kick) * (0.1 + (index * 2 % 3) / 16);
      });
      if (Math.abs(kick) > 160 && Math.random() < 0.16) dropSnow();
    }

    while (pending >= STEP) {
      pending -= STEP;
      stepBranch(away);
      balls.forEach(stepBall);
    }
    draw();

    const hidden = away && lift.y < -stage.height;
    const moving = scrolled || Math.abs(lift.speed) > 2 || Math.abs(sway.speed) > 0.004 || Math.abs(sway.angle) > 0.0015
      || balls.some((ball) => ball.wait > 0 || !ball.tied || Math.abs(ball.speedX) > 3 || Math.abs(ball.spin) > 0.05);
    quiet = !hidden && moving ? 0 : quiet + 1;
    if (quiet < 20) frame = window.requestAnimationFrame(animate);
  }

  function wake() {
    if (canvas.hidden && !reducedMotion.matches) return;
    if (reducedMotion.matches) {
      canvas.hidden = !balls.length || isAway();
      return;
    }
    quiet = 0;
    if (frame) return;
    lastTime = 0;
    pending = 0;
    frame = window.requestAnimationFrame(animate);
  }

  function start(animated) {
    if (!build()) return;
    if (animated) enter();
    else { rest(); draw(); }
    wake();
  }

  start(!reducedMotion.matches);

  window.addEventListener("scroll", () => {
    // Recolhido e longe do topo não há nada para calcular.
    if (frame || !isAway() || lift.y > -stage.height) wake();
    else lastScroll = window.scrollY;
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (header.clientWidth !== screen) start(false);
  }, { passive: true });

  // Passar o mouse empurra as bolinhas e o galho.
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion.matches || canvas.hidden || event.clientY > headerBottom + stage.height) return;
    const x = event.clientX - (isRight ? screen - width : 0);
    const y = event.clientY - headerBottom;
    if (x < -20 || x > width + 20 || y < 0) return;
    let touched = false;
    balls.forEach((ball) => {
      if (Math.hypot(ball.x - x, ball.y + ball.diameter * 0.72 - y) > ball.diameter * 0.75) return;
      ball.speedX += clamp(event.movementX * 13, 150);
      ball.speedY += clamp(event.movementY * 7, 110);
      touched = true;
    });
    const column = Math.floor(x / width * outline.length);
    if (outline[column] * height > y) {
      sway.speed = clamp(sway.speed + clamp(event.movementY + event.movementX * 0.4, 20) * (isRight ? -0.004 : 0.004), 0.4);
      touched = true;
      if (Math.random() < 0.05) dropSnow();
    }
    if (touched) wake();
  }, { passive: true });
}

function loadImage(src) {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

if (isChristmas && header instanceof HTMLElement) {
  const plans = window.innerWidth < 768 ? [RIGHT] : [LEFT, RIGHT];
  Promise.all([loadImage(BALLS.src), ...plans.map((plan) => loadImage(plan.src))])
    .then(([sprite, ...branches]) => branches.forEach((branch, index) => setupGarland(plans[index], branch, sprite)), () => {});
}
