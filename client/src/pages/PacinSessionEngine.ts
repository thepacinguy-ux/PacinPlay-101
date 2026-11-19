// PacinSessionEngine.ts — Shared engine for Hip-Hop, R&B, Reggae, Dancehall, Soca, Calypso, House, Trance, EDM, Pop
export type Genre = 'hiphop' | 'rnb' | 'reggae' | 'dancehall' | 'soca' | 'calypso' | 'house' | 'trance' | 'edm' | 'pop';
export type RecordMode = 'overdub' | 'replace';
export type QuantizeGrid = 1 | 0.5 | 0.25 | 0.125; // 1/4, 1/8, 1/16, 1/32 — NOTE: 1/16 NOTE, not 1/16 measure

export interface MidiNote {
  id: string;
  trackId: string;
  midi: number; // 36 = Kick, 38 = Snare, 39 = Clap, 42 = Hat, etc — customizable mapping
  startTick: number; // ticks, NOT seconds. 480 ticks = 1 beat
  durationTicks: number;
  velocity: number; // 0-127
  originalTick?: number; // for non-destructive quantize restore
  passId: number;
  takeId: string;
}

export interface Track {
  id: string;
  name: string;
  type: 'drums' | 'bass' | 'chords' | 'melody' | 'audio' | 'other';
  color: string;
  armed: boolean;
  muted: boolean;
  solo: boolean;
  kit: string;
  volume: number;
  pan: number;
}

export interface Project {
  bpm: number;
  timeSig: [number, number];
  swing: number; // 0-0.3
  loopStartBar: number;
  loopEndBar: number; // e.g. 1-8
  loopEnabled: boolean;
  notes: MidiNote[];
  tracks: Track[];
  currentPass: number;
  takes: { id: string; pass: number; noteIds: string[]; createdAt: number }[];
}

export const TICKS_PER_BEAT = 480;
export const BEATS_PER_BAR = 4;

export function barToTick(bar: number) { return (bar - 1) * BEATS_PER_BAR * TICKS_PER_BEAT; }
export function tickToBar(tick: number) { return Math.floor(tick / (BEATS_PER_BAR * TICKS_PER_BEAT)) + 1; }

// Quantize — NON-DESTRUCTIVE. Keeps originalTick so you can restore human feel
export function quantizeNotes(notes: MidiNote[], grid: QuantizeGrid, strength: number, swing = 0): MidiNote[] {
  const gridTicks = grid * TICKS_PER_BEAT;
  return notes.map(n => {
    const orig = n.originalTick ?? n.startTick;
    let snapped = Math.round(orig / gridTicks) * gridTicks;
    // Swing: push every other 16th late
    const isOff16th = Math.round(orig / (TICKS_PER_BEAT * 0.25)) % 2 === 1;
    if (isOff16th) snapped += swing * TICKS_PER_BEAT * 0.25;
    const newTick = orig + (snapped - orig) * strength;
    return { ...n, originalTick: orig, startTick: Math.round(newTick) };
  });
}

export function unquantizeNotes(notes: MidiNote[]): MidiNote[] {
  return notes.map(n => n.originalTick !== undefined ? { ...n, startTick: n.originalTick } : n);
}

// Loop wrap: when playhead hits loopEnd, wrap to loopStart — recording continues
export function wrapTick(tick: number, loopStartBar: number, loopEndBar: number): number {
  const start = barToTick(loopStartBar);
  const end = barToTick(loopEndBar + 1);
  if (tick >= end) return start + (tick - end) % (end - start);
  if (tick < start) return start;
  return tick;
}

// Latency compensation: input notes land where musician intended
export function applyLatencyComp(tick: number, latencyMs: number, bpm: number): number {
  const ticksPerMs = (TICKS_PER_BEAT * bpm / 60) / 1000;
  return Math.max(0, tick - latencyMs * ticksPerMs);
}
