// Tema de Natal: galhos com bolinhas no topo, neve caindo, neve e gorro nos botões.
// Liga sozinho em 1º de dezembro e desliga sozinho na virada do ano, todos os anos, no horário de Brasília.
const DECEMBER = 11;
const BRASILIA_OFFSET = 3 * 60 * 60 * 1000;

function isDecember() {
  return new Date(Date.now() - BRASILIA_OFFSET).getUTCMonth() === DECEMBER;
}

function isOff() {
  try { return localStorage.getItem("hb_natal") === "nao"; } catch { return false; }
}

export const isChristmas = isDecember() && !isOff();

// Abre espaço para a neve e o gorro antes de a página aparecer (natal.css).
if (isChristmas) document.documentElement.classList.add("natal-ligado");
