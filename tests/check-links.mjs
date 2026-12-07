// Confere todos os endereços internos do site já montado (dist) sem abrir navegador:
// links, imagens, scripts, estilos e âncoras (#combos, ?resposta=faq-...).
// Uso: npm run build && node tests/check-links.mjs
import { readFile, readdir, stat } from "node:fs/promises";
import { join, relative, resolve, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const siteRoot = resolve(projectRoot, "dist/client/_hbnets_content");
const problems = [];
const pages = new Map();

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name.endsWith(".html")) pages.set(path, await readFile(path, "utf8"));
  }
}

async function exists(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

// "/quem-somos/" vira dist/.../quem-somos/index.html; "/imgs/x.webp" vira o próprio arquivo.
function fileFor(pathname) {
  const clean = decodeURIComponent(pathname);
  return clean.endsWith("/") ? join(siteRoot, clean, "index.html") : join(siteRoot, clean);
}

// Âncoras válidas: ids da página e os painéis que o guia de streaming abre pelo endereço (#apple-tv).
function idsIn(html) {
  return new Set([...html.matchAll(/\s(?:id|data-guide-panel)="([^"]+)"/g)].map(match => match[1]));
}

function decodeEntities(value) {
  return value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'");
}

const attributePattern = /<(a|link|script|img|source|video|audio|iframe)\b[^>]*>/gi;
const urlAttributes = /\s(href|src|poster|srcset|data-src)="([^"]*)"/gi;

await walk(siteRoot);

for (const [file, html] of pages) {
  const pagePath = "/" + relative(siteRoot, file).split(sep).join("/");
  const pageUrl = new URL(pagePath, "https://hbnets.com.br");
  const report = message => problems.push(`${pagePath}: ${message}`);
  const htmlWithoutComments = html.replace(/<!--[\s\S]*?-->/g, "");

  for (const [tag] of htmlWithoutComments.matchAll(attributePattern)) {
    for (const [, attribute, rawValue] of tag.matchAll(urlAttributes)) {
      const values = attribute.toLowerCase() === "srcset"
        ? rawValue.split(",").map(part => part.trim().split(/\s+/)[0]).filter(Boolean)
        : [rawValue];

      for (const value of values.map(decodeEntities)) {
        if (!value || /^(?:https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(value)) continue;
        const isLink = /^<a\b/i.test(tag) && attribute.toLowerCase() === "href";

        if (isLink && !value.startsWith("/") && !value.startsWith("#")) {
          report(`link relativo "${value}" (use o endereço a partir da raiz, ex.: /quem-somos/)`);
        }
        if (isLink && /(^|\/)index\.html(?=$|[?#])/.test(value)) {
          report(`link com index.html "${value}" (use a pasta, ex.: /central-de-ajuda/)`);
        }

        const target = new URL(value, pageUrl);
        if (target.origin !== pageUrl.origin) continue;
        const targetFile = fileFor(target.pathname);
        if (!pages.has(targetFile) && !(await exists(targetFile))) {
          report(`${attribute}="${value}" aponta para um arquivo que não existe`);
          continue;
        }

        if (!isLink) continue;
        const targetHtml = pages.get(targetFile);
        if (!targetHtml) continue;
        const ids = idsIn(targetHtml);
        const hash = decodeURIComponent(target.hash.slice(1));
        if (hash && !ids.has(hash)) report(`âncora "#${hash}" não existe em ${target.pathname}`);
        const answer = target.searchParams.get("resposta");
        if (answer && !ids.has(answer)) report(`resposta "${answer}" não existe em ${target.pathname}`);
      }
    }
  }
}

if (problems.length) {
  console.error(`${problems.length} problema(s) de endereço encontrados:\n` + problems.map(line => "  " + line).join("\n"));
  process.exit(1);
}
console.log(`Endereços conferidos em ${pages.size} páginas: nenhum problema.`);
