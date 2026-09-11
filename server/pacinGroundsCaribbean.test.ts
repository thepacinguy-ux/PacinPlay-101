import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pacinYardSource = readFileSync(new URL("../client/src/pages/PacinGroundsCaribbean.tsx", import.meta.url), "utf8");
import { beginNextDominoRound, createCaribbeanState, getDominoAIMove, getDominoValidMoves, passDominoTurn, playDominoTile, revealLady, rollCeeLo, rollLudi, startCaribbeanProtocol, startFindLady } from "@shared/pacinGroundsCaribbean";

describe("PacinYard four-game hub", () => {
  it("removes the non-functioning protocols from user-facing PacinYard navigation", () => {
    expect(pacinYardSource).not.toContain("Calypso Strike");
    expect(pacinYardSource).not.toContain("The Blockade");
    expect(pacinYardSource).toContain("Ludi Circuit");
    expect(pacinYardSource).toContain("Street Dice (Cee-lo)");
    expect(pacinYardSource).toContain("Find the Lady");
  });

  it("starts with shared capital, four supported games, and a four-player domino table", () => {
    const state = createCaribbeanState();
    expect(state.capital).toBe(50);
    expect(state.protocol).toBe("menu");
    expect(state.domino.hands).toHaveLength(4);
    expect(state.ceelo.dice).toEqual([0, 0, 0]);
    expect(state.lady.cards).toBeNull();
    expect(state.log).toContain("DOMINOES, LUDI, CEE-LO");
  });

  it("charges each supported game buy-in and rejects the removed protocols at the type boundary", () => {
    const state = createCaribbeanState();
    expect(startCaribbeanProtocol(state, "domino").capital).toBe(40);
    expect(startCaribbeanProtocol(state, "ludi").capital).toBe(35);
    expect(startCaribbeanProtocol(state, "ceelo").capital).toBe(45);
    expect(startCaribbeanProtocol(state, "lady").capital).toBe(45);
  });

  it("keeps Dominoes legal-move, pass, AI, and next-round behavior intact", () => {
    let state = startCaribbeanProtocol(createCaribbeanState(), "domino");
    const firstMoves = getDominoValidMoves(state.domino);
    if (firstMoves.length) state = playDominoTile(state, state.domino.turn, firstMoves[0].index, firstMoves[0].side);
    const moves = getDominoValidMoves(state.domino);
    if (!moves.length) state = passDominoTurn(state);
    const aiMove = getDominoAIMove(state, "tactical");
    if (aiMove) expect(getDominoValidMoves(state.domino)).toContainEqual(aiMove);
    expect(beginNextDominoRound({ ...state, protocol: "domino" }).domino.hands).toHaveLength(4);
  });

  it("scores Cee-lo automatic wins and losses deterministically", () => {
    const win = rollCeeLo(startCaribbeanProtocol(createCaribbeanState(), "ceelo"), [4, 5, 6]);
    expect(win.ceelo.outcome).toBe("success");
    expect(win.capital).toBe(57);
    const loss = rollCeeLo(startCaribbeanProtocol(createCaribbeanState(), "ceelo"), [1, 2, 3]);
    expect(loss.ceelo.outcome).toBe("failure");
    expect(loss.capital).toBe(45);
  });

  it("runs Ludi for three laps and awards the operator", () => {
    let state = startCaribbeanProtocol(createCaribbeanState(), "ludi");
    for (let lap = 0; lap < 3; lap += 1) state = rollLudi({ ...state, ludi: { ...state.ludi, playerPosition: 23 } }, 1);
    expect(state.ludi.outcome).toBe("success");
    expect(state.capital).toBe(43);
  });

  it("shuffles Find the Lady and resolves the selected card", () => {
    const started = startFindLady(startCaribbeanProtocol(createCaribbeanState(), "lady"), () => 0.99);
    expect(started.lady.cards).toEqual(["Q♥", "J♠", "J♣"]);
    const loss = revealLady(started, 1);
    expect(loss.lady.outcome).toBe("failure");
    const won = revealLady(started, 0);
    expect(won.lady.outcome).toBe("success");
    expect(won.capital).toBe(55);
  });
});
