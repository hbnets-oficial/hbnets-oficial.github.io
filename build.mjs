import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { basename, posix, resolve, relative, sep } from "node:path";
import { build, transform } from "esbuild";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pausedStreamingApps } from "./src/streaming-availability.mjs";
import { preencherPrecos } from "./src/planos.mjs";
import { features } from "./src/js/features.mjs";

const projectRoot = process.cwd();
const distDir = resolve(projectRoot, "dist");
// Pasta publicada no GitHub Pages (o nome vem da época do ChatGPT Sites e ficou para não mudar o workflow).
const outputDir = resolve(distDir, "client", "_hbnets_content");

// Lista todos os arquivos de uma pasta, com caminho relativo em formato de URL ("tv-e-streaming/index.html").
async function listFiles(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  return entries
    .filter(entry => entry.isFile())
    .map(entry => relative(directory, resolve(entry.parentPath ?? entry.path, entry.name)).split(sep).join("/"));
}

// Keep historical materials in source, but do not serve retired partner artwork.
const retiredStreamingFiles = new Set([
  "imgs/streaming-logos/prime-video.webp",
  "imgs/streaming-logos/prime-video-nav.webp",
  "imgs/streaming-logos/hbo-max.webp",
  "imgs/streaming-logos/hbo-max-nav.webp",
  "imgs/streaming-logos/hbo-max-official.webp",
  "imgs/streaming-logos/hbo-max-nav-official.webp",
  "imgs/streaming-logos/hbo-max-flat.svg",
  "imgs/streaming-logos/apple-tv.webp",
  "imgs/streaming-logos/apple-tv-nav.webp",
  "imgs/streaming-logos/apple-tv-official.webp",
  "imgs/streaming-logos/apple-tv-nav-official.webp",
  "imgs/streaming-logos/sky-amazon-prime-color-dark.svg",
  "imgs/streaming-logos/watch-tv.webp",
  "imgs/streaming-logos/watch-tv-nav.webp",
  "imgs/streaming-logos/watch-tv-official.svg",
  "imgs/plan-combos/watch-tv-combo.webp",
  "imgs/plan-combos/watch-tv-wordmark.png",
  "imgs/plan-combos/streaming-by-watch-tv.webp",
  "assets/tutorials/hbo-max.mp4",
  "assets/tutorials/hbo-max.webp",
  "assets/tutorials/globoplay.mp4",
  "assets/tutorials/globoplay.webp"
]);
function publishCurrentMaterial(sourcePath) {
  const file = relative(projectRoot, sourcePath).split(sep).join("/");
  if (retiredStreamingFiles.has(file)) return false;
  // PNG e JPG ficam fora (o site usa WebP), menos os da marca: ícones e a imagem de prévia dos links.
  if (/\.(?:png|jpe?g)$/i.test(file) && !file.startsWith("imgs/marca/")) return false;
  if (["imgs/streaming/catalog", "imgs/streaming/films"].some(folder => file === folder || file.startsWith(folder + "/"))) return false;
  if (file === "imgs/streaming/tv-streaming-hero-0928.mp4") return true;
  return !/^imgs\/streaming\/(?:.*(?:wall|background).*\.webp|tv-streaming-hero.*\.mp4)$/.test(file);
}

const publicFiles = [
  "index.html",
  "404.html",
  "site-boot.js",
  "journey.js",
  "central-de-ajuda",
  "tv-e-streaming",
  "watch-tv",
  "apple-tv",
  "disney-plus",
  "hbo-max",
  "prime-video",
  "globoplay",
  "deezer",
  "exitlag",
  "aplicativo-hbnets",
  "assets",
  "fonts",
  "formulario",
  "imgs",
  "politica-de-privacidade",
  "quem-somos",
  "redes-sociais",
  "robots.txt",
  "termos-de-uso",
  "trabalhe-conosco"
];

await rm(distDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });

for (const item of publicFiles) {
  await cp(resolve(projectRoot, item), resolve(outputDir, item), {
    recursive: true,
    filter: publishCurrentMaterial
  });
}

