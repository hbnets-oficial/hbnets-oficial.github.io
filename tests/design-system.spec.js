const { readFile } = require("node:fs/promises");
const { resolve } = require("node:path");
const { expect, test } = require("@playwright/test");

const projectRoot = resolve(__dirname, "..");

test("folhas legadas usam apenas os cinco pesos tipográficos definidos", async () => {
  const files = ["styles.css", "quiz-plano/quiz.css"];
  const invalidDeclarations = [];

  for (const file of files) {
    const source = await readFile(resolve(projectRoot, file), "utf8");
    const declarations = source.matchAll(/font-weight\s*:\s*(\d+)\b/g);

    for (const declaration of declarations) {
      const weight = Number(declaration[1]);
      if (![400, 500, 600, 700, 800].includes(weight)) {
        invalidDeclarations.push(`${file}: ${declaration[0]}`);
      }
    }
  }

  expect(invalidDeclarations).toEqual([]);
});

test("folhas legadas não removem o outline dos controles", async () => {
  const files = ["styles.css", "quiz-plano/quiz.css"];
  const invalidDeclarations = [];

  for (const file of files) {
    const source = await readFile(resolve(projectRoot, file), "utf8");
    const declarations = source.matchAll(/outline\s*:\s*(?:0|none)(?:\s*!important)?\s*;/gi);

    for (const declaration of declarations) {
      invalidDeclarations.push(`${file}: ${declaration[0]}`);
    }
  }

  expect(invalidDeclarations).toEqual([]);
});

test("o reset global não neutraliza elevação, filtros ou desfoque", async () => {
  const source = await readFile(resolve(projectRoot, "styles.css"), "utf8");
  const universalReset = /^\s*\*,\s*\r?\n\s*\*::before,\s*\r?\n\s*\*::after\s*\{[^}]*?(?:box-shadow|filter|backdrop-filter)\s*:\s*none\s*!important/im;

  expect(source).not.toMatch(universalReset);
});

test("o legado não depende de important e o bundle mantém somente exceções de acessibilidade", async () => {
  const legacySource = await readFile(resolve(projectRoot, "styles.css"), "utf8");
  const bundleSource = await readFile(resolve(projectRoot, "dist/client/_hbnets_content/styles.css"), "utf8");

  expect(legacySource).not.toContain("!important");
  expect((bundleSource.match(/!important/g) || []).length).toBeLessThanOrEqual(10);
});

