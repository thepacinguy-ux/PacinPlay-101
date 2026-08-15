import fs from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const buildRoot = path.join(projectRoot, "dist", "offline-build");
const sourceHtmlPath = path.join(buildRoot, "offline.html");
const outputPath = path.join("/home/ubuntu", "pacichess-offline.html");
const logoPath = "/home/ubuntu/webdev-static-assets/pacichess-logo.jpg";
const productionsLogoPath = "/home/ubuntu/webdev-static-assets/pacinguy-productions-logo.jpg";
const logoDataUri = `data:image/jpeg;base64,${fs.readFileSync(logoPath).toString("base64")}`;
const productionsLogoDataUri = `data:image/jpeg;base64,${fs.readFileSync(productionsLogoPath).toString("base64")}`;
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

if (!fs.existsSync(sourceHtmlPath)) {
  throw new Error(`Offline build output is missing: ${sourceHtmlPath}`);
}

let html = fs.readFileSync(sourceHtmlPath, "utf8");
const assetPattern = /(?:src|href)="(\/assets\/[^\"]+)"/g;
const assets = [...html.matchAll(assetPattern)].map((match) => match[1]);

for (const assetUrl of assets) {
  const assetPath = path.join(buildRoot, assetUrl.replace(/^\//, ""));
  const asset = fs.readFileSync(assetPath, "utf8");
  const escapedUrl = escapeRegExp(assetUrl);
  if (assetUrl.endsWith(".css")) {
    html = html.replace(new RegExp(`<link[^>]*href="${escapedUrl}"[^>]*>`, "g"), () => `<style data-pacichess-inline="true">${asset}</style>`);
  } else if (assetUrl.endsWith(".js")) {
    const safeScript = asset.replace(/<\/script/gi, "<\\/script");
    html = html.replace(new RegExp(`<script[^>]*src="${escapedUrl}"[^>]*><\\/script>`, "g"), () => `<script data-pacichess-inline="true">${safeScript}</script>`);
  }
}

html = html.replace(/\s+crossorigin(?:="[^"]*")?/g, "");
html = html.replace(/<script type="module" src="\/offline-main\.tsx"><\/script>/g, "");
const inlineScriptMatch = html.match(/<script data-pacichess-inline="true"[^>]*>[\s\S]*?<\/script>/);
if (inlineScriptMatch) {
  html = html.replace(inlineScriptMatch[0], "");
  const bodyCloseIndex = html.lastIndexOf("</body>");
  if (bodyCloseIndex >= 0) {
    html = `${html.slice(0, bodyCloseIndex)}${inlineScriptMatch[0]}\n${html.slice(bodyCloseIndex)}`;
  }
}
html = html.replaceAll("/manus-storage/pacichess-logo_bfe1f016.jpg", logoDataUri);
html = html.replaceAll("/manus-storage/pacinguy-productions-logo_36f0ce72.jpg", productionsLogoDataUri);
fs.writeFileSync(outputPath, html, "utf8");
console.log(`Wrote ${outputPath} (${fs.statSync(outputPath).size} bytes)`);
