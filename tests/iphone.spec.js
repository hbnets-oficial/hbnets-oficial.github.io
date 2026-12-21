// O caminho do cliente no iPhone, com toque de verdade e no motor do Safari (WebKit).
// Existe porque um cliente escolheu o plano num iPhone e o botão Continuar sumiu, com a trava só no Chrome.
const { devices } = require("@playwright/test");
const { expect, test } = require("./support/fixtures");

const { defaultBrowserType: _motor, ...aparelho } = devices["iPhone 14 Pro Max"];
test.use({ browserName: "webkit", ...aparelho });

test.beforeEach(async ({ context }) => {
  // Nada sai da máquina de teste, então nenhum pedido chega à planilha.
  await context.route((url) => url.hostname !== "127.0.0.1", (route) => route.abort());
});

const etapa = (page) => page.locator(".form-page__step-panel.is-active");

async function esperarEtapa(page, nome) {
  await expect(etapa(page)).toHaveAttribute("data-form-step-panel", nome, { timeout: 15000 });
  await expect(page.locator(".is-sliding")).toHaveCount(0);
}

// Rede de celular: o estilo chega bem depois do resto da página. Foi assim que o botão sumiu.
async function atrasarEstilo(context) {
  await context.route("**/*.css*", async (route) => {
    await new Promise((seguir) => setTimeout(seguir, 1200));
    await route.continue();
  });
}

// Lê a cor desenhada de verdade na tela, e não só o que está no código da página.
async function corDoBotao(page) {
  const foto = (await page.locator("[data-form-continue]").screenshot()).toString("base64");
  return page.evaluate(async (dados) => {
    const imagem = new Image();
    imagem.src = `data:image/png;base64,${dados}`;
    await imagem.decode();
    const tela = document.createElement("canvas");
    tela.width = imagem.width;
    tela.height = imagem.height;
    const pincel = tela.getContext("2d");
    pincel.drawImage(imagem, 0, 0);
    const [r, g, b] = pincel.getImageData(imagem.width * 0.15, imagem.height * 0.5, 1, 1).data;
    return (r + g + b) / 3;
  }, foto);
}

for (const [tipo, grupo, proxima] of [["internet", "#form-planos", ["due"]], ["combos", "#form-combos", ["app", "due"]]]) {
  test(`${tipo}: em todo plano escolhido o preço e o botão aparecem, e dá para seguir`, async ({ context, page }) => {
    test.setTimeout(90000);
    await atrasarEstilo(context);
    await page.goto("/formulario/");
    await page.locator("[data-form-start]").tap();
    await esperarEtapa(page, "kind");
    await page.locator(`[data-form-kind-option="${tipo}"]`).tap();
    await esperarEtapa(page, "plan");

    const cartoes = page.locator(`${grupo} article`);
    const total = await cartoes.count();
    for (let indice = 0; indice < total; indice += 1) {
      const cartao = cartoes.nth(indice);
      await cartao.scrollIntoViewIfNeeded();
      await cartao.tap({ position: { x: 70, y: 30 } });
      await expect(cartao).toHaveClass(/is-form-selected/);
      await expect(cartao.locator(".hb-plan__price")).toBeVisible();
      await expect(page.locator("[data-form-continue]")).toBeInViewport({ ratio: 1 });
      expect(await corDoBotao(page), "o botão ficou claro demais para o texto branco").toBeLessThan(140);
    }

    // O que não pode falhar não depende dos feixes: preço sem recorte e botão sem peças animadas.
    expect(await page.evaluate((seletor) => ({
      recortes: [...document.querySelectorAll(`${seletor} .hb-plan__offer`)].filter((preco) => getComputedStyle(preco).maskImage !== "none").length,
      animadosNoBotao: document.querySelector("[data-form-action-bar]").getAnimations({ subtree: true }).filter((animacao) => animacao.effect.getTiming().iterations === Infinity).length,
      pontosPorFeixe: Math.max(0, ...document.getAnimations().filter((animacao) => animacao.effect.target?.matches(".hb-plan__beam")).map((animacao) => animacao.effect.getKeyframes().length))
    }), grupo)).toEqual({ recortes: 0, animadosNoBotao: 0, pontosPorFeixe: 2 });

    await page.locator("[data-form-continue]").tap();
    await expect(etapa(page)).toHaveAttribute("data-form-step-panel", new RegExp(`^(${proxima.join("|")})$`), { timeout: 15000 });
  });
}

test("com Reduzir Movimento ligado, tocar em Começar não escolhe nada sozinho", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/formulario/");
  await page.locator("[data-form-start]").tap();
  await esperarEtapa(page, "kind");
  await page.waitForTimeout(800);
  await esperarEtapa(page, "kind");
  await expect(page.locator('[data-form-kind-option][aria-pressed="true"]')).toHaveCount(0);
  await page.locator('[data-form-kind-option="internet"]').tap();
  await esperarEtapa(page, "plan");
  await page.waitForTimeout(800);
  await expect(page.locator(".is-form-selected")).toHaveCount(0);
});
