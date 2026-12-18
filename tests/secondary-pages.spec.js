const { readFile } = require("node:fs/promises");
const { resolve } = require("node:path");
const { expect, test } = require("./support/fixtures");
const { readSiteScripts } = require("./support/site-source");

const projectRoot = resolve(__dirname, "..");
const routes = [
  "/central-de-ajuda/",
  "/quem-somos/",
  "/redes-sociais/",
  "/trabalhe-conosco/",
  "/politica-de-privacidade/",
  "/termos-de-uso/",
  "/404.html",
];

// Em /quem-somos/ e /trabalhe-conosco/ o h1 só aparece depois da escrita de hero-typewriter.mjs. O
// commit 12fac29 tirou esse módulo do bundle e os títulos ficaram invisíveis: estes dois casos, e os
// testes da onda e da escrita mais abaixo, falham até o módulo voltar (correção em andamento em melhorias).
for (const route of routes) {
  test(`mantém um h1 visível e a CTA do rodapé com SVG em ${route}`, async ({ page }) => {
    await page.goto(route);

    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator(".footer-brand__cta > .footer-brand__cta-icon")).toHaveCount(1);
    await expect(page.locator(".footer-brand__cta > span")).toHaveCount(0);
    await expect(page.locator(".footer-brand__cta")).not.toContainText("↗");
  });
}

