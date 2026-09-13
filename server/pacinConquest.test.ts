import { describe, expect, it } from "vitest";
import { beginPacinConquestAttack, beginPacinConquestFortify, createPacinConquestState, deployPacinConquestRecruit, endPacinConquestTurn, resolvePacinConquestBattle, simulatePacinConquestAiTurn, startPacinConquest } from "@shared/pacinConquest";

describe("PacinConquest engine", () => {
  it("creates nine alternating North America territories with three armies", () => {
    const state = createPacinConquestState(() => 0.2);
    expect(Object.keys(state.territories)).toHaveLength(9);
    expect(Object.values(state.territories).every((territory) => territory.armies === 3)).toBe(true);
    expect(Object.values(state.territories).filter((territory) => territory.owner === "OP")).toHaveLength(5);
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

  it("runs an adjacent virtual-dice battle and records losses", () => {
    let state = startPacinConquest(createPacinConquestState(() => 0.1));
    while (state.recruits > 0) state = deployPacinConquestRecruit(state, Object.values(state.territories).find((territory) => territory.owner === "OP")!.id);
    state = beginPacinConquestAttack(state);
    const attacker = Object.values(state.territories).find((territory) => territory.owner === "OP" && territory.armies > 1 && territory.adjacent.some((id) => state.territories[id].owner === "AI"))!;
    const target = attacker.adjacent.find((id) => state.territories[id].owner === "AI")!;
    state = { ...state, selectedAttacker: attacker.id };
    const battled = resolvePacinConquestBattle(state, target, () => 0.5);
    expect(battled.battle).not.toBeNull();
    expect(battled.log.at(-1)).toMatch(/BATTLE/);
  });

  it("supports fortify/end-turn and synthetic opponent response", () => {
    let state = startPacinConquest(createPacinConquestState(() => 0.4));
    while (state.recruits > 0) state = deployPacinConquestRecruit(state, Object.values(state.territories).find((territory) => territory.owner === "OP")!.id);
    state = beginPacinConquestFortify(beginPacinConquestAttack(state));
    state = endPacinConquestTurn(state);
    expect(state.turn).toBe("AI");
    const aiState = simulatePacinConquestAiTurn(state, () => 0.4);
    expect(aiState.log.some((entry) => entry.includes("PACIN_GHOST"))).toBe(true);
  });
});
