// CATÁLOGO DOS PLANOS: o único lugar do site onde os preços são escritos.
//
// Para mudar um preço:
//   1. troque o valor aqui;
//   2. rode "npm run planos:planilha" (atualiza a cópia do Apps Script em integracoes/google-sheets/);
//   3. cole essa cópia no Apps Script da planilha e implante. Sem isso a planilha recusa o pedido.
//
// No HTML, {{preco 700-tv}} vira 154,99 e {{menor-preco}} vira o menor preço do catálogo.
// O build para com erro se uma página citar um plano que não existe aqui.
//
// "formulario" é o nome do plano no formulário (data-form-plan-name) e "nome" é o que vai para a planilha.
export const planos = {
  "700-tv": { nome: "Combo 700 Mega TV + Premiere", formulario: "Combo 700 Mega TV + Premiere", velocidade: "700", tipo: "tv", preco: "154,99" },
  "700-app": { nome: "Combo 700 Mega Streaming", formulario: "Combo 700 Mega Stream", velocidade: "700", tipo: "app", preco: "144,99" },
  "700-premier": { nome: "Combo 700 Mega Premiere", formulario: "Combo 700 Mega Premiere", velocidade: "700", tipo: "premier", preco: "139,99" },
  "700-apps-premier": { nome: "Combo 700 Mega Streaming + Premiere", formulario: "Combo 700 Mega Stream + Premiere", velocidade: "700", tipo: "apps-premier", preco: "174,99" },
  "700-apps-tv": { nome: "Combo 700 Mega Streaming + TV", formulario: "Combo 700 Mega Stream + TV", velocidade: "700", tipo: "apps-tv", preco: "194,99" },
  "100-internet": { nome: "Internet 100 Mega", formulario: "Internet 100 Mega", velocidade: "100", tipo: "internet", preco: "69,99" },
  "200-internet": { nome: "Internet 200 Mega", formulario: "Internet 200 Mega", velocidade: "200", tipo: "internet", preco: "89,99" },
  "300-internet": { nome: "Internet 300 Mega", formulario: "Internet 300 Mega", velocidade: "300", tipo: "internet", preco: "109,99" },
  "600-internet": { nome: "Internet 600 Mega", formulario: "Internet 600 Mega", velocidade: "600", tipo: "internet", preco: "129,99" }
};

const emCentavos = preco => Number(preco.replace(/\D/g, ""));
export const menorPreco = Object.values(planos).map(plano => plano.preco).sort((a, b) => emCentavos(a) - emCentavos(b))[0];

// Formato que a planilha espera (PLANOS_HBNETS no Apps Script).
export const catalogoDaPlanilha = Object.fromEntries(Object.entries(planos).map(([id, plano]) =>
  [id, { id, name: plano.nome, speed: plano.velocidade, type: plano.tipo, price: plano.preco }]));

// Formato que o formulário usa para montar o pedido (formulario/submission.js).
export const catalogoDoFormulario = Object.fromEntries(Object.entries(planos).map(([id, plano]) =>
  [plano.formulario, catalogoDaPlanilha[id]]));

// Troca os marcadores de preço de um arquivo do site pelos valores do catálogo.
export function preencherPrecos(texto, arquivo) {
  return texto
    .replace(/\{\{preco ([a-z0-9-]+)\}\}/g, (marcador, id) => {
      if (!planos[id]) throw new Error(`${arquivo}: ${marcador} não existe em src/planos.mjs`);
      return planos[id].preco;
    })
    .replace(/\{\{menor-preco\}\}/g, menorPreco)
    .replace("{/* catálogo: src/planos.mjs */}", () => JSON.stringify(catalogoDoFormulario));
}