test("páginas secundárias usam componentes base sem typewriter", async () => {
  const [about, social, career, help, privacy, terms, errorPage, script, styles] = await Promise.all([
    readFile(resolve(projectRoot, "quem-somos/index.html"), "utf8"),
    readFile(resolve(projectRoot, "redes-sociais/index.html"), "utf8"),
    readFile(resolve(projectRoot, "trabalhe-conosco/index.html"), "utf8"),
    readFile(resolve(projectRoot, "central-de-ajuda/index.html"), "utf8"),
    readFile(resolve(projectRoot, "politica-de-privacidade/index.html"), "utf8"),
    readFile(resolve(projectRoot, "termos-de-uso/index.html"), "utf8"),
    readFile(resolve(projectRoot, "404.html"), "utf8"),
    readSiteScripts(projectRoot),
    readFile(resolve(projectRoot, "styles.css"), "utf8"),
  ]);

  expect(about).toContain("about-simple-button about-simple-button--primary hb-button hb-button--primary");
  expect(about.match(/class="about-simple-principle"/g)).toHaveLength(3);
  expect(about).toContain('class="about-cover" data-js-hero-carousel');
  expect(about).toContain("Começamos como uma lan house pequena");
  expect(about).toContain('class="about-simple-timeline"');
  expect(about).not.toContain('class="about-storyline"');
  expect(about).toContain("Conte com a gente quando precisar.");
  expect(about).not.toContain("Conheça nosso atendimento");
  expect(about).not.toMatch(/about-v2-/);
  expect(social.match(/social-channel[^\"]*hb-card/g)).toHaveLength(3);
  expect(career).toContain("career-action hb-card");
  expect(career).toContain('class="career-top-banner"');
  expect(career).toContain('src="../imgs/career-top-banner-v2.webp"');
  expect(career).not.toContain('career-top-banner__shade');
  expect(career.match(/career-(?:whatsapp-button|in-person|about-cta__button)[^\"]*hb-button/g)).toHaveLength(3);
  expect(help).toContain("help-search-submit hb-button hb-button--icon hb-button--primary");
  expect(help.match(/help-channel-card[^\"]*hb-card/g)).toHaveLength(2);
  expect(privacy).toContain("legal-content hb-card");
  expect(terms).toContain("legal-content hb-card");
  // A 404 ganhou um terceiro botão, para falar com a HBnets pelo WhatsApp.
  expect(errorPage.match(/hb-error-(?:primary|secondary)[^\"]*hb-button/g)).toHaveLength(3);
  expect(errorPage).toContain("hb-error-secondary hb-error-whatsapp hb-button hb-button--secondary");
  expect(career).toContain("Como enviar seu currículo");
  expect(career).not.toContain('class="career-action__pdf-icon"');
  expect(career).not.toContain('class="career-in-person__icon"');

  [about, script, styles].forEach((source) => {
    expect(source).not.toMatch(/about-typewriter|data-about-typewriter|aboutTypeCaret|aboutSimpleShine/);
  });

});

test("usa setas diagonais nos cards de redes sociais", async ({ page }) => {
  await page.goto("/redes-sociais/");

  const arrows = page.locator(".social-channel__cta svg");
  await expect(arrows).toHaveCount(3);

  const paths = await arrows.evaluateAll((elements) => elements.map((element) => Array.from(element.querySelectorAll("path")).map((path) => path.getAttribute("d"))));
  expect(paths).toEqual([
    ["M7 17 17 7", "M9 7h8v8"],
    ["M7 17 17 7", "M9 7h8v8"],
    ["M7 17 17 7", "M9 7h8v8"],
  ]);
});

test("remove o ícone de PDF e usa a nova headline no card de entrega", async ({ page }) => {
  await page.goto("/trabalhe-conosco/");

  const card = page.locator(".career-action");
  await expect(card.locator("h2")).toHaveText("Como enviar seu currículo");
  await expect(card.locator(".career-action__pdf-icon")).toHaveCount(0);

  const state = await card.evaluate((element) => {
    const iconElement = element.querySelector(".career-action__pdf-icon");
    const decorationStyle = getComputedStyle(element, "::after");
    return {
      iconTag: iconElement ? iconElement.tagName : "",
      decorationContent: decorationStyle.content
    };
  });

  expect(state.iconTag).toBe("");
  expect(state.decorationContent).toBe("none");
});

test("mantém os botões de mapa com texto regular e configura o pin das rotas", async ({ page }) => {
  await page.goto("/trabalhe-conosco/");

  const careerButton = page.locator(".career-in-person");
  await expect(careerButton.locator(".career-in-person__icon")).toHaveCount(0);
  await expect(careerButton).toHaveCSS("font-weight", "400");

  await page.goto("/");

  const routesButton = page.locator(".hb-contact-summary__action--routes");
  await expect(routesButton).toHaveCSS("font-weight", "400");
  await expect(routesButton.locator("svg")).toHaveCount(2);
  await expect(routesButton.locator(".hb-contact-summary__action-pin")).toHaveCount(1);
  await expect(routesButton.locator(".hb-contact-summary__action-pin")).toHaveAttribute("aria-hidden", "true");
  await expect(routesButton.locator(".hb-contact-summary__action-arrow")).toHaveCount(1);
});

test("atualiza a CTA de quem somos na página Trabalhe conosco", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/trabalhe-conosco/");

  const button = page.locator(".career-about-cta__button");
  await expect(button.locator("span")).toHaveText("Ler nossa história");

  const styles = await button.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      backgroundColor: computed.backgroundColor,
      color: computed.color,
      href: element.getAttribute("href"),
    };
  });

  expect(styles.backgroundColor).toBe("rgb(79, 2, 160)");
  expect(styles.color).toBe("rgb(255, 255, 255)");
  expect(styles.href).toBe("/quem-somos/");
});

test("deixa o HBicon da CTA de quem somos visível no fundo escuro", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/quem-somos/");

  const iconStyle = await page.locator(".about-simple-cta").evaluate((section) => {
    const style = getComputedStyle(section, "::after");
    return {
      opacity: style.opacity,
      backgroundColor: style.backgroundColor,
      maskImage: style.maskImage,
    };
  });

  expect(iconStyle.opacity).toBe("0.18");
  expect(iconStyle.backgroundColor).toBe("rgb(125, 0, 188)");
  expect(iconStyle.maskImage).toContain("hbicon-background.svg");
});

test("página 404 mantém o conteúdo sem cartão visual", async ({ page }) => {
  await page.goto("/404.html");

  const errorCopy = page.locator(".hb-error-copy");
  await expect(errorCopy).toBeVisible();

  const styles = await errorCopy.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      backgroundColor: computed.backgroundColor,
      borderStyle: computed.borderStyle,
      borderWidth: computed.borderWidth,
      borderRadius: computed.borderRadius,
      boxShadow: computed.boxShadow,
    };
  });

  expect(styles.backgroundColor).toBe("rgba(0, 0, 0, 0)");
  expect(styles.borderStyle).toBe("none");
  expect(styles.borderWidth).toBe("0px");
  expect(styles.borderRadius).toBe("0px");
  expect(styles.boxShadow).toBe("none");
});

test("mantém a faixa de equipe no topo de Trabalhe Conosco", async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/trabalhe-conosco/");

    const metrics = await page.locator(".career-top-banner").evaluate((element) => {
      const image = element.querySelector("img");
      const bannerRect = element.getBoundingClientRect();
      const heroRect = document.querySelector(".career-hero")?.getBoundingClientRect();
      const headerRect = document.querySelector(".site-header")?.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        width: bannerRect.width,
        height: bannerRect.height,
        bannerTop: bannerRect.top,
        headerBottom: headerRect?.bottom,
        heroTop: heroRect?.top,
        bannerBottom: bannerRect.bottom,
        overflow: style.overflow,
        imageObjectFit: image ? getComputedStyle(image).objectFit : "",
        imageWidth: image?.getBoundingClientRect().width || 0
      };
    });

    expect(metrics.width).toBe(viewport.width);
    expect(metrics.height).toBeCloseTo(viewport.width === 390 ? 100 : 144, 0);
    expect(metrics.bannerTop).toBe(metrics.headerBottom);
    expect(metrics.heroTop).toBe(metrics.bannerBottom);
    expect(metrics.overflow).toBe("hidden");
    expect(metrics.imageObjectFit).toBe("cover");
    expect(metrics.imageWidth).toBe(viewport.width);
  }
});

test("usa roxo na onda da headline de Trabalhe Conosco", async ({ page }) => {
  await page.goto("/trabalhe-conosco/");

  const waveLetter = page.locator(".career-top-banner__title .hero-slide__wave-letter").first();
  await expect(waveLetter).toHaveCount(1);
  const styles = await waveLetter.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      animationName: computed.animationName,
      waveColor: computed.getPropertyValue("--hero-wave-color").trim(),
    };
  });

  expect(styles.animationName).toBe("hero-hb-letter");
  expect(styles.waveColor).toBe("#4F02A0");
});

