const { expect, test } = require("@playwright/test");

const routes = [
  "/",
  "/central-de-ajuda/",
  "/quem-somos/",
  "/redes-sociais/",
  "/trabalhe-conosco/",
  "/politica-de-privacidade/",
  "/termos-de-uso/",
  "/404.html"
];

const sectionSubheadlineTargets = [
  {
    route: "/",
    selectors: [
      ".hero-slide__desc",
      ".hb-plans-header > p",
      ".home-reviews__heading-subheadline",
      ".home-practicality-intro > p",
      ".faq-home-subheadline",
      ".home-cta-copy > p",
      ".hb-contact-summary > div.hb-contact-summary__intro > p"
    ]
  },
  { route: "/central-de-ajuda/", selectors: [".help-contact-card__heading > p"] },
  {
    route: "/quem-somos/",
    selectors: [
      ".about-simple-intro__copy > p",
      ".about-simple-history__copy > p",
      ".about-simple-presence__copy > p",
      ".about-simple-cta__copy > p"
    ]
  },
  { route: "/redes-sociais/", selectors: [".social-hero__intro > p", ".social-posts__description"] },
  { route: "/trabalhe-conosco/", selectors: [".career-copy__lead", ".career-about-cta__copy > p"] },
  { route: "/politica-de-privacidade/", selectors: [".legal-hero__lead"] },
  { route: "/termos-de-uso/", selectors: [".legal-hero__lead"] },
  { route: "/quiz-plano/", selectors: [".quiz-start > p"] },
  { route: "/404.html", selectors: [".hb-error-description"] }
];

