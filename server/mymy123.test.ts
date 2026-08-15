import { describe, expect, it } from "vitest";
import { MODE_CONFIG, getModeTarget, nextForward, nextReverse } from "@shared/mymy123";

describe("MyMy123 mode rules", () => {
  it("Mode 2 always asks the player to be one higher and wraps 3 to 1", () => {
    expect([1, 2, 3].map((amaya) => getModeTarget(2, amaya))).toEqual([2, 3, 1]);
    expect([1, 3, 2].map((amaya) => MODE_CONFIG[2].getNextAmaya(amaya))).toEqual([3, 2, 1]);
  });

  it("Mode 3 asks for one lower and wraps 1 to 3", () => {
    expect([1, 2, 3].map((amaya) => getModeTarget(3, amaya))).toEqual([3, 1, 2]);
    expect([1, 2, 3].map((amaya) => MODE_CONFIG[3].getNextAmaya(amaya))).toEqual([2, 3, 1]);
  });

  it("keeps the Mode 1 echo behavior available", () => {
    expect([1, 2, 3].map((amaya) => getModeTarget(1, amaya))).toEqual([1, 2, 3]);
  });

  it("provides deterministic wraparound helpers", () => {
    expect([1, 2, 3].map(nextForward)).toEqual([2, 3, 1]);
    expect([1, 2, 3].map(nextReverse)).toEqual([3, 1, 2]);
  });
});
