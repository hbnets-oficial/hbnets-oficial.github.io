const { expect, test } = require("@playwright/test");

test.describe("planos", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("usa os componentes e hooks compartilhados", async ({ page }) => {
    const cards = page.locator("[data-js-plan]");
    const internetPlans = cards.filter({ has: page.locator("[data-js-plan-subscribe]") });

    await expect(cards).toHaveCount(5);
    await expect(internetPlans).toHaveCount(5);

    for (let index = 0; index < 5; index += 1) {
      const card = internetPlans.nth(index);
      await expect(card).toHaveClass(/\bhb-card\b/);
      await expect(card.locator("[data-js-plan-subscribe]")).toHaveClass(/\bhb-button\b/);
    }
  });

  test("mostra as categorias acima da velocidade dos planos", async ({ page }) => {
    const summaryFaces = page.locator(".hb-plan__face--summary");

    const planNames = await summaryFaces.locator(".hb-plan__name").allTextContents();
    expect(planNames.map((text) => text.replace(/\s+/g, " ").trim())).toEqual([
      "Básico",
      "Básico+",
      "Home",
      "Ultra",
      "Máximo"
    ]);

    const speedTexts = await summaryFaces.locator(".hb-plan__speed").allTextContents();
    expect(speedTexts.map((text) => text.replace(/\s+/g, " ").trim())).toEqual([
      "50 MEGA",
      "150 MEGA",
      "250 MEGA",
      "350 MEGA",
      "650 MEGA"
    ]);
  });

  test("acrescenta a pergunta ao selecionar qualquer plano", async ({ page }) => {
    const messages = await page.locator("[data-js-plan-subscribe]").evaluateAll((buttons) => buttons.map((button) => {
      return new URL(button.href).searchParams.get("text") || "";
    }));

    expect(messages).toHaveLength(5);
    messages.forEach((message) => {
      expect(message).toContain("Poderiam me dizer mais sobre como funciona?");
    });
  });

  test("posiciona o texto mais assinado acima do plano de 250 Mega", async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const metrics = await page.locator(".hb-plan--250").evaluate((card) => {
        const badge = card.querySelector(".hb-plan__featured-badge");
        const cardRect = card.getBoundingClientRect();
        const badgeRect = badge.getBoundingClientRect();
        const style = getComputedStyle(badge);
        const textStyle = getComputedStyle(badge.querySelector(".hb-plan__featured-text"));
        return {
          badgeBottom: badgeRect.bottom,
          badgeTop: badgeRect.top,
          cardTop: cardRect.top,
          backgroundColor: style.backgroundColor,
          borderWidth: style.borderWidth,
          borderRadius: style.borderRadius,
          boxShadow: style.boxShadow,
          padding: style.padding,
          animationDuration: textStyle.animationDuration
        };
      });

      expect(metrics.cardTop - metrics.badgeTop).toBeCloseTo(24, 0);
      expect(metrics.badgeBottom - metrics.cardTop).toBeCloseTo(0, 0);
      expect(metrics.animationDuration).toBe("5.4s");
    }
  });

  test("remove o card do quiz e mostra a barra abaixo dos planos", async ({ page }) => {
    await expect(page.locator(".hb-plan-grid > [data-js-plan]")).toHaveCount(5);
    await expect(page.locator(".hb-plan--quiz, .hb-plan-quiz__content, .hb-plan-quiz__button")).toHaveCount(0);

    const bar = page.locator(".hb-plans-quiz-bar");
    await expect(bar).toHaveCount(1);
    await expect(bar.locator(".hb-plans-quiz-bar__icon")).toHaveCount(0);
    await expect(bar.locator("h3")).toHaveText("Não sabe qual plano escolher?");
    await expect(bar.locator("p")).toHaveCount(0);
    await expect(bar.locator("small")).toHaveCount(0);
    await expect(bar.locator("a")).toHaveText("Fazer o quiz");
    await expect(bar.locator("a")).toHaveAttribute("href", "quiz-plano/index.html");
    await expect(bar.locator(".hb-plans-quiz-bar__button-icon")).toHaveAttribute("src", "imgs/quiz1-header.webp");
  });

  test("mantém a headline do quiz compacta e em uma linha no desktop", async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const typography = await page.evaluate(() => {
        const quizHeadline = document.querySelector(".hb-plans-quiz-bar__copy h3");
        const coverageHeadline = document.querySelector(".hb-coverage-checker__intro h2");
        const quizStyle = getComputedStyle(quizHeadline);
        return {
          quizHeadline: parseFloat(quizStyle.fontSize),
          coverageHeadline: parseFloat(getComputedStyle(coverageHeadline).fontSize),
          quizHeight: quizHeadline.getBoundingClientRect().height,
          quizLineHeight: parseFloat(quizStyle.lineHeight)
        };
      });

      if (viewport.width >= 640) {
        expect(typography.quizHeadline).toBeLessThan(typography.coverageHeadline);
        expect(typography.quizHeight).toBeLessThanOrEqual(typography.quizLineHeight + 1);
      } else {
        expect(typography.quizHeadline).toBe(typography.coverageHeadline);
      }
    }
  });

  test("dimensiona o card do quiz como dois planos no desktop e preserva o empilhamento no celular", async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const metrics = await page.evaluate(() => {
        const grid = document.querySelector(".hb-plan-grid");
        const bar = document.querySelector(".hb-plans-quiz-bar");
        const copy = bar?.querySelector(".hb-plans-quiz-bar__copy");
        const button = bar?.querySelector("a");
        const gridRect = grid?.getBoundingClientRect();
        const barRect = bar?.getBoundingClientRect();
        const copyRect = copy?.getBoundingClientRect();
        const buttonRect = button?.getBoundingClientRect();
        const headline = bar?.querySelector("h3");
        const headlineRect = headline?.getBoundingClientRect();
        const headlineStyle = headline ? getComputedStyle(headline) : null;
        const firstPlanRect = document.querySelector(".hb-plan--150")?.getBoundingClientRect();
        const secondPlanRect = document.querySelector(".hb-plan--250")?.getBoundingClientRect();
        return {
          gap: barRect && gridRect ? barRect.top - gridRect.bottom : null,
          width: barRect?.width ?? null,
          height: barRect?.height ?? null,
          twoPlanWidth: firstPlanRect && secondPlanRect ? secondPlanRect.right - firstPlanRect.left : null,
          headlineHeight: headlineRect?.height ?? null,
          headlineLineHeight: headlineStyle ? parseFloat(headlineStyle.lineHeight) : null,
          barTop: barRect?.top ?? null,
          copyBottom: copyRect?.bottom ?? null,
          copyRight: copyRect?.right ?? null,
          buttonTop: buttonRect?.top ?? null,
          buttonLeft: buttonRect?.left ?? null,
          buttonWidth: buttonRect?.width ?? null,
          backgroundColor: bar ? getComputedStyle(bar).backgroundColor : null,
          borderRadius: bar ? getComputedStyle(bar).borderRadius : null,
          borderWidth: bar ? getComputedStyle(bar).borderWidth : null,
          copyTextAlign: copy ? getComputedStyle(copy).textAlign : null,
          buttonBackground: button ? getComputedStyle(button).backgroundColor : null,
          buttonBorderRadius: button ? getComputedStyle(button).borderRadius : null,
          buttonFontWeight: button ? getComputedStyle(button).fontWeight : null,
          paymentNoteBackground: (() => {
            const paymentNote = document.querySelector(".hb-plans-payment-note");
            return paymentNote ? getComputedStyle(paymentNote).backgroundColor : null;
          })()
        };
      });

      expect(metrics.gap).toBeGreaterThanOrEqual(viewport.width < 640 ? -16 : 12);
      expect(metrics.width).toBeGreaterThan(320);
      expect(metrics.backgroundColor).toBe("rgb(238, 240, 243)");
      expect(metrics.borderRadius).toBe("24px");
      expect(metrics.borderWidth).toBe("0px");
      expect(metrics.buttonBackground).toBe("rgb(79, 2, 160)");
      expect(metrics.buttonBorderRadius).toBe("999px");
      expect(metrics.buttonFontWeight).toBe("400");
      expect(metrics.paymentNoteBackground).toBe("rgba(0, 0, 0, 0)");

      if (viewport.width >= 640) {
        expect(metrics.width).toBeCloseTo(metrics.twoPlanWidth, 0);
        expect(metrics.height).toBeLessThan(128);
        expect(metrics.headlineHeight).toBeLessThanOrEqual(metrics.headlineLineHeight + 1);
        expect(metrics.copyTextAlign).toBe("left");
        expect(metrics.buttonLeft).toBeGreaterThan(metrics.copyRight);
        expect(metrics.buttonWidth).toBeGreaterThanOrEqual(210);
        expect(metrics.buttonTop).toBeGreaterThan(metrics.barTop);
      } else {
        expect(metrics.copyTextAlign).toBe("center");
        expect(metrics.buttonTop).toBeGreaterThan(metrics.copyBottom);
        expect(metrics.buttonWidth).toBeGreaterThan(300);
      }
    }
  });

  test("mostra um único card arredondado de quiz no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const metrics = await page.evaluate(() => {
      const grid = document.querySelector(".hb-plan-grid");
      const plan = document.querySelector(".hb-plan--150");
      const quizBar = document.querySelector(".hb-plans-quiz-bar");
      const gridRect = grid.getBoundingClientRect();
      const planRect = plan.getBoundingClientRect();
      const quizRect = quizBar.getBoundingClientRect();
      const gridStyle = getComputedStyle(grid);
      const quizStyle = getComputedStyle(quizBar);
      const quizCoverStyle = getComputedStyle(quizBar, "::before");
      return {
        gridBottom: gridRect.bottom,
        planBottom: planRect.bottom,
        gap: quizRect.top - planRect.bottom,
        paddingBottom: gridStyle.paddingBottom,
        overflowY: gridStyle.overflowY,
        quizPaddingTop: quizStyle.paddingTop,
        quizPaddingBottom: quizStyle.paddingBottom,
        quizZIndex: quizStyle.zIndex,
        coverContent: quizCoverStyle.content,
        radius: quizStyle.borderRadius
      };
    });

    expect(metrics.paddingBottom).toBe("48px");
    expect(metrics.overflowY).toBe("hidden");
    expect(metrics.gridBottom).toBeCloseTo(metrics.planBottom + 48, 0);
    expect(metrics.gap).toBeCloseTo(32, 0);
    expect(metrics.quizPaddingTop).toBe("20px");
    expect(metrics.quizPaddingBottom).toBe("20px");
    expect(metrics.quizZIndex).toBe("2");
    expect(metrics.coverContent).toBe("none");
    expect(metrics.radius).toBe("24px");
  });

  test("mantém a cor do botão do quiz no hover do celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const button = page.locator(".hb-plans-quiz-bar__button");
    const baseColor = await button.evaluate((element) => getComputedStyle(element).backgroundColor);
    await button.hover();

    await expect.poll(() => button.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(baseColor);
  });

  test("remove completamente as barrinhas de posição dos planos", async ({ page }) => {
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 1440, height: 900 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const metrics = await page.evaluate(() => {
        const nav = document.querySelector(".hb-plan-mobile-nav");
        return {
          navDisplay: nav ? getComputedStyle(nav).display : null,
          positionIndicatorCount: document.querySelectorAll(
            ".hb-plan-mobile-nav__dots, .hb-plan-mobile-nav__dot, [data-js-plan-dots], [data-js-plan-dot]"
          ).length,
          previousButton: Boolean(nav?.querySelector('[data-js-plan-nav="prev"]')),
          nextButton: Boolean(nav?.querySelector('[data-js-plan-nav="next"]'))
        };
      });

      expect(metrics.positionIndicatorCount).toBe(0);

      if (viewport.width >= 1024) {
        expect(metrics.navDisplay).toBe("flex");
        expect(metrics.previousButton).toBe(true);
        expect(metrics.nextButton).toBe(true);
        continue;
      }

      expect(metrics.navDisplay).toBe("none");
    }
  });

  test("centraliza verticalmente as setas laterais dos planos", async ({ page }) => {
    for (const viewport of [
      { width: 1024, height: 900 },
      { width: 1440, height: 900 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const centers = await page.evaluate(() => {
        const card = document.querySelector(".hb-plan--150");
        const arrow = document.querySelector('.hb-plan-mobile-nav__arrow[data-js-plan-nav="next"]');
        return {
          card: card.getBoundingClientRect().top + (card.getBoundingClientRect().height / 2),
          arrow: arrow.getBoundingClientRect().top + (arrow.getBoundingClientRect().height / 2)
        };
      });

      expect(centers.arrow).toBeCloseTo(centers.card, 0);
    }
  });

  test("deixa os feixes do plano de 50 Mega mais lentos e com uma camada a menos", async ({ page }) => {
    const metrics = await page.locator(".hb-plan--50").evaluate((plan) => {
      const beamGroups = Array.from(plan.querySelectorAll(".hb-plan__beams"));
      return {
        beamCounts: beamGroups.map((group) => group.children.length),
        duration: getComputedStyle(beamGroups[0]).getPropertyValue("--beam-duration").trim(),
      };
    });

    expect(metrics.beamCounts).toEqual([3, 3]);
    expect(metrics.duration).toBe("1.8s");
  });

  test("usa o degradê laranja em toda a identidade do plano de 650 Mega", async ({ page }) => {
    const palette = await page.locator(".hb-plan--650").evaluate((card) => {
      const styles = getComputedStyle(card);
      const button = card.querySelector(".hb-plan__subscribe-btn");
      const icon = card.querySelector(".hb-plan__hbicon");
      const badge = card.querySelector(".hb-plan__featured-badge");

      return {
        vipStart: styles.getPropertyValue("--vip-start").trim().toLowerCase(),
        vipEnd: styles.getPropertyValue("--vip-end").trim().toLowerCase(),
        vipGlow: styles.getPropertyValue("--vip-glow").trim().toLowerCase(),
        vipGlowAlt: styles.getPropertyValue("--vip-glow-alt").trim().toLowerCase(),
        buttonBackground: getComputedStyle(button).backgroundColor,
        iconBackground: getComputedStyle(icon).backgroundColor,
        badgeColor: getComputedStyle(badge).color
      };
    });

    expect(palette).toEqual({
      vipStart: "#fc8403",
      vipEnd: "#ef3a04",
      vipGlow: "#fc8403",
      vipGlowAlt: "#ef3a04",
      buttonBackground: "rgb(184, 58, 3)",
      iconBackground: "rgb(252, 132, 3)",
      badgeColor: "rgb(165, 55, 3)"
    });
  });

  test("usa uma identidade preta e um CTA escuro no plano de 50 Mega", async ({ page }) => {
    const palette = await page.locator(".hb-plan--50").evaluate((card) => {
      const styles = getComputedStyle(card);
      const header = card.querySelector(".hb-plan__header");
      const body = card.querySelector(".hb-plan__body");
      const button = card.querySelector(".hb-plan__subscribe-btn");
      const icon = card.querySelector(".hb-plan__hbicon");

      return {
        vipStart: styles.getPropertyValue("--vip-start").trim().toLowerCase(),
        vipEnd: styles.getPropertyValue("--vip-end").trim().toLowerCase(),
        vipGlow: styles.getPropertyValue("--vip-glow").trim().toLowerCase(),
        vipGlowAlt: styles.getPropertyValue("--vip-glow-alt").trim().toLowerCase(),
        planSurface: styles.getPropertyValue("--plan-surface").trim().toLowerCase(),
        headerBackground: getComputedStyle(header).backgroundImage,
        bodyBackground: getComputedStyle(body).backgroundImage,
        buttonBackground: getComputedStyle(button).backgroundColor,
        iconBackground: getComputedStyle(icon).backgroundColor
      };
    });

    expect(palette).toEqual({
      vipStart: "#181c21",
      vipEnd: "#010101",
      vipGlow: "#4e5660",
      vipGlowAlt: "#30363e",
      planSurface: "#f7f8f9",
      headerBackground: expect.stringContaining("linear-gradient"),
      bodyBackground: expect.stringContaining("rgba(0, 0, 0, 0)"),
      buttonBackground: "rgb(32, 37, 43)",
      iconBackground: "rgb(78, 86, 96)"
    });
    expect(palette.headerBackground).toContain("rgb(31, 36, 42)");
  });

  test("padroniza a cor dos links de detalhes com o plano de 50 Mega", async ({ page }) => {
    const colors = await page.locator(".hb-plan[data-js-plan-speed] .hb-plan__details-toggle").evaluateAll((toggles) => ({
      text: toggles.map((toggle) => getComputedStyle(toggle.querySelector("span")).color),
      arrows: toggles.map((toggle) => getComputedStyle(toggle.querySelector("svg")).color)
    }));

    expect(new Set(colors.text).size).toBe(1);
    expect(new Set(colors.arrows).size).toBe(1);
  });

  test("mantém o botão de retorno dos detalhes no mesmo tamanho e posição", async ({ page }) => {
    const readMetrics = (element) => element.evaluate((control) => {
      const rect = control.getBoundingClientRect();
      const cardRect = control.closest("[data-js-plan]").getBoundingClientRect();
      const style = getComputedStyle(control);
      return {
        left: rect.left - cardRect.left,
        top: rect.top - cardRect.top,
        width: rect.width,
        height: rect.height,
        borderRadius: style.borderRadius,
        backgroundColor: style.backgroundColor,
        textDecorationLine: style.textDecorationLine
      };
    });

    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const cards = page.locator("[data-js-plan][data-js-plan-speed]");
      await expect(cards).toHaveCount(5);

      for (let index = 0; index < 5; index += 1) {
        const card = cards.nth(index);
        const toggle = card.locator("[data-js-plan-details-toggle]");
        const closedMetrics = await readMetrics(toggle);

        if (viewport.width >= 1024 && index === 0) {
          const baseColor = await toggle.evaluate((control) => getComputedStyle(control.querySelector("span")).color);
          await toggle.hover();
          const hoverMetrics = await toggle.evaluate((control) => ({
            color: getComputedStyle(control.querySelector("span")).color,
            transform: new DOMMatrix(getComputedStyle(control).transform).a
          }));
          expect(hoverMetrics.transform).toBeCloseTo(1, 5);
          expect(hoverMetrics.color).not.toBe(baseColor);
          await page.mouse.move(0, 0);
        }

        await toggle.click();
        await expect(card).toHaveClass(/\bis-details-open\b/);
        await page.waitForTimeout(420);
        await page.mouse.move(0, 0);

        const back = card.locator("[data-js-plan-details-back]");
        await expect(back).toBeVisible();
        const backMetrics = await readMetrics(back);

        expect(backMetrics.left).toBeCloseTo(closedMetrics.left, 1);
        expect(backMetrics.top).toBeCloseTo(closedMetrics.top, 1);
        expect(backMetrics.width).toBeCloseTo(closedMetrics.width, 1);
        expect(backMetrics.height).toBeCloseTo(closedMetrics.height, 1);
        expect(backMetrics.borderRadius).toBe("10px");
        expect(backMetrics.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
        expect(backMetrics.textDecorationLine).toBe("none");

        await back.click();
        await expect(card).not.toHaveClass(/\bis-details-open\b/);
      }
    }
  });

  test("reduz os botões de detalhes somente enquanto pressionados", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const card = page.locator(".hb-plan--50");
    const toggle = card.locator("[data-js-plan-details-toggle]");
    await toggle.scrollIntoViewIfNeeded();
    const toggleBox = await toggle.boundingBox();
    expect(toggleBox).not.toBeNull();
    if (!toggleBox) throw new Error("Botão de detalhes sem dimensões para testar o clique pressionado");

    await toggle.hover();
    const hoverScale = await toggle.evaluate((control) => new DOMMatrix(getComputedStyle(control).transform).a);
    expect(hoverScale).toBeCloseTo(1, 5);

    await page.mouse.move(toggleBox.x + (toggleBox.width / 2), toggleBox.y + (toggleBox.height / 2));
    await page.mouse.down();
    await page.waitForTimeout(60);
    const pressedScale = await toggle.evaluate((control) => new DOMMatrix(getComputedStyle(control).transform).a);
    expect(pressedScale).toBeLessThan(1);
    await page.mouse.up();
    await expect(card).toHaveClass(/\bis-details-open\b/);

    const back = card.locator("[data-js-plan-details-back]");
    await expect(back).toBeVisible();
    await back.hover();
    const backHoverScale = await back.evaluate((control) => new DOMMatrix(getComputedStyle(control).transform).a);
    expect(backHoverScale).toBeCloseTo(1, 5);

    const backBox = await back.boundingBox();
    expect(backBox).not.toBeNull();
    if (!backBox) throw new Error("Botão de retorno sem dimensões para testar o clique pressionado");

    await page.mouse.move(backBox.x + (backBox.width / 2), backBox.y + (backBox.height / 2));
    await page.mouse.down();
    await page.waitForTimeout(60);
    const backPressedScale = await back.evaluate((control) => new DOMMatrix(getComputedStyle(control).transform).a);
    expect(backPressedScale).toBeLessThan(1);
    await page.mouse.up();
    await expect(card).not.toHaveClass(/\bis-details-open\b/);
  });

  test("não aplica hover aos botões de detalhes no celular", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true
    });
    const page = await context.newPage();

    try {
      await page.goto("/");
      const card = page.locator(".hb-plan--50");
      const toggle = page.locator(".hb-plan--50 [data-js-plan-details-toggle]");
      await toggle.scrollIntoViewIfNeeded();
      await expect.poll(() => page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)).toBe(false);

      const base = await toggle.evaluate((control) => ({
        color: getComputedStyle(control.querySelector("span")).color,
        transform: getComputedStyle(control).transform
      }));

      await toggle.hover();
      const afterHover = await toggle.evaluate((control) => ({
        color: getComputedStyle(control.querySelector("span")).color,
        transform: getComputedStyle(control).transform
      }));

      expect(afterHover).toEqual(base);

      await toggle.click();
      await expect(card).toHaveClass(/\bis-details-open\b/);
      const back = page.locator(".hb-plan--50 [data-js-plan-details-back]");
      await expect(back).toBeVisible();
      const backBase = await back.evaluate((control) => ({
        color: getComputedStyle(control).color,
        transform: getComputedStyle(control).transform
      }));

      await back.hover();
      const backAfterHover = await back.evaluate((control) => ({
        color: getComputedStyle(control).color,
        transform: getComputedStyle(control).transform
      }));

      expect(backAfterHover).toEqual(backBase);
    } finally {
      await context.close();
    }
  });

  test("ativa os controles dos detalhes no toque mesmo sem click sintetizado", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true
    });
    const page = await context.newPage();

    const dispatchTouchWithoutClick = async (control, pointerId) => control.evaluate((element, id) => {
      const rect = element.getBoundingClientRect();
      const point = {
        bubbles: true,
        cancelable: true,
        composed: true,
        pointerId: id,
        pointerType: "touch",
        isPrimary: true,
        button: 0,
        clientX: rect.left + (rect.width / 2),
        clientY: rect.top + (rect.height / 2)
      };

      element.dispatchEvent(new PointerEvent("pointerdown", point));
      element.dispatchEvent(new PointerEvent("pointerup", { ...point, buttons: 0 }));
    }, pointerId);

    try {
      await page.goto("/");

      const card = page.locator(".hb-plan--250");
      const toggle = card.locator("[data-js-plan-details-toggle]");
      await toggle.scrollIntoViewIfNeeded();
      await dispatchTouchWithoutClick(toggle, 101);
      await expect(card).toHaveClass(/\bis-details-open\b/);

      const back = card.locator("[data-js-plan-details-back]");
      await expect(back).toBeVisible();
      await dispatchTouchWithoutClick(back, 102);
      await expect(card).not.toHaveClass(/\bis-details-open\b/);

      for (let attempt = 0; attempt < 6; attempt += 1) {
        await toggle.scrollIntoViewIfNeeded();
        await toggle.tap();
        await expect(card).toHaveClass(/\bis-details-open\b/);
        await page.waitForTimeout(420);

        await back.tap();
        await expect(card).not.toHaveClass(/\bis-details-open\b/);
        await page.waitForTimeout(420);
      }
    } finally {
      await context.close();
    }
  });

  test("usa o degradê roxo em toda a identidade do plano de 350 Mega", async ({ page }) => {
    const palette = await page.locator(".hb-plan--350").evaluate((card) => {
      const styles = getComputedStyle(card);
      const button = card.querySelector(".hb-plan__subscribe-btn");
      const icon = card.querySelector(".hb-plan__hbicon");

      return {
        vipStart: styles.getPropertyValue("--vip-start").trim().toLowerCase(),
        vipEnd: styles.getPropertyValue("--vip-end").trim().toLowerCase(),
        vipGlow: styles.getPropertyValue("--vip-glow").trim().toLowerCase(),
        vipGlowAlt: styles.getPropertyValue("--vip-glow-alt").trim().toLowerCase(),
        buttonBackground: getComputedStyle(button).backgroundColor,
        iconBackground: getComputedStyle(icon).backgroundColor
      };
    });

    expect(palette).toEqual({
      vipStart: "#d003e6",
      vipEnd: "#4f05a0",
      vipGlow: "#d003e6",
      vipGlowAlt: "#4f05a0",
      buttonBackground: "rgb(79, 5, 160)",
      iconBackground: "rgb(208, 3, 230)"
    });
  });

  test("usa o novo degradê roxo no plano de 150 Mega", async ({ page }) => {
    const palette = await page.locator(".hb-plan--150").evaluate((card) => {
      const styles = getComputedStyle(card);
      const header = card.querySelector(".hb-plan__header");
      const button = card.querySelector(".hb-plan__subscribe-btn");
      const icon = card.querySelector(".hb-plan__hbicon");

      return {
        vipStart: styles.getPropertyValue("--vip-start").trim().toLowerCase(),
        vipEnd: styles.getPropertyValue("--vip-end").trim().toLowerCase(),
        vipGlow: styles.getPropertyValue("--vip-glow").trim().toLowerCase(),
        vipGlowAlt: styles.getPropertyValue("--vip-glow-alt").trim().toLowerCase(),
        headerBackground: getComputedStyle(header).backgroundImage,
        buttonBackground: getComputedStyle(button).backgroundColor,
        iconBackground: getComputedStyle(icon).backgroundColor
      };
    });

    expect(palette).toMatchObject({
      vipStart: "#6a00b8",
      vipEnd: "#e400d0",
      vipGlow: "#6a00b8",
      vipGlowAlt: "#e400d0",
      iconBackground: "rgb(106, 0, 184)"
    });
    expect(palette.headerBackground).toContain("linear-gradient");
    expect(palette.buttonBackground).toBe("rgb(106, 0, 184)");
  });

  test("usa um degradê verde vibrante no plano de 250 Mega e mantém o CTA sólido por tema", async ({ page }) => {
    const palette = await page.evaluate(() => {
      const card = document.querySelector(".hb-plan--250");
      const styles = getComputedStyle(card);
      const header = card.querySelector(".hb-plan__header");
      const badge = card.querySelector(".hb-plan__featured-badge");
      const badgeIcon = card.querySelector(".hb-plan__featured-icon");
      const buttons = Array.from(document.querySelectorAll(".hb-plans .hb-plan__subscribe-btn"));

      return {
        vipStart: styles.getPropertyValue("--vip-start").trim().toLowerCase(),
        vipEnd: styles.getPropertyValue("--vip-end").trim().toLowerCase(),
        vipGlow: styles.getPropertyValue("--vip-glow").trim().toLowerCase(),
        vipGlowAlt: styles.getPropertyValue("--vip-glow-alt").trim().toLowerCase(),
        headerBackground: getComputedStyle(header).backgroundImage,
        badgeColor: getComputedStyle(badge).color,
        badgeIconBackground: getComputedStyle(badgeIcon).backgroundColor,
        buttonBackgrounds: Object.fromEntries(buttons.map((button) => [
          button.closest("[data-js-plan]")?.getAttribute("data-js-plan-speed"),
          getComputedStyle(button).backgroundColor
        ])),
        buttonBackgroundImages: buttons.map((button) => getComputedStyle(button).backgroundImage)
      };
    });

    expect(palette).toMatchObject({
      vipStart: "#b6ee1a",
      vipEnd: "#6bcb1b",
      vipGlow: "#b6ee1a",
      vipGlowAlt: "#6bcb1b",
      badgeColor: "rgb(61, 107, 11)",
      badgeIconBackground: "rgb(185, 233, 74)"
    });
    expect(palette.headerBackground).toContain("linear-gradient");
    expect(palette.buttonBackgrounds).toEqual({
      "50": "rgb(75, 81, 90)",
      "150": "rgb(1, 104, 238)",
      "250": "rgb(67, 140, 18)",
      "350": "rgb(79, 5, 160)",
      "650": "rgb(184, 58, 3)"
    });
    expect(new Set(palette.buttonBackgroundImages)).toEqual(new Set(["none"]));
  });

  test("começa no plano de 250 no celular sem rolagem inicial", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();

    const state = await page.evaluate(() => {
      const root = document.querySelector("[data-js-plan-carousel-root]");
      const grid = document.querySelector("[data-js-plan-carousel]");
      const currentCard = document.querySelector("[data-js-plan].is-current-plan");

      return {
        index: root?.hbCarousel?.index,
        speed: currentCard?.getAttribute("data-js-plan-speed"),
        scrollLeft: grid?.scrollLeft
      };
    });

    expect(state.index).toBe(2);
    expect(state.speed).toBe("250");
    expect(state.scrollLeft).toBeGreaterThan(0);
  });

  test("mantém proporção vertical entre planos e cobertura no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await page.waitForTimeout(120);

    const metrics = await page.evaluate(() => {
      const plans = document.querySelector("#planos");
      const grid = document.querySelector(".hb-plan-grid");
      const card = document.querySelector("[data-js-plan].is-current-plan");
      const nav = document.querySelector(".hb-plan-mobile-nav");
      const coverage = document.querySelector("#cobertura");
      const heading = document.querySelector(".hb-plans-header h2");
      const rect = (element) => {
        const box = element?.getBoundingClientRect();
        return box ? { top: box.top, bottom: box.bottom, height: box.height } : null;
      };
      const plansRect = rect(plans);
      const gridRect = rect(grid);
      const cardRect = rect(card);
      const navRect = rect(nav);
      const coverageRect = rect(coverage);

      return {
        cardHeight: cardRect?.height,
        headlineTopGap: heading?.getBoundingClientRect().top - (plansRect?.top || 0),
        cardToNavGap: navRect?.top - cardRect?.bottom,
        navToCoverageGap: coverageRect?.top - navRect?.bottom,
        gridBottomPadding: gridRect?.bottom - cardRect?.bottom,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth
      };
    });

    expect(metrics.cardHeight).toBeGreaterThanOrEqual(500);
    expect(metrics.cardHeight).toBeLessThanOrEqual(525);
    expect(metrics.headlineTopGap).toBeGreaterThanOrEqual(40);
    expect(metrics.headlineTopGap).toBeLessThanOrEqual(52);
    expect(metrics.cardToNavGap).toBeLessThanOrEqual(22);
    expect(metrics.navToCoverageGap).toBeLessThanOrEqual(20);
    expect(metrics.gridBottomPadding).toBeGreaterThanOrEqual(32);
    expect(metrics.gridBottomPadding).toBeLessThanOrEqual(36);
    expect(metrics.scrollWidth).toBe(metrics.viewportWidth);
  });

  test("mantém a rolagem dos planos sem indicador de posição", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await page.waitForTimeout(120);

    const planRoot = page.locator("[data-js-plan-carousel-root]");
    const planTrack = planRoot.locator("[data-js-plan-carousel]");
    const metrics = await planTrack.evaluate((element) => {
      const trackStyle = window.getComputedStyle(element);
      const scrollPadding = Number.parseFloat(trackStyle.scrollPaddingInlineStart) || 0;
      const cards = Array.from(element.querySelectorAll("[data-js-plan]"));
      const maxScroll = element.scrollWidth - element.clientWidth;
      const positions = cards.map((card) => Math.max(0, Math.min(maxScroll, card.offsetLeft - scrollPadding)));
      return {
        initialScroll: element.scrollLeft,
        start: positions[2],
        end: positions[3]
      };
    });

    expect(metrics.end).toBeGreaterThan(metrics.start);
    expect(metrics.initialScroll).toBeCloseTo(metrics.start, 0);

    const targetScroll = metrics.start + ((metrics.end - metrics.start) * 0.65);
    const scrollState = await planTrack.evaluate((element, scrollLeft) => new Promise((resolve) => {
      element.style.scrollSnapType = "none";
      element.style.scrollBehavior = "auto";
      element.scrollLeft = scrollLeft;
      element.dispatchEvent(new Event("scroll"));
      window.setTimeout(() => resolve(element.scrollLeft), 180);
    }), targetScroll);

    expect(scrollState).toBeGreaterThan(metrics.start);
    await expect.poll(() => planRoot.evaluate((element) => element.hbCarousel?.index)).toBe(3);
    await expect(planRoot.locator("[data-js-plan-dots], .hb-plan-mobile-nav__dots, .hb-plan-mobile-nav__dot")).toHaveCount(0);
  });

  test("abre detalhes, move o foco e fecha com Escape", async ({ page }) => {
    const card = page.locator("[data-js-plan]").first();
    const toggle = card.locator("[data-js-plan-details-toggle]");
    const summary = card.locator("[data-js-plan-summary]");
    const details = card.locator("[data-js-plan-details]");
    const panel = card.locator("[data-js-plan-details-panel]");

    await toggle.click();

    await expect(card).toHaveClass(/\bis-details-open\b/);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(summary).toHaveAttribute("inert", "");
    await expect(details).not.toHaveAttribute("inert", "");
    await expect(panel).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(card).not.toHaveClass(/\bis-details-open\b/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    await expect(details).toHaveAttribute("inert", "");
  });
});
