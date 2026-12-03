const { expect, test } = require("@playwright/test");

const routes = [
  "/",
  "/central-de-ajuda/",
  "/quem-somos/",
  "/redes-sociais/",
  "/quiz-plano/",
  "/trabalhe-conosco/",
  "/politica-de-privacidade/",
  "/termos-de-uso/",
  "/404.html"
];

function getHeaderIndicatorMetrics(page) {
  return page.evaluate(() => {
    const shell = document.querySelector(".header-shell");
    const activeTarget = document.querySelector(".primary-nav .nav-link.active")
      || document.querySelector(".primary-nav .nav-link");
    const indicator = getComputedStyle(shell, "::after");

    return {
      opacity: indicator.opacity,
      width: Number.parseFloat(indicator.width) || 0,
      activeWidth: activeTarget ? activeTarget.getBoundingClientRect().width : 0
    };
  });
}

test.describe("cabeçalho, menu e busca", () => {
  for (const route of routes) {
    test(`mantém a estrutura e os hooks consistentes em ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(route);

      await expect(page.locator("[data-js-header]")).toHaveCount(1);
      await expect(page.locator("[data-js-menu-trigger]")).toHaveCount(1);
      await expect(page.locator("[data-js-primary-nav]")).toHaveCount(1);
      await expect(page.locator("[data-js-header-search-trigger]")).toHaveCount(1);
      await expect(page.locator("[data-js-header-search-panel]")).toHaveCount(1);
      await expect(page.locator("[data-js-header-search-trigger]")).toHaveAttribute(
        "aria-controls",
        "header-search-panel"
      );
    });
  }

  test("leva o botão Ver planos de internet do header para os planos em todas as páginas", async ({ page }) => {
    const expectedHrefs = {
      "/": "#planos",
      "/central-de-ajuda/": "../index.html#planos",
      "/quem-somos/": "../index.html#planos",
      "/redes-sociais/": "../index.html#planos",
      "/quiz-plano/": "../index.html#planos",
      "/trabalhe-conosco/": "../index.html#planos",
      "/politica-de-privacidade/": "../index.html#planos",
      "/termos-de-uso/": "../index.html#planos",
      "/404.html": "/index.html#planos"
    };

    for (const route of routes) {
      await page.goto(route);
      const headerPlansButton = page.locator(".header-signup-btn");

      await expect(headerPlansButton).toHaveCount(1);
      await expect(headerPlansButton).toHaveText("Ver planos de internet");
      await expect(headerPlansButton).toHaveAttribute("href", expectedHrefs[route]);
      await expect(headerPlansButton).not.toHaveAttribute("target");
      await expect(headerPlansButton).not.toHaveAttribute("rel");
    }
  });

  test("usa o SVG preenchido de Wi-Fi no item de planos do menu", async ({ page }) => {
    const sharedPath = "M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9Zm8 8 3 3 3-3c-1.66-1.66-4.34-1.66-6 0Zm-4-4 2 2c2.76-2.76 7.24-2.76 10 0l2-2c-3.86-3.86-10.14-3.86-14 0Z";

    for (const route of routes) {
      await page.goto(route);
      await page.locator(".primary-nav .nav-link").filter({ hasText: "Para você" }).first().hover();

      const plansLink = page.locator(".nav-dropdown--shared a[href*='#planos']");

      await expect(plansLink).toHaveCount(1);
      await expect(plansLink.locator(".nav-dropdown__icon--plans")).toHaveCount(1);
      await expect(plansLink.locator(".nav-dropdown__icon--plans")).toHaveClass(/wifi-icon/);
      await expect(plansLink.locator(".nav-dropdown__icon--plans")).toHaveAttribute("fill", "currentColor");
      await expect(plansLink.locator(".nav-dropdown__icon--plans path")).toHaveAttribute("d", sharedPath);
      await expect(plansLink.locator(".nav-dropdown__icon--plans")).toHaveCSS("stroke", "none");
      await expect(plansLink.locator("img")).toHaveCount(0);
    }
  });

  test("usa o ícone webp no item de descobrir o plano do menu", async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      await page.locator(".primary-nav .nav-link").filter({ hasText: "Para você" }).first().hover();

      const quizLink = page
        .locator(".nav-dropdown--shared a")
        .filter({ hasText: "Descubra seu plano" });

      await expect(quizLink).toHaveCount(1);
      await expect(quizLink.locator(".nav-dropdown__icon--quiz")).toHaveCount(1);
      await expect(quizLink.locator(".nav-dropdown__icon--quiz")).toHaveAttribute("src", /quiz1-header\.webp$/);
      await expect(quizLink.locator("svg")).toHaveCount(0);
    }
  });

  test("mantém a headline dos planos visível ao clicar no CTA do header na home", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await page.locator(".header-signup-btn").click();
    await expect(page).toHaveURL(/#planos$/);
    await expect.poll(() => page.evaluate(() => {
      const plans = document.querySelector("#planos");
      const heading = plans?.querySelector(".hb-plans-header");
      const card = plans?.querySelector(".hb-plan");
      const headingBox = heading?.getBoundingClientRect();
      const cardBox = card?.getBoundingClientRect();
      const headerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--site-header-height")) || 0;
      return Boolean(
        headingBox
        && headingBox.top >= headerHeight - 2
        && headingBox.bottom <= window.innerHeight + 2
        && cardBox
        && cardBox.bottom <= window.innerHeight + 2
      );
    })).toBe(true);
  });

  test("remove Para condomínios do header e footer em todas as páginas", async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      await expect(page.getByText("Para condomínios", { exact: true })).toHaveCount(0);
    }
  });

  test("mantém apenas o tema claro e remove o controle de tema", async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);

      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await expect(page.locator("[data-theme-toggle]")).toHaveCount(0);
      await expect(page.locator('script[src*="site-boot.js"]')).toHaveCount(1);
      expect(await page.evaluate(() => Object.keys(window.localStorage))).toEqual([]);
    }
  });

  test("mantém o suporte WhatsApp sem negrito em todas as páginas", async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      const whatsappLink = page.locator(".nav-dropdown a:has(.nav-dropdown__icon--whatsapp)");

      await expect(whatsappLink).toHaveCount(1);
      await expect(whatsappLink).toHaveCSS("font-weight", "400");
      const whatsappUrl = new URL(await whatsappLink.getAttribute("href"));
      expect(whatsappUrl.searchParams.has("text")).toBe(false);
    }
  });

  test("mantém o botão WhatsApp da busca sem negrito", async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      const whatsappButton = page.locator(".search-action-btn--whatsapp");

      await expect(whatsappButton).toHaveCSS("font-weight", "400");

      const emphasizedText = whatsappButton.locator("strong");
      if (await emphasizedText.count()) {
        await expect(emphasizedText).toHaveCSS("font-weight", "400");
      }
    }
  });

  test("mantém o botão de planos da busca sem negrito", async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      const plansButton = page.locator(".search-action-btn--subscribe");

      await expect(plansButton).toHaveCount(1);
      await expect(plansButton).toHaveCSS("font-weight", "400");

      const emphasizedText = plansButton.locator("strong");
      if (await emphasizedText.count()) {
        await expect(emphasizedText).toHaveCSS("font-weight", "400");
      }
    }
  });

  test("mantém o header sem brilho no canto superior em todos os temas", async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);

      for (const theme of ["light"]) {
        await page.locator("html").evaluate((element, nextTheme) => {
          element.dataset.theme = nextTheme;
        }, theme);

        await expect(page.locator(".site-header")).toHaveCSS("background-image", "none");
      }
    }
  });

  test("mantém menu e busca como estados independentes no desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const menuTrigger = page.locator("[data-js-menu-trigger]");
    const searchTrigger = page.locator("[data-js-header-search-trigger]");
    const searchPanel = page.locator("[data-js-header-search-panel]");
    const searchInput = page.locator("[data-js-header-search-input]");

    await expect(searchTrigger).toHaveAttribute("aria-controls", "header-search-panel");
    await expect(searchTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(menuTrigger).toHaveAttribute("aria-expanded", "false");

    await searchTrigger.click();

    await expect(searchTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(menuTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(searchPanel).toHaveAttribute("aria-hidden", "false");
    await expect(searchPanel).not.toHaveAttribute("inert", "");
    await expect(searchInput).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(searchTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(searchPanel).toHaveAttribute("aria-hidden", "true");
    await expect(searchPanel).toHaveAttribute("inert", "");
    await expect(searchTrigger).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => !document.querySelector("[data-js-header-search-panel]")?.contains(document.activeElement)))
      .toBe(true);
  });

  test("mantém os nomes do menu sem card de fundo no hover", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const menuLink = page.locator(".primary-nav .nav-link").filter({ hasText: "A HBnets" }).first();
    await menuLink.hover();

    await expect.poll(() => menuLink.evaluate((element) => window.getComputedStyle(element, "::before").display)).toBe("none");
  });

  test("mantém a barrinha no menu atual e reduz durante o hover", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const headerShell = page.locator(".header-shell");
    const menuLink = page.locator(".primary-nav .nav-link").filter({ hasText: "A HBnets" }).first();
    const searchTrigger = page.locator("[data-js-header-search-trigger]");

    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.opacity)).toBe("1");
    const defaultState = await getHeaderIndicatorMetrics(page);
    expect(defaultState.width).toBeGreaterThan(defaultState.activeWidth * 0.9);

    await menuLink.hover();
    await expect.poll(() => headerShell.evaluate((element) => getComputedStyle(element, "::after").opacity)).toBe("1");
    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.width))
      .toBeLessThan(defaultState.activeWidth * 0.6);
    await expect.poll(() => headerShell.evaluate((element) => getComputedStyle(element, "::after").transitionProperty))
      .not.toContain("opacity");

    await searchTrigger.hover();
    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.width))
      .toBeGreaterThan(defaultState.activeWidth * 0.9);

    await page.mouse.move(0, 0);
    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.opacity)).toBe("1");
    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.width))
      .toBeGreaterThan(defaultState.activeWidth * 0.9);
  });

  test("mantém a barrinha no botão enquanto o card está em hover", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const headerShell = page.locator(".header-shell");
    const menuLink = page.locator(".primary-nav .nav-link").filter({ hasText: "A HBnets" }).first();
    const sharedDropdown = page.locator(".nav-dropdown--shared");

    await menuLink.hover();
    await expect(sharedDropdown).toHaveClass(/is-open/);
    await expect.poll(() => headerShell.evaluate((element) => getComputedStyle(element, "::after").opacity)).toBe("1");

    await sharedDropdown.locator("a").first().hover();
    const menuLinkMetrics = await menuLink.evaluate((element) => {
      const shell = element.closest(".header-shell");
      const shellRect = shell.getBoundingClientRect();
      const linkRect = element.getBoundingClientRect();
      return {
        width: linkRect.width,
        center: linkRect.left - shellRect.left + linkRect.width / 2
      };
    });
    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.opacity)).toBe("1");
    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.width))
      .toBeLessThan(menuLinkMetrics.width * 0.6);
    await expect.poll(() => menuLink.evaluate((element) => {
      const shell = element.closest(".header-shell");
      const shellRect = shell.getBoundingClientRect();
      const linkRect = element.getBoundingClientRect();
      const styles = getComputedStyle(shell);
      const indicatorX = Number.parseFloat(styles.getPropertyValue("--header-indicator-x")) || 0;
      const indicatorWidth = Number.parseFloat(styles.getPropertyValue("--header-indicator-w")) || 0;
      return Math.abs(indicatorX + indicatorWidth / 2 - (linkRect.left - shellRect.left + linkRect.width / 2));
    })).toBeLessThan(1);

    await page.mouse.move(0, 0);
    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.width))
      .toBeGreaterThan(menuLinkMetrics.width * 0.9);
  });

  test("transforma o card do menu ao trocar o item no desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const nav = page.locator("[data-js-primary-nav]");
    const items = nav.locator(":scope > .nav-item");
    const sharedDropdown = nav.locator(".nav-dropdown--shared");

    for (const theme of ["light"]) {
      await page.locator("html").evaluate((element, nextTheme) => {
        element.dataset.theme = nextTheme;
      }, theme);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(520);

      await items.nth(0).hover();
      await expect(sharedDropdown).toHaveClass(/is-open/);
      await expect(sharedDropdown).toContainText("Planos de internet");
      await expect(sharedDropdown).toContainText("Descubra seu plano");
      await sharedDropdown.locator("a").first().hover();
      await expect(sharedDropdown).toBeVisible();

      const surface = await page.evaluate(() => {
        const header = getComputedStyle(document.querySelector(".site-header"));
        const dropdown = getComputedStyle(document.querySelector(".nav-dropdown--shared"));
        return {
          headerBackground: header.background,
          dropdownBackground: dropdown.background,
          headerBackgroundImage: header.backgroundImage,
          dropdownBackgroundImage: dropdown.backgroundImage,
          headerBackdropFilter: header.backdropFilter,
          dropdownBackdropFilter: dropdown.backdropFilter,
          headerBoxShadow: header.boxShadow,
          dropdownBoxShadow: dropdown.boxShadow,
        };
      });
      expect(surface.dropdownBackground).toBe(surface.headerBackground);
      expect(surface.dropdownBackgroundImage).toBe(surface.headerBackgroundImage);
      expect(surface.dropdownBackdropFilter).toBe(surface.headerBackdropFilter);
      expect(surface.dropdownBoxShadow).toBe(surface.headerBoxShadow);

      const firstBox = await sharedDropdown.boundingBox();
      const firstTransition = await sharedDropdown.evaluate((element) => ({
        duration: getComputedStyle(element).transitionDuration,
        transform: getComputedStyle(element).transform,
        borderRadius: getComputedStyle(element).borderRadius
      }));
      expect(firstBox).not.toBeNull();
      expect(firstTransition.duration).toContain("0.3s");
      expect(firstTransition.transform).toContain("matrix");
      expect(firstTransition.borderRadius).toBe("0px 0px 16px 16px");

      const firstAlignment = await page.evaluate(() => {
        const nav = document.querySelector("[data-js-primary-nav]");
        const item = nav ? nav.querySelector(":scope > .nav-item") : null;
        const link = item ? item.querySelector(".nav-link") : null;
        const dropdown = nav ? nav.querySelector(".nav-dropdown--shared") : null;
        if (!link || !dropdown) {
          return null;
        }
        const linkRect = link.getBoundingClientRect();
        const dropdownRect = dropdown.getBoundingClientRect();
        return Math.abs((linkRect.left + linkRect.width / 2) - (dropdownRect.left + dropdownRect.width / 2));
      });
      expect(firstAlignment).not.toBeNull();
      expect(firstAlignment).toBeLessThan(1);

      await items.nth(1).hover();
      await expect(sharedDropdown).toHaveCount(1);
      await expect(sharedDropdown).toContainText("Quem somos");
      await expect(sharedDropdown).toContainText("Nosso endereço");
      await expect(sharedDropdown.locator("a")).toHaveCount(4);

      const switchingState = await sharedDropdown.locator("a").first().evaluate((element) => {
        const dropdown = element.closest(".nav-dropdown--shared");
        const style = getComputedStyle(element);
        return {
          className: dropdown ? dropdown.className : "",
          animationName: style.animationName,
          animationDuration: style.animationDuration,
          slideOffset: dropdown ? getComputedStyle(dropdown).getPropertyValue("--nav-dropdown-slide-x").trim() : ""
        };
      });
      expect(switchingState.className).toContain("is-switching");
      expect(switchingState.animationName).toBe("hb-nav-dropdown-item-switch-in");
      expect(switchingState.animationDuration).toContain("0.36s");
      expect(switchingState.slideOffset).toBe("18px");

      await page.waitForTimeout(520);

      const secondBox = await sharedDropdown.boundingBox();
      expect(secondBox).not.toBeNull();
      expect(secondBox.width).toBeGreaterThan(firstBox.width);
      expect(secondBox.x).toBeGreaterThan(firstBox.x);

      const secondAlignment = await page.evaluate(() => {
        const nav = document.querySelector("[data-js-primary-nav]");
        const item = nav ? nav.querySelectorAll(":scope > .nav-item")[1] : null;
        const link = item ? item.querySelector(".nav-link") : null;
        const dropdown = nav ? nav.querySelector(".nav-dropdown--shared") : null;
        if (!link || !dropdown) {
          return null;
        }
        const linkRect = link.getBoundingClientRect();
        const dropdownRect = dropdown.getBoundingClientRect();
        return Math.abs((linkRect.left + linkRect.width / 2) - (dropdownRect.left + dropdownRect.width / 2));
      });
      expect(secondAlignment).not.toBeNull();
      expect(secondAlignment).toBeLessThan(1);

      await page.mouse.move(0, 0);
      await page.waitForTimeout(520);
      await expect(sharedDropdown).toHaveCSS("visibility", "hidden");
    }
  });

  test("fecha o card ao clicar no espaço vazio do header sem usar fade", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const menu = page.locator("[data-js-primary-nav]");
    const menuLink = page.locator(".primary-nav .nav-link").filter({ hasText: "Ajuda" }).first();
    const sharedDropdown = menu.locator(".nav-dropdown--shared");

    await menuLink.hover();
    await expect(sharedDropdown).toHaveClass(/is-open/);

    const openState = await sharedDropdown.evaluate((element) => {
      const styles = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return {
        height: rect.height,
        opacity: styles.opacity,
        transitionProperty: styles.transitionProperty,
        transitionDuration: styles.transitionDuration
      };
    });
    expect(openState.opacity).toBe("1");
    expect(openState.transitionProperty).not.toContain("opacity");
    expect(openState.transitionDuration).toContain("0.3s");

    const emptyHeaderPoint = await page.evaluate(() => {
      const nav = document.querySelector("[data-js-primary-nav]");
      const items = nav ? [...nav.querySelectorAll(":scope > .nav-item")] : [];
      const navRect = nav ? nav.getBoundingClientRect() : null;
      const lastItem = items[items.length - 1];
      const lastItemRect = lastItem ? lastItem.getBoundingClientRect() : null;
      if (!navRect || !lastItemRect) return null;
      return {
        x: Math.min(lastItemRect.right + 24, navRect.right - 8),
        y: navRect.top + navRect.height / 2
      };
    });
    expect(emptyHeaderPoint).not.toBeNull();
    if (!emptyHeaderPoint) throw new Error("Não foi possível encontrar o espaço vazio do header.");

    await page.mouse.click(emptyHeaderPoint.x, emptyHeaderPoint.y);
    await expect(sharedDropdown).toHaveAttribute("aria-hidden", "true");
    await expect(sharedDropdown).toHaveAttribute("hidden", "");
    await expect(sharedDropdown).toHaveCSS("display", "none");
    await expect.poll(() => sharedDropdown.boundingBox()).toBeNull();
  });

  test("fecha o card convergindo para o centro", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const menu = page.locator("[data-js-primary-nav]");
    const menuLink = page.locator(".primary-nav .nav-link").filter({ hasText: "Ajuda" }).first();
    const sharedDropdown = menu.locator(".nav-dropdown--shared");

    await menuLink.hover();
    await expect(sharedDropdown).toHaveClass(/is-open/);
    await page.waitForTimeout(360);

    const openMetrics = await sharedDropdown.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return {
        center: rect.left + rect.width / 2
      };
    });

    const closingMetrics = await page.evaluate(() => {
      const nav = document.querySelector("[data-js-primary-nav]");
      const dropdown = document.querySelector(".nav-dropdown--shared");
      nav?.dispatchEvent(new Event("pointerleave"));
      if (!dropdown) {
        return null;
      }
      const rect = dropdown.getBoundingClientRect();
      return {
        className: dropdown.className,
        center: rect.left + rect.width / 2
      };
    });

    expect(closingMetrics).not.toBeNull();
    expect(closingMetrics?.className).toContain("is-closing");
    expect(Math.abs((closingMetrics?.center || 0) - openMetrics.center)).toBeLessThan(1);
  });

  test("move a superfície roxa entre os itens de todos os menus", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("html").evaluate((element) => {
      element.dataset.theme = "light";
    });

    const nav = page.locator("[data-js-primary-nav]");
    const items = nav.locator(":scope > .nav-item");
    const sharedDropdown = nav.locator(".nav-dropdown--shared");

    for (const itemIndex of [0, 1, 2]) {
      await items.nth(itemIndex).hover();
      await expect(sharedDropdown).toHaveClass(/is-open/);

      const links = sharedDropdown.locator("a");
      await links.first().hover();
      const firstHighlight = await sharedDropdown.evaluate((element) => {
        const style = getComputedStyle(element);
        const highlight = getComputedStyle(element, "::before");
        return {
          className: element.className,
          y: style.getPropertyValue("--nav-dropdown-highlight-y").trim(),
          opacity: highlight.opacity,
          backgroundColor: highlight.backgroundColor,
          linkColor: getComputedStyle(element.querySelector("a")).color,
          iconColor: getComputedStyle(element.querySelector("a .nav-dropdown__icon")).color,
          transitionProperty: highlight.transitionProperty,
          transitionDuration: highlight.transitionDuration,
        };
      });

      await links.nth(1).hover();
      const secondHighlight = await sharedDropdown.evaluate((element) => ({
        y: getComputedStyle(element).getPropertyValue("--nav-dropdown-highlight-y").trim(),
        opacity: getComputedStyle(element, "::before").opacity,
      }));

      expect(firstHighlight.className).toContain("is-nav-dropdown-highlight-visible");
      expect(firstHighlight.opacity).toBe("1");
      expect(firstHighlight.backgroundColor).toBe("rgba(98, 27, 145, 0.08)");
      expect(firstHighlight.linkColor).toBe("rgb(76, 86, 101)");
      expect(firstHighlight.iconColor).toBe("rgb(76, 86, 101)");
      expect(firstHighlight.transitionProperty).toContain("transform");
      expect(firstHighlight.transitionDuration).toContain("0.22s");
      expect(firstHighlight.y).not.toBe(secondHighlight.y);
      expect(secondHighlight.opacity).toBe("1");
    }
  });

  test("mostra a superfície roxa instantaneamente na primeira entrada e na reentrada", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("html").evaluate((element) => {
      element.dataset.theme = "light";
    });

    const nav = page.locator("[data-js-primary-nav]");
    const items = nav.locator(":scope > .nav-item");
    const sharedDropdown = nav.locator(".nav-dropdown--shared");
    const readHighlightGeometry = () => page.evaluate(() => {
      const dropdown = document.querySelector(".nav-dropdown--shared");
      const link = dropdown?.querySelector("a");
      if (!dropdown || !link) {
        return null;
      }

      const linkRect = link.getBoundingClientRect();
      const highlight = getComputedStyle(dropdown, "::before");
      return {
        linkWidth: linkRect.width,
        linkHeight: linkRect.height,
        highlightWidth: Number.parseFloat(highlight.width),
        highlightHeight: Number.parseFloat(highlight.height),
        opacity: highlight.opacity,
        isAppearingInstantly: dropdown.classList.contains("is-nav-dropdown-highlight-appearing-instantly")
      };
    });

    await page.mouse.move(0, 0);
    await items.nth(1).hover();
    await expect(sharedDropdown).toHaveClass(/is-open/);
    await sharedDropdown.locator("a").first().hover();
    const firstHighlight = await readHighlightGeometry();

    expect(firstHighlight).not.toBeNull();
    expect(firstHighlight?.highlightWidth).toBeCloseTo(firstHighlight?.linkWidth, 1);
    expect(firstHighlight?.highlightHeight).toBeCloseTo(firstHighlight?.linkHeight, 1);
    expect(firstHighlight?.opacity).toBe("1");
    expect(firstHighlight?.isAppearingInstantly).toBe(false);

    await page.mouse.move(0, 0);
    await expect(sharedDropdown).toHaveCSS("visibility", "hidden");

    await items.nth(1).hover();
    await expect(sharedDropdown).toHaveClass(/is-open/);
    await sharedDropdown.locator("a").first().hover();
    const reenteredHighlight = await readHighlightGeometry();

    expect(reenteredHighlight).not.toBeNull();
    expect(reenteredHighlight?.highlightWidth).toBeCloseTo(reenteredHighlight?.linkWidth, 1);
    expect(reenteredHighlight?.highlightHeight).toBeCloseTo(reenteredHighlight?.linkHeight, 1);
    expect(reenteredHighlight?.opacity).toBe("1");
    expect(reenteredHighlight?.isAppearingInstantly).toBe(false);
  });

  test("fecha a busca pelo controle visual e devolve o foco ao gatilho", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const searchTrigger = page.locator("[data-js-header-search-trigger]");
    await searchTrigger.click();
    await page.locator("[data-js-header-search-close]").click();

    await expect(searchTrigger).toBeFocused();
    await expect(searchTrigger).toHaveAttribute("aria-expanded", "false");
  });

  test("pressiona os controles do modo pesquisa", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const searchTrigger = page.locator("[data-js-header-search-trigger]");
    await searchTrigger.click();
    await expect(page.locator("html")).toHaveClass(/header-search-open/);
    await expect(page.locator(".header-search-panel .search-action-btn")).toHaveCount(2);
    await expect(page.locator(".header-search-result")).toHaveCount(5);
    await expect(page.locator(".header-search-aside a")).toHaveCount(2);

    await page.evaluate(() => {
      document.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
      }, true);
    });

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
      const readStyle = () => locator.evaluate((element) => {
        const style = getComputedStyle(element);
        const origin = style.transformOrigin.split(/\s+/).map((value) => Number.parseFloat(value));
        return {
          translateY: Number.parseFloat(style.translate.split(/\s+/).at(-1)),
          scale: Number.parseFloat(style.scale),
          translate: style.translate,
          scaleValue: style.scale,
          boxShadow: style.boxShadow,
          animationName: style.animationName,
          animationDuration: style.animationDuration,
          originX: origin[0],
          originY: origin[1],
          width: Number.parseFloat(style.width),
          height: Number.parseFloat(style.height),
        };
      });
      const pressedStyle = await readStyle();
      await page.mouse.up();
      return { pressedStyle, releasedStyle: await readStyle() };
    };

    const controls = [
      page.locator("[data-js-header-search-close]"),
      ...await page.locator(".header-search-panel .search-action-btn").all(),
      ...await page.locator(".header-search-result").all(),
      ...await page.locator(".header-search-aside a").all(),
    ];

    for (const control of controls) {
      await expect(control).toBeVisible();
      const press = await pressAndRead(control);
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

    const searchPress = await pressAndRead(searchTrigger);
    expect(searchPress.pressedStyle.animationName).toBe("none");
    expect(searchPress.pressedStyle.scaleValue).toBe("none");
    expect(searchPress.pressedStyle.translate).toBe("none");
  });

  test("Área do cliente fica do mesmo tamanho que Ver planos de internet no celular", async ({ page }) => {
    const readDimensions = (locator) => locator.evaluate((element) => {
      const computed = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        minHeight: computed.minHeight,
        padding: computed.padding,
        gap: computed.gap
      };
    });

    for (const theme of ["light"]) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/");
      await page.locator("html").evaluate((element, nextTheme) => {
        element.dataset.theme = nextTheme;
      }, theme);
      await page.locator("[data-js-menu-trigger]").click();

      const mobileButton = page.locator(".primary-nav .mobile-client-menu-btn");
      const mobileSignupButton = page.locator(".primary-nav .mobile-signup-menu-btn");
      await expect(mobileButton).toBeVisible();
      await expect(mobileSignupButton).toBeVisible();

      const [clientDimensions, signupDimensions] = await Promise.all([
        readDimensions(mobileButton),
        readDimensions(mobileSignupButton)
      ]);

      expect(clientDimensions).toEqual(signupDimensions);
    }
  });

  test("cancela o foco pendente quando a busca fecha imediatamente", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const searchTrigger = page.locator("[data-js-header-search-trigger]");
    const searchInput = page.locator("[data-js-header-search-input]");

    await searchTrigger.click();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(220);

    await expect(searchTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(searchTrigger).toBeFocused();
    await expect(searchInput).not.toBeFocused();
  });

  test("fecha o menu móvel com Escape e devolve o foco ao gatilho", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuTrigger = page.locator("[data-js-menu-trigger]");
    const menu = page.locator("[data-js-primary-nav]");

    await expect(menu).toHaveAttribute("inert", "");
    await expect(menu).toHaveAttribute("aria-hidden", "true");

    await menuTrigger.click();

    await expect(menuTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(menu).not.toHaveAttribute("inert", "");
    await expect(menu).toHaveAttribute("aria-hidden", "false");
    await menu.locator("a").first().focus();
    await expect(menu.locator("a").first()).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(menuTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toHaveAttribute("inert", "");
    await expect(menu).toHaveAttribute("aria-hidden", "true");
    await expect(menuTrigger).toBeFocused();
  });

  test("abrir a busca enquanto o menu está aberto transfere o estado corretamente", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuTrigger = page.locator("[data-js-menu-trigger]");
    const searchTrigger = page.locator("[data-js-header-search-trigger]");
    const searchPanel = page.locator("[data-js-header-search-panel]");
    const menu = page.locator("[data-js-primary-nav]");

    await menuTrigger.click();
    await expect(menuTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(menu).not.toHaveAttribute("inert", "");

    await searchTrigger.click();

    await expect(searchPanel).not.toHaveAttribute("inert", "");
    await expect(searchPanel).toHaveAttribute("aria-hidden", "false");
    await expect(searchTrigger).toHaveAttribute("aria-expanded", "true");
    const darkSearchIcon = page.locator(".header-search-open .brand-icon--dark");
    const lightSearchIcon = page.locator(".header-search-open .brand-icon--light");

    await expect(darkSearchIcon).toHaveAttribute("src", "imgs/hbicon-transparent.png?v=20260911-2");
    await expect(lightSearchIcon).toHaveAttribute("src", "imgs/hbicon-search-light.webp");
    await expect(darkSearchIcon).toHaveCSS("display", "none");
    await expect(lightSearchIcon).toHaveCSS("display", "block");

    await expect(menuTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(menuTrigger).toHaveAttribute("aria-label", "Fechar busca");
    await expect(menuTrigger).toHaveAttribute("aria-controls", "header-search-panel");
    await expect(menu).toHaveAttribute("inert", "");
    await expect(menu).not.toHaveClass(/is-open/);
  });

  test("transforma o menu em X e fecha a busca ao ser pressionado", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuTrigger = page.locator("[data-js-menu-trigger]");
    const searchTrigger = page.locator("[data-js-header-search-trigger]");
    const searchPanel = page.locator("[data-js-header-search-panel]");
    const menu = page.locator("[data-js-primary-nav]");
    const menuLines = menuTrigger.locator("span:not(.sr-only)");

    await searchTrigger.click();

    await expect(menuTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(menuTrigger).toHaveAttribute("aria-label", "Fechar busca");
    await expect(menuTrigger).toHaveAttribute("aria-controls", "header-search-panel");
    await expect(menuLines).toHaveCount(3);
    await expect(menuLines.nth(0)).toHaveCSS("transform", /matrix/);
    await expect(menuLines.nth(1)).toHaveCSS("opacity", "0");
    await expect(menuLines.nth(2)).toHaveCSS("transform", /matrix/);

    await menuTrigger.click();

    await expect(searchPanel).toHaveAttribute("aria-hidden", "true");
    await expect(searchPanel).toHaveAttribute("inert", "");
    await expect(menuTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(menuTrigger).toHaveAttribute("aria-label", "Abrir menu");
    await expect(menuTrigger).toHaveAttribute("aria-controls", "primary-nav");
    await expect(menu).not.toHaveClass(/is-open/);
    await expect(page.locator("html")).not.toHaveClass(/header-search-open/);
  });
});
