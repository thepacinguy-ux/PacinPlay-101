import { describe, expect, it } from "vitest";
import { getSector, PACIN_ARK, PACIN_ARK_MODULES } from "../client/src/pages/PacinARK";
import { readFileSync } from "node:fs";
import { PACINARK_FREE_MODULES, PACINARK_MISSION_CATALOGUE, PACINARK_MISSIONS, PACINARK_MONETIZATION_ACTIVE, PACINARK_PRICING } from "../shared/pacinMasterRegistry";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
const guideSource = readFileSync(new URL("../client/src/components/OperatorGuide.tsx", import.meta.url), "utf8");

describe("PacinARK master vault", () => {
  it("routes operators into the supplied age sectors", () => {
    expect(getSector(5).name).toBe("PacinKids");
    expect(getSector(10).name).toBe("PacinKids");
    expect(getSector(11).name).toBe("PacinVanguard");
    expect(getSector(17).name).toBe("PacinVanguard");
    expect(getSector(18).name).toBe("PacinPrime");
    expect(PACIN_ARK.master.total).toBe(57);
  });

  it("registers the master route, logo, and hub entry", () => {
    expect(appSource).toContain('path={"/ark"}');
    expect(hubSource).toContain('name: "PacinARK"');
    expect(hubSource).toContain('src={PACINGAME_HUB_ART}');
    expect(hubSource).toContain('alt="PacinGuy Productions- PcinGame Universe"');
    expect(constSource).toContain('PACINARK_LOGO = "/manus-storage/PacinARK-pixel_eacdc98c.jpg"');
    expect(readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8")).toContain(".operator-ark-hero-icon img");
    expect(readFileSync(new URL("../client/src/pages/PacinARK.tsx", import.meta.url), "utf8")).toContain("pacinark-package-router");
    expect(PACIN_ARK.sectors.kids.modules).toHaveLength(8);
    expect(PACIN_ARK.sectors.vanguard.modules).toHaveLength(7);
    expect(PACIN_ARK.sectors.prime.modules).toHaveLength(7);
    expect(PACIN_ARK_MODULES.filter((module) => module.package === "PacinKids").map((module) => module.name)).not.toContain("PacinARK");
    expect(PACIN_ARK_MODULES.find((module) => module.name === "PacinARK")?.package).toBeUndefined();
    const pacinKidsSource = readFileSync(new URL("../client/src/pages/PacinARK.tsx", import.meta.url), "utf8").match(/export const PACIN_ARK_MODULES[\s\S]*?const bundleMembers/)?.[0] ?? "";
    expect(pacinKidsSource).not.toContain('{ id: "pacinark"');
    expect(pacinKidsSource).not.toContain('name: "PacinARK", icon: PACINARK_LOGO, color: "#FFEB3B", package: "PacinKids"');
    expect(readFileSync(new URL("../client/src/pages/PacinARK.tsx", import.meta.url), "utf8")).toContain("PACIN_MASTER_MODULE_COUNT} MODULES");
  });

  it("includes the attached missions panel while keeping monetization paused", () => {
    const page = readFileSync(new URL("../client/src/pages/PacinARK.tsx", import.meta.url), "utf8");
    expect(PACINARK_MONETIZATION_ACTIVE).toBe(false);
    expect(PACINARK_FREE_MODULES).toHaveLength(8);
    expect(PACINARK_PRICING.MASTER).toBe(24.99);
    expect(PACINARK_MISSIONS.map((mission) => mission.id)).toEqual(["PacinChess", "PacinPoly", "PacinGrid"]);
    expect(PACINARK_MISSION_CATALOGUE).toHaveLength(57);
    expect(PACINARK_MISSION_CATALOGUE[1]).toMatchObject({ n: 2, title: "PacinStack", cat: "ARCADE" });
    expect(PACINARK_MISSION_CATALOGUE.at(-1)).toMatchObject({ n: 57, title: "PacinChain", cat: "MIND & PUZZLE" });
    expect(PACINARK_MISSION_CATALOGUE.some((mission) => mission.cat === "BRAIN")).toBe(false);
    expect(Object.fromEntries(Array.from(new Set(PACINARK_MISSION_CATALOGUE.map((mission) => mission.cat))).map((category) => [category, PACINARK_MISSION_CATALOGUE.filter((mission) => mission.cat === category).length]))).toEqual({ ARCADE: 16, BOARDROOM: 9, "MIND & PUZZLE": 10, "CARD TABLE": 6, "LIFE & WELLNESS": 16 });
    expect(page).toContain("PACIN MISSIONS");
    expect(page).toContain("PACINARK_MISSION_CATALOGUE");
    expect(page).toContain('useState<string | null>("BOARDROOM")');
    expect(page).toContain("pacinark-mission-groups");
    expect(page).toContain("pacinark-mission-short");
    expect(page).toContain("GOT IT · RETURN TO HUB");
    expect(page).toContain('PacinPoint: "/pacepoint"');
    expect(page).toContain("pacinark-mission-notes");
    expect(page).toContain("pacinark-security-status");
    expect(guideSource).toContain('navigate("/ark#missions")');
    expect(appSource).toContain('<Route path={"/toronto"} component={PacinPoly} />');
  });

  it("keeps the expanded Missions catalogue touch-scrollable as one region", () => {
    const css = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(css).toContain(".pacinark-missions-content{max-height:min(78vh,900px);overflow-y:auto");
    expect(css).toContain("-webkit-overflow-scrolling:touch");
    expect(css).toContain(".pacinark-mission-groups{max-height:none;overflow:visible}");
    expect(css).toContain("max-height:calc(100dvh - 112px)");
    expect(css).toContain("pacinark-missions-content::-webkit-scrollbar-thumb");
  });
});