// Every page shares one header and one footer (partials/). Pages mark where they go with
// <!-- hb:header --> (optionally active="tv-e-streaming") and <!-- hb:footer -->.
const partials = {
  header: (await readFile(resolve(projectRoot, "partials/header.html"), "utf8")).trimEnd(),
  footer: (await readFile(resolve(projectRoot, "partials/footer.html"), "utf8")).trimEnd()
};
async function injectPartials(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      if (directory === outputDir && ["imgs", "fonts", "assets"].includes(entry.name)) continue;
      await injectPartials(path);
      continue;
    }
    if (!entry.name.endsWith(".html")) continue;
    const html = await readFile(path, "utf8");
    if (!html.includes("<!-- hb:")) continue;
    const isHome = path === resolve(outputDir, "index.html");
    const filled = html.replace(/([ \t]*)<!-- hb:(header|footer)((?:\s+[a-z-]+="[^"]*")*)\s*-->/g, (all, indent, name, attrs) => {
      let block = partials[name];
      const active = attrs.match(/\bactive="([^"]+)"/)?.[1];
      if (active) {
        block = block.replace(new RegExp(`<a class="nav-link" href="/${active}/"`), `<a class="nav-link active" href="/${active}/" aria-current="page"`);
      }
      // On the home page, in-page anchors stay same-document links.
      if (isHome) block = block.replace(/href="\/#/g, 'href="#');
      return block.split(/\r?\n/).map(line => line ? indent + line : line).join("\n");
    });
    if (/<!-- hb:/.test(filled)) throw new Error(`Placeholder não reconhecido em ${relative(outputDir, path)}`);
    await writeFile(path, filled, "utf8");
  }
}
await injectPartials(outputDir);

// Preços: as páginas e o formulário citam o catálogo (src/planos.mjs) e aqui recebem o valor.
for (const file of await listFiles(outputDir)) {
  if (!file.endsWith(".html") && file !== "formulario/submission.js") continue;
  const path = resolve(outputDir, file);
  const source = await readFile(path, "utf8");
  const filled = preencherPrecos(source, file);
  if (/\{\{|\/\* catálogo:/.test(filled)) throw new Error(`${file} tem um marcador de preço que o build não reconhece`);
  if (filled !== source) await writeFile(path, filled, "utf8");
}

// Keep paused services in the source, but exclude their offers from the published site.
const pausedNames = pausedStreamingApps.join("|");
if (pausedNames) {
  const pausedRoute = new RegExp(`/tv-e-streaming/(?:${pausedNames})/`);
  async function hidePausedApps(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) {
        if (directory === outputDir && ["imgs", "fonts", "assets"].includes(entry.name)) continue;
        await hidePausedApps(path);
      } else if (entry.name.endsWith(".html")) {
        let html = await readFile(path, "utf8");
        html = html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, link => {
          const href = link.match(/\bhref="([^"]*)"/);
          return href && pausedRoute.test(href[1]) ? "" : link;
        });
        for (const name of pausedStreamingApps) {
          html = html.replace(new RegExp(`<button\\b[^>]*data-guide-choice="${name}"[^>]*>[\\s\\S]*?<\\/button>`, "g"), "");
          html = html.replace(new RegExp(`<section\\b[^>]*data-guide-panel="${name}"[^>]*>[\\s\\S]*?<\\/section>`, "g"), "");
        }
        await writeFile(path, html, "utf8");
      }
    }
  }
  await hidePausedApps(outputDir);
  const redirect = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/tv-e-streaming/"><title>HBnets | TV e Streaming</title><script>window.location.replace("/tv-e-streaming/");</script></head><body><a href="/tv-e-streaming/">Conheça as opções disponíveis</a></body></html>';
  for (const name of pausedStreamingApps) {
    await writeFile(resolve(outputDir, name, "index.html"), redirect, "utf8");
    await writeFile(resolve(outputDir, "tv-e-streaming", name, "index.html"), redirect, "utf8");
  }
}