// O banner novo da home não tem mais escrita: o h1 vem pronto no HTML. Quem somos e Trabalhe conosco
// continuam escondendo o título até o primeiro quadro da escrita.
test("oculta a headline pendente antes do primeiro frame da escrita", async () => {
  const [home, about, career] = await Promise.all([
    readFile(resolve(projectRoot, "index.html"), "utf8"),
    readFile(resolve(projectRoot, "quem-somos/index.html"), "utf8"),
    readFile(resolve(projectRoot, "trabalhe-conosco/index.html"), "utf8"),
  ]);

  expect(home).not.toContain("is-typewriter-pending");
  [about, career].forEach((source) => {
    expect(source).toContain('<style>.js-enabled .hero-slide__title.is-typewriter-pending{visibility:hidden}</style>');
    expect(source).toContain('document.documentElement.classList.add("js-enabled")');
    expect(source).toMatch(/<h1[^>]*class="[^"]*is-typewriter-pending/);
  });
});

test("centraliza e amplia a headline do banner de Quem somos", async ({ page }) => {
  await page.goto("/quem-somos/");

  const cover = page.locator(".about-cover");
  const title = page.locator(".about-cover__title");
  await expect(title.locator(".hero-slide__wave-letter")).toHaveCount(9);
  const layout = await cover.evaluate((element) => {
    const content = element.querySelector(".about-cover__content");
    const titleElement = element.querySelector(".about-cover__title");
    const firstLetter = titleElement?.querySelector(".hero-slide__wave-letter");
    const coverBox = element.getBoundingClientRect();
    const titleBox = titleElement?.getBoundingClientRect();
    const contentStyle = content ? window.getComputedStyle(content) : null;
    const titleStyle = titleElement ? window.getComputedStyle(titleElement) : null;
    return {
      letterAnimation: firstLetter ? window.getComputedStyle(firstLetter).animationName : "",
      waveColor: firstLetter ? window.getComputedStyle(firstLetter).getPropertyValue("--hero-wave-color").trim() : "",
      contentDisplay: contentStyle?.display || "",
      contentDirection: contentStyle?.flexDirection || "",
      contentAlignItems: contentStyle?.alignItems || "",
      titleFontSize: titleStyle ? parseFloat(titleStyle.fontSize) : 0,
      titleCenter: titleBox ? titleBox.left + titleBox.width / 2 : Infinity,
      coverCenter: coverBox.left + coverBox.width / 2,
    };
  });

  expect(layout.letterAnimation).toBe("hero-hb-letter");
  expect(layout.waveColor).toBe("#4F02A0");
  expect(layout.contentDisplay).toBe("flex");
  expect(layout.contentDirection).toBe("column");
  expect(layout.contentAlignItems).toBe("center");
  expect(layout.titleFontSize).toBeGreaterThan(48);
  expect(Math.abs(layout.titleCenter - layout.coverCenter)).toBeLessThan(1);
});

test("deixa preto o destaque da introdução de Quem somos", async ({ page }) => {
  await page.goto("/quem-somos/");

  const colors = await page.locator(".about-simple-intro h2").evaluate((heading) => (
    Array.from(heading.children, (line) => getComputedStyle(line).color)
  ));

  expect(colors).toEqual(["rgb(23, 20, 27)", "rgb(23, 20, 27)"]);
});

