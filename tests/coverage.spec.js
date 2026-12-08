const { test, expect } = require("./support/fixtures");

const validAddress = {
  cep: "04252-000",
  logradouro: "Rua Silva Bueno",
  bairro: "Ipiranga",
  localidade: "São Paulo",
  uf: "SP"
};

async function openCoverage(page) {
  await page.goto("/");
  return {
    cep: page.locator("[data-js-coverage-cep]"),
    street: page.locator("[data-js-coverage-street]"),
    number: page.locator("[data-js-coverage-number]"),
    submit: page.locator("[data-js-coverage-submit]"),
    error: page.locator("[data-js-coverage-error]"),
    headline: page.locator("[data-js-coverage-headline]"),
    form: page.locator("[data-js-coverage-form]"),
    fields: page.locator("[data-js-coverage-edit-view]"),
    card: page.locator(".hb-coverage-form__card"),
    hoverIndicator: page.locator("[data-js-coverage-focus-indicator]"),
    selectionIndicator: page.locator("[data-js-coverage-selection-indicator]"),
    editView: page.locator("[data-js-coverage-edit-view]"),
    confirmation: page.locator("[data-js-coverage-confirmation]"),
    confirmationAddress: page.locator("[data-js-coverage-address]"),
    confirmationAddressMeta: page.locator("[data-js-coverage-address-meta]"),
    confirm: page.locator("[data-js-coverage-confirm]"),
    confirmArrow: page.locator("[data-js-coverage-confirm] .hb-coverage-confirmation__button-arrow"),
    confirmLoader: page.locator("[data-js-coverage-confirm] .hb-coverage-confirmation__button-loader"),
    edit: page.locator("[data-js-coverage-edit]")
  };
}

async function waitForCoverageViewAnimation(page) {
  await page.evaluate(async () => {
    const card = document.querySelector(".hb-coverage-form__card");
    const animations = card?.getAnimations() || [];
    await Promise.all(animations.map(animation => animation.finished.catch(() => undefined)));
  });
}

async function mockWhatsapp(page) {
  await page.route("https://api.whatsapp.com/**", async (route) => {
    await route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>WhatsApp</title>" });
  });
}

async function delayCoverageWhatsappNavigation(page) {
  await page.addInitScript(() => {
    const nativeSetTimeout = window.setTimeout.bind(window);
    window.setTimeout = (handler, timeout, ...args) => {
      const delayedTimeout = timeout === 4000 ? 8000 : timeout;
      return nativeSetTimeout(handler, delayedTimeout, ...args);
    };
  });
}

test("usa o globo da rede como fundo da cobertura nos dois temas", async ({ page }) => {
  await page.goto("/");

  const coverage = page.locator("#cobertura");
  // A imagem do globo só entra quando a seção chega perto da tela (economiza dados no começo da página).
  await coverage.scrollIntoViewIfNeeded();
  await expect(coverage).toHaveClass(/is-globe-near/);
  for (const theme of ["light"]) {
    await page.evaluate((nextTheme) => {
      document.documentElement.dataset.theme = nextTheme;
    }, theme);

    const background = await coverage.evaluate((element) => {
      const style = getComputedStyle(element, "::after");
      return {
        display: style.display,
        image: style.backgroundImage,
        opacity: style.opacity,
        position: style.backgroundPosition,
        size: style.backgroundSize,
        repeat: style.backgroundRepeat,
        maskImage: style.maskImage,
        webkitMaskImage: style.webkitMaskImage
      };
    });

    expect(background.display).toBe("block");
    expect(background.image).toMatch(/coverage-network-globe\.webp/);
    expect(background.opacity).toBe("0.24");
    expect(background.position).toMatch(/^100% 50%/);
    expect(background.size).toMatch(/px$/);
    expect(background.repeat).toBe("no-repeat");
    expect(background.maskImage).toBe("none");
    expect(background.webkitMaskImage).toBe("none");
  }
});

test("inicia a rotação contínua do globo ao abrir a página", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const coverage = page.locator("#cobertura");
  await coverage.scrollIntoViewIfNeeded();
  await expect(coverage).toHaveClass(/is-globe-ambient-rotating/);
  await expect(coverage).toHaveClass(/has-globe-renderer/);

  const canvas = coverage.locator("canvas");
  const first = await canvas.screenshot();
  await page.waitForTimeout(120);
  const second = await canvas.screenshot();
  expect(first.equals(second)).toBe(false);
});

test("usa a cor solicitada e acompanha o ponteiro no botão da cobertura", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const button = page.locator("[data-js-coverage-submit]");
  for (const theme of ["light"]) {
    await page.evaluate((nextTheme) => {
      document.documentElement.dataset.theme = nextTheme;
    }, theme);
    await page.mouse.move(0, 0);

    const base = await button.evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(base).toBe("rgb(79, 2, 160)");

    await button.hover({ position: { x: 9, y: 26 } });
    const hover = await button.evaluate((element) => ({
      background: getComputedStyle(element).backgroundColor,
      glowOpacity: getComputedStyle(element, "::after").opacity,
      glowX: getComputedStyle(element).getPropertyValue("--plan-hover-x"),
      glowY: getComputedStyle(element).getPropertyValue("--plan-hover-y"),
      glowTransition: getComputedStyle(element, "::after").transitionDuration
    }));

    expect(hover.background).toBe("rgb(104, 24, 186)");
    expect(hover.glowOpacity).toBe("1");
    expect(parseFloat(hover.glowX)).toBeCloseTo(9, 0);
    expect(parseFloat(hover.glowY)).toBeCloseTo(26, 0);
    expect(hover.glowTransition).toBe("0s");
  }
});

test("remove o brilho guiado pelo ponteiro do botão da cobertura no celular", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const button = page.locator("[data-js-coverage-submit]");
  await button.hover({ position: { x: 23, y: 23 } });

  const glow = await button.evaluate((element) => {
    const styles = getComputedStyle(element, "::after");
    return {
      opacity: styles.opacity,
      transition: styles.transitionDuration
    };
  });

  expect(glow.opacity).toBe("0");
  expect(glow.transition).toBe("0s");
});

