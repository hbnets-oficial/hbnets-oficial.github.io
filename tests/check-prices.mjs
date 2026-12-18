// Confere se os preços mostrados no site montado (dist) são os do catálogo (src/planos.mjs) e se a
// cópia do Apps Script da planilha (integracoes/google-sheets/) tem o mesmo catálogo. Se um preço mudar
// num lugar e não no outro, a planilha grava outro valor ou recusa o pedido; este teste avisa antes.
// Uso: npm run build && node tests/check-prices.mjs
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { catalogoDaPlanilha, catalogoDoFormulario } from "../src/planos.mjs";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const siteRoot = resolve(projectRoot, "dist/client/_hbnets_content");
const catalogue = catalogoDaPlanilha;
const problems = [];
for (const extension of ["gs", "txt"]) {
  const script = await readFile(resolve(projectRoot, `integracoes/google-sheets/HBnets-Apps-Script.${extension}`), "utf8");
  const copy = JSON.parse(script.match(/const PLANOS_HBNETS = (\{.*\});/)[1]);
  for (const id of new Set([...Object.keys(catalogue), ...Object.keys(copy)])) {
    if (JSON.stringify(catalogue[id]) !== JSON.stringify(copy[id])) problems.push(`HBnets-Apps-Script.${extension}: "${id}" está diferente de src/planos.mjs (rode "npm run planos:planilha" e implante no Apps Script)`);
  }
}
let checked = 0;

function expect(where, planId, shown) {
  checked++;
  const plan = catalogue[planId];
  if (!plan) problems.push(`${where}: plano "${planId}" não existe em src/planos.mjs`);
  else if (plan.price !== shown) problems.push(`${where}: ${plan.name} mostra R$ ${shown}, o catálogo diz R$ ${plan.price}`);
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

  // O nome que cada cartão do formulário envia tem que existir no catálogo, senão o pedido não sai.
  for (const [, name] of html.matchAll(/data-form-plan-name="([^"]+)"/g)) {
    if (!catalogoDoFormulario[name]) problems.push(`${page}: o plano "${name}" do formulário não existe em src/planos.mjs`);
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
  console.error(`${problems.length} problema(s) de preço:\n` + problems.map(line => "  " + line).join("\n"));
  process.exit(1);
}
console.log(`Preços conferidos com o catálogo e a planilha: ${checked} cartões, todos iguais.`);
