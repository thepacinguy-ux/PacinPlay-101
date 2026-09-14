import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pageSource = readFileSync(new URL("../client/src/pages/PacinFlow.tsx", import.meta.url), "utf8");

describe("PacinFlow module contract", () => {
  it("exposes the three supplied flow modes and tier gates", () => {
    expect(pageSource).toContain('type FlowMode = "breath" | "task" | "yoga"');
    expect(pageSource).toContain('const MODES: FlowMode[] = ["breath", "task", "yoga"]');
    expect(pageSource).toContain('mode === "breath" || tier === "gold" || (tier === "silver" && mode === "task")');
    expect(pageSource).toContain("LOCKED");
  });

  it("implements the 4-7-8 breath cycle and cleans up timers/audio", () => {
    expect(pageSource).toContain('const phaseDuration: Record<BreathPhase, number> = { in: 4000, hold: 7000, out: 8000 }');
    expect(pageSource).toContain("return () => window.clearTimeout(timeout)");
    expect(pageSource).toContain("return () => window.clearInterval(interval)");
    expect(pageSource).toContain("void audioContextRef.current?.close()");
  });

  it("uses a global sound gate and a bounded 528Hz Mind Cleanse tone", () => {
    expect(pageSource).toContain("if (isCleansing || !soundEnabled");
    expect(pageSource).toContain("oscillator.frequency.setValueAtTime(528");
    expect(pageSource).toContain("oscillator.stop(start + 5)");
    expect(pageSource).toContain('icon: PACINFLOW_LOGO');
  });
});