test("mantém a mesma altura nos banners institucionais", async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);

    await page.goto("/quem-somos/");
    const aboutMetrics = await page.locator(".about-cover").evaluate((element) => {
      const cover = element.getBoundingClientRect();
      const title = element.querySelector(".about-cover__title").getBoundingClientRect();
      return {
        height: cover.height,
        contentInside: title.top >= cover.top && title.bottom <= cover.bottom
      };
    });

    await page.goto("/trabalhe-conosco/");
    const careerMetrics = await page.locator(".career-top-banner").evaluate((element) => {
      const content = element.querySelector(".career-top-banner__content");
      return {
        height: element.getBoundingClientRect().height,
        contentJustify: content ? getComputedStyle(content).justifyContent : "",
        contentTextAlign: content ? getComputedStyle(content).textAlign : ""
      };
    });

    expect(aboutMetrics.height).toBeCloseTo(careerMetrics.height, 1);
    expect(aboutMetrics.height).toBeLessThan(161);
    expect(aboutMetrics.contentInside).toBe(true);
    expect(careerMetrics.contentJustify).toBe("center");
    expect(careerMetrics.contentTextAlign).toBe("center");
  }
});

test("mantém Quem somos em uma linha e reserva seu espaço durante a escrita", async ({ page }) => {
  await page.goto("/quem-somos/", { waitUntil: "domcontentloaded" });

  const title = page.locator(".about-cover__title");
  const readLayout = () => page.locator(".about-cover").evaluate((element) => {
    const titleElement = element.querySelector(".about-cover__title");
    const titleBox = titleElement?.getBoundingClientRect();
    const titleStyle = titleElement ? window.getComputedStyle(titleElement) : null;
    const words = titleElement ? Array.from(titleElement.querySelectorAll(".hero-slide__wave-word")) : [];
    return {
      titleHeight: titleBox?.height || 0,
      titleMinHeight: titleStyle?.minHeight || "",
      titleWhiteSpace: titleStyle?.whiteSpace || "",
      titleWidth: titleBox?.width || 0,
      wordTops: words.map((word) => word.getBoundingClientRect().top),
      lineBreaks: titleElement?.querySelectorAll("br").length || 0
    };
  });

  const beforeAnimation = await readLayout();
  await expect(title).toHaveClass(/is-typing-done/);
  const afterAnimation = await readLayout();
  const titleHeight = Number.parseFloat(afterAnimation.titleMinHeight);

  expect(afterAnimation.titleWhiteSpace).toBe("nowrap");
  expect(afterAnimation.titleWidth).toBeGreaterThan(0);
  expect(afterAnimation.lineBreaks).toBe(0);
  expect(afterAnimation.wordTops.every((top) => Math.abs(top - afterAnimation.wordTops[0]) < 1)).toBe(true);
  expect(afterAnimation.titleHeight).toBeCloseTo(titleHeight, 1);
});

