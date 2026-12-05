export type StylusCalibration = { ox: number; oy: number; scale: number };

export const STYLUS_CALIBRATION_KEY = "pacinplay:stylus-alignment";
export const DEFAULT_STYLUS_CALIBRATION: StylusCalibration = { ox: 0, oy: 0, scale: 100 };

export function readStylusCalibration(): StylusCalibration {
  if (typeof window === "undefined") return DEFAULT_STYLUS_CALIBRATION;
  try {
    const value = JSON.parse(window.localStorage.getItem(STYLUS_CALIBRATION_KEY) || "null") as Partial<StylusCalibration> | null;
    return {
      ox: Number.isFinite(value?.ox) ? Number(value?.ox) : 0,
      oy: Number.isFinite(value?.oy) ? Number(value?.oy) : 0,
      scale: Number.isFinite(value?.scale) ? Number(value?.scale) : 100,
    };
  } catch {
    return DEFAULT_STYLUS_CALIBRATION;
  }
}

export function writeStylusCalibration(value: StylusCalibration) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STYLUS_CALIBRATION_KEY, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("pacinplay:alignment-change", { detail: value }));
}

export function resetStylusCalibration() {
  writeStylusCalibration(DEFAULT_STYLUS_CALIBRATION);
}

/** Convert a canonical calibration offset (800×520 space) into a module's canvas space. */
export function applyStylusCalibration(x: number, y: number, width: number, height: number, calibration = readStylusCalibration()) {
  const scale = calibration.scale / 100;
  return {
    x: (x - width / 2) * scale + width / 2 + calibration.ox * (width / 800),
    y: (y - height / 2) * scale + height / 2 + calibration.oy * (height / 520),
  };
}
