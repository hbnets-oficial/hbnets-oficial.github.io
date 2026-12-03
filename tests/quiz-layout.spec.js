const { test, expect } = require("@playwright/test");

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 480 }]) {
  test(`mantém os cards estáveis em todas as perguntas em ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/quiz-plano/");
    await page.evaluate(() => document.fonts.ready);
    await page.locator("[data-js-quiz-start-button]").click();
    await expect(page.locator(".quiz-start__button--morphing")).toHaveCount(0);
    const options = page.locator("[data-js-quiz-option]");
    const baseline = await options.first().boundingBox();

    for (let step = 0; step < 5; step += 1) {
      await expect(page.locator(".quiz-question--outgoing")).toHaveCount(0);
      const metrics = await options.evaluateAll((cards) => cards.map((card) => {
        const rect = card.getBoundingClientRect();
        const image = card.querySelector("img");
        const label = card.querySelector("strong").getBoundingClientRect();
        return {
          width: rect.width,
          height: rect.height,
          labelFits: label.bottom <= rect.bottom && label.top >= rect.top,
          imageFits: image.getBoundingClientRect().top >= rect.top,
          raster: image.getAttribute("src").endsWith(".webp"),
        };
      }));
      for (const metric of metrics) {
        expect(metric.width).toBeCloseTo(baseline.width, 0);
        expect(metric.height).toBeCloseTo(baseline.height, 0);
        expect(metric.labelFits).toBe(true);
        expect(metric.imageFits).toBe(true);
        expect(metric.raster).toBe(true);
      }
      await expect.poll(() => options.evaluateAll((cards) => cards.every((card) =>
        [...card.querySelectorAll("img")].every(image => image.complete && image.naturalWidth > 0)
      ))).toBe(true);
      const before = await options.nth(1).boundingBox();
      await options.first().click();
      const selected = await options.nth(1).boundingBox();
      expect(selected).toEqual(before);
      if (step === 4) break;
      await page.locator("[data-js-quiz-next]").click();
      const samples = await page.evaluate(() => new Promise((resolve) => {
        const frames = [];
        const start = performance.now();
        function sample() {
          const rect = document.querySelector("[data-js-quiz-option]").getBoundingClientRect();
          frames.push({ width: rect.width, height: rect.height, y: rect.y });
          if (performance.now() - start < 400) requestAnimationFrame(sample);
          else resolve(frames);
        }
        requestAnimationFrame(sample);
      }));
      for (const sample of samples) {
        expect(sample.width).toBeCloseTo(baseline.width, 0);
        expect(sample.height).toBeCloseTo(baseline.height, 0);
        expect(sample.y).toBeCloseTo(baseline.y, 0);
      }
    }
  });
}