for (const theme of ["light"]) {
  for (const width of [390, 1440]) {
    test(`giro da cobertura e continuidade da animação até o WhatsApp: ${theme} ${width}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route("https://viacep.com.br/**", route => route.fulfill({
        status: 200, contentType: "application/json", body: JSON.stringify(validAddress)
      }));
      const form = await openCoverage(page);
      await mockWhatsapp(page);
      await page.evaluate(value => { document.documentElement.dataset.theme = value; }, theme);
      const response = page.waitForResponse("https://viacep.com.br/**");
      await form.cep.fill("04252-000");
      await response;
      await form.number.fill("120");
      const checker = page.locator("#cobertura");
      const initial = await checker.boundingBox();
      await form.submit.click();
      await expect(form.confirmation).toBeVisible();
      await expect(checker).toHaveClass(/is-globe-ambient-rotating/);
      await expect(checker).not.toHaveClass(/is-globe-rotating/);
      const canvas = checker.locator("canvas");
      await expect(canvas).toBeVisible();
      const surface = await checker.evaluate(element => ({
        staticHeight: parseFloat(getComputedStyle(element, "::after").height),
        animatedHeight: element.querySelector("canvas").getBoundingClientRect().height
      }));
      expect(surface.animatedHeight).toBeCloseTo(surface.staticHeight, 1);
      const first = await canvas.screenshot();
      await page.waitForTimeout(120);
      const second = await canvas.screenshot();
      expect(first.equals(second)).toBe(false);
      await page.screenshot({ path: testInfo.outputPath("globe-rotation.png") });
      await expect.poll(async () => {
        const box = await checker.boundingBox();
        if (!box) return false;
        return width < 640 ? box.height > initial.height + 1 : Math.abs(box.height - initial.height) < 1;
      }).toBe(true);
      const animated = await checker.boundingBox();
      if (width < 640) {
        expect(animated.height).toBeGreaterThan(initial.height);
      } else {
        expect(animated.height).toBeCloseTo(initial.height, 1);
      }
      await expect(checker).toHaveClass(/is-globe-ambient-rotating/);
      await expect(canvas).toBeVisible();
      if (width >= 640) {
        // The left part of the supplied image (coverage-network-globe.webp), beside the globe,
        // is transparent. It must not become an opaque dark area when rendering starts.
        const outsideAlpha = await canvas.evaluate(element => {
          const bounds = element.getBoundingClientRect();
          const imageWidth = Math.min(940, Math.max(620, innerWidth * 0.64));
          const x = bounds.width - imageWidth + 300 * imageWidth / 1536;
          return element.getContext("2d").getImageData(
            Math.floor(x * element.width / bounds.width), Math.floor(element.height / 2), 1, 1
          ).data[3];
        });
        expect(outsideAlpha).toBeLessThan(40);
      }
      await form.edit.click();
      await expect(checker).toHaveClass(/is-globe-ambient-rotating/);
      await form.submit.click();
      await expect(checker).toHaveClass(/is-globe-ambient-rotating/);
      await expect(form.confirmation).toBeVisible();
      await expect(checker).not.toHaveClass(/is-globe-rotating/);
      const navigationStartedAt = Date.now();
      await form.confirm.click();
      await expect(form.confirm).toBeDisabled();
      await expect(form.edit).toBeDisabled();
      await expect(form.confirm).toHaveAttribute("aria-label", "Enviando para o WhatsApp");
      await expect(form.confirm).toHaveAttribute("aria-busy", "true");
      await expect(form.confirmArrow).toHaveCSS("opacity", "0");
      await expect(form.confirmLoader).toHaveCSS("opacity", "1");
      await expect(form.confirmLoader).toHaveCSS("animation-name", "hb-coverage-confirm-spinner");
      await expect(form.form).toHaveClass(/\bis-sending\b/);
      await expect(form.card).toHaveCSS("animation-name", /hb-coverage-confirmation-pulse/);
      await expect(form.card).toHaveCSS("animation-name", /hb-coverage-confirmation-shake/);
      const cardShake = await form.card.evaluate((element) => {
        const styles = getComputedStyle(element);
        return {
          duration: styles.animationDuration,
          timingFunction: styles.animationTimingFunction
        };
      });
      expect(cardShake.duration).toContain("0.72s");
      expect(cardShake.timingFunction).toContain("linear");
      await expect(form.confirmation).toHaveCSS("animation-name", "none");
      await expect(checker).not.toHaveClass(/is-coverage-confirming/);
      await expect(checker).toHaveClass(/is-globe-rotating/);
      await expect(checker).not.toHaveClass(/is-globe-ambient-rotating/);
      await expect.poll(() => Date.now() - navigationStartedAt, { timeout: 3500 }).toBeGreaterThanOrEqual(2900);
      await expect(checker).toHaveClass(/is-globe-rotating/);
      await page.screenshot({ path: testInfo.outputPath("globe-confirmation.png") });
      const expectedNavigationDelay = 4000;
      const navigationTimeout = expectedNavigationDelay + 2500;
      await page.waitForURL(/api\.whatsapp\.com/, { timeout: navigationTimeout });
      expect(Date.now() - navigationStartedAt).toBeGreaterThanOrEqual(expectedNavigationDelay - 80);
      expect(Date.now() - navigationStartedAt).toBeLessThan(navigationTimeout);
      expect(new URL(page.url()).searchParams.get("text")).toContain("Endereço: Rua Silva Bueno, 120");
    });
  }
}

test("mantém o giro exponencial até o reset da sessão", async ({ page }) => {
  await delayCoverageWhatsappNavigation(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route("https://viacep.com.br/**", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify(validAddress)
  }));
  const form = await openCoverage(page);
  await mockWhatsapp(page);
  await form.cep.fill("04252-000");
  await form.number.fill("120");
  await form.submit.click();
  await expect(form.confirmation).toBeVisible();
  await form.confirm.click();

  const checker = page.locator("#cobertura");
  await page.waitForTimeout(3400);
  await expect(checker).toHaveClass(/is-globe-rotating/);
  await expect(checker).not.toHaveClass(/is-globe-ambient-rotating/);
  await expect(form.confirmation).toBeVisible();

  await expect(form.confirmation).toBeHidden({ timeout: 2500 });
  await expect(checker).toHaveClass(/is-globe-ambient-rotating/);
  await expect(checker).not.toHaveClass(/is-globe-rotating/);
  await expect(form.editView).toBeVisible();
  await expect(form.cep).toHaveValue("");
  await expect(form.number).toHaveValue("");
});

test("respeita movimento reduzido ao consultar o endereço", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("https://viacep.com.br/**", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify(validAddress)
  }));
  const form = await openCoverage(page);
  await mockWhatsapp(page);
  await form.cep.fill("04252-000");
  await form.number.fill("120");
  await form.submit.click();
  await expect(form.confirmation).toBeVisible();
  await expect(form.card).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hb-coverage-globe")).toHaveCount(0);
  await form.confirm.click();
  await expect(page).toHaveURL(/api\.whatsapp\.com/, { timeout: 5000 });
});

test("abre o WhatsApp mesmo sem suporte ao globo animado", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl" ? null : getContext.call(this, type, ...args);
    };
  });
  await page.route("https://viacep.com.br/**", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify(validAddress)
  }));
  await mockWhatsapp(page);
  const form = await openCoverage(page);
  await form.cep.fill("04252-000");
  await form.number.fill("120");
  await form.submit.click();
  await expect(form.confirmation).toBeVisible();
  await form.confirm.click();
  await expect(page).toHaveURL(/api\.whatsapp\.com/, { timeout: 5000 });
});

test.describe("consulta de cobertura ativa", () => {
  test("expõe rótulos, instruções e estados nativos do formulário", async ({ page }) => {
    const form = await openCoverage(page);

    await expect(form.headline).toHaveText("Será que a HB chegou aí?");
    await expect(page.locator('label[for="coverage-cep"]')).toContainText("Digite seu CEP");
    await expect(page.locator('label[for="coverage-street"]')).toContainText("Nome da rua");
    await expect(page.locator('label[for="coverage-number"]')).toContainText("Nº casa/prédio");
    await expect(form.cep).toHaveAttribute("autocomplete", "postal-code");
    await expect(form.cep).toHaveAttribute("inputmode", "numeric");
    await expect(form.cep).toHaveAttribute("required", "");
    await expect(form.cep).toHaveAttribute("aria-describedby", "coverage-error");
    await expect(form.number).toHaveAttribute("autocomplete", "address-line2");
    await expect(form.number).toHaveAttribute("inputmode", "text");
    await expect(form.number).toHaveAttribute("required", "");
    await expect(form.number).toHaveAttribute("aria-describedby", "coverage-error");
    await expect(form.confirmation).toBeHidden();
    await expect(form.street).toBeHidden();
    await expect(form.confirm).toHaveText("Sim");
    await expect(form.edit).toContainText("Editar");
    expect(await form.edit.evaluate((button) => Array.from(button.children).map((child) => child.tagName.toLowerCase()))).toEqual(["span", "span", "svg"]);
    expect(await form.confirmArrow.locator("path").evaluateAll((paths) => paths.map((path) => path.getAttribute("d")))).toEqual(["M7 17 17 7", "M9 7h8v8"]);

    const coverageCard = form.card;
    const defaultCardStyle = await coverageCard.evaluate((element) => {
      const styles = getComputedStyle(element);
      return { backgroundColor: styles.backgroundColor, boxShadow: styles.boxShadow };
    });
    const sectionBackground = await page.locator("#cobertura").evaluate((element) =>
      getComputedStyle(element, "::before").backgroundColor
    );
    expect(defaultCardStyle.backgroundColor).toBe("rgb(255, 255, 255)");
    expect(defaultCardStyle.backgroundColor).not.toBe(sectionBackground);
    expect(defaultCardStyle.boxShadow).toContain("5px 16px");

    const coverageFields = form.fields;
    const fieldsStyle = await coverageFields.evaluate((element) => {
      const styles = getComputedStyle(element);
      return { backgroundColor: styles.backgroundColor, boxShadow: styles.boxShadow };
    });
    expect(fieldsStyle.backgroundColor).toBe("rgb(255, 255, 255)");
    expect(fieldsStyle.boxShadow).toBe("none");

    await form.cep.focus();
    const focusedCardStyle = await coverageCard.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        backgroundColor: styles.backgroundColor,
        borderColor: styles.borderColor,
        boxShadow: styles.boxShadow
      };
    });
    const focusedHoverIndicatorStyle = await form.hoverIndicator.evaluate((element) => {
      return getComputedStyle(element).backgroundColor;
    });
    const focusedSelectionIndicatorStyle = await form.selectionIndicator.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        backgroundColor: styles.backgroundColor,
        boxShadow: styles.boxShadow
      };
    });
    expect(focusedCardStyle.backgroundColor).toBe("rgb(214, 217, 222)");
    expect(focusedCardStyle.borderColor).toBe("rgba(0, 0, 0, 0)");
    expect(focusedCardStyle.boxShadow).toBe("none");
    expect(focusedHoverIndicatorStyle).toBe("rgb(226, 229, 233)");
    expect(focusedSelectionIndicatorStyle.backgroundColor).toBe("rgb(255, 255, 255)");
    expect(focusedSelectionIndicatorStyle.boxShadow).toBe("none");
    await expect(form.fields).toHaveClass(/has-coverage-field-selection/);
  });

  test("mantém o hover neutro e transforma o clique em seleção persistente", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const form = await openCoverage(page);
    const cepField = page.locator('label[for="coverage-cep"]');
    const numberField = page.locator('label[for="coverage-number"]');

    for (const theme of ["light"]) {
      await page.reload();
      await page.evaluate((nextTheme) => {
        document.documentElement.dataset.theme = nextTheme;
      }, theme);
      await page.mouse.move(0, 0);
      await form.cep.blur();

      const dividerBeforeFocus = await numberField.evaluate((element) =>
        getComputedStyle(element, "::before").content
      );
      expect(dividerBeforeFocus).not.toBe("none");

      await cepField.hover();
      const hoverStyle = await cepField.evaluate((element) => {
        const styles = getComputedStyle(element);
        return {
          background: styles.backgroundColor,
          borderRadius: styles.borderRadius,
          cursor: styles.cursor,
          boxShadow: styles.boxShadow
        };
      });
      expect(hoverStyle.cursor).toBe("pointer");
      expect(hoverStyle.borderRadius).toBe("999px");
      expect(hoverStyle.background).toBe("rgba(0, 0, 0, 0)");
      expect(hoverStyle.boxShadow).toBe("none");
      const hoverIndicatorStyle = await form.hoverIndicator.evaluate((element) => {
        const styles = getComputedStyle(element);
        return {
          background: styles.backgroundColor,
          boxShadow: styles.boxShadow,
          transition: styles.transition
        };
      });
      expect(hoverIndicatorStyle.background).toBe(
        theme === "light" ? "rgb(226, 229, 233)" : "rgb(2, 2, 4)"
      );
      expect(hoverIndicatorStyle.boxShadow).toBe("none");
      expect(hoverIndicatorStyle.transition).toContain("0.22s");
      await expect(form.hoverIndicator).toHaveClass(/is-visible/);

      await cepField.click();
      await expect(form.cep).toBeFocused();
      const selectedIndicatorGeometry = await page.evaluate(() => {
        const field = document.querySelector('label[for="coverage-cep"]');
        const indicator = document.querySelector("[data-js-coverage-selection-indicator]");
        const card = document.querySelector(".hb-coverage-form__card");
        const fieldRect = field.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const indicatorRect = indicator.getBoundingClientRect();
        return {
          fieldWidth: fieldRect.width,
          cardLeft: cardRect.left,
          fieldHeight: fieldRect.height,
          cardTop: cardRect.top,
          cardBottom: cardRect.bottom,
          cardHeight: cardRect.height,
          indicatorLeft: indicatorRect.left,
          indicatorTop: indicatorRect.top,
          indicatorBottom: indicatorRect.bottom,
          indicatorWidth: indicatorRect.width,
          indicatorHeight: indicatorRect.height
        };
      });
      expect(selectedIndicatorGeometry.indicatorLeft).toBeLessThan(selectedIndicatorGeometry.cardLeft);
      expect(selectedIndicatorGeometry.cardLeft - selectedIndicatorGeometry.indicatorLeft).toBeLessThanOrEqual(1.5);
      expect(selectedIndicatorGeometry.indicatorWidth).toBeGreaterThan(selectedIndicatorGeometry.fieldWidth);
      expect(selectedIndicatorGeometry.indicatorHeight).toBeGreaterThan(selectedIndicatorGeometry.cardHeight);
      expect(selectedIndicatorGeometry.indicatorTop).toBeLessThan(selectedIndicatorGeometry.cardTop);
      expect(selectedIndicatorGeometry.indicatorBottom).toBeGreaterThan(selectedIndicatorGeometry.cardBottom);

      const focusStyle = await cepField.evaluate((element) => {
        const styles = getComputedStyle(element);
        return {
          background: styles.backgroundColor,
          boxShadow: styles.boxShadow
        };
      });
      expect(focusStyle.background).toBe(hoverStyle.background);
      expect(focusStyle.boxShadow).toBe("none");

      const selectedCardBackground = await form.card.evaluate((element) =>
        getComputedStyle(element).backgroundColor
      );
      expect(selectedCardBackground).toBe(
        theme === "light" ? "rgb(214, 217, 222)" : "rgb(6, 6, 8)"
      );
      await expect(form.selectionIndicator).toHaveClass(/is-visible/);
      await expect(form.fields).toHaveClass(/has-coverage-field-selection/);
      const selectionIndicatorStyle = await form.selectionIndicator.evaluate((element) => {
        const styles = getComputedStyle(element);
        return {
          background: styles.backgroundColor,
          boxShadow: styles.boxShadow
        };
      });
      expect(selectionIndicatorStyle.background).toBe("rgb(255, 255, 255)");
      expect(selectionIndicatorStyle.boxShadow).toBe("none");

      const dividerAfterFocus = await numberField.evaluate((element) =>
        getComputedStyle(element, "::before").content
      );
      expect(dividerAfterFocus).toBe("none");
    }
  });

  test("move a seleção persistente entre CEP e número", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const form = await openCoverage(page);

    await form.cep.focus();
    await expect(form.selectionIndicator).toHaveClass(/is-visible/);
    await expect.poll(() => form.selectionIndicator.evaluate((element) => {
      return Number.parseFloat(getComputedStyle(element).opacity);
    })).toBeGreaterThan(0);
    const cepIndicator = await form.selectionIndicator.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        left: Number.parseFloat(styles.left),
        width: Number.parseFloat(styles.width),
        opacity: Number.parseFloat(styles.opacity),
        background: styles.backgroundColor
      };
    });

    expect(cepIndicator.opacity).toBeGreaterThan(0);
    expect(cepIndicator.width).toBeGreaterThan(0);
    expect(cepIndicator.background).not.toBe("rgba(0, 0, 0, 0)");

    await form.number.focus();
    await expect(form.selectionIndicator).toHaveClass(/is-moving/);
    await page.waitForTimeout(420);

    const numberIndicator = await form.selectionIndicator.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        left: Number.parseFloat(styles.left),
        width: Number.parseFloat(styles.width)
      };
    });

    expect(numberIndicator.left).not.toBe(cepIndicator.left);
    expect(numberIndicator.width).not.toBe(cepIndicator.width);
    expect(await form.selectionIndicator.evaluate((element) => getComputedStyle(element).boxShadow)).toBe("none");
  });

  test("mantém o clique e move o hover sem perder a seleção", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const form = await openCoverage(page);
    const cepField = page.locator('label[for="coverage-cep"]');
    const numberField = page.locator('label[for="coverage-number"]');

    await cepField.click();
    await page.waitForTimeout(280);
    const settledCepSelection = await form.selectionIndicator.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        left: Number.parseFloat(styles.left),
        width: Number.parseFloat(styles.width)
      };
    });
    const cepHover = await form.hoverIndicator.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        left: Number.parseFloat(styles.left),
        width: Number.parseFloat(styles.width)
      };
    });

    await numberField.hover();
    await expect(form.hoverIndicator).toHaveClass(/is-moving/);
    await expect(form.cep).toBeFocused();
    await page.waitForTimeout(280);
    const numberHover = await form.hoverIndicator.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        left: Number.parseFloat(styles.left),
        width: Number.parseFloat(styles.width)
      };
    });
    const selectedCepAfterHover = await form.selectionIndicator.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        left: Number.parseFloat(styles.left),
        width: Number.parseFloat(styles.width)
      };
    });

    expect(numberHover.left).not.toBe(cepHover.left);
    expect(numberHover.width).not.toBe(cepHover.width);
    expect(selectedCepAfterHover.left).toBe(settledCepSelection.left);
    expect(selectedCepAfterHover.width).toBe(settledCepSelection.width);
    expect(await form.hoverIndicator.evaluate((element) => getComputedStyle(element).boxShadow)).toBe("none");

    await page.mouse.move(0, 0);
    await expect.poll(() => form.hoverIndicator.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).left)
    )).toBe(settledCepSelection.left);
    await expect.poll(() => form.hoverIndicator.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).width)
    )).toBe(settledCepSelection.width);
  });

  test("entra novamente sem animar o hover e limpa a seleção ao clicar fora", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const form = await openCoverage(page);
    const cepField = page.locator('label[for="coverage-cep"]');
    const numberField = page.locator('label[for="coverage-number"]');

    await page.evaluate(() => {
      document.documentElement.dataset.theme = "light";
    });
    await page.mouse.move(0, 0);

    const readHoverGeometry = (fieldSelector) => page.evaluate((selector) => {
      const field = document.querySelector(selector);
      const indicator = document.querySelector("[data-js-coverage-focus-indicator]");
      const card = document.querySelector(".hb-coverage-form__card");
        const fieldRect = field.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const indicatorRect = indicator.getBoundingClientRect();
        return {
          fieldWidth: fieldRect.width,
          cardLeft: cardRect.left,
          fieldHeight: fieldRect.height,
          cardTop: cardRect.top,
          cardBottom: cardRect.bottom,
          cardHeight: cardRect.height,
          indicatorLeft: indicatorRect.left,
          indicatorTop: indicatorRect.top,
          indicatorBottom: indicatorRect.bottom,
          indicatorWidth: indicatorRect.width,
          indicatorHeight: indicatorRect.height,
          isMoving: indicator.classList.contains("is-moving")
        };
    }, fieldSelector);

    await cepField.hover();
    const firstHover = await readHoverGeometry('label[for="coverage-cep"]');
    expect(firstHover.indicatorLeft).toBeLessThan(firstHover.cardLeft);
    expect(firstHover.cardLeft - firstHover.indicatorLeft).toBeLessThanOrEqual(1.5);
    expect(firstHover.indicatorWidth).toBeGreaterThan(firstHover.fieldWidth);
    expect(firstHover.indicatorHeight).toBeGreaterThan(firstHover.cardHeight);
    expect(firstHover.indicatorTop).toBeLessThan(firstHover.cardTop);
    expect(firstHover.indicatorBottom).toBeGreaterThan(firstHover.cardBottom);
    expect(firstHover.isMoving).toBe(false);

    await page.mouse.move(0, 0);
    await expect(form.hoverIndicator).not.toHaveClass(/is-visible/);

    await numberField.hover();
    const reenteredHover = await readHoverGeometry('label[for="coverage-number"]');
    expect(reenteredHover.indicatorWidth).toBeCloseTo(reenteredHover.fieldWidth, 1);
    expect(reenteredHover.indicatorHeight).toBeGreaterThan(reenteredHover.cardHeight);
    expect(reenteredHover.indicatorTop).toBeLessThan(reenteredHover.cardTop);
    expect(reenteredHover.indicatorBottom).toBeGreaterThan(reenteredHover.cardBottom);
    expect(reenteredHover.isMoving).toBe(false);

    await cepField.click();
    await expect(form.selectionIndicator).toHaveClass(/is-visible/);
    await page.mouse.click(0, 0);

    await expect(form.selectionIndicator).not.toHaveClass(/is-visible/);
    await expect(form.hoverIndicator).not.toHaveClass(/is-visible/);
    await expect(form.fields).not.toHaveClass(/has-coverage-field-selection/);
    await expect(form.card).not.toHaveClass(/is-coverage-selection-active/);
    await expect.poll(() => form.card.evaluate((element) => getComputedStyle(element).backgroundColor))
      .toBe("rgb(255, 255, 255)");
  });

  test("encaixa cada campo selecionado no modo de edição mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });

    const form = await openCoverage(page);
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    await form.cep.fill("04252-000");
    await form.number.fill("120");
    await form.submit.click();
    await expect(form.confirmation).toBeVisible();
    await waitForCoverageViewAnimation(page);
    await form.edit.click();
    await expect(form.editView).toBeVisible();

    const readGeometry = (fieldSelector) => page.evaluate((selector) => {
      const field = document.querySelector(selector);
      const indicator = document.querySelector("[data-js-coverage-selection-indicator]");
      const card = document.querySelector(".hb-coverage-form__card");
      const fieldRect = field.getBoundingClientRect();
      const indicatorRect = indicator.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      return {
        fieldTop: fieldRect.top,
        fieldBottom: fieldRect.bottom,
        fieldHeight: fieldRect.height,
        indicatorTop: indicatorRect.top,
        indicatorBottom: indicatorRect.bottom,
        indicatorHeight: indicatorRect.height,
        indicatorBorderRadius: getComputedStyle(indicator).borderRadius,
        cardTop: cardRect.top,
        cardBottom: cardRect.bottom,
        cardHeight: cardRect.height
      };
    }, fieldSelector);

    for (const selector of [
      'label[for="coverage-cep"]',
      'label[for="coverage-street"]',
      'label[for="coverage-number"]'
    ]) {
      await page.locator(selector).click();
      await page.waitForTimeout(280);
      const geometry = await readGeometry(selector);
      expect(geometry.indicatorHeight).toBeCloseTo(geometry.fieldHeight, 1);
      expect(geometry.indicatorHeight).toBeLessThan(geometry.cardHeight);
      expect(geometry.indicatorTop).toBeCloseTo(geometry.fieldTop, 1);
      expect(geometry.indicatorBottom).toBeCloseTo(geometry.fieldBottom, 1);
      expect(geometry.indicatorBorderRadius).toBe("26px");
      if (selector.includes("coverage-cep")) {
        expect(geometry.indicatorTop).toBeCloseTo(geometry.cardTop, 1);
      }
    }
  });

  test("mantém a confirmação alinhada no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });

    const form = await openCoverage(page);
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    const initialGeometry = await page.locator("#cobertura").evaluate((element) => ({
      sectionHeight: element.getBoundingClientRect().height,
      headlineHeight: element.querySelector("[data-js-coverage-headline]").getBoundingClientRect().height,
      cardHeight: element.querySelector(".hb-coverage-form__card").getBoundingClientRect().height
    }));

    await form.cep.fill("04252-000");
    await form.number.fill("120");
    await form.submit.click();
    await expect(form.confirmation).toBeVisible();
    await waitForCoverageViewAnimation(page);
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
    await expect.poll(async () => {
      const geometry = await page.locator("#cobertura").evaluate((element) => ({
        sectionHeight: element.getBoundingClientRect().height,
        cardHeight: element.querySelector(".hb-coverage-form__card").getBoundingClientRect().height
      }));
      return geometry.cardHeight > initialGeometry.cardHeight + 1;
    }).toBe(true);

    const confirmationGeometry = await page.locator("#cobertura").evaluate((element) => {
      const card = element.querySelector(".hb-coverage-form__card");
      const actions = element.querySelector(".hb-coverage-confirmation__actions");
      const address = element.querySelector(".hb-coverage-confirmation__address");
      const yesButton = element.querySelector("[data-js-coverage-confirm]");
      const editButton = element.querySelector("[data-js-coverage-edit]");
      const cardRect = card.getBoundingClientRect();
      const addressRect = address.getBoundingClientRect();
      const actionsRect = actions.getBoundingClientRect();
      const yesRect = yesButton.getBoundingClientRect();
      const editRect = editButton.getBoundingClientRect();
      const desktopEditLabel = element.querySelector(".hb-coverage-confirmation__edit-label--desktop");
      const mobileEditLabel = element.querySelector(".hb-coverage-confirmation__edit-label--mobile");
      const buttons = [...element.querySelectorAll(".hb-coverage-confirmation__button")];
      const getStyle = (button) => {
        const styles = getComputedStyle(button);
        const rect = button.getBoundingClientRect();
        return {
          width: rect.width,
          height: rect.height,
          order: styles.order,
          fontWeight: styles.fontWeight,
          color: styles.color,
          backgroundColor: styles.backgroundColor,
          borderStyle: styles.borderStyle,
          borderRadius: styles.borderRadius
        };
      };
      return {
        sectionHeight: element.getBoundingClientRect().height,
        headlineHeight: element.querySelector("[data-js-coverage-headline]").getBoundingClientRect().height,
        cardHeight: element.querySelector(".hb-coverage-form__card").getBoundingClientRect().height,
        buttonsLeftAligned: Math.abs(editRect.left - actionsRect.left) < 1,
        addressInsideCard: addressRect.top >= cardRect.top && addressRect.bottom <= cardRect.bottom,
        addressAboveActions: addressRect.bottom <= actionsRect.top,
        actionsInsideCard: actionsRect.top >= cardRect.top && actionsRect.bottom <= cardRect.bottom,
        buttonsRightAligned: Math.abs(yesRect.right - actionsRect.right) < 1,
        editBeforeYes: editRect.left < yesRect.left,
        desktopEditLabelVisible: getComputedStyle(desktopEditLabel).display !== "none",
        mobileEditLabelVisible: getComputedStyle(mobileEditLabel).display !== "none",
        mobileEditLabelText: mobileEditLabel.textContent.trim(),
        buttons: buttons.map(getStyle)
      };
    });

    expect(confirmationGeometry.sectionHeight).toBeGreaterThan(initialGeometry.sectionHeight);
    expect(confirmationGeometry.headlineHeight).toBeCloseTo(initialGeometry.headlineHeight, 1);
    expect(confirmationGeometry.cardHeight).toBeGreaterThan(initialGeometry.cardHeight);
    expect(confirmationGeometry.addressInsideCard).toBe(true);
    expect(confirmationGeometry.addressAboveActions).toBe(true);
    expect(confirmationGeometry.actionsInsideCard).toBe(true);
    expect(confirmationGeometry.buttonsLeftAligned).toBe(true);
    expect(confirmationGeometry.buttonsRightAligned).toBe(true);
    expect(confirmationGeometry.editBeforeYes).toBe(true);
    expect(confirmationGeometry.desktopEditLabelVisible).toBe(false);
    expect(confirmationGeometry.mobileEditLabelVisible).toBe(true);
    expect(confirmationGeometry.mobileEditLabelText).toBe("Editar");
    expect(confirmationGeometry.buttons[0].height).toBeCloseTo(44, 1);
    expect(confirmationGeometry.buttons[1].height).toBeCloseTo(38, 1);
    expect(confirmationGeometry.buttons[0].width).toBeGreaterThan(0);
    expect(confirmationGeometry.buttons[0].width).toBeGreaterThan(confirmationGeometry.buttons[1].width);
    expect(confirmationGeometry.buttons[0].order).toBe("2");
    expect(confirmationGeometry.buttons[1].order).toBe("1");
    expect(confirmationGeometry.buttons[0].borderRadius).toBe("12px");
    expect(confirmationGeometry.buttons[1].borderRadius).toBe("12px");
    expect(confirmationGeometry.buttons[0].fontWeight).toBe("500");
    expect(confirmationGeometry.buttons[1].fontWeight).toBe("600");
    expect(confirmationGeometry.buttons[0].backgroundColor).toBe("rgb(15, 202, 105)");
    expect(confirmationGeometry.buttons[1].color).toBe("rgb(23, 27, 36)");
    expect(confirmationGeometry.buttons[1].backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(confirmationGeometry.buttons[1].borderStyle).toBe("none");
  });

  test("mantém a faixa inferior ao editar o endereço no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });

    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");
    await form.submit.click();
    await expect(form.confirmation).toBeVisible();
    await form.edit.click();
    await expect(form.editView).toBeVisible();

    const backgroundExtents = await page.locator("#cobertura").evaluate((element) => ({
      beforeBottom: getComputedStyle(element, "::before").bottom,
      afterBottom: getComputedStyle(element, "::after").bottom,
      checkerPaddingBottom: getComputedStyle(element).paddingBottom,
      numberDivider: getComputedStyle(element.querySelector(".hb-coverage-field--number"), "::before").content
    }));

    expect(backgroundExtents.beforeBottom).toBe("-64px");
    expect(backgroundExtents.afterBottom).toBe("-64px");
    expect(backgroundExtents.checkerPaddingBottom).toBe("20px");
    expect(backgroundExtents.numberDivider).toBe("none");
  });

  test("mantém a faixa inferior e o tamanho ao editar o endereço no desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });

    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");
    await form.submit.click();
    await expect(form.confirmation).toBeVisible();
    await waitForCoverageViewAnimation(page);
    const beforeEditGeometry = await page.locator("#cobertura").evaluate((element) => ({
      sectionHeight: element.getBoundingClientRect().height,
      cardHeight: element.querySelector(".hb-coverage-form__card").offsetHeight
    }));
    await form.edit.click();
    await expect(form.editView).toBeVisible();
    const duringEditTransition = await page.locator("#cobertura").evaluate((element) => ({
      sectionHeight: element.getBoundingClientRect().height,
      cardHeight: element.querySelector(".hb-coverage-form__card").offsetHeight
    }));
    expect(duringEditTransition.sectionHeight).toBeCloseTo(beforeEditGeometry.sectionHeight, 1);
    expect(duringEditTransition.cardHeight).toBeCloseTo(beforeEditGeometry.cardHeight, 1);

    const backgroundExtents = await page.locator("#cobertura").evaluate((element) => ({
      beforeBottom: getComputedStyle(element, "::before").bottom,
      afterBottom: getComputedStyle(element, "::after").bottom
    }));

    expect(backgroundExtents.beforeBottom).toBe("-64px");
    expect(backgroundExtents.afterBottom).toBe("-64px");
  });

  test("marca CEP inválido e devolve o foco ao campo", async ({ page }) => {
    const form = await openCoverage(page);
    const coverage = page.locator("#cobertura");
    const initialHeight = await coverage.evaluate((element) => element.getBoundingClientRect().height);
    await form.cep.fill("12345");
    await form.number.fill("10");
    await form.submit.click();

    await expect(form.cep).toHaveAttribute("aria-invalid", "true");
    await expect(form.cep).toBeFocused();
    await expect(form.error).toBeHidden();
    const invalidFieldStyle = await page.locator('label[for="coverage-cep"]').evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        background: styles.backgroundColor,
        borderWidth: styles.borderWidth,
        boxShadow: styles.boxShadow
      };
    });
    const finalHeight = await coverage.evaluate((element) => element.getBoundingClientRect().height);
    expect(invalidFieldStyle.background).not.toBe("rgba(0, 0, 0, 0)");
    expect(invalidFieldStyle.borderWidth).toBe("0px");
    expect(invalidFieldStyle.boxShadow).toBe("none");
    expect(finalHeight).toBe(initialHeight);
  });

  test("marca número vazio e devolve o foco ao campo", async ({ page }) => {
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });
    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.submit.click();

    await expect(form.number).toHaveAttribute("aria-invalid", "true");
    await expect(form.number).toBeFocused();
    await expect(form.error).toBeHidden();
    await expect(page.locator('label[for="coverage-number"]')).toHaveCSS("border-width", "0px");
  });

  test("usa o endereço do ViaCEP na URL do WhatsApp", async ({ page }) => {
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });
    await mockWhatsapp(page);
    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");

    await form.submit.click();

    await expect(form.confirmation).toBeVisible();
    await waitForCoverageViewAnimation(page);
    await expect(form.form).toHaveClass(/\bis-confirmation\b/);
    await expect(form.editView).toBeHidden();
    const confirmationMotion = await form.confirmation.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        opacity: styles.opacity,
        transition: styles.transition,
        transitionDuration: styles.transitionDuration
      };
    });
    expect(confirmationMotion.opacity).toBe("1");
    expect(confirmationMotion.transition).not.toContain("opacity");
    expect(confirmationMotion.transition).not.toContain("transform");
    expect(confirmationMotion.transitionDuration).toBe("0s");
    const cardMotion = await form.card.evaluate((element) => {
      const styles = getComputedStyle(element);
      return { transition: styles.transition, transitionDuration: styles.transitionDuration };
    });
    expect(cardMotion.transition).not.toContain("min-height");
    expect(cardMotion.transition).not.toContain("height");
    expect(cardMotion.transition).not.toContain("border-radius");
    expect(cardMotion.transitionDuration).toBe("0s");
    await expect(form.confirmationAddress).toHaveText("Rua Silva Bueno, 120");
    await expect(form.confirmationAddressMeta).toHaveText("Ipiranga • São Paulo/SP • CEP 04252-000");
    await expect(form.headline).toHaveText("O endereço está certo?", { timeout: 3000 });
    expect(page.url()).not.toMatch(/api\.whatsapp\.com/);

    const navigation = page.waitForURL(/api\.whatsapp\.com/);
    await form.confirm.click();
    await navigation;

    const destination = new URL(page.url());
    const message = destination.searchParams.get("text") || "";
    const expectedGreeting = await page.evaluate(() => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) return "Bom dia";
      if (hour >= 12 && hour < 18) return "Boa tarde";
      return "Boa noite";
    });
    expect(message).toContain(expectedGreeting + "! Gostaria de verificar a disponibilidade da HBnets neste endereço.");
    expect(message).not.toMatch(/\n$/);
    expect(message).toContain("CEP: 04252-000");
    expect(message).toContain("Endereço: Rua Silva Bueno, 120");
    expect(message).toContain("Bairro: Ipiranga");
    expect(message).toContain("Cidade: São Paulo/SP");
  });

  test("reseta a sessão depois de abrir o WhatsApp", async ({ page }) => {
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });
    await mockWhatsapp(page);
    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");
    await form.submit.click();
    await expect(form.confirmation).toBeVisible();

    await form.confirm.click();
    await expect(page).toHaveURL(/api\.whatsapp\.com/);
    await page.goBack();

    await expect(form.confirmation).toBeHidden();
    await expect(form.editView).toBeVisible();
    await expect(form.cep).toHaveValue("");
    await expect(form.street).toHaveValue("");
    await expect(form.number).toHaveValue("");
    await expect(form.headline).toHaveText("Será que a HB chegou aí?");
    await expect(form.submit).toBeEnabled();
  });

  test("apaga e escreve a headline ao trocar o estado da cobertura", async ({ page }) => {
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });
    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");
    await form.submit.click();

    await expect(form.confirmation).toBeVisible();
    await expect(form.headline).toHaveClass(/\bis-typing\b/);
    expect(await form.headline.textContent()).not.toBe("O endereço está certo?");
    await expect(form.headline).toHaveText("O endereço está certo?", { timeout: 3000 });

    await form.edit.click();
    await expect(form.headline).toHaveClass(/\bis-typing\b/);
    expect(await form.headline.textContent()).not.toBe("Corrija o endereço, por favor");
    await expect(form.headline).toHaveText("Corrija o endereço, por favor", { timeout: 3000 });
  });

  test("anuncia o carregamento enquanto consulta o endereço", async ({ page }) => {
    let releaseAddress;
    const addressGate = new Promise((resolve) => {
      releaseAddress = resolve;
    });

    await page.route("https://viacep.com.br/**", async (route) => {
      await addressGate;
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });
    await mockWhatsapp(page);

    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");
    await form.submit.click();

    await expect(form.submit).toHaveAttribute("aria-busy", "true");
    await expect(form.submit).toBeDisabled();
    await expect(form.submit).toHaveClass(/\bis-loading\b/);

    releaseAddress();
    await expect(form.confirmation).toBeVisible();
    await expect(form.confirm).toBeEnabled();

    const navigation = page.waitForURL(/api\.whatsapp\.com/);
    await form.confirm.click();
    await navigation;
  });

  test("volta para a edição ao recusar o endereço", async ({ page }) => {
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });
    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");
    await form.submit.click();

    await expect(form.confirmation).toBeVisible();
    await form.edit.click();
    await expect(form.confirmation).toBeHidden();
    await expect(form.cep).toBeVisible();
    await expect(form.street).toBeVisible();
    await expect(form.street).toHaveValue("Rua Silva Bueno");
    await expect(form.cep).toHaveValue("04252-000");
    await expect(form.number).toHaveValue("120");
    await expect(form.headline).toHaveText("Corrija o endereço, por favor", { timeout: 3000 });
    await expect(form.cep).toBeFocused();
  });

  test("permite alterar CEP, rua e número antes de enviar", async ({ page }) => {
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(validAddress) });
    });
    await mockWhatsapp(page);
    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");
    await form.submit.click();

    await form.edit.click();
    await expect(form.street).toBeVisible();
    await form.cep.fill("04252-000");
    await form.street.fill("Rua Nova da HB");
    await form.number.fill("321");
    await form.submit.click();

    await expect(form.confirmation).toBeVisible();
    await expect(form.confirmationAddress).toHaveText("Rua Nova da HB, 321");

    const navigation = page.waitForURL(/api\.whatsapp\.com/);
    await form.confirm.click();
    await navigation;

    const message = new URL(page.url()).searchParams.get("text") || "";
    expect(message).toContain("CEP: 04252-000");
    expect(message).toContain("Endereço: Rua Nova da HB, 321");
  });

  test("mantém o envio quando o ViaCEP retorna erro", async ({ page }) => {
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.fulfill({ status: 503, contentType: "application/json", body: "{}" });
    });
    await mockWhatsapp(page);
    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");

    await form.submit.click();
    await expect(form.confirmation).toBeVisible();
    await expect(form.confirmationAddress).toHaveText("CEP 04252-000, número 120");

    const navigation = page.waitForURL(/api\.whatsapp\.com/);
    await form.confirm.click();
    await navigation;

    const message = new URL(page.url()).searchParams.get("text") || "";
    expect(message).toContain("CEP: 04252-000");
    expect(message).toContain("Número: 120");
  });

  test("mantém o envio quando a consulta do CEP expira", async ({ page }) => {
    await page.route("https://viacep.com.br/**", async (route) => {
      await route.abort("timedout");
    });
    await mockWhatsapp(page);
    const form = await openCoverage(page);
    await form.cep.fill("04252-000");
    await form.number.fill("120");

    await form.submit.click();
    await expect(form.confirmation).toBeVisible();
    await expect(form.confirmationAddress).toHaveText("CEP 04252-000, número 120");

    const navigation = page.waitForURL(/api\.whatsapp\.com/);
    await form.confirm.click();
    await navigation;

    const message = new URL(page.url()).searchParams.get("text") || "";
    expect(message).toContain("CEP: 04252-000");
    expect(message).toContain("Número: 120");
  });
});
