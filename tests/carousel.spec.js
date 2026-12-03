const { expect, test } = require("@playwright/test");

test.describe("controlador compartilhado de carrossel", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("inicializa hero, planos e avaliações com a mesma base", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");
    const plans = page.locator("[data-js-plan-carousel-root]");
    const reviews = page.locator("[data-home-reviews] [data-js-carousel]");

    await expect(hero).toHaveAttribute("data-js-carousel-ready", "true");
    await expect(plans).toHaveAttribute("data-js-carousel-ready", "true");
    await expect(reviews).toHaveAttribute("data-js-carousel-ready", "true");
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(hero.locator("[data-js-carousel-slide]")).toHaveCount(4);
    await expect(hero.locator("button[data-js-carousel-prev]")).toHaveCount(1);
    await expect(hero.locator("button[data-js-carousel-next]")).toHaveCount(1);
    await expect(hero.locator("button[data-js-carousel-dot]")).toHaveCount(4);

    const state = await page.evaluate(() => {
      const roots = [
        document.querySelector("[data-js-hero-carousel]"),
        document.querySelector("[data-js-plan-carousel-root]"),
        document.querySelector("[data-home-reviews] [data-js-carousel]")
      ];
      return {
        shared: roots.every((root) => root.hbCarousel instanceof window.HBCarouselController),
        autoplay: roots.map((root) => root.hbCarousel.options.autoplay),
        heroIds: Array.from(roots[0].querySelectorAll("[id]"), (element) => element.id)
      };
    });

    expect(state.shared).toBe(true);
    expect(state.autoplay).toEqual([true, false, false]);
    expect(new Set(state.heroIds).size).toBe(state.heroIds.length);
  });

  test("usa a cor do tema atual na barrinha e no progresso", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");

    for (const target of [
      { index: 0, slot: 1, color: "rgb(1, 104, 238)" },
      { index: 1, slot: 2, color: "rgb(183, 222, 49)" },
      { index: 2, slot: 3, color: "rgb(149, 0, 192)" },
      { index: 3, slot: 4, color: "rgb(250, 67, 3)" }
    ]) {
      await page.evaluate((index) => {
        document.querySelector("[data-js-hero-carousel]").hbCarousel.goTo(index, { behavior: "auto", source: "test" });
      }, target.index);

      await expect.poll(() => hero.locator(`.hero-slide.is-active[data-banner-slot="${target.slot}"]`).count()).toBe(1);
      await expect.poll(() => page.evaluate(() => {
        const heroElement = document.querySelector("[data-js-hero-carousel]");
        const dotsElement = heroElement?.querySelector("[data-js-carousel-dots]");
        const activeDot = dotsElement?.querySelector(".hero-slider__dot.active");
        const progressElement = heroElement?.querySelector(".hero-slider__progress-fill");

        return {
          indicator: dotsElement ? getComputedStyle(dotsElement, "::before").backgroundColor : "",
          activeDot: activeDot ? getComputedStyle(activeDot, "::before").backgroundColor : "",
          progress: progressElement ? getComputedStyle(progressElement).backgroundColor : "",
          progressImage: progressElement ? getComputedStyle(progressElement).backgroundImage : ""
        };
      })).toEqual({
        indicator: target.color,
        activeDot: "rgba(255, 255, 255, 0.56)",
        progress: target.color,
        progressImage: "none"
      });
    }

    const indicatorTransition = await page.evaluate(() => getComputedStyle(
      document.querySelector("[data-js-hero-carousel] [data-js-carousel-dots]"),
      "::before"
    ).transitionProperty);
    expect(indicatorTransition).toContain("background-color");
  });

  test("usa o laranja do tema no destaque HB do banner", async ({ page }) => {
    await page.evaluate(() => {
      document.documentElement.dataset.theme = "light";
      document.querySelector("[data-js-hero-carousel]").hbCarousel.goTo(3);
    });

    const accent = page.locator(".hero-slide.is-active[data-banner-slot='4'] .hero-slide__wave-letter--accent");
    await expect.poll(() => accent.count()).toBeGreaterThan(0);
    await expect.poll(() => accent.evaluateAll((elements) => elements.map((element) => getComputedStyle(element).color))).toEqual([
      "rgb(250, 67, 3)",
      "rgb(250, 67, 3)"
    ]);
  });

  test("usa as cores definidas em cada onda do banner", async ({ page }) => {
    for (const target of [
      { index: 0, slot: 1, color: "#0168EE" },
      { index: 2, slot: 3, color: "#9500C0" },
      { index: 3, slot: 4, color: "#FA4303" }
    ]) {
      await page.evaluate((index) => {
        document.querySelector("[data-js-hero-carousel]").hbCarousel.goTo(index);
      }, target.index);

      const active = page.locator(`.hero-slide.is-active[data-banner-slot="${target.slot}"]`);
      await expect.poll(() => active.count()).toBe(1);
      await expect.poll(() => active.locator(".hero-slide__wave-letter").count()).toBeGreaterThan(0);

      const colors = await active.evaluate((slide) => [
        getComputedStyle(slide).getPropertyValue("--hero-wave-color").trim(),
        ...Array.from(slide.querySelectorAll(".hero-slide__wave-word"), (element) => (
          getComputedStyle(element).getPropertyValue("--hero-wave-color").trim()
        ))
      ]);

      expect(new Set(colors)).toEqual(new Set([target.color]));
    }
  });

  test("mantém os textos do banner sem sombra e aplica efeito 3D no destaque", async ({ page }) => {
    await expect.poll(() => page.locator("[data-js-hero-carousel] .hero-slide.is-active .hero-slide__desc .hero-slide__wave-letter").count()).toBeGreaterThan(0);

    const regularTextShadows = await page.locator("[data-js-hero-carousel] .hero-slide").evaluateAll((slides) => slides.flatMap((slide) => {
      const textElements = [
        slide.querySelector(".hero-slide__title"),
        slide.querySelector(".hero-slide__desc"),
        ...slide.querySelectorAll(".hero-slide__benefits li")
      ].filter(Boolean);
      return textElements.map((element) => getComputedStyle(element).textShadow);
    }));
    const pixelatedTextShadows = await page.locator("[data-js-hero-carousel] .hero-slide[data-banner-slot='1'] .hero-slide__wave-word--pixelated .hero-slide__wave-letter").evaluateAll((elements) => elements.map((element) => getComputedStyle(element).textShadow));

    expect(regularTextShadows.length).toBeGreaterThan(0);
    expect(regularTextShadows.every((shadow) => shadow === "none")).toBe(true);
    expect(pixelatedTextShadows.length).toBeGreaterThan(0);
    expect(pixelatedTextShadows.every((shadow) => shadow.includes("rgb(1, 104, 238)") && shadow.includes("rgb(107, 200, 232)"))).toBe(true);

    const pseudoShadows = await page.locator("[data-js-hero-carousel] .hero-slide__title, [data-js-hero-carousel] .hero-slide__desc").evaluateAll((elements) => elements.map((element) => getComputedStyle(element, "::before").textShadow));
    expect(pseudoShadows.every((shadow) => shadow === "none")).toBe(true);
  });

  test("repete a estética dos CTAs de planos e mantém o WhatsApp verde no hero", async ({ page }) => {
    const headerCta = page.locator(".header-signup-btn").first();
    const hero = page.locator("[data-js-hero-carousel]");
    const heroSlides = hero.locator("[data-js-carousel-slide]");
    const heroCtas = hero.locator("[data-js-carousel-slide] .hero-slide__btn");
    const heroPlanCtas = hero.locator('[data-js-carousel-slide]:not([data-banner-slot="3"]) .hero-slide__btn');
    await expect(heroSlides).toHaveCount(4);
    await expect(heroCtas).toHaveCount(4);
    await expect(heroPlanCtas).toHaveCount(3);
    await expect.poll(() => heroSlides.evaluateAll((slides) => slides.map((slide) => slide.querySelectorAll(".hero-slide__btn").length))).toEqual([1, 1, 1, 1]);

    const heroIconTypes = await heroCtas.evaluateAll((elements) => elements.map((element) => ({
      slot: element.closest("[data-banner-slot]")?.getAttribute("data-banner-slot"),
      hasWifiSvg: Boolean(element.querySelector("svg.hero-slide__btn-icon--wifi.wifi-icon")),
      hasWhatsappSvg: Boolean(element.querySelector("svg.hero-slide__btn-icon--whatsapp"))
    })));
    expect(heroIconTypes).toEqual([
      { slot: "1", hasWifiSvg: true, hasWhatsappSvg: false },
      { slot: "2", hasWifiSvg: true, hasWhatsappSvg: false },
      { slot: "3", hasWifiSvg: false, hasWhatsappSvg: true },
      { slot: "4", hasWifiSvg: true, hasWhatsappSvg: false }
    ]);

    const whatsappBackground = await hero.locator('[data-banner-slot="3"] .hero-slide__btn--whatsapp').evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(whatsappBackground).toBe("rgb(15, 202, 105)");

    const readSurface = (element) => {
      const style = getComputedStyle(element);
      const glow = getComputedStyle(element, "::after");
      return {
        display: style.display,
        boxSizing: style.boxSizing,
        height: style.height,
        minHeight: style.minHeight,
        padding: style.padding,
        border: style.border,
        borderColor: style.borderColor,
        borderRadius: style.borderRadius,
        outlineColor: style.outlineColor,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineOffset: style.outlineOffset,
        color: style.color,
        backgroundColor: style.backgroundColor,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        lineHeight: style.lineHeight,
        gap: style.gap,
        boxShadow: style.boxShadow,
        transition: style.transition,
        transform: style.transform,
        position: style.position,
        isolation: style.isolation,
        overflow: style.overflow,
        glow: {
          content: glow.content,
          width: glow.width,
          height: glow.height,
          borderRadius: glow.borderRadius,
          background: glow.background,
          opacity: glow.opacity,
          transform: glow.transform,
          transition: glow.transition
        }
      };
    };

    const headerSurface = await headerCta.evaluate(readSurface);
    const heroSurfaces = await heroPlanCtas.evaluateAll((elements) => elements.map((element) => {
      const style = getComputedStyle(element);
      const glow = getComputedStyle(element, "::after");
      return {
        display: style.display,
        boxSizing: style.boxSizing,
        height: style.height,
        minHeight: style.minHeight,
        padding: style.padding,
        border: style.border,
        borderColor: style.borderColor,
        borderRadius: style.borderRadius,
        outlineColor: style.outlineColor,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineOffset: style.outlineOffset,
        color: style.color,
        backgroundColor: style.backgroundColor,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        lineHeight: style.lineHeight,
        gap: style.gap,
        boxShadow: style.boxShadow,
        transition: style.transition,
        transform: style.transform,
        position: style.position,
        isolation: style.isolation,
        overflow: style.overflow,
        glow: {
          content: glow.content,
          width: glow.width,
          height: glow.height,
          borderRadius: glow.borderRadius,
          background: glow.background,
          opacity: glow.opacity,
          transform: glow.transform,
          transition: glow.transition
        }
      };
    }));

    heroSurfaces.forEach((surface) => expect(surface).toEqual(headerSurface));
    expect(headerSurface.border).toContain("0px");
    expect(headerSurface.outlineStyle).toBe("none");
    expect(headerSurface.outlineWidth).toBe("0px");

    await headerCta.hover();
    await page.waitForTimeout(220);
    const headerHover = await headerCta.evaluate((element) => ({
      backgroundColor: getComputedStyle(element).backgroundColor,
      border: getComputedStyle(element).border,
      borderColor: getComputedStyle(element).borderColor,
      outlineColor: getComputedStyle(element).outlineColor,
      outlineStyle: getComputedStyle(element).outlineStyle,
      outlineWidth: getComputedStyle(element).outlineWidth,
      outlineOffset: getComputedStyle(element).outlineOffset,
      transform: getComputedStyle(element).transform,
      glowOpacity: getComputedStyle(element, "::after").opacity,
      pointerX: element.style.getPropertyValue("--plan-hover-x"),
      pointerY: element.style.getPropertyValue("--plan-hover-y")
    }));

    const activeHeroCta = page.locator(".hero-slide.is-active .hero-slide__btn").first();
    await activeHeroCta.hover();
    await page.waitForTimeout(220);
    const heroHover = await activeHeroCta.evaluate((element) => ({
      backgroundColor: getComputedStyle(element).backgroundColor,
      border: getComputedStyle(element).border,
      borderColor: getComputedStyle(element).borderColor,
      outlineColor: getComputedStyle(element).outlineColor,
      outlineStyle: getComputedStyle(element).outlineStyle,
      outlineWidth: getComputedStyle(element).outlineWidth,
      outlineOffset: getComputedStyle(element).outlineOffset,
      transform: getComputedStyle(element).transform,
      glowOpacity: getComputedStyle(element, "::after").opacity,
      pointerX: element.style.getPropertyValue("--plan-hover-x"),
      pointerY: element.style.getPropertyValue("--plan-hover-y")
    }));

    expect(heroHover.backgroundColor).toBe(headerHover.backgroundColor);
    expect(heroHover.border).toContain("0px");
    expect(heroHover.borderColor).toBe(headerHover.borderColor);
    expect(heroHover.outlineStyle).toBe("none");
    expect(heroHover.outlineWidth).toBe("0px");
    expect(heroHover.outlineOffset).toBe("0px");
    expect(heroHover.outlineColor).toBe(headerHover.outlineColor);
    expect(heroHover.outlineWidth).toBe(headerHover.outlineWidth);
    expect(heroHover.transform).toBe("none");
    expect(heroHover.glowOpacity).toBe("1");
    expect(heroHover.pointerX).not.toBe("");
    expect(heroHover.pointerY).not.toBe("");
    expect(headerHover.glowOpacity).toBe("1");
    expect(headerHover.pointerX).not.toBe("");
    expect(headerHover.pointerY).not.toBe("");

    await page.keyboard.press("Tab");
    await activeHeroCta.focus();
    const keyboardFocus = await activeHeroCta.evaluate((element) => ({
      focusVisible: element.matches(":focus-visible"),
      border: getComputedStyle(element).border,
      outlineColor: getComputedStyle(element).outlineColor,
      outlineStyle: getComputedStyle(element).outlineStyle,
      outlineWidth: getComputedStyle(element).outlineWidth,
      outlineOffset: getComputedStyle(element).outlineOffset
    }));

    expect(keyboardFocus).toEqual({
      focusVisible: true,
      border: "0px none rgb(97, 19, 184)",
      outlineColor: "rgb(0, 95, 204)",
      outlineStyle: "solid",
      outlineWidth: "3px",
      outlineOffset: "3px"
    });
  });

  test("inicia o primeiro banner sem animar o clone do último", async ({ page }) => {
    const state = await page.locator("[data-js-hero-carousel]").evaluate((element) => {
      const track = element.querySelector("[data-js-carousel-track]");
      return {
        index: element.hbCarousel.index,
        slideIndex: track.style.getPropertyValue("--hero-slide-index"),
        initializing: track.classList.contains("is-initializing"),
        transition: window.getComputedStyle(track).transitionDuration
      };
    });

    expect(state.index).toBe(0);
    expect(state.slideIndex).toBe("1");
    expect(state.initializing).toBe(false);
    expect(state.transition).toBe("0.46s");
  });

  test("carrega o bundle sem exceções no navegador", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.reload();
    await expect(page.locator("[data-js-hero-carousel]")).toHaveAttribute("data-js-carousel-ready", "true");
    expect(errors).toEqual([]);
  });

  test("digita o título do banner e mantém o texto completo ao finalizar", async ({ page }) => {
    const title = page.locator("[data-js-hero-carousel] .hero-slide.is-active .hero-slide__title");

    await expect(title).toHaveAttribute("data-full-text", "Assista filmes e séries sem travar");
    await expect(title).toHaveClass(/is-typing|is-typing-done/);
    await expect.poll(() => title.textContent()).toMatch(/Assista filmes e séries\s+sem travar/);
    await expect(title).toHaveClass(/is-typing-done/);
  });

  test("inicia a subheadline somente depois de concluir a headline", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");
    const title = hero.locator(".hero-slide.is-active .hero-slide__title");
    const description = hero.locator(".hero-slide.is-active .hero-slide__desc");

    await expect(title).toHaveClass(/is-typing|is-typing-done/);
    if (await title.evaluate((element) => element.classList.contains("is-typing"))) {
      await expect(description).toHaveText("");
    }
    await expect(title).toHaveClass(/is-typing-done/);
    await expect(description).toHaveText(/Streaming em 4K, com imagem nítida e sem travar\./);
  });

  test("comunica o acompanhamento humano no banner de atendimento", async ({ page }) => {
    const description = page.locator('.hero-slide[data-index="2"] .hero-slide__desc');

    await expect(description).toHaveText("Fale com uma equipe que entende seu problema e acompanha seu chamado até a solução.");
  });

  test("deixa o último banner sem card e amplia sua tipografia", async ({ page }) => {
    const readStyles = () => page.locator('.hero-slide[data-js-carousel-slide][data-index="3"]').evaluate((slide) => {
      const content = slide.querySelector(".hero-slide__content");
      const title = slide.querySelector(".hero-slide__title");
      const description = slide.querySelector(".hero-slide__desc");
      const contentStyles = getComputedStyle(content);
      const titleStyles = getComputedStyle(title);
      const descriptionStyles = getComputedStyle(description);
      return {
        background: contentStyles.backgroundColor,
        border: contentStyles.borderTopWidth,
        borderRadius: contentStyles.borderTopLeftRadius,
        boxShadow: contentStyles.boxShadow,
        backdropFilter: contentStyles.backdropFilter,
        beforeDisplay: getComputedStyle(content, "::before").display,
        afterDisplay: getComputedStyle(content, "::after").display,
        titleSize: parseFloat(titleStyles.fontSize),
        descriptionSize: parseFloat(descriptionStyles.fontSize)
      };
    });

    await expect.poll(readStyles).toMatchObject({
      background: "rgba(0, 0, 0, 0)",
      border: "0px",
      borderRadius: "0px",
      boxShadow: "none",
      backdropFilter: "none",
      beforeDisplay: "none",
      afterDisplay: "none"
    });
    const desktop = await readStyles();
    expect(desktop.titleSize).toBeGreaterThan(60);
    expect(desktop.descriptionSize).toBeGreaterThan(20);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const mobile = await readStyles();
    expect(mobile.titleSize).toBeGreaterThan(35);
    expect(mobile.descriptionSize).toBeGreaterThan(17);
  });

  test("destaca HB com laranja no último banner", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");
    const title = hero.locator('.hero-slide[data-js-carousel-slide][data-index="3"] .hero-slide__title');

    await hero.evaluate((element) => element.hbCarousel.goTo(3, { behavior: "auto", source: "test" }));
    await expect.poll(() => title.locator(".hero-slide__wave-letter--accent").count(), { timeout: 6000 }).toBe(2);
    await expect.poll(() => title.locator(".hero-slide__wave-letter--accent").evaluateAll((elements) => (
      elements.map((element) => getComputedStyle(element).color)
    ))).toEqual(["rgb(250, 67, 3)", "rgb(250, 67, 3)"]);
  });

  test("remove o HBicon de fundo do último banner", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");
    const slide = hero.locator('.hero-slide[data-js-carousel-slide][data-index="3"]');

    await hero.evaluate((element) => element.hbCarousel.goTo(3, { behavior: "auto", source: "test" }));
    await expect.poll(() => slide.locator(".hero-slide__content-wrapper").evaluate((element) => (
      getComputedStyle(element, "::before").content
    ))).toBe("none");
  });

  test("inicia o vídeo do primeiro banner desde o carregamento", async ({ page }) => {
    const video = page.locator("[data-js-hero-carousel] [data-js-carousel-slide][data-index='0'] [data-hero-video]");
    const source = video.locator("source");

    await expect(video).toHaveAttribute("autoplay", "");
    await expect(video).toHaveAttribute("preload", "auto");
    await expect(source).toHaveAttribute("src", "imgs/hero-banners/filmes-e-series.mp4");
    await expect(source).not.toHaveAttribute("data-src");

    await expect.poll(() => video.evaluate((element) => ({
      playing: !element.paused && element.currentTime > 0.05,
      readyState: element.readyState,
      muted: element.muted
    })), { timeout: 6000 }).toMatchObject({
      playing: true,
      muted: true
    });
  });

  test("pausa texto, barra e vídeo quando o hero sai da viewport", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");
    const progress = hero.locator(".hero-slider__progress-fill");
    const video = hero.locator("[data-js-carousel-slide][data-index='0'] [data-hero-video]");

    await expect.poll(() => video.evaluate((element) => !element.paused && element.currentTime > 0.05), { timeout: 6000 }).toBe(true);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.getState())).toMatchObject({
      running: false,
      pauseReasons: ["viewport"]
    });
    await expect(progress).not.toHaveClass(/is-running/);
    await expect.poll(() => video.evaluate((element) => element.paused)).toBe(true);
    await expect(hero).toHaveClass(/is-hero-out-of-view/);

    const hiddenTitleState = await hero.locator(".hero-slide.is-active .hero-slide__title").evaluate((element) => ({
      text: element.textContent,
      isTyping: element.classList.contains("is-typing")
    }));
    expect(hiddenTitleState.text).toMatch(/Assista filmes e séries\s+sem travar/);
    expect(hiddenTitleState.isTyping).toBe(false);

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.getState())).toMatchObject({
      running: true,
      pauseReasons: []
    });
    await expect(progress).toHaveClass(/is-running/);
    await expect(hero).not.toHaveClass(/is-hero-out-of-view/);
    await expect.poll(() => video.evaluate((element) => !element.paused)).toBe(true);
  });

  test("preserva os efeitos dos textos ao sair e voltar do hero", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    const hero = page.locator("[data-js-hero-carousel]");
    const title = hero.locator("[data-js-carousel-slide][data-index='0'] .hero-slide__title");
    await expect.poll(() => title.locator(".hero-slide__wave-letter").count(), { timeout: 6000 }).toBeGreaterThan(0);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(hero).toHaveClass(/is-hero-out-of-view/);
    await expect(hero).toHaveClass(/is-hero-animation-paused/);

    const hiddenState = await title.evaluate((element) => ({
      letterCount: element.querySelectorAll(".hero-slide__wave-letter").length,
      animationState: getComputedStyle(element.querySelector(".hero-slide__wave-letter")).animationPlayState
    }));
    expect(hiddenState.letterCount).toBeGreaterThan(0);
    expect(hiddenState.animationState).toBe("paused");

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(hero).not.toHaveClass(/is-hero-animation-paused/);
    await expect.poll(() => title.locator(".hero-slide__wave-letter").count()).toBe(hiddenState.letterCount);
    await expect.poll(() => title.locator(".hero-slide__wave-letter").first().evaluate((element) => getComputedStyle(element).animationPlayState)).toBe("running");
  });

  test("preserva o ponto do vídeo quando o scroll redimensiona a viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    const hero = page.locator("[data-js-hero-carousel]");
    const video = page.locator("[data-js-carousel-slide][data-index='0'] [data-hero-video]");
    await expect.poll(() => video.evaluate((element) => !element.paused && element.currentTime > 0.5), { timeout: 6000 }).toBe(true);

    const beforeScroll = await video.evaluate((element) => element.currentTime);
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
      window.dispatchEvent(new Event("resize"));
    });
    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.getState().pauseReasons)).toEqual(["viewport"]);
    await page.waitForTimeout(120);

    const afterScroll = await video.evaluate((element) => element.currentTime);
    expect(afterScroll).toBeGreaterThan(beforeScroll - 0.25);
  });

  test("não exibe controle de pausa e preserva o autoplay após interação manual", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");
    const next = hero.locator("[data-js-carousel-next]");

    const initialIndex = await hero.evaluate((element) => element.hbCarousel.index);
    await expect(hero.locator("button[aria-label*='Pausar rotação'], button[aria-label*='Retomar rotação']")).toHaveCount(0);
    await next.click();

    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.getState())).toMatchObject({
      index: (initialIndex + 1) % 4,
      running: true,
      pauseReasons: []
    });
  });

  test("mantém a barra avançando após clicar em uma ação do banner", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");
    const progress = hero.locator(".hero-slider__progress-fill");
    const primaryAction = hero.locator(".hero-slide.is-active .hero-slide__btn--primary");

    await page.evaluate(() => {
      const action = document.querySelector(".hero-slide.is-active .hero-slide__btn--primary");
      action?.addEventListener("click", (event) => event.preventDefault(), { once: true });
    });
    await primaryAction.click();

    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.getState())).toMatchObject({
      running: true,
      pauseReasons: []
    });
    await expect(progress).toHaveClass(/is-running/);
  });

  test("mantém o autoplay e a barra de progresso com o ponteiro sobre o banner", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");
    const progress = hero.locator(".hero-slider__progress-fill");
    const box = await hero.boundingBox();

    expect(box).not.toBeNull();
    await page.mouse.move(box.x + (box.width / 2), box.y + (box.height / 2));

    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.getState())).toMatchObject({
      running: true,
      pauseReasons: []
    });
    await expect(progress).toHaveClass(/is-running/);
  });

  test("mantém somente o slide ativo navegável e limita cada banner a oito segundos", async ({ page }) => {
    const hero = page.locator("[data-js-hero-carousel]");
    const activeSlide = hero.locator("[data-js-carousel-slide].is-active");
    const inactiveSlides = hero.locator('[data-js-carousel-slide][aria-hidden="true"]');

    await expect(activeSlide).toHaveCount(1);
    await expect(activeSlide).toHaveAttribute("aria-hidden", "false");
    await expect(activeSlide).not.toHaveAttribute("inert", "");
    await expect(inactiveSlides).toHaveCount(3);
    await expect(inactiveSlides.first()).toHaveAttribute("inert", "");

    const durations = await hero.evaluate((element) => {
      return element.hbCarousel.slides.map((slide) => element.hbCarousel.options.getDuration(slide));
    });
    expect(durations.every((duration) => duration > 0 && duration <= 8000)).toBe(true);
  });

  test("suporta setas de teclado e gesto horizontal sem interceptar Tab", async ({ page }) => {
    const planRoot = page.locator("[data-js-plan-carousel-root]");
    const planTrack = planRoot.locator("[data-js-carousel-track]");
    const initialPlan = await planRoot.evaluate((element) => element.hbCarousel.index);

    await planTrack.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => planRoot.evaluate((element) => element.hbCarousel.index)).toBe(initialPlan + 1);

    await page.keyboard.press("Tab");
    await expect(planTrack).not.toBeFocused();

    const hero = page.locator("[data-js-hero-carousel]");
    const initialHero = await hero.evaluate((element) => element.hbCarousel.index);
    await hero.dispatchEvent("pointerdown", {
      pointerId: 7,
      pointerType: "touch",
      button: 0,
      clientX: 260,
      clientY: 300
    });
    await hero.dispatchEvent("pointerup", {
      pointerId: 7,
      pointerType: "touch",
      button: 0,
      clientX: 120,
      clientY: 304
    });
    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.index)).toBe((initialHero + 1) % 4);
  });

  test("acompanha o banner durante o arraste horizontal no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();

    const hero = page.locator("[data-js-hero-carousel]");
    const track = hero.locator("[data-js-carousel-track]");
    const dots = hero.locator("[data-js-carousel-dots]");
    const initialIndex = await hero.evaluate((element) => element.hbCarousel.index);

    await hero.dispatchEvent("pointerdown", {
      pointerId: 17,
      pointerType: "touch",
      button: 0,
      clientX: 320,
      clientY: 280
    });
    await hero.dispatchEvent("pointermove", {
      pointerId: 17,
      pointerType: "touch",
      button: 0,
      clientX: 250,
      clientY: 280
    });

    await expect.poll(() => track.evaluate((element) => ({
      dragging: element.classList.contains("is-dragging"),
      dragX: element.style.getPropertyValue("--hero-drag-x")
    }))).toEqual({ dragging: true, dragX: "-70.00px" });
    await expect.poll(() => dots.evaluate((element) => ({
      dragging: element.classList.contains("is-dragging"),
      dotX: Number.parseFloat(element.style.getPropertyValue("--hero-dot-x"))
    }))).toMatchObject({ dragging: true });
    const dotPositionDuringDrag = await dots.evaluate((element) => Number.parseFloat(element.style.getPropertyValue("--hero-dot-x")));
    expect(dotPositionDuringDrag).toBeGreaterThan(0);
    expect(dotPositionDuringDrag).toBeLessThan(32);

    await hero.dispatchEvent("pointerup", {
      pointerId: 17,
      pointerType: "touch",
      button: 0,
      clientX: 250,
      clientY: 280
    });

    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.index)).toBe((initialIndex + 1) % 4);
    await expect.poll(() => track.evaluate((element) => ({
      dragging: element.classList.contains("is-dragging"),
      dragX: element.style.getPropertyValue("--hero-drag-x")
    }))).toEqual({ dragging: false, dragX: "0px" });
    await expect.poll(() => dots.evaluate((element) => element.style.getPropertyValue("--hero-dot-x"))).toBe("32.00px");
  });

  test("mostra o próximo banner ao arrastar a partir do último", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();

    const hero = page.locator("[data-js-hero-carousel]");
    const track = hero.locator("[data-js-carousel-track]");
    const dots = hero.locator("[data-js-carousel-dots]");
    const nextLoopClone = track.locator("[data-hero-loop-clone='next']");

    await hero.evaluate((element) => element.hbCarousel.goTo(3, { behavior: "auto", source: "test" }));
    await expect.poll(() => nextLoopClone.evaluate((element) => element.getBoundingClientRect().left)).toBe(390);

    await hero.dispatchEvent("pointerdown", {
      pointerId: 18,
      pointerType: "touch",
      button: 0,
      clientX: 320,
      clientY: 280
    });
    await hero.dispatchEvent("pointermove", {
      pointerId: 18,
      pointerType: "touch",
      button: 0,
      clientX: 180,
      clientY: 280
    });

    await expect.poll(() => nextLoopClone.evaluate((element) => element.getBoundingClientRect().left)).toBeLessThan(390);
    const dotPositionDuringLoop = await dots.evaluate((element) => Number.parseFloat(element.style.getPropertyValue("--hero-dot-x")));
    expect(dotPositionDuringLoop).toBeGreaterThan(0);
    expect(dotPositionDuringLoop).toBeLessThan(96);

    await hero.dispatchEvent("pointerup", {
      pointerId: 18,
      pointerType: "touch",
      button: 0,
      clientX: 180,
      clientY: 280
    });

    await expect.poll(() => track.evaluate((element) => element.getAttribute("style")), { timeout: 1200 })
      .toContain("--hero-slide-index: 1;");
    await expect.poll(() => track.evaluate((element) => element.style.getPropertyValue("--hero-drag-x")), { timeout: 1200 })
      .toBe("0px");
    await expect.poll(() => dots.evaluate((element) => element.style.getPropertyValue("--hero-dot-x")), { timeout: 1200 })
      .toBe("0.00px");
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

  test("desliga autoplay e vídeos quando o usuário reduz movimento", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    const hero = page.locator("[data-js-hero-carousel]");
    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.getState())).toMatchObject({
      autoplayEnabled: false,
      running: false
    });
    const state = await hero.evaluate((element) => element.hbCarousel.getState());
    const videosPaused = await hero.locator("[data-hero-video]").evaluateAll((videos) => videos.every((video) => video.paused));

    expect(state).toMatchObject({ autoplayEnabled: false, running: false });
    expect(videosPaused).toBe(true);
    await expect(hero.locator("button[aria-label*='Pausar rotação'], button[aria-label*='Retomar rotação']")).toHaveCount(0);
  });
});