test("mostra capas dos vídeos sociais e só carrega o vídeo após o clique", async ({ page }) => {
  const videoRequests = [];
  page.on("request", (request) => {
    if (/\.mp4(?:$|\?)/i.test(request.url())) {
      videoRequests.push(request.url());
    }
  });

  await page.goto("/redes-sociais/");
  const cards = page.locator("[data-social-video-card]");
  const videos = page.locator("[data-social-post-video]");

  await expect(cards).toHaveCount(24);
  await expect(videos).toHaveCount(24);
  await expect.poll(() => videoRequests.length).toBe(0);

  const idleState = await videos.evaluateAll((elements) => elements.map((video) => ({
    poster: video.getAttribute("poster"),
    source: video.getAttribute("src"),
    preload: video.preload,
    readyState: video.readyState,
    paused: video.paused,
  })));

  expect(idleState).toHaveLength(24);
  expect(idleState.every((video) => video.poster?.match(/media-kit\/post-0[1-6]\.webp$/))).toBe(true);
  expect(idleState.every((video) => video.source === null)).toBe(true);
  expect(idleState.every((video) => video.preload === "none")).toBe(true);
  expect(idleState.every((video) => video.readyState === 0 && video.paused)).toBe(true);

  const playableCard = cards.nth(1);
  // Rolar a página encerra o vídeo em reprodução (listener de scroll de setupSocialVideoFeed). Se o clique rolar a
  // página até o botão, esse scroll chega depois do clique e libera o vídeo que acabou de carregar (instável desde
  // 9cf0f0f). Como faria uma pessoa, o card entra na tela antes, e o clique só vem depois do quadro que entrega o scroll.
  // A rolagem é instantânea porque o html usa scroll-behavior: smooth, e a animação seguiria disparando scroll.
  await playableCard.evaluate((card) => new Promise((resolve) => {
    card.scrollIntoView({ block: "center", behavior: "instant" });
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
  await playableCard.locator(".social-reel__sound-toggle").click({ force: true });
  const playableVideo = playableCard.locator("video");
  await expect(playableVideo).toHaveAttribute("src", "media-kit/post-02.mp4");
  await expect.poll(() => playableVideo.evaluate((video) => video.paused)).toBe(false);
  await expect.poll(() => videoRequests.length).toBeGreaterThan(0);
});

test("mantém o carrossel social em movimento e suaviza o carregamento dos vídeos", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/redes-sociais/");

  const feed = page.locator(".social-reels");
  const track = page.locator("[data-social-video-track]");
  const loadingIndicator = page.locator(".social-reel__loading-indicator").first();

  await feed.scrollIntoViewIfNeeded();
  await expect.poll(() => track.evaluate((element) => getComputedStyle(element).animationName)).toBe("social-reels-marquee");

  const transformBefore = await track.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(350);
  const transformAfter = await track.evaluate((element) => getComputedStyle(element).transform);

  expect(transformAfter).not.toBe(transformBefore);

  const loadingStyle = await loadingIndicator.evaluate((element) => {
    const style = getComputedStyle(element, "::after");
    return {
      duration: Number.parseFloat(style.animationDuration),
      timingFunction: style.animationTimingFunction,
    };
  });

  expect(loadingStyle.duration).toBeGreaterThanOrEqual(1.8);
  expect(loadingStyle.timingFunction).toBe("ease-in-out");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const mobileFeed = page.locator(".social-reels");
  await mobileFeed.scrollIntoViewIfNeeded();
  const mobileStart = await mobileFeed.evaluate((element) => element.scrollLeft);
  await expect.poll(() => mobileFeed.evaluate((element) => element.scrollLeft)).toBeGreaterThan(mobileStart);
});

test("organiza Quem somos em Z no desktop e em fluxo linear no celular", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/quem-somos/");

  const desktop = await page.evaluate(() => {
    const historyFigure = document.querySelector(".about-simple-history__figure").getBoundingClientRect();
    const historyTimeline = document.querySelector(".about-simple-timeline").getBoundingClientRect();
    const presenceFigure = document.querySelector(".about-simple-presence__figure").getBoundingClientRect();
    const presenceCopy = document.querySelector(".about-simple-presence__copy").getBoundingClientRect();
    const timelineCenterOffsets = Array.from(document.querySelectorAll(".about-simple-timeline li"), (item) => {
      const label = item.querySelector("time, span").getBoundingClientRect();
      const copy = item.querySelector("p").getBoundingClientRect();
      return Math.abs((label.top + label.height / 2) - (copy.top + copy.height / 2));
    });
    return {
      historyFigureLeft: historyFigure.left,
      historyTimelineLeft: historyTimeline.left,
      presenceFigureLeft: presenceFigure.left,
      presenceCopyLeft: presenceCopy.left,
      timelineCenterOffsets,
    };
  });

  expect(desktop.historyTimelineLeft).toBeLessThan(desktop.historyFigureLeft);
  expect(desktop.presenceFigureLeft).toBeLessThan(desktop.presenceCopyLeft);
  expect(desktop.timelineCenterOffsets.every((offset) => offset < 1)).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();

  const mobile = await page.evaluate(() => {
    const historyFigure = document.querySelector(".about-simple-history__figure").getBoundingClientRect();
    const historyTimeline = document.querySelector(".about-simple-timeline").getBoundingClientRect();
    const presenceCopy = document.querySelector(".about-simple-presence__copy").getBoundingClientRect();
    const presenceFigure = document.querySelector(".about-simple-presence__figure").getBoundingClientRect();
    const timelineCenterOffsets = Array.from(document.querySelectorAll(".about-simple-timeline li"), (item) => {
      const label = item.querySelector("time, span").getBoundingClientRect();
      const copy = item.querySelector("p").getBoundingClientRect();
      return Math.abs((label.top + label.height / 2) - (copy.top + copy.height / 2));
    });
    return {
      historyFigureTop: historyFigure.top,
      historyTimelineTop: historyTimeline.top,
      presenceCopyTop: presenceCopy.top,
      presenceFigureTop: presenceFigure.top,
      timelineCenterOffsets,
    };
  });

  expect(mobile.historyFigureTop).toBeLessThan(mobile.historyTimelineTop);
  expect(mobile.presenceCopyTop).toBeLessThan(mobile.presenceFigureTop);
});

test("ícones dos princípios ficam visíveis à esquerda e alinham os textos", async ({ page }) => {
  const readLayout = () => page.locator(".about-simple-principle").evaluateAll((items) => items.map((item) => {
    const icon = item.querySelector(".about-simple-principle__icon");
    const title = item.querySelector("h3");
    const copy = item.querySelector("p");
    const itemRect = item.getBoundingClientRect();
    const iconRect = icon.getBoundingClientRect();
    const titleRect = title.getBoundingClientRect();
    const copyRect = copy.getBoundingClientRect();
    const iconStyle = getComputedStyle(icon);
    const titleStyle = getComputedStyle(title);

    return {
      iconLeft: iconRect.left,
      iconRight: iconRect.right,
      iconWidth: iconRect.width,
      itemLeft: itemRect.left,
      titleLeft: titleRect.left,
      copyLeft: copyRect.left,
      iconColor: iconStyle.color,
      titleColor: titleStyle.color,
      iconOpacity: iconStyle.opacity,
      iconPosition: iconStyle.position,
      iconBackground: iconStyle.backgroundColor,
      iconShadow: iconStyle.boxShadow,
    };
  }));

  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/quem-somos/");
    const layout = await readLayout();

    expect(layout).toHaveLength(3);
    for (const item of layout) {
      expect(item.iconPosition).toBe("static");
      expect(item.iconOpacity).toBe("1");
      expect(item.iconColor).toBe(item.titleColor);
      expect(item.iconBackground).toBe("rgba(0, 0, 0, 0)");
      expect(item.iconShadow).toBe("none");
      expect(item.iconWidth).toBeGreaterThanOrEqual(32);
      expect(item.iconLeft).toBeGreaterThanOrEqual(item.itemLeft);
      expect(item.iconRight).toBeLessThan(item.titleLeft);
      expect(Math.abs(item.titleLeft - item.copyLeft)).toBeLessThan(1);
    }
  }
});

