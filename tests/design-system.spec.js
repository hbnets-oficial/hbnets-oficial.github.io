const { readFile } = require("node:fs/promises");
const { resolve } = require("node:path");
const { expect, test } = require("@playwright/test");
const { readSiteScripts } = require("./support/site-source");

const projectRoot = resolve(__dirname, "..");

test("folhas legadas usam apenas os cinco pesos tipográficos definidos", async () => {
  const files = ["styles.css"];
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

test("o reset global não neutraliza elevação, filtros ou desfoque", async () => {
  const source = await readFile(resolve(projectRoot, "styles.css"), "utf8");
  const universalReset = /^\s*\*,\s*\r?\n\s*\*::before,\s*\r?\n\s*\*::after\s*\{[^}]*?(?:box-shadow|filter|backdrop-filter)\s*:\s*none\s*!important/im;

  expect(source).not.toMatch(universalReset);
});

// O estilo já teve 751 !important. Os que sobraram decidem alguma disputa (foi conferido elemento por
// elemento em 18/12/2026). Os números abaixo só podem diminuir: para vencer uma regra, escreva um seletor
// mais específico ou mude a regra antiga, em vez de acrescentar !important.
test("a quantidade de important não volta a crescer", async () => {
  const limits = {
    "styles.css": 154,
    "formulario/plan-catalog.css": 111,
    "src/styles/components/streaming.css": 14,
    "src/styles/components/streaming-brand-rules.css": 12
  };

  for (const [file, limit] of Object.entries(limits)) {
    const source = await readFile(resolve(projectRoot, file), "utf8");
    expect((source.match(/!important/g) || []).length, file).toBeLessThanOrEqual(limit);
  }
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
  const scriptSource = await readSiteScripts(projectRoot);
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

  // O cabeçalho fica em partials/header.html e a montagem o coloca em cada página: confere o site montado.
  for (const route of routes) {
    const source = await readFile(resolve(projectRoot, "dist/client/_hbnets_content", route), "utf8");

    expect(source, route).toContain("header-client-btn hb-button hb-button--ghost hb-button--compact");
    expect(source, route).toContain("header-signup-btn hb-button hb-button--primary hb-button--compact");
    expect(source, route).toContain("search-action-btn search-action-btn--subscribe hb-button hb-button--primary");
    expect(source, route).toContain("search-action-btn search-action-btn--whatsapp hb-button hb-button--secondary");
  }
});

test("planos e cobertura separam hooks de JavaScript das classes visuais", async () => {
  const indexSource = await readFile(resolve(projectRoot, "index.html"), "utf8");
  const scriptSource = await readSiteScripts(projectRoot);

  expect(indexSource).toContain("data-js-plan-carousel");
  expect(indexSource).toContain("data-js-coverage-form");
  expect(indexSource).not.toMatch(/data-(?:plan|coverage)-(?!js)/);

  expect(scriptSource).not.toContain("[data-plan-");
  expect(scriptSource).not.toContain("[data-coverage-");
  expect(scriptSource).not.toContain(".hb-plan__details-toggle");
  expect(scriptSource).not.toContain(".hb-plan__details-back");
});

test("estatísticas e FAQ separam comportamento das classes visuais", async () => {
  const indexSource = await readFile(resolve(projectRoot, "index.html"), "utf8");
  const scriptSource = await readSiteScripts(projectRoot);

  expect(indexSource).toContain("data-js-proof");
  expect(indexSource).toContain("data-js-count-to");
  expect(indexSource).toContain("data-js-faq-item");
  expect(scriptSource).not.toContain(".hb-proof-stat__number[data-count-to]");
  expect(scriptSource).not.toContain(".faq-home-list details");
  expect(scriptSource).not.toContain("data-faq-expanded");
});

test("carrosséis usam um único controlador e o bundle parte dos novos entry points", async () => {
  const buildSource = await readFile(resolve(projectRoot, "build.mjs"), "utf8");
  const entrySource = await readFile(resolve(projectRoot, "src/js/features.mjs"), "utf8");
  const controllerSource = await readFile(resolve(projectRoot, "src/js/components/carousel.mjs"), "utf8");
  const heroSource = await readFile(resolve(projectRoot, "src/js/components/hero-banner.mjs"), "utf8");
  const scriptSource = await readSiteScripts(projectRoot);

  expect(buildSource).toContain("src/js/features.mjs");
  expect(heroSource).toContain('from "./carousel.mjs"');
  expect(entrySource).toContain("components/hero-banner.mjs");
  // As páginas internas (Quem somos, Trabalhe conosco, Aplicativo, TV e streaming) ainda revelam o h1 com a escrita.
  expect(entrySource).toContain("components/hero-typewriter.mjs");
  expect(heroSource).toContain("new HBCarouselController(");
  expect(controllerSource).toContain("export class HBCarouselController");
  expect(controllerSource).toContain("prefers-reduced-motion: reduce");
  expect(scriptSource).not.toContain("setupHomeReviewsLegacy");
  expect(scriptSource).not.toContain("firstSlideClone");
  expect(scriptSource).not.toContain("heroTypewriter");
});