test.describe("seções semânticas da home", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("representa os indicadores como uma lista de definições", async ({ page }) => {
    const proof = page.locator("[data-js-proof]");
    const stats = proof.locator("dl > .hb-proof-stat");

    await expect(proof.locator("dl")).toHaveCount(1);
    await expect(stats).toHaveCount(4);
    await expect(stats.locator("dt")).toHaveCount(4);
    await expect(stats.locator("dd")).toHaveCount(4);
    await expect(proof.locator("[data-js-count-to]")).toHaveCount(3);
  });

  test("mantém cada depoimento como conteúdo independente", async ({ page }) => {
    const reviews = page.locator("[data-js-reviews]");

    await expect(reviews.locator("article.hb-review-card")).toHaveCount(8);
    await expect(reviews.locator("article[data-js-carousel-slide]")).toHaveCount(8);
    await expect(reviews.locator("button[data-js-carousel-prev]")).toHaveCount(1);
    await expect(reviews.locator("button[data-js-carousel-next]")).toHaveCount(1);
  });

  test("usa a imagem WebP fornecida como fundo sem distorcer a proporção", async ({ page }) => {
    const section = page.locator("#avaliacoes");
    const mood = section.locator(":scope > .home-reviews__mood");
    const image = mood.locator("img");

    await expect(image).toHaveAttribute("src", "imgs/home-reviews-background.webp");
    await expect(image).toHaveAttribute("width", "1672");
    await expect(image).toHaveAttribute("height", "941");
    await expect(image).toHaveCSS("object-fit", "cover");
    await expect(image).toHaveCSS("object-position", "50% 50%");

    await expect(mood).toHaveCSS("opacity", "0.26");
    await page.locator("html").evaluate((element) => {
      element.dataset.theme = "dark";
    });
    await expect(mood).toHaveCSS("opacity", "0.05");
  });

  test("posiciona a imagem das avaliações pela esquerda no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();

    await expect(page.locator("#avaliacoes > .home-reviews__mood img")).toHaveCSS(
      "object-position",
      "0% 50%"
    );
  });

  test("aplica fade radial e transparência específica nos HBicons da home", async ({ page }) => {
    const backdrop = page.locator("#aplicativo .home-app-phone-backdrop");

    await expect(backdrop).toHaveCount(1);
    await expect(backdrop).toHaveCSS("background-color", "rgb(255, 1, 213)");
    await expect(backdrop).toHaveCSS("opacity", "0.46");

    const sectionIconOpacities = await page.locator(
      "#aplicativo .home-app-corner-icon, #aplicativo .home-app-phone-backdrop, #duvidas .faq-home-corner-icon, .hb-home-cta .home-cta-wall-icon"
    ).evaluateAll((elements) => elements.map((element) => getComputedStyle(element).opacity));

    expect(sectionIconOpacities).toEqual(["0.06", "0.46", "0.46", "0.07"]);

    const maskImages = await page.locator(
      "#aplicativo .home-app-corner-icon, #aplicativo .home-app-phone-backdrop, #duvidas .faq-home-corner-icon, .hb-home-cta .home-cta-wall-icon"
    ).evaluateAll((elements) => elements.map((element) => {
      const styles = window.getComputedStyle(element);
      return styles.maskImage !== "none" ? styles.maskImage : styles.webkitMaskImage;
    }));

    expect(maskImages.every((maskImage) => (
      maskImage.includes("hbicon-background.svg")
      && maskImage.includes("radial-gradient")
      && maskImage.includes("88%")
    ))).toBe(true);
  });

  test("mantém o HBicon e o celular centralizados e o HBicon dentro da seção", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.reload();

    const metrics = await page.locator("#aplicativo").evaluate((section) => {
      const getRect = (selector) => {
        const rect = section.querySelector(selector).getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          centerX: rect.left + rect.width / 2
        };
      };

      const sectionRect = section.getBoundingClientRect();
      return {
        section: {
          top: sectionRect.top,
          bottom: sectionRect.bottom,
          centerX: sectionRect.left + sectionRect.width / 2
        },
        visual: getRect(".home-app-visual"),
        backdrop: getRect(".home-app-phone-backdrop"),
        phone: getRect(".home-app-phone")
      };
    });

    expect(Math.abs(metrics.visual.centerX - metrics.section.centerX)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(metrics.backdrop.centerX - metrics.section.centerX)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(metrics.phone.centerX - metrics.section.centerX)).toBeLessThanOrEqual(2);
    expect(metrics.phone.right - metrics.phone.left).toBeGreaterThan(300);
    expect(metrics.backdrop.top).toBeGreaterThanOrEqual(metrics.section.top);
    expect(metrics.backdrop.bottom).toBeLessThanOrEqual(metrics.section.bottom);
  });

  test("usa roxo nos três ícones de motivos", async ({ page }) => {
    const icons = page.locator("#por-que-escolher .why-home-benefit__icon");

    for (const theme of ["light"]) {
      await page.locator("html").evaluate((element, nextTheme) => {
        element.dataset.theme = nextTheme;
      }, theme);

      await expect(icons).toHaveCount(3);
      await expect.poll(() => icons.evaluateAll((elements) => elements.map((element) => getComputedStyle(element).color))).toEqual([
        "rgb(106, 0, 184)",
        "rgb(106, 0, 184)",
        "rgb(106, 0, 184)"
      ]);
    }
  });

  test("repete o visual do CTA de planos na seção de motivos", async ({ page }) => {
    const cta = page.locator("#por-que-escolher .why-home-cta");
    const reference = page.locator("#praticidade .home-practicality-action--plans");

    await expect(cta).toHaveCount(1);
    await expect(reference).toHaveCount(1);
    const visual = await cta.evaluate((element) => {
      const styles = getComputedStyle(element);
      const icon = element.querySelector("svg");
      const iconStyles = icon ? getComputedStyle(icon) : null;
      return {
        hasPrimaryClass: element.classList.contains("hb-button--primary"),
        hasWifiIcon: icon?.classList.contains("wifi-icon") ?? false,
        backgroundColor: styles.backgroundColor,
        borderRadius: styles.borderRadius,
        height: styles.height,
        minHeight: styles.minHeight,
        padding: styles.padding,
        gap: styles.gap,
        fontSize: styles.fontSize,
        fontWeight: styles.fontWeight,
        lineHeight: styles.lineHeight,
        boxShadow: styles.boxShadow,
        iconWidth: iconStyles?.width,
        iconHeight: iconStyles?.height,
        iconFill: iconStyles?.fill,
        iconStroke: iconStyles?.stroke
      };
    });
    const referenceVisual = await reference.evaluate((element) => {
      const styles = getComputedStyle(element);
      const icon = element.querySelector("svg");
      const iconStyles = icon ? getComputedStyle(icon) : null;
      return {
        backgroundColor: styles.backgroundColor,
        borderRadius: styles.borderRadius,
        height: styles.height,
        minHeight: styles.minHeight,
        padding: styles.padding,
        gap: styles.gap,
        fontSize: styles.fontSize,
        fontWeight: styles.fontWeight,
        lineHeight: styles.lineHeight,
        boxShadow: styles.boxShadow,
        iconWidth: iconStyles?.width,
        iconHeight: iconStyles?.height,
        iconFill: iconStyles?.fill,
        iconStroke: iconStyles?.stroke
      };
    });

    expect(visual).toEqual({
      hasPrimaryClass: true,
      hasWifiIcon: true,
      backgroundColor: "rgb(106, 0, 184)",
      borderRadius: "8px",
      height: referenceVisual.height,
      minHeight: referenceVisual.minHeight,
      padding: referenceVisual.padding,
      gap: referenceVisual.gap,
      fontSize: referenceVisual.fontSize,
      fontWeight: referenceVisual.fontWeight,
      lineHeight: referenceVisual.lineHeight,
      boxShadow: "none",
      iconWidth: referenceVisual.iconWidth,
      iconHeight: referenceVisual.iconHeight,
      iconFill: referenceVisual.iconFill,
      iconStroke: referenceVisual.iconStroke
    });
  });

  test("mostra o glow no hover do CTA da seção de motivos", async ({ page }) => {
    const cta = page.locator("#por-que-escolher .why-home-cta");

    await cta.scrollIntoViewIfNeeded();
    const box = await cta.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box.x + 24, box.y + 28);

    const firstHover = await cta.evaluate((element) => {
      const glow = getComputedStyle(element, "::after");
      return {
        glowDisplay: glow.display,
        glowOpacity: glow.opacity,
        glowBackground: glow.backgroundImage,
        glowTransition: glow.transition,
        pointerX: getComputedStyle(element).getPropertyValue("--plan-hover-x").trim(),
        pointerY: getComputedStyle(element).getPropertyValue("--plan-hover-y").trim(),
        transform: getComputedStyle(element).transform
      };
    });

    expect(firstHover.glowDisplay).toBe("block");
    expect(firstHover.glowOpacity).toBe("1");
    expect(firstHover.glowBackground).toContain("radial-gradient");
    expect(firstHover.glowTransition).toBe("none");
    expect(firstHover.pointerX).toBe("24px");
    expect(firstHover.pointerY).toBe("28px");
    expect(firstHover.transform).toBe("none");

    await page.mouse.move(box.x + box.width - 24, box.y + box.height - 28);

    const secondHover = await cta.evaluate((element) => ({
      pointerX: getComputedStyle(element).getPropertyValue("--plan-hover-x").trim(),
      pointerY: getComputedStyle(element).getPropertyValue("--plan-hover-y").trim()
    }));

    expect(secondHover.pointerX).toBe(`${Math.round(box.width - 24)}px`);
    expect(secondHover.pointerY).toBe(`${Math.round(box.height - 28)}px`);
  });

  test("usa as cores oficiais nos HBicons de fundo", async ({ page }) => {
    const colors = await page.locator("#aplicativo .hbicon-background, #duvidas .hbicon-background, .hb-home-cta .hbicon-background").evaluateAll((elements) => {
      return elements.map((element) => getComputedStyle(element).backgroundColor);
    });

    expect(colors).toEqual([
      "rgb(255, 1, 213)",
      "rgb(255, 1, 213)",
      "rgb(1, 104, 238)",
      "rgb(254, 84, 2)"
    ]);
    expect(new Set(colors).size).toBe(3);
  });

  test("usa #16B95C no ícone Fácil do aplicativo", async ({ page }) => {
    const icon = page.locator("#aplicativo .home-app-benefit:nth-child(3) .home-app-benefit__icon");
    const image = icon.locator("img");

    await expect(icon).toHaveCSS("color", "rgb(22, 185, 92)");
    await expect(image).toHaveCSS("filter", /hue-rotate\(101deg\)/);
  });

  test("usa a nova headline e a mesma cor no destaque e no ícone de faturas", async ({ page }) => {
    const heading = page.locator("#aplicativo .home-app-copy h2");
    const invoiceIcon = page.locator("#aplicativo .home-app-feature-list li").first().locator(".home-app-feature-icon");

    const headingText = await heading.evaluate((element) => element.textContent.replace(/\s+/g, " ").trim());

    expect(headingText).toBe("Tudo da sua internet na palma da mão");
    await expect(heading.locator("em")).toHaveCSS("color", "rgb(149, 0, 192)");
    await expect(heading.locator("em")).toHaveText("palma da mão");
    await expect(heading.locator(".home-app-copy__hand")).toHaveCount(0);
    await expect(invoiceIcon).toHaveCSS("color", "rgb(149, 0, 192)");
  });

  test("usa o roxo solicitado no destaque da jornada de praticidade", async ({ page }) => {
    await expect(page.locator("#praticidade .home-practicality-intro h2 em")).toHaveCSS("color", "rgb(149, 0, 192)");
  });

  test("mantém o texto do botão de planos no tamanho padrão no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(page.locator("#praticidade .home-practicality-action--plans")).toHaveCSS("font-size", "16px");
  });

  test("mantém as cores e reduz os CTAs da página no hover do celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const selectors = [
      ".hero-slide.is-active .hero-slide__btn[href='#planos']",
      "#por-que-escolher .why-home-cta",
      ".home-practicality-action--plans"
    ];

    for (const selector of selectors) {
      const button = page.locator(selector);
      await expect(button).toBeVisible();

      const before = await button.evaluate((element) => {
        const style = getComputedStyle(element);
        return { backgroundColor: style.backgroundColor, color: style.color, filter: style.filter };
      });

      await button.hover();

      const after = await button.evaluate((element) => {
        const style = getComputedStyle(element);
        return { backgroundColor: style.backgroundColor, color: style.color, filter: style.filter, scale: style.scale };
      });

      expect(after.backgroundColor).toBe(before.backgroundColor);
      expect(after.color).toBe(before.color);
      expect(after.filter).toBe("none");
      expect(after.scale).toBe("0.98");
    }
  });

  test("remove o brilho de hover dos cards de avaliação", async ({ page }) => {
    const card = page.locator("[data-js-reviews] .home-review-item").first();
    await card.scrollIntoViewIfNeeded();

    for (const theme of ["light"]) {
      await page.evaluate((nextTheme) => {
        document.documentElement.dataset.theme = nextTheme;
      }, theme);
      await card.hover();
      await page.waitForTimeout(40);

      const glowState = await card.evaluate((element) => ({
        hasPointerClass: element.classList.contains("is-review-pointer-active"),
        beforeContent: getComputedStyle(element, "::before").content,
        beforeBackground: getComputedStyle(element, "::before").backgroundImage,
        pointerX: element.style.getPropertyValue("--review-pointer-x"),
        pointerY: element.style.getPropertyValue("--review-pointer-y")
      }));

      expect(glowState.hasPointerClass).toBe(false);
      expect(glowState.beforeContent).toBe("none");
      expect(glowState.beforeBackground).toBe("none");
      expect(glowState.pointerX).toBe("");
      expect(glowState.pointerY).toBe("");
    }
  });

  test("mostra a nova headline da jornada de praticidade", async ({ page }) => {
    const heading = page.locator("#praticidade .home-practicality-intro h2");

    await expect(heading).toHaveText("Sua internet pronta em 3 passos");
    await expect(heading.locator("span")).toHaveText("Sua internet pronta");
    await expect(heading.locator("em")).toHaveText("em 3 passos");
    await expect(heading.locator("span")).toHaveCSS("color", "rgb(23, 20, 28)");
    await expect(heading.locator("em")).toHaveCSS("color", "rgb(79, 2, 160)");
  });

  test("usa o mesmo SVG preenchido de Wi-Fi dos demais CTAs", async ({ page }) => {
    const icon = page.locator("#praticidade .home-practicality-action--plans .home-practicality-action__wifi");
    const sharedPath = "M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9Zm8 8 3 3 3-3c-1.66-1.66-4.34-1.66-6 0Zm-4-4 2 2c2.76-2.76 7.24-2.76 10 0l2-2c-3.86-3.86-10.14-3.86-14 0Z";

    await expect(icon).toHaveClass(/wifi-icon/);
    await expect(icon.locator("path")).toHaveAttribute("d", sharedPath);
    await expect(icon).toHaveCSS("fill", "rgb(255, 255, 255)");
    await expect(icon).toHaveCSS("stroke", "none");
  });

  test("mostra uma explosão com quinze partículas nas badges de pagamento", async ({ page }) => {
    await page.goto("/");

    const paymentNotes = page.locator(".easy-journey__payment-note");
    await expect(paymentNotes).toHaveCount(2);
    for (const paymentNote of await paymentNotes.all()) {
      await expect(paymentNote.locator(".payment-note-confetti-burst")).toHaveCount(15);
    }
  });

  test("balança o cone da badge de pagamento ao entrar com o mouse", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const paymentNote = page.locator(".hb-plans-payment-note");
    await paymentNote.scrollIntoViewIfNeeded();
    await expect.poll(() => paymentNote.locator(".easy-journey__payment-note-copy").getAttribute("data-payment-note-written"), { timeout: 4000 }).toBe("true");

    await paymentNote.hover();
    await expect.poll(() => paymentNote.evaluate((element) => {
      const cone = element.querySelector(".payment-note-confetti-body");
      if (!cone) return { replaying: false, moving: false, waveLayers: 0 };
      const transform = getComputedStyle(cone).transform;
      const animation = Array.from(cone.getAnimations()).find((candidate) => (
        candidate.animationName === "easy-payment-note-confetti-hover-wobble"
      ));
      return {
        replaying: Boolean(animation && animation.playState === "running"),
        looping: Boolean(animation && animation.effect && animation.effect.getTiming().iterations === Infinity),
        moving: transform !== "none" && !/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(transform),
        waveLayers: element.querySelectorAll(".easy-journey__payment-note-hover-wave-layer").length
      };
    }), { timeout: 1200 }).toEqual({ replaying: true, looping: false, moving: true, waveLayers: 0 });

    await page.mouse.move(0, 0);
    await expect.poll(() => paymentNote.evaluate((element) => {
      const cone = element.querySelector(".payment-note-confetti-body");
      const animation = cone && Array.from(cone.getAnimations()).find((candidate) => (
        candidate.animationName === "easy-payment-note-confetti-hover-wobble"
      ));
      return Boolean(
        element.classList.contains("is-payment-note-confetti-hovering") &&
        animation &&
        animation.playState === "running" &&
        animation.effect &&
        animation.effect.getTiming().iterations === 1
      );
    }), { timeout: 500 }).toBe(true);

    await page.waitForTimeout(760);
    await expect.poll(() => paymentNote.evaluate((element) => (
      element.classList.contains("is-payment-note-confetti-hover-ended") &&
      !Array.from(element.querySelector(".payment-note-confetti-body")?.getAnimations() || []).some((animation) => (
        animation.animationName === "easy-payment-note-confetti-hover-wobble" && animation.playState === "running"
      ))
    )), { timeout: 1200 }).toBe(true);

    await page.mouse.move(0, 0);
    await paymentNote.hover();
    await expect.poll(() => paymentNote.evaluate((element) => {
      const cone = element.querySelector(".payment-note-confetti-body");
      const animation = cone && Array.from(cone.getAnimations()).find((candidate) => (
        candidate.animationName === "easy-payment-note-confetti-hover-wobble"
      ));
      return Boolean(
        animation &&
        animation.playState === "running" &&
        animation.effect &&
        animation.effect.getTiming().iterations === 1
      );
    }), { timeout: 800 }).toBe(true);

    await page.mouse.move(0, 0);
    await expect.poll(() => paymentNote.evaluate((element) => (
      element.classList.contains("is-payment-note-confetti-hover-ended") &&
      !Array.from(element.querySelector(".payment-note-confetti-body")?.getAnimations() || []).some((animation) => (
        animation.animationName === "easy-payment-note-confetti-hover-wobble" && animation.playState === "running"
      ))
    )), { timeout: 1200 }).toBe(true);
  });

  test("não reinicia o cone da badge enquanto o hover ainda está em andamento", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const paymentNote = page.locator(".hb-plans-payment-note");
    await paymentNote.scrollIntoViewIfNeeded();
    await expect.poll(() => paymentNote.locator(".easy-journey__payment-note-copy").getAttribute("data-payment-note-written"), { timeout: 4000 }).toBe("true");

    await paymentNote.hover();
    await expect.poll(() => paymentNote.evaluate((element) => {
      const cone = element.querySelector(".payment-note-confetti-body");
      return Boolean(cone && Array.from(cone.getAnimations()).some((animation) => (
        animation.animationName === "easy-payment-note-confetti-hover-wobble" && animation.playState === "running"
      )));
    }), { timeout: 1200 }).toBe(true);

    await page.waitForTimeout(220);
    const before = await paymentNote.evaluate((element) => {
      const cone = element.querySelector(".payment-note-confetti-body");
      const animation = cone && Array.from(cone.getAnimations()).find((candidate) => (
        candidate.animationName === "easy-payment-note-confetti-hover-wobble"
      ));
      return animation ? Number(animation.currentTime) : 0;
    });

    await page.mouse.move(0, 0);
    await paymentNote.hover();
    await page.waitForTimeout(80);
    const after = await paymentNote.evaluate((element) => {
      const cone = element.querySelector(".payment-note-confetti-body");
      const animation = cone && Array.from(cone.getAnimations()).find((candidate) => (
        candidate.animationName === "easy-payment-note-confetti-hover-wobble"
      ));
      return animation ? Number(animation.currentTime) : 0;
    });

    expect(after).toBeGreaterThan(before);
  });

  test("usa a nova copy curta nas badges de pagamento", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator(".easy-journey__payment-note-copy")).toHaveCount(2);
    await expect(page.locator(".easy-journey__payment-note-copy")).toHaveText([
      "Você paga só 1 mês depois da instalação!",
      "Você paga só 1 mês depois da instalação!"
    ]);
  });

  test("usa o roxo HBnets na onda da badge do passo conectado", async ({ page }) => {
    await page.goto("/");

    const copy = page.locator("#praticidade .easy-journey__step--connected .easy-journey__payment-note-copy");
    await copy.scrollIntoViewIfNeeded();
    await expect.poll(() => copy.getAttribute("data-payment-note-written"), { timeout: 4000 }).toBe("true");

    await expect.poll(() => copy.evaluate((element) => (
      getComputedStyle(element).getPropertyValue("--payment-note-wave-color").trim()
    ))).toBe("#4F02A0");
  });

  test("deixa a badge dos três passos abaixo do botão e sem fundo", async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const metrics = await page.locator("#praticidade .easy-journey__step--connected").evaluate((step) => {
        const footer = step.querySelector(".easy-journey__connected-footer");
        const actions = footer?.querySelector(".home-practicality-actions");
        const paymentNote = footer?.querySelector(".easy-journey__payment-note");
        const actionRect = actions?.getBoundingClientRect();
        const paymentNoteRect = paymentNote?.getBoundingClientRect();

        return {
          backgroundColor: paymentNote ? getComputedStyle(paymentNote).backgroundColor : null,
          actionOrder: actions ? Number(getComputedStyle(actions).order) : -1,
          paymentNoteOrder: paymentNote ? Number(getComputedStyle(paymentNote).order) : -1,
          actionBottom: actionRect?.bottom ?? null,
          paymentNoteTop: paymentNoteRect?.top ?? null
        };
      });

      expect(metrics.backgroundColor).toBe("rgba(0, 0, 0, 0)");
      expect(metrics.actionOrder).toBeLessThan(metrics.paymentNoteOrder);
      expect(metrics.paymentNoteTop).toBeGreaterThanOrEqual(metrics.actionBottom);
    }
  });

  test("não cria uma onda extra ao repetir o hover da badge de pagamento", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const paymentNote = page.locator("#praticidade .easy-journey__payment-note");
    const copy = paymentNote.locator(".easy-journey__payment-note-copy");
    await paymentNote.scrollIntoViewIfNeeded();
    await expect.poll(() => copy.getAttribute("data-payment-note-written"), { timeout: 4000 }).toBe("true");

    const box = await paymentNote.boundingBox();
    expect(box).not.toBeNull();
    if (!box) throw new Error("Badge de pagamento sem dimensões para testar o hover");

    const enterNote = async () => {
      await page.mouse.move(0, 0);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    };

    await enterNote();
    await page.waitForTimeout(40);
    await enterNote();
    await expect.poll(() => copy.locator(".easy-journey__payment-note-hover-wave-layer").count()).toBe(0);
    await expect.poll(() => paymentNote.locator(".is-payment-note-confetti-clone").count()).toBeGreaterThan(0);
  });

  test("repete a animação do cone e a explosão ao clicar na badge de pagamento no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const paymentNote = page.locator("#praticidade .easy-journey__payment-note");
    const copy = paymentNote.locator(".easy-journey__payment-note-copy");
    await paymentNote.scrollIntoViewIfNeeded();
    await expect.poll(() => copy.getAttribute("data-payment-note-written"), { timeout: 2500 }).toBe("true");

    await paymentNote.click();
    await expect.poll(() => copy.locator(".easy-journey__payment-note-hover-wave-layer").count()).toBe(0);
    await expect.poll(() => paymentNote.locator(".is-payment-note-confetti-clone").count()).toBeGreaterThan(0);
    await expect.poll(() => paymentNote.evaluate((element) => {
      const cone = element.querySelector(".payment-note-confetti-body");
      return Boolean(cone && Array.from(cone.getAnimations()).some((animation) => (
        animation.animationName === "easy-payment-note-confetti-hover-wobble" && animation.playState === "running"
      )));
    })).toBe(true);
  });

  test("repete a explosão da badge ao chegar aos planos pelo header", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const paymentNote = page.locator(".hb-plans-payment-note");
    await paymentNote.scrollIntoViewIfNeeded();
    await expect.poll(() => paymentNote.locator(".easy-journey__payment-note-copy").getAttribute("data-payment-note-written"), { timeout: 4000 }).toBe("true");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "auto" }));
    await page.waitForTimeout(80);

    await page.locator(".header-signup-btn").click();
    await expect.poll(() => paymentNote.getAttribute("data-payment-note-navigation-replay"), { timeout: 5000 }).toBe("1");
    await expect.poll(() => paymentNote.evaluate((element) => {
      const cone = element.querySelector(".payment-note-confetti-body");
      return Boolean(cone && Array.from(cone.getAnimations()).some((animation) => (
        animation.animationName === "easy-payment-note-confetti-replay" && animation.playState === "running"
      )));
    })).toBe(true);
  });

  test("dispara a badge ao chegar aos planos vindo de outra página", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/central-de-ajuda/");

    await page.locator(".header-signup-btn").click();
    await expect(page).toHaveURL(/\/index\.html#planos$/);
    await expect.poll(() => page.locator(".hb-plans-payment-note").getAttribute("data-payment-note-navigation-replay"), { timeout: 5000 }).toBe("1");
  });

  test("apresenta a jornada de praticidade logo após as avaliações", async ({ page }) => {
    const practicality = page.locator("#praticidade");
    const steps = practicality.locator(".home-practicality-step");

    await expect(page.locator("#avaliacoes + #praticidade")).toHaveCount(1);
    await expect(practicality).toHaveCount(1);
    await expect(steps).toHaveCount(3);
    await expect(practicality.locator(".home-practicality-intro h2")).toHaveText("Do agendamento à conexão, tudo simples.");
    await expect(practicality.locator(".home-practicality-intro > p")).toHaveText("Nunca foi tão fácil ter internet na sua casa.");
    await expect(steps.locator(".home-practicality-step__number")).toHaveText(["01", "02", "03"]);
    await expect(steps.locator("strong")).toHaveText(["Agendou", "Instalou", "Conectou"]);
    await expect(steps.locator("small")).toHaveText([
      "Escolha o melhor dia para receber nossa equipe.",
      "A gente deixa tudo pronto para você.",
      "Comece a navegar com tudo funcionando."
    ]);
    await expect(practicality.locator(".home-practicality-flow__line--main")).toHaveCount(1);
    await expect(practicality.locator(".home-practicality-flow__inner-glow")).toHaveCount(1);
    await expect(practicality.locator(".home-practicality-flow-mobile__inner-glow")).toHaveCount(1);
    await expect(practicality.locator(".home-practicality-flow__shine, .home-practicality-flow-mobile__shine")).toHaveCount(0);
    await expect(practicality.locator(".home-practicality-flow__node")).toHaveCount(2);
    await expect(practicality.locator(".home-practicality-flow__dash")).toHaveCount(0);
    await expect(practicality.locator(".home-practicality-action")).toHaveCount(2);
    await expect(practicality.locator(".home-practicality-payment")).toHaveCount(0);
    await expect(page.locator("#aplicativo .home-app-lead")).toHaveCount(0);

    const desktop = await practicality.evaluate((section) => {
      const cards = Array.from(section.querySelectorAll(".home-practicality-step"));
      const icons = Array.from(section.querySelectorAll(".home-practicality-step__icon"));
      const cardStyles = cards.map((card) => getComputedStyle(card));
      const actions = Array.from(section.querySelectorAll(".home-practicality-action"));
      const actionStyles = actions.map((action) => getComputedStyle(action));
      const routerIcon = section.querySelector(".home-practicality-step__icon--router");
      const appSection = document.querySelector(".hb-home-app");
      const cardRotationAngles = cardStyles.map((style) => {
        const values = style.transform.match(/^matrix\(([^)]+)\)$/)?.[1].split(",").map(Number);
        return values ? Math.atan2(values[1], values[0]) * 180 / Math.PI : 0;
      });

      return {
        height: section.getBoundingClientRect().height,
        borderBottom: getComputedStyle(section).borderBottom,
        nextSectionBorderTop: getComputedStyle(appSection).borderTop,
        cardBackgrounds: cardStyles.map((style) => style.backgroundColor),
        cardWidths: cardStyles.map((style) => style.width),
        cardHeights: cardStyles.map((style) => style.height),
        cardRadii: cardStyles.map((style) => style.borderRadius),
        cardRotationAngles,
        cardTops: cards.map((card) => card.getBoundingClientRect().top),
        cardLeftBorders: cardStyles.map((style) => style.borderLeftWidth),
        connectors: section.querySelectorAll(".home-practicality-step__connector").length,
        flowMainPath: section.querySelector(".home-practicality-flow__line--main")?.getAttribute("d"),
        flowInnerGlowPath: section.querySelector(".home-practicality-flow__inner-glow")?.getAttribute("d"),
        chevronCount: section.querySelectorAll(".home-practicality-chevrons").length,
        gridColumns: getComputedStyle(section.querySelector(".home-practicality-steps")).gridTemplateColumns,
        iconWidths: icons.map((icon) => getComputedStyle(icon).width),
        iconPaths: icons.map((icon) => icon.querySelector("svg")?.innerHTML || ""),
        routerMask: routerIcon ? getComputedStyle(routerIcon, "::before").maskImage : "",
        actionWidths: actionStyles.map((style) => style.width),
        actionHeights: actionStyles.map((style) => style.height),
        actionFontWeights: actionStyles.map((style) => style.fontWeight),
        actionShadows: actionStyles.map((style) => style.boxShadow),
        planButton: (() => {
          const button = section.querySelector(".home-practicality-action--plans");
          const style = getComputedStyle(button);
          return {
            borderRadius: style.borderRadius,
            color: style.color,
            backgroundColor: style.backgroundColor,
            fontSize: style.fontSize,
            fontWeight: style.fontWeight,
            boxShadow: style.boxShadow,
            transition: style.transition,
            transform: style.transform,
            position: style.position,
            isolation: style.isolation,
            overflow: style.overflow,
          };
        })(),
        headlineFontSize: getComputedStyle(section.querySelector("h2")).fontSize,
        standardHeadlineFontSize: getComputedStyle(document.querySelector(".home-reviews__heading h2")).fontSize,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
      };
    });

    expect(desktop.height).toBeLessThan(840);
    expect(desktop.borderBottom).toContain("0px");
    expect(desktop.nextSectionBorderTop).toContain("0px");
    expect(desktop.scrollWidth).toBe(desktop.viewportWidth);
    expect(desktop.cardBackgrounds).toEqual(["rgb(255, 255, 255)", "rgb(255, 255, 255)", "rgb(255, 255, 255)"]);
    expect(desktop.cardWidths).toEqual(["300px", "380px", "300px"]);
    expect(desktop.cardHeights).toEqual(["220px", "250px", "220px"]);
    expect(desktop.cardRadii).toEqual(["28px", "28px", "28px"]);
    expect(desktop.cardRotationAngles.map((angle) => Math.round(angle))).toEqual([5, -9, -4]);
    expect(desktop.cardTops[1]).toBeLessThan(desktop.cardTops[2]);
    expect(desktop.cardTops[2]).toBeLessThan(desktop.cardTops[0]);
    expect(desktop.cardLeftBorders).toEqual(["1px", "1px", "1px"]);
    expect(desktop.connectors).toBe(2);
    expect(desktop.flowMainPath).toBe("M-45 332C42 332 86 287 166 268C258 246 324 312 423 288C510 267 522 205 610 188C699 171 759 213 851 159C912 123 927 80 990 80C1053 80 1025 174 1114 186C1208 198 1263 163 1343 165C1410 167 1461 144 1518 136");
    expect(desktop.flowInnerGlowPath).toBe(desktop.flowMainPath);
    expect(desktop.chevronCount).toBe(0);
    expect(desktop.gridColumns.trim().split(/\s+/)).toHaveLength(3);
    expect(desktop.iconWidths).toEqual(["68px", "76px", "68px"]);
    expect(desktop.iconPaths[0]).toContain("10.5");
    expect(desktop.iconPaths[1]).toContain("8.5 15.5");
    expect(desktop.routerMask).toContain("router-icon.webp");
    expect(desktop.actionWidths).toEqual(["320px", "320px"]);
    expect(desktop.actionHeights).toEqual(["56px", "56px"]);
    expect(desktop.actionFontWeights).toEqual(["400", "400"]);
    expect(desktop.actionShadows).toEqual(["none", "none"]);
    expect(desktop.planButton).toMatchObject({
      borderRadius: "8px",
      color: "rgb(255, 255, 255)",
      backgroundColor: "rgb(79, 21, 84)",
      fontSize: "16px",
      fontWeight: "400",
      boxShadow: "none",
      transition: "none",
      transform: "none",
      position: "relative",
      isolation: "isolate",
      overflow: "hidden",
    });
    expect(parseFloat(desktop.headlineFontSize)).toBeGreaterThan(parseFloat(desktop.standardHeadlineFontSize));

    await expect(practicality.locator(".home-practicality-action")).toHaveText(["Falar no WhatsApp", "Ver planos de internet"]);
    const practicalityWhatsapp = practicality.locator(".home-practicality-action--whatsapp");
    await practicalityWhatsapp.hover();
    await expect(practicalityWhatsapp).toHaveCSS("background-color", "rgb(22, 217, 120)");
    const planButton = practicality.locator(".home-practicality-action--plans");
    await expect(planButton).toHaveText("Ver planos de internet");
    await planButton.hover({ position: { x: 24, y: 28 } });
    const firstPlanHover = await planButton.evaluate((element) => {
      const glow = getComputedStyle(element, "::after");
      return {
        glowDisplay: glow.display,
        glowOpacity: glow.opacity,
        glowTransition: glow.transition,
        pointerX: element.style.getPropertyValue("--plan-hover-x"),
        pointerY: element.style.getPropertyValue("--plan-hover-y"),
        transform: getComputedStyle(element).transform,
      };
    });
    await planButton.hover({ position: { x: 296, y: 28 } });
    const secondPlanHover = await planButton.evaluate((element) => ({
      pointerX: element.style.getPropertyValue("--plan-hover-x"),
      pointerY: element.style.getPropertyValue("--plan-hover-y"),
    }));
    expect(firstPlanHover.glowDisplay).toBe("block");
    expect(firstPlanHover.glowOpacity).toBe("1");
    expect(firstPlanHover.glowTransition).toBe("none");
    expect(firstPlanHover.pointerX).not.toBe("");
    expect(firstPlanHover.pointerY).not.toBe("");
    expect(secondPlanHover.pointerX).not.toBe(firstPlanHover.pointerX);
    expect(secondPlanHover.pointerY).toBe(firstPlanHover.pointerY);
    expect(firstPlanHover.transform).toBe("none");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const mobile = await page.evaluate(() => {
      const section = document.querySelector("#praticidade");
      const card = section.querySelector(".home-practicality-step");
      return {
        height: section.getBoundingClientRect().height,
        cardDisplay: getComputedStyle(card).display,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
      };
    });

    expect(mobile.height).toBeLessThan(850);
    expect(mobile.cardDisplay).toBe("grid");
    expect(mobile.scrollWidth).toBe(mobile.viewportWidth);
  });

  test("mantém a headline oculta até a troca do banner terminar", async ({ page }) => {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto("/");
      await page.waitForTimeout(1200);

      const beforeChange = await page.evaluate(() => {
        const titles = Array.from(document.querySelectorAll("[data-js-carousel-slide] .hero-slide__title"));
        return titles.map((title) => ({
          text: title.textContent,
          visibility: getComputedStyle(title).visibility,
          active: title.closest("[data-js-carousel-slide]").classList.contains("is-active")
        }));
      });
      const outgoingText = beforeChange[0].text;

      await page.evaluate(() => {
        document.querySelector("[data-js-hero-carousel]").hbCarousel.next({ source: "test", manual: true });
      });

      const duringChange = await page.evaluate(() => {
        const titles = Array.from(document.querySelectorAll("[data-js-carousel-slide] .hero-slide__title"));
        return {
          outgoing: {
            text: titles[0].textContent,
            visibility: getComputedStyle(titles[0]).visibility
          },
          incoming: {
            text: titles[1].textContent,
            visibility: getComputedStyle(titles[1]).visibility
          }
        };
      });

      expect(duringChange.outgoing.text).toBe(outgoingText);
      expect(duringChange.outgoing.visibility).toBe("visible");
      expect(duringChange.incoming.text).toBe("");
      expect(duringChange.incoming.visibility).toBe("hidden");

      await page.waitForTimeout(540);

      const afterChange = await page.evaluate(() => {
        const titles = Array.from(document.querySelectorAll("[data-js-carousel-slide] .hero-slide__title"));
        return {
          outgoing: {
            text: titles[0].textContent,
            visibility: getComputedStyle(titles[0]).visibility
          },
          incoming: {
            text: titles[1].textContent,
            visibility: getComputedStyle(titles[1]).visibility,
            typing: titles[1].classList.contains("is-typing")
          }
        };
      });

      expect(afterChange.outgoing.text).toBe("");
      expect(afterChange.outgoing.visibility).toBe("hidden");
      expect(afterChange.incoming.text).not.toBe("");
      expect(afterChange.incoming.visibility).toBe("visible");
      expect(afterChange.incoming.typing).toBe(true);
    }
  });

  test("mantém a seta inteira e move somente o brilho interno", async ({ page }) => {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const metrics = await page.locator("#praticidade").evaluate((section) => {
        const isMobile = window.innerWidth <= 767;
        const route = section.querySelector(isMobile ? ".home-practicality-flow-mobile__line" : ".home-practicality-flow__line--main");
        const innerGlow = section.querySelector(isMobile ? ".home-practicality-flow-mobile__inner-glow" : ".home-practicality-flow__inner-glow");
        const marker = section.querySelector(isMobile ? "#practicality-flow-arrow-mobile path" : "#practicality-flow-arrow path");
        const routeStyle = getComputedStyle(route);
        const glowStyle = getComputedStyle(innerGlow);

        return {
          backgroundImage: getComputedStyle(section).backgroundImage,
          beforeContent: getComputedStyle(section, "::before").content,
          afterContent: getComputedStyle(section, "::after").content,
          routeAnimation: routeStyle.animationName,
          routeWidth: Number.parseFloat(routeStyle.strokeWidth),
          innerGlowFilter: glowStyle.filter,
          innerGlowWidth: Number.parseFloat(glowStyle.strokeWidth),
          innerGlowPath: innerGlow.getAttribute("d"),
          innerGlowPathLength: innerGlow.getAttribute("pathLength"),
          innerGlowDasharray: innerGlow.getAttribute("stroke-dasharray"),
          glowMotion: innerGlow.querySelector('animate[attributeName="stroke-dashoffset"]')?.getAttribute("dur"),
          glowMotionRepeat: innerGlow.querySelector('animate[attributeName="stroke-dashoffset"]')?.getAttribute("repeatCount"),
          routePath: route.getAttribute("d"),
          markerAnimation: getComputedStyle(marker).animationName,
          markerFilter: getComputedStyle(marker).filter,
          markerOpacity: getComputedStyle(marker).opacity,
          decorations: section.querySelectorAll(".home-practicality-flow__dash, .home-practicality-flow__shine, .home-practicality-flow-mobile__shine").length,
          nodesAboveGlow: Array.from(innerGlow.parentElement.children).indexOf(innerGlow) < Array.from(innerGlow.parentElement.children).findIndex((child) => child.matches("circle")),
        };
      });

      expect(metrics.backgroundImage).toBe("none");
      expect(metrics.beforeContent).toBe("none");
      expect(metrics.afterContent).toBe("none");
      expect(metrics.routeAnimation).toBe("none");
      expect(metrics.innerGlowFilter).not.toBe("none");
      expect(metrics.innerGlowWidth).toBeLessThan(metrics.routeWidth);
      expect(metrics.innerGlowPath).toBe(metrics.routePath);
      expect(metrics.innerGlowPathLength).toBe("1");
      expect(metrics.innerGlowDasharray).toBe("0.085 1.115");
      expect(metrics.glowMotion).toBe("2.6s");
      expect(metrics.glowMotionRepeat).toBe("indefinite");
      expect(metrics.markerAnimation).toBe("hb-practicality-inner-tip-pulse");
      expect(metrics.markerFilter).toBe("none");
      expect(metrics.markerOpacity).toBe("1");
      expect(metrics.decorations).toBe(0);
      expect(metrics.nodesAboveGlow).toBe(true);
    }
  });

  test("remove os benefícios do hero do banner", async ({ page }) => {
    const benefits = page.locator('.hero-slide[data-banner-slot="4"] .hero-slide__benefits');
    await expect(benefits).toHaveCount(0);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(page.locator('.hero-slide[data-banner-slot="4"] .hero-slide__benefits')).toHaveCount(0);
    const mobile = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));

    expect(mobile.scrollWidth).toBe(mobile.viewportWidth);
  });

  test("exibe avaliação e data na mesma linha dos cards", async ({ page }) => {
    const cards = page.locator("[data-js-reviews] article.hb-review-card");
    const metadata = await cards.evaluateAll((items) => {
      return items.map((card) => {
        const meta = card.querySelector("header .home-review-item__meta");
        return {
          children: meta ? Array.from(meta.children).map((child) => child.className) : [],
          rating: meta?.querySelector(".home-review-item__stars")?.getAttribute("aria-label"),
          date: meta?.querySelector(".home-review-item__date")?.textContent?.trim()
        };
      });
    });

    expect(metadata).toHaveLength(8);
    expect(metadata.every((item) => item.children.join("|") === "home-review-item__stars|home-review-item__meta-dot|home-review-item__date")).toBe(true);
    expect(metadata.every((item) => item.rating === "5,0 de 5 estrelas")).toBe(true);
    expect(metadata.every((item) => item.date)).toBe(true);
  });

  test("deixa os botões de plataforma e o texto das avaliações sem negrito", async ({ page }) => {
    const styles = await page.locator("[data-js-reviews]").evaluate((reviews) => ({
      platformButtons: Array.from(reviews.querySelectorAll(".home-reviews__platform-button-content"), (element) => getComputedStyle(element).fontWeight),
      reviewTexts: Array.from(reviews.querySelectorAll(".home-review-item > p"), (element) => getComputedStyle(element).fontWeight)
    }));

    expect(styles.platformButtons).toEqual(["500", "500"]);
    expect(styles.reviewTexts).toHaveLength(8);
    expect(styles.reviewTexts.every((weight) => weight === "400")).toBe(true);
  });

  test("mantém os links de avaliação visíveis desde o carregamento", async ({ page }) => {
    const state = await page.locator("[data-review-platform-deck]").evaluate((deck) => ({
      deck: {
        contentVisibility: getComputedStyle(deck).contentVisibility,
        opacity: getComputedStyle(deck).opacity,
        visibility: getComputedStyle(deck).visibility
      },
      buttons: Array.from(deck.querySelectorAll("[data-review-platform-card]"), (button) => {
        const style = getComputedStyle(button);
        return {
          contentVisibility: style.contentVisibility,
          opacity: style.opacity,
          visibility: style.visibility
        };
      })
    }));

    expect(state.deck).toEqual({ contentVisibility: "visible", opacity: "1", visibility: "visible" });
    expect(state.buttons).toEqual([
      { contentVisibility: "visible", opacity: "1", visibility: "visible" },
      { contentVisibility: "visible", opacity: "1", visibility: "visible" }
    ]);
  });

  test("remove os indicadores dos passos e preserva a ordem do conteúdo no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();

    const layout = await page.locator(".easy-journey__step").evaluateAll((steps) => steps.map((step) => {
      const scene = step.querySelector(".easy-journey__scene");
      const copy = step.querySelector(".easy-journey__copy");
      const heading = step.querySelector(".easy-journey__copy h3");
      const paragraph = step.querySelector(".easy-journey__copy p");
      const sceneRect = scene.getBoundingClientRect();
      const copyRect = copy.getBoundingClientRect();
      const sceneStyle = getComputedStyle(scene);
      const copyStyle = getComputedStyle(copy);

      return {
        indicatorCount: step.querySelectorAll(".easy-journey__number").length,
        contentPresent: Boolean(heading?.textContent.trim() && paragraph?.textContent.trim()),
        copyBeforeScene: copyRect.bottom <= sceneRect.top + 1,
        headingAlign: getComputedStyle(heading).textAlign,
        paragraphAlign: getComputedStyle(paragraph).textAlign,
        sceneOrder: sceneStyle.order,
        copyOrder: copyStyle.order
      };
    }));

    expect(layout).toHaveLength(3);
    expect(layout.every((step) => step.indicatorCount === 0 && step.contentPresent && step.copyBeforeScene)).toBe(true);
    expect(layout.every((step) => step.headingAlign === "center" && step.paragraphAlign === "center")).toBe(true);
    expect(layout.every((step) => step.sceneOrder === "2" && step.copyOrder === "1")).toBe(true);
  });

  test("preserva details e summary e deixa somente uma pergunta aberta", async ({ page }) => {
    const faq = page.locator("[data-js-faq]");
    const questions = faq.locator("[data-js-faq-item]");

    await expect(questions).toHaveCount(5);
    await questions.nth(0).locator("[data-js-faq-summary]").click();
    await expect(questions.nth(0)).toHaveAttribute("open", "");

    await questions.nth(1).locator("[data-js-faq-summary]").click();
    await expect(questions.nth(1)).toHaveAttribute("open", "");
    await expect(questions.nth(0)).not.toHaveAttribute("open", "");
  });

  test("usa o azul solicitado na onda dos cards da FAQ", async ({ page }) => {
    const items = page.locator("#duvidas .faq-home-list details");

    await expect(items).toHaveCount(5);
    const backgrounds = await items.evaluateAll((elements) => elements.map((element) => (
      getComputedStyle(element, "::before").backgroundColor
    )));

    expect(backgrounds).toEqual(Array(5).fill("rgb(1, 104, 238)"));
  });

  test("usa #0168EE no link da Central de Ajuda", async ({ page }) => {
    const link = page.locator("#duvidas .faq-home-help-link");

    await expect(link).toHaveCSS("color", "rgb(1, 104, 238)");
    await expect(link.locator("svg")).toHaveCSS("stroke", "rgb(1, 104, 238)");
  });

  test("mantém o card do FAQ no tamanho normal ao abrir", async ({ page }) => {
    const question = page.locator("[data-js-faq-item]").first();

    await question.locator("[data-js-faq-summary]").click();
    await expect(question).toHaveAttribute("open", "");
    await expect.poll(() => question.evaluate((element) => window.getComputedStyle(element).transform)).toBe("none");
  });

  test("vira a seta assim que o FAQ começa a fechar", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });

    const question = page.locator("[data-js-faq-item]").first();
    const summary = question.locator("[data-js-faq-summary]");
    const arrow = question.locator(".faq-home-summary-arrow");

    await summary.click();
    await expect(question).toHaveAttribute("open", "");
    await page.waitForTimeout(300);
    const openTransform = await arrow.evaluate((element) => window.getComputedStyle(element).transform);

    await summary.click();
    await expect(question).toHaveClass(/is-closing/);
    await page.waitForTimeout(250);

    const closingState = await arrow.evaluate((element) => ({
      transform: window.getComputedStyle(element).transform,
      isClosing: element.closest("details").classList.contains("is-closing")
    }));

    expect(closingState.isClosing).toBe(true);
    expect(closingState.transform).not.toBe(openTransform);
  });

  test("abre o FAQ com uma única transição de altura", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");

    const question = page.locator("[data-js-faq-item]").first();
    const answer = question.locator(".faq-home-answer");
    await question.scrollIntoViewIfNeeded();

    const initialScrollHeight = await answer.evaluate((element) => element.scrollHeight);
    await question.locator("[data-js-faq-summary]").click();
    await expect(question).toHaveAttribute("open", "");

    const openingMetrics = await answer.evaluate((element) => ({
      scrollHeight: element.scrollHeight,
      contentTransitionDuration: window.getComputedStyle(element.querySelector(".faq-home-answer__content")).transitionDuration
    }));

    expect(openingMetrics.scrollHeight).toBe(initialScrollHeight);
    expect(openingMetrics.contentTransitionDuration).toBe("0s");
  });

  test("mantém os horários compactos no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const question = page.locator("[data-js-faq-item]").nth(2);
    const answer = question.locator(".faq-home-answer");
    const metrics = await answer.evaluate((element) => ({
      answerHeight: element.scrollHeight,
      columns: window.getComputedStyle(element.querySelector(".faq-home-answer__columns")).gridTemplateColumns,
      scheduleTops: Array.from(element.querySelectorAll(".faq-home-answer__schedule")).map((schedule) => schedule.getBoundingClientRect().top),
      headingMinHeights: Array.from(element.querySelectorAll(".faq-home-answer__column h3")).map((heading) => window.getComputedStyle(heading).minHeight),
      descriptionMinHeights: Array.from(element.querySelectorAll(".faq-home-answer__column > p")).map((description) => window.getComputedStyle(description).minHeight)
    }));

    expect(metrics.columns.split(" ")).toHaveLength(2);
    expect(metrics.answerHeight).toBeLessThan(300);
    expect(Math.abs(metrics.scheduleTops[0] - metrics.scheduleTops[1])).toBeLessThan(1);
    expect(metrics.headingMinHeights).toEqual(["37.5px", "37.5px"]);
    expect(metrics.descriptionMinHeights).toEqual(["32.4px", "32.4px"]);
  });

  test("abre o FAQ sem animação quando há redução de movimento", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const question = page.locator("[data-js-faq-item]").first();
    const panel = question.locator(".hb-accordion__panel");

    await question.locator("[data-js-faq-summary]").click();
    await expect(question).toHaveAttribute("open", "");
    const transitionDuration = await panel.evaluate((element) => {
      return Number.parseFloat(window.getComputedStyle(element).transitionDuration);
    });
    expect(transitionDuration).toBeLessThanOrEqual(0.00001);
  });

  test("mantém o título da CTA em uma linha quando houver espaço", async ({ page }) => {
    await page.setViewportSize({ width: 2172, height: 1000 });
    await page.reload();

    const heading = page.locator(".hb-home-cta .home-cta-copy h2");
    await expect(heading).toHaveText("Fale com nossa equipe");

    const metrics = await heading.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return {
        height: rect.height,
        lineHeight: Number.parseFloat(getComputedStyle(element).lineHeight)
      };
    });

    expect(metrics.height).toBeCloseTo(metrics.lineHeight, 0);
  });

  test("deixa o HBicon da CTA maior e mais baixo no desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1352, height: 657 });
    await page.reload();

    const metrics = await page.locator(".hb-home-cta").evaluate((section) => {
      const sectionRect = section.getBoundingClientRect();
      const iconRect = section.querySelector(".home-cta-wall-icon").getBoundingClientRect();

      return {
        heightRatio: iconRect.height / sectionRect.height,
        topRatio: (iconRect.top - sectionRect.top) / sectionRect.height
      };
    });

    expect(metrics.heightRatio).toBeCloseTo(0.92, 2);
    expect(metrics.topRatio).toBeCloseTo(0.17, 2);
  });

  test("reproduz a composição panorâmica da CTA final", async ({ page }) => {
    await page.setViewportSize({ width: 2172, height: 1000 });
    await page.reload();

    const cta = page.locator(".hb-home-cta");
    await cta.scrollIntoViewIfNeeded();
    await expect(cta.locator(".home-cta-photo__image")).toHaveJSProperty("complete", true);
    await expect(cta.locator(".home-cta-copy h2")).toHaveText("Fale com nossa equipe");
    await expect(cta.locator(".home-cta-copy p")).toHaveText("Estamos prontos para ajudar você a escolher a melhor opção para sua casa ou empresa.");
    await expect(cta.locator(".home-cta-button")).toHaveText(["Falar no WhatsApp", "Nossas redes sociais"]);

    const metrics = await cta.evaluate((element) => {
      const heading = element.querySelector("h2");
      const buttons = Array.from(element.querySelectorAll(".home-cta-button"));
      const socialButton = element.querySelector(".home-cta-button--social");
      const icon = element.querySelector(".home-cta-wall-icon");
      const photo = element.querySelector(".home-cta-photo");
      const photoImage = element.querySelector(".home-cta-photo__image");
      const badge = element.querySelector(".home-cta-photo__badge");
      const decoration = element.querySelector(".home-cta-decoration");
      const clipPath = element.querySelector("#home-cta-photo-clip path");
      const standardHeading = document.querySelector(".home-reviews__heading h2");
      const computedHeading = heading ? getComputedStyle(heading) : null;
      const computedStandardHeading = standardHeading ? getComputedStyle(standardHeading) : null;
      const sectionRect = element.getBoundingClientRect();
      const iconRect = icon?.getBoundingClientRect();
      const computedIcon = icon ? getComputedStyle(icon) : null;
      const headingRect = heading?.getBoundingClientRect();
      const actionsRect = element.querySelector(".home-cta-actions")?.getBoundingClientRect();
      const photoRect = photo?.getBoundingClientRect();

      return {
        backgroundColor: getComputedStyle(element).backgroundColor,
        backgroundImage: getComputedStyle(element).backgroundImage,
        headingSize: computedHeading?.fontSize,
        standardHeadingSize: computedStandardHeading?.fontSize,
        headingX: headingRect ? headingRect.left - sectionRect.left : null,
        headingY: headingRect ? headingRect.top - sectionRect.top : null,
        actionsX: actionsRect ? actionsRect.left - sectionRect.left : null,
        actionsY: actionsRect ? actionsRect.top - sectionRect.top : null,
        buttonHeights: buttons.map((button) => button.getBoundingClientRect().height),
        buttonWidths: buttons.map((button) => button.getBoundingClientRect().width),
        buttonRadii: buttons.map((button) => getComputedStyle(button).borderRadius),
        socialHref: socialButton?.getAttribute("href"),
        iconPresent: Boolean(icon),
        iconSrc: icon?.getAttribute("src"),
        iconBackground: computedIcon?.backgroundColor,
        iconLeft: iconRect?.left,
        iconHeight: iconRect?.height,
        sectionHeight: sectionRect.height,
        iconOpacity: computedIcon?.opacity,
        iconPointerEvents: computedIcon?.pointerEvents,
        iconZIndex: computedIcon?.zIndex,
        photoPresent: Boolean(photo),
        photoSrc: photoImage?.getAttribute("src"),
        photoWidth: photoRect?.width,
        photoHeight: photoRect?.height,
        photoTopOffset: photoRect ? photoRect.top - sectionRect.top : null,
        photoBottomGap: photoRect ? sectionRect.bottom - photoRect.bottom : null,
        photoRightOverflow: photoRect ? photoRect.right - sectionRect.right : null,
        photoClip: photo ? getComputedStyle(photo).clipPath : null,
        photoClipDefinition: clipPath?.getAttribute("d"),
        badgePresent: Boolean(badge),
        decorationPresent: Boolean(decoration),
        clipDefinitionsPresent: Boolean(element.querySelector(".home-cta-clips")),
      };
    });

    expect(metrics.backgroundColor).toBe("rgb(246, 246, 246)");
    expect(metrics.backgroundImage).toBe("none");
    expect(metrics.sectionHeight).toBeCloseTo(608, 0);
    expect(metrics.headingSize).toBe(metrics.standardHeadingSize);
    expect(metrics.headingX).toBeLessThan(500);
    expect(metrics.headingY).toBeCloseTo(130, 0);
    expect(metrics.actionsX).toBeCloseTo(metrics.headingX, 0);
    expect(metrics.actionsY).toBeCloseTo(335, 0);
    metrics.buttonHeights.forEach((height) => expect(height).toBeCloseTo(56, 0));
    metrics.buttonWidths.forEach((width) => expect(width).toBeCloseTo(320, 0));
    expect(metrics.buttonRadii).toEqual(["8px", "8px"]);
    expect(metrics.socialHref).toBe("redes-sociais/index.html");
    expect(metrics.iconPresent).toBe(true);
    expect(metrics.iconSrc).toBe(null);
    expect(metrics.iconBackground).toBe("rgb(254, 84, 2)");
    expect(metrics.iconLeft).toBeLessThan(0);
    expect(metrics.iconHeight).toBeLessThan(metrics.sectionHeight);
    expect(metrics.iconOpacity).toBe("0.5");
    expect(metrics.iconPointerEvents).toBe("none");
    expect(metrics.iconZIndex).toBe("0");
    expect(metrics.photoPresent).toBe(true);
    expect(metrics.photoSrc).toBe("imgs/home-cta-couple-v3.webp");
    expect(metrics.photoWidth).toBeCloseTo(977, 0);
    expect(metrics.photoHeight).toBeCloseTo(metrics.photoWidth * 0.75, 0);
    expect(metrics.photoTopOffset).toBeCloseTo(-52, 0);
    expect(metrics.photoBottomGap).toBeLessThan(0);
    expect(metrics.photoRightOverflow).toBeCloseTo(160, 0);
    expect(metrics.photoClip).toContain("home-cta-photo-clip");
    expect(metrics.photoClipDefinition).toBe("M.28 0H.72C.77 0 .795 .02 .82 .065L.97 .395C.99 .43 1 .465 1 .5S.99 .57 .97 .605L.82 .935C.795 .98 .77 1 .72 1H.28C.23 1 .205 .98 .18 .935L.03 .605C.01 .57 0 .535 0 .5S.01 .43 .03 .395L.18 .065C.205 .02 .23 0 .28 0Z");
    expect(metrics.badgePresent).toBe(false);
    expect(metrics.decorationPresent).toBe(false);
    expect(metrics.clipDefinitionsPresent).toBe(true);

    const headerButton = page.locator(".header-signup-btn").first();
    const socialButton = cta.locator(".home-cta-button--social");
    const routesButton = page.locator(".hb-contact-summary__action--routes");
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
        borderRadius: style.borderRadius,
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
          transition: glow.transition,
        },
      };
    };

    const headerSurface = await headerButton.evaluate(readSurface);
    const socialSurface = await socialButton.evaluate(readSurface);
    const routesSurface = await routesButton.evaluate(readSurface);
    expect(socialSurface).toMatchObject({
      display: "flex",
      boxSizing: "border-box",
      borderRadius: "8px",
      color: "rgb(255, 255, 255)",
      fontSize: "16px",
      fontWeight: "500",
      boxShadow: "none",
      transition: "none",
      transform: "none",
      overflow: "hidden",
    });
    expect(Number.parseFloat(socialSurface.height)).toBeCloseTo(56, 0);
    expect(socialSurface.border).toContain("0px");
    expect(routesSurface).toMatchObject({
      display: headerSurface.display,
      boxSizing: headerSurface.boxSizing,
      height: headerSurface.height,
      minHeight: headerSurface.minHeight,
      borderRadius: headerSurface.borderRadius,
      color: "rgb(0, 0, 0)",
      fontSize: headerSurface.fontSize,
      fontWeight: "400",
      lineHeight: headerSurface.lineHeight,
      gap: headerSurface.gap,
      boxShadow: "none",
      transition: "none",
      transform: "none",
      position: headerSurface.position,
      isolation: headerSurface.isolation,
      overflow: headerSurface.overflow,
    });
    expect(routesSurface.border).toContain("2px");
    expect(await routesButton.getAttribute("href")).toContain("maps/dir");

    const routesVisual = await routesButton.evaluate((element) => {
      const style = getComputedStyle(element);
      const image = getComputedStyle(element, "::before");
      return {
        backgroundImage: style.backgroundImage,
        imageBackgroundImage: image.backgroundImage,
        imageBackgroundSize: image.backgroundSize,
      };
    });
    expect(routesVisual.backgroundImage).toContain("conic-gradient");
    expect(routesVisual.imageBackgroundImage).toContain("map-button.webp");
    expect(routesVisual.imageBackgroundSize).toContain("cover");

    const socialBackground = await socialButton.evaluate((element) => {
      const style = getComputedStyle(element);
      return { backgroundColor: style.backgroundColor, backgroundImage: style.backgroundImage };
    });
    await socialButton.hover();
    const socialHover = await socialButton.evaluate((element) => ({
      backgroundColor: getComputedStyle(element).backgroundColor,
      backgroundImage: getComputedStyle(element).backgroundImage,
      border: getComputedStyle(element).border,
      glowDisplay: getComputedStyle(element, "::after").display,
      glowOpacity: getComputedStyle(element, "::after").opacity,
      glowTransition: getComputedStyle(element, "::after").transition,
      boxShadow: getComputedStyle(element).boxShadow,
      pointerX: element.style.getPropertyValue("--plan-hover-x"),
      pointerY: element.style.getPropertyValue("--plan-hover-y"),
      transform: getComputedStyle(element).transform,
      transition: getComputedStyle(element).transition,
    }));

    expect(socialBackground.backgroundColor).toBe("rgb(225, 48, 108)");
    expect(socialBackground.backgroundImage).toBe("none");
    expect(socialHover.backgroundColor).toBe("rgb(240, 79, 125)");
    expect(socialHover.backgroundImage).toBe("none");
    expect(socialHover.border).toContain("0px");
    expect(socialHover.boxShadow).toBe("none");
    expect(socialHover.glowDisplay).toBe("none");
    expect(socialHover.glowOpacity).toBe("0");
    expect(socialHover.glowTransition).toBe("none");
    expect(socialHover.pointerX).toBe("");
    expect(socialHover.pointerY).toBe("");
    expect(socialHover.transform).toBe("none");
    expect(socialHover.transition).toBe("none");

    await routesButton.hover();
    await page.waitForTimeout(220);
    const routesHover = await routesButton.evaluate((element) => ({
      border: getComputedStyle(element).border,
      boxShadow: getComputedStyle(element).boxShadow,
      overlayBackground: getComputedStyle(element, "::after").backgroundColor,
      overlayOpacity: getComputedStyle(element, "::after").opacity,
      overlayTransition: getComputedStyle(element, "::after").transition,
      pointerX: element.style.getPropertyValue("--plan-hover-x"),
      pointerY: element.style.getPropertyValue("--plan-hover-y"),
      imageTransform: getComputedStyle(element, "::before").transform,
      transform: getComputedStyle(element).transform,
    }));

    expect(routesHover.border).toContain("2px");
    expect(routesHover.boxShadow).toBe("none");
    expect(routesHover.overlayBackground).toBe("rgba(0, 0, 0, 0.12)");
    expect(routesHover.overlayOpacity).toBe("1");
    expect(routesHover.overlayTransition).toBe("none");
    expect(routesHover.pointerX).toBe("");
    expect(routesHover.pointerY).toBe("");
    expect(routesHover.imageTransform).toBe("none");
    expect(routesHover.transform).toBe("none");
  });

  test("preenche o botão de rotas sem faixas vazias", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const routesButton = page.locator(".hb-contact-summary__action--routes");
    expect(await routesButton.evaluate((element) => getComputedStyle(element).boxShadow)).toBe("none");
    await routesButton.hover();
    expect(await routesButton.evaluate((element) => getComputedStyle(element).boxShadow)).toBe("none");

    const buttonBox = await routesButton.boundingBox();
    await page.mouse.move(buttonBox.x + buttonBox.width / 2, buttonBox.y + buttonBox.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(140);
    const pressedStyles = await routesButton.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        boxShadow: style.boxShadow,
        translate: style.translate,
        scale: style.scale,
      };
    });
    await page.mouse.up();

    expect(pressedStyles.boxShadow).toBe("none");
    expect(pressedStyles.translate).toBe("none");
    expect(Number.parseFloat(pressedStyles.scale)).toBeCloseTo(0.98, 2);

    const imageStyles = await routesButton.evaluate((element) => {
      const image = getComputedStyle(element, "::before");
      return {
        top: image.top,
        bottom: image.bottom,
        backgroundSize: image.backgroundSize,
      };
    });

    expect(imageStyles.top).toBe("0px");
    expect(imageStyles.bottom).toBe("0px");
    expect(imageStyles.backgroundSize).toContain("cover");
  });

  test("empilha a CTA com foto, respiro e botões no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const cta = page.locator(".hb-home-cta");
    await cta.scrollIntoViewIfNeeded();
    const metrics = await cta.evaluate((element) => {
      const icon = element.querySelector(".home-cta-wall-icon");
      const photo = element.querySelector(".home-cta-photo");
      const buttons = Array.from(element.querySelectorAll(".home-cta-button"));
      const badge = element.querySelector(".home-cta-photo__badge");
      const decoration = element.querySelector(".home-cta-decoration");
      const sectionRect = element.getBoundingClientRect();
      const iconRect = icon?.getBoundingClientRect();
      const photoRect = photo?.getBoundingClientRect();

      return {
        iconLeft: iconRect?.left,
        iconHeight: iconRect?.height,
        iconDisplay: icon ? getComputedStyle(icon).display : null,
        sectionHeight: sectionRect.height,
        photoWidth: photoRect?.width,
        photoHeight: photoRect?.height,
        photoTopOffset: photoRect ? photoRect.top - sectionRect.top : null,
        photoRightOverflow: photoRect ? photoRect.right - sectionRect.right : null,
        photoClip: photo ? getComputedStyle(photo).clipPath : null,
        photoPosition: photo ? getComputedStyle(photo).position : null,
        buttonWidths: buttons.map((button) => button.getBoundingClientRect().width),
        buttonHeights: buttons.map((button) => button.getBoundingClientRect().height),
        actionsDisplay: getComputedStyle(element.querySelector(".home-cta-actions")).display,
        badgePresent: Boolean(badge),
        decorationPresent: Boolean(decoration),
        scrollWidth: document.documentElement.scrollWidth,
      };
    });

    expect(metrics.iconDisplay).toBe("none");
    expect(metrics.iconHeight).toBe(0);
    expect(metrics.photoWidth).toBeCloseTo(358, 0);
    expect(metrics.photoHeight).toBeCloseTo(358, 0);
    expect(metrics.photoTopOffset).toBeCloseTo(24, 0);
    expect(metrics.photoRightOverflow).toBeCloseTo(-16, 0);
    expect(metrics.photoClip).toBe("none");
    expect(metrics.photoPosition).toBe("relative");
    expect(metrics.actionsDisplay).toBe("grid");
    metrics.buttonWidths.forEach((width) => expect(width).toBeCloseTo(358, 0));
    expect(metrics.buttonHeights).toEqual([56, 56]);
    expect(metrics.sectionHeight).toBeGreaterThan(620);
    expect(metrics.badgePresent).toBe(false);
    expect(metrics.decorationPresent).toBe(false);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(390);
  });

  test("usa o botão do Instagram sem glow guiado pelo mouse", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const button = page.locator(".home-page .home-cta-button--social");
    await button.scrollIntoViewIfNeeded();
    await expect(button).toHaveText("Nossas redes sociais");
    await expect(button).toHaveAttribute("href", "redes-sociais/index.html");

    const base = await button.evaluate((element) => ({
      backgroundColor: getComputedStyle(element).backgroundColor,
      backgroundImage: getComputedStyle(element).backgroundImage,
      borderTopWidth: getComputedStyle(element).borderTopWidth,
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height,
      iconCircles: element.querySelectorAll("svg circle").length,
      iconStroke: getComputedStyle(element.querySelector("svg")).stroke
    }));

    expect(base.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(base.backgroundImage).toContain("linear-gradient");
    expect(base.backgroundImage).toContain("rgb(131, 58, 180)");
    expect(base.backgroundImage).toContain("rgb(225, 48, 108)");
    expect(base.backgroundImage).toContain("rgb(247, 119, 55)");
    expect(base.borderTopWidth).toBe("0px");
    expect(base.width).toBeCloseTo(320, 0);
    expect(base.height).toBeCloseTo(56, 0);
    expect(base.iconCircles).toBe(1);
    expect(base.iconStroke).toBe("rgb(255, 255, 255)");

    await button.hover();
    const hover = await button.evaluate((element) => ({
      backgroundColor: getComputedStyle(element).backgroundColor,
      backgroundImage: getComputedStyle(element).backgroundImage,
      glowDisplay: getComputedStyle(element, "::after").display,
      glowOpacity: getComputedStyle(element, "::after").opacity,
      pointerX: element.style.getPropertyValue("--plan-hover-x"),
      pointerY: element.style.getPropertyValue("--plan-hover-y")
    }));

    expect(hover.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(hover.backgroundImage).toContain("linear-gradient");
    expect(hover.glowDisplay).toBe("none");
    expect(hover.glowOpacity).toBe("0");
    expect(hover.pointerX).toBe("");
    expect(hover.pointerY).toBe("");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const mobileButton = page.locator(".home-page .home-cta-button--social");
    await mobileButton.scrollIntoViewIfNeeded();
    await expect(mobileButton).toHaveCSS("width", "358px");
    await expect(mobileButton).toHaveCSS("height", "56px");
  });

  test("amplia o botão de seleção de plano no hover em telas grandes", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.reload();

    const button = page.locator("[data-js-plan-subscribe]").first();
    await button.scrollIntoViewIfNeeded();
    const before = await button.boundingBox();
    expect(before).not.toBeNull();

    await button.hover();
    await page.waitForTimeout(220);
    const after = await button.boundingBox();
    expect(after).not.toBeNull();
    expect(after.width).toBeGreaterThan(before.width * 1.03);
    expect(after.height).toBeGreaterThan(before.height * 1.03);
  });
});