// Google e compartilhamento. Título, descrição e endereço canônico de cada página ficam no próprio HTML;
// daqui saem, iguais em todo o site, as etiquetas de prévia de link (WhatsApp, Facebook), os ícones
// e o sitemap.xml (com a data da última mudança de cada página no Git).
const siteUrl = "https://hbnets.com.br";
const shareImage = {
  url: `${siteUrl}/imgs/marca/compartilhar.jpg`,
  width: 1200,
  height: 630,
  alt: "HBnets: internet fibra sem fidelidade, planos de 100 a 700 Mega com roteador Wi-Fi incluso. Sacomã, São Paulo."
};
// O formulário é o link que a equipe manda pelo WhatsApp: não deve aparecer na busca do Google.
const noindexPages = new Set(["404.html", "formulario/index.html"]);
const today = new Date().toISOString().slice(0, 10);
function lastChange(file) {
  try {
    return execFileSync("git", ["log", "-1", "--format=%cs", "--", file], { cwd: projectRoot, encoding: "utf8" }).trim() || today;
  } catch {
    return today;
  }
}
const attribute = value => value.replace(/"/g, "&quot;");
const sitemapEntries = [];
for (const file of (await listFiles(outputDir)).filter(name => name.endsWith(".html"))) {
  const path = resolve(outputDir, file);
  let html = await readFile(path, "utf8");
  if (/http-equiv=["']refresh["']/i.test(html)) continue;
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1];
  const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1];
  if (!title || !description) throw new Error(`${file} precisa de <title> e <meta name="description">`);
  if (canonical && !canonical.startsWith(siteUrl + "/")) throw new Error(`${file}: o canonical deve começar com ${siteUrl}/`);

  html = html
    .replace(/[ \t]*<meta\s+(?:property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\r?\n?/gi, "")
    .replace(/[ \t]*<link\s+rel="(?:icon|shortcut icon|apple-touch-icon)"[^>]*>\r?\n?/gi, "");
  if (noindexPages.has(file) && !/<meta\s+name="robots"/i.test(html)) {
    html = html.replace(/<title>/i, '<meta name="robots" content="noindex">\n    <title>');
  }
  const noindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);

  const tags = [
    // O ícone da aba é o de sempre da HBnets (decisão do dono), igual em todas as páginas.
    '<link rel="icon" type="image/webp" href="/imgs/hbicon-transparent.webp?v=20260911-2">'
  ];
  if (canonical) {
    tags.push(
      '<meta property="og:locale" content="pt_BR">',
      '<meta property="og:type" content="website">',
      '<meta property="og:site_name" content="HBnets">',
      `<meta property="og:title" content="${attribute(title)}">`,
      `<meta property="og:description" content="${description}">`,
      `<meta property="og:url" content="${canonical}">`,
      `<meta property="og:image" content="${shareImage.url}">`,
      '<meta property="og:image:type" content="image/jpeg">',
      `<meta property="og:image:width" content="${shareImage.width}">`,
      `<meta property="og:image:height" content="${shareImage.height}">`,
      `<meta property="og:image:alt" content="${attribute(shareImage.alt)}">`,
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:title" content="${attribute(title)}">`,
      `<meta name="twitter:description" content="${description}">`,
      `<meta name="twitter:image" content="${shareImage.url}">`,
      `<meta name="twitter:image:alt" content="${attribute(shareImage.alt)}">`
    );
    if (!noindex) sitemapEntries.push({ loc: canonical, lastmod: lastChange(file) });
  }
  html = html.replace(/<\/head>/i, () => tags.map(tag => `    ${tag}`).join("\n") + "\n  </head>");
  await writeFile(path, html, "utf8");
}
sitemapEntries.sort((a, b) => (a.loc === siteUrl + "/" ? -1 : b.loc === siteUrl + "/" ? 1 : a.loc.localeCompare(b.loc)));
await writeFile(resolve(outputDir, "sitemap.xml"), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapEntries.map(entry => `  <url>\n    <loc>${entry.loc}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n  </url>`),
  "</urlset>",
  ""
].join("\n"), "utf8");

const minifyTargets = [
  { file: "site-boot.js", loader: "js" },
  { file: "journey.js", loader: "js" }
];

