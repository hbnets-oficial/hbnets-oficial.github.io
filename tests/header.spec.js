const { CONSENT_KEY, expect, test } = require("./support/fixtures");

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
    // O cabeçalho vem de partials/header.html: na home o botão aponta para a âncora dos combos e nas
    // outras páginas para /#combos, o endereço limpo da home.
    const expectedHrefs = {
      "/": "#combos",
      "/central-de-ajuda/": "/#combos",
      "/quem-somos/": "/#combos",
      "/redes-sociais/": "/#combos",
      "/trabalhe-conosco/": "/#combos",
      "/politica-de-privacidade/": "/#combos",
      "/termos-de-uso/": "/#combos",
      "/404.html": "/#combos"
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
      await page.locator(".primary-nav .nav-link").filter({ hasText: "Planos" }).first().hover();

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

  // O item "Descubra seu plano" saiu junto com o questionário. O menu Planos agora tem os combos e os
  // planos de internet, cada um com um ícone SVG.
  test("leva o menu Planos para os combos e para os planos de internet", async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      await page.locator(".primary-nav .nav-link").filter({ hasText: "Planos" }).first().hover();

      // Na home a montagem deixa só a âncora; nas outras páginas o link leva para a home.
      const homePrefix = route === "/" ? "" : "/";
      const dropdownLinks = page.locator(".nav-dropdown--shared a");
      await expect(dropdownLinks).toHaveText(["Combos promocionais", "Planos de internet"]);
      await expect(dropdownLinks.nth(0)).toHaveAttribute("href", `${homePrefix}#combos`);
      await expect(dropdownLinks.nth(1)).toHaveAttribute("href", `${homePrefix}#planos`);
      await expect(dropdownLinks.nth(0).locator("svg.nav-dropdown__icon--combos")).toHaveCount(1);
      await expect(dropdownLinks.locator("img")).toHaveCount(0);
      await expect(page.locator(".nav-dropdown--shared").getByText("Descubra seu plano")).toHaveCount(0);
    }
  });

  test("mantém a headline dos planos visível ao clicar no CTA do header na home", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await page.locator(".header-signup-btn").click();
    await expect(page).toHaveURL(/#combos$/);
    await expect.poll(() => page.evaluate(() => {
      const plans = document.querySelector("#combos");
      const heading = plans?.querySelector(".hb-plans-header");
      const card = [...(plans?.querySelectorAll(".hb-plan__combo-name") || [])].find((element) => element.getClientRects().length);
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
      // A única chave guardada é a escolha do aviso de cookies, gravada pela fixture antes da visita.
      expect(await page.evaluate(() => Object.keys(window.localStorage))).toEqual([CONSENT_KEY]);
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
    // A barrinha desliza (transform e width). A transição de opacity, presente desde a importação em
    // src/styles/components/streaming.css, só age ao aparecer e sumir: durante o hover a opacidade fica em 1.
    const indicatorTransition = await headerShell.evaluate((element) => getComputedStyle(element, "::after").transitionProperty);
    expect(indicatorTransition).toContain("transform");
    expect(indicatorTransition).toContain("width");
    expect((await getHeaderIndicatorMetrics(page)).opacity).toBe("1");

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

    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.opacity)).toBe("1");
    const defaultState = await getHeaderIndicatorMetrics(page);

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

    // Ao sair, a barrinha volta para o item padrão do menu (Planos), não para A HBnets.
    await page.mouse.move(0, 0);
    await expect.poll(() => getHeaderIndicatorMetrics(page).then((state) => state.width))
      .toBeGreaterThan(defaultState.activeWidth * 0.9);
  });

  test("transforma o card do menu ao trocar o item no desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const nav = page.locator("[data-js-primary-nav]");
    const items = nav.locator(":scope > .nav-item");
    const sharedDropdown = nav.locator(".nav-dropdown--shared");
    // Planos é o primeiro item e A HBnets o terceiro (TV e Streaming fica entre eles).
    const aboutItemIndex = 2;
    await expect(items.nth(aboutItemIndex).locator(".nav-link")).toHaveText("A HBnets");

    for (const theme of ["light"]) {
      await page.locator("html").evaluate((element, nextTheme) => {
        element.dataset.theme = nextTheme;
      }, theme);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(520);

      await items.nth(0).hover();
      await expect(sharedDropdown).toHaveClass(/is-open/);
      await expect(sharedDropdown).toContainText("Combos promocionais");
      await expect(sharedDropdown).toContainText("Planos de internet");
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

      await items.nth(aboutItemIndex).hover();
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
      // Quem se move é o card: desde a importação, streaming.css desliga a animação própria dos itens
      // (.is-changing > a { animation: none }) no desktop.
      expect(switchingState.className).toContain("is-switching");
      expect(switchingState.animationName).toBe("none");
      expect(switchingState.slideOffset).toBe("18px");

      await page.waitForTimeout(520);

      const secondBox = await sharedDropdown.boundingBox();
      expect(secondBox).not.toBeNull();
      expect(secondBox.height).toBeGreaterThan(firstBox.height);
      expect(secondBox.x).toBeGreaterThan(firstBox.x);

      const secondAlignment = await page.evaluate((index) => {
        const nav = document.querySelector("[data-js-primary-nav]");
        const item = nav ? nav.querySelectorAll(":scope > .nav-item")[index] : null;
        const link = item ? item.querySelector(".nav-link") : null;
        const dropdown = nav ? nav.querySelector(".nav-dropdown--shared") : null;
        if (!link || !dropdown) {
          return null;
        }
        const linkRect = link.getBoundingClientRect();
        const dropdownRect = dropdown.getBoundingClientRect();
        return Math.abs((linkRect.left + linkRect.width / 2) - (dropdownRect.left + dropdownRect.width / 2));
      }, aboutItemIndex);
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

    await expect(items).toHaveCount(4);
    for (const itemIndex of [0, 1, 2, 3]) {
      await items.nth(itemIndex).hover();
      await expect(sharedDropdown).toHaveClass(/is-open/);

      // "Ver tudo", no menu TV e Streaming, tem fundo lilás próprio e fica fora da superfície que desliza.
      const links = sharedDropdown.locator('a:not(.streaming-menu-link--guide[href="/tv-e-streaming/"])');
      await links.first().hover();
      const firstHighlight = await sharedDropdown.evaluate((element) => {
        const style = getComputedStyle(element);
        const highlight = getComputedStyle(element, "::before");
        const link = element.querySelector('a:not(.streaming-menu-link--guide[href="/tv-e-streaming/"])');
        return {
          className: element.className,
          y: style.getPropertyValue("--nav-dropdown-highlight-y").trim(),
          opacity: highlight.opacity,
          backgroundColor: highlight.backgroundColor,
          linkColor: getComputedStyle(link).color,
          // Os itens de TV e Streaming usam logotipos e ícones próprios, sem a cor do texto.
          iconColor: link.querySelector(".nav-dropdown__icon") ? getComputedStyle(link.querySelector(".nav-dropdown__icon")).color : null,
          transitionProperty: highlight.transitionProperty,
          transitionDuration: highlight.transitionDuration,
        };
      });

      await links.nth(1).hover();
      await expect.poll(() => sharedDropdown.evaluate((element) => getComputedStyle(element).getPropertyValue("--nav-dropdown-highlight-y").trim()))
        .not.toBe(firstHighlight.y);
      const secondHighlight = await sharedDropdown.evaluate((element) => ({
        y: getComputedStyle(element).getPropertyValue("--nav-dropdown-highlight-y").trim(),
        opacity: getComputedStyle(element, "::before").opacity,
      }));

      expect(firstHighlight.className).toContain("is-nav-dropdown-highlight-visible");
      expect(firstHighlight.opacity).toBe("1");
      expect(firstHighlight.backgroundColor).toBe("rgba(98, 27, 145, 0.08)");
      // #39333f, com !important em src/styles/components/streaming.css desde a importação.
      expect(firstHighlight.linkColor).toBe("rgb(57, 51, 63)");
      if (firstHighlight.iconColor !== null) {
        expect(firstHighlight.iconColor).toBe("rgb(57, 51, 63)");
      }
      expect(firstHighlight.transitionProperty).toContain("transform");
      // O menu TV e Streaming desliza um pouco mais devagar (360ms) por causa da grade de aplicativos.
      expect(firstHighlight.transitionDuration).toMatch(/^0\.(?:22|36)s/);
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

    // A HBnets (terceiro item) tem uma lista simples de links, sem o destaque próprio de "Ver tudo".
    const aboutItem = items.nth(2);
    await expect(aboutItem.locator(".nav-link")).toHaveText("A HBnets");

    await page.mouse.move(0, 0);
    await aboutItem.hover();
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

    await aboutItem.hover();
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

    // site-boot.js troca de página num ouvinte de clique em document (fase de captura) registrado antes
    // deste teste. O bloqueio fica em window, que recebe o clique antes de document.
    await page.evaluate(() => {
      window.addEventListener("click", (event) => {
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
          transitionProperty: style.transitionProperty,
          originX: origin[0],
          originY: origin[1],
          width: Number.parseFloat(style.width),
          height: Number.parseFloat(style.height),
        };
      });
      const pressedStyle = await readStyle();
      await page.mouse.up();
      // A volta também é animada (scale em 120 a 140ms): espera terminar antes de ler.
      await expect.poll(() => locator.evaluate((element) => getComputedStyle(element).scale)).toBe("1");
      return { pressedStyle, releasedStyle: await readStyle() };
    };

    // Desde a importação o toque vem de src/styles/components/streaming.css: scale 0.97 em :active, com
    // transição só de scale, igual em todos os botões e links do site, inclusive a lupa.
    const controls = [
      page.locator("[data-js-header-search-close]"),
      ...await page.locator(".header-search-panel .search-action-btn").all(),
      ...await page.locator(".header-search-result").all(),
      ...await page.locator(".header-search-aside a").all(),
      searchTrigger,
    ];

    for (const control of controls) {
      await expect(control).toBeVisible();
      const press = await pressAndRead(control);
      expect(press.pressedStyle.translate).toBe("none");
      expect(press.pressedStyle.scale).toBeCloseTo(0.97, 2);
      expect(press.pressedStyle.boxShadow).not.toContain("inset");
      expect(press.pressedStyle.transitionProperty).toBe("scale");
      expect(press.pressedStyle.originX).toBeCloseTo(press.pressedStyle.width / 2, 1);
      expect(press.pressedStyle.originY).toBeCloseTo(press.pressedStyle.height / 2, 1);
      expect(press.releasedStyle.translate).toBe("none");
      expect(press.releasedStyle.scale).toBe(1);
    }
    await expect(page.locator("html")).toHaveClass(/header-search-open/);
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

    await expect(darkSearchIcon).toHaveAttribute("src", "/imgs/hbicon-transparent.webp?v=20260911-2");
    await expect(lightSearchIcon).toHaveAttribute("src", "/imgs/hbicon-search-light.webp");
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
