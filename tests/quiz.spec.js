const { expect: baseExpect, test } = require("@playwright/test");
const expect = baseExpect.configure({ timeout: 12000 });
const AxeBuilder = require("@axe-core/playwright").default;
const quizProgressByAnswerCount = [0, 20, 40, 60, 80, 100];

async function answerCurrentQuestion(page, optionIndex = 0) {
  const option = page.locator("[data-js-quiz-option]").nth(optionIndex);
  await option.click();
  await expect(option).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-js-quiz-next]")).toBeEnabled();
}

async function answerSequence(page, optionIndexes) {
  for (let index = 0; index < optionIndexes.length; index += 1) {
    await answerCurrentQuestion(page, optionIndexes[index]);
    const expectedProgress = quizProgressByAnswerCount[index + 1];
    await expect.poll(() => page.locator("[data-js-quiz-next]").evaluate((element) => {
      return element.style.getPropertyValue("--quiz-button-progress");
    })).toBe(expectedProgress + "%");
    await page.locator("[data-js-quiz-next]").click();

    if (index < optionIndexes.length - 1) {
      await expect.poll(() => page.locator("[data-js-quiz-next]").evaluate((element) => {
        return element.style.getPropertyValue("--quiz-button-progress");
      })).toBe(expectedProgress + "%");
      await expect(page.locator(".quiz-question--outgoing")).toHaveCount(0);
    }
  }
}