await build({
  entryPoints: [resolve(projectRoot, "src/js/receipt-pdf.mjs")],
  bundle: true,
  outfile: resolve(outputDir, "formulario/receipt-pdf.js"),
  minify: true,
  legalComments: "none",
  target: ["chrome96", "firefox91", "safari15"],
  format: "esm",
  platform: "browser",
  logLevel: "silent"
});

await build({
  entryPoints: [resolve(projectRoot, "src/styles/index.css")],
  bundle: true,
  outfile: resolve(outputDir, "styles.css"),
  minify: true,
  legalComments: "none",
  external: ["*.gif", "*.jpeg", "*.jpg", "*.mp4", "*.png", "*.svg", "*.webp"],
  plugins: [
    {
      // As fontes ficam como arquivos separados (/fonts/...): cada página já pede a principal com
      // <link rel="preload">, e a variante latin-ext só é baixada se algum texto precisar dela.
      name: "preserve-static-asset-urls",
      setup(cssBuild) {
        cssBuild.onResolve(
          { filter: /\.(?:gif|jpe?g|mp4|png|svg|webp|woff2)(?:\?.*)?$/i },
          (args) => ({ path: args.path, external: true })
        );
      }
    }
  ],
  target: ["chrome96", "firefox91", "safari15"],
  logLevel: "silent"
});

// Junta as partes de src/js/features.mjs em um arquivo só e devolve o código.
async function bundleFeatures(list) {
  const result = await build({
    stdin: {
      contents: list.map(feature => `import "./${feature.file}";`).join("\n"),
      resolveDir: resolve(projectRoot, "src/js")
    },
    bundle: true,
    write: false,
    minify: true,
    legalComments: "none",
    target: ["chrome96", "firefox91", "safari15"],
    format: "iife",
    platform: "browser",
    charset: "utf8",
    logLevel: "silent"
  });
  return result.outputFiles[0].text;
}
// O script completo continua em /script.js: páginas antigas em cache ainda pedem esse endereço
// e a conta do estilo por página precisa conhecer todas as classes que o JavaScript usa.
await writeFile(resolve(outputDir, "script.js"), await bundleFeatures(features), "utf8");

for (const target of minifyTargets) {
  const outputPath = resolve(outputDir, target.file);
  const source = await readFile(outputPath, "utf8");
  const result = await transform(source, {
    loader: target.loader,
    minify: true,
    legalComments: "none",
    target: "es2019"
  });
  await writeFile(outputPath, result.code, "utf8");
}

// Os demais scripts e estilos copiados como estão (formulário, guia de streaming...) também saem compactados.
const alreadyBuilt = new Set(["styles.css", "script.js", "formulario/receipt-pdf.js", ...minifyTargets.map(target => target.file)]);
for (const file of await listFiles(outputDir)) {
  const loader = file.endsWith(".js") ? "js" : file.endsWith(".css") ? "css" : null;
  if (!loader || alreadyBuilt.has(file)) continue;
  const outputPath = resolve(outputDir, file);
  const result = await transform(await readFile(outputPath, "utf8"), {
    loader,
    minify: true,
    legalComments: "none",
    target: loader === "js" ? "es2019" : ["chrome96", "firefox91", "safari15"]
  });
  await writeFile(outputPath, result.code, "utf8");
}

// Preserve desktop media features (hover:hover) while guarding selector states on touch controls.
async function prepareTouchFeedback(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await prepareTouchFeedback(path);
    else if (entry.name.endsWith('.css')) {
      const css = await readFile(path, 'utf8');
      const guarded = css.replace(/(?<!hover):hover\b|:active\b|:focus:not\(:focus-visible\)/g, '$&:where(:not(.hb-touch-idle))');
      if (guarded !== css) await writeFile(path, guarded, 'utf8');
    }
  }
}
await prepareTouchFeedback(outputDir);

