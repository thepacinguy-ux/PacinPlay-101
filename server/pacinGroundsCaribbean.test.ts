import { describe, expect, it } from "vitest";
import { advanceCricket, createCaribbeanState, getDominoAIMove, getDominoValidMoves, passDominoTurn, playDominoTile, resolveCricket, rollLudo, startCaribbeanProtocol, startCricketDelivery } from "@shared/pacinGroundsCaribbean";

describe("PacinGrounds Caribbean Hub", () => {
  it("starts with shared capital and three available protocols", () => {
    const state = createCaribbeanState();
    expect(state.capital).toBe(50);
    expect(state.protocol).toBe("menu");
    expect(state.domino.hands).toHaveLength(4);
    expect(state.domino.hands[0].length).toBeGreaterThanOrEqual(5);
    expect(state.ludo.saboteurPositions).toHaveLength(4);
  });

  it("charges the Dominoes and Ludo buy-ins", () => {
    const state = createCaribbeanState();
    expect(startCaribbeanProtocol(state, "domino").capital).toBe(40);
    expect(startCaribbeanProtocol(state, "ludo").capital).toBe(35);
  });

  it("resolves cricket only in the target zone for a capital yield", () => {
    let state = startCaribbeanProtocol(createCaribbeanState(), "cricket");
    state = startCricketDelivery(state);
    for (let index = 0; index < 11; index += 1) state = advanceCricket(state);
    expect(state.cricket.position).toBe(11);
    expect(resolveCricket(state, true).capital).toBe(56);
  });

  it("opens the chain and advances a blocked player with pass logic", () => {
    const started = startCaribbeanProtocol(createCaribbeanState(), "domino");
    const passed = passDominoTurn(started);
    const moves = getDominoValidMoves(passed.domino);
    expect(moves.length).toBeGreaterThan(0);
    const played = playDominoTile(passed, passed.domino.turn, moves[0].index, moves[0].side);
    expect(played.capital).toBe(40);
    expect(played.domino.chain).toHaveLength(2);
    expect(played.domino.turn).toBe((passed.domino.turn + 1) % 4);
  });

  it("selects a legal tactical AI move for the PacinYard table", () => {
    let state = startCaribbeanProtocol(createCaribbeanState(), "domino");
    for (let attempt = 0; attempt < 8 && (state.domino.turn === 0 || getDominoValidMoves(state.domino).length === 0); attempt += 1) {
      const moves = getDominoValidMoves(state.domino);
      state = moves.length ? playDominoTile(state, state.domino.turn, moves[0].index, moves[0].side) : passDominoTurn(state);
    }
    const move = getDominoAIMove(state, "tactical");
    expect(move).not.toBeNull();
    expect(getDominoValidMoves(state.domino)).toContainEqual(move);
  });

  it("removes a Ludo saboteur when the operator lands on it", () => {
    let state = startCaribbeanProtocol(createCaribbeanState(), "ludo");
    state = rollLudo(state, 4);
    expect(state.ludo.playerPosition).toBe(16);
    expect(state.ludo.saboteurPositions).toHaveLength(4);
    state = rollLudo({ ...state, ludo: { ...state.ludo, playerPosition: 21 } }, 4);
    expect(state.ludo.playerPosition).toBe(0);
    expect(state.ludo.saboteurPositions).toHaveLength(3);
  });
});
