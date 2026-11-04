import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinGame Operator Hub canonical catalogue", () => {
  it("keeps one numbered catalogue entry for every canonical module", () => {
    const numbers = [...hubSource.matchAll(/number: (\d+)/g)].map((match) => Number(match[1]));
    expect(numbers).toHaveLength(57);
    expect([...new Set(numbers)].sort((a, b) => a - b)).toEqual([...Array.from({ length: 55 }, (_, index) => index + 1), 57, 63]);
  });

  it("uses the five requested sectors and preserves top-level utility routes", () => {
    expect(hubSource).toContain('id: "arcade"');
    expect(hubSource).toContain('id: "boardroom"');
    expect(hubSource).toContain('id: "brain"');
    expect(hubSource).not.toContain('id: "yard"');
    expect(hubSource).toContain('id: "cards"');
    expect(hubSource).toContain('id: "life"');
    const lifeBlock = hubSource.match(/id: "life"[\s\S]*?const allModules/)?.[0] ?? "";
    expect(lifeBlock).toContain('name: "PacinYard"');
    expect(lifeBlock).toContain('name: "PacinRally"');
    expect(lifeBlock).toContain('name: "PacinFlow"');
    expect(lifeBlock).toContain('name: "PacinMemo"');
    expect(lifeBlock).toContain('route: "/memo"');
    expect(lifeBlock).toContain('route: "/flow"');
    expect(hubSource).toContain('title="Open The Kinetic Oracle"');
    expect(hubSource).toContain('title="Open Kinetic Progress Report"');
  });

  it("uses the refined sector copy and taxonomy moves", () => {
    expect(hubSource).toContain("Quick reflex arcade");
    expect(hubSource).toContain("SIM GARAGE");
    expect(hubSource).toContain("Tactical grids & strategy boards");
    expect(hubSource).toContain("Deck-only table");
    expect(hubSource).toContain("Pacing & companionship");
    const arcadeBlock = hubSource.match(/id: "arcade"[\s\S]*?id: "boardroom"/)?.[0] ?? "";
    const brainBlock = hubSource.match(/id: "brain"[\s\S]*?id: "cards"/)?.[0] ?? "";
    const lifeBlock = hubSource.match(/id: "life"[\s\S]*?const pacinArkTop/)?.[0] ?? "";
    expect(arcadeBlock).toContain('name: "PacinPortal"');
    expect(brainBlock).not.toContain('name: "PacinPortal"');
    expect(brainBlock).not.toContain('name: "PacinSort"');
    expect(lifeBlock).toContain('name: "PacinSort"');
  });

  it("shows PacinChain as an Arcade thumbnail shortcut", () => {
    const arcadeBlock = hubSource.match(/id: "arcade"[\s\S]*?id: "boardroom"/)?.[0] ?? "";
    expect(arcadeBlock).toContain('name: "PacinChain"');
    expect(arcadeBlock).toContain('route: "/chain"');
    expect(arcadeBlock).toContain("PACINCHAIN_LOGO");
    expect(arcadeBlock).toContain("5.1 one-box creator lab");
  });

  it("uses the canonical card-table and puzzle names", () => {
    const cardsBlock = hubSource.match(/id: "cards"[\s\S]*?id: "life"/)?.[0] ?? "";
    expect(cardsBlock).toContain('name: "PacinPoker"');
    expect(cardsBlock).toContain('name: "PacinTrio"');
    expect(cardsBlock).toContain('name: "PacinSolitaire"');
    expect(cardsBlock).toContain('name: "PacinGin"');
    expect(cardsBlock).toContain('name: "PacinSpades"');
    expect(cardsBlock).toContain('route: "/spades"');
    expect(cardsBlock).toContain('route: "/gin"');
    expect(cardsBlock).toContain("PACINSPADES_LOGO");
    expect(cardsBlock).toContain('route: "/trio"');
    expect(cardsBlock).not.toContain('PacinPresidents');
    expect(hubSource).toContain('name: "PacinPuzzle"');
    expect(hubSource).toContain('name: "PacinPulse"');
    expect(hubSource).toContain('route: "/pulse"');
    expect(hubSource).toContain("PACINPULSE_LOGO");
    expect(hubSource).not.toContain('PacinCrypt: Cognitive Crypt');
    expect(hubSource).toContain('name: "PacinGraph"');
    const brainBlock = hubSource.match(/id: "brain"[\s\S]*?id: "cards"/)?.[0] ?? "";
    expect(brainBlock).not.toContain('name: "PacinMemo"');
    expect(hubSource).toContain("PACINMEMO_LOGO");
    expect(hubSource).toContain('route: "/pacingraph"');
  });

  it("uses the corrected canonical module names", () => {
    expect(hubSource).toContain('name: "PacinChess"');
    expect(hubSource).toContain('name: "PacinPoint"');
    expect(hubSource).toContain('name: "PacinPoly"');
    expect(hubSource).not.toContain('PacingChess');
    expect(hubSource).not.toContain('PacePoint');
    expect(hubSource).not.toContain('PacinPoly: GTA Edition');
    expect(hubSource).not.toContain('MyMy123 Rally');
    expect(hubSource).toContain('note: "Point Protocol · instant calm"');
    expect(hubSource).not.toContain(["Truth perimeter", " and ", ["4", "-", "4", "-", "4"].join("")].join(""));
  });

  it("renders managed artwork thumbnails for module entries", () => {
    expect(hubSource).toContain('src={module.image}');
    expect(hubSource).toContain('className="operator-module-icon-fallback"');
  });

  it("renders every sector as an independently collapsible list", () => {
    expect(hubSource).toContain("collapsedSectors");
    expect(hubSource).toContain("toggleSector");
    expect(hubSource).toContain("aria-expanded={!isCollapsed}");
    expect(hubSource).toContain('aria-controls={`sector-list-${sector.id}`}');
    expect(hubSource).toContain('localStorage.setItem("pacingame:collapsed-sectors"');
    expect(hubSource).toContain("ChevronDown");
    expect(hubSource).toContain("ChevronRight");
  });

  it("adds local-first Master 8 command controls without replacing the sector catalogue", () => {
    expect(hubSource).toContain('aria-label="Little Ops quick search and favorites"');
    expect(hubSource).toContain('aria-label="Search modules"');
    expect(hubSource).toContain('localStorage.setItem("pacingame:favorites"');
    expect(hubSource).toContain('localStorage.setItem("pacingame:hub-activity"');
    expect(hubSource).toContain('name: "PacinKids"');
    expect(hubSource).toContain('name: "PacinVanguard"');
    expect(hubSource).toContain('name: "PacinPrime"');
    expect(hubSource).not.toContain('aria-label="PacinARK master vault bundles"');
    expect(hubSource).toContain('pacingame:favorites-only');
    expect(hubSource).toContain('pacingame:favorites-filter');
    expect(hubSource).toContain('aria-label="Recent operator activity"');
  });

  it("includes the supplied nine-bundle operator taxonomy", () => {
    expect(hubSource).toContain('name: "PacinFamily"');
    expect(hubSource).toContain('name: "PacinLearn"');
    expect(hubSource).toContain('name: "PacinArcade"');
    expect(hubSource).toContain('name: "PacinCalm"');
    expect(hubSource).toContain('name: "PacinSports"');
    expect(hubSource).toContain('name: "PacinCreate"');
    expect(hubSource).toContain('PacinChef · Ticket Cook Serve RAW to BURNT');
    expect(hubSource).toContain('PacinFlow/Breathe · Breathe back');
    expect(hubSource).toContain('operatorBundles');
    expect(hubSource).toContain('description: "Private tools live in Operator Profile');
  });

  it("mirrors the PacinARK Missions pill on the home screen", () => {
    expect(hubSource).toContain('import { PACINARK_MISSION_CATALOGUE } from "@shared/pacinMasterRegistry"');
    expect(hubSource).toContain('id="home-missions"');
    expect(hubSource).toContain('MISSIONS · {PACINARK_MISSION_CATALOGUE.length} FULL MODULE GUIDES');
    expect(hubSource).toContain("missionGroups.map");
    expect(hubSource).toContain('"MIND & PUZZLE"');
    expect(hubSource).toContain("operator-home-mission-detail");
    expect(hubSource).toContain("OPEN PACINARK MISSIONS");
    expect(hubSource).toContain("openMissionShortcut");
    expect(hubSource).toContain('navigate("/ark#missions")');
  });

  it("turns the bottom Missions button into a local catalogue shortcut", () => {
    expect(hubSource).toContain("setMissionsOpen(true)");
    expect(hubSource).toContain('document.getElementById("home-missions")?.scrollIntoView');
    expect(hubSource).toContain('aria-label="Operator navigation"');
    expect(hubSource).toContain('aria-expanded={missionsOpen}');
    const cssSource = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(cssSource).toContain(".operator-home-missions");
    expect(cssSource).toContain(".operator-home-mission-category");
    expect(cssSource).toContain(".operator-home-mission-open");
  });

  it("places the new PacinGy module inside Life & Wellness", () => {
    const lifeBlock = hubSource.match(/id: "life"[\s\S]*?const pacinArkTop/)?.[0] ?? "";
    expect(lifeBlock).toContain('name: "PacinGy"');
    expect(lifeBlock).toContain('route: "/gy"');
    expect(hubSource).toContain("PACINGY_LOGO");
    expect(hubSource).not.toContain('className="operator-new-module-card"');
    const cssSource = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(cssSource).toContain(".operator-sector-life");
  });

  it("places PacinARK in the top hero instead of the Boardroom list", () => {
    const boardroomBlock = hubSource.match(/id: "boardroom"[\s\S]*?id: "brain"/)?.[0] ?? "";
    expect(boardroomBlock).not.toContain('name: "PacinARK"');
    expect(hubSource).toContain('const pacinArkTop: ModuleItem');
    expect(hubSource).toContain('className="operator-hub-top-hero"');
    expect(hubSource).not.toContain('className="operator-productions-marquee"');
    expect(hubSource).toContain('className="operator-ark-hero"');
    expect(hubSource).toContain('src={PACINGAME_HUB_ART}');
    expect(hubSource).toContain('alt="PacinGuy Productions- PcinGame Universe"');
    expect(hubSource).toContain('id="pacinArk-hero"');
    expect(hubSource).toContain('route: "/ark"');
  });

  it("keeps the final PacinARK hero animation hooks and reduced-motion fallback", () => {
    const cssSource = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(cssSource).toContain("@keyframes pacinark-road");
    expect(cssSource).toContain("@keyframes pacinark-drive");
    expect(cssSource).toContain("animation:pacinark-drive .8s infinite alternate");
    expect(cssSource).toContain("animation:pacinark-road .6s linear infinite");
    expect(cssSource).toContain("@media(prefers-reduced-motion:reduce){.operator-ark-hero-icon,.operator-ark-road{animation:none}}");
  });
});


describe("PacinDoll hub registration", () => {
  it("places the standalone wireframe workstation inside Life & Wellness", () => {
    expect(hubSource).toContain('name: "PacinDoll"');
    expect(hubSource).toContain('route: "/doll"');
    expect(hubSource).toContain("107231_dc86f6bc.jpg");
  });
});
