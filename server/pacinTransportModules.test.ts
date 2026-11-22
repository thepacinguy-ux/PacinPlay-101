import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clampDroneX } from "../client/src/pages/PacinDrone";
import { BRAND_FILTER, clampTruckSpeed, PACIN_TRUCK_DRIVERS, PACIN_TRUCK_MODELS, TRUCK_CONFIG } from "../client/src/pages/PacinTruck";
import { AUCTION_START_BID, nextAuctionLot } from "../client/src/pages/PacinAuction";

const root = new URL("../", import.meta.url);
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinPlayHub.tsx", root), "utf8");
const constants = readFileSync(new URL("client/src/const.ts", root), "utf8");

describe("Pacin transport and vault modules", () => {
  it("registers all three routes", () => {
    expect(app).toContain('path={"/auction"}');
    expect(app).toContain('path={"/drone"}');
    expect(app).toContain('path={"/truck"}');
  });

  it("uses managed artwork and hub entries", () => {
    expect(constants).toContain("PACINAUCTION_LOGO");
    expect(constants).toContain("PACINDRONE_LOGO");
    expect(constants).toContain("PACINTRUCK_LOGO");
    expect(hub).toContain('name: "PacinAUCTION"');
    expect(hub).toContain('name: "PacinDRONE"');
    expect(hub).toContain('name: "PacinTRUCK"');
    expect(hub).toContain('route: "/auction"');
  });

  it("keeps the transport controls bounded", () => {
    expect(clampDroneX(-2)).toBe(0.1);
    expect(clampDroneX(2)).toBe(0.9);
    expect(clampTruckSpeed(-4, 5)).toBe(0);
    expect(clampTruckSpeed(9, 5)).toBe(5);
    expect(PACIN_TRUCK_DRIVERS).toHaveLength(5);
    expect(PACIN_TRUCK_MODELS).toHaveLength(5);
    expect(PACIN_TRUCK_DRIVERS).toEqual(["Alpha Unit", "Bravo Unit", "Charlie Unit", "Delta Unit", "Echo Unit"]);
    expect(TRUCK_CONFIG.drivers[0]).toMatchObject({ handle: "Hauler-A", skill: "Dock Precision" });
    expect(BRAND_FILTER.clean("Freightliner Atlas")).toBe(BRAND_FILTER.getGeneric("Freightliner Atlas"));
    expect(BRAND_FILTER.clean("Pacin Hauler #1")).toBe("Pacin Hauler 1");
  });

  it("generates a buyable auction lot with a stable starting bid", () => {
    const lot = nextAuctionLot(0.5);
    expect(AUCTION_START_BID).toBe(50);
    expect(lot.items).toHaveLength(3);
    expect(lot.value).toBeGreaterThanOrEqual(80);
    expect(lot.value).toBeLessThanOrEqual(180);
  });
});
