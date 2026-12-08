const { expect, test } = require("./support/fixtures");
const AxeBuilder = require("@axe-core/playwright").default;

const routes = [
  ["home", "/"],
  ["central de ajuda", "/central-de-ajuda/"],
  ["quem somos", "/quem-somos/"],
  ["redes sociais", "/redes-sociais/"],
  ["trabalhe conosco", "/trabalhe-conosco/"],
  ["política de privacidade", "/politica-de-privacidade/"],
  ["termos de uso", "/termos-de-uso/"],
  ["página não encontrada", "/404.html"]
];

function formatViolations(violations) {
  return violations
    .map((violation) => {
      const targets = violation.nodes
        .flatMap((node) => node.target)
        .map((target) => `  ${target}`)
        .join("\n");

      return `${violation.id}: ${violation.help}\n${targets}`;
    })
    .join("\n\n");
}

// Primeira visita: o aviso de cookies está aberto e também passa pela análise.
test.describe("primeira visita, com o aviso de cookies", () => {
  test.use({ consentSeeded: false });

  for (const [name, route] of routes) {
    test(`axe sem violações WCAG 2.2 AA em ${name}`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator(".hb-consent")).toBeVisible();

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(results.violations, formatViolations(results.violations)).toEqual([]);
    });
  }
});

test("foco do teclado permanece visível nos controles principais", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  const controls = [
    "[data-js-header-search-trigger]",
    ".header-client-btn",
    ".header-signup-btn",
    "[data-js-hero] [data-js-carousel-next]",
    "[data-js-hero] [data-js-carousel-dot]"
  ];

  for (const selector of controls) {
    const control = page.locator(selector).first();
    await control.focus();

    const focusStyle = await control.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
        outlineColor: style.outlineColor
      };
    });

    expect(focusStyle.outlineStyle, `${selector} precisa de outline visível`).not.toBe("none");
    expect(focusStyle.outlineWidth, `${selector} precisa de outline com ao menos 2 px`).toBeGreaterThanOrEqual(2);
    expect(focusStyle.outlineColor, `${selector} precisa de cor de foco`).not.toBe("rgba(0, 0, 0, 0)");
  }
});
