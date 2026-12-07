import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { basename, posix, resolve, relative, sep } from "node:path";
import { build, transform } from "esbuild";
import { createHash } from "node:crypto";
import { pausedStreamingApps } from "./src/streaming-availability.mjs";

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
  if (/\.(?:png|jpe?g)$/i.test(file)) return false;
  if (["imgs/streaming/catalog", "imgs/streaming/films"].some(folder => file === folder || file.startsWith(folder + "/"))) return false;
  if (file === "imgs/streaming/tv-streaming-hero-0928.mp4") return true;
  return !/^imgs\/streaming\/(?:.*(?:wall|background).*\.webp|tv-streaming-hero.*\.mp4)$/.test(file);
}

const publicFiles = [
  "index.html",
  "404.html",
  "styles.css",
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
  "sitemap.xml",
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
  const sitemapPath = resolve(outputDir, "sitemap.xml");
  const sitemap = await readFile(sitemapPath, "utf8");
  await writeFile(sitemapPath, sitemap.replace(/<url>[\s\S]*?<\/url>/g, block => pausedRoute.test(block) ? "" : block), "utf8");
}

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

await build({
  entryPoints: [resolve(projectRoot, "src/js/index.mjs")],
  bundle: true,
  outfile: resolve(outputDir, "script.js"),
  minify: true,
  legalComments: "none",
  target: ["chrome96", "firefox91", "safari15"],
  format: "iife",
  platform: "browser",
  charset: "utf8",
  logLevel: "silent"
});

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

const layoutInputs = ["styles.css", "script.js", "formulario/formulario.js", "formulario/plan-catalog.css"];
const layoutHash = createHash("sha256");
for (const file of layoutInputs) layoutHash.update(await readFile(resolve(outputDir, file)));
const layoutSeed = layoutHash.digest("hex");
const metricsClient = await transform(await readFile(resolve(projectRoot, "src/js/hb-metrics.js"), "utf8"), {
  loader: "js", minify: true, target: "es2019"
});
const metricsStyle = await readFile(resolve(projectRoot, "src/styles/components/hb-metrics.css"), "utf8");
const metricsVersion = createHash("sha256").update(metricsClient.code).update(metricsStyle).digest("hex").slice(0, 12);
await writeFile(resolve(outputDir, "assets", "hb-metrics.js"), metricsClient.code);
await writeFile(resolve(outputDir, "assets", "hb-metrics.css"), metricsStyle);
const googleTag = `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TNVC6P55"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>`;
const googleConsent = `<script>
  (() => {
    let analyticsGranted = false;
    try {
      analyticsGranted = window.top === window &&
        navigator.globalPrivacyControl !== true &&
        !location.pathname.split('/').includes('formulario') &&
        localStorage.getItem('hb-metrics-choice-v1') === 'yes' &&
        localStorage.getItem('hb-google-tag-choice-v1') === 'yes';
    } catch {}
    gtag('consent', 'default', {
      analytics_storage: analyticsGranted ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  })();
</script>`;
for (const file of await readdir(outputDir, { recursive: true })) {
  if (!file.endsWith(".html")) continue;
  const path = resolve(outputDir, file);
  const html = await readFile(path, "utf8");
  const charset = html.match(/<meta\s+charset=["']utf-8["']\s*\/?>/i)?.[0];
  const source = charset ? html.replace(charset, "") : html;
  let instrumented = source.replace(/<head\b[^>]*>/i, head =>
    [head, googleTag, charset, googleConsent].filter(Boolean).join("\n"));
  if (/(?:^|[\\/])index\.html$/.test(file) && !html.includes('http-equiv="refresh"')) {
    const layout = createHash("sha256").update(layoutSeed).update(html).digest("hex").slice(0, 12);
    const tag = `<script src="/assets/hb-metrics.js?v=${metricsVersion}" data-layout="${layout}" defer></script>`;
    const style = `<link rel="stylesheet" href="/assets/hb-metrics.css?v=${metricsVersion}">`;
    instrumented = instrumented.replace("</head>", `${style}${tag}</head>`);
  }
  await writeFile(path, instrumented);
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
