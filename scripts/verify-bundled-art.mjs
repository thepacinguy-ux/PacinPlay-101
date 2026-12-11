import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const sourceRoots = [path.join(root, "client", "src"), path.join(root, "shared")];
const sourceExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".css"]);
const imageExtensions = /\.(?:png|jpe?g|webp|gif|avif)(?:[?#].*)?$/i;
const bundledReference = /\/pacinplay-art\/[^"'`\s)\]}>,]+/g;
const legacyReference = /\/manus-storage\/[^"'`\s)\]}>,]+/g;
const remoteImageReference = /https?:\/\/[^"'`\s)\]}>,]+/g;

function sourceFiles(rootDir) {
  if (!fs.existsSync(rootDir)) return [];
  const result = [];
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) result.push(...sourceFiles(full));
    else if (sourceExtensions.has(path.extname(entry.name))) result.push(full);
  }
  return result;
}

const files = sourceRoots.flatMap(sourceFiles);
const legacyImages = [];
const remoteImages = [];
const bundledReferences = new Set();

for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(legacyReference)) {
    if (imageExtensions.test(match[0])) legacyImages.push(`${path.relative(root, file)}: ${match[0]}`);
  }
  for (const match of text.matchAll(remoteImageReference)) {
    if (imageExtensions.test(match[0]) || match[0].includes("images.unsplash.com")) remoteImages.push(`${path.relative(root, file)}: ${match[0]}`);
  }
  for (const match of text.matchAll(bundledReference)) {
    bundledReferences.add(match[0].replace(/[.,;:]+$/, ""));
  }
}

const missing = [];
for (const reference of bundledReferences) {
  if (reference.includes("${")) continue;
  const relative = reference.replace(/^\//, "");
  const file = path.join(root, "client", "public", relative);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile() || fs.statSync(file).size === 0) missing.push(`${reference} -> ${path.relative(root, file)}`);
}

if (legacyImages.length || remoteImages.length || missing.length) {
  console.error("Bundled artwork audit failed.");
  if (legacyImages.length) console.error("Legacy Manus image paths:\n" + legacyImages.join("\n"));
  if (remoteImages.length) console.error("External image paths:\n" + remoteImages.join("\n"));
  if (missing.length) console.error("Missing bundled files:\n" + missing.join("\n"));
  process.exit(1);
}

const assetDir = path.join(root, "client", "public", "pacinplay-art");
const assetCount = fs.existsSync(assetDir)
  ? fs.readdirSync(assetDir).filter((name) => imageExtensions.test(name)).length
  : 0;
console.log(`Bundled artwork audit passed: ${bundledReferences.size} referenced paths, ${assetCount} packaged image files.`);
