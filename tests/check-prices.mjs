// Confere se os preços mostrados no site montado (dist) são os mesmos do catálogo da planilha
// (Google Apps Script em integracoes/google-sheets/). Se um preço mudar num lugar e não no outro,
// o formulário passa a recusar pedidos com "Plano inválido"; este teste avisa antes de publicar.
// Uso: npm run build && node tests/check-prices.mjs
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const siteRoot = resolve(projectRoot, "dist/client/_hbnets_content");
const script = await readFile(resolve(projectRoot, "integracoes/google-sheets/HBnets-Apps-Script.gs"), "utf8");
const catalogue = JSON.parse(script.match(/const PLANOS_HBNETS = (\{.*\});/)[1]);
const problems = [];
let checked = 0;

function expect(where, planId, shown) {
  checked++;
  const plan = catalogue[planId];
  if (!plan) problems.push(`${where}: plano "${planId}" não existe no catálogo da planilha`);
  else if (plan.price !== shown) problems.push(`${where}: ${plan.name} mostra R$ ${shown}, a planilha diz R$ ${plan.price}`);
}

async function htmlPages(directory) {
  const pages = [];
  for (const entry of await readdir(directory, { withFileTypes: true, recursive: true })) {
    if (entry.isFile() && entry.name.endsWith(".html")) pages.push(join(entry.parentPath ?? entry.path, entry.name));
  }
  return pages;
}

for (const file of await htmlPages(siteRoot)) {
  const page = "/" + relative(siteRoot, file).split(sep).join("/");
  const html = await readFile(file, "utf8");

  // Cartões de plano e combo (página inicial e formulário): velocidade, tipo e preço no mesmo cartão.
  for (const card of html.split(/<article class="hb-plan[\s"]/).slice(1)) {
    const body = card.split("</article>")[0];
    const speed = body.match(/data-js-plan-speed="(\d+)"/)?.[1] ?? body.match(/data-plan-speed="(\d+)"/)?.[1];
    const type = body.match(/data-js-plan-combo="([a-z-]+)"/)?.[1] ?? "internet";
    const priceBlock = body.match(/class="hb-plan__price"[^>]*>([\s\S]*?)<\/strong>/)?.[1] ?? "";
    const price = priceBlock.match(/<strong\b[^>]*>([\d.,]+)$/)?.[1];
    if (speed && price) {
      expect(page, `${speed}-${type}`, price);
      // O que o leitor de tela fala tem que ser o mesmo preço que aparece na tela.
      for (const spoken of [priceBlock.match(/class="form-page__sr-only">R\$ ([\d.,]+)/)?.[1], card.match(/^[^>]*aria-label="[^"]*R\$ ([\d.,]+)/)?.[1]]) {
        if (spoken && spoken !== price) problems.push(`${page}: cartão de ${speed} Mega mostra R$ ${price}, mas o leitor de tela fala R$ ${spoken}`);
      }
    }
  }

  // Oferta das páginas de cada streaming: "700 Mega com Apple TV por R$ 144,99" = Combo Streaming;
  // na página da Watch TV a oferta é o Combo TV + Premiere.
  for (const offer of html.matchAll(/class="platform-offer" aria-label="[^"]*com ([^"]+?) por R\$[\s\S]*?class="platform-offer__speed"><strong>(\d+)<\/strong>[\s\S]*?class="platform-offer__price"><span>R\$<\/span><strong>([\d.,]+)<\/strong>/g)) {
    const type = /watch tv/i.test(offer[1]) ? "tv" : "app";
    expect(page, `${offer[2]}-${type}`, offer[3]);
  }
}

if (!checked) problems.push("nenhum preço encontrado: o formato dos cartões mudou e este teste precisa ser atualizado");
if (problems.length) {
  console.error(`${problems.length} preço(s) diferente(s) da planilha:\n` + problems.map(line => "  " + line).join("\n"));
  process.exit(1);
}
console.log(`Preços conferidos com a planilha: ${checked} cartões, todos iguais.`);
