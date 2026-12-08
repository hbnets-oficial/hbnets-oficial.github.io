const { expect, test } = require("./support/fixtures");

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

const commonPlanSelectors = [
  ".header-signup-btn",
  ".search-action-btn--subscribe",
  ".primary-nav .mobile-signup-menu-btn"
];

const routePlanSelectors = {
  "/": [
    ".home-practicality-action--plans"
  ],
  "/quem-somos/": [
    ".about-simple-cta .about-simple-button--header-plans"
  ]
};

const planPurple = "rgb(79, 2, 160)";
const footerPurple = "rgb(42, 6, 71)";
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 }
];

test.describe("cor dos CTAs de planos e do rodape", () => {
  for (const route of routes) {
    for (const viewport of viewports) {
      test(`aplica o novo roxo nos CTAs de ${route} em ${viewport.name}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(route);
        await page.evaluate(() => {
          document.documentElement.dataset.theme = "light";
        });

        const selectors = [
          ...commonPlanSelectors,
          ...(routePlanSelectors[route] || [])
        ];
        const targets = await page.evaluate((targetSelectors) => targetSelectors.map((selector) => ({
          selector,
          elements: Array.from(document.querySelectorAll(selector)).map((element) => ({
            background: getComputedStyle(element).backgroundColor,
            backgroundImage: getComputedStyle(element).backgroundImage
          }))
        })), selectors);

        for (const target of targets) {
          expect(target.elements, `${route} ${viewport.name} ${target.selector}`).not.toHaveLength(0);
          expect(target.elements.map((element) => element.background), `${route} ${viewport.name} ${target.selector}`).toEqual(
            target.elements.map(() => planPurple)
          );
          expect(target.elements.map((element) => element.backgroundImage), `${route} ${viewport.name} ${target.selector}`).toEqual(
            target.elements.map(() => "none")
          );
        }

        const footer = page.locator("footer.site-footer");
        if (await footer.count()) {
          await expect(footer).toHaveCSS("background-color", footerPurple);
        }
      });
    }
  }
});

test.describe("cores dos CTAs de planos do banner", () => {
  for (const viewport of viewports) {
    test(`usa o degradê roxo da HBnets nos CTAs de planos em ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/");

      const heroCtas = await page.locator("[data-js-hero] .hb-hero__cta:not(.hb-hero__cta--whatsapp)").evaluateAll((elements) => elements.map((element) => ({
        text: element.textContent.trim(),
        color: getComputedStyle(element).color,
        backgroundImage: getComputedStyle(element).backgroundImage
      })));

      expect(heroCtas.map((cta) => cta.text)).toEqual(["Ver planos", "Ver combos", "Ver planos"]);
      for (const cta of heroCtas) {
        expect(cta.color).toBe("rgb(255, 255, 255)");
        expect(cta.backgroundImage).toBe("linear-gradient(100deg, rgb(106, 0, 184), rgb(164, 0, 195))");
      }
    });
  }
});
