// O formulário de contratação do começo ao fim, com uma planilha de mentira no lugar da verdadeira.
// Roda antes de cada publicação (.github/workflows/publicar.yml): se falhar, o site no ar não muda.
const { expect, test } = require("./support/fixtures");

// Duas travas para nenhum teste gravar pedido de verdade: o navegador não consegue achar o endereço do
// Google e, antes disso, toda conversa com a planilha é respondida aqui mesmo.
test.use({ launchOptions: { args: ["--host-resolver-rules=MAP *.google.com 127.0.0.1:9, MAP *.googleusercontent.com 127.0.0.1:9"] } });

let pedidos;
let erros;

test.beforeEach(async ({ context, page }) => {
  pedidos = [];
  erros = [];
  page.on("pageerror", (erro) => erros.push(erro.message));
  await context.route((url) => url.hostname !== "127.0.0.1", (route) => route.abort());
  await context.route("https://viacep.com.br/**", (route) => route.fulfill({
    json: { cep: "04276-000", logradouro: "Rua do Teste", bairro: "Sacomã", localidade: "São Paulo", uf: "SP" },
    headers: { "access-control-allow-origin": "*" }
  }));
  await context.route("https://script.google.com/**", (route) => {
    const campos = new URLSearchParams(route.request().postData() || "");
    const pedido = JSON.parse(campos.get("payload"));
    pedidos.push(pedido);
    const resposta = { type: "hb-form-result", status: "ok", linha: 2, nonce: campos.get("nonce"), submission_id: pedido.submission_id };
    return route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<script>parent.postMessage(${JSON.stringify(resposta)}, "*")</script>`
    });
  });
});

const etapa = (page) => page.locator(".form-page__step-panel.is-active");

async function esperarEtapa(page, nome) {
  await expect(etapa(page)).toHaveAttribute("data-form-step-panel", nome, { timeout: 15000 });
  await expect(page.locator(".is-sliding")).toHaveCount(0);
}

async function continuar(page, proxima) {
  await page.locator("[data-form-continue]").click();
  await esperarEtapa(page, proxima);
}

async function comecar(page, tipo) {
  await page.goto("/formulario/");
  await page.locator("[data-form-start]").click();
  await esperarEtapa(page, "kind");
  await page.locator(`[data-form-kind-option="${tipo}"]`).click();
  await esperarEtapa(page, "plan");
}

async function escolherVencimento(page, dia) {
  await page.locator(`[data-form-due-option][data-value="${dia}"]`).click();
}

async function preencherAteARevisao(page, { email }) {
  await continuar(page, "address");
  await page.locator("#form-address-cep").pressSequentially("04276000");
  await expect(page.locator("#form-address-street")).toHaveValue("Rua do Teste");
  await page.locator("#form-address-number").fill("10");
  await page.locator("#form-address-reference").fill("Perto da praça");
  await continuar(page, "rooms");
  await page.locator('[data-form-rooms-chip="3"]').click();
  await continuar(page, "wifi");
  await page.locator("#form-wifi-ssid").fill("Casa Teste");
  await page.locator("#form-wifi-password").fill("Teste12345");
  await continuar(page, "personal");
  await page.locator("#form-personal-name").fill("Maria Teste da Silva");
  await page.locator("#form-personal-cpf").fill("52998224725");
  // Os dados pessoais têm duas partes na mesma etapa.
  await page.locator("[data-form-continue]").click();
  await page.locator("#form-gender-trigger").click();
  await page.locator("[role=option]:visible", { hasText: "Feminino" }).click();
  await page.locator("#form-personal-birth-date").fill("10/10/1990");
  await continuar(page, "contact");
  await page.locator("#form-contact-phone").fill("11987654321");
  if (email) {
    // No combo o e-mail é obrigatório: sem ele a etapa não avança.
    await page.locator("[data-form-continue]").click();
    await expect(page.locator("#form-contact-email-error")).toBeVisible();
    await esperarEtapa(page, "contact");
    await page.locator("#form-contact-email").fill(email);
  }
  await continuar(page, "additional");
  await page.locator('[data-form-step-panel="additional"] label').first().click();
  await page.getByText("Concordo com o empréstimo dos aparelhos").click();
  await page.locator("[data-form-continue]").click();
  await expect(page.locator(".hb-review__group--plan")).toBeVisible();
}

async function enviar(page) {
  // O formulário recusa envio feito em menos de 15 segundos (proteção contra robôs).
  await page.evaluate(() => { document.querySelector("[data-form-page]").dataset.formStartedAt = String(Date.now() - 60000); });
  await page.getByRole("button", { name: "Enviar solicitação" }).click();
  await expect(page.locator(".hb-confirm")).toBeVisible({ timeout: 15000 });
}

test("combo no celular vai da escolha até a confirmação", async ({ page }) => {
  test.setTimeout(90000);
  const { planos } = await import("../src/planos.mjs");
  await page.setViewportSize({ width: 390, height: 844 });
  await comecar(page, "combos");
  await page.locator("#form-combo-700-app").click({ position: { x: 120, y: 40 } });
  await continuar(page, "app");
  await page.locator('label.form-page__app-option:has(input[value="Globoplay"])').click();
  await continuar(page, "due");
  await escolherVencimento(page, 10);
  await preencherAteARevisao(page, { email: "teste@example.com" });
  await enviar(page);

  expect(pedidos).toHaveLength(1);
  expect(pedidos[0]).toMatchObject({
    plano_id: "700-app",
    plano_base: planos["700-app"].nome,
    valor_mensal: planos["700-app"].preco,
    streaming: "Globoplay",
    vencimento: "10",
    nome: "Maria Teste da Silva",
    cpf: "52998224725",
    email: "teste@example.com",
    nome_wifi: "Casa Teste"
  });
  expect(erros).toEqual([]);
});

test("só internet no computador vai da escolha até a confirmação", async ({ page }) => {
  test.setTimeout(90000);
  const { planos } = await import("../src/planos.mjs");
  await page.setViewportSize({ width: 1440, height: 900 });
  await comecar(page, "internet");
  await page.locator('#form-planos article[data-form-plan-name="Internet 300 Mega"]').click({ position: { x: 120, y: 40 } });
  await continuar(page, "due");
  await escolherVencimento(page, 5);
  await preencherAteARevisao(page, {});
  await enviar(page);

  expect(pedidos).toHaveLength(1);
  expect(pedidos[0]).toMatchObject({ plano_id: "300-internet", valor_mensal: planos["300-internet"].preco, streaming: "", vencimento: "5" });
  expect(erros).toEqual([]);
});

for (const tela of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`trocar de etapa não faz o conteúdo pular (${tela.width}px)`, async ({ page }) => {
    await page.setViewportSize(tela);
    await page.goto("/formulario/");
    await page.locator("[data-form-start]").click();
    await esperarEtapa(page, "kind");
    // Mede a altura do conteúdo em cada quadro, do clique até bem depois da troca terminar.
    const medir = (gatilho, alvo) => page.evaluate(([clique, seletor]) => new Promise((resolve) => {
      const alturas = [];
      const fim = performance.now() + 1200;
      document.querySelector(clique).click();
      requestAnimationFrame(function quadro() {
        const item = [...document.querySelectorAll(seletor)].find((elemento) => elemento.getClientRects().length);
        if (item) alturas.push(item.getBoundingClientRect().top);
        if (performance.now() < fim) requestAnimationFrame(quadro);
        else resolve({ quadros: alturas.length, variacao: Math.max(...alturas) - Math.min(...alturas) });
      });
    }), [gatilho, alvo]);

    for (const [gatilho, alvo] of [
      ['[data-form-kind-option="combos"]', "#form-combos article"],
      ["[data-form-back]", ".form-kind"],
      ['[data-form-kind-option="internet"]', "#form-planos article"],
      ["[data-form-back]", ".form-kind"]
    ]) {
      const resultado = await medir(gatilho, alvo);
      expect(resultado.quadros, `${gatilho} mostra ${alvo}`).toBeGreaterThan(5);
      expect(resultado.variacao, `${gatilho}: ${alvo} pulou na vertical`).toBeLessThanOrEqual(1);
    }
  });
}

test("todo plano do formulário existe no catálogo da planilha", async ({ page }) => {
  const { planos } = await import("../src/planos.mjs");
  await page.goto("/formulario/");
  const enviados = await page.evaluate(() => [...document.querySelectorAll("[data-form-plan-name]")].map((cartao) => {
    const pedido = window.HBFormSubmission.buildPayload({ plano: cartao.dataset.formPlanName, aplicativo: "HBO Max" });
    return [pedido.plano_id, pedido.valor_mensal];
  }));
  expect(Object.fromEntries(enviados)).toEqual(Object.fromEntries(Object.entries(planos).map(([id, plano]) => [id, plano.preco])));
});
