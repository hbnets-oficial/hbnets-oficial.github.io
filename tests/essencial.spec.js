// Toda página publicada abre inteira, sem erro de JavaScript e com o menu funcionando.
// Roda antes de cada publicação, porque cada página recebe só a parte do script que usa (src/js/features.mjs).
const { readdirSync, readFileSync } = require("node:fs");
const { join, relative, resolve, sep } = require("node:path");
const { expect, test } = require("./support/fixtures");

const site = resolve(__dirname, "../dist/client/_hbnets_content");
const paginas = readdirSync(site, { recursive: true, withFileTypes: true })
  .filter((item) => item.isFile() && item.name.endsWith(".html"))
  .map((item) => join(item.parentPath ?? item.path, item.name))
  .filter((arquivo) => !/http-equiv=["']refresh["']/i.test(readFileSync(arquivo, "utf8")))
  .map((arquivo) => "/" + relative(site, arquivo).split(sep).join("/").replace(/index\.html$/, ""));

test.beforeEach(async ({ context }) => {
  await context.route((url) => url.hostname !== "127.0.0.1", (route) => route.abort());
});

test("o site montado tem páginas para conferir", () => {
  expect(paginas.length).toBeGreaterThan(15);
});

for (const pagina of paginas) {
  for (const tela of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`${pagina} abre sem erros (${tela.width}px)`, async ({ page }) => {
      const erros = [];
      const faltando = [];
      page.on("pageerror", (erro) => erros.push(erro.message));
      page.on("response", (resposta) => { if (resposta.status() >= 400) faltando.push(resposta.url()); });
      await page.setViewportSize(tela);
      await page.goto(pagina);
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) {
          window.scrollTo(0, y);
          await new Promise((seguir) => setTimeout(seguir, 40));
        }
        window.scrollTo(0, 0);
      });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), "rolagem para o lado").toBeLessThanOrEqual(0);

      const menu = page.locator("[data-js-menu-trigger]");
      if (tela.width < 700 && await menu.count()) {
        await menu.click();
        await expect(page.locator("[data-js-primary-nav]")).toHaveClass(/is-open/);
      }
      const busca = page.locator("[data-js-header-search-trigger]");
      if (tela.width > 1000 && await busca.count()) {
        await busca.click();
        await expect(page.locator("html")).toHaveClass(/header-search-open/);
      }
      expect(erros).toEqual([]);
      expect(faltando).toEqual([]);
    });
  }
}