test.describe("animação da Central de Ajuda", () => {
  test("usa a mesma abertura e fechamento em todos os cards", async ({ page }) => {
    await page.goto("/central-de-ajuda/");

    const questions = page.locator(".help-question");
    await expect(questions).not.toHaveCount(0);

    const transitionDurations = await questions.locator(".help-answer").evaluateAll((answers) => {
      return Array.from(new Set(answers.map((answer) => window.getComputedStyle(answer).transitionDuration)));
    });
    expect(transitionDurations).toEqual(["0.42s"]);

    const question = questions.first();
    await question.locator("summary").click();
    await expect(question).toHaveAttribute("open", "");
    await question.locator("summary").click();
    await expect(question).not.toHaveAttribute("open", "");
  });

  test("revela novos cards sem onda de glow", async ({ page }) => {
    await page.goto("/central-de-ajuda/");

    const questions = page.locator(".help-question");
    const seeMore = page.locator("#help-see-more-btn");
    await expect(seeMore).toBeVisible();

    const initiallyVisible = await page.locator(".help-question:not([hidden])").count();
    const initialTotal = await questions.count();
    await seeMore.click();
    await expect(page.locator("#help-see-less-btn")).toBeVisible();

    const revealing = page.locator(".help-question.is-help-question-revealing");
    await expect(revealing).not.toHaveCount(0);

    const revealMetrics = await page.evaluate((initiallyVisible) => {
      const oldQuestion = document.querySelector(".help-question:not(.is-help-question-revealing)");
      const newQuestion = document.querySelector(".help-question.is-help-question-revealing");
      return {
        initiallyVisible,
        newCardCount: document.querySelectorAll(".help-question.is-help-question-revealing").length,
        oldCardHasRevealClass: Boolean(oldQuestion?.classList.contains("is-help-question-revealing")),
        waveAnimationName: newQuestion ? getComputedStyle(newQuestion, "::after").animationName : null,
      };
    }, initiallyVisible);

    expect(revealMetrics.newCardCount).toBeGreaterThan(0);
    expect(revealMetrics.newCardCount).toBeLessThanOrEqual(10);
    expect(revealMetrics.initiallyVisible).toBe(10);
    expect(revealMetrics.oldCardHasRevealClass).toBe(false);
    expect(revealMetrics.waveAnimationName).toBe("none");

    await page.waitForTimeout(1700);
    await expect(revealing).toHaveCount(0);
    await expect(questions).toHaveCount(initialTotal);
  });

  test("aplica a superficie verde aos CTAs principais de WhatsApp", async ({ page }) => {
    await page.goto("/central-de-ajuda/");

    const whatsapp = page.locator(".help-channel-link--whatsapp");
    const maps = page.locator(".help-channel-link--maps");
    const headerWhatsapp = page.locator(".search-action-btn--whatsapp");
    const menuWhatsapp = page.locator(".nav-dropdown a:has(.nav-dropdown__icon--whatsapp)");
    const whatsappUrl = new URL(await whatsapp.getAttribute("href"));
    expect(whatsappUrl.searchParams.has("text")).toBe(false);

    const readStyle = async (locator) => locator.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        backgroundColor: style.backgroundColor,
        color: style.color,
        borderTopWidth: style.borderTopWidth,
        outlineStyle: style.outlineStyle,
        boxShadow: style.boxShadow,
        transitionDuration: style.transitionDuration,
        transform: style.transform,
      };
    });

    for (const locator of [whatsapp, headerWhatsapp, menuWhatsapp]) {
      const style = await readStyle(locator);
      expect(style).toMatchObject({
        backgroundColor: "rgb(15, 202, 105)",
        color: "rgb(255, 255, 255)",
        borderTopWidth: "0px",
        outlineStyle: "none",
        boxShadow: "none",
        transform: "none",
      });
      expect(style.transitionDuration.split(",").every((duration) => Number.parseFloat(duration) === 0)).toBe(true);
    }

    await whatsapp.hover();
    expect((await readStyle(whatsapp)).backgroundColor).toBe("rgb(22, 217, 120)");
    expect((await readStyle(whatsapp)).color).toBe("rgb(255, 255, 255)");
    await maps.hover();
    expect((await readStyle(maps)).boxShadow).toBe("none");
  });

  test("mostra o botão de endereço na pergunta sobre a sede", async ({ page }) => {
    await page.goto("/central-de-ajuda/");

    const question = page.locator("#endereco-hbnets");
    const seeMore = page.locator("#help-see-more-btn");
    for (let attempt = 0; attempt < 10 && !(await question.isVisible()); attempt += 1) {
      if (!(await seeMore.isVisible())) {
        break;
      }
      await seeMore.click();
    }
    await expect(question).toBeVisible();
    await question.locator("summary").click();

    const mapsButton = question.locator(".help-maps-btn");
    await expect(mapsButton).toHaveCount(1);
    await expect(mapsButton).toHaveText("Ver no Google Maps");
    await expect(mapsButton.locator("svg")).toHaveCount(1);
    await expect(mapsButton).toHaveAttribute("href", /google\.com\/maps/);

    const surface = await mapsButton.evaluate((element) => {
      const style = getComputedStyle(element);
      const image = getComputedStyle(element, "::before");
      return {
        borderTopWidth: style.borderTopWidth,
        borderRadius: style.borderRadius,
        boxShadow: style.boxShadow,
        fontWeight: style.fontWeight,
        imageBackground: image.backgroundImage,
      };
    });

    expect(surface.borderTopWidth).toBe("2px");
    expect(surface.borderRadius).toBe("8px");
    expect(surface.boxShadow).toBe("none");
    expect(surface.fontWeight).toBe("400");
    expect(surface.imageBackground).toContain("map-button.webp");
  });

  test("mostra uma seta diagonal no botão Ver rotas", async ({ page }) => {
    await page.goto("/central-de-ajuda/");

    const routesButton = page.locator(".help-channel-link--maps").first();
    const arrow = routesButton.locator(".help-channel-link__arrow");
    await expect(routesButton).toHaveText("Ver rotas");
    await expect(arrow).toHaveCount(1);
    await expect(arrow).toHaveAttribute("aria-hidden", "true");
    await expect(arrow.locator("path")).toHaveCount(2);
  });

  test("usa a estética do Instagram no botão de currículo", async ({ page }) => {
    await page.goto("/central-de-ajuda/");

    const question = page.locator("#faq-enviar-curriculo");
    const seeMore = page.locator("#help-see-more-btn");
    for (let attempt = 0; attempt < 10 && !(await question.isVisible()); attempt += 1) {
      if (!(await seeMore.isVisible())) {
        break;
      }
      await seeMore.click();
    }
    await expect(question).toBeVisible();
    await question.locator("summary").click();

    const instagramButton = question.locator(".help-instagram-btn");
    await expect(instagramButton).toHaveCount(1);
    await expect(instagramButton).toHaveText("Instagram");
    await expect(instagramButton).not.toContainText("@");
    await expect(instagramButton.locator("svg")).toHaveCount(1);
    await expect(instagramButton.locator("svg").locator("path")).toHaveCount(0);

    const surface = await instagramButton.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        backgroundImage: style.backgroundImage,
        color: style.color,
        fontWeight: style.fontWeight,
        boxShadow: style.boxShadow,
        transform: style.transform,
      };
    });

    expect(surface.backgroundImage).toContain("linear-gradient");
    expect(surface.color).toBe("rgb(255, 255, 255)");
    expect(surface.fontWeight).toBe("400");
    expect(surface.boxShadow).toBe("none");
    expect(surface.transform).toBe("none");
  });

  test("diminui os controles proporcionalmente enquanto o clique esta pressionado", async ({ page }) => {
    const pressAndRead = async (locator) => {
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      expect(box).not.toBeNull();
      if (!box) {
        throw new Error("Controle sem dimensoes para testar a pressao");
      }

      await page.mouse.move(box.x + (box.width / 2), box.y + (box.height / 2));
      await page.mouse.down();
      await page.waitForTimeout(180);
      const readPressStyle = () => locator.evaluate((element) => {
        const style = getComputedStyle(element);
        const origin = style.transformOrigin.split(/\s+/).map((value) => Number.parseFloat(value));
        return {
          translateY: Number.parseFloat(style.translate.split(/\s+/).at(-1)),
          scale: Number.parseFloat(style.scale),
          translate: style.translate,
          scaleValue: style.scale,
          boxShadow: style.boxShadow,
          transitionDuration: style.transitionDuration,
          animationName: style.animationName,
          animationDuration: style.animationDuration,
          originX: origin[0],
          originY: origin[1],
          width: Number.parseFloat(style.width),
          height: Number.parseFloat(style.height),
        };
      });
      const pressedStyle = await readPressStyle();
      await page.mouse.up();
      return { pressedStyle, releasedStyle: await readPressStyle() };
    };

    const preventNavigation = () => page.evaluate(() => {
      document.addEventListener("click", (event) => event.preventDefault(), true);
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await preventNavigation();

    const homeTarget = page.locator(".hb-plan__subscribe-btn").first();
    await expect(homeTarget).toBeVisible();
    const homePress = await pressAndRead(homeTarget);
    expect(homePress.pressedStyle.translate).toBe("none");
    expect(homePress.pressedStyle.scale).toBeCloseTo(0.98, 2);
    expect(homePress.pressedStyle.boxShadow).not.toContain("inset");
    expect(homePress.pressedStyle.animationName).toBe("hb-control-press-in");
    expect(homePress.pressedStyle.animationDuration).toContain("0.16s");
    expect(homePress.pressedStyle.originX).toBeCloseTo(homePress.pressedStyle.width / 2, 1);
    expect(homePress.pressedStyle.originY).toBeCloseTo(homePress.pressedStyle.height / 2, 1);
    expect(homePress.releasedStyle.translate).toBe("none");
    expect(homePress.releasedStyle.scaleValue).toBe("none");
    expect(homePress.releasedStyle.animationName).toBe("none");

    await page.goto("/");
    await preventNavigation();

    const headerTarget = page.locator(".header-signup-btn").first();
    await expect(headerTarget).toBeVisible();
    const headerPress = await pressAndRead(headerTarget);
    expect(headerPress.pressedStyle.translate).toBe("none");
    expect(headerPress.pressedStyle.scale).toBeCloseTo(0.98, 2);
    expect(headerPress.pressedStyle.boxShadow).not.toContain("inset");
    expect(headerPress.pressedStyle.animationName).toBe("hb-control-press-in");
    expect(headerPress.pressedStyle.originX).toBeCloseTo(headerPress.pressedStyle.width / 2, 1);
    expect(headerPress.pressedStyle.originY).toBeCloseTo(headerPress.pressedStyle.height / 2, 1);
    expect(headerPress.releasedStyle.translate).toBe("none");
    expect(headerPress.releasedStyle.scaleValue).toBe("none");
    expect(headerPress.releasedStyle.animationName).toBe("none");

    await page.goto("/");
    await page.locator('[data-js-carousel-dot][data-to="2"]').click();
    await expect(page.locator('.hero-slide[data-index="2"]')).toHaveClass(/is-active/);
    await preventNavigation();

    const heroTarget = page.locator('.hero-slide.is-active .hero-slide__btn--primary');
    await expect(heroTarget).toBeVisible();
    const heroPress = await pressAndRead(heroTarget);
    expect(heroPress.pressedStyle.translate).toBe("none");
    expect(heroPress.pressedStyle.scale).toBeCloseTo(0.98, 2);
    expect(heroPress.pressedStyle.animationName).toBe("hb-control-press-in");
    expect(heroPress.pressedStyle.animationDuration).toContain("0.16s");
    expect(heroPress.pressedStyle.originX).toBeCloseTo(heroPress.pressedStyle.width / 2, 1);
    expect(heroPress.pressedStyle.originY).toBeCloseTo(heroPress.pressedStyle.height / 2, 1);
    expect(heroPress.releasedStyle.scaleValue).toBe("none");
    expect(heroPress.releasedStyle.animationName).toBe("none");

    await page.goto("/central-de-ajuda/");
    await preventNavigation();

    const answerWhatsapp = page.locator(".help-whatsapp-btn");
    const answerMaps = page.locator('.help-maps-btn[href*="google.com/maps"]');
    await expect(answerWhatsapp).not.toHaveCount(0);
    await expect(answerMaps).not.toHaveCount(0);

    for (const target of [
      page.locator(".help-channel-link--whatsapp").first(),
      page.locator(".help-channel-link--maps").first(),
    ]) {
      await expect(target).toBeVisible();
      const press = await pressAndRead(target);
      expect(press.pressedStyle.translate).toBe("none");
      expect(press.pressedStyle.scale).toBeCloseTo(0.98, 2);
      expect(press.pressedStyle.boxShadow).not.toContain("inset");
      expect(press.pressedStyle.animationName).toBe("hb-control-press-in");
      expect(press.pressedStyle.animationDuration).toContain("0.16s");
      expect(press.pressedStyle.originX).toBeCloseTo(press.pressedStyle.width / 2, 1);
      expect(press.pressedStyle.originY).toBeCloseTo(press.pressedStyle.height / 2, 1);
      expect(press.releasedStyle.translate).toBe("none");
      expect(press.releasedStyle.scaleValue).toBe("none");
      expect(press.releasedStyle.animationName).toBe("none");
    }
  });

  test("mantém o botão do WhatsApp com texto regular", async ({ page }) => {
    const viewports = [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto("/central-de-ajuda/");

      const label = page.locator(".help-channel-link--whatsapp .help-channel-link__label");
      await expect(label).toBeVisible();
      await expect(label).toHaveText("Iniciar conversa");
      await expect(label).toHaveCSS("font-weight", "400");
    }
  });

  test("mantém o QR Code sem bordas arredondadas", async ({ page }) => {
    const viewports = [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto("/central-de-ajuda/");

      await expect(page.locator(".help-channel-qr")).toHaveCSS("border-radius", "0px");
      await expect(page.locator(".help-channel-qr img")).toHaveCSS("border-radius", "0px");
    }
  });

  test("mantém a CTA final de WhatsApp preenchida no tema claro", async ({ page }) => {
    await page.goto("/");

    const whatsapp = page.locator(".home-page .home-cta-button--whatsapp");
    const style = await whatsapp.evaluate((element) => {
      const computed = getComputedStyle(element);
      const icon = element.querySelector("svg");
      return {
        backgroundColor: computed.backgroundColor,
        color: computed.color,
        borderTopWidth: computed.borderTopWidth,
        outlineStyle: computed.outlineStyle,
        boxShadow: computed.boxShadow,
        iconColor: icon ? getComputedStyle(icon).color : "",
        iconFill: icon ? getComputedStyle(icon).fill : "",
      };
    });

    expect(style).toEqual({
      backgroundColor: "rgb(15, 202, 105)",
      color: "rgb(255, 255, 255)",
      borderTopWidth: "0px",
      outlineStyle: "none",
      boxShadow: "none",
      iconColor: "rgb(255, 255, 255)",
      iconFill: "rgb(255, 255, 255)",
    });

    await whatsapp.hover();
    await expect(whatsapp).toHaveCSS("background-color", "rgb(22, 217, 120)");
  });

  test("remove a fresta entre o card e o mapa de contato", async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 700 });
    await page.goto("/");

    const metrics = await page.locator("#contato").evaluate((element) => {
      const summary = element.querySelector(".hb-contact-summary");
      const map = element.querySelector(".hb-contact-map");
      const iframe = element.querySelector(".hb-contact-map iframe");
      const after = getComputedStyle(summary, "::after");

      return {
        summaryBorder: getComputedStyle(summary).border,
        mapBorder: getComputedStyle(map).border,
        iframeBorder: getComputedStyle(iframe).border,
        summaryOutline: getComputedStyle(summary).outline,
        afterRight: after.right,
        afterClip: after.clipPath,
      };
    });

    expect(metrics.summaryBorder).toContain("0px");
    expect(metrics.mapBorder).toContain("0px");
    expect(metrics.iframeBorder).toContain("0px");
    expect(metrics.summaryOutline).toContain("none");
    expect(metrics.afterRight).toBe("-71px");
    expect(metrics.afterClip).toContain("path(");
  });

  test("mantém pretos os dois ícones de cópia do cartão do WhatsApp", async ({ page }) => {
    await page.goto("/central-de-ajuda/");

    const copyButtons = page.locator(".help-channel-card--whatsapp .copy-button");
    await expect(copyButtons).toHaveCount(2);

    const initialColors = await copyButtons.evaluateAll((buttons) => buttons.map((button) => getComputedStyle(button).color));
    expect(initialColors).toEqual(["rgb(23, 20, 28)", "rgb(23, 20, 28)"]);

    await copyButtons.first().click();
    await expect(copyButtons.first()).toHaveClass(/is-copied/);

    const copiedColor = await copyButtons.first().evaluate((button) => getComputedStyle(button).color);
    expect(copiedColor).toBe("rgb(23, 20, 28)");
  });
});

