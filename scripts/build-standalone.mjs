import fs from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const buildRoot = path.join(projectRoot, "dist", "offline-build");
const sourceHtmlPath = path.join(buildRoot, "offline.html");
const outputPath = path.join("/home/ubuntu", "PacinGame-Standalone.html");
const assetOrigin = process.env.PACIN_ASSET_ORIGIN || "https://turnchess-4hwcv8a4.manus.space";
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const mimeFor = (url) => {
  const extension = url.split("?")[0].split(".").pop()?.toLowerCase();
  return ({
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    ico: "image/x-icon",
  })[extension] || "application/octet-stream";
};

if (!fs.existsSync(sourceHtmlPath)) {
  throw new Error(`Offline build output is missing: ${sourceHtmlPath}`);
}

let html = fs.readFileSync(sourceHtmlPath, "utf8");
const inlineAsset = (assetUrl) => {
  const assetPath = path.join(buildRoot, assetUrl.replace(/^\//, ""));
  if (!fs.existsSync(assetPath)) throw new Error(`Compiled asset is missing: ${assetPath}`);
  return fs.readFileSync(assetPath);
};

const compiledAssets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1]);
for (const assetUrl of compiledAssets) {
  const asset = inlineAsset(assetUrl);
  const escapedUrl = escapeRegExp(assetUrl);
  if (assetUrl.endsWith(".css")) {
    html = html.replace(new RegExp(`<link[^>]*href="${escapedUrl}"[^>]*>`, "g"), () => `<style data-pacingame-inline="true">${asset.toString("utf8")}</style>`);
  } else if (assetUrl.endsWith(".js")) {
    const safeScript = asset.toString("utf8").replace(/<\/script/gi, "<\\/script");
    html = html.replace(new RegExp(`<script[^>]*src="${escapedUrl}"[^>]*><\\/script>`, "g"), () => `<script data-pacingame-inline="true">${safeScript}</script>`);
  }
}

html = html.replace(/\s+crossorigin(?:="[^"]*")?/g, "");
html = html.replace(/<script type="module" src="\/offline-main\.tsx"><\/script>/g, "");

const managedImageUrls = [...new Set(html.match(/\/manus-storage\/[A-Za-z0-9._-]+/g) || [])];
for (const assetUrl of managedImageUrls) {
  const response = await fetch(`${assetOrigin}${assetUrl}`);
  if (!response.ok) throw new Error(`Unable to download ${assetUrl}: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const dataUri = `data:${mimeFor(assetUrl)};base64,${bytes.toString("base64")}`;
  html = html.replaceAll(assetUrl, dataUri);
}

html = html.replace(/<link[^>]+href="https:\/\/fonts\.googleapis\.com[^"]+"[^>]*>/gi, "");
html = html.replace(/@import\s+url\([^;]+fonts\.googleapis\.com[^;]+;?/gi, "");

const inlineScriptMatch = html.match(/<script data-pacingame-inline="true"[^>]*>[\s\S]*?<\/script>/);
if (inlineScriptMatch) {
  html = html.replace(inlineScriptMatch[0], "");
  const bodyCloseIndex = html.lastIndexOf("</body>");
  if (bodyCloseIndex >= 0) html = `${html.slice(0, bodyCloseIndex)}${inlineScriptMatch[0]}\n${html.slice(bodyCloseIndex)}`;
}

fs.writeFileSync(outputPath, html, "utf8");
console.log(`Wrote ${outputPath} (${fs.statSync(outputPath).size} bytes)`);
console.log(`Embedded ${managedImageUrls.length} managed image references`);
console.log(`Standalone external path check: ${html.match(/\/assets\/|\/manus-storage\//g)?.length || 0} remaining path references`);
