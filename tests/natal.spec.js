const { expect, test } = require("@playwright/test");

// Tema de Natal (src/js/natal). A data é fixada para o teste valer também fora da época.
const IN_SEASON = new Date("2026-12-22T12:00:00-03:00");

async function open(page, route, date = IN_SEASON) {
  await page.route(/script\.google\.com/, (request) => request.abort());
  await page.clock.setFixedTime(date);
  // O aviso de cookies fica por cima do botão do banner.
  await page.addInitScript((now) => {
    localStorage.setItem("hb_consent", JSON.stringify({ version: 1, date: now, analytics: false, marketing: false }));
  }, date.getTime());
  await page.goto(route, { waitUntil: "load" });
}

function paintedPixels(page) {
  return page.locator(".hb-natal-galho--right").evaluate((canvas) => {
    const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    let painted = 0;
    for (let index = 3; index < data.length; index += 4) if (data[index]) painted += 1;
    return painted;
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`Natal em ${viewport.width}px`, () => {
    test.use({ viewport });

    test("os galhos com bolinhas descem na entrada, somem ao rolar e voltam no topo", async ({ page }) => {
      await open(page, "/");
      // No celular só cabe um galho.
      await expect(page.locator(".hb-natal-galho")).toHaveCount(viewport.width < 768 ? 1 : 2);
      await expect(page.locator(".hb-natal-galho--right")).toHaveCSS("pointer-events", "none");
      await expect.poll(() => paintedPixels(page), { timeout: 6000 }).toBeGreaterThan(4000);

      await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
      await expect.poll(() => paintedPixels(page), { timeout: 6000 }).toBe(0);

      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await expect.poll(() => paintedPixels(page), { timeout: 6000 }).toBeGreaterThan(4000);
    });

    test("neva na página sem atrapalhar os cliques, menos no formulário", async ({ page }) => {
      await open(page, "/");
      const snow = page.locator(".hb-natal-neve");
      await expect(snow).toHaveCSS("pointer-events", "none");
      const flakes = snow.locator("i");
      expect(await flakes.count()).toBeLessThanOrEqual(viewport.width < 768 ? 20 : 44);
      const places = () => flakes.evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)).join());
      const before = await places();
      await expect.poll(places).not.toBe(before);

      await open(page, "/formulario/");
      await expect(page.locator("html")).toHaveClass(/natal-ligado/);
      await expect(snow).toHaveCount(0);
    });

    test("a neve e o gorro vestem os botões sem cobrir o preço nem criar rolagem lateral", async ({ page }) => {
      await open(page, "/");
      const button = page.locator(".hb-plans--combos .hb-plan__subscribe-btn").first();
      await button.scrollIntoViewIfNeeded();
      await expect(button.locator(".hb-natal")).toHaveCount(1);
      const gap = await button.evaluate((element) => (
        element.getBoundingClientRect().top - element.previousElementSibling.getBoundingClientRect().bottom
      ));
      expect(gap).toBeGreaterThanOrEqual(24);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });

    test("o botão vestido continua clicável bem em cima do gorro", async ({ page }) => {
      await open(page, "/");
      const cta = page.locator(".hb-hero__slide.is-active .hb-hero__cta");
      await expect(cta.locator(".hb-natal")).toHaveCount(1);
      const hit = await cta.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return Boolean(document.elementFromPoint(box.right - 26, box.top + 10)?.closest(".hb-hero__cta"));
      });
      expect(hit).toBe(true);
    });
  });
}

test("os galhos não encostam no título digitado e aparecem também em notebook pequeno", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await open(page, "/tv-e-streaming/");
  const title = page.locator("h1.is-typing-done");
  await expect(title).toHaveCount(1);
  await expect.poll(() => paintedPixels(page), { timeout: 6000 }).toBeGreaterThan(4000);
  // Conta o que foi pintado do enfeite por cima das letras.
  const covered = () => title.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const lines = Array.from(range.getClientRects()).filter((box) => box.width);
    return Array.from(document.querySelectorAll(".hb-natal-galho")).reduce((total, canvas) => {
      const box = canvas.getBoundingClientRect();
      const density = canvas.width / box.width;
      return total + lines.reduce((sum, line) => {
        const { data } = canvas.getContext("2d").getImageData((line.left - box.left) * density,
          (line.top + line.height * 0.15 - box.top) * density, line.width * density, line.height * 0.7 * density);
        return sum + data.filter((value, index) => index % 4 === 3 && value > 90).length;
      }, 0);
    }, 0);
  });
  await expect.poll(covered, { timeout: 9000, intervals: [500] }).toBe(0);

  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page, "/");
  await expect(page.locator(".hb-natal-galho:visible")).toHaveCount(2);
});

// Horário de Brasília: um minuto antes e o primeiro minuto de cada virada, em anos diferentes.
for (const [moment, on] of [
  ["2027-11-30T23:59:00-03:00", false],
  ["2027-12-01T00:00:00-03:00", true],
  ["2028-12-31T23:59:00-03:00", true],
  ["2029-01-01T00:00:00-03:00", false],
  ["2027-06-15T12:00:00-03:00", false]
]) {
  test(`${moment.slice(0, 16)}: ${on ? "com o tema de Natal" : "site normal"}`, async ({ page }) => {
    const art = [];
    page.on("request", (request) => { if (request.url().includes("/imgs/natal/")) art.push(request.url()); });
    await open(page, "/", new Date(moment));
    await page.locator(".hb-plan__subscribe-btn").first().scrollIntoViewIfNeeded();
    if (on) {
      await expect(page.locator("html")).toHaveClass(/natal-ligado/);
      await expect(page.locator(".hb-natal-neve")).toHaveCount(1);
      await expect(page.locator(".hb-natal-galho")).toHaveCount(2);
      await expect.poll(() => art.length).toBeGreaterThan(0);
      return;
    }
    await expect(page.locator("html")).not.toHaveClass(/natal-ligado/);
    await expect(page.locator(".hb-natal-galho, .hb-natal-neve, .hb-natal")).toHaveCount(0);
    expect(art).toEqual([]);
  });
}

test("com movimento reduzido o galho aparece parado e não neva", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/");
  await expect.poll(() => paintedPixels(page)).toBeGreaterThan(4000);
  await expect(page.locator(".hb-natal-neve")).toHaveCount(0);
  const picture = () => page.locator(".hb-natal-galho--right").evaluate((canvas) => canvas.toDataURL());
  const before = await picture();
  await page.waitForTimeout(300);
  expect(await picture()).toBe(before);
});
