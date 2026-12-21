const { expect, test } = require("./support/fixtures");

const HERO = "[data-js-hero]";

function readHeroState(hero) {
  return hero.evaluate((element) => element.hbCarousel.getState());
}

async function tabTo(page, locator, limit = 80) {
  for (let step = 0; step < limit; step += 1) {
    await page.keyboard.press("Tab");
    if (await locator.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`Não foi possível alcançar o elemento com Tab após ${limit} tentativas.`);
}

test.describe("controlador compartilhado de carrossel", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("inicializa banner, planos e avaliações com a mesma base", async ({ page }) => {
    const hero = page.locator(HERO);
    const plans = page.locator("#planos[data-js-plan-carousel-root]");
    const reviews = page.locator("[data-home-reviews] [data-js-carousel]");

    await expect(hero).toHaveAttribute("data-js-carousel-ready", "true");
    await expect(plans).toHaveAttribute("data-js-carousel-ready", "true");
    await expect(reviews).toHaveAttribute("data-js-carousel-ready", "true");
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(hero.locator("[data-js-carousel-slide]").first().locator("h1")).toHaveCount(1);
    await expect(hero.locator("[data-js-carousel-slide]")).toHaveCount(4);
    await expect(hero.locator("button[data-js-carousel-prev]")).toHaveCount(1);
    await expect(hero.locator("button[data-js-carousel-next]")).toHaveCount(1);
    await expect(hero.locator("button[data-js-carousel-dot]")).toHaveCount(4);

    const state = await page.evaluate(() => {
      const roots = [
        document.querySelector("[data-js-hero]"),
        document.querySelector("#planos[data-js-plan-carousel-root]"),
        document.querySelector("[data-home-reviews] [data-js-carousel]")
      ];
      const comboRoots = Array.from(document.querySelectorAll(".hb-plans--combos [data-js-plan-carousel-root]"));
      return {
        shared: [...roots, ...comboRoots].every((root) => root.hbCarousel instanceof window.HBCarouselController),
        autoplay: roots.map((root) => root.hbCarousel.options.autoplay),
        comboAutoplay: comboRoots.map((root) => root.hbCarousel.options.autoplay),
        heroIds: Array.from(roots[0].querySelectorAll("[id]"), (element) => element.id)
      };
    });

    expect(state.shared).toBe(true);
    expect(state.autoplay).toEqual([true, false, false]);
    expect(state.comboAutoplay.length).toBeGreaterThan(0);
    expect(state.comboAutoplay.every((autoplay) => autoplay === false)).toBe(true);
    expect(new Set(state.heroIds).size).toBe(state.heroIds.length);
  });

  test("carrega o bundle sem exceções no navegador", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.reload();
    await expect(page.locator(HERO)).toHaveAttribute("data-js-carousel-ready", "true");
    expect(errors).toEqual([]);
  });

  test("nomeia cada destaque e mantém somente o ativo navegável", async ({ page }) => {
    const hero = page.locator(HERO);
    const slides = hero.locator("[data-js-carousel-slide]");
    const dots = hero.locator("[data-js-carousel-dot]");

    await expect(hero).toHaveAttribute("aria-roledescription", "carrossel");
    await expect(hero).toHaveAttribute("aria-label", "Destaques da HBnets");
    for (let index = 0; index < 4; index += 1) {
      await expect(slides.nth(index)).toHaveAttribute("role", "group");
      await expect(slides.nth(index)).toHaveAttribute("aria-roledescription", "slide");
      await expect(slides.nth(index)).toHaveAttribute("aria-label", `${index + 1} de 4`);
      await expect(dots.nth(index)).toHaveAttribute("aria-label", `Destaque ${index + 1} de 4`);
    }

    const activeSlide = hero.locator("[data-js-carousel-slide].is-active");
    const inactiveSlides = hero.locator('[data-js-carousel-slide][aria-hidden="true"]');
    await expect(activeSlide).toHaveCount(1);
    await expect(activeSlide).toHaveAttribute("aria-hidden", "false");
    await expect(activeSlide).not.toHaveAttribute("inert", "");
    await expect(inactiveSlides).toHaveCount(3);
    for (const slide of await inactiveSlides.all()) {
      await expect(slide).toHaveAttribute("inert", "");
    }
    await expect(dots.first()).toHaveAttribute("aria-current", "true");
    await expect(hero.locator("[data-js-carousel-dot][aria-current]")).toHaveCount(1);
  });

  test("mostra cada destaque por um tempo de leitura entre 7 e 14 segundos", async ({ page }) => {
    const hero = page.locator(HERO);
    const timing = await hero.evaluate((element) => ({
      durations: element.hbCarousel.slides.map((slide) => element.hbCarousel.options.getDuration(slide)),
      current: element.hbCarousel.cycleDuration
    }));

    expect(timing.durations).toHaveLength(4);
    expect(timing.durations.every((duration) => duration >= 7000 && duration <= 14000)).toBe(true);
    expect(timing.current).toBe(timing.durations[0]);
  });

  test("troca o destaque pelas setas e pelas barrinhas sem botão de pausa e continua girando", async ({ page }) => {
    const hero = page.locator(HERO);
    const dots = hero.locator("[data-js-carousel-dot]");

    await expect(hero.locator("button[aria-label*='Pausar'], button[aria-label*='Retomar']")).toHaveCount(0);

    await hero.locator("[data-js-carousel-next]").click();
    await expect.poll(() => readHeroState(hero)).toMatchObject({ index: 1, running: true, pauseReasons: [] });
    await expect(dots.nth(1)).toHaveAttribute("aria-current", "true");
    await expect(hero.locator("[data-js-carousel-slide]").nth(1)).toHaveClass(/\bis-active\b/);

    await dots.nth(3).click();
    await expect.poll(() => readHeroState(hero)).toMatchObject({ index: 3, running: true, pauseReasons: [] });
    await expect(dots.nth(3)).toHaveAttribute("aria-current", "true");

    await hero.locator("[data-js-carousel-next]").click();
    await expect.poll(() => readHeroState(hero)).toMatchObject({ index: 0, running: true });

    await hero.locator("[data-js-carousel-prev]").click();
    await expect.poll(() => readHeroState(hero)).toMatchObject({ index: 3, running: true });
  });

  test("escurece a imagem do banner com máscara, sem camada solta por cima do vídeo", async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const state = await page.evaluate(() => ({
        loose: [".hb-hero", ".hb-hero__slides", ".hb-hero__slide", ".hb-hero__content"].flatMap((selector) => ["::before", "::after"].map((pseudo) => getComputedStyle(document.querySelector(selector), pseudo).content)).filter((content) => content !== "none" && content !== "normal"),
        stages: Array.from(document.querySelectorAll(".hb-hero__slide"), (slide) => {
          const stage = slide.querySelector(":scope > .hb-hero__stage");
          const style = getComputedStyle(stage);
          return style.maskImage.includes("linear-gradient") && style.transform === "none" && Boolean(stage.querySelector(":scope > .hb-hero__media > video"));
        })
      }));
      expect(state).toEqual({ loose: [], stages: [true, true, true, true] });
    }
  });

  test("desliza para o lado pedido e continua no mesmo sentido do último para o primeiro", async ({ page }) => {
    const hero = page.locator(HERO);
    const slides = hero.locator("[data-js-carousel-slide]");
    // Aciona o controle e, no meio da passagem, diz de que lado está cada destaque na
    // tela: -1 à esquerda, 1 à direita, 0 no centro, null fora da tela.
    const sides = (selector) => hero.evaluate((root, control) => new Promise((resolve) => {
      root.querySelector(control).click();
      window.setTimeout(() => resolve(Array.from(root.querySelectorAll("[data-js-carousel-slide]"), (slide) => (
        slide.classList.contains("is-in-view") ? Math.sign(new DOMMatrix(getComputedStyle(slide.querySelector(".hb-hero__media")).transform).m41) : null
      ))), 220);
    }), selector);
    const settled = () => hero.evaluate((root) => (root.classList.contains("is-sliding") ? 0 : root.querySelectorAll("[data-js-carousel-slide].is-in-view").length));

    await expect(hero).toHaveClass(/\bis-ready\b/);
    await expect(hero).not.toHaveClass(/\bhas-rotated\b/);

    // Próximo: o atual sai pela esquerda e o seguinte entra pela direita.
    expect(await sides("[data-js-carousel-next]")).toEqual([-1, 1, null, null]);
    await expect(hero).toHaveClass(/\bhas-rotated\b/);
    await expect(slides.nth(1)).toHaveClass(/\bis-active\b/);
    await expect.poll(settled).toBe(1);
    await expect(slides.nth(0)).toHaveCSS("display", "none");

    // Do último para o primeiro, o banner continua indo para a frente.
    await hero.evaluate((root) => root.hbCarousel.goTo(3, { source: "dot" }));
    await expect.poll(settled).toBe(1);
    expect(await sides("[data-js-carousel-next]")).toEqual([1, null, null, -1]);
    await expect.poll(settled).toBe(1);

    // Anterior: o primeiro sai pela direita e o último volta pela esquerda.
    expect(await sides("[data-js-carousel-prev]")).toEqual([1, null, null, -1]);
    await expect.poll(() => readHeroState(hero)).toMatchObject({ index: 3 });
    await expect.poll(settled).toBe(1);
  });

  test("não mostra o próximo destaque no meio do banner antes de ele deslizar", async ({ page }) => {
    const hero = page.locator(HERO);
    await expect(hero).toHaveClass(/\bis-ready\b/);

    // Registra, quadro a quadro, onde está a borda esquerda do destaque que entra
    // (em % da largura do banner). 0 seria o destaque cobrindo o banner de repente.
    const frames = await hero.evaluate((root) => new Promise((resolve) => {
      const width = root.getBoundingClientRect().width;
      root.querySelector("[data-js-carousel-next]").click();
      const incoming = root.querySelectorAll("[data-js-carousel-slide]")[root.hbCarousel.index];
      const seen = [];
      const record = () => {
        seen.push(Math.round((incoming.querySelector(".hb-hero__media").getBoundingClientRect().left / width) * 100));
        if (seen.length < 4) requestAnimationFrame(record);
        else resolve(seen);
      };
      requestAnimationFrame(record);
    }));

    expect(frames[0]).toBeGreaterThan(5);
    expect(frames.every((left, index) => index === 0 || left <= frames[index - 1])).toBe(true);
  });

  test("mostra o progresso do destaque ativo na barrinha", async ({ page }) => {
    const hero = page.locator(HERO);
    const dots = hero.locator("[data-js-carousel-dot]");

    await expect(dots.nth(0)).toHaveClass(/\bis-running\b/);
    await expect(hero.locator("[data-js-carousel-dot].is-running")).toHaveCount(1);
    const duration = await dots.nth(0).evaluate((element) => element.style.getPropertyValue("--hb-hero-progress-duration"));
    expect(duration).toMatch(/^\d+(?:\.\d+)?ms$/);

    await hero.evaluate((element) => element.hbCarousel.goTo(2, { source: "test" }));
    await expect(dots.nth(2)).toHaveClass(/\bis-running\b/);
    await expect(hero.locator("[data-js-carousel-dot].is-running")).toHaveCount(1);
  });

  test("começa o vídeo do primeiro destaque junto com a página e usa o arquivo leve no celular", async ({ page }) => {
    const hero = page.locator(HERO);
    const firstSlide = hero.locator("[data-js-carousel-slide]").first();
    const video = firstSlide.locator("video[data-hero-video]");

    await expect(firstSlide.locator(".hb-hero__poster")).toHaveAttribute("src", "imgs/hero-banners/vem-ser-hb-inicio.webp");
    // O próprio HTML pede o vídeo, sem esperar o script nem o resto da página.
    await expect(video).toHaveAttribute("autoplay", "");
    await expect.poll(() => video.evaluate((element) => element.currentSrc)).toContain("/vem-ser-hb.mp4");
    await expect(firstSlide).toHaveClass(/\bis-video-playing\b/, { timeout: 8000 });
    await expect.poll(() => video.evaluate((element) => ({
      playing: !element.paused && element.currentTime > 0.05,
      muted: element.muted
    })), { timeout: 8000 }).toEqual({ playing: true, muted: true });

    // Os vídeos dos destaques que ainda não entraram não são baixados.
    const laterSources = await hero.locator("[data-js-carousel-slide]").evaluateAll((slides) => (
      slides.slice(2).map((slide) => slide.querySelector("video").getAttribute("src"))
    ));
    expect(laterSources).toEqual([null, null]);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect.poll(() => page.locator(HERO).locator("[data-js-carousel-slide]").first().locator("video[data-hero-video]")
      .evaluate((element) => element.currentSrc), { timeout: 8000 }).toContain("/vem-ser-hb-mobile.mp4");
  });

  test("pausa a rotação, a barrinha e o vídeo quando o banner sai da tela", async ({ page }) => {
    const hero = page.locator(HERO);
    const firstDot = hero.locator("[data-js-carousel-dot]").first();
    const video = hero.locator("[data-js-carousel-slide]").first().locator("video[data-hero-video]");

    await expect.poll(() => video.evaluate((element) => !element.paused && element.currentTime > 0.05), { timeout: 8000 }).toBe(true);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: false, pauseReasons: ["viewport"] });
    await expect(firstDot).not.toHaveClass(/\bis-running\b/);
    await expect.poll(() => video.evaluate((element) => element.paused)).toBe(true);

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: true, pauseReasons: [] });
    await expect(firstDot).toHaveClass(/\bis-running\b/);
    await expect.poll(() => video.evaluate((element) => !element.paused)).toBe(true);
  });

  test("preserva o ponto do vídeo quando o scroll redimensiona a viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();

    const hero = page.locator(HERO);
    const video = hero.locator("[data-js-carousel-slide]").first().locator("video[data-hero-video]");
    await expect.poll(() => video.evaluate((element) => !element.paused && element.currentTime > 0.5), { timeout: 8000 }).toBe(true);

    const beforeScroll = await video.evaluate((element) => element.currentTime);
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
      window.dispatchEvent(new Event("resize"));
    });
    await expect.poll(() => readHeroState(hero)).toMatchObject({ pauseReasons: ["viewport"] });
    await page.waitForTimeout(120);

    const afterScroll = await video.evaluate((element) => element.currentTime);
    expect(afterScroll).toBeGreaterThan(beforeScroll - 0.25);
  });

  test("continua girando com o mouse sobre a imagem e segura enquanto ele está sobre o texto", async ({ page }) => {
    const hero = page.locator(HERO);
    const firstDot = hero.locator("[data-js-carousel-dot]").first();
    const box = await hero.boundingBox();
    expect(box).not.toBeNull();

    await page.mouse.move(box.x + box.width - 80, box.y + 60);
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: true, pauseReasons: [] });
    await expect(firstDot).toHaveClass(/\bis-running\b/);

    await hero.locator("[data-js-carousel-slide].is-active .hb-hero__title").hover();
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: false, pauseReasons: ["pointer"] });
    await expect(firstDot).not.toHaveClass(/\bis-running\b/);

    await page.mouse.move(box.x + box.width - 80, box.y + 60);
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: true, pauseReasons: [] });
    await expect(firstDot).toHaveClass(/\bis-running\b/);
  });

  test("mantém a rotação depois de clicar com o mouse em uma ação do banner", async ({ page }) => {
    const hero = page.locator(HERO);
    const action = hero.locator("[data-js-carousel-slide].is-active .hb-hero__cta");
    const box = await hero.boundingBox();
    expect(box).not.toBeNull();

    await page.evaluate(() => {
      document.querySelector("[data-js-hero] [data-js-carousel-slide].is-active .hb-hero__cta")
        .addEventListener("click", (event) => event.preventDefault(), { once: true });
    });
    await action.click();
    await expect(action).toBeFocused();

    await page.mouse.move(box.x + box.width - 80, box.y + 60);
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: true, pauseReasons: [] });
    await expect(hero.locator("[data-js-carousel-dot]").first()).toHaveClass(/\bis-running\b/);
  });

  test("segura o destaque enquanto o foco do teclado está no botão do banner", async ({ page }) => {
    const hero = page.locator(HERO);
    const action = hero.locator("[data-js-carousel-slide].is-active .hb-hero__cta");

    await tabTo(page, action);
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: false, pauseReasons: ["focus"] });

    await page.keyboard.press("Tab");
    await expect(action).not.toBeFocused();
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: true, pauseReasons: [] });
  });

  test("segura o destaque enquanto a busca do cabeçalho está aberta", async ({ page }) => {
    const hero = page.locator(HERO);

    await page.locator("[data-js-header-search-trigger]").click();
    await expect(page.locator("[data-js-header-search-input]")).toBeFocused();
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: false, pauseReasons: ["header-search"] });

    await page.keyboard.press("Escape");
    await expect.poll(() => readHeroState(hero)).toMatchObject({ running: true, pauseReasons: [] });
  });

  test("troca o destaque com o gesto horizontal no toque e ignora o arraste do mouse", async ({ page }) => {
    const hero = page.locator(HERO);
    const track = hero.locator("[data-js-carousel-track]");
    const initialIndex = await hero.evaluate((element) => element.hbCarousel.index);

    await track.dispatchEvent("pointerdown", { pointerId: 7, pointerType: "touch", button: 0, clientX: 260, clientY: 300 });
    await track.dispatchEvent("pointerup", { pointerId: 7, pointerType: "touch", button: 0, clientX: 120, clientY: 304 });
    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.index)).toBe((initialIndex + 1) % 4);

    await track.dispatchEvent("pointerdown", { pointerId: 8, pointerType: "mouse", button: 0, clientX: 260, clientY: 300 });
    await track.dispatchEvent("pointerup", { pointerId: 8, pointerType: "mouse", button: 0, clientX: 120, clientY: 304 });
    await page.waitForTimeout(100);
    expect(await hero.evaluate((element) => element.hbCarousel.index)).toBe((initialIndex + 1) % 4);
  });

  test("usa um botão por destaque e chama o WhatsApp no destaque de atendimento", async ({ page }) => {
    const hero = page.locator(HERO);
    const slides = hero.locator("[data-js-carousel-slide]");

    await expect.poll(() => slides.evaluateAll((items) => items.map((slide) => slide.querySelectorAll(".hb-hero__cta").length))).toEqual([1, 1, 1, 1]);

    const ctas = await hero.locator(".hb-hero__cta").evaluateAll((elements) => elements.map((element) => ({
      text: element.textContent.replace(/\s+/g, " ").trim(),
      href: element.getAttribute("href"),
      target: element.getAttribute("target")
    })));
    expect(ctas.slice(0, 3)).toEqual([
      { text: "Ver planos", href: "#combos", target: null },
      { text: "Ver combos", href: "#combos", target: null },
      { text: "Ver planos", href: "#combos", target: null }
    ]);
    expect(ctas[3].text).toBe("Chamar no WhatsApp");
    expect(ctas[3].href).toMatch(/^https:\/\/api\.whatsapp\.com\/send\/\?phone=5511969208983&/);
    expect(ctas[3].target).toBe("_blank");

    const whatsapp = slides.nth(3).locator(".hb-hero__cta--whatsapp");
    await expect(whatsapp).toHaveAttribute("rel", /noopener/);
    await expect(whatsapp.locator(".hb-hero__cta-icon--whatsapp")).toHaveCSS("fill", "rgb(67, 140, 18)");
  });

  test("não move o botão do banner no hover e mostra o foco do teclado", async ({ page }) => {
    const action = page.locator(`${HERO} [data-js-carousel-slide].is-active .hb-hero__cta`);
    const before = await action.evaluate((element) => getComputedStyle(element).backgroundImage);

    await action.hover();
    const hover = await action.evaluate((element) => ({
      backgroundImage: getComputedStyle(element).backgroundImage,
      transform: getComputedStyle(element).transform,
      scale: getComputedStyle(element).scale,
      transitionProperty: getComputedStyle(element).transitionProperty
    }));
    // A cor muda na hora: a única transição é a do aperto (scale), que não roda no hover.
    expect(hover.backgroundImage).not.toBe(before);
    expect(hover.transform).toBe("none");
    expect(["none", "1"]).toContain(hover.scale);
    expect(hover.transitionProperty).not.toMatch(/all|color|background/);

    await page.mouse.move(0, 0);
    await tabTo(page, action);
    const focus = await action.evaluate((element) => ({
      focusVisible: element.matches(":focus-visible"),
      outlineStyle: getComputedStyle(element).outlineStyle,
      outlineWidth: getComputedStyle(element).outlineWidth
    }));
    expect(focus).toEqual({ focusVisible: true, outlineStyle: "solid", outlineWidth: "3px" });
  });

  test("mantém só os pôsteres e troca sem deslizar quando o usuário reduz movimento", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await page.waitForLoadState("load");
    // Sem redução de movimento, o primeiro vídeo recebe o arquivo 600 ms depois do load.
    await page.waitForTimeout(1500);

    const hero = page.locator(HERO);
    const media = await hero.evaluate((element) => ({
      sources: Array.from(element.querySelectorAll("video[data-hero-video]"), (video) => video.getAttribute("src")),
      playing: element.querySelectorAll(".is-video-playing").length
    }));

    expect(media).toEqual({ sources: [null, null, null, null], playing: 0 });
    // A troca é imediata: logo depois do clique, só o novo destaque está na tela.
    const swap = await hero.evaluate((element) => {
      element.querySelector("[data-js-carousel-next]").click();
      return {
        inView: element.querySelectorAll("[data-js-carousel-slide].is-in-view").length,
        active: Array.from(element.querySelectorAll("[data-js-carousel-slide]")).findIndex((slide) => slide.classList.contains("is-active"))
      };
    });
    expect(swap).toEqual({ inView: 1, active: 1 });
    await expect(hero.locator("[data-js-carousel-slide].is-active .hb-hero__poster")).toBeVisible();
    await expect(hero.locator("button[aria-label*='Pausar'], button[aria-label*='Retomar']")).toHaveCount(0);
  });

  test("suporta setas de teclado nos planos sem interceptar Tab", async ({ page }) => {
    // O carrossel dos planos só existe no celular; no computador os 5 cards ficam à vista.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const planRoot = page.locator("#planos[data-js-plan-carousel-root]");
    const planTrack = planRoot.locator("[data-js-carousel-track]");
    const initialPlan = await planRoot.evaluate((element) => element.hbCarousel.index);
    expect(initialPlan).toBeGreaterThan(0);

    await planTrack.focus();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => planRoot.evaluate((element) => element.hbCarousel.index)).toBe(initialPlan - 1);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => planRoot.evaluate((element) => element.hbCarousel.index)).toBe(initialPlan);

    await page.keyboard.press("Tab");
    await expect(planTrack).not.toBeFocused();
  });

  test("avança uma coluna visível das avaliações em cada acionamento", async ({ page }) => {
    const reviews = page.locator("[data-home-reviews] [data-js-carousel]");
    const track = reviews.locator("[data-js-carousel-track]");
    const next = reviews.locator("[data-js-carousel-next]");
    const initialScroll = await track.evaluate((element) => element.scrollLeft);

    await next.click();

    await expect.poll(() => reviews.evaluate((element) => element.hbCarousel.index)).toBe(1);
    await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeGreaterThan(initialScroll + 10);
  });

  test("mantém a navegação finita no desktop e oculta as setas no celular", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.reload();

    const reviews = page.locator("[data-home-reviews] [data-js-carousel]");
    const track = reviews.locator("[data-js-carousel-track]");
    const previous = reviews.locator("[data-home-review-prev]");
    const next = reviews.locator("[data-home-review-next]");
    await track.scrollIntoViewIfNeeded();

    const desktopState = await reviews.evaluate((element) => ({
      index: element.hbCarousel.index,
      maxIndex: element.hbCarousel.getMaxIndex(),
      firstCards: Array.from(element.querySelectorAll(".home-review-item strong")).slice(0, 2).map((item) => item.textContent.trim())
    }));
    expect(desktopState.index).toBe(0);
    expect(desktopState.maxIndex).toBeGreaterThan(0);
    expect(desktopState.firstCards).toEqual(["Marcello Quinta", "Lucio Flavio"]);
    await expect(previous).toBeDisabled();
    await expect(next).not.toBeDisabled();

    await reviews.evaluate((element) => element.hbCarousel.goTo(element.hbCarousel.getMaxIndex(), { behavior: "auto", source: "test" }));
    await expect.poll(() => reviews.evaluate((element) => ({
      index: element.hbCarousel.index,
      maxIndex: element.hbCarousel.getMaxIndex(),
      firstCards: Array.from(element.querySelectorAll(".home-review-item strong")).slice(0, 2).map((item) => item.textContent.trim())
    }))).toEqual({ index: desktopState.maxIndex, maxIndex: desktopState.maxIndex, firstCards: ["Marcello Quinta", "Lucio Flavio"] });
    await expect(previous).not.toBeDisabled();
    await expect(next).toBeDisabled();

    await reviews.evaluate((element) => element.hbCarousel.next({ source: "test", manual: true }));
    await expect.poll(() => reviews.evaluate((element) => element.hbCarousel.index)).toBe(desktopState.maxIndex);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const mobileReviews = page.locator("[data-home-reviews] [data-js-carousel]");
    const mobileTrack = mobileReviews.locator("[data-js-carousel-track]");
    const mobilePrevious = mobileReviews.locator("[data-home-review-prev]");
    const mobileNext = mobileReviews.locator("[data-home-review-next]");
    await mobileTrack.scrollIntoViewIfNeeded();
    const mobileState = await mobileReviews.evaluate((element) => ({
      index: element.hbCarousel.index,
      maxIndex: element.hbCarousel.getMaxIndex()
    }));
    expect(mobileState.index).toBe(0);
    expect(mobileState.maxIndex).toBeGreaterThan(0);
    await expect(mobilePrevious).toHaveCSS("display", "none");
    await expect(mobileNext).toHaveCSS("display", "none");
  });

  test("não move as avaliações ao arrastar com o mouse", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.reload();

    const reviews = page.locator("[data-home-reviews] [data-js-carousel]");
    const track = reviews.locator("[data-js-carousel-track]");
    await track.scrollIntoViewIfNeeded();

    const initial = await track.evaluate((element) => ({
      index: element.closest("[data-js-carousel]").hbCarousel.index,
      scrollLeft: element.scrollLeft
    }));
    const box = await track.boundingBox();
    expect(box).not.toBeNull();
    if (!box) throw new Error("Trilha das avaliações sem dimensões para testar o arraste");

    const y = box.y + Math.min(box.height / 2, 180);
    await page.mouse.move(box.x + box.width - 120, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 120, y, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(100);

    const after = await track.evaluate((element) => ({
      index: element.closest("[data-js-carousel]").hbCarousel.index,
      scrollLeft: element.scrollLeft
    }));
    expect(after.index).toBe(initial.index);
    expect(after.scrollLeft).toBeCloseTo(initial.scrollLeft, 0);
  });
});