test("mantém a faixa superior da cobertura no tema claro", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".hb-coverage-form__card")).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("remove completamente as barrinhas de posição e preserva a sombra dos cards", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const readPlanGeometry = () => page.locator("#planos").evaluate((element) => {
    const nav = element.querySelector(".hb-plan-mobile-nav");
    const grid = element.querySelector(".hb-plan-grid");
    const card = element.querySelector(".hb-plan");
    const gridStyle = grid ? getComputedStyle(grid) : null;
    const gridRect = grid?.getBoundingClientRect();
    const cardRect = card?.getBoundingClientRect();
    return {
      navDisplay: nav ? getComputedStyle(nav).display : null,
      positionIndicatorCount: element.querySelectorAll(
        ".hb-plan-mobile-nav__dots, .hb-plan-mobile-nav__dot, [data-js-plan-dots], [data-js-plan-dot]"
      ).length,
      gridPaddingBottom: gridStyle?.paddingBottom,
      shadowSpace: gridRect && cardRect ? gridRect.bottom - cardRect.bottom : null,
    };
  });

  const light = await readPlanGeometry();

  for (const metrics of [light]) {
    expect(metrics.navDisplay).toBe("none");
    expect(metrics.positionIndicatorCount).toBe(0);
    expect(metrics.gridPaddingBottom).toBe("34px");
    expect(metrics.shadowSpace).toBeGreaterThanOrEqual(32);
    expect(metrics.shadowSpace).toBeLessThanOrEqual(36);
  }
});

