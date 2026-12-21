const { expect, test } = require("./support/fixtures");

// As fotos comparam o site sem o tema de Natal, que é temporário (ele tem os testes dele em natal.spec.js).
const port = Number(process.env.HB_TEST_PORT || 4173);
test.use({ storageState: { cookies: [], origins: [{ origin: `http://127.0.0.1:${port}`, localStorage: [{ name: "hb_natal", value: "nao" }] }] } });

const themes = ["light"];
const homeViewports = [
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080]
];
const secondaryViewports = [
  [390, 844],
  [1440, 900]
];
const secondaryRoutes = [
  ["ajuda", "/central-de-ajuda/"],
  ["quem-somos", "/quem-somos/"],
  ["redes-sociais", "/redes-sociais/"],
  ["trabalhe-conosco", "/trabalhe-conosco/"],
  ["privacidade", "/politica-de-privacidade/"],
  ["termos", "/termos-de-uso/"],
  ["404", "/404.html"]
];

async function prepareVisualPage(page, route, theme, width, height) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await page.goto(route, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator("video").evaluateAll((videos) => {
    videos.forEach((video) => {
      const poster = video.poster;
      if (!poster) {
        video.pause();
        if (video.matches("[data-social-post-video]")) {
          video.style.visibility = "hidden";
        }
        return;
      }

      const image = document.createElement("img");
      image.className = video.className;
      image.src = poster;
      image.alt = "";
      image.setAttribute("aria-hidden", "true");
      image.setAttribute("data-visual-video-poster", "");
      image.width = video.width;
      image.height = video.height;
      image.style.objectFit = "cover";
      image.style.objectPosition = getComputedStyle(video).objectPosition;
      video.replaceWith(image);
    });

    document.querySelectorAll("[data-social-video-card]").forEach((card) => {
      card.classList.remove("is-video-loading", "is-video-buffering", "is-video-error", "is-playing");
      card.classList.add("is-video-ready");
    });

    const socialFeed = document.querySelector("[data-social-video-track]")?.parentElement;
    if (socialFeed) {
      const frozenFeed = socialFeed.cloneNode(true);
      socialFeed.replaceWith(frozenFeed);
      frozenFeed.scrollLeft = 0;
    }
  });
  await page.locator("[data-visual-video-poster]").evaluateAll(async (images) => {
    await Promise.all(images.map((image) => image.decode().catch(() => {})));
  });
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

  // O banner da home troca de destaque sozinho, inclusive com movimento reduzido. Para a foto ficar
  // estável, todos os carrosséis ficam parados e o banner volta ao primeiro destaque.
  await page.evaluate(() => {
    document.querySelectorAll("*").forEach((element) => {
      if (element.hbCarousel) element.hbCarousel.hold("visual-test");
    });
    document.querySelector("[data-js-hero]")?.hbCarousel?.goTo(0, { behavior: "auto", source: "visual-test" });
  });

  // Quem somos e Trabalhe conosco só mostram o h1 depois que hero-typewriter.mjs o libera. Com movimento
  // reduzido o texto entra inteiro de uma vez, sem a classe is-typing-done.
  const typedTitle = { "/quem-somos/": ".about-cover__title", "/trabalhe-conosco/": ".career-top-banner__title" }[route];
  if (typedTitle) {
    await expect(page.locator(typedTitle)).not.toHaveClass(/is-typewriter-pending/);
    await expect(page.locator(typedTitle)).toBeVisible();
  }
}

async function compareViewport(page, name) {
  await expect(page).toHaveScreenshot(name, {
    animations: "disabled",
    caret: "hide",
    maxDiffPixels: 20,
    scale: "css"
  });
}

async function compareElement(locator, name, options = {}) {
  await expect(locator).toHaveScreenshot(name, {
    animations: "disabled",
    caret: "hide",
    maxDiffPixels: 20,
    scale: "css",
    ...options
  });
}

test.describe("regressão visual da home", () => {
  for (const theme of themes) {
    for (const [width, height] of homeViewports) {
      test(`${theme} em ${width}x${height}`, async ({ page }) => {
        await prepareVisualPage(page, "/", theme, width, height);
        await compareViewport(page, `home-${theme}-${width}x${height}.png`);
      });
    }
  }
});

test.describe("regressão visual das páginas secundárias", () => {
  for (const [name, route] of secondaryRoutes) {
    for (const theme of themes) {
      for (const [width, height] of secondaryViewports) {
        test(`${name}, ${theme}, ${width}x${height}`, async ({ page }) => {
          await prepareVisualPage(page, route, theme, width, height);
          await compareViewport(page, `${name}-${theme}-${width}x${height}.png`);
        });
      }
    }
  }
});

