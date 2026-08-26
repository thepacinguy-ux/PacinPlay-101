import { describe, expect, it } from "vitest";
import { createPacinPathState, isPacinPathComplete, isPacinPathWall, setPacinPathDirection, stepPacinPath } from "@shared/pacinPath";

describe("PacinPath engine", () => {
  it("creates the supplied 19x19 maze and initial operator matrix", () => {
    const state = createPacinPathState();
    expect(state.map).toHaveLength(19);
    expect(state.map.every((row) => row.length === 19)).toBe(true);
    expect(state.operator).toMatchObject({ x: 9, y: 15, vx: 0, vy: 0 });
    expect(state.saboteurs.map((saboteur) => saboteur.name)).toEqual(["Jalisa", "Demmy", "Apex", "Sludge"]);
    expect(state.integrity).toBe(3);
  });

  it("blocks wall movement but accepts a queued direction through open space", () => {
    let state = createPacinPathState();
    expect(isPacinPathWall(state, 10, 15)).toBe(false);
    state = setPacinPathDirection(state, { vx: 1, vy: 0 });
    const next = stepPacinPath(state, () => 0.5);
    expect(next.operator.x).toBe(10);
    expect(next.operator.vx).toBe(1);
    expect(isPacinPathWall(next, 11, 15)).toBe(false);
  });

  it("collects kinetic nodes and system overrides", () => {
    let state = createPacinPathState();
    state = { ...state, operator: { ...state.operator, x: 7, y: 15, vx: 1, vy: 0, nextVx: 1, nextVy: 0 } };
    const nodeState = stepPacinPath(state, () => 0.5);
    expect(nodeState.capital).toBeGreaterThanOrEqual(10);
    expect(nodeState.map[15][8]).toBe(0);
    const override = { ...createPacinPathState(), operator: { ...createPacinPathState().operator, x: 1, y: 2, vx: 0, vy: 0, nextVx: 0, nextVy: 0 } };
    const overrideState = stepPacinPath(setPacinPathDirection(override, { vx: 0, vy: 0 }), () => 0.5);
    expect(overrideState.capital).toBe(50);
    expect(overrideState.overloadActive).toBe(true);
  });

  it("wraps horizontally through open tunnel cells", () => {
    let state = createPacinPathState();
    state = { ...state, operator: { ...state.operator, x: 0, y: 9, vx: -1, vy: 0, nextVx: -1, nextVy: 0 } };
    const next = stepPacinPath(state, () => 0.5);
    expect(next.operator.x).toBe(18);
    expect(next.operator.y).toBe(9);
  });

  it("uses a legal reverse fallback when a Saboteur reaches a dead end", () => {
    const base = createPacinPathState();
    const map = base.map.map((row) => row.map(() => 1 as const));
    map[1][0] = 0; map[1][1] = 0;
    const state = { ...base, map, saboteurs: base.saboteurs.map((saboteur, index) => index === 0 ? { ...saboteur, x: 1, y: 1, vx: 1 as const, vy: 0 as const } : { ...saboteur, x: 9, y: 9, vx: 0 as const, vy: 0 as const }) };
    const next = stepPacinPath(state, () => 0.5);
    expect(next.saboteurs[0]).toMatchObject({ x: 0, y: 1, vx: -1, vy: 0 });
  });

  it("loses integrity and resets positions after a saboteur collision", () => {
    const base = createPacinPathState();
    const state = { ...base, operator: { ...base.operator, x: 9, y: 9, vx: 0, vy: 0, nextVx: 0, nextVy: 0 }, saboteurs: base.saboteurs.map((saboteur, index) => index === 0 ? { ...saboteur, x: 8, y: 9, vx: 0 as const, vy: 0 as const } : { ...saboteur, x: 0, y: 0, vx: 0 as const, vy: 0 as const }) };
    const next = stepPacinPath(state, () => 0.5);
    expect(next.integrity).toBe(2);
    expect(next.operator).toMatchObject({ x: 9, y: 15, vx: 0, vy: 0 });
    expect(next.log).toContain("INTEGRITY COMPROMISED");
  });

  it("purges a saboteur during overload and awards capital", () => {
    const base = createPacinPathState();
    const state = { ...base, overloadActive: true, overloadTimer: 3, operator: { ...base.operator, x: 9, y: 9, vx: 0, vy: 0, nextVx: 0, nextVy: 0 }, saboteurs: base.saboteurs.map((saboteur, index) => index === 0 ? { ...saboteur, x: 8, y: 9, vx: 0 as const, vy: 0 as const } : { ...saboteur, x: 0, y: 0, vx: 0 as const, vy: 0 as const }) };
    const next = stepPacinPath(state, () => 0.5);
    expect(next.capital).toBe(200);
    expect(next.log).toContain("PURGED");
  });

  it("enters terminal defeat after three breaches and leaves complete states complete", () => {
    const base = createPacinPathState();
    let state = { ...base, integrity: 1, operator: { ...base.operator, x: 9, y: 9, vx: 0, vy: 0, nextVx: 0, nextVy: 0 }, saboteurs: base.saboteurs.map((saboteur, index) => index === 0 ? { ...saboteur, x: 8, y: 9, vx: 0 as const, vy: 0 as const } : { ...saboteur, x: 0, y: 0, vx: 0 as const, vy: 0 as const }) };
    state = stepPacinPath(state, () => 0.5);
    expect(state.gameOver).toBe(true);
    expect(state.log).toContain("MATRIX FAILURE");
    const complete = { ...createPacinPathState(), map: createPacinPathState().map.map((row) => row.map(() => 0 as 0)) };
    expect(isPacinPathComplete(complete)).toBe(true);
    const afterCompleteStep = stepPacinPath(complete);
    expect(afterCompleteStep.map).toEqual(complete.map);
    expect(isPacinPathComplete(afterCompleteStep)).toBe(true);
  });
});
