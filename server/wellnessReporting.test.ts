import { describe, expect, it } from "vitest";
import { generateWellnessReport, getRegisteredFeedbackLibrarySize, getVariedFeedback } from "@shared/wellnessReporting";

describe("Wellness and Cognitive Reporting", () => {
  it("exceeds the 275 unique communication variations requirement", () => {
    expect(getRegisteredFeedbackLibrarySize()).toBeGreaterThanOrEqual(275);
  });

  it("generates a privacy-safe wellness report with estimated metrics and disclaimers", () => {
    const report = generateWellnessReport("today", 12, 4.5, 3, 25);
    expect(report.completedDrills).toBe(12);
    expect(report.avgStreak).toBe(4.5);
    expect(report.peakLevel).toBe(3);
    expect(report.estimatedCaloriesKcal).toBeGreaterThan(0);
    expect(report.focusMinutes).toBeGreaterThan(0);
    expect(report.mentalBenefits.focusEnhancement).toBeTruthy();
    expect(report.mentalBenefits.stressManagement).toBeTruthy();
    expect(report.tailoredFeedback).toBeTruthy();
    expect(report.disclaimer).toContain("informational engagement");
  });

  it("produces varied feedback for different seeds", () => {
    const fb1 = getVariedFeedback(10, "session");
    const fb2 = getVariedFeedback(99, "session");
    expect(fb1).not.toBe(fb2);
  });
});