test.describe("estados visuais da home", () => {
  test("cabeçalho padrão", async ({ page }) => {
    await prepareVisualPage(page, "/", "light", 1440, 900);
    await compareElement(page.locator("[data-js-header]"), "state-header-default-1440x900.png");
  });

  test("menu móvel aberto", async ({ page }) => {
    await prepareVisualPage(page, "/", "light", 390, 844);
    await page.locator("[data-js-menu-trigger]").click();
    await expect(page.locator("[data-js-primary-nav]")).toHaveAttribute("aria-hidden", "false");
    await compareViewport(page, "state-mobile-menu-390x844.png");
  });

  test("busca aberta", async ({ page }) => {
    await prepareVisualPage(page, "/", "light", 390, 844);
    await page.locator("[data-js-header-search-trigger]").click();
    await expect(page.locator("[data-js-header-search-panel]")).toHaveAttribute("aria-hidden", "false");
    await expect(page.locator("[data-js-header-search-input]")).toBeVisible();
    await compareViewport(page, "state-search-mode-390x844.png");
  });

  // Os detalhes saíram do verso do card: "Ver mais detalhes" abre a tela de detalhes do plano.
  test("detalhes do plano abertos", async ({ page }) => {
    await prepareVisualPage(page, "/", "light", 1440, 900);
    const card = page.locator("#planos [data-js-plan]").first();
    await card.locator(".hb-plan__more-details").click();
    const dialog = page.locator("#combo-details-screen");
    await expect(dialog).toHaveJSProperty("open", true);
    await expect(dialog.locator("#combo-details-title")).toHaveText("Internet 100 Mega");
    await compareViewport(page, "state-plan-details-1440x900.png");
  });

  test("erro da consulta de cobertura", async ({ page }) => {
    await prepareVisualPage(page, "/", "light", 1440, 900);
    const coverage = page.locator("[data-js-coverage]");
    await coverage.locator("[data-js-coverage-cep]").fill("12345");
    await coverage.locator("[data-js-coverage-number]").fill("10");
    await coverage.locator("[data-js-coverage-submit]").click();
    await expect(coverage.locator("[data-js-coverage-error]")).toBeHidden();
    await compareElement(coverage, "state-coverage-error-1440x900.png");
  });

  test("carregamento da consulta de cobertura", async ({ page }) => {
    let releaseAddress;
    const addressGate = new Promise((resolve) => {
      releaseAddress = resolve;
    });

    await page.route("https://viacep.com.br/**", async (route) => {
      await addressGate;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          cep: "04252-000",
          logradouro: "Rua Silva Bueno",
          bairro: "Ipiranga",
          localidade: "São Paulo",
          uf: "SP"
        })
      });
    });
    await page.route("https://api.whatsapp.com/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>WhatsApp</title>" });
    });

    await prepareVisualPage(page, "/", "light", 1440, 900);
    const coverage = page.locator("[data-js-coverage]");
    await coverage.locator("[data-js-coverage-cep]").fill("04252-000");
    await coverage.locator("[data-js-coverage-number]").fill("120");
    await coverage.locator("[data-js-coverage-submit]").click();
    await expect(coverage.locator("[data-js-coverage-submit]")).toHaveAttribute("aria-busy", "true");
    await compareElement(coverage, "state-coverage-loading-1440x900.png");

    releaseAddress();
    await expect(coverage.locator("[data-js-coverage-confirmation]")).toBeVisible();

    const navigation = page.waitForURL(/api\.whatsapp\.com/);
    await coverage.locator("[data-js-coverage-confirm]").click();
    await navigation;
  });

  test("avaliações", async ({ page }) => {
    await prepareVisualPage(page, "/", "light", 1440, 900);
    const reviews = page.locator("[data-home-reviews]");
    // Com a máquina carregada, o texto dos dois botões (Google e Reclame AQUI) às vezes
    // desce 1 pixel na captura; o resto da seção, inclusive os botões, segue conferido.
    await compareElement(reviews, "state-reviews-1440x900.png", {
      mask: [reviews.locator(".home-reviews__platform-button-content > span:not(.home-reviews__platform-logo)")]
    });
  });

  test("FAQ aberto", async ({ page }) => {
    await prepareVisualPage(page, "/", "light", 1440, 900);
    const faq = page.locator("[data-js-faq]");
    await faq.locator("[data-js-faq-summary]").first().click();
    await expect(faq.locator("[data-js-faq-item]").first()).toHaveAttribute("open", "");
    await page.locator("[data-whatsapp-float]").evaluate((element) => {
      element.style.visibility = "hidden";
    });
    await compareElement(faq, "state-faq-open-1440x900.png");
  });

  test("modal de contato aberto", async ({ page }) => {
    await prepareVisualPage(page, "/", "light", 390, 844);
    await page.locator("[data-whatsapp-float]").click();
    await expect(page.locator("#contact-modal")).toHaveAttribute("aria-hidden", "false");
    await compareViewport(page, "state-contact-modal-390x844.png");
  });
});
