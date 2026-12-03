const { test, expect } = require("@playwright/test");

const headerRoutes = [
  "/",
  "/central-de-ajuda/",
  "/quem-somos/",
  "/redes-sociais/",
  "/quiz-plano/",
  "/trabalhe-conosco/",
  "/politica-de-privacidade/",
  "/termos-de-uso/",
  "/404.html"
];

const expectedAnswer = {
  pathname: "/central-de-ajuda/index.html",
  busca: "Endereço da HBnets",
  direto: "1",
  resposta: "endereco-hbnets"
};

test("leva Nosso endereço do menu Sobre a HB para a resposta direta", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  for (const route of headerRoutes) {
    await page.goto(route);
    await page.locator(".primary-nav .nav-link").filter({ hasText: "A HBnets" }).first().hover();

    const addressLink = page
      .locator(".nav-dropdown--shared a")
      .filter({ hasText: "Nosso endereço" });

    await expect(addressLink).toHaveCount(1);
    await expect(addressLink).not.toHaveAttribute("target", "_blank");
    await expect(addressLink.locator(".nav-dropdown__external-icon")).toHaveCount(0);

    const resolvedUrl = new URL(await addressLink.getAttribute("href"), page.url());
    expect(resolvedUrl.pathname).toBe(expectedAnswer.pathname);
    expect(resolvedUrl.searchParams.get("busca")).toBe(expectedAnswer.busca);
    expect(resolvedUrl.searchParams.get("direto")).toBe(expectedAnswer.direto);
    expect(resolvedUrl.searchParams.get("resposta")).toBe(expectedAnswer.resposta);

    if (route === "/") {
      await addressLink.click();
      await expect(page).toHaveURL(/\/central-de-ajuda\/index\.html\?busca=Endere%C3%A7o%20da%20HBnets&direto=1&resposta=endereco-hbnets$/);
      await expect(page.locator("#endereco-hbnets")).toHaveAttribute("open", "");
    }
  }
});

test("prioriza e abre o endereço ao acessar o atalho da pesquisa", async ({ page }) => {
  await page.goto("/central-de-ajuda/?busca=Endere%C3%A7o%20da%20HBnets&resposta=endereco-hbnets&direto=1");
  const first = page.locator(".help-question:not([hidden])").first();
  await expect(first).toHaveAttribute("id", "endereco-hbnets");
  await expect(first).toHaveAttribute("open", "");
  await expect(first).toContainText("267");
});

test("prioriza perguntas digitadas sobre o endereço e restaura a ordem ao limpar", async ({ page }) => {
  await page.goto("/central-de-ajuda/");
  const first = page.locator(".help-question:not([hidden])").first();
  const originalTitle = await first.locator("summary").textContent();
  const input = page.locator("[data-help-search]");
  for (const query of ["qual é o endereço da hbnets?", "onde fica a HBnets", "localização da HBnets"]) {
    await input.fill(query);
    await input.press("Enter");
    await expect(first).toHaveAttribute("id", "endereco-hbnets");
    await expect(first).toHaveAttribute("open", "");
  }
  await page.locator("[data-help-search-clear]").click();
  await expect(first.locator("summary")).toHaveText(originalTitle);
  await input.fill("mudança de endereço");
  await input.press("Enter");
  await expect(first.locator("summary")).toContainText("mudança de endereço");
  await expect(page.locator("#endereco-hbnets")).toBeHidden();
});

test("mantém a resposta do endereço focada na localização e no horário", async ({ page }) => {
  await page.goto("/central-de-ajuda/?busca=Endere%C3%A7o%20da%20HBnets&resposta=endereco-hbnets&direto=1");

  const answer = page.locator("#endereco-hbnets .help-answer");
  await expect(answer).toContainText("Rua do Pacificador, 267");
  await expect(answer).toContainText("Horário de funcionamento da central");
  await expect(answer).toContainText("De segunda a sexta, das 10h às 20h");
  await expect(answer).toContainText("aos sábados, das 10h às 18h");
  await expect(answer).toContainText("Aos domingos e feriados, a central permanece fechada");
  await expect(answer).not.toContainText("O que você pode fazer");
  await expect(answer).not.toContainText("Contratar internet");
  await expect(answer.locator("ul")).toHaveCount(0);
  await expect(answer.locator(".help-maps-btn")).toHaveCount(1);
});
