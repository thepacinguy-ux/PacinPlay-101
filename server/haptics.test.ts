import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const provider = readFileSync(resolve(root, "client/src/contexts/HapticsContext.tsx"), "utf8");
const dock = readFileSync(resolve(root, "client/src/components/SoundDock.tsx"), "utf8");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");
const manifest = readFileSync(resolve(root, "android/app/src/main/AndroidManifest.xml"), "utf8");

describe("shared Pacin haptics", () => {
  it("provides local preference persistence and safe vibration patterns", () => {
    expect(provider).toContain('pacin_haptics_enabled');
    expect(provider).toContain('navigator.vibrate');
    expect(provider).toContain('complete: [18, 34, 32, 46, 56]');
    expect(provider).toContain('progress: [10, 24, 10]');
    expect(provider).toContain('if (typeof navigator === "undefined"');
    expect(provider).toContain('from "@capacitor/haptics"');
    expect(provider).toContain("Capacitor.isNativePlatform()");
    expect(provider).toContain("NotificationType.Success");
    expect(provider).toContain('"pop"');
    expect(provider).toContain('"bounce"');
    expect(provider).toContain('"drum"');
    expect(provider).toContain('"wallHit"');
    expect(provider).toContain('"calmPulse"');
  });

  it("classifies gameplay actions by task intensity and observes completion states", () => {
    expect(provider).toContain('classifyAction');
    expect(provider).toContain('MutationObserver');
    expect(provider).toContain('grid secured');
    expect(provider).toContain('button,[role=\'button\'],canvas');
  });

  it("exposes a user-facing vibration off switch in the existing dock", () => {
    expect(dock).toContain('useHaptics');
    expect(dock).toContain('Turn vibrations off');
    expect(dock).toContain('Vibration Off');
    expect(dock).toContain('data-no-haptics="true"');
  });

  it("mounts haptics around every routed module", () => {
    expect(app).toContain('import { HapticsProvider }');
    expect(app).toContain('<HapticsProvider>');
    expect(app).toContain('</HapticsProvider>');
    expect(manifest).toContain('android.permission.VIBRATE');
  });
});
