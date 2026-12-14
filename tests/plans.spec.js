const { expect, seedRejectedConsent, test } = require("./support/fixtures");

// A página inicial tem duas vitrines: os combos (#combos, um painel por velocidade) e os
// planos só de internet (#planos). Os testes abaixo tratam dos planos de internet.
const PLANS = "#planos";

test.describe("planos", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("usa os componentes e hooks compartilhados", async ({ page }) => {
    const cards = page.locator(`${PLANS} [data-js-plan]`);
    const internetPlans = cards.filter({ has: page.locator("[data-js-plan-subscribe]") });

    await expect(cards).toHaveCount(5);
    await expect(internetPlans).toHaveCount(5);

    for (let index = 0; index < 5; index += 1) {
      const card = internetPlans.nth(index);
      await expect(card).toHaveClass(/\bhb-card\b/);
      await expect(card.locator("[data-js-plan-subscribe]")).toHaveClass(/\bhb-button\b/);
    }

    const combos = page.locator(".hb-plans--combos [data-js-plan]");
    expect(await combos.count()).toBeGreaterThan(0);
    expect(await combos.evaluateAll((items) => items.every((card) => (
      card.classList.contains("hb-card") && card.querySelector("[data-js-plan-subscribe]")
    )))).toBe(true);
  });

  test("oferece só cinco combos, todos de 700 Mega, com os preços certos", async ({ page }) => {
    const readCombos = (selector) => page.locator(selector).evaluateAll((cards) => cards.map((card) => [
      card.querySelector(".hb-plan__combo-name").textContent,
      card.querySelector(".hb-plan__speed").textContent.replace(/\s+/g, ""),
      card.querySelector(".hb-plan__price strong").textContent
    ]));
    const combos = [
      ["Combo Premiere", "700MEGA", "139,99"],
      ["Combo Streaming", "700MEGA", "144,99"],
      ["Combo TV + Premiere", "700MEGA", "154,99"],
      ["Combo Streaming + Premiere", "700MEGA", "174,99"],
      ["Combo Streaming + TV", "700MEGA", "194,99"]
    ];

    expect(await readCombos(".hb-plans--combos [data-js-plan]")).toEqual(combos);
    await expect(page.locator("[data-combo-speed]")).toHaveCount(0);

    await page.goto("/formulario/");
    expect(await readCombos(".hb-plans--combos [data-js-plan]")).toEqual(combos);
    await expect(page.locator("[data-combo-speed]")).toHaveCount(0);
  });

  test("deixa os combos da altura dos planos de internet, com a descrição acima de Ver mais detalhes", async ({ page }) => {
    for (const viewport of [{ width: 390, height: 844 }, { width: 800, height: 1000 }, { width: 1024, height: 800 }, { width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const result = await page.evaluate(() => {
        const height = (card) => card.getBoundingClientRect().height;
        const combos = Array.from(document.querySelectorAll("#combos [data-js-plan]"));
        return {
          difference: Math.max(...combos.map(height)) - Math.max(...Array.from(document.querySelectorAll("#planos [data-js-plan]"), height)),
          descriptionAboveDetails: combos.every((card) => {
            const fit = card.querySelector(".hb-plan__combo-fit").getBoundingClientRect();
            const details = card.querySelector(".hb-plan__more-details").getBoundingClientRect();
            const button = card.querySelector(".hb-plan__subscribe-btn").getBoundingClientRect();
            return fit.top >= button.bottom && details.top >= fit.bottom && details.top - fit.bottom < 12;
          }),
          detailsInside: combos.every((card) => card.querySelector(".hb-plan__more-details").getBoundingClientRect().bottom <= card.getBoundingClientRect().bottom)
        };
      });

      expect(Math.abs(result.difference)).toBeLessThanOrEqual(20);
      expect(result).toMatchObject({ descriptionAboveDetails: true, detailsInside: true });
    }
  });

  test("mantém o Streaming by Watch colado no Premiere e o Globoplay junto do texto dele", async ({ page }) => {
    for (const path of ["/", "/formulario/"]) {
      await page.goto(path);
      const result = await page.evaluate(() => Array.from(document.querySelectorAll(".hb-plans--combos [data-js-plan]"), (card) => {
        const box = (selector) => card.querySelector(selector)?.getBoundingClientRect();
        const premiere = box(".hb-plan__brand-image--premier");
        const streaming = box(".hb-plan__brand-image--streaming-watch");
        const globo = box('img[alt="Globoplay: Plano Premium"]');
        const note = box(".hb-plan__app-plan-note");
        return {
          logoGap: premiere ? streaming.top - premiere.bottom : 0,
          globoAbove: globo ? Math.abs((globo.left + globo.right) - (note.left + note.right)) < 4 && note.top - globo.bottom < 12 : true
        };
      }));
      expect(result).toHaveLength(5);
      for (const card of result) {
        // O arquivo do logo já traz uma folga em branco; menos de -4 faria as letras encostarem no Premiere.
        expect(card.logoGap).toBeGreaterThanOrEqual(-4);
        expect(card.logoGap).toBeLessThanOrEqual(1);
        expect(card.globoAbove).toBe(true);
      }
    }
  });

  // No formulário, a lista de combos só aparece depois de escolher "Combos" na primeira etapa.
  const openFormCombos = async (page, path) => {
    if (path !== "/formulario/") return;
    await page.locator("[data-form-start]").click();
    await page.locator('[data-form-kind-option="combos"]').click();
    await expect(page.locator('[data-form-step-panel="plan"]')).toHaveClass(/is-active/);
    await page.waitForTimeout(500);
  };

  test("mostra os aplicativos na mesma ordem e na mesma grade em todos os combos", async ({ page }) => {
    for (const path of ["/", "/formulario/"]) {
      await page.goto(path);
      await openFormCombos(page, path);
      const grids = await page.evaluate(() => Array.from(document.querySelectorAll(".hb-plans--combos .hb-plan__apps"), (list) => {
        const rows = [];
        for (const item of list.children) {
          const top = item.getBoundingClientRect().bottom;
          const row = rows.find((entry) => Math.abs(entry.top - top) < 6) || rows[rows.push({ top, apps: [] }) - 1];
          row.apps.push(item.querySelector("img").alt);
        }
        return rows.map((row) => row.apps);
      }));
      const expected = [["HBO Max", "SKY+ Light com Amazon Prime", "Disney+ Premium"], ["UNIVERSAL+", "Globoplay: Plano Premium", "Apple TV"]];
      expect(grids).toEqual([expected, expected, expected]);
    }
  });

  test("separa Watch TV e Premiere por uma linha, com os textos inteiros em cada lado", async ({ page }) => {
    for (const path of ["/", "/formulario/"]) {
      for (const viewport of [{ width: 390, height: 844 }, { width: 800, height: 1000 }, { width: 1024, height: 800 }, { width: 1280, height: 800 }, { width: 1440, height: 900 }]) {
        await page.setViewportSize(viewport);
        await page.goto(path);
        await openFormCombos(page, path);
        const cards = await page.evaluate(() => Array.from(document.querySelectorAll(".hb-plan--combo-apps-premier, .hb-plan--combo-apps-tv"), (card) => {
          const line = card.querySelector(".hb-plan__combo-part--tv + .hb-plan__combo-divider").getBoundingClientRect();
          const textBox = (element) => {
            const range = document.createRange();
            range.selectNodeContents(element);
            return range.getBoundingClientRect();
          };
          const tv = card.querySelector(".hb-plan__combo-part--tv .hb-plan__combo-label");
          const premiere = card.querySelector(".hb-plan__combo-part--premier .hb-plan__combo-label");
          return {
            line: Math.round(line.width) === 1 && line.height > 40,
            apart: textBox(tv).right <= line.left && textBox(tv).left >= card.getBoundingClientRect().left && textBox(premiere).left >= line.right && textBox(premiere).right <= card.getBoundingClientRect().right,
            oneLine: premiere.getClientRects().length === 1 && textBox(premiere).height < 24
          };
        }));
        expect(cards).toEqual([{ line: true, apart: true, oneLine: true }, { line: true, apart: true, oneLine: true }]);
      }
    }
  });

  test("leva os links diretos ao combo certo no celular, até os links antigos", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [hash, name] of [["combo-700-app", "Combo Streaming"], ["combo-700-tv", "Combo TV + Premiere"], ["combo-650-tv", "Combo TV + Premiere"]]) {
      await page.goto("about:blank");
      await page.goto(`/#${hash}`);
      await expect.poll(() => page.evaluate(() => {
        const visible = document.elementsFromPoint(innerWidth / 2, innerHeight / 2).map((element) => element.closest("#combos [data-js-plan]")).find(Boolean);
        return visible?.querySelector(".hb-plan__combo-name").textContent || "";
      })).toBe(name);
    }
  });

  test("nomeia os planos só pela velocidade", async ({ page }) => {
    const summaryFaces = page.locator(`${PLANS} .hb-plan__face--summary`);

    await expect(summaryFaces.locator(".hb-plan__name")).toHaveCount(0);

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

    expect(messages.length).toBeGreaterThanOrEqual(5);
    messages.forEach((message) => {
      expect(message).toContain("Poderiam me dizer mais sobre como funciona?");
    });
  });

  // O selo fica sobre a borda de cima do card, metade para fora (top: -19px com 38px de altura no
  // desktop, -18px com 36px no celular), como no styles.css desde a importação. O texto do selo fica
  // parado: styles.css zera a animação com `.is-animating .hb-plan__featured-text { animation: none }`.
  test("posiciona o selo mais assinado sobre a borda de cima do plano de 250 Mega", async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const card = page.locator(`${PLANS} .hb-plan--250`);
      await expect(card.locator(".hb-plan__featured-badge")).toHaveText("Mais assinado");
      const metrics = await card.evaluate((element) => {
        const badge = element.querySelector(".hb-plan__featured-badge");
        const cardRect = element.getBoundingClientRect();
        const badgeRect = badge.getBoundingClientRect();
        const textStyle = getComputedStyle(badge.querySelector(".hb-plan__featured-text"));
        return {
          badgeBottom: badgeRect.bottom,
          badgeCenterX: badgeRect.left + badgeRect.width / 2,
          badgeTop: badgeRect.top,
          cardCenterX: cardRect.left + cardRect.width / 2,
          cardTop: cardRect.top,
          animationName: textStyle.animationName
        };
      });

      expect(metrics.cardTop - metrics.badgeTop).toBeGreaterThan(16);
      expect((metrics.badgeTop + metrics.badgeBottom) / 2).toBeCloseTo(metrics.cardTop, 0);
      expect(metrics.badgeCenterX).toBeCloseTo(metrics.cardCenterX, 0);
      expect(metrics.animationName).toBe("none");
    }
  });

  test("remove completamente as barrinhas de posição dos planos", async ({ page }) => {
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 1440, height: 900 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const metrics = await page.evaluate((selector) => {
        const nav = document.querySelector(`${selector} .hb-plan-mobile-nav`);
        return {
          navDisplay: nav ? getComputedStyle(nav).display : null,
          positionIndicatorCount: document.querySelectorAll(
            ".hb-plan-mobile-nav__dots, .hb-plan-mobile-nav__dot, [data-js-plan-dots], [data-js-plan-dot]"
          ).length,
          previousButton: Boolean(nav?.querySelector('[data-js-plan-nav="prev"]')),
          nextButton: Boolean(nav?.querySelector('[data-js-plan-nav="next"]'))
        };
      }, PLANS);

      expect(metrics.positionIndicatorCount).toBe(0);
      // Sem setas: no celular o card anda com o dedo; no computador os 5 já estão à vista.
      expect(metrics.navDisplay).toBe("none");
    }
  });

  // Decisão do dono: no computador e no tablet os 5 cards (planos e combos) ficam todos à
  // vista, sem rolar de lado e sem card escondido, como no formulário. No celular segue o carrossel.
  test("mostra os 5 cards inteiros, sem rolagem lateral, no computador e no tablet", async ({ page }) => {
    for (const viewport of [
      { width: 800, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1280, height: 800 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const grids = await page.evaluate(() => Array.from(document.querySelectorAll("#planos .hb-plan-grid, #combo-panel-700 .hb-plan-grid")).map((grid) => {
        const cards = Array.from(grid.querySelectorAll(":scope > [data-js-plan]"));
        return {
          scrolls: grid.scrollWidth > grid.clientWidth + 1,
          scrollLeft: grid.scrollLeft,
          inside: cards.every((card) => {
            const box = card.getBoundingClientRect();
            return box.width > 200 && box.left >= -1 && box.right <= window.innerWidth + 1;
          }),
          sameRow: new Set(cards.map((card) => Math.round(card.getBoundingClientRect().top))).size === 1,
          current: cards.filter((card) => card.classList.contains("is-current-plan")).length
        };
      }));

      expect(grids).toHaveLength(2);
      for (const grid of grids) {
        expect(grid).toMatchObject({ scrolls: false, scrollLeft: 0, inside: true, current: 0 });
        if (viewport.width >= 1280) expect(grid.sameRow).toBe(true);
      }
    }
  });

  test("continua com 1 card por vez no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const metrics = await page.locator(`${PLANS} .hb-plan-grid`).evaluate((grid) => {
      const visible = Array.from(grid.querySelectorAll(":scope > [data-js-plan]")).filter((card) => {
        const box = card.getBoundingClientRect();
        return box.left >= 0 && box.right <= window.innerWidth;
      });
      return { scrolls: grid.scrollWidth > grid.clientWidth, visible: visible.length };
    });

    expect(metrics).toEqual({ scrolls: true, visible: 1 });
  });

  test("mostra o roteador e o ponto extra certos em cada plano", async ({ page }) => {
    const cards = await page.locator(`${PLANS} [data-js-plan]`).evaluateAll((items) => items.map((card) => ({
      speed: card.dataset.jsPlanSpeed,
      router: card.querySelector(".feat-router .hb-plan__feature-copy > span").textContent.replace(/\s+/g, " ").trim(),
      routerHighlight: Boolean(card.querySelector(".feat-router strong")),
      mesh: card.querySelector(".feat-mesh .hb-plan__feature-note")?.textContent.trim() || null,
      installation: card.querySelector(".feat-installation").textContent.trim()
    })));

    expect(cards).toEqual([
      { speed: "50", router: "Roteador Wi-Fi incluso", routerHighlight: false, mesh: null, installation: "Instalação sem custo" },
      { speed: "150", router: "Roteador Wi-Fi incluso", routerHighlight: false, mesh: null, installation: "Instalação sem custo" },
      { speed: "250", router: "Roteador Wi-Fi 6 incluso", routerHighlight: true, mesh: "sujeito a avaliação técnica", installation: "Instalação sem custo" },
      { speed: "350", router: "Roteador Wi-Fi 6 incluso", routerHighlight: true, mesh: "sujeito a avaliação técnica", installation: "Instalação sem custo" },
      { speed: "650", router: "Roteador Wi-Fi 6 incluso", routerHighlight: true, mesh: "sujeito a avaliação técnica", installation: "Instalação sem custo" }
    ]);
  });

  test("deixa os feixes do plano de 50 Mega mais lentos e com menos camadas", async ({ page }) => {
    const metrics = await page.locator(`${PLANS} [data-js-plan]`).evaluateAll((plans) => plans.map((plan) => {
      const beamGroups = Array.from(plan.querySelectorAll(".hb-plan__beams"));
      return {
        speed: plan.getAttribute("data-js-plan-speed"),
        beamCounts: beamGroups.map((group) => group.children.length),
        duration: Number.parseFloat(getComputedStyle(beamGroups[0]).getPropertyValue("--beam-duration"))
      };
    }));

    expect(metrics[0]).toEqual({ speed: "50", beamCounts: [3], duration: 1.8 });
    for (let index = 1; index < metrics.length; index += 1) {
      expect(metrics[index].beamCounts[0]).toBeGreaterThan(metrics[index - 1].beamCounts[0]);
      expect(metrics[index].duration).toBeLessThan(metrics[index - 1].duration);
    }
  });

  test("usa uma identidade preta e um CTA escuro no plano de 50 Mega", async ({ page }) => {
    const palette = await page.locator(`${PLANS} .hb-plan--50`).evaluate((card) => {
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

  test("usa o degradê roxo 1 da HBnets no plano de 150 Mega", async ({ page }) => {
    const palette = await page.locator(`${PLANS} .hb-plan--150`).evaluate((card) => {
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

  test("usa o azul da HBnets em toda a identidade do plano de 350 Mega", async ({ page }) => {
    const palette = await page.locator(`${PLANS} .hb-plan--350`).evaluate((card) => {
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
      vipStart: "#0168ee",
      vipEnd: "#0168ee",
      vipGlow: "#0168ee",
      vipGlowAlt: "#0168ee",
      buttonBackground: "rgb(1, 104, 238)",
      iconBackground: "rgb(1, 104, 238)"
    });
  });

  test("usa o degradê roxo 2 da HBnets em toda a identidade do plano de 650 Mega", async ({ page }) => {
    const card = page.locator(`${PLANS} .hb-plan--650`);
    await expect(card.locator(".hb-plan__featured-badge")).toHaveText("Melhor valor");
    const palette = await card.evaluate((element) => {
      const styles = getComputedStyle(element);
      const button = element.querySelector(".hb-plan__subscribe-btn");
      const icon = element.querySelector(".hb-plan__hbicon");
      const badge = element.querySelector(".hb-plan__featured-badge");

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
      vipStart: "#a400c3",
      vipEnd: "#ff00d5",
      vipGlow: "#a400c3",
      vipGlowAlt: "#ff00d5",
      buttonBackground: "rgb(164, 0, 195)",
      iconBackground: "rgb(164, 0, 195)",
      badgeColor: "rgb(164, 0, 195)"
    });
  });

  test("usa um degradê verde vibrante no plano de 250 Mega e mantém o CTA sólido por plano", async ({ page }) => {
    const palette = await page.evaluate((selector) => {
      const card = document.querySelector(`${selector} .hb-plan--250`);
      const styles = getComputedStyle(card);
      const header = card.querySelector(".hb-plan__header");
      const badge = card.querySelector(".hb-plan__featured-badge");
      const badgeIcon = card.querySelector(".hb-plan__featured-icon");
      const buttons = Array.from(document.querySelectorAll(`${selector} .hb-plan__subscribe-btn`));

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
    }, PLANS);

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
      "50": "rgb(32, 37, 43)",
      "150": "rgb(106, 0, 184)",
      "250": "rgb(67, 140, 18)",
      "350": "rgb(1, 104, 238)",
      "650": "rgb(164, 0, 195)"
    });
    expect(new Set(palette.buttonBackgroundImages)).toEqual(new Set(["none"]));
  });

  test("muda a cor do link de detalhes no hover sem movê-lo", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const cards = page.locator(`${PLANS} [data-js-plan]`);
    await expect(cards.locator(".hb-plan__more-details")).toHaveCount(5);
    await expect(cards.locator("[data-js-plan-details-toggle], .hb-plan__face--details")).toHaveCount(0);

    for (let index = 0; index < 5; index += 1) {
      const card = cards.nth(index);
      const link = card.locator(".hb-plan__more-details");
      await expect(link).toHaveText("Ver mais detalhes");
      await link.scrollIntoViewIfNeeded();
      const base = await link.evaluate((control) => getComputedStyle(control).color);
      await link.hover();
      const hover = await link.evaluate((control) => ({
        color: getComputedStyle(control).color,
        buttonColor: getComputedStyle(control.closest("[data-js-plan]").querySelector(".hb-plan__subscribe-btn")).backgroundColor,
        transform: getComputedStyle(control).transform,
        scale: getComputedStyle(control).scale,
        transitionProperty: getComputedStyle(control).transitionProperty
      }));
      expect(hover.color).not.toBe(base);
      expect(hover.color).toBe(hover.buttonColor);
      expect(hover.transform).toBe("none");
      expect(["none", "1"]).toContain(hover.scale);
      // A regra global de toque anima só o scale (que fica em 1 aqui); a cor troca sem transição.
      expect(hover.transitionProperty).not.toMatch(/\b(?:all|color)\b/);
      await page.mouse.move(0, 0);
    }
  });

  test("abre a tela de detalhes de cada plano com a velocidade e o preço do card", async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const cards = page.locator(`${PLANS} [data-js-plan]`);
      const dialog = page.locator("#combo-details-screen");
      await expect(cards).toHaveCount(5);

      for (let index = 0; index < 5; index += 1) {
        const card = cards.nth(index);
        const speed = await card.getAttribute("data-js-plan-speed");
        const price = (await card.locator(".hb-plan__price strong").textContent()).trim();
        const link = card.locator(".hb-plan__more-details");

        await link.scrollIntoViewIfNeeded();
        await link.click();
        await expect(dialog).toHaveJSProperty("open", true);
        await expect(dialog).toHaveAttribute("data-plan-kind", "internet");
        await expect(dialog.locator("#combo-details-title")).toHaveText(`Internet ${speed} Mega`);
        await expect(dialog.locator("[data-details-hero-speed]")).toHaveText(speed);
        await expect(dialog.locator("[data-details-price]").first()).toHaveText(price);
        const subscribe = await card.locator("[data-js-plan-subscribe]").getAttribute("href");
        await expect(dialog.locator("[data-details-subscribe]").first()).toHaveAttribute("href", subscribe);

        await dialog.locator(".combo-details-screen__close").click();
        await expect(dialog).toHaveJSProperty("open", false);
        await expect(link).toBeFocused();
      }
    }
  });

  // No celular o toque passa por src/js/components/touch-button-feedback.mjs: o build protege o :hover com
  // .hb-touch-idle, então o link não fica com a cor do botão depois do toque. O hover do mouse não representa o
  // celular, por isso o teste toca no link, com o clique bloqueado para a tela de detalhes não abrir.
  test("não aplica hover ao link de detalhes no celular", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true
    });
    await seedRejectedConsent(context);
    const page = await context.newPage();

    try {
      await page.goto("/");
      const card = page.locator(`${PLANS} .hb-plan--50`);
      const link = card.locator(".hb-plan__more-details");
      await link.scrollIntoViewIfNeeded();
      await expect.poll(() => page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)).toBe(false);
      // A cor do texto muda quando o card vira o atual do carrossel; a leitura espera essa troca.
      await expect(card).toHaveClass(/is-current-plan/);
      await page.evaluate(() => {
        window.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopImmediatePropagation();
        }, true);
      });

      const readStyle = () => link.evaluate((control) => ({
        color: getComputedStyle(control).color,
        transform: getComputedStyle(control).transform,
        scale: getComputedStyle(control).scale
      }));
      const base = await readStyle();

      await link.tap();
      await expect.poll(() => link.evaluate((control) => control.matches(":hover"))).toBe(true);

      expect(await readStyle()).toEqual(base);
    } finally {
      await context.close();
    }
  });

  test("abre e fecha os detalhes pelo toque", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true
    });
    await seedRejectedConsent(context);
    const page = await context.newPage();

    try {
      await page.goto("/");

      const link = page.locator(`${PLANS} .hb-plan--250 .hb-plan__more-details`);
      const dialog = page.locator("#combo-details-screen");
      const close = dialog.locator(".combo-details-screen__close");

      for (let attempt = 0; attempt < 3; attempt += 1) {
        await link.scrollIntoViewIfNeeded();
        await link.tap();
        await expect(dialog).toHaveJSProperty("open", true);
        await expect(dialog).not.toHaveAttribute("data-transitioning", "true");

        await close.tap();
        await expect(dialog).toHaveJSProperty("open", false);
      }
    } finally {
      await context.close();
    }
  });

  test("começa no plano de 150 Mega sem mostrar a barra de rolagem no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();

    const state = await page.evaluate((selector) => {
      const root = document.querySelector(selector);
      const grid = root.querySelector("[data-js-plan-carousel]");
      const currentCard = root.querySelector("[data-js-plan].is-current-plan");

      return {
        index: root?.hbCarousel?.index,
        speed: currentCard?.getAttribute("data-js-plan-speed"),
        scrollLeft: grid?.scrollLeft
      };
    }, PLANS);

    expect(state.index).toBe(1);
    expect(state.speed).toBe("150");
    expect(state.scrollLeft).toBeGreaterThan(0);
  });

  test("mantém proporção vertical entre planos e cobertura no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await page.waitForTimeout(120);

    const metrics = await page.evaluate((selector) => {
      const plans = document.querySelector(selector);
      const grid = plans.querySelector(".hb-plan-grid");
      const card = plans.querySelector("[data-js-plan].is-current-plan");
      const nav = plans.querySelector(".hb-plan-mobile-nav");
      const coverage = document.querySelector("#cobertura");
      const heading = plans.querySelector(".hb-plans-header h2");
      const rect = (element) => {
        const box = element?.getBoundingClientRect();
        return box ? { top: box.top, bottom: box.bottom, height: box.height } : null;
      };
      const plansRect = rect(plans);
      const gridRect = rect(grid);
      const cardRect = rect(card);
      const coverageRect = rect(coverage);

      return {
        cardHeight: cardRect?.height,
        headlineTopGap: heading?.getBoundingClientRect().top - (plansRect?.top || 0),
        navDisplay: nav ? getComputedStyle(nav).display : null,
        cardToCoverageGap: coverageRect?.top - cardRect?.bottom,
        gridBottomPadding: gridRect?.bottom - cardRect?.bottom,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth
      };
    }, PLANS);

    expect(metrics.cardHeight).toBeGreaterThanOrEqual(500);
    expect(metrics.cardHeight).toBeLessThanOrEqual(525);
    expect(metrics.headlineTopGap).toBeGreaterThanOrEqual(40);
    expect(metrics.headlineTopGap).toBeLessThanOrEqual(52);
    // No celular as setas ficam escondidas: a cobertura vem logo depois da margem da trilha.
    expect(metrics.navDisplay).toBe("none");
    expect(metrics.cardToCoverageGap).toBeLessThanOrEqual(56);
    expect(metrics.gridBottomPadding).toBeGreaterThanOrEqual(32);
    expect(metrics.gridBottomPadding).toBeLessThanOrEqual(36);
    expect(metrics.scrollWidth).toBe(metrics.viewportWidth);
  });

  test("mantém a rolagem dos planos sem indicador de posição", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await page.waitForTimeout(120);

    const planRoot = page.locator(PLANS);
    const planTrack = planRoot.locator("[data-js-plan-carousel]");
    const metrics = await planTrack.evaluate((element) => {
      const trackStyle = window.getComputedStyle(element);
      const scrollPadding = Number.parseFloat(trackStyle.scrollPaddingInlineStart) || 0;
      const cards = Array.from(element.querySelectorAll("[data-js-plan]"));
      const maxScroll = element.scrollWidth - element.clientWidth;
      const positions = cards.map((card) => Math.max(0, Math.min(maxScroll, card.offsetLeft - scrollPadding)));
      return {
        initialScroll: element.scrollLeft,
        start: positions[1],
        end: positions[2]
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
    await expect.poll(() => planRoot.evaluate((element) => element.hbCarousel?.index)).toBe(2);
    await expect(planRoot.locator("[data-js-plan-dots], .hb-plan-mobile-nav__dots, .hb-plan-mobile-nav__dot")).toHaveCount(0);
  });

  test("abre detalhes, move o foco e fecha com Escape", async ({ page }) => {
    const card = page.locator(`${PLANS} [data-js-plan]`).first();
    const link = card.locator(".hb-plan__more-details");
    const dialog = page.locator("#combo-details-screen");

    await expect(link).toHaveAttribute("aria-haspopup", "dialog");
    await expect(link).toHaveAttribute("aria-controls", "combo-details-screen");
    await link.click();

    await expect(dialog).toHaveJSProperty("open", true);
    await expect(page.locator("html")).toHaveClass(/\bcombo-details-open\b/);
    await expect(dialog.locator(".combo-details-screen__close")).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(dialog).toHaveJSProperty("open", false);
    await expect(page.locator("html")).not.toHaveClass(/\bcombo-details-open\b/);
    await expect(link).toBeFocused();
  });
});