const hoverCases = [
  ["/quem-somos/", ".about-simple-button--primary"],
  ["/trabalhe-conosco/", ".career-whatsapp-button"],
  ["/central-de-ajuda/", ".help-search-submit"],
  ["/politica-de-privacidade/", ".legal-contact-actions a"],
  ["/404.html", ".hb-error-primary"],
];

for (const [route, selector] of hoverCases) {
  test(`hover sem elevação e com troca instantânea em ${selector}`, async ({ page }) => {
    await page.goto(route);
    const control = page.locator(selector).first();
    await control.scrollIntoViewIfNeeded();
    await control.hover();
    const box = await control.boundingBox();

    const styles = await control.evaluate((element) => {
      const computed = getComputedStyle(element);
      const properties = computed.transitionProperty.split(",").map((value) => value.trim());
      const durations = computed.transitionDuration.split(",").map((value) => Number.parseFloat(value));
      return {
        transform: computed.transform,
        animatedProperties: properties.filter((property, index) => durations[index % durations.length] > 0),
      };
    });

    expect(styles.transform).toBe("none");
    // Só o scale do toque (src/styles/components/streaming.css, desde a importação) é animado; cor e fundo
    // trocam na hora.
    expect(styles.animatedProperties.every((property) => property === "scale")).toBe(true);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  });
}

test("lupa da Central clareia e acompanha o ponteiro com glow apenas no desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/central-de-ajuda/");

  const submit = page.locator(".help-search-submit");
  const box = await submit.boundingBox();
  expect(box).not.toBeNull();
  if (!box) throw new Error("Botão de busca sem dimensões para testar o hover");

  const pointer = { x: box.x + box.width * 0.76, y: box.y + box.height * 0.28 };
  await page.mouse.move(pointer.x, pointer.y);

  await expect.poll(() => submit.evaluate((element) => {
    const computed = getComputedStyle(element);
    const glow = getComputedStyle(element, "::after");
    return {
      background: computed.backgroundColor,
      glowOpacity: glow.opacity,
    };
  })).toEqual({
    background: "rgb(97, 19, 184)",
    glowOpacity: "1",
  });

  const hoverPosition = await submit.evaluate((element) => ({
    x: Number.parseFloat(element.style.getPropertyValue("--plan-hover-x")),
    y: Number.parseFloat(element.style.getPropertyValue("--plan-hover-y")),
  }));
  expect(Math.abs(hoverPosition.x - box.width * 0.76)).toBeLessThan(1.5);
  expect(Math.abs(hoverPosition.y - box.height * 0.28)).toBeLessThan(1.5);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/central-de-ajuda/");
  const mobileSubmit = page.locator(".help-search-submit");
  await mobileSubmit.hover();
  await expect(mobileSubmit).toHaveCSS("background-color", "rgb(79, 2, 160)");
  await expect.poll(() => mobileSubmit.evaluate((element) => {
    const glow = getComputedStyle(element, "::after");
    return {
      content: glow.content,
      backgroundImage: glow.backgroundImage,
    };
  })).toEqual({
    content: "none",
    backgroundImage: "none",
  });
});

