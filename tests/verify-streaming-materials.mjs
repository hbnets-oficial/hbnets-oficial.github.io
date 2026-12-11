// Focused validation of the generated partner materials; no browser is launched.
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
const root = resolve('.');

const dist = resolve('dist/client/_hbnets_content');
const hash = value => createHash('sha256').update(value).digest('hex');
const manifest = JSON.parse(await readFile('docs/streaming-assets-20261104.json', 'utf8'));
const official = new Map(manifest.assets.map(asset => [asset.path, asset]));
// The build leaves out materials that no page uses; those must stay unreferenced (checked below).
const unpublished = [];
for (const asset of manifest.assets) {
  const content = await readFile(resolve(dist, asset.path)).catch(error => (error.code === 'ENOENT' ? null : Promise.reject(error)));
  if (!content) {
    unpublished.push(asset.path);
    continue;
  }
  assert.equal(hash(content), asset.sha256, 'Built asset changed: ' + asset.path);
  if (asset.role === 'KV') {
    if (asset.optimization) {
      assert.match(asset.optimization.mode, /^full-frame-(?:lossless-)?webp$/);
      assert.equal(content.toString('ascii', 8, 12), 'WEBP', 'Invalid WebP artwork: ' + asset.path);
      if (asset.optimization.mode === 'full-frame-lossless-webp') {
        assert.equal(asset.optimization.published_rgba_sha256, asset.optimization.reference_rgba_sha256, 'Lossless pixels changed: ' + asset.path);
      }
      const [originalWidth, originalHeight] = asset.optimization.original_dimensions;
      const [width, height] = asset.dimensions;
      assert.equal(height, Math.round(originalHeight * width / originalWidth), 'Artwork was cropped or stretched: ' + asset.path);
      assert.match(asset.original_sha256, /^[a-f0-9]{64}$/, 'Original fingerprint missing: ' + asset.path);
    } else assert.equal(asset.sha256, asset.original_sha256, 'KV was edited: ' + asset.path);
  }
}
const retired = /(?:imgs\/streaming\/(?:catalog|films)\/|imgs\/streaming-logos\/(?:prime-video(?:-nav)?\.webp|(?:hbo-max|apple-tv)(?:-nav)?(?:-official)?\.webp|hbo-max-flat\.svg|watch-tv(?:-nav)?\.webp|watch-tv-official\.svg)|imgs\/plan-combos\/(?:watch-tv-wordmark\.png|watch-tv-combo\.webp|streaming-by-watch-tv\.webp)|assets\/tutorials\/(?:hbo-max|globoplay)\.)/;
async function htmlFiles(folder) {
  const result = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const file = resolve(folder, entry.name);
    if (entry.isDirectory() && !['imgs', 'assets', 'fonts'].includes(entry.name)) result.push(...await htmlFiles(file));
    else if (entry.isFile() && entry.name.endsWith('.html')) result.push(file);
  }
  return result;
}
let checkedImages = 0;
const pages = await htmlFiles(dist);
for (const file of pages) {
  const html = await readFile(file, 'utf8');
  assert.ok(!retired.test(html), 'Retired material referenced by ' + file);
  for (const path of unpublished) assert.ok(!html.includes(path), 'Unpublished material referenced by ' + file + ': ' + path);
  assert.ok(!/\b(?:a|da|na) Globoplay\b/.test(html), 'Wrong Globoplay article in ' + file);
  assert.ok(!/\b(?:o|do|no|ao) HBO Max\b/.test(html), 'Wrong HBO article in ' + file);
  for (const tag of html.matchAll(/<(?:img|source|video)\b[^>]*>/g)) {
    for (const attr of tag[0].matchAll(/\b(?:src|poster)="([^"]+)"/g)) {
      const src = attr[1].replaceAll('&amp;', '&').split('?')[0];
      if (/^(?:https?:|data:|blob:)/.test(src)) continue;
      assert.doesNotMatch(src, /\.(?:png|jpe?g)$/i, 'Unconverted raster image: ' + src);
      const target = src.startsWith('/') ? resolve(dist, '.' + src) : resolve(dirname(file), src);
      assert.ok(target.startsWith(dist), 'Media outside build output');
      assert.ok((await stat(target)).isFile(), 'Missing media: ' + src);
      if (src.includes('/streaming/official-20261104/')) {
        const key = src.replace(/^\//, '');
        const asset = official.get(key);
        assert.ok(asset && asset.role === 'KV', 'Unrecorded campaign artwork: ' + src);
        const [width, height] = asset.dimensions;
        assert.ok(tag[0].includes(`width="${width}"`) && tag[0].includes(`height="${height}"`), 'Wrong reserved artwork dimensions: ' + src);
        checkedImages++;
      }
    }
  }
}
const overview = await readFile(resolve(dist, 'tv-e-streaming/index.html'), 'utf8');
assert.equal((overview.match(/data-streaming-film-marquee/g) || []).length, 6, 'Expected the six sourced carousels');
for (const carousel of overview.matchAll(/<section class="streaming-film-carousel\b[\s\S]*?<\/section>/g)) {
  assert.ok(!/<a\b|onclick=/.test(carousel[0]), 'Carousel artwork must not navigate on click');
  const sources = [...carousel[0].matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(m => m[1]);
  assert.ok(sources.length >= 2 && sources.every(src => official.get(src.replace(/^\//, ''))?.role === 'KV'), 'Carousel contains artwork outside recorded official sources');
  const service = carousel[0].match(/streaming-film-carousel--([a-z]+)/)?.[1];
  assert.ok(sources.every(src => official.get(src.replace(/^\//, ''))?.service === service), 'Artwork belongs to a different service');
}
assert.ok(!/WarnerMedia Direct Latin America|Home Box Office, Inc\./.test(overview), 'Redundant HBO legal line remains outside KVs');
assert.ok(overview.includes('Publicidade nos canais lineares'), 'Globoplay Premium disclosure missing');
const primePage = await readFile(resolve(dist, 'tv-e-streaming/prime-video/index.html'), 'utf8');
assert.equal((primePage.match(/data-streaming-film-marquee/g) || []).length, 1, 'Prime service page carousel missing');
assert.ok(primePage.includes('sky-amazon-prime-white.webp'), 'Joint SKY+ Amazon Prime hero logo missing');
assert.ok(!/<a\b|onclick=/.test(primePage.match(/<section class="streaming-film-carousel\b[\s\S]*?<\/section>/)?.[0] || ''), 'Prime artwork must not navigate on click');
const home = await readFile(resolve(dist, 'index.html'), 'utf8');
const guide = await readFile(resolve(dist, 'tv-e-streaming/como-acessar/index.html'), 'utf8');
for (const slug of ['hbo-max', 'disney-plus', 'globoplay', 'apple-tv', 'prime-video', 'watch-tv', 'universal-plus']) {
  const html = await readFile(resolve(dist, `tv-e-streaming/${slug}/index.html`), 'utf8');
  assert.equal((html.match(/<h1\b/g) || []).length, 1, 'Expected one headline on ' + slug);
  for (const id of ['platform-discover-title', 'platform-connection-title', 'platform-offer-title']) assert.ok(html.includes(`id="${id}"`), 'Missing section ' + slug + ' ' + id);
  const target = 'combo-700-' + (slug === 'watch-tv' ? 'tv' : 'app');
  assert.ok(html.includes(`href="/#${target}"`) && home.includes(`id="${target}"`), 'Broken combo destination ' + slug);
  assert.ok(html.includes(`/tv-e-streaming/como-acessar/#${slug}`) && guide.includes(`data-guide-panel="${slug}"`), 'Broken guide destination ' + slug);
}
assert.equal((guide.match(/class="app-guide__video"/g) || []).length, 3, 'The three unaffected tutorials must remain available');
assert.ok(!/assets\/tutorials\/(?:hbo-max|globoplay)\./.test(guide), 'A mismatched tutorial remains in the guide');
for (const retiredFile of ['imgs/streaming-logos/hbo-max-flat.svg', 'imgs/streaming-logos/hbo-max-official.webp', 'imgs/streaming-logos/apple-tv-official.webp', 'imgs/streaming-logos/watch-tv.webp', 'imgs/plan-combos/watch-tv-wordmark.png', 'assets/tutorials/globoplay.mp4']) {
  await assert.rejects(stat(resolve(dist, retiredFile)), 'Retired file is still publicly packaged: ' + retiredFile);
}
await assert.rejects(stat(resolve(dist, 'imgs/streaming/catalog')));
await assert.rejects(stat(resolve(dist, 'imgs/streaming/films')));
const css = await readFile(resolve(dist, 'styles.css'), 'utf8');
assert.ok(css.includes('.platform-gallery__grid') && css.includes('prefers-reduced-motion'), 'Responsive or reduced motion styles missing');
assert.ok(!/url\([^)]*(?:hbo-wall|globoplay-wall|appletv-wall|disney-wall|prime-video-background|streaming\/films)/.test(css), 'Old KV background in bundle');
const watch = await readFile(resolve(root, 'imgs/streaming-logos/watch-tv-official.svg'), 'utf8');
const embedded = watch.match(/data:image\/png;base64,([^"<>]+)/)?.[1];
assert.ok(embedded, 'Watch source image was not preserved');
assert.equal(hash(Buffer.from(embedded, 'base64')), official.get('imgs/streaming-logos/watch-tv-official.webp').original_sha256, 'Watch PNG pixels were edited');
for (const name of ['streaming-by-watch-tv-official.svg', 'streaming-by-watch-tv-white.svg']) {
  if (unpublished.includes('imgs/streaming-logos/' + name)) continue;
  const svg = await readFile(resolve(dist, 'imgs/streaming-logos', name), 'utf8');
  assert.ok(!/<script\b|<foreignObject\b/.test(svg), 'Unexpected active content in logo');
}
console.log(JSON.stringify({ pages: pages.length, services: 7, verifiedAssets: manifest.assets.length, intactKVs: manifest.assets.filter(a => a.role === 'KV').length, officialImagePlacements: checkedImages, carousels: 6, noBrowserLaunched: true }));
