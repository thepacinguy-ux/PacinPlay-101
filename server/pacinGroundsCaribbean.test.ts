import { describe, expect, it } from "vitest";
import { advanceCricket, createCaribbeanState, playDominoTile, resolveCricket, rollLudo, startCaribbeanProtocol, startCricketDelivery, tickDomino } from "@shared/pacinGroundsCaribbean";

describe("PacinGrounds Caribbean Hub", () => {
  it("starts with shared capital and three available protocols", () => {
    const state = createCaribbeanState();
    expect(state.capital).toBe(50);
    expect(state.protocol).toBe("menu");
    expect(state.domino.hands).toHaveLength(3);
    expect(state.domino.hands[0]).toHaveLength(5);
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

  it("returns a matching domino result and times out safely", () => {
    const started = startCaribbeanProtocol(createCaribbeanState(), "domino");
    expect(playDominoTile(started, 0, 0, "left").capital).toBe(40);
    let state = started;
    for (let index = 0; index < 7; index += 1) state = tickDomino(state);
    expect(state.domino.outcome).toBe("failure");
    expect(state.capital).toBe(40);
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
