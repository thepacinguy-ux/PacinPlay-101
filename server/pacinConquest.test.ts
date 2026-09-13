import { describe, expect, it } from "vitest";
import {
  beginPacinConquestAttack,
  beginPacinConquestFortify,
  calculatePacinConquestReinforcements,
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

describe("PacinConquest engine", () => {
  it("creates the complete 42-territory board across six continents", () => {
    const state = createPacinConquestState(() => 0.2);
    expect(Object.keys(state.territories)).toHaveLength(42);
    expect(new Set(Object.values(state.territories).map((territory) => territory.continent))).toEqual(new Set(Object.keys(PACIN_CONQUEST_CONTINENTS)));
    expect(Object.values(state.territories).every((territory) => territory.armies === 3)).toBe(true);
    expect(Object.values(state.territories).filter((territory) => territory.owner === "OP")).toHaveLength(21);
  });

  it("provides geographic coordinates and color coding for every territory", () => {
    const state = createPacinConquestState(() => 0.3);
    expect(Object.keys(PACIN_CONQUEST_MAP_POSITIONS)).toHaveLength(42);
    expect(Object.values(state.territories).every((territory) => PACIN_CONQUEST_MAP_POSITIONS[territory.id])).toBe(true);
    expect(Object.keys(PACIN_CONQUEST_CONTINENT_COLORS)).toEqual(Object.keys(PACIN_CONQUEST_CONTINENTS));
  });

  it("accepts tactical setup choices for player count and operator color before initialization", () => {
    let state = createPacinConquestState(() => 0.3);
    state = configurePacinConquest(state, { playerCount: 6, operatorColor: "purple" });
    expect(state.setup).toEqual({ playerCount: 6, operatorColor: "purple" });
    expect(PACIN_CONQUEST_PLAYER_COLORS).toContain(state.setup.operatorColor);
    expect(state.error).toBeNull();
  });

  it("awards the base reinforcement minimum plus completed continent bonuses", () => {
    const state = createPacinConquestState(() => 0.3);
    for (const territory of Object.values(state.territories)) territory.owner = territory.continent === "NA" ? "OP" : "AI";
    const breakdown = calculatePacinConquestReinforcements(state, "OP");
    expect(breakdown.base).toBe(3);
    expect(breakdown.continentBonuses.NA).toBe(5);
    expect(breakdown.total).toBe(8);
  });

  it("starts recruitment and only deploys to operator territory", () => {
    let state = startPacinConquest(createPacinConquestState(() => 0.3));
    const operatorTerritory = Object.values(state.territories).find((territory) => territory.owner === "OP")!;
    const before = operatorTerritory.armies;
    state = deployPacinConquestRecruit(state, operatorTerritory.id);
    expect(state.territories[operatorTerritory.id].armies).toBe(before + 1);
    expect(state.recruits).toBeGreaterThanOrEqual(0);
    const enemy = Object.values(state.territories).find((territory) => territory.owner === "AI")!;
    expect(deployPacinConquestRecruit(state, enemy.id).error).toContain("operator-controlled");
  });

  it("moves troops only across connected operator territories and preserves one troop behind", () => {
    let state = startPacinConquest(createPacinConquestState(() => 0.2));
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
    let state = startPacinConquest(createPacinConquestState(() => 0.1));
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
    let state = startPacinConquest(createPacinConquestState(() => 0.4));
    while (state.recruits > 0) state = deployPacinConquestRecruit(state, Object.values(state.territories).find((territory) => territory.owner === "OP")!.id);
    state = beginPacinConquestFortify(beginPacinConquestAttack(state));
    state = endPacinConquestTurn(state);
    expect(state.turn).toBe("AI");
    const aiState = simulatePacinConquestAiTurn(state, () => 0.4);
    expect(aiState.log.some((entry) => entry.includes("HOSTILE AI"))).toBe(true);
    expect(["fortify", "complete"]).toContain(aiState.phase);
  });
});