test("CSS e JavaScript compartilham os cinco breakpoints principais", async () => {
  const cssFiles = [
    "styles.css",
    "src/styles/components/carousel.css",
    "src/styles/tokens/layout.css",
    "src/styles/tokens/typography.css",
  ];
  const cssSources = await Promise.all(
    cssFiles.map((file) => readFile(resolve(projectRoot, file), "utf8"))
  );
  const mediaQueries = cssSources
    .flatMap((source) => source.match(/@media\s+[^\{]+\{/g) || [])
    .join("\n");
  const scriptSource = await readFile(resolve(projectRoot, "script.js"), "utf8");
  const runtimeQueries = (scriptSource.match(/window\.matchMedia\("[^"]+"\)/g) || []).join("\n");
  const deprecatedWidths = /(?:max|min)-width:\s*(?:620|621|720|721|760|761|820|860|900|901|920|980|981|1080|1081|1180|1181|1200|1360)px\b/;

  expect(mediaQueries).not.toMatch(deprecatedWidths);
  expect(runtimeQueries).not.toMatch(deprecatedWidths);
  expect(cssSources.join("\n")).toContain("--hb-breakpoint-sm: 640px");
  expect(cssSources.join("\n")).toContain("--hb-breakpoint-2xl: 1536px");
});

test("ações do cabeçalho usam os componentes compartilhados", async () => {
  const routes = [
    "index.html",
    "404.html",
    "central-de-ajuda/index.html",
    "politica-de-privacidade/index.html",
    "redes-sociais/index.html",
    "quem-somos/index.html",
    "termos-de-uso/index.html",
    "trabalhe-conosco/index.html",
  ];

  for (const route of routes) {
    const source = await readFile(resolve(projectRoot, route), "utf8");

    expect(source, route).toContain("header-client-btn hb-button hb-button--ghost hb-button--compact");
    expect(source, route).toContain("header-signup-btn hb-button hb-button--primary hb-button--compact");
    expect(source, route).toContain("search-action-btn search-action-btn--subscribe hb-button hb-button--primary");
    expect(source, route).toContain("search-action-btn search-action-btn--whatsapp hb-button hb-button--secondary");
  }
});

test("planos e cobertura separam hooks de JavaScript das classes visuais", async () => {
  const indexSource = await readFile(resolve(projectRoot, "index.html"), "utf8");
  const scriptSource = await readFile(resolve(projectRoot, "script.js"), "utf8");
  const quizSource = await readFile(resolve(projectRoot, "quiz-plano/quiz.js"), "utf8");

  expect(indexSource).toContain("data-js-plan-carousel");
  expect(indexSource).toContain("data-js-coverage-form");
  expect(indexSource).not.toMatch(/data-(?:plan|coverage)-(?!js)/);

  [scriptSource, quizSource].forEach((source) => {
    expect(source).not.toContain("[data-plan-");
    expect(source).not.toContain("[data-coverage-");
    expect(source).not.toContain(".hb-plan__details-toggle");
    expect(source).not.toContain(".hb-plan__details-back");
  });
});

test("estatísticas e FAQ separam comportamento das classes visuais", async () => {
  const indexSource = await readFile(resolve(projectRoot, "index.html"), "utf8");
  const scriptSource = await readFile(resolve(projectRoot, "script.js"), "utf8");

  expect(indexSource).toContain("data-js-proof");
  expect(indexSource).toContain("data-js-count-to");
  expect(indexSource).toContain("data-js-faq-item");
  expect(scriptSource).not.toContain(".hb-proof-stat__number[data-count-to]");
  expect(scriptSource).not.toContain(".faq-home-list details");
  expect(scriptSource).not.toContain("data-faq-expanded");
});

test("carrosséis usam um único controlador e o bundle parte dos novos entry points", async () => {
  const buildSource = await readFile(resolve(projectRoot, "build.mjs"), "utf8");
  const entrySource = await readFile(resolve(projectRoot, "src/js/index.mjs"), "utf8");
  const controllerSource = await readFile(resolve(projectRoot, "src/js/components/carousel.mjs"), "utf8");
  const legacySource = await readFile(resolve(projectRoot, "script.js"), "utf8");

  expect(buildSource).toContain("src/js/index.mjs");
  expect(entrySource).toContain("./components/carousel.mjs");
  expect(entrySource).toContain("./components/hero-typewriter.mjs");
  expect(controllerSource).toContain("export class HBCarouselController");
  expect(controllerSource).toContain("prefers-reduced-motion: reduce");
  expect(legacySource).not.toContain("setupHomeReviewsLegacy");
  expect(legacySource).not.toContain("firstSlideClone");
  expect(legacySource).not.toContain("heroTypewriter");
});

test("quiz usa entry points, componentes compartilhados e hooks de comportamento", async () => {
  const buildSource = await readFile(resolve(projectRoot, "build.mjs"), "utf8");
  const entrySource = await readFile(resolve(projectRoot, "src/js/quiz.mjs"), "utf8");
  const htmlSource = await readFile(resolve(projectRoot, "quiz-plano/index.html"), "utf8");
  const scriptSource = await readFile(resolve(projectRoot, "quiz-plano/quiz.js"), "utf8");
  const styleSource = await readFile(resolve(projectRoot, "quiz-plano/quiz.css"), "utf8");

  expect(buildSource).toContain("src/js/quiz.mjs");
  expect(buildSource).toContain("src/styles/quiz.css");
  expect(entrySource).toContain("quiz-plano/quiz.js");
  expect(htmlSource).toContain("data-js-quiz-start-button");
  expect(htmlSource).toContain("quiz-start__button hb-button hb-button--primary");
  expect(htmlSource).not.toMatch(/data-(?:quiz|start-quiz|progress|question|options|prev|next|result)(?!-js)/);
  expect(scriptSource).not.toMatch(/querySelector\(["']\.quiz/);
  expect(scriptSource).not.toMatch(/closest\(["']\.quiz/);
  expect(scriptSource).not.toMatch(/(?:__eyebrow|__kicker|&rarr;|launchConfetti)/);
  expect(styleSource).not.toMatch(/(?:__eyebrow|__kicker|translateY\()/);
  expect(styleSource).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  expect((styleSource.match(/!important/g) || []).length).toBeLessThanOrEqual(1);
});