const consentClient = await transform(await readFile(resolve(projectRoot, "src/js/consent.js"), "utf8"), {
  loader: "js", minify: true, legalComments: "none", target: "es2019"
});
const metricsClient = await transform(await readFile(resolve(projectRoot, "src/js/hb-metrics.js"), "utf8"), {
  loader: "js", minify: true, legalComments: "none", target: "es2019"
});
const metricsStyle = (await transform(await readFile(resolve(projectRoot, "src/styles/components/hb-metrics.css"), "utf8"), {
  loader: "css", minify: true, legalComments: "none", target: ["chrome96", "firefox91", "safari15"]
})).code;
const metricsVersion = createHash("sha256").update(metricsClient.code).update(metricsStyle).digest("hex").slice(0, 12);
await writeFile(resolve(outputDir, "assets", "hb-metrics.js"), metricsClient.code);
await writeFile(resolve(outputDir, "assets", "hb-metrics.css"), metricsStyle);
// O módulo de consentimento (src/js/consent.js) entra logo depois do <meta charset> e é o único
// que pode carregar o Google Tag Manager, e só depois do aceite. Não existe tag estática do GTM.
// Páginas de redirecionamento não recebem nada. O formulário e as páginas noindex recebem o aviso
// de cookies, mas o GTM fica desligado nelas (data-gtm="off").
const consentScript = gtm => `<script${gtm ? "" : ' data-gtm="off"'}>${consentClient.code.trim()}</script>`;
// O estilo do aviso (cerca de 1,4 KB compactado) vai direto na página: um arquivo separado seria mais um
// pedido que segura a primeira exibição. O arquivo hb-metrics.css continua existindo para páginas antigas em cache.
const consentAssets = `<style>${metricsStyle.trim()}</style><script src="/assets/hb-metrics.js?v=${metricsVersion}" defer></script>`;
for (const file of await readdir(outputDir, { recursive: true })) {
  if (!file.endsWith(".html")) continue;
  const path = resolve(outputDir, file);
  const html = await readFile(path, "utf8");
  if (/http-equiv=["']refresh["']/i.test(html)) continue;
  const gtm = !file.split(sep).includes("formulario") && !/<meta\s+name=["']robots["'][^>]*noindex/i.test(html);
  const charset = html.match(/<meta\s+charset=["']utf-8["']\s*\/?>/i)?.[0];
  const source = charset ? html.replace(charset, "") : html;
  const instrumented = source
    .replace(/<head\b[^>]*>/i, head => [head, charset, consentScript(gtm)].filter(Boolean).join("\n"))
    .replace("</head>", () => `${consentAssets}</head>`);
  await writeFile(path, instrumented);
}
// Script por página: cada uma carrega /assets/js/<resumo>.js só com as partes que usa.
{
  const bundles = new Map();
  const written = new Set();
  for (const file of (await listFiles(outputDir)).filter(name => name.endsWith(".html"))) {
    const path = resolve(outputDir, file);
    const html = await readFile(path, "utf8");
    const tag = html.match(/<script\s+src="(?:\.\.\/|\/)*script\.js(?:\?[^"]*)?"[^>]*>/i);
    if (!tag) continue;
    const used = features.filter(feature => !feature.when || feature.when.test(html));
    const key = used.map(feature => feature.file).join();
    if (!bundles.has(key)) {
      const code = await bundleFeatures(used);
      const name = createHash("sha256").update(code).digest("hex").slice(0, 12) + ".js";
      await mkdir(resolve(outputDir, "assets/js"), { recursive: true });
      await writeFile(resolve(outputDir, "assets/js", name), code, "utf8");
      bundles.set(key, name);
      written.add(name);
    }
    await writeFile(path, html.replace(tag[0], () => tag[0].replace(/src="[^"]*"/, `src="/assets/js/${bundles.get(key)}"`)), "utf8");
  }
  console.log(`Script por página: ${written.size} arquivos (o completo continua em /script.js)`);
}

// Estilo por página: o styles.css completo tem cerca de 800 KB e cada página usa só uma parte.
// Cada página passa a carregar /assets/css/<resumo>.css com as regras que podem valer para ela.
// A conta é conservadora: uma classe conta como usada se aparece no HTML da página, no script dela ou em
// qualquer outro script do site (formulário, guia, aviso de cookies), e prefixos que o JavaScript
// completa na hora ("hb-plan--" + velocidade) são sempre mantidos. A ordem das regras não muda, então a cascata continua igual.
// HB_NO_PURGE=1 desliga este passo (usado para comparar a página com o estilo completo).
if (process.env.HB_NO_PURGE !== "1") {
  const { PurgeCSS } = await import("purgecss");
  // Dois ajustes para o PurgeCSS nunca tirar regra em uso:
  // 1. Seletores só com pseudoclasses (":focus", ":where([id], a)", ":not(.hb-touch-idle)" dentro do
  //    ":where" que protege os hovers) não têm classe para conferir; o PurgeCSS descartaria. Ficam sempre.
  // 2. Seletores de atributo ([href="/tv-e-streaming/"], img[src*="/streaming-logos/"]) são conferidos
  //    contra os valores inteiros entre aspas do HTML e dos scripts, não só contra palavras soltas.
  class SafePurgeCSS extends PurgeCSS {
    shouldKeepSelector(selector, found) {
      return super.shouldKeepSelector(selector, found) || !selector.nodes.some(node => ["class", "id", "tag", "attribute"].includes(node.type));
    }
  }
  const extractor = content => ({
    undetermined: content.match(/[A-Za-z0-9_-]+/g) || [],
    attributes: { names: [], values: [...content.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`]*)`/g)].map(match => match[1] ?? match[2] ?? match[3]) }
  });
  const fullCss = await readFile(resolve(outputDir, "styles.css"), "utf8");
  const scripts = [];
  const pageScripts = new Map();
  const dynamicPrefixes = new Set(["hb-touch-idle"]);
  for (const file of (await listFiles(outputDir)).filter(name => name.endsWith(".js"))) {
    const source = await readFile(resolve(outputDir, file), "utf8");
    if (file.startsWith("assets/js/")) pageScripts.set("/" + file, { raw: source, extension: "js" });
    else if (file !== "script.js") scripts.push({ raw: source, extension: "js" });
    for (const match of source.matchAll(/["'`]([a-z][\w-]*?(?:--|__|-))["'`]\s*\+/g)) dynamicPrefixes.add(match[1]);
    for (const match of source.matchAll(/([a-z][\w-]*?(?:--|__|-))\$\{/g)) dynamicPrefixes.add(match[1]);
  }
  const safelist = [...dynamicPrefixes].map(prefix => new RegExp("^" + prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  await mkdir(resolve(outputDir, "assets/css"), { recursive: true });
  const written = new Set();
  for (const file of (await listFiles(outputDir)).filter(name => name.endsWith(".html"))) {
    const path = resolve(outputDir, file);
    const html = await readFile(path, "utf8");
    const link = html.match(/<link\s+rel="stylesheet"\s+href="((?:\.\.\/|\/)*styles\.css)(?:\?[^"]*)?"[^>]*>/i);
    if (!link) continue;
    const pageScript = pageScripts.get(html.match(/src="(\/assets\/js\/[^"?]+)"/)?.[1]);
    const [purged] = await new SafePurgeCSS().purge({
      content: [{ raw: html, extension: "html" }, ...scripts, ...(pageScript ? [pageScript] : [])],
      extractors: [{ extensions: ["html", "js"], extractor }],
      css: [{ raw: fullCss }],
      safelist: { standard: safelist },
      keyframes: false,
      fontFace: false,
      variables: false
    });
    // O estilo completo fica na raiz e usa endereços como url(fonts/...) e url(imgs/...); o enxuto fica em
    // /assets/css/, então esses endereços passam a começar na raiz do site para continuar apontando ao mesmo arquivo.
    const css = (await transform(purged.css, { loader: "css", minify: true, legalComments: "none", target: ["chrome96", "firefox91", "safari15"] })).code
      .replace(/url\((["']?)(?![a-z][a-z0-9+.-]*:|\/|#)(?:\.\/)?([^"')]+)\1\)/gi, "url($1/$2$1)");
    const name = createHash("sha256").update(css).digest("hex").slice(0, 12) + ".css";
    if (!written.has(name)) {
      await writeFile(resolve(outputDir, "assets/css", name), css, "utf8");
      written.add(name);
    }
    await writeFile(path, html.replace(link[0], () => link[0].replace(/href="[^"]*"/, `href="/assets/css/${name}"`)), "utf8");
  }
  console.log(`Estilo por página: ${written.size} arquivos (o completo continua em /styles.css)`);
}

// Versões automáticas: cada <script src> e folha de estilo local recebe "?v=" com um resumo do
// conteúdo do arquivo. Quando o arquivo muda, o endereço muda e o navegador baixa a versão nova;
// ninguém precisa mais trocar números de versão à mão.
const versionCache = new Map();
async function versionFor(file) {
  if (!versionCache.has(file)) {
    versionCache.set(file, createHash("sha256").update(await readFile(resolve(outputDir, file))).digest("hex").slice(0, 10));
  }
  return versionCache.get(file);
}
const outputFiles = await listFiles(outputDir);
const outputFileSet = new Set(outputFiles);
for (const file of outputFiles.filter(name => name.endsWith(".html"))) {
  const path = resolve(outputDir, file);
  const html = await readFile(path, "utf8");
  const pageDir = posix.dirname("/" + file);
  const tags = /<(?:script\b[^>]*\ssrc|link\b[^>]*\shref)="([^"]+)"[^>]*>/gi;
  let versioned = "";
  let last = 0;
  for (const match of html.matchAll(tags)) {
    const [tag, url] = match;
    const isCode = /^<script/i.test(tag) || /\srel="(?:stylesheet|preload|modulepreload)"/i.test(tag);
    const [pathPart] = url.split(/[?#]/);
    if (!isCode || /^(?:[a-z]+:)?\/\//i.test(url) || !/\.(?:css|js)$/i.test(pathPart)) continue;
    const target = posix.normalize(pathPart.startsWith("/") ? pathPart : posix.join(pageDir, pathPart)).replace(/^\//, "");
    if (!outputFileSet.has(target)) throw new Error(`${file} aponta para ${url}, que não existe no site montado`);
    const next = `${pathPart}?v=${await versionFor(target)}`;
    versioned += html.slice(last, match.index) + tag.replace(`"${url}"`, `"${next}"`);
    last = match.index + tag.length;
  }
  versioned += html.slice(last);
  // No Safari, um script com defer pode rodar antes de o estilo chegar e ler cores e medidas erradas
  // (foi assim que o botão Continuar ficou branco no branco no iPhone). Um script pequeno logo depois
  // do estilo faz o navegador esperar por ele antes de seguir para os outros.
  if (/<link\b[^>]*\srel="stylesheet"/i.test(versioned)) {
    versioned = versioned.replace(/<\/head>/i, () => '<script>document.documentElement.classList.add("is-css-ready")</script></head>');
  }
  if (versioned !== html) await writeFile(path, versioned, "utf8");
}

// Publica só as imagens, vídeos e fontes que alguma página, estilo ou script realmente cita.
// (O projeto guarda materiais antigos que não devem ir para o ar.)
const mediaPattern = /\.(?:webp|png|jpe?g|gif|svg|ico|mp4|webm|woff2?|pdf)$/i;
let corpus = "";
for (const file of outputFiles.filter(name => /\.(?:html|css|js|json|xml|webmanifest|txt)$/i.test(name))) {
  corpus += await readFile(resolve(outputDir, file), "utf8") + "\n";
}
let prunedCount = 0;
let prunedBytes = 0;
for (const file of outputFiles.filter(name => mediaPattern.test(name))) {
  if (corpus.includes(basename(file))) continue;
  const path = resolve(outputDir, file);
  prunedBytes += (await stat(path)).size;
  prunedCount++;
  await rm(path);
}
console.log(`Materiais sem uso deixados de fora: ${prunedCount} arquivos (${(prunedBytes / 1048576).toFixed(1)} MB)`);
console.log(`Site pronto em ${outputDir}`);
