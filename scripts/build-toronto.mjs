import fs from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const buildRoot = path.join(projectRoot, "dist", "toronto-build");
const sourceHtmlPath = path.join(buildRoot, "toronto.html");
const outputPath = path.join("/home/ubuntu", "toronto-trade-offline.html");
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

if (!fs.existsSync(sourceHtmlPath)) throw new Error(`Toronto build output is missing: ${sourceHtmlPath}`);
let html = fs.readFileSync(sourceHtmlPath, "utf8");
const assetPattern = /(?:src|href)="(\/assets\/[^\"]+)"/g;
const assets = [...html.matchAll(assetPattern)].map((match) => match[1]);
const embeddedImages = [
  { url: "/manus-storage/pacingpoly-logo_af8fff24.jpg", file: path.join("/home/ubuntu/webdev-static-assets", "pacingpoly-logo.jpg") },
  { url: "/manus-storage/pacinguy-productions-logo_36f0ce72.jpg", file: path.join("/home/ubuntu/webdev-static-assets", "pacinguy-productions-logo.jpg") },
];
for (const image of embeddedImages) {
  if (!fs.existsSync(image.file)) throw new Error(`Standalone image asset is missing: ${image.file}`);
  const base64 = fs.readFileSync(image.file).toString("base64");
  html = html.replaceAll(image.url, `data:image/jpeg;base64,${base64}`);
}

for (const assetUrl of assets) {
  const assetPath = path.join(buildRoot, assetUrl.replace(/^\//, ""));
  const asset = fs.readFileSync(assetPath, "utf8");
  const escapedUrl = escapeRegExp(assetUrl);
  if (assetUrl.endsWith(".css")) {
    html = html.replace(new RegExp(`<link[^>]*href="${escapedUrl}"[^>]*>`, "g"), () => `<style data-toronto-inline="true">${asset}</style>`);
  } else if (assetUrl.endsWith(".js")) {
    const safeScript = asset.replace(/<\/script/gi, "<\\/script");
    html = html.replace(new RegExp(`<script[^>]*src="${escapedUrl}"[^>]*><\\/script>`, "g"), () => `<script data-toronto-inline="true">${safeScript}</script>`);
  }
}

html = html.replace(/\s+crossorigin(?:="[^"]*")?/g, "");
html = html.replace(/<script type="module" src="\/toronto-main\.tsx"><\/script>/g, "");
const inlineScriptMatch = html.match(/<script data-toronto-inline="true"[^>]*>[\s\S]*?<\/script>/);
if (inlineScriptMatch) {
  html = html.replace(inlineScriptMatch[0], "");
  const bodyCloseIndex = html.lastIndexOf("</body>");
  html = bodyCloseIndex >= 0 ? `${html.slice(0, bodyCloseIndex)}${inlineScriptMatch[0]}\n${html.slice(bodyCloseIndex)}` : `${html}${inlineScriptMatch[0]}`;
}
fs.writeFileSync(outputPath, html, "utf8");
console.log(`Wrote ${outputPath} (${fs.statSync(outputPath).size} bytes)`);
