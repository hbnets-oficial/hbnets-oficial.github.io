// Tema de Natal: galhos com bolinhas no topo, neve caindo, neve e gorro nos botões.
// Some sozinho depois desta data. Para usar de novo, basta trocar o ano; para tirar antes, use uma data passada.
const LAST_DAY = "2027-01-06";

function isOff() {
  try { return localStorage.getItem("hb_natal") === "nao"; } catch { return false; }
}

export const isChristmas = Date.now() < new Date(`${LAST_DAY}T23:59:59-03:00`).getTime() && !isOff();

// Abre espaço para a neve e o gorro antes de a página aparecer (natal.css).
if (isChristmas) document.documentElement.classList.add("natal-ligado");
