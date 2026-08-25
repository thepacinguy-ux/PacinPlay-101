import fs from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const buildRoot = path.join(projectRoot, "dist", "public");
const sourceHtmlPath = path.join(buildRoot, "index.html");
const outputPath = path.join("/home/ubuntu", "PacinGame-Ecosystem-Hub-index.html");
const assetOrigin = process.env.PACIN_ASSET_ORIGIN || "https://turnchess-4hwcv8a4.manus.space";
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const mimeFor = (url) => {
  const extension = url.split("?")[0].split(".").pop()?.toLowerCase();
  return ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", ico: "image/x-icon" })[extension] || "application/octet-stream";
};

if (!fs.existsSync(sourceHtmlPath)) throw new Error(`Hub production output is missing: ${sourceHtmlPath}`);
let html = fs.readFileSync(sourceHtmlPath, "utf8");
const compiledAssets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1]);
for (const assetUrl of compiledAssets) {
  const assetPath = path.join(buildRoot, assetUrl.replace(/^\//, ""));
  if (!fs.existsSync(assetPath)) throw new Error(`Compiled asset is missing: ${assetPath}`);
  const asset = fs.readFileSync(assetPath);
  const escapedUrl = escapeRegExp(assetUrl);
  if (assetUrl.endsWith(".css")) {
    html = html.replace(new RegExp(`<link[^>]*href="${escapedUrl}"[^>]*>`, "g"), () => `<style data-pacingame-inline="true">${asset.toString("utf8")}</style>`);
  } else if (assetUrl.endsWith(".js")) {
    const safeScript = asset.toString("utf8").replace(/<\/script/gi, "<\\/script");
    html = html.replace(new RegExp(`<script[^>]*src="${escapedUrl}"[^>]*><\\/script>`, "g"), () => `<script data-pacingame-inline="true">${safeScript}</script>`);
  }
}

html = html.replace(/\s+crossorigin(?:="[^"]*")?/g, "");
const managedImageUrls = [...new Set(html.match(/\/manus-storage\/[A-Za-z0-9._-]+/g) || [])];
for (const assetUrl of managedImageUrls) {
  let bytes;
  const response = await fetch(`${assetOrigin}${assetUrl}`);
  if (response.ok) {
    bytes = Buffer.from(await response.arrayBuffer());
  } else {
    const filename = path.basename(assetUrl).replace(/_[a-f0-9]+\.([a-z0-9]+)$/i, ".$1");
    const localCandidates = [filename, filename.replace("pacinggame", "pacingame")];
    const localPath = localCandidates.map((candidate) => path.join("/home/ubuntu/webdev-static-assets", candidate)).find((candidate) => fs.existsSync(candidate));
    if (!localPath) throw new Error(`Unable to download ${assetUrl}: ${response.status}; local fallback missing for ${filename}`);
    bytes = fs.readFileSync(localPath);
  }
  html = html.replaceAll(assetUrl, `data:${mimeFor(assetUrl)};base64,${bytes.toString("base64")}`);
}
html = html.replace(/<link[^>]+href="https:\/\/fonts\.googleapis\.com[^"]+"[^>]*>/gi, "");
html = html.replace(/@import\s+url\([^;]+fonts\.googleapis\.com[^;]+;?/gi, "");
fs.writeFileSync(outputPath, html, "utf8");
console.log(`Wrote ${outputPath} (${fs.statSync(outputPath).size} bytes)`);
console.log(`Embedded ${managedImageUrls.length} managed image references`);
console.log(`Remaining /assets or /manus-storage paths: ${(html.match(/\/assets\/|\/manus-storage\//g) || []).length}`);
