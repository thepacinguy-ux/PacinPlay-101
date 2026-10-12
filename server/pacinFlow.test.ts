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

  it("implements the 4-7-8 drill and cleans up interval, oscillator, and wake-lock resources", () => {
    expect(pageSource).toContain('calm: { label: "Calm 4-7-8", goal: "Wind-down"');
    expect(pageSource).toContain("return () => window.clearInterval(interval)");
    expect(pageSource).toContain("void audioContextRef.current?.close()");
    expect(pageSource).toContain("void wakeLockRef.current?.release()");
  });

  it("uses a global sound gate and a bounded 528Hz Mind Cleanse tone", () => {
    expect(pageSource).toContain("if (isCleansing || !soundEnabled");
    expect(pageSource).toContain("oscillator.frequency.setValueAtTime(528");
    expect(pageSource).toContain("oscillator.stop(start + 5)");
    expect(pageSource).toContain('icon: PACINFLOW_LOGO');
  });

  it("integrates the supplied v3 breathing-flow controls", () => {
    expect(pageSource).toContain("export const FLOW_DRILLS");
    expect(pageSource).toContain('Calm 4-7-8');
    expect(pageSource).toContain('Build 4-4-4-4 Box');
    expect(pageSource).toContain('export const FLOW_SOUNDS');
    expect(pageSource).toContain('export const FLOW_VOICES');
    expect(pageSource).toContain('navigator.wakeLock.request("screen")');
    expect(pageSource).toContain("speechSynthesis.speak");
    expect(pageSource).toContain('MODULATED SOUND · SOFT VOICE · HAPTICS · NOT MEDICAL');
    expect(pageSource).not.toMatch(/GHOST REMOVED|\bghost\b/i);
  });

  it("uses the supplied PacinFlow artwork and v4.2 focus-stage controls", () => {
    const constants = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");
    expect(constants).toContain("102532_2323df10.jpg");
    expect(constants).toContain("export const PACINFLOW_FOCUS_ART = PACINFLOW_LOGO");
    expect(constants).toContain("PACINFLOW_TASK_LOCKED_ART");
    expect(constants).toContain("PACINFLOW_YOGA_LOCKED_ART");
    expect(pageSource).toContain("PacinFlow · Fixed v4.2");
    expect(pageSource).toContain("hapticsOn");
    expect(pageSource).toContain("startModulatedAudio");
    expect(pageSource).toContain("pacinflow-focus-core");
    expect(pageSource).toContain("pacinflow-petal");
    expect(pageSource).toContain("MODULATED SOUND");
  });

  it("integrates the v4.2 fixed transparent-stage behavior", () => {
    expect(pageSource).toContain("PacinFlow · Fixed v4.2");
    expect(pageSource).toContain("pacinflow-ring ring-three");
    expect(pageSource).toContain("const pulseDevice");
    expect(pageSource).toContain("const toggleWakeLock");
    expect(pageSource).toContain("Deep Commander · Optimus Soft");
    expect(pageSource).toContain("Screen awake");
    expect(pageSource).toContain("transparent-stage presentation");
    expect(pageSource).toContain("src={FLOW_MODE_ART[mode]}");
    expect(pageSource).toContain("FLOW_MODE_LOCKED_ART");
    expect(pageSource).toContain("pacinflow-mode-tabs");
  });

  it("keeps the RyGon focus image transparent and separate from the home shield", () => {
    const css = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(css).toContain(".pacinflow-focus-core{background:transparent!important");
    expect(css).toContain(".pacinflow-focus-core .pacinflow-rygon");
  });
});
