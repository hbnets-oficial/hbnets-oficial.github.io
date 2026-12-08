const { expect, test } = require("./support/fixtures");

async function tabTo(page, selector, limit = 120) {
  const target = page.locator(selector).first();

  for (let step = 0; step < limit; step += 1) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((element) => element === document.activeElement)) {
      return target;
    }
  }

  throw new Error(`Não foi possível alcançar ${selector} com Tab após ${limit} tentativas.`);
}

test.describe("smoke test completo por teclado", () => {
  test("opera cabeçalho, busca e hero", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const searchTrigger = await tabTo(page, "[data-js-header-search-trigger]");
    await page.keyboard.press("Enter");
    await expect(page.locator("[data-js-header-search-input]")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(searchTrigger).toBeFocused();

    const hero = page.locator("[data-js-hero]");
    const next = await tabTo(page, "[data-js-hero] [data-js-carousel-next]");
    const initialIndex = await hero.evaluate((element) => element.hbCarousel.index);
    await page.keyboard.press("Enter");

    await expect(next).toBeFocused();
    await expect.poll(() => hero.evaluate((element) => element.hbCarousel.index)).toBe((initialIndex + 1) % 4);
  });

  test("opera menu móvel e mantém o foco preso no modal", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuTrigger = await tabTo(page, "[data-js-menu-trigger]");
    await page.keyboard.press("Space");
    await expect(menuTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("[data-js-primary-nav]")).not.toHaveAttribute("inert", "");
    await page.keyboard.press("Escape");
    await expect(menuTrigger).toBeFocused();

    const modal = page.locator("#contact-modal");
    const trigger = page.locator("[data-whatsapp-float]");
    const close = modal.locator("[data-modal-close]").filter({ has: page.locator("svg") });
    const actions = modal.locator(".modal-action-btn");

    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(modal).toHaveAttribute("aria-hidden", "false");
    await expect(actions.first()).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(close).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(actions.last()).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(modal).toHaveAttribute("aria-hidden", "true");
    await expect(trigger).toBeFocused();
  });

  test("opera planos, cobertura, avaliações e FAQ", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    // Os detalhes do plano abrem em uma tela própria (<dialog>), que devolve o foco ao fechar.
    const card = page.locator("#planos [data-js-plan]").first();
    const detailsButton = card.locator(".hb-plan__more-details");
    const detailsDialog = page.locator("#combo-details-screen");
    await detailsButton.focus();
    await page.keyboard.press("Enter");
    await expect(detailsDialog).toHaveJSProperty("open", true);
    await expect(detailsDialog.locator(".combo-details-screen__close")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(detailsDialog).toHaveJSProperty("open", false);
    await expect(detailsButton).toBeFocused();

    const cep = page.locator("[data-js-coverage-cep]");
    const number = page.locator("[data-js-coverage-number]");
    const submit = page.locator("[data-js-coverage-submit]");
    await cep.focus();
    await page.keyboard.type("12345");
    await tabTo(page, "[data-js-coverage-number]", 4);
    await page.keyboard.type("10");
    await tabTo(page, "[data-js-coverage-submit]", 3);
    await page.keyboard.press("Enter");
    await expect(cep).toHaveAttribute("aria-invalid", "true");
    await expect(cep).toBeFocused();

    const reviewRoot = page.locator("[data-home-reviews] [data-js-carousel]");
    const reviewTrack = reviewRoot.locator("[data-js-carousel-track]");
    await reviewTrack.focus();
    const reviewIndex = await reviewRoot.evaluate((element) => element.hbCarousel.index);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => reviewRoot.evaluate((element) => element.hbCarousel.index)).toBe(reviewIndex + 1);

    const faqItem = page.locator("[data-js-faq-item]").first();
    await faqItem.locator("[data-js-faq-summary]").focus();
    await page.keyboard.press("Space");
    await expect(faqItem).toHaveAttribute("open", "");
  });

  test("alcança e ativa a CTA do rodapé", async ({ page }) => {
    await page.goto("/");
    const footerCta = page.locator(".footer-brand__cta");

    await footerCta.focus();
    await expect(footerCta).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/#combos$/);
  });
});
