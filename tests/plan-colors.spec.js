const { expect, test } = require("@playwright/test");

const routes = [
  "/",
  "/central-de-ajuda/",
  "/quem-somos/",
  "/redes-sociais/",
  "/trabalhe-conosco/",
  "/politica-de-privacidade/",
  "/termos-de-uso/",
  "/quiz-plano/",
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

test.describe("cores temáticas dos CTAs de planos do hero", () => {
  for (const viewport of viewports) {
    test(`mantém azul e laranja nos banners em ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/");
      await page.evaluate(() => {
        document.documentElement.dataset.theme = "light";
      });

      const heroCtas = await page.evaluate(() => [
        document.querySelector('.hero-slide[data-banner-slot="1"] .hero-slide__btn'),
        document.querySelector('.hero-slide[data-banner-slot="4"] .hero-slide__btn')
      ].map((element) => ({
        text: element?.textContent.trim(),
        background: element ? getComputedStyle(element).backgroundColor : "",
        backgroundImage: element ? getComputedStyle(element).backgroundImage : ""
      })));

      expect(heroCtas).toEqual([
        { text: "Ver planos de internet", background: "rgb(1, 104, 238)", backgroundImage: "none" },
        { text: "Ver planos de internet", background: "rgb(239, 58, 4)", backgroundImage: "none" }
      ]);
    });
  }
});
