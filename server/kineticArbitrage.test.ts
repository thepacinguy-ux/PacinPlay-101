import { describe, expect, it } from "vitest";
import { ARBITRAGE_ASSETS, UNIFIED_KC_STORAGE_KEY, buyArbitrageAsset, calculateArbitragePrices, getArbitrageNetWorth, initializeArbitrage, readUnifiedKc, sellArbitrageAsset, shouldTriggerAuditor, travelArbitrage } from "@shared/kineticArbitrage";

describe("Kinetic Arbitrage engine", () => {
  it("defines an SSR-safe unified KC ledger contract", () => {
    expect(UNIFIED_KC_STORAGE_KEY).toBe("pacin_unified_kc");
    expect(readUnifiedKc(1350)).toBe(1350);
  });
  it("initializes a 30-day cycle with capital, debt, inventory, and market prices", () => {
    const state = initializeArbitrage();
    expect(state.day).toBe(1);
    expect(state.maxDays).toBe(30);
    expect(state.capital).toBe(2000);
    expect(state.debt).toBe(2000);
    expect(Object.keys(state.currentPrices)).toHaveLength(5);
    expect(Object.values(state.inventory).every((value) => value === 0)).toBe(true);
  });

  it("calculates repeatable prices for the same day and node", () => {
    expect(calculateArbitragePrices(4, "Mississauga")).toEqual(calculateArbitragePrices(4, "Mississauga"));
  });

  it("buys and sells assets without mutating the prior state", () => {
    const state = initializeArbitrage();
    const bought = buyArbitrageAsset(state, "Bulk Milk");
    expect(bought.state.inventory["Bulk Milk"]).toBe(1);
    expect(state.inventory["Bulk Milk"]).toBe(0);
    const sold = sellArbitrageAsset(bought.state, "Bulk Milk");
    expect(sold.state.inventory["Bulk Milk"]).toBe(0);
    expect(sold.state.capital).toBe(state.capital);
  });

  it("rejects purchases without enough capital and sales without inventory", () => {
    const state = initializeArbitrage();
    const poor = { ...state, capital: 0 };
    expect(buyArbitrageAsset(poor, "Sketchy Vapes").event.kind).toBe("alert");
    expect(sellArbitrageAsset(state, "Expired Meds").event.kind).toBe("alert");
  });

  it("travels one day, compounds debt, refreshes prices, and moves nodes", () => {
    const state = initializeArbitrage();
    const result = travelArbitrage(state, "Uptown");
    expect(result.state.day).toBe(2);
    expect(result.state.location).toBe("Uptown");
    expect(result.state.debt).toBe(2100);
    expect(result.state.currentPrices).toEqual(calculateArbitragePrices(2, "Uptown"));
  });

  it("applies deterministic sludge decay to perishable inventory", () => {
    const state = buyArbitrageAsset(initializeArbitrage(), "Day-Old Sushi").state;
    const stocked = { ...state, inventory: { ...state.inventory, "Day-Old Sushi": 10 } };
    const result = travelArbitrage(stocked, "Lakeshore");
    expect(result.state.inventory["Day-Old Sushi"]).toBe(5);
  });

  it("uses the auditor rule and concludes at day 30", () => {
    expect(shouldTriggerAuditor(1, "Lakeshore")).toBe(true);
    const state = { ...initializeArbitrage(), day: 29, maxDays: 30 };
    const result = travelArbitrage(state, "Brampton");
    expect(result.state.day).toBe(30);
    expect(result.state.concluded).toBe(true);
    expect(result.event.kind).toBe("success");
  });

  it("calculates net position from capital, inventory value, and debt", () => {
    const state = initializeArbitrage();
    const stocked = { ...state, inventory: { ...state.inventory, "Expired Meds": 2 } };
    expect(getArbitrageNetWorth(stocked)).toBe(2 * state.currentPrices["Expired Meds"] - state.debt + state.capital);
  });
});