// No celular o toque passa por src/js/components/touch-button-feedback.mjs: o build protege :hover e :active com
// .hb-touch-idle. O hover do mouse numa janela estreita não representa o celular (desde df8a0b1 o verde do
// WhatsApp escurece com o mouse em qualquer largura), por isso o teste toca no botão com o clique bloqueado.
test.describe("CTAs de Trabalhe conosco no toque", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  for (const selector of [".career-whatsapp-button", ".career-in-person", ".career-about-cta__button"]) {
    test(`CTA ${selector} de Trabalhe conosco não exibe efeito de hover no celular`, async ({ page }) => {
      await page.goto("/trabalhe-conosco/");
      await page.evaluate(() => {
        window.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopImmediatePropagation();
        }, true);
      });

      const control = page.locator(selector);
      await expect(control).toBeVisible();

      const readStyle = () => control.evaluate((element) => {
        const computed = getComputedStyle(element);
        const overlay = getComputedStyle(element, "::after");
        return {
          background: computed.background,
          filter: computed.filter,
          boxShadow: computed.boxShadow,
          transform: computed.transform,
          scale: computed.scale,
          overlayOpacity: overlay.opacity,
        };
      });
      const before = await readStyle();

      await control.tap();
      await expect.poll(() => control.evaluate((element) => element.matches(":hover"))).toBe(true);

      expect(await readStyle()).toEqual(before);
    });
  }
});

test("centraliza a CTA sobre a história no celular", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/trabalhe-conosco/");

  const layout = await page.locator(".career-about-cta__shell").evaluate((shell) => {
    const read = (element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        center: rect.left + rect.width / 2,
        textAlign: style.textAlign,
        justifySelf: style.justifySelf
      };
    };

    return {
      viewportCenter: window.innerWidth / 2,
      copy: read(shell.querySelector(".career-about-cta__copy")),
      heading: read(shell.querySelector("h2")),
      paragraph: read(shell.querySelector("p")),
      button: read(shell.querySelector(".career-about-cta__button"))
    };
  });

  expect(Math.abs(layout.copy.center - layout.viewportCenter)).toBeLessThan(1);
  expect(Math.abs(layout.heading.center - layout.viewportCenter)).toBeLessThan(1);
  expect(Math.abs(layout.paragraph.center - layout.viewportCenter)).toBeLessThan(1);
  expect(Math.abs(layout.button.center - layout.viewportCenter)).toBeLessThan(1);
  expect(layout.copy.textAlign).toBe("center");
  expect(layout.button.justifySelf).toBe("center");
});

test("links de referência legais não movem a seta nem exibem linha inferior", async ({ page }) => {
  const routes = [
    ["/termos-de-uso/", 1],
    ["/politica-de-privacidade/", 2],
  ];

  for (const [route, expectedCount] of routes) {
    await page.goto(route);
    const links = page.locator(".legal-source-link");
    await expect(links).toHaveCount(expectedCount);

    for (let index = 0; index < expectedCount; index += 1) {
      const link = links.nth(index);
      await link.scrollIntoViewIfNeeded();
      await link.hover();

      const styles = await link.evaluate((element) => {
        const arrow = element.querySelector(".legal-arrow");
        const linkStyle = getComputedStyle(element);
        const arrowStyle = getComputedStyle(arrow);
        return {
          borderBottomWidth: linkStyle.borderBottomWidth,
          borderBottomStyle: linkStyle.borderBottomStyle,
          arrowTransform: arrowStyle.transform,
          arrowTransitionDuration: arrowStyle.transitionDuration,
        };
      });

      expect(styles.borderBottomWidth).toBe("0px");
      expect(styles.borderBottomStyle).toBe("none");
      expect(styles.arrowTransform).toBe("none");
      expect(styles.arrowTransitionDuration.split(",").every((duration) => Number.parseFloat(duration) === 0)).toBe(true);
    }
  }
});

test("busca da Central de Ajuda usa a sombra da pesquisa do header ao receber foco", async ({ page }) => {
  await page.goto("/central-de-ajuda/");

  const helpSearch = page.locator(".help-search");
  const helpInput = page.locator("#help-search-input");
  const helpSubmit = page.locator(".help-search-submit");
  await expect(helpSearch).toHaveCSS("box-shadow", "none");
  await expect(helpSubmit).toHaveCSS("background-color", "rgb(79, 2, 160)");

  await helpInput.focus();
  await expect(helpSearch).not.toHaveCSS("box-shadow", "none");
  const helpShadow = await helpSearch.evaluate((element) => getComputedStyle(element).boxShadow);

  await page.locator("[data-js-header-search-trigger]").click();
  await expect(page.locator("html")).toHaveClass(/header-search-open/);
  await expect(page.locator(".header-search-open .header-search-link")).toHaveCSS("background-color", "rgb(79, 2, 160)");
  const headerShadow = await page.locator(".header-search-form").evaluate(
    (element) => getComputedStyle(element, "::before").boxShadow
  );

  expect(helpShadow).toBe(headerShadow);
});