test.describe("quiz de plano", () => {
  test.setTimeout(60000);
  test.beforeEach(async ({ page }) => {
    await page.goto("/quiz-plano/");
  });

  test("mantém a introdução dedicada com o header e sem footer", async ({ page }) => {
    const intro = page.locator("[data-js-quiz-start]");
    const children = intro.locator(":scope > *");

    await expect(page.locator("[data-js-header]")).toBeVisible();
    await expect(page.locator("footer.site-footer")).toHaveCount(0);
    await expect(children).toHaveCount(4);
    await expect(children.nth(0)).toHaveJSProperty("tagName", "H1");
    await expect(children.nth(1)).toHaveJSProperty("tagName", "FIGURE");
    await expect(children.nth(2)).toHaveJSProperty("tagName", "P");
    await expect(children.nth(3)).toHaveJSProperty("tagName", "DIV");
    await expect(intro.locator(".quiz-home-button")).toHaveText("Voltar para a página principal");
    await expect(page.locator("[data-js-quiz-prev]")).toBeHidden();
    await expect(page.locator("[data-js-quiz-start-actions]")).toHaveCSS("position", "static");
    await expect(page.locator(".quiz-action-dock[data-js-quiz-start-actions]")).toHaveCount(0);
  });

  test("mantém a ilustração inicial sem sombra", async ({ page }) => {
    await expect(page.locator(".quiz-start__visual img")).toHaveCSS("filter", "none");
  });

  test("transforma o botão inicial na ação de continuar", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    const startButton = page.locator("[data-js-quiz-start-button]");
    const startBox = await startButton.boundingBox();
    expect(startBox).not.toBeNull();
    if (!startBox) throw new Error("O botão inicial não tem caixa visível.");
    await expect(startButton).toHaveCSS("background-color", "rgb(79, 2, 160)");

    await startButton.click();

    const morphingButton = page.locator("body > button.quiz-start__button--morphing");
    await expect(morphingButton).toHaveCount(1);
    await expect(morphingButton).toHaveText("Continuar");
    const morphingStyles = await morphingButton.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        position: styles.position,
        opacity: styles.opacity,
        disabled: element.disabled,
        transitionProperty: styles.transitionProperty,
        pointerEvents: styles.pointerEvents,
      };
    });
    expect(morphingStyles.position).toBe("fixed");
    expect(morphingStyles.opacity).toBe("1");
    expect(morphingStyles.disabled).toBe(false);
    expect(morphingStyles.transitionProperty).toContain("left");
    expect(morphingStyles.transitionProperty).toContain("top");
    expect(morphingStyles.transitionProperty).toContain("width");
    expect(morphingStyles.transitionProperty).toContain("height");
    expect(morphingStyles.pointerEvents).toBe("auto");

    const nextButton = page.locator("[data-js-quiz-next]");
    await expect(nextButton).toBeVisible();
    const nextBox = await nextButton.boundingBox();
    expect(nextBox).not.toBeNull();
    if (!nextBox) throw new Error("O botão de continuar não tem caixa visível.");
    expect(nextBox.width).toBeCloseTo(startBox.width, 1);
    expect(nextBox.height).toBeCloseTo(startBox.height, 1);
    await expect(morphingButton).toHaveCount(0);
    await expect(page.locator("[data-js-quiz-start]")).toBeHidden();
  });

  test("apresenta respostas visuais em cartões verticais", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator("[data-js-quiz-start-button]").click();

    const optionMetrics = await page.locator("[data-js-quiz-options]").evaluate((element) => {
      const options = [...element.querySelectorAll("[data-js-quiz-option]")];
      return {
        columns: getComputedStyle(element).gridTemplateColumns.split(" ").length,
        firstOption: (() => {
          const option = options[0];
          const styles = getComputedStyle(option);
          const rect = option.getBoundingClientRect();
          const image = option.querySelector(".quiz-option__image");
          return {
            height: rect.height,
            width: rect.width,
            flexDirection: styles.flexDirection,
            imageSrc: image.getAttribute("src"),
            imageAlt: image.getAttribute("alt"),
            imageWidth: image.naturalWidth,
          };
        })(),
      };
    });

    expect(optionMetrics.columns).toBe(4);
    expect(optionMetrics.firstOption.flexDirection).toBe("column");
    expect(optionMetrics.firstOption.height).toBeGreaterThan(optionMetrics.firstOption.width);
    expect(optionMetrics.firstOption.height).toBeGreaterThan(180);
    expect(optionMetrics.firstOption.imageSrc).toContain("/imgs/quiz-options/");
    expect(optionMetrics.firstOption.imageAlt).toBe("");
    expect(optionMetrics.firstOption.imageWidth).toBeGreaterThan(0);
  });

  test("transforma o botão continuar em uma barra de progresso sobre o fundo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator("[data-js-quiz-start-button]").click();
    await page.mouse.move(0, 0);

    const nextButton = page.locator("[data-js-quiz-next]");
    const actionDock = page.locator("[data-js-quiz-question-actions]");
    await expect(page.locator("[data-js-quiz-progress-track], .quiz-progress")).toHaveCount(0);
    const initialStyles = await nextButton.evaluate((element) => {
      const styles = getComputedStyle(element);
      const progress = getComputedStyle(element, "::before");
      const dock = element.closest("[data-js-quiz-question-actions]");
      const dockStyles = getComputedStyle(dock);
      return {
        backgroundColor: styles.backgroundColor,
        progressColor: progress.backgroundColor,
        progressWidth: element.style.getPropertyValue("--quiz-button-progress"),
        dockBackground: dockStyles.backgroundColor,
        dockBorderTop: dockStyles.borderTopWidth,
        dockShadow: dockStyles.boxShadow
      };
    });

    expect(initialStyles.backgroundColor).toBe("rgb(79, 2, 160)");
    expect(initialStyles.progressColor).toBe("rgb(71, 2, 144)");
    expect(initialStyles.progressWidth).toBe("0%");
    await expect(actionDock).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    expect(initialStyles.dockBorderTop).toBe("0px");
    expect(initialStyles.dockShadow).toBe("none");

    await page.locator("[data-js-quiz-option]").first().click();
    await expect.poll(() => nextButton.evaluate((element) => element.style.getPropertyValue("--quiz-button-progress"))).toBe("20%");
    await page.locator("[data-js-quiz-option]").first().click();
    await expect(page.locator("[data-js-quiz-option]").first()).toHaveAttribute("aria-pressed", "false");
    await expect.poll(() => nextButton.evaluate((element) => element.style.getPropertyValue("--quiz-button-progress"))).toBe("0%");
    await page.locator("[data-js-quiz-option]").first().click();
    await expect.poll(() => nextButton.evaluate((element) => element.style.getPropertyValue("--quiz-button-progress"))).toBe("20%");

    await nextButton.click();
    await expect.poll(() => nextButton.evaluate((element) => element.style.getPropertyValue("--quiz-button-progress"))).toBe("20%");
    await page.locator("[data-js-quiz-option]").nth(1).click();
    await expect.poll(() => nextButton.evaluate((element) => element.style.getPropertyValue("--quiz-button-progress"))).toBe("40%");

    await nextButton.click();
    await expect.poll(() => nextButton.evaluate((element) => element.style.getPropertyValue("--quiz-button-progress"))).toBe("40%");
  });

  test("clareia todo o botão continuar no hover desktop sem esconder o progresso", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator("[data-js-quiz-start-button]").click();

    const nextButton = page.locator("[data-js-quiz-next]");
    await page.mouse.move(0, 0);
    const initialOverlayOpacity = await nextButton.evaluate((element) => getComputedStyle(element, "::after").opacity);
    expect(initialOverlayOpacity).toBe("0");

    await nextButton.hover();
    const hoverStyles = await nextButton.evaluate((element) => ({
      backgroundColor: getComputedStyle(element).backgroundColor,
      overlayOpacity: getComputedStyle(element, "::after").opacity,
      overlayBackground: getComputedStyle(element, "::after").backgroundColor,
      overlayZIndex: getComputedStyle(element, "::after").zIndex,
      progressWidth: element.style.getPropertyValue("--quiz-button-progress"),
      progressZIndex: getComputedStyle(element, "::before").zIndex,
      labelZIndex: getComputedStyle(element.querySelector("span")).zIndex
    }));

    expect(hoverStyles.backgroundColor).toBe("rgb(79, 2, 160)");
    expect(hoverStyles.overlayOpacity).toBe("1");
    expect(hoverStyles.overlayBackground).toBe("rgba(255, 255, 255, 0.14)");
    expect(hoverStyles.overlayZIndex).toBe("1");
    expect(hoverStyles.progressWidth).toBe("0%");
    expect(hoverStyles.progressZIndex).toBe("0");
    expect(hoverStyles.labelZIndex).toBe("2");

    await page.mouse.move(0, 0);
    await expect.poll(() => nextButton.evaluate((element) => getComputedStyle(element, "::after").opacity)).toBe("0");
  });

  test("mantém a barra completa sem pulso quando o plano está pronto", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator("[data-js-quiz-start-button]").click();
    await answerSequence(page, [0, 0, 0, 0]);

    const nextButton = page.locator("[data-js-quiz-next]");
    await expect.poll(() => nextButton.evaluate((element) => element.style.getPropertyValue("--quiz-button-progress"))).toBe("80%");
    await expect(nextButton).not.toHaveClass(/is-complete/);
    await expect(nextButton).toHaveText("Continuar");

    const beforeReadyStyles = await nextButton.evaluate((element) => {
      const progress = getComputedStyle(element, "::before");
      return {
        backgroundImage: progress.backgroundImage,
        animationName: progress.animationName,
        buttonAnimationName: getComputedStyle(element).animationName
      };
    });
    expect(beforeReadyStyles.backgroundImage).toBe("none");
    expect(beforeReadyStyles.animationName).toBe("none");
    expect(beforeReadyStyles.buttonAnimationName).toBe("none");

    const finalOption = page.locator("[data-js-quiz-option]").first();
    await finalOption.click();
    await expect(nextButton).toHaveText("Ver seu plano");
    await finalOption.click();
    await expect(nextButton).toHaveText("Continuar");
    await page.locator("[data-js-quiz-option]").first().click();
    await expect(nextButton).toHaveText("Ver seu plano");
    await expect.poll(() => nextButton.evaluate((element) => element.style.getPropertyValue("--quiz-button-progress"))).toBe("100%");
    await expect(nextButton).toHaveClass(/is-complete/);
    await expect(nextButton).toHaveClass(/is-ready/);

    const readyStyles = await nextButton.evaluate((element) => ({
      animationName: getComputedStyle(element).animationName,
      animationDuration: getComputedStyle(element).animationDuration,
      animationIterationCount: getComputedStyle(element).animationIterationCount,
      progressAnimationName: getComputedStyle(element, "::before").animationName,
      progressBackgroundImage: getComputedStyle(element, "::before").backgroundImage
    }));
    expect(readyStyles.animationName).toBe("none");
    expect(readyStyles.animationDuration).toBe("0s");
    expect(readyStyles.animationIterationCount).toBe("1");
    expect(readyStyles.progressAnimationName).toBe("none");
    expect(readyStyles.progressBackgroundImage).toBe("none");

    await nextButton.click();
    await expect.poll(() => nextButton.evaluate((element) => element.style.getPropertyValue("--quiz-button-progress"))).toBe("100%");
    await expect(nextButton).toHaveClass(/is-complete/);
  });

  test("mostra erro visual suave ao continuar sem resposta e remove a casa", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator("[data-js-quiz-start-button]").click();

    await expect(page.locator(".quiz-card__topbar .quiz-home-button--icon")).toHaveCount(0);

    const options = page.locator("[data-js-quiz-options]");
    await page.locator("[data-js-quiz-next]").click();
    await expect(options).toHaveClass(/has-selection-error/);
    await expect(page.locator("[data-js-quiz-validation]")).toHaveCount(0);

    const errorStyles = await options.evaluate((element) => {
      const option = element.querySelector("[data-js-quiz-option]");
      const optionStyles = getComputedStyle(option);
      const sweepStyles = getComputedStyle(element, "::after");
      return {
        backgroundColor: optionStyles.backgroundColor,
        borderColor: optionStyles.borderTopColor,
        boxShadow: optionStyles.boxShadow,
        sweepContent: sweepStyles.content,
        animationName: sweepStyles.animationName,
      };
    });

    expect(errorStyles.backgroundColor).toBe("rgba(254, 226, 226, 0.55)");
    expect(errorStyles.borderColor).toBe("rgba(220, 38, 38, 0.55)");
    expect(errorStyles.boxShadow).toBe("none");
    expect(errorStyles.sweepContent).toBe("none");
    expect(errorStyles.animationName).toBe("none");

    await expect(options).not.toHaveClass(/has-selection-error/);
    await expect.poll(() => options.locator("[data-js-quiz-option]").first().evaluate((element) => {
      return getComputedStyle(element).backgroundColor;
    })).toBe("rgb(255, 255, 255)");
  });

  test("aceita o clique enquanto a próxima pergunta entra", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator("[data-js-quiz-start-button]").click();
    await page.locator("[data-js-quiz-option]").first().click();
    await page.locator("[data-js-quiz-next]").click();

    await page.waitForTimeout(220);
    const nextOption = page.locator("[data-js-quiz-option]").nth(1);
    const point = await nextOption.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const left = Math.max(rect.left, 1);
      const right = Math.min(rect.right, window.innerWidth - 1);
      const top = Math.max(rect.top, 1);
      const bottom = Math.min(rect.bottom, window.innerHeight - 1);
      return {
        x: (left + right) / 2,
        y: (top + bottom) / 2,
        isVisible: right > left && bottom > top,
      };
    });

    expect(point.isVisible).toBe(true);
    await page.mouse.click(point.x, point.y);
    await expect(nextOption).toHaveAttribute("aria-pressed", "true");
  });

  test("percorre as perguntas e recomenda o plano", async ({ page }) => {
    const startButton = page.locator("[data-js-quiz-start-button]");
    await startButton.focus();
    await page.keyboard.press("Enter");

    const quizEntryState = await page.locator("[data-js-quiz-card]").evaluate((element) => ({
      hasEntryClass: element.classList.contains("quiz-card--entering"),
      hasEnteredClass: element.classList.contains("quiz-card--entered")
    }));
    expect(quizEntryState.hasEntryClass || quizEntryState.hasEnteredClass).toBe(true);

    await expect(page.locator("[data-js-quiz-start]")).toBeHidden();
    await expect(page.locator("[data-js-quiz-card]")).toBeVisible();
    await expect(page.locator("[data-js-quiz-option]").first()).toBeFocused();
    await expect(page.locator("[data-js-quiz-option]").first()).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("[data-js-quiz-next]")).toBeEnabled();
    await page.locator("[data-js-quiz-next]").click();
    await expect(page.locator("[data-js-quiz-validation]")).toHaveCount(0);
    await expect(page.locator("[data-js-quiz-progress-track], .quiz-progress")).toHaveCount(0);
    await expect(page.locator("[data-js-quiz-prev]")).toBeVisible();
    await expect(page.locator("[data-js-quiz-question-actions]")).toHaveCSS("position", "fixed");
    await expect(page.locator("[data-js-quiz-page], .quiz-page")).toHaveCSS("background-image", "none");
    await expect(page.locator("[data-js-quiz-question-hint]")).toHaveCount(0);
    await expect(page.locator(".quiz-option__copy small")).toHaveCount(0);
    await expect(page.locator("[data-js-quiz-next]")).toHaveCSS("border-radius", "10px");
    await expect(page.locator("[data-js-quiz-next]")).not.toHaveClass(/is-radius/);

    const questionSpacing = await page.locator("[data-js-quiz-options]").evaluate((element) => {
      return Number.parseFloat(getComputedStyle(element).marginTop);
    });
    expect(questionSpacing).toBeGreaterThanOrEqual(28);

    const nextButton = page.locator("[data-js-quiz-next]");
    const progressMetrics = await nextButton.evaluate((element) => {
      const progress = getComputedStyle(element, "::before");
      return {
        width: Number.parseFloat(progress.width),
        buttonWidth: element.getBoundingClientRect().width,
        backgroundImage: progress.backgroundImage,
        backgroundColor: progress.backgroundColor,
        progressWidth: element.style.getPropertyValue("--quiz-button-progress"),
      };
    });
    expect(progressMetrics.width).toBe(0);
    expect(progressMetrics.width).toBeLessThan(progressMetrics.buttonWidth);
    expect(progressMetrics.backgroundImage).toBe("none");
    expect(progressMetrics.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(progressMetrics.progressWidth).toBe("0%");

    const readProgressWidth = () => nextButton.evaluate((element) => Number.parseFloat(element.style.getPropertyValue("--quiz-button-progress")) || 0);
    const progressValues = [await readProgressWidth()];
    const expectedProgress = quizProgressByAnswerCount.slice(0, 5);
    expect(progressValues[0]).toBe(expectedProgress[0]);

    await page.locator("[data-js-quiz-option]").first().focus();
    await page.keyboard.press("Space");
    await expect(page.locator("[data-js-quiz-option]").first()).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-js-quiz-option]").first()).toHaveCSS("box-shadow", "none");
    await page.locator("[data-js-quiz-next]").click();

    await expect(page.locator(".quiz-question--outgoing")).toHaveCount(1);
    const questionTransition = await page.locator(".quiz-question--outgoing").evaluate((element) => {
      const styles = getComputedStyle(element);
      const option = element.querySelector(".quiz-option");
      const optionStyles = getComputedStyle(option);
      return {
        opacity: styles.opacity,
        transitionProperty: styles.transitionProperty,
        optionOpacity: optionStyles.opacity,
        optionTransitionProperty: optionStyles.transitionProperty
      };
    });
    expect(questionTransition.opacity).toBe("1");
    expect(questionTransition.optionOpacity).toBe("1");
    expect(questionTransition.transitionProperty).not.toContain("opacity");
    expect(questionTransition.optionTransitionProperty).not.toContain("opacity");

    for (let index = 1; index < 5; index += 1) {
      progressValues.push(await readProgressWidth());
      await answerCurrentQuestion(page);
      if (index === 4) {
        await expect.poll(readProgressWidth).toBe(100);
        await expect(page.locator("[data-js-quiz-next]")).toHaveClass(/is-complete/);
      }
      await page.locator("[data-js-quiz-next]").click();
      if (index === 4) {
        await expect.poll(readProgressWidth).toBe(100);
        await expect(page.locator("[data-js-quiz-next]")).toHaveClass(/is-complete/);
      }
      await expect(page.locator(".quiz-question--outgoing")).toHaveCount(0);
    }

    const progressDeltas = progressValues.slice(1).map((value, index) => value - progressValues[index]);
    expect(progressValues).toEqual(expectedProgress);
    expect(progressDeltas).toEqual([20, 20, 20, 20]);

    const result = page.locator("[data-js-quiz-result]");
    await expect(result.locator(".quiz-result__summary")).toHaveCount(0);
    const confetti = page.locator("[data-js-quiz-confetti]");
    await expect(confetti).toHaveCount(1);
    await expect(confetti).toHaveJSProperty("tagName", "CANVAS");
    await expect(confetti).toHaveAttribute("data-confetti-direction", "center");
    await expect(confetti).toHaveAttribute("data-confetti-motion", "burst-and-rain");
    await expect(confetti).toHaveAttribute("data-confetti-start", "immediate");
    await expect(confetti).toHaveAttribute("data-confetti-spread", "outward");
    await expect(confetti).toHaveAttribute("data-confetti-distribution", "center-out");
    await expect(confetti).toHaveAttribute("data-confetti-palette", "vivid");
    await expect(confetti).toHaveAttribute("data-confetti-strength", "strong");
    await expect(confetti).toHaveAttribute("data-confetti-waves", "1");
    const confettiCount = await confetti.getAttribute("data-confetti-count");
    expect(Number(confettiCount)).toBeGreaterThanOrEqual(180);
    expect(Number(confettiCount)).toBeLessThanOrEqual(330);
    await expect(page.locator(".quiz-confetti__piece")).toHaveCount(0);
    await expect(result.locator(".quiz-result__plan-heading")).toHaveText("Seu plano perfeito!");
    await expect(result.locator(".quiz-result__plan-subheadline")).toHaveCount(0);
    await expect(result.locator("#quiz-result-title")).toHaveCount(0);
    await expect(result.locator(".hb-plan--50")).toHaveCount(0);
    await expect(result.locator(".hb-plan--150, [data-js-plan-fallback]")).toHaveCount(1);
    await expect(result.locator(".quiz-result__eyebrow, .quiz-result__kicker")).toHaveCount(0);
    await expect(result.locator(".quiz-result__exact-card + .quiz-result__payment-note + [data-js-quiz-restart]")).toHaveCount(1);
    await expect(result.locator(".quiz-result__payment-note")).toHaveText("Você paga só 1 mês depois da instalação!");
    await expect(result.locator(".quiz-result__payment-note .payment-note-confetti-burst")).toHaveCount(15);
    const paymentNote = result.locator(".quiz-result__payment-note");
    await expect(paymentNote).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await paymentNote.scrollIntoViewIfNeeded();
    await paymentNote.hover();
    await expect.poll(() => paymentNote.evaluate((element) => {
      const cone = element.querySelector(".payment-note-confetti-body");
      return Boolean(cone && Array.from(cone.getAnimations()).some((animation) => (
        animation.animationName === "easy-payment-note-confetti-replay" && animation.playState === "running"
      )));
    })).toBe(true);

    const selectPlanButton = result.locator("[data-js-plan-subscribe]");
    await expect(selectPlanButton).toHaveCount(1);
    await expect.poll(() => selectPlanButton.evaluate((element) => getComputedStyle(element, "::before").animationName))
      .toBe("quiz-recommended-wave");
    await selectPlanButton.scrollIntoViewIfNeeded();
    const selectPlanBox = await selectPlanButton.boundingBox();
    expect(selectPlanBox).not.toBeNull();
    await page.mouse.move(selectPlanBox.x + 8, selectPlanBox.y + 8);
    await expect.poll(() => selectPlanButton.evaluate((element) => ({
      x: Number.parseFloat(element.style.getPropertyValue("--plan-hover-x")),
      y: Number.parseFloat(element.style.getPropertyValue("--plan-hover-y")),
      opacity: getComputedStyle(element, "::after").opacity
    }))).toMatchObject({ opacity: "1" });
    const firstGlowPosition = await selectPlanButton.evaluate((element) => ({
      x: Number.parseFloat(element.style.getPropertyValue("--plan-hover-x")),
      y: Number.parseFloat(element.style.getPropertyValue("--plan-hover-y"))
    }));
    expect(firstGlowPosition.x).toBeGreaterThan(0);
    expect(firstGlowPosition.y).toBeGreaterThan(0);

    await page.mouse.move(selectPlanBox.x + selectPlanBox.width - 8, selectPlanBox.y + selectPlanBox.height - 8);
    await expect.poll(() => selectPlanButton.evaluate((element) => Number.parseFloat(element.style.getPropertyValue("--plan-hover-x"))))
      .toBeGreaterThan(firstGlowPosition.x + 20);

    const accessibility = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(accessibility.violations).toEqual([]);

    const detailsToggle = result.locator("[data-js-plan-details-toggle]");
    if (await detailsToggle.count()) {
      await detailsToggle.click();
      await expect(detailsToggle).toHaveAttribute("aria-expanded", "true");
      await expect(result.locator("[data-js-plan-details-panel]")).toBeVisible();
      await result.locator("[data-js-plan-details-back]").click();
      await expect(detailsToggle).toHaveAttribute("aria-expanded", "false");
    }

    const restartButton = result.locator("[data-js-quiz-restart]");
    await expect(restartButton).toHaveText("Refazer quiz");
    await expect(restartButton).toHaveClass(/\bquiz-btn--next\b/);
    await expect(restartButton).toBeVisible();
    const restartIconMetrics = await restartButton.locator(".quiz-result__restart-icon").evaluate((element) => {
      const iconRect = element.getBoundingClientRect();
      const buttonRect = element.closest("button").getBoundingClientRect();
      return {
        width: iconRect.width,
        height: iconRect.height,
        fitsHorizontally: iconRect.left >= buttonRect.left && iconRect.right <= buttonRect.right,
        fitsVertically: iconRect.top >= buttonRect.top && iconRect.bottom <= buttonRect.bottom,
      };
    });
    expect(restartIconMetrics.width).toBe(22);
    expect(restartIconMetrics.height).toBe(22);
    expect(restartIconMetrics.fitsHorizontally).toBe(true);
    expect(restartIconMetrics.fitsVertically).toBe(true);
    await expect(result.locator(".quiz-home-button")).toHaveCSS("background-color", "rgb(227, 228, 236)");
    const restartButtonStyles = await restartButton.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        minHeight: styles.minHeight,
        backgroundColor: styles.backgroundColor,
        boxShadow: styles.boxShadow,
        borderRadius: styles.borderRadius,
        borderWidth: styles.borderWidth,
        borderStyle: styles.borderStyle,
        color: styles.color,
      };
    });
    const continueButtonStyles = await page.locator("[data-js-quiz-next]").evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        minHeight: styles.minHeight,
        backgroundColor: styles.backgroundColor,
        boxShadow: styles.boxShadow,
        borderRadius: styles.borderRadius,
        borderWidth: styles.borderWidth,
        borderStyle: styles.borderStyle,
        color: styles.color,
      };
    });
    expect(restartButtonStyles.minHeight).toBe(continueButtonStyles.minHeight);
    expect(restartButtonStyles.boxShadow).toBe(continueButtonStyles.boxShadow);
    expect(restartButtonStyles.borderRadius).toBe(continueButtonStyles.borderRadius);
    expect(restartButtonStyles.backgroundColor).toBe("rgb(79, 2, 160)");
    const restartProgressStyles = await restartButton.evaluate((element) => {
      const progress = getComputedStyle(element, "::before");
      const buttonStyles = getComputedStyle(element);
      return {
        width: Number.parseFloat(progress.width),
        buttonWidth: element.getBoundingClientRect().width,
        backgroundColor: progress.backgroundColor,
        progressWidth: buttonStyles.getPropertyValue("--quiz-button-progress").trim(),
      };
    });
    expect(restartProgressStyles.progressWidth).toBe("100%");
    expect(restartProgressStyles.backgroundColor).toBe("rgb(79, 2, 160)");
    expect(restartProgressStyles.width).toBeCloseTo(restartProgressStyles.buttonWidth, 0);

    await restartButton.scrollIntoViewIfNeeded();
    const restartBox = await restartButton.boundingBox();
    expect(restartBox).not.toBeNull();
    if (!restartBox) {
      throw new Error("Botao de reinicio sem dimensoes para testar a pressao");
    }
    await page.mouse.move(restartBox.x + (restartBox.width / 2), restartBox.y + (restartBox.height / 2));
    await page.mouse.down();
    await page.waitForTimeout(180);
    const restartPressStyles = await restartButton.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        animationName: styles.animationName,
        scale: styles.scale,
        translate: styles.translate,
      };
    });
    await page.mouse.up();

    expect(restartPressStyles.animationName).toBe("hb-control-press-in");
    expect(Number.parseFloat(restartPressStyles.scale)).toBeCloseTo(0.98, 2);
    expect(restartPressStyles.translate).toBe("none");
    await expect(result).toBeHidden();
    await expect(page.locator("[data-js-quiz-card]")).toBeVisible();
    await expect.poll(() => page.locator("[data-js-quiz-next]").evaluate((element) => {
      return element.style.getPropertyValue("--quiz-button-progress");
    })).toBe("0%");
    await expect(page.locator("[data-js-quiz-option]").first()).toBeFocused();

  });

  test("mostra uma tela simples com barra de carregamento antes do plano", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator("[data-js-quiz-start-button]").click();

    await answerSequence(page, [0, 1, 0, 1]);
    await expect(page.locator(".quiz-question--outgoing")).toHaveCount(0);

    await answerCurrentQuestion(page, 3);

    const nextButton = page.locator("[data-js-quiz-next]");
    const result = page.locator("[data-js-quiz-result]");
    const card = page.locator("[data-js-quiz-card]");
    const before = await nextButton.boundingBox();
    const startedAt = Date.now();

    await nextButton.click();

    await expect(nextButton).toHaveClass(/\bis-loading\b/);
    await expect(nextButton).toBeDisabled();
    await expect(nextButton.locator("[data-js-quiz-next-loader]")).toBeVisible();
    await expect(nextButton.locator("[data-js-quiz-next-loader] > span")).toHaveCount(3);
    await expect(nextButton.locator("[data-js-quiz-next-label]")).toBeHidden();
    await expect(result).toBeHidden();
    await expect(card).toBeVisible();
    await expect(page.locator(".quiz-verifying")).toHaveCount(0);

    const loadingBox = await nextButton.boundingBox();
    const loadingStyles = await nextButton.evaluate((element) => {
      const loader = element.querySelector("[data-js-quiz-next-loader]");
      const dot = loader.querySelector("span");
      return {
        ariaBusy: element.getAttribute("aria-busy"),
        ariaLabel: element.getAttribute("aria-label"),
        loaderDisplay: getComputedStyle(loader).display,
        animationName: getComputedStyle(dot).animationName,
        animationDuration: getComputedStyle(dot).animationDuration,
      };
    });

    expect(loadingStyles.ariaBusy).toBe("true");
    expect(loadingStyles.ariaLabel).toBe("Calculando seu plano");
    expect(loadingStyles.loaderDisplay).toBe("flex");
    expect(loadingStyles.animationName).toBe("quiz-next-button-dot");
    expect(loadingStyles.animationDuration).toBe("0.8s");
    expect(before).not.toBeNull();
    expect(loadingBox).not.toBeNull();
    expect(loadingBox.x).toBeCloseTo(before.x, 1);
    expect(loadingBox.y).toBeCloseTo(before.y, 1);
    expect(loadingBox.width).toBeCloseTo(before.width, 1);
    expect(loadingBox.height).toBeCloseTo(before.height, 1);

    // The assertions above already verify the hidden state. Wait for the actual
    // transition here without adding 650 ms to the time spent inspecting styles.
    await expect(result).toBeVisible({ timeout: 1500 });
    expect(Date.now() - startedAt).toBeGreaterThanOrEqual(700);
    await expect(result).toHaveClass(/quiz-result--loading/);
    await expect(card).toBeHidden();
    await expect(page.locator("[data-js-quiz-question-actions]")).toBeHidden();
    await expect(result.locator(".quiz-result__loading-shell")).toContainText("Preparando seu plano");
    await expect(result.locator(".quiz-result__loading-shell p")).toHaveCount(0);
    const loadingTitle = result.locator("h2");
    await expect(result.locator(".quiz-result__loading-progress > span")).toHaveCSS("animation-name", "quiz-result-loading-progress");
    await expect(result.locator(".quiz-result__loading-progress > span")).toHaveCSS("animation-timing-function", "ease-in-out");
    await expect(result.locator(".quiz-result__loading-progress > span")).toHaveCSS("animation-duration", "5.4s");
    await expect(result.locator(".quiz-result__loading-progress > span")).toHaveCSS("background-color", "rgb(79, 2, 160)");
    await expect(result.locator(".quiz-result__anticipation")).toHaveCSS("color", "rgb(79, 2, 160)");
    await expect(loadingTitle).toHaveAttribute("aria-label", "Tá quase...", { timeout: 2500 });
    await expect(loadingTitle).toHaveAttribute("aria-label", "Só mais um instante...", { timeout: 2500 });
    await expect(result).toHaveClass(/is-celebrating/);
    await expect(result.locator("h2")).toHaveAttribute("aria-label", "Encontramos!");
    await expect(page.locator("[data-js-quiz-confetti]")).toHaveCount(1);
    await expect(page.locator(".quiz-result__exact-card")).toHaveCount(0);

    await expect(page.locator(".quiz-result--exact")).toBeVisible({ timeout: 1300 });
    await expect(page.locator(".quiz-result__exact-card")).toHaveCSS("animation-name", "quiz-plan-enter");
    await expect(page.locator(".quiz-result__exact-card .hb-plan__subscribe-btn")).toHaveCSS("font-weight", "400");
    expect(Date.now() - startedAt).toBeGreaterThanOrEqual(6800);
    await expect(page.locator(".quiz-verifying")).toHaveCount(0);
  });

  test("separa e anima a headline do resultado", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator("[data-js-quiz-start-button]").click();
    await answerSequence(page, [0, 0, 0, 0, 0]);

    const heading = page.locator("[data-js-quiz-result-headline]");
    const planCard = page.locator(".quiz-result__exact-card");
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText("Seu plano perfeito!");

    const initialMetrics = await page.evaluate(() => {
      const headingElement = document.querySelector("[data-js-quiz-result-headline]");
      const cardElement = document.querySelector(".quiz-result__exact-card");
      const headingRect = headingElement.getBoundingClientRect();
      const cardRect = cardElement.getBoundingClientRect();
      return {
        letterCount: headingElement.querySelectorAll(".quiz-result__headline-letter").length,
        gap: cardRect.top - headingRect.bottom,
        fontSize: Number.parseFloat(getComputedStyle(headingElement).fontSize),
        color: getComputedStyle(headingElement).color,
        isAnimating: headingElement.classList.contains("is-animating"),
      };
    });

    expect(initialMetrics.letterCount).toBe(Array.from("Seu plano perfeito!").length);
    expect(initialMetrics.gap).toBeGreaterThan(0);
    expect(initialMetrics.fontSize).toBeGreaterThan(22);
    expect(initialMetrics.isAnimating).toBe(false);

    await page.waitForTimeout(750);
    await expect(heading).toHaveClass(/is-animating/);
    await expect.poll(() => heading.locator(".quiz-result__headline-letter").first().evaluate((element) => {
      return getComputedStyle(element).animationName;
    })).toBe("quiz-result-headline-letter");
    await expect(heading.locator(".quiz-result__headline-letter").first()).toHaveCSS("animation-duration", "0.56s");
    await expect(heading.locator(".quiz-result__headline-letter").first()).toHaveCSS("animation-iteration-count", "infinite");

    const animationStyles = await heading.locator(".quiz-result__headline-letter").first().evaluate((element) => {
      const styles = getComputedStyle(element);
      return { animationIterationCount: styles.animationIterationCount };
    });
    expect(animationStyles.animationIterationCount).toBe("infinite");
  });

  test("usa sinais consistentes para indicar um plano justo", async ({ page }) => {
    await page.locator("[data-js-quiz-start-button]").click();

    await answerSequence(page, [2, 2, 2, 2, 2]);
    const result = page.locator("[data-js-quiz-result]");
    await expect(result.locator(".quiz-result__summary")).toHaveCount(0);
    await expect(result.locator(".hb-plan--350, [data-js-plan-fallback]")).toHaveCount(1);

    await page.reload();
    await page.locator("[data-js-quiz-start-button]").click();
    await answerSequence(page, [3, 3, 3, 3, 3]);
    await expect(result.locator(".hb-plan--650, [data-js-plan-fallback]")).toHaveCount(1);
  });

  test("considera a prioridade sem aumentar a velocidade indicada", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const priority of [0, 1, 2, 3]) {
      await page.goto("/quiz-plano/");
      await page.locator("[data-js-quiz-start-button]").click();
      await answerSequence(page, [0, 0, 0, 0, priority]);
      const result = page.locator("[data-js-quiz-result]");
      await expect(result.locator(".hb-plan--150")).toHaveCount(1);
      await expect(result.locator(".quiz-result__plan-subheadline")).toHaveCount(0);
    }
  });

  test("dispara confetes em explosão e chuva no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("[data-js-quiz-start-button]").click();
    await answerSequence(page, [0, 0, 0, 0, 0]);

    const confetti = page.locator("[data-js-quiz-confetti]");
    await expect(confetti).toHaveCount(1);
    await expect(confetti).toHaveAttribute("data-confetti-direction", "center");
    await expect(confetti).toHaveAttribute("data-confetti-motion", "burst-and-rain");
    await expect(confetti).toHaveAttribute("data-confetti-spread", "outward");
    await expect(confetti).toHaveAttribute("data-confetti-distribution", "center-out");
    await expect(confetti).toHaveAttribute("data-confetti-palette", "vivid");
    await expect(confetti).toHaveAttribute("data-confetti-strength", "strong");
    await expect(confetti).toHaveAttribute("data-confetti-waves", "1");
    expect(Number(await confetti.getAttribute("data-confetti-count"))).toBeGreaterThanOrEqual(180);
    expect(Number(await confetti.getAttribute("data-confetti-count"))).toBeLessThanOrEqual(240);
  });

  test("mantém a interface instantânea com redução de movimento", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await page.locator("[data-js-quiz-start-button]").click();

    const transitionDuration = await page.locator("[data-js-quiz-option]").first().evaluate((element) => {
      return Number.parseFloat(getComputedStyle(element).transitionDuration);
    });
    expect(transitionDuration).toBeLessThanOrEqual(0.00001);

    await answerCurrentQuestion(page, 1);
    await page.locator("[data-js-quiz-next]").click();
    await expect.poll(() => page.locator("[data-js-quiz-next]").evaluate((element) => {
      return element.style.getPropertyValue("--quiz-button-progress");
    })).toBe("20%");
  });

  test("mantém respostas e ação sem sobreposição no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("[data-js-quiz-start-button]").click();
    const lastOption = page.locator("[data-js-quiz-option]").nth(3);
    await lastOption.click();

    const optionBox = await lastOption.boundingBox();
    const actionBox = await page.locator("[data-js-quiz-question-actions]").boundingBox();
    expect(optionBox.y + optionBox.height).toBeLessThanOrEqual(actionBox.y);
    await expect(page.locator(".quiz-option__copy > span")).toHaveCount(0);
    await expect(page.locator(".quiz-option__marker")).toHaveCount(0);
    await expect(page.locator("[data-js-quiz-progress-track], .quiz-progress")).toHaveCount(0);
  });

  test("aceita toque no card e em continuar mesmo sem click sintetizado", async ({ browser }) => {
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
      await page.goto("/quiz-plano/");
      await page.locator("[data-js-quiz-start-button]").click();
      await page.waitForTimeout(650);

      const option = page.locator("[data-js-quiz-option]").nth(1);
      await dispatchTouchWithoutClick(option, 201);
      await expect(option).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("[data-js-quiz-next]")).toHaveCSS("--quiz-button-progress", "20%");

      const nextButton = page.locator("[data-js-quiz-next]");
      await dispatchTouchWithoutClick(nextButton, 202);
      await expect(page.locator("[data-js-quiz-question-title]")).toHaveText("O que você mais gosta de fazer na internet?");
    } finally {
      await context.close();
    }
  });

  test("mantém o botão continuar estático no hover do celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("[data-js-quiz-start-button]").click();

    const nextButton = page.locator("[data-js-quiz-next]");
    const baseStyles = await nextButton.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        backgroundColor: styles.backgroundColor,
        color: styles.color,
        boxShadow: styles.boxShadow,
        transform: styles.transform,
      };
    });

    await nextButton.hover();
    const hoverStyles = await nextButton.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        backgroundColor: styles.backgroundColor,
        color: styles.color,
        boxShadow: styles.boxShadow,
        transform: styles.transform,
        transitionDuration: styles.transitionDuration,
      };
    });

    expect(hoverStyles).toMatchObject(baseStyles);
    expect(hoverStyles.transitionDuration.split(",").every((duration) => Number.parseFloat(duration) === 0)).toBe(true);
  });

  test("mantém os cards de resposta acessíveis em telas móveis baixas", async ({ page }) => {
    for (const viewport of [{ width: 320, height: 480 }, { width: 360, height: 568 }]) {
      await page.setViewportSize(viewport);
      await page.reload();
      await page.locator("[data-js-quiz-start-button]").click();
      await page.waitForTimeout(650);

      const metrics = await page.locator("[data-js-quiz-options]").evaluate((element) => {
        const dock = document.querySelector("[data-js-quiz-question-actions]").getBoundingClientRect();
        const options = [...element.querySelectorAll("[data-js-quiz-option]")].map((option) => {
          const rect = option.getBoundingClientRect();
          const x = rect.left + (rect.width / 2);
          const y = rect.top + (rect.height / 2);
          const hitTarget = document.elementFromPoint(x, y);
          return {
            bottom: rect.bottom,
            top: rect.top,
            hitTargetIsOption: hitTarget === option || option.contains(hitTarget),
          };
        });
        return {
          dockTop: dock.top,
          options,
          touchAction: getComputedStyle(options[0] && element.querySelector("[data-js-quiz-option]")).touchAction,
        };
      });

      expect(metrics.options.every((option) => option.top >= 0 && option.bottom <= viewport.height)).toBe(true);
      expect(metrics.options.every((option) => option.bottom <= metrics.dockTop)).toBe(true);
      expect(metrics.options.every((option) => option.hitTargetIsOption)).toBe(true);
      expect(metrics.touchAction).toBe("manipulation");
    }
  });

  test("usa a seta superior para voltar até a introdução", async ({ page }) => {
    await page.locator("[data-js-quiz-start-button]").click();
    const backButton = page.locator("[data-js-quiz-prev]");
    await expect(backButton).toBeVisible();
    await expect(page.locator("[data-js-quiz-card]")).toHaveCSS("transform", "none");
    const backBox = await backButton.boundingBox();
    expect(backBox).not.toBeNull();
    if (!backBox) {
      throw new Error("Seta de retorno sem dimensoes para testar a pressao");
    }
    await page.mouse.move(backBox.x + (backBox.width / 2), backBox.y + (backBox.height / 2));
    await page.mouse.down();
    await page.waitForTimeout(180);
    const backPressStyles = await backButton.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        animationName: styles.animationName,
        scale: styles.scale,
        translate: styles.translate,
      };
    });
    await page.mouse.up();

    expect(backPressStyles.animationName).toBe("none");
    expect(backPressStyles.scale).toBe("none");
    expect(backPressStyles.translate).toBe("none");

    await expect(page.locator("[data-js-quiz-start]")).toBeVisible();
    await expect(backButton).toBeHidden();
    await expect(page.locator("[data-js-quiz-start-button]")).toBeFocused();
  });
});
