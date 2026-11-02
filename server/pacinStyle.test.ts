import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../client/src/pages/PacinStyle.tsx", import.meta.url), "utf8");
const constants = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hub = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinStyle rotating logo module", () => {
  it("uses all four supplied managed logo assets", () => {
    expect(constants).toContain("PACINSTYLE_LOGOS");
    expect(constants).toContain("105156_82d77b3c.jpg");
    expect(constants).toContain("105144_b9ca0659.jpg");
    expect(constants).toContain("105158_af1ee3f6.jpg");
    expect(constants).toContain("105159_bc1c6c0a.jpg");
    expect(constants).toContain("107040_4c0d3d0e.jpg");
  });

  it("randomizes on load and during operation with a manual random action", () => {
    expect(page).toContain("useState(() => logoIndex())");
    expect(page).toContain("setInterval");
    expect(page).toContain("Random logo");
    expect(page).toContain("Randomize doll");
    expect(page).toContain("Random logo actions:");
  });

  it("keeps the shared standardized artwork alt text and is routed from Home", () => {
    expect(page).toContain("PacinGuy Productions- PcinGame Universe");
    expect(app).toContain('style: "PacinStyle"');
    expect(app).toContain('path={"/style"}');
    expect(hub).toContain('name: "PacinStyle"');
    expect(hub).toContain('route: "/style"');
  });

  it("provides proximity hotspots with contextual face, body, and accessory controls", () => {
    expect(page).toContain("ProximityZone");
    expect(page).toContain("pacin-style-hotspot");
    expect(page).toContain("FACE / MAKEUP");
    expect(page).toContain("BODY / FIT");
    expect(page).toContain("ACCESSORIES / OPS");
    expect(page).toContain("Tap a body part to edit nearby");
  });

  it("includes the human-shape corrective layer, collapsed defaults, and live mini preview", () => {
    expect(page).toContain("pacin-style-human-line-art");
    expect(page).toContain("miniPreviewVisible");
    expect(page).toContain("pacin-style-mini-preview");
    expect(page).toContain("collapseAllDetails");
    expect(page).not.toContain("<details open>");
  });

  it("adds the blank-template cluster customizer", () => {
    expect(page).toContain("StyleCluster");
    expect(page).toContain("CLUSTER OVERVIEW");
    expect(page).toContain("NAILS");
    expect(page).toContain("SHOES");
    expect(page).toContain("Blank template");
    expect(page).toContain("BLANK FACE CHART READY");
    expect(page).toContain("nailStyle");
    expect(page).toContain("shoeStyle");
  });

  it("includes the standard blank face-chart mode and operator quick panel", () => {
    expect(page).toContain("faceChartMode");
    expect(page).toContain("Standard blank guide");
    expect(page).toContain("Standard Bald");
    expect(page).toContain("FACE · EYES · LIPS");
    expect(page).toContain("pacin-style-float-control");
    expect(page).toContain("BLANK TEMPLATE CONTROLS");
    expect(page).toContain("Reset blank face chart");
    expect(page).toContain("Bald (Blank Template)");
  });

  it("includes the revamped live 2D doll to 3D mannequin workflow", () => {
    const canvas = readFileSync(new URL("../client/src/components/AvatarMannequin.tsx", import.meta.url), "utf8");
    expect(page).toContain("3D BLANK-AVATAR CANVAS");
    expect(page).toContain("GENERATE TO 3D MANNEQUIN");
    expect(page).toContain("ACTION POSE");
    expect(page).toContain("T-POSE");
    expect(page).toContain("generatedFor3D");
    expect(canvas).toContain("AvatarAnimation");
    expect(canvas).toContain("ROT Y");
    expect(canvas).toContain("TILT X");
  });

  it("mounts the adapted 3D wireline blank-avatar canvas", () => {
    const canvas = readFileSync(new URL("../client/src/components/AvatarMannequin.tsx", import.meta.url), "utf8");
    expect(page).toContain("AvatarMannequin");
    expect(canvas).toContain("requestAnimationFrame");
    expect(canvas).toContain("pointerdown");
    expect(canvas).toContain("wheel");
    expect(canvas).toContain("PacinGuy Productions- PcinGame Universe");
  });

  it("mounts the complete PacinPerson practice workflow", () => {
    const practice = readFileSync(new URL("../client/src/components/PacinPersonPractice.tsx", import.meta.url), "utf8");
    expect(page).toContain("PacinPersonPractice");
    expect(practice).toContain("PACINPERSON");
    expect(practice).toContain("MAKEUP PRACTICE");
    expect(practice).toContain("faceDrawRef");
    expect(practice).toContain("APPLY TO MANNEQUIN + 3D");
    expect(practice).toContain("SAVE JSON");
    expect(practice).toContain("PRINT / PDF");
    expect(practice).toContain("SHARE");
    expect(practice).toContain("PacinGuy Productions- PcinGame Universe");
  });
});


