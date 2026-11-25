import { describe, expect, it } from "vitest";
import { LETTER_DATA, getCursiveLetterData } from "./cursiveLetterData";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".split("");

describe("Cursive runtime identity catalogue", () => {
  it("contains exactly one identity entry for every upper/lowercase letter", () => {
    expect(Object.keys(LETTER_DATA).sort()).toEqual(LETTERS.slice().sort());
    for (const letter of LETTERS) {
      const data = getCursiveLetterData(letter);
      expect(data.key).toBe(letter);
      expect(data.ghostKey).toBe(letter);
      expect("centerline" in data).toBe(false);
    }
  });

  it("does not alias letter identity", () => {
    expect(getCursiveLetterData("J").key).toBe("J");
    expect(getCursiveLetterData("R").key).toBe("R");
    expect(getCursiveLetterData("j").key).toBe("j");
  });
});