test("alterna as cores das superficies principais da home", async ({ page }) => {
  await page.goto("/");

  const readSurfaces = () => page.evaluate(() => [
    ["#hero-slider", getComputedStyle(document.querySelector("#hero-slider")).backgroundColor],
    [".hb-proof-strip", getComputedStyle(document.querySelector(".hb-proof-strip")).backgroundColor],
    ["#planos", getComputedStyle(document.querySelector("#planos")).backgroundColor],
    ["#cobertura", getComputedStyle(document.querySelector("#cobertura")).backgroundColor],
    ["#por-que-escolher", getComputedStyle(document.querySelector("#por-que-escolher")).backgroundColor],
    ["#avaliacoes", getComputedStyle(document.querySelector("#avaliacoes")).backgroundColor],
    ["#praticidade", getComputedStyle(document.querySelector("#praticidade")).backgroundColor],
    ["#aplicativo", getComputedStyle(document.querySelector("#aplicativo")).backgroundColor],
    ["#duvidas", getComputedStyle(document.querySelector("#duvidas")).backgroundColor],
    [".hb-home-cta", getComputedStyle(document.querySelector(".hb-home-cta")).backgroundColor],
    ["#contato", getComputedStyle(document.querySelector("#contato")).backgroundColor]
  ]);

  const light = await readSurfaces();
  expect(light.map(([, color]) => color)).toEqual([
    "rgb(246, 246, 246)",
    "rgb(236, 238, 241)",
    "rgb(246, 246, 246)",
    "rgb(236, 238, 241)",
    "rgb(246, 246, 246)",
    "rgb(236, 238, 241)",
    "rgb(246, 246, 246)",
    "rgb(236, 238, 241)",
    "rgb(246, 246, 246)",
    "rgb(236, 238, 241)",
    "rgb(246, 246, 246)"
  ]);

});