describe("PacinPerson floating preview and ANIN controls", () => {
  it("includes floating-only preview behavior and expanded feature controls", () => {
    const practice = readFileSync(new URL("../client/src/components/PacinPersonPractice.tsx", import.meta.url), "utf8");
    expect(practice).toContain("floatingPreviewOnly");
    expect(practice).toContain("FLOATING MANNEQUIN PREVIEW · LIVE");
    expect(practice).toContain("ANIN FEATURES · SMOOTH MORPHS");
    expect(practice).toContain("Eye size big");
    expect(practice).toContain("Body scale");
    expect(practice).toContain("Hime Cut");
  });

  it("styles the floating preview and responsive makeup overlay", () => {
    const css = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(css).toContain("pacin-person-floating-only");
    expect(css).toContain("pacin-person-makeup-overlay");
    expect(css).toContain("pacin-person-preset-grid");
  });
});

describe("PacinStyle avatar builder extension", () => {
  it("includes the sole avatar generator contract with bounded metre-scale specs", () => {
    expect(page).toContain("AVATAR_COORDINATE_SYSTEM");
    expect(page).toContain("Y-UP · 1 UNIT = 1 METRE · ORIGIN AT FEET CENTRE · Z-FORWARD");
    expect(page).toContain("clampAvatarSpecs");
    expect(page).toContain("values.waist = Math.max(values.waist, values.chest * 0.65)");
    expect(page).toContain("values.shoulderW = Math.min(values.shoulderW, values.waist * 1.3)");
    expect(page).toContain("values.armLen = Math.min(values.armLen, values.height * 0.45)");
    expect(page).toContain("AVATAR_BUILDER_PARAM_COUNT");
    expect(page).toContain("SOLE AVATAR GENERATOR · {AVATAR_BUILDER_PARAM_COUNT} PARAMS");
    expect(page).toContain("noseW");
    expect(page).toContain("spineX");
    expect(page).toContain("expr");
  });

  it("provides avatar metrics, title, poses, and 3D rotation controls", () => {
    const mannequin = readFileSync(new URL("../client/src/components/AvatarMannequin.tsx", import.meta.url), "utf8");
    expect(page).toContain("AVATAR METRICS + 3D POSE");
    expect(page).toContain("Power {doll.power}");
    expect(page).toContain("Speed {doll.speed}");
    expect(page).toContain("Style {doll.style}");
    expect(page).toContain("Rotate Y {doll.rotY.toFixed(0)}");
    expect(mannequin).toContain("DRAG: ROTATE");
    expect(page).toContain("Rookie Creator");
  });

  it("supports screenshot capture and PNG download for the trading card", () => {
    expect(page).toContain("captureToCard");
    expect(page).toContain("CAPTURE TO CARD");
    expect(page).toContain("SCREENSHOT CAPTURED · TRADING CARD");
    expect(page).toContain("Download PNG");
    expect(page).toContain("canvas.toDataURL(\"image/png\")");
  });

  it("uses the supplied PacinPeople avatar-matrix logo in identity surfaces", () => {
    expect(page).toContain("PACINPEOPLE_LOGO");
    expect(page).toContain("PACINPEOPLE AVATAR MATRIX");
    expect(page).toContain("pacin-style-pacinpeople-logo");
  });
});
