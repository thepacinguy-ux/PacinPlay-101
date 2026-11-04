import { describe, expect, it } from "vitest";
import { actJack, buildJackShoe, claimJackSeat, dealJack, handValue, JACK_RULES, startPacinJack } from "@shared/pacinJack";

describe("PacinJack simulated play engine", () => {
  it("keeps all play within chips and exposes the six rulesets", () => {
    expect(Object.keys(JACK_RULES)).toHaveLength(6);
    expect(Object.values(JACK_RULES).every((rules) => rules.blackjackPayout > 0)).toBe(true);
    const state = startPacinJack();
    expect(state.totalChips).toBe(1000);
    expect(state.rules.id).toBe("classic");
    expect(state.seats).toHaveLength(7);
  });

  it("supports casino seven seats and home 3/5/7/9 seat configurations", () => {
    expect(startPacinJack({ mode: "casino", seatCount: 3 }).seatCount).toBe(7);
    for (const seatCount of [3, 5, 7, 9] as const) expect(startPacinJack({ mode: "home", seatCount }).seatCount).toBe(seatCount);
  });

  it("builds standard and Spanish shoes with deterministic card counts", () => {
    expect(buildJackShoe(JACK_RULES.classic).shoe).toHaveLength(312);
    expect(buildJackShoe(JACK_RULES.spanish21).shoe).toHaveLength(288);
    expect(buildJackShoe(JACK_RULES.classic).shoe.map((card) => card.id)).toEqual(buildJackShoe(JACK_RULES.classic).shoe.map((card) => card.id));
  });

  it("deals occupied seats and advances independent turns", () => {
    let state = startPacinJack({ mode: "home", seatCount: 3 });
    state = claimJackSeat(state, 0);
    state = claimJackSeat(state, 1, false, "Pip");
    state = dealJack(state);
    expect(state.phase).toBe("players");
    expect(state.seats[0].hands[0].cards).toHaveLength(2);
    expect(state.seats[1].hands[0].cards).toHaveLength(2);
    expect(state.activeSeat).toBe(0);
    state = actJack(state, 0, "stand");
    expect(state.activeSeat).toBe(1);
  });

  it("evaluates aces and blackjack correctly", () => {
    const state = startPacinJack();
    const cards = state.shoe.filter((card) => card.rank === "A").slice(0, 1).concat(state.shoe.filter((card) => card.rank === "K").slice(0, 1));
    expect(handValue(cards).blackjack).toBe(true);
    expect(handValue(cards).label).toBe("Blackjack!");
  });
});
