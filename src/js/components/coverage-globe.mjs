// Reproject the generated globe artwork onto a sphere during address lookup.
const renderers = new WeakMap();
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const exponentialPower = 10;
const exponentialDenominator = Math.pow(2, exponentialPower) - 1;
const ambientRotation = {
  continuous: true,
  angularVelocity: (Math.PI * 2) / 72000,
  accelerationDuration: 900
};

function easeInExponential(progress) {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  return (Math.pow(2, exponentialPower * progress) - 1) / exponentialDenominator;
}

function getExponentialEndAngularVelocity(rotation, duration) {
  const safeDuration = Math.max(1, duration);
  const endSlope = exponentialPower * Math.log(2) * Math.pow(2, exponentialPower) / exponentialDenominator;
  return rotation * endSlope / safeDuration;
}

function createRenderer(checker) {
  const layer = document.createElement("div");
  layer.className = "hb-coverage-globe";
  layer.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas");
  layer.append(canvas);
  const context = canvas.getContext("2d");
  // Keep the GPU surface offscreen so resizing cannot crop the composited layer.
  const surface = document.createElement("canvas");
  const gl = surface.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl || !context) return null;

  const vertex = `
    attribute vec2 position;
    varying vec2 uv;
    void main() {
      uv = vec2((position.x + 1.0) * 0.5, (1.0 - position.y) * 0.5);
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;
  const fragment = `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D image;
    uniform vec2 viewport;
    uniform vec2 imageSize;
    uniform vec2 origin;
    uniform float angle;
    void main() {
      vec2 pixel = (uv * viewport - origin) / imageSize * vec2(1536.0, 1024.0);
      vec2 source = pixel;
      vec2 sphere = (pixel - vec2(1052.0, 503.0)) / vec2(470.0, 470.0);
      float radius = dot(sphere, sphere);
      if (radius >= 1.0) {
        gl_FragColor = vec4(0.0);
        return;
      }
      float shade = 1.0;
      if (radius < 1.0) {
        float z = sqrt(1.0 - radius);
        // The artwork supplies the visible hemisphere; reflect it on the rear.
        float x = sphere.x * cos(angle) + z * sin(angle);
        source.x = 1052.0 + x * 470.0;
        shade = 1.0 - 0.16 * abs(sin(angle)) * (1.0 - z);
      }
      vec2 sampleUv = source / vec2(1536.0, 1024.0);
      if (sampleUv.x < 0.0 || sampleUv.x > 1.0 || sampleUv.y < 0.0 || sampleUv.y > 1.0) {
        gl_FragColor = vec4(0.0);
      } else {
        vec4 color = texture2D(image, sampleUv);
        // Rotate the artwork's transparency with its color, without an opaque fill.
        float edge = 1.0 - smoothstep(0.995, 1.0, radius);
        gl_FragColor = vec4(color.rgb * shade, color.a * edge);
      }
    }
  `;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(["viewport", "imageSize", "origin", "angle"].map(name => [name, gl.getUniformLocation(program, name)]));
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const picture = new Image();
  const ready = new Promise(resolve => {
    picture.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      resolve(true);
    };
    picture.onerror = () => resolve(false);
  });
  picture.src = new URL("imgs/coverage-network-globe.webp", document.baseURI).href;
  checker.prepend(layer);
  let frame = 0;
  let run = 0;
  let lost = false;
  let angle = 0;
  let finish;
  let ambientConfig = null;
  let keepRotatingUntilPageExit = false;
  let frameType = "raf";

  function cancelScheduledFrame() {
    if (frameType === "timeout") window.clearTimeout(frame);
    else cancelAnimationFrame(frame);
    frame = 0;
  }

  function scheduleFrame(callback, continuous) {
    if (continuous) {
      frameType = "timeout";
      frame = window.setTimeout(() => {
        frame = 0;
        callback(performance.now());
      }, 1000 / 30);
      return;
    }
    frameType = "raf";
    frame = requestAnimationFrame(callback);
  }

  function stop(reset = false) {
    run += 1;
    cancelScheduledFrame();
    checker.classList.remove("is-globe-rotating", "is-globe-ambient-rotating");
    if (reset) {
      keepRotatingUntilPageExit = false;
      angle = 0;
      ambientConfig = null;
      checker.classList.remove("has-globe-renderer");
    }
    finish?.();
    finish = null;
  }

  surface.addEventListener("webglcontextlost", () => { lost = true; stop(true); });
  motion.addEventListener("change", () => stop(true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (!keepRotatingUntilPageExit) stop();
      return;
    }
    if (ambientConfig && !motion.matches) start(ambientConfig);
  });

  async function start({
    rotation = 0,
    duration = 0,
    easing = "smooth",
    continuous = false,
    angularVelocity = 0,
    accelerationDuration = 1000,
    continueAfterCompletion = false,
    continuationAngularVelocity = 0
  }) {
    stop();
    keepRotatingUntilPageExit = continueAfterCompletion;
    ambientConfig = continuous
      ? { continuous: true, angularVelocity, accelerationDuration }
      : null;
    const currentRun = run;
    let loadTimer;
    const loaded = await Promise.race([ready, new Promise(resolve => { loadTimer = setTimeout(() => resolve(false), 800); })]);
    clearTimeout(loadTimer);
    if (!loaded || currentRun !== run || lost || motion.matches || document.hidden) {
      return;
    }
    const completed = new Promise(resolve => { finish = resolve; });
    const initialAngle = angle;
    const continuationAngularVelocityLimit = easing === "exponential"
      ? getExponentialEndAngularVelocity(rotation, duration)
      : continuationAngularVelocity;
    let started;
    let lastRenderedAt = -Infinity;
    const renderInterval = continuous ? 1000 / 30 : 0;
    function render() {
      const mobile = window.innerWidth <= 639;
      const bounds = layer.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, continuous ? 1 : 1.5);
      const width = Math.round(bounds.width * dpr);
      const height = Math.round(bounds.height * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        surface.width = width;
        surface.height = height;
        gl.viewport(0, 0, width, height);
      }
      const imageWidth = mobile ? 560 : Math.min(940, Math.max(620, window.innerWidth * 0.64));
      const imageHeight = imageWidth * 1024 / 1536;
      gl.uniform2f(uniforms.viewport, bounds.width, bounds.height);
      gl.uniform2f(uniforms.imageSize, imageWidth, imageHeight);
      gl.uniform2f(uniforms.origin, bounds.width - imageWidth + (mobile ? 260 : 0), mobile ? bounds.height - imageHeight : (bounds.height - imageHeight) / 2);
      gl.uniform1f(uniforms.angle, angle);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      context.clearRect(0, 0, width, height);
      context.drawImage(surface, 0, 0);
      checker.classList.add("has-globe-renderer");
    }
    function draw(now) {
      if (currentRun !== run) return;
      if (started === undefined) started = now;
      if (continuous) {
        const elapsed = now - started;
        const introDuration = Math.max(1, accelerationDuration);
        const introProgress = Math.min(1, elapsed / introDuration);
        const acceleratedDistance = angularVelocity * introDuration * 0.5 * introProgress * introProgress;
        const steadyDistance = angularVelocity * Math.max(0, elapsed - introDuration);
        angle = initialAngle + acceleratedDistance + steadyDistance;
        if (lastRenderedAt === -Infinity || now - lastRenderedAt >= renderInterval) {
          render();
          lastRenderedAt = now;
        }
        scheduleFrame(draw, true);
        return;
      }
      const progress = Math.min(1, (now - started) / duration);
      if (progress < 1) {
        const eased = easing === "exponential"
          ? easeInExponential(progress)
          : progress * progress * (3 - 2 * progress);
        angle = initialAngle + eased * rotation;
        render();
        scheduleFrame(draw, false);
      } else if (continueAfterCompletion) {
        const continuationElapsed = Math.max(0, now - (started + duration));
        angle = initialAngle + rotation + continuationAngularVelocityLimit * continuationElapsed;
        render();
        scheduleFrame(draw, true);
      } else {
        angle = initialAngle + rotation;
        render();
        stop();
      }
    }
    checker.classList.add(continuous ? "is-globe-ambient-rotating" : "is-globe-rotating");
    scheduleFrame(draw, continuous);
    await completed;
  }

  start.reset = () => stop(true);
  start.pause = () => stop();

  // Restore the CSS image if the viewport or form size changes while at rest.
  const resize = new ResizeObserver(() => {
    if (
      checker.classList.contains("has-globe-renderer") &&
      !checker.classList.contains("is-globe-rotating") &&
      !checker.classList.contains("is-globe-ambient-rotating")
    ) stop(true);
  });
  resize.observe(layer);
  return start;
}

function getRenderer(event) {
  const checker = event.target;
  if (!(checker instanceof HTMLElement) || !checker.matches("[data-js-coverage]") || motion.matches) return null;
  if (!renderers.has(checker)) renderers.set(checker, createRenderer(checker));
  return renderers.get(checker);
}

document.addEventListener("hb:coverage-checking", event => {
  getRenderer(event)?.({
    continuous: true,
    angularVelocity: (Math.PI * 2) / 42000,
    accelerationDuration: 1200
  });
});

document.addEventListener("hb:coverage-editing", event => {
  getRenderer(event)?.(ambientRotation);
});

document.addEventListener("hb:coverage-confirming", event => {
  const render = getRenderer(event);
  if (!render) return;
  render({
    rotation: Math.PI * 12,
    duration: 3000,
    easing: "exponential",
    continueAfterCompletion: true
  });
});

// The globe only turns while the coverage section is on screen (or about to be),
// so it costs nothing while the visitor is reading the top of the page.
function initializeAmbientRotation() {
  document.querySelectorAll("[data-js-coverage]").forEach(checker => {
    const startAmbient = () => checker.dispatchEvent(new CustomEvent("hb:coverage-editing", { bubbles: true }));
    if (!("IntersectionObserver" in window)) {
      checker.classList.add("is-globe-near");
      startAmbient();
      return;
    }
    // A imagem do globo (fundo da seção) só carrega quando a seção chega perto da tela,
    // com folga para já estar pronta quando aparecer. Assim ela não disputa a conexão
    // com o banner do topo no começo da página.
    const near = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      checker.classList.add("is-globe-near");
      near.disconnect();
    }, { rootMargin: "1200px 0px" });
    near.observe(checker);
    new IntersectionObserver(entries => {
      if (checker.classList.contains("is-globe-rotating")) return;
      if (entries.some(entry => entry.isIntersecting)) startAmbient();
      else renderers.get(checker)?.pause?.();
    }, { rootMargin: "200px 0px" }).observe(checker);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeAmbientRotation, { once: true });
} else {
  initializeAmbientRotation();
}

document.addEventListener("hb:coverage-reset", event => {
  const checker = event.target;
  if (!(checker instanceof HTMLElement)) return;
  renderers.get(checker)?.reset?.();
  checker.dispatchEvent(new CustomEvent("hb:coverage-editing", { bubbles: true }));
});
