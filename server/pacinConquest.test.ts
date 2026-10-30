import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  beginPacinConquestAttack,
  beginPacinConquestFortify,
  calculatePacinConquestReinforcements,
  claimPacinConquestTerritory,
  configurePacinConquest,
  createPacinConquestState,
  deployPacinConquestRecruit,
  endPacinConquestTurn,
  PACIN_CONQUEST_CONTINENT_COLORS,
  PACIN_CONQUEST_CONTINENTS,
  PACIN_CONQUEST_MAP_POSITIONS,
  PACIN_CONQUEST_PLAYER_COLORS,
  movePacinConquestTroops,
  resolvePacinConquestBattle,
  simulatePacinConquestAiTurn,
  startPacinConquest,
} from "@shared/pacinConquest";

const conquestPageSource = readFileSync(new URL("../client/src/pages/PacinConquest.tsx", import.meta.url), "utf8");

const completeClaims = (initial: ReturnType<typeof createPacinConquestState>) => {
  let state = startPacinConquest(initial);
  for (const territory of Object.values(state.territories)) state = claimPacinConquestTerritory(state, territory.id);
  return state;
};

describe("PacinConquest engine", () => {
  it("surfaces the incorporated classic-Risk map rules in the operator UI", () => {
    expect(conquestPageSource).toContain("FIXED BUILD v4");
    expect(conquestPageSource).toContain("42 territories");
    expect(conquestPageSource).toContain("South America ↔ Africa links active");
    expect(conquestPageSource).toContain("Alaska ↔ Siberia active");
    expect(conquestPageSource).toContain("pacinconquest-new-route");
  });

  it("creates a neutral 42-territory board across six continents", () => {
    const state = createPacinConquestState(() => 0.2);
    expect(Object.keys(state.territories)).toHaveLength(42);
    expect(new Set(Object.values(state.territories).map((territory) => territory.continent))).toEqual(new Set(Object.keys(PACIN_CONQUEST_CONTINENTS)));
    expect(Object.values(state.territories).every((territory) => territory.armies === 0 && territory.owner === "NEUTRAL")).toBe(true);
  });

  it("provides geographic coordinates, continent colors, and reciprocal adjacency for every territory", () => {
    const state = createPacinConquestState(() => 0.3);
    expect(Object.keys(PACIN_CONQUEST_MAP_POSITIONS)).toHaveLength(42);
    expect(Object.values(state.territories).every((territory) => PACIN_CONQUEST_MAP_POSITIONS[territory.id])).toBe(true);
    expect(Object.keys(PACIN_CONQUEST_CONTINENT_COLORS)).toEqual(Object.keys(PACIN_CONQUEST_CONTINENTS));
    expect(Object.values(state.territories).every((territory) => territory.adjacent.every((id) => state.territories[id]?.adjacent.includes(territory.id)))).toBe(true);
    expect(PACIN_CONQUEST_MAP_POSITIONS.alaska).toEqual({ x: 12, y: 8 });
    expect(PACIN_CONQUEST_MAP_POSITIONS["south-africa"]).toEqual({ x: 50, y: 78 });
    expect(PACIN_CONQUEST_MAP_POSITIONS.indonesia).toEqual({ x: 80, y: 62 });
    expect(state.territories.brazil.adjacent).toContain("south-africa");
    expect(state.territories.argentina.adjacent).toContain("south-africa");
    expect(state.territories["south-africa"].adjacent).toContain("brazil");
    expect(state.territories.brazil.adjacent).toContain("north-africa");
    expect(state.territories.argentina.adjacent).toContain("south-africa");
    expect(state.territories.alaska.adjacent).toContain("kamchatka");
    expect(state.territories.greenland.adjacent).toContain("ukraine");
  });

  it("accepts setup choices and alternates operator and Hostile AI claims", () => {
    let state = configurePacinConquest(createPacinConquestState(() => 0.3), { playerCount: 6, operatorColor: "purple" });
    state = startPacinConquest(state);
    expect(state.phase).toBe("claim");
    const first = Object.values(state.territories)[0].id;
    state = claimPacinConquestTerritory(state, first);
    expect(state.territories[first].owner).toBe("OP");
    const second = Object.values(state.territories).find((territory) => territory.owner === "NEUTRAL")!.id;
    state = claimPacinConquestTerritory(state, second);
    expect(state.territories[second].owner).toBe("AI");
    expect(state.setup).toEqual({ playerCount: 6, operatorColor: "purple" });
    expect(PACIN_CONQUEST_PLAYER_COLORS).toContain(state.setup.operatorColor);
    expect(PACIN_CONQUEST_PLAYER_COLORS).toHaveLength(6);
  });

  it("distributes standard starting armies after all claims and transitions to reinforcement", () => {
    const state = completeClaims(createPacinConquestState(() => 0.3));
    expect(state.phase).toBe("recruit");
    expect(Object.values(state.territories).filter((territory) => territory.owner === "OP")).toHaveLength(21);
    expect(Object.values(state.territories).filter((territory) => territory.owner === "AI")).toHaveLength(21);
    expect(Object.values(state.territories).filter((territory) => territory.owner === "OP").reduce((sum, territory) => sum + territory.armies, 0)).toBe(40);
    expect(state.recruits).toBe(7);
  });

  it("awards the base reinforcement minimum plus completed continent bonuses", () => {
    const state = completeClaims(createPacinConquestState(() => 0.3));
    for (const territory of Object.values(state.territories)) territory.owner = territory.continent === "NA" ? "OP" : "AI";
    const breakdown = calculatePacinConquestReinforcements(state, "OP");
    expect(breakdown.base).toBe(3);
    expect(breakdown.continentBonuses.NA).toBe(5);
    expect(breakdown.total).toBe(8);
  });

  it("starts reinforcement and only deploys to operator territory", () => {
    let state = completeClaims(createPacinConquestState(() => 0.3));
    const operatorTerritory = Object.values(state.territories).find((territory) => territory.owner === "OP")!;
    const before = operatorTerritory.armies;
    state = deployPacinConquestRecruit(state, operatorTerritory.id);
    expect(state.territories[operatorTerritory.id].armies).toBe(before + 1);
    const enemy = Object.values(state.territories).find((territory) => territory.owner === "AI")!;
    expect(deployPacinConquestRecruit(state, enemy.id).error).toContain("operator-controlled");
  });

  it("moves troops only across connected operator territories and preserves one troop behind", () => {
    let state = completeClaims(createPacinConquestState(() => 0.2));
    const source = Object.values(state.territories).find((territory) => territory.owner === "OP" && territory.adjacent.some((id) => state.territories[id].owner === "OP"))!;
    const destination = source.adjacent.find((id) => state.territories[id].owner === "OP")!;
    const sourceBefore = source.armies;
    const destinationBefore = state.territories[destination].armies;
    state = movePacinConquestTroops(state, source.id, destination, 1);
    expect(state.territories[source.id].armies).toBe(sourceBefore - 1);
    expect(state.territories[destination].armies).toBe(destinationBefore + 1);
    const exposed = movePacinConquestTroops(state, source.id, destination, sourceBefore);
    expect(exposed.error).toContain("preserving one troop");
  });

  it("uses up to three attacker dice versus two defender dice and awards ties to defense", () => {
    let state = completeClaims(createPacinConquestState(() => 0.1));
    while (state.recruits > 0) state = deployPacinConquestRecruit(state, Object.values(state.territories).find((territory) => territory.owner === "OP")!.id);
    state = beginPacinConquestAttack(state);
    const attacker = Object.values(state.territories).find((territory) => territory.owner === "OP" && territory.adjacent.some((id) => state.territories[id].owner === "AI"))!;
    const target = attacker.adjacent.find((id) => state.territories[id].owner === "AI")!;
    attacker.armies = 4;
    state.territories[target].armies = 2;
    state = { ...state, selectedAttacker: attacker.id };
    const battled = resolvePacinConquestBattle(state, target, () => 0.5);
    expect(battled.battle?.attacker).toHaveLength(3);
    expect(battled.battle?.defender).toHaveLength(2);
    expect(battled.battle?.attackerLosses).toBe(2);
    expect(battled.battle?.defenderLosses).toBe(0);
    expect(battled.log.at(-1)).toMatch(/BATTLE/);
  });

  it("supports fortify/end-turn and a synthetic Hostile AI response", () => {
    let state = completeClaims(createPacinConquestState(() => 0.4));
    while (state.recruits > 0) state = deployPacinConquestRecruit(state, Object.values(state.territories).find((territory) => territory.owner === "OP")!.id);
    state = beginPacinConquestFortify(beginPacinConquestAttack(state));
    state = endPacinConquestTurn(state);
    expect(state.turn).toBe("AI");
    const aiState = simulatePacinConquestAiTurn(state, () => 0.4);
    expect(aiState.log.some((entry) => entry.includes("HOSTILE VIRTUAL OPPONENT"))).toBe(true);
    expect(["fortify", "complete"]).toContain(aiState.phase);
  });
});
