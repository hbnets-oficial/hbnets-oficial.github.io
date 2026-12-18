// Atualiza a cópia do Apps Script (integracoes/google-sheets/) com os preços de src/planos.mjs.
// Uso: npm run planos:planilha. Depois, cole o arquivo no Apps Script da planilha e implante:
// enquanto isso não for feito, a planilha segue com os preços antigos.
import { readFile, writeFile } from "node:fs/promises";
import { catalogoDaPlanilha } from "../src/planos.mjs";

// Mesmo formato de escrita do arquivo original, para a comparação no Git mostrar só o que mudou.
const linha = JSON.stringify(catalogoDaPlanilha, null, 1).replace(/\n\s*/g, " ").replace(/\{ /g, "{").replace(/ \}/g, "}");
for (const extensao of ["gs", "txt"]) {
  const arquivo = new URL(`../integracoes/google-sheets/HBnets-Apps-Script.${extensao}`, import.meta.url);
  const atual = await readFile(arquivo, "utf8");
  const novo = atual.replace(/const PLANOS_HBNETS = \{.*\};/, () => `const PLANOS_HBNETS = ${linha};`);
  if (novo !== atual) await writeFile(arquivo, novo, "utf8");
  console.log(`HBnets-Apps-Script.${extensao}: ${novo === atual ? "já estava igual" : "atualizado"}`);
}
