export type Wavelength = {
  nm: number;
  name: string;
  color: string;
  hex: string;
  target: string;
  mechanism: string;
  penetration: string;
  eyeSafe: boolean;
  maxIntensity: number;
};

export const PBM_LIBRARY: Wavelength[] = [
  { nm: 630, name: "630nm Visible Red", color: "red", hex: "#FF1A1A", target: "Skin surface / collagen", mechanism: "Cytochrome c oxidase", penetration: "0-2mm", eyeSafe: true, maxIntensity: 50 },
  { nm: 670, name: "670nm Deep Red - Eye Recharge", color: "deep-red", hex: "#CC0000", target: "Ocular / mitochondria", mechanism: "ATP production / photoreceptor recovery", penetration: "5-10mm", eyeSafe: true, maxIntensity: 50 },
  { nm: 810, name: "810nm Near-Infrared", color: "nir-1", hex: "#8A0000", target: "Deep tissue / brain", mechanism: "Neuroprotection", penetration: "10-20mm", eyeSafe: false, maxIntensity: 100 },
  { nm: 850, name: "850nm Near-Infrared II", color: "nir-2", hex: "#5A0000", target: "Muscle / joint", mechanism: "Anti-inflammatory", penetration: "15-30mm", eyeSafe: false, maxIntensity: 100 },
];

export type SessionPreset = {
  id: string;
  label: string;
  wavelength: number;
  mode: "still" | "sphere" | "pulse";
  intensity: 1 | 2 | 3;
  durationSec: number;
  pulseHz: number;
  description: string;
};

export const SESSION_PRESETS: SessionPreset[] = [
  { id: "eye-recharge-quick", label: "Eye Recharge - Quick (3m)", wavelength: 670, mode: "pulse", intensity: 1, durationSec: 180, pulseHz: 0.25, description: "Gentle deep-red visual pacing" },
  { id: "eye-recharge-deep", label: "Eye Recharge - Deep (6m)", wavelength: 670, mode: "sphere", intensity: 2, durationSec: 360, pulseHz: 0.15, description: "Full 670nm sphere breathing" },
  { id: "focus-prime", label: "Focus Prime - Task Mode", wavelength: 630, mode: "still", intensity: 2, durationSec: 300, pulseHz: 0, description: "A steady visual focus companion" },
  { id: "recovery-flow", label: "Recovery Flow - Post Yoga", wavelength: 850, mode: "pulse", intensity: 3, durationSec: 600, pulseHz: 0.1, description: "Deep NIR visual recovery reference" },
  { id: "operator-sync", label: "Operator Sync - 4-7-8 Breath", wavelength: 670, mode: "sphere", intensity: 2, durationSec: 240, pulseHz: 0.125, description: "Visual pacing synced to breath" },
];