test("mantém a headline branca e remove o gradiente sobre o banner da Central de Ajuda", async ({ page }) => {
  await page.goto("/central-de-ajuda/");

  const bannerStyles = await page.locator(".help-center-hero").evaluate((element) => {
    const headline = element.querySelector("h1");
    const overlay = getComputedStyle(element, "::after");
    return {
      headlineColor: headline ? getComputedStyle(headline).color : "",
      overlayBackgroundImage: overlay.backgroundImage,
      overlayContent: overlay.content,
    };
  });

  expect(bannerStyles.headlineColor).toBe("rgb(255, 255, 255)");
  expect(bannerStyles.overlayBackgroundImage).toBe("none");
  expect(bannerStyles.overlayContent).toBe("none");
});

test("mantém a headline e a pesquisa rápida consistentes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/central-de-ajuda/");

  const readHeroStyles = () => page.locator(".help-center-hero").evaluate((element) => {
    const headline = element.querySelector("h1");
    const quickTitle = element.querySelector(".help-quick-searches__title");
    const quickButtons = Array.from(element.querySelectorAll(".help-quick-search-btn"));
    const headlineStyle = getComputedStyle(headline);
    const quickTitleStyle = getComputedStyle(quickTitle);
    const textNode = headline.firstChild;
    const lineMap = new Map();

    for (let index = 0; index < textNode.length; index += 1) {
      const range = document.createRange();
      range.setStart(textNode, index);
      range.setEnd(textNode, index + 1);
      const rect = range.getClientRects()[0];
      if (!rect) {
        continue;
      }

      const lineKey = Math.round(rect.top);
      lineMap.set(lineKey, `${lineMap.get(lineKey) || ""}${textNode.textContent[index]}`);
    }

    return {
      text: headline.textContent.trim(),
      lines: Array.from(lineMap.values(), (line) => line.trim()),
      fontSize: headlineStyle.fontSize,
      lineHeight: headlineStyle.lineHeight,
      textWrap: headlineStyle.textWrap,
      quickTitleColor: quickTitleStyle.color,
      quickTitleWeight: quickTitleStyle.fontWeight,
      quickButtonBackgrounds: quickButtons.map((button) => getComputedStyle(button).backgroundColor),
    };
  });

  const light = await readHeroStyles();

  expect(light.text).toBe("Encontre respostas sem perder tempo");
  expect(light.quickTitleColor).toBe("rgb(255, 255, 255)");
  expect(light.quickTitleWeight).toBe("400");
  expect(light.quickButtonBackgrounds.every((color) => color === "rgb(255, 255, 255)")).toBe(true);
});

test("imagens legais não exibem sombra", async ({ page }) => {
  for (const route of ["/termos-de-uso/", "/politica-de-privacidade/"]) {
    await page.goto(route);
    const image = page.locator(".legal-hero-visual img");
    await expect(image).toHaveCount(1);

    const styles = await image.evaluate((element) => {
      const computed = getComputedStyle(element);
      return {
        filter: computed.filter,
        boxShadow: computed.boxShadow,
      };
    });

    expect(styles.filter).toBe("none");
    expect(styles.boxShadow).toBe("none");
  }
});

test("centraliza verticalmente a introdução das páginas legais", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  for (const route of ["/termos-de-uso/", "/politica-de-privacidade/"]) {
    await page.goto(route);
    const layout = await page.locator(".legal-hero").evaluate((hero) => {
      const copy = hero.querySelector(".legal-hero__copy");
      const visual = hero.querySelector(".legal-hero-visual");
      const heroRect = hero.getBoundingClientRect();
      const copyRect = copy.getBoundingClientRect();
      const visualRect = visual.getBoundingClientRect();

      return {
        alignItems: getComputedStyle(hero).alignItems,
        heroCenter: heroRect.top + heroRect.height / 2,
        copyCenter: copyRect.top + copyRect.height / 2,
        visualCenter: visualRect.top + visualRect.height / 2,
      };
    });

    expect(layout.alignItems).toBe("center");
    expect(Math.abs(layout.copyCenter - layout.heroCenter)).toBeLessThan(1);
    expect(Math.abs(layout.visualCenter - layout.heroCenter)).toBeLessThan(1);
  }
});