test("remove a linha entre os indicadores e os planos", async ({ page }) => {
  await page.goto("/");

  const readBorders = () => page.evaluate(() => {
    const proof = document.querySelector(".hb-proof-strip");
    const styles = getComputedStyle(proof);

    return {
      bottomStyle: styles.borderBottomStyle,
      bottomWidth: styles.borderBottomWidth
    };
  });

  await expect.poll(readBorders).toEqual({
    bottomStyle: "none",
    bottomWidth: "0px"
  });
});

test.describe("rodapé semântico", () => {
  for (const route of routes) {
    test(route, async ({ page }) => {
      await page.goto(route);
      const footer = page.locator("footer.site-footer");

      await expect(footer).toHaveCount(1);
      await expect(footer.locator("nav[aria-labelledby]")).toHaveCount(4);
      await expect(footer.locator("address.footer-contact")).toHaveCount(1);
      await expect(footer.locator("section.footer-plans, section.footer-links, section.footer-socials, section.footer-contact")).toHaveCount(0);
    });
  }
});

test("muda a cor dos links textuais do rodapé sem transição", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const textLinks = page.locator(
    ".site-footer .footer-plans > a, " +
    ".site-footer .footer-links > a, " +
    ".site-footer .footer-contact a, " +
    ".site-footer .footer-bottom__legal a"
  );
  const transitionDurations = await textLinks.evaluateAll((elements) => {
    return elements.flatMap((element) => getComputedStyle(element).transitionDuration.split(","));
  });

  expect(transitionDurations.length).toBeGreaterThan(0);
  expect(transitionDurations.every((duration) => Number.parseFloat(duration) === 0)).toBe(true);

  for (const selector of [
    ".site-footer .footer-plans > a",
    ".site-footer .footer-contact a",
    ".site-footer .footer-bottom__legal a"
  ]) {
    const link = page.locator(selector).first();
    await link.scrollIntoViewIfNeeded();
    const normalColor = await link.evaluate((element) => getComputedStyle(element).color);

    await link.hover();
    await expect.poll(() => link.evaluate((element) => getComputedStyle(element).color)).toBe("rgb(255, 255, 255)");

    await page.mouse.move(0, 0);
    await expect.poll(() => link.evaluate((element) => getComputedStyle(element).color)).toBe(normalColor);
  }
});

