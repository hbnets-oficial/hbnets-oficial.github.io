const { readFile, readdir } = require("node:fs/promises");
const { join, resolve } = require("node:path");

// Todo o JavaScript das páginas (src/js/, dividido em módulos) num texto só, para conferências de código.
async function readSiteScripts(projectRoot) {
  const folder = resolve(projectRoot, "src/js");
  const files = (await readdir(folder, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mjs"))
    .map((entry) => join(entry.parentPath ?? entry.path, entry.name))
    .sort();
  return (await Promise.all(files.map((file) => readFile(file, "utf8")))).join("\n");
}

module.exports = { readSiteScripts };