test("mantém verdes todos os ícones de cópia do rodapé", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/");

    const copyButtons = page.locator(".site-footer .copy-button");
    await expect(copyButtons).toHaveCount(4);

    for (let index = 0; index < await copyButtons.count(); index += 1) {
      const copyButton = copyButtons.nth(index);
      await copyButton.scrollIntoViewIfNeeded();
      await copyButton.click();
      await expect(copyButton).toHaveClass(/is-copied/);
      await expect.poll(() => copyButton.evaluate((button) => ({
        buttonColor: getComputedStyle(button).color,
        iconColor: getComputedStyle(button.querySelector("svg")).color,
      }))).toEqual({
        buttonColor: "rgb(128, 240, 174)",
        iconColor: "rgb(128, 240, 174)",
      });
      await page.mouse.move(0, 0);
    }
});

test("mantém colados e alinhados os links de atendimento", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const links = page.locator(
    ".site-footer .footer-contact__phone-number, " +
    ".site-footer .footer-contact > a"
  );
  await expect(links).toHaveCount(3);

  const boxes = await links.evaluateAll((elements) => elements.map((element) => {
    const box = element.getBoundingClientRect();
    return {
      left: box.left,
      top: box.top,
      bottom: box.bottom,
    };
  }));
  const navigationBoxes = await page.locator(".site-footer .footer-links > a").evaluateAll((elements) => elements.map((element) => {
    const box = element.getBoundingClientRect();
    return {
      top: box.top,
      bottom: box.bottom,
    };
  }));

  expect(boxes.map((box) => Math.round(box.left))).toEqual([20, 20, 20]);
  const contactGaps = [
    boxes[1].top - boxes[0].bottom,
    boxes[2].top - boxes[1].bottom,
  ];
  const navigationGaps = [
    navigationBoxes[1].top - navigationBoxes[0].bottom,
    navigationBoxes[2].top - navigationBoxes[1].bottom,
  ];
  expect(contactGaps.map((gap) => Math.round(gap * 10) / 10)).toEqual(
    navigationGaps.map((gap) => Math.round(gap * 10) / 10)
  );
});

test("mantém as subheadlines principais com tamanho e peso consistentes", async ({ page }) => {
  test.setTimeout(60_000);

  for (const viewport of [
    { width: 1440, height: 900, expectedSize: "18px" },
    { width: 390, height: 844, expectedSize: "16px" }
  ]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    const metrics = [];

    for (const target of sectionSubheadlineTargets) {
      await page.goto(target.route);
      const routeMetrics = await page.evaluate((selectors) => {
        return selectors.flatMap((selector) => Array.from(document.querySelectorAll(selector)).map((element) => {
          const style = getComputedStyle(element);
          return {
            selector,
            fontSize: style.fontSize,
            fontWeight: style.fontWeight,
            text: element.textContent.trim()
          };
        }));
      }, target.selectors);
      metrics.push(...routeMetrics);
    }

    expect(metrics.length).toBeGreaterThan(0);
    expect(new Set(metrics.map((item) => item.fontSize))).toEqual(new Set([viewport.expectedSize]));
    expect(new Set(metrics.map((item) => item.fontWeight))).toEqual(new Set(["400"]));
  }
});
