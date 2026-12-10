// PacinSession.tsx — Session UP with local file manager
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { PACINSESSION_LOGO } from "@/const";
import { pacinConfirm, pacinPrompt } from "@/components/PacinModal";
import {
  MidiNote,
  SavedProject,
  TICKS_PER_BEAT,
  barToTick,
  saveProjectLocal,
  loadAllProjectsLocal,
  loadProjectLocal,
  deleteProjectLocal,
} from "./PacinSessionLoopEngine";

type Note = MidiNote;
type Project = SavedProject;
type Track = { id: string; name: string; color: string; muted: boolean };

type GenreId = "hiphop" | "reggae" | "dancehall" | "soca" | "edm";

// ============ 1. GENRE PROFILES — Technical Spec, From Your Brief ============
type GenreProfile = {
  label: string;
  emoji: string;
  bpm: number;
  swing: number; // swing 0-0.3, 0.18 = Boom-Bap 18%
  desc: string;
  kick: {
    f0: number;
    f1: number;
    dur: number;
    gain: number;
    click: number;
    desc: string;
  };
  snare: {
    type: "snare+clap" | "rim" | "rim-snare" | "snare+carnival" | "stadium";
    noiseFreq: number;
    dur: number;
    gain: number;
    reverb: number;
    desc: string;
  };
  hat: {
    dur: number;
    gain: number;
    freq: number;
    pattern: "tight" | "offbeat" | "16th" | "carnival" | "offbeat-8th";
    desc: string;
  };
  perc: { label: string; midi: number; desc: string };
  synth: {
    wave: OscillatorType;
    wave2: OscillatorType;
    filter: number;
    filterEnd: number;
    attack: number;
    release: number;
    detune: number;
    tremolo: number;
    chorus: number;
    sidechain: boolean;
    desc: string;
  };
  groove: string;
};

const GENRES: Record<GenreId, GenreProfile> = {
  hiphop: {
    label: "Hip Hop",
    emoji: "🎤",
    bpm: 92,
    swing: 0.18,
    desc: "Boom-Bap swing 18%. Deep 808, snare+clap, tight hats.",
    kick: {
      f0: 150,
      f1: 40,
      dur: 0.45,
      gain: 1.0,
      click: 0.35,
      desc: "Deep 808 — 150Hz → 40Hz + click",
    },
    snare: {
      type: "snare+clap",
      noiseFreq: 1800,
      dur: 0.18,
      gain: 0.8,
      reverb: 0.25,
      desc: "Crisp snare + snappy clap, tight decay",
    },
    hat: {
      dur: 0.06,
      gain: 0.6,
      freq: 8000,
      pattern: "tight",
      desc: "Tight 808 closed hats, short decay",
    },
    perc: { label: "Rim / Shaker", midi: 37, desc: "Wooden rimshot / shaker" },
    synth: {
      wave: "sine",
      wave2: "sawtooth",
      filter: 1200,
      filterEnd: 400,
      attack: 0.02,
      release: 0.45,
      detune: 2,
      tremolo: 0,
      chorus: 0.2,
      sidechain: false,
      desc: "Warm sine sub + low-pass saw. Minor scales, rich chords.",
    },
    groove: "Swing 18% • Boom-Bap • Unquantize allowed",
  },
  reggae: {
    label: "Reggae",
    emoji: "🌴",
    bpm: 74,
    swing: 0.08,
    desc: "One-Drop. Kick on beat 3. Wooden rim. Off-beat hats. Space.",
    kick: {
      f0: 110,
      f1: 45,
      dur: 0.55,
      gain: 0.95,
      click: 0.1,
      desc: "Deep resonant One-Drop kick — beat 3",
    },
    snare: {
      type: "rim",
      noiseFreq: 2200,
      dur: 0.12,
      gain: 0.6,
      reverb: 0.15,
      desc: "Wooden rimshot, woody resonance",
    },
    hat: {
      dur: 0.12,
      gain: 0.45,
      freq: 7000,
      pattern: "offbeat",
      desc: "Off-beat hats + spacious shaker",
    },
    perc: { label: "Shaker", midi: 70, desc: "Spacious shaker" },
    synth: {
      wave: "triangle",
      wave2: "sine",
      filter: 1800,
      filterEnd: 900,
      attack: 0.03,
      release: 0.55,
      detune: 0,
      tremolo: 0.35,
      chorus: 0.4,
      sidechain: false,
      desc: "Mellow organ / e-piano + tremolo/chorus. Off-beat stabs.",
    },
    groove: "One-Drop • Gaps on downbeats • Off-beat stabs",
  },
  dancehall: {
    label: "Dancehall",
    emoji: "🔥",
    bpm: 100,
    swing: 0.12,
    desc: "High-energy. Punchy knock kick. Piercing rim. 16th hats.",
    kick: {
      f0: 140,
      f1: 50,
      dur: 0.32,
      gain: 1.0,
      click: 0.5,
      desc: "Punchy electronic kick + acoustic knock",
    },
    snare: {
      type: "rim-snare",
      noiseFreq: 3200,
      dur: 0.14,
      gain: 0.9,
      reverb: 0.2,
      desc: "Piercing rim/snare hybrid, snappy high-end",
    },
    hat: {
      dur: 0.05,
      gain: 0.65,
      freq: 9000,
      pattern: "16th",
      desc: "Rapid syncopated 16th hats + woodblock",
    },
    perc: {
      label: "Cowbell / Woodblock",
      midi: 49,
      desc: "Digital woodblock + cowbell fills",
    },
    synth: {
      wave: "square",
      wave2: "square",
      filter: 2800,
      filterEnd: 800,
      attack: 0.005,
      release: 0.18,
      detune: 4,
      tremolo: 0,
      chorus: 0,
      sidechain: false,
      desc: "Aggressive square stabs. Fast attack, short release. Riddim brass/pluck.",
    },
    groove: "Syncopated pauses • Riddim bounce • Fills on demand",
  },
  soca: {
    label: "Soca",
    emoji: "🎉",
    bpm: 128,
    swing: 0.05,
    desc: "Carnival. Four-on-floor. Iron / cowbell drives.",
    kick: {
      f0: 130,
      f1: 45,
      dur: 0.35,
      gain: 1.0,
      click: 0.3,
      desc: "Driving four-on-floor hybrid kick",
    },
    snare: {
      type: "snare+carnival",
      noiseFreq: 2500,
      dur: 0.16,
      gain: 0.85,
      reverb: 0.2,
      desc: "Bright cutting snare + carnival percussion",
    },
    hat: {
      dur: 0.07,
      gain: 0.6,
      freq: 8500,
      pattern: "carnival",
      desc: "Shakers + agogo bells",
    },
    perc: {
      label: "Iron / Agogo",
      midi: 72,
      desc: "Ringing iron / cowbell, agogo",
    },
    synth: {
      wave: "sawtooth",
      wave2: "sawtooth",
      filter: 3500,
      filterEnd: 1200,
      attack: 0.01,
      release: 0.35,
      detune: 8,
      chorus: 0.3,
      tremolo: 0,
      sidechain: false,
      desc: "Bright brass stabs, high-octave leads. Cuts through percussion.",
    },
    groove: "Four-on-floor • Carnival wall • Scale complexity 1-5",
  },
  edm: {
    label: "EDM",
    emoji: "⚡",
    bpm: 128,
    swing: 0.0,
    desc: "Strict four-on-floor. Stadium clap. Supersaw.",
    kick: {
      f0: 160,
      f1: 35,
      dur: 0.5,
      gain: 1.1,
      click: 0.4,
      desc: "Heavy compressed punch + sub tail",
    },
    snare: {
      type: "stadium",
      noiseFreq: 4500,
      dur: 0.35,
      gain: 0.95,
      reverb: 0.6,
      desc: "Massive stadium snare/clap + white-noise sweep",
    },
    hat: {
      dur: 0.08,
      gain: 0.6,
      freq: 9500,
      pattern: "offbeat-8th",
      desc: "Crisp open/closed on every off-beat",
    },
    perc: {
      label: "Riser / Sweep",
      midi: 73,
      desc: "Riser / faller + noise sweep",
    },
    synth: {
      wave: "sawtooth",
      wave2: "sawtooth",
      filter: 4200,
      filterEnd: 600,
      attack: 0.005,
      release: 0.5,
      detune: 12,
      tremolo: 0,
      chorus: 0.5,
      sidechain: true,
      desc: "Supersaw + filter sweep + sidechain pump. Arp ready.",
    },
    groove: "Strict 4/4 • Sidechain pump • Build / Drop",
  },
};

// ============ 2. SOUND ENGINE — Re-voiced by Genre ============
function playKick(
  ctx: AudioContext,
  out: GainNode,
  p: GenreProfile,
  vel: number
) {
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(p.kick.f0, t);
  o.frequency.exponentialRampToValueAtTime(
    Math.max(20, p.kick.f1),
    t + p.kick.dur
  );
  g.gain.setValueAtTime(p.kick.gain * (vel / 127), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + p.kick.dur);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + p.kick.dur + 0.02);
  // Transient click — Hip Hop / Dancehall / EDM need it
  if (p.kick.click > 0.05) {
    const len = Math.floor(ctx.sampleRate * 0.02);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++)
      ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource();
    s.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 3000;
    const gg = ctx.createGain();
    gg.gain.value = p.kick.click * (vel / 127);
    s.connect(f);
    f.connect(gg);
    gg.connect(out);
    s.start(t);
  }
}
function playSnare(
  ctx: AudioContext,
  out: GainNode,
  p: GenreProfile,
  vel: number
) {
  const t = ctx.currentTime;
  const v = vel / 127;
  // Body
  if (p.snare.type === "rim") {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(1800, t);
    o.frequency.exponentialRampToValueAtTime(800, t + 0.08);
    g.gain.setValueAtTime(0.5 * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + 0.1);
  } else {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(120, t + p.snare.dur);
    g.gain.setValueAtTime(0.5 * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + p.snare.dur);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + p.snare.dur + 0.02);
  }
  // Noise — clap / crack / stadium
  const dur = p.snare.type === "stadium" ? 0.35 : p.snare.dur;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource();
  s.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = p.snare.noiseFreq;
  f.Q.value = 1.2;
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(p.snare.gain * v, t);
  g2.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f);
  f.connect(g2);
  g2.connect(out);
  s.start(t);
  // Reverb tail — simple feedback delay as cheap reverb
  if (p.snare.reverb > 0.2) {
    const d = ctx.createDelay();
    d.delayTime.value = 0.12;
    const fb = ctx.createGain();
    fb.gain.value = p.snare.reverb * 0.5;
    const wet = ctx.createGain();
    wet.gain.value = p.snare.reverb;
    s.connect(d);
    d.connect(fb);
    fb.connect(d);
    d.connect(wet);
    wet.connect(out);
  }
  // Clap layer for Hip Hop / EDM
  if (p.snare.type === "snare+clap" || p.snare.type === "stadium") {
    for (let i = 0; i < 3; i++) {
      const ct = t + i * 0.02;
      const clen = Math.floor(ctx.sampleRate * 0.03);
      const cbuf = ctx.createBuffer(1, clen, ctx.sampleRate);
      const cch = cbuf.getChannelData(0);
      for (let j = 0; j < clen; j++) cch[j] = Math.random() * 2 - 1;
      const cs = ctx.createBufferSource();
      cs.buffer = cbuf;
      const cf = ctx.createBiquadFilter();
      cf.type = "bandpass";
      cf.frequency.value = 1200;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.4 * v, ct);
      cg.gain.exponentialRampToValueAtTime(0.001, ct + 0.03);
      cs.connect(cf);
      cf.connect(cg);
      cg.connect(out);
      cs.start(ct);
    }
  }
}
function playHat(
  ctx: AudioContext,
  out: GainNode,
  p: GenreProfile,
  vel: number,
  open: boolean
) {
  const t = ctx.currentTime;
  const dur = open ? p.hat.dur * 3 : p.hat.dur;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource();
  s.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = p.hat.freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(p.hat.gain * (vel / 127), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f);
  f.connect(g);
  g.connect(out);
  s.start(t);
}
function playPerc(
  ctx: AudioContext,
  out: GainNode,
  p: GenreProfile,
  midi: number,
  vel: number
) {
  const t = ctx.currentTime;
  const v = vel / 127;
  // Iron / Cowbell / Woodblock / Agogo — tuned metal
  const freqs: Record<number, number> = {
    49: 800,
    72: 1200,
    73: 600,
    70: 5000,
    37: 1800,
  };
  const f0 = freqs[midi] || 1000;
  const o = ctx.createOscillator();
  o.type = "square";
  o.frequency.value = f0;
  const o2 = ctx.createOscillator();
  o2.type = "sine";
  o2.frequency.value = f0 * 1.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.5 * v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  o.connect(g);
  o2.connect(g);
  g.connect(out);
  o.start(t);
  o2.start(t);
  o.stop(t + 0.26);
  o2.stop(t + 0.26);
}
function playSynthNote(
  ctx: AudioContext,
  out: GainNode,
  p: GenreProfile,
  midi: number,
  vel: number,
  waveOverride?: OscillatorType
) {
  const t = ctx.currentTime;
  const v = vel / 127;
  const freq = 440 * Math.pow(2, (midi - 69) / 12);
  const wave = waveOverride || p.synth.wave;
  const o1 = ctx.createOscillator();
  o1.type = wave;
  o1.frequency.value = freq;
  const o2 = ctx.createOscillator();
  o2.type = p.synth.wave2;
  o2.frequency.value = freq;
  o2.detune.value = p.synth.detune;
  const o3 = ctx.createOscillator();
  o3.type = wave;
  o3.frequency.value = freq;
  o3.detune.value = -p.synth.detune; // Supersaw width for EDM / Soca
  const f = ctx.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.setValueAtTime(p.synth.filter, t);
  f.frequency.exponentialRampToValueAtTime(
    Math.max(200, p.synth.filterEnd),
    t + p.synth.release
  );
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(
    0.5 * v,
    t + Math.max(0.005, p.synth.attack)
  );
  g.gain.exponentialRampToValueAtTime(0.0001, t + p.synth.release + 0.05);
  // Tremolo for Reggae organ
  if (p.synth.tremolo > 0) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5;
    const lfoG = ctx.createGain();
    lfoG.gain.value = p.synth.tremolo * 0.3;
    lfo.connect(lfoG);
    lfoG.connect(g.gain);
    lfo.start(t);
    lfo.stop(t + p.synth.release + 0.1);
  }
  // Sidechain pump for EDM — duck on beat
  if (p.synth.sidechain) {
    g.gain.setValueAtTime(0.15 * v, t);
    g.gain.exponentialRampToValueAtTime(0.5 * v, t + 0.12);
  }
  // Chorus — simple detuned copy
  o1.connect(f);
  o2.connect(f);
  if (p.synth.chorus > 0.2) o3.connect(f);
  f.connect(g);
  g.connect(out);
  o1.start(t);
  o2.start(t);
  o3.start(t);
  o1.stop(t + p.synth.release + 0.1);
  o2.stop(t + p.synth.release + 0.1);
  o3.stop(t + p.synth.release + 0.1);
}

function playPadSound(
  ctx: AudioContext,
  p: GenreProfile,
  pad: string,
  vel: number,
  synthWaveOverride?: OscillatorType
) {
  const out = ctx.createGain();
  out.gain.value = 1;
  out.connect(ctx.destination);
  if (pad === "kick") playKick(ctx, out, p, vel);
  else if (pad === "snare") playSnare(ctx, out, p, vel);
  else if (pad === "hat") playHat(ctx, out, p, vel, false);
  else if (pad === "openhat") playHat(ctx, out, p, vel, true);
  else if (pad === "perc") playPerc(ctx, out, p, 49, vel);
  else if (pad === "iron") playPerc(ctx, out, p, 72, vel);
  else if (pad === "riser") {
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(200, t);
    o.frequency.exponentialRampToValueAtTime(2000, t + 0.8);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.3 * (vel / 127), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + 0.82);
  } else playSnare(ctx, out, p, vel);
}

// ============ 2. SOUND (kept simple) ============
function playSound(
  ctx: AudioContext,
  midi: number,
  vel: number,
  type: "drum" | "synth" = "drum",
  wave: OscillatorType = "sawtooth"
) {
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.value = vel / 127;
  out.connect(ctx.destination);
  if (type === "synth") {
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const o1 = ctx.createOscillator();
    o1.type = wave;
    o1.frequency.value = freq;
    const o2 = ctx.createOscillator();
    o2.type = wave;
    o2.frequency.value = freq * 1.003;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(3000, t);
    f.frequency.exponentialRampToValueAtTime(400, t + 0.45);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o1.connect(f);
    o2.connect(f);
    f.connect(g);
    g.connect(out);
    o1.start(t);
    o2.start(t);
    o1.stop(t + 0.55);
    o2.stop(t + 0.55);
    return;
  }
  const osc = (
    ot: OscillatorType,
    f0: number,
    f1: number,
    d: number,
    g0: number
  ) => {
    const o = ctx.createOscillator();
    const gg = ctx.createGain();
    o.type = ot;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    gg.gain.setValueAtTime(g0, t);
    gg.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(gg);
    gg.connect(out);
    o.start(t);
    o.stop(t + d + 0.02);
  };
  const noise = (d: number, g0: number, fq: number) => {
    const len = Math.floor(ctx.sampleRate * d);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource();
    s.buffer = buf;
    const fl = ctx.createBiquadFilter();
    fl.type = "bandpass";
    fl.frequency.value = fq;
    const gg = ctx.createGain();
    gg.gain.setValueAtTime(g0, t);
    gg.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(fl);
    fl.connect(gg);
    gg.connect(out);
    s.start(t);
  };
  if (midi === 36) osc("sine", 150, 40, 0.45, 1.0);
  else if (midi === 38) {
    osc("triangle", 190, 120, 0.12, 0.5);
    noise(0.18, 0.8, 1800);
  } else if (midi === 39) {
    noise(0.22, 0.4, 1000);
    noise(0.12, 0.5, 1200);
  } else if (midi === 42) noise(0.06, 0.6, 8000);
  else if (midi === 46) noise(0.35, 0.5, 7500);
  else osc("sine", 200, 100, 0.2, 0.6);
}

// ============ 3. MAIN ============
export default function PacinSession() {
  const [, navigate] = useLocation();
  // Session state
  const [genre, setGenre] = useState<GenreId>("dancehall");
  const [swing, setSwing] = useState(GENRES.dancehall.swing);
  const [velocity, setVelocity] = useState(95);
  const [filterCutoff, setFilterCutoff] = useState(100);
  const [synthWaveOverride, setSynthWaveOverride] =
    useState<OscillatorType | null>(null);
  const [bpm, setBpm] = useState(GENRES.dancehall.bpm);
  const [loopStart, setLoopStart] = useState(1);
  const [loopEnd, setLoopEnd] = useState(4);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tracks, setTracks] = useState<Track[]>([
    { id: "drums", name: "Drums", color: "#FF2D55", muted: false },
    { id: "bass", name: "Bass 808", color: "#FF9500", muted: false },
    { id: "chords", name: "Chords", color: "#34C759", muted: false },
    { id: "melody", name: "Melody", color: "#32ADE6", muted: false },
  ]);
  const [pass, setPass] = useState(1);
  const [currentTick, setCurrentTick] = useState(0);
  const [activeTrack, setActiveTrack] = useState("Drums");
  const [showTracks, setShowTracks] = useState(true);
  const [stylePack, setStylePack] = useState("Dancehall");
  const [showStyles, setShowStyles] = useState(true);
  const [synthPreset, setSynthPreset] = useState("pluck");
  const [synthOctave, setSynthOctave] = useState(4);
  const [synthWave, setSynthWave] = useState<OscillatorType>("sawtooth");
  const [activeMidi, setActiveMidi] = useState<number | null>(null);
  const [quantize, setQuantize] = useState(true);

  const profile = GENRES[genre];
  const changeGenre = (next: GenreId) => {
    setGenre(next);
    setBpm(GENRES[next].bpm);
    setSwing(GENRES[next].swing);
    setSynthWaveOverride(null);
    setIsDirty(true);
  };

  // ============ FILE MANAGER STATE — THIS IS NEW ============
  const [currentFileId, setCurrentFileId] = useState<string | null>(null);
  const [currentFileTitle, setCurrentFileTitle] = useState("Untitled Beat");
  const [isDirty, setIsDirty] = useState(false); // true = changed since last save, show orange dot
  const [savedList, setSavedList] = useState<Project[]>(() =>
    loadAllProjectsLocal()
  );
  const [showFiles, setShowFiles] = useState(false);
  const [showSaveAs, setShowSaveAs] = useState(false);
  const [showNewConfirm, setShowNewConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null
  );
  const [saveAsTitle, setSaveAsTitle] = useState("");
  const [search, setSearch] = useState("");
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [toast, setToast] = useState("");

  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<any>(null);
  const nextTimeRef = useRef(0);
  const nextTickRef = useRef(0);
  const notesRef = useRef(notes);
  notesRef.current = notes;

  const getCtx = () => {
    if (!ctxRef.current)
      ctxRef.current = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  };

  // Mark dirty when you change anything
  const markDirty = () => setIsDirty(true);
  useEffect(() => {
    if (notes.length > 0) setIsDirty(true);
  }, [notes]);
  // Note: we track dirty via notes/bpm/etc — simplest: any tap marks dirty

  const playGenreMidi = (
    ctx: AudioContext,
    midi: number,
    vel: number,
    track: string
  ) => {
    const out = ctx.createGain();
    out.gain.value = 1;
    out.connect(ctx.destination);
    const isSynth =
      [
        "bass",
        "bass 808",
        "chords",
        "melody",
        "synth",
        "lead",
        "pad",
        "pluck",
      ].some(name => track.toLowerCase().includes(name)) || midi > 50;
    if (isSynth) {
      const tuned = {
        ...profile,
        synth: {
          ...profile.synth,
          filter: profile.synth.filter * (filterCutoff / 100),
        },
      };
      playSynthNote(ctx, out, tuned, midi, vel, synthWaveOverride || undefined);
      return;
    }
    const pad =
      midi === 36
        ? "kick"
        : midi === 38
          ? "snare"
          : midi === 42
            ? "hat"
            : midi === 46
              ? "openhat"
              : midi === 72 || midi === 73
                ? genre === "edm"
                  ? "riser"
                  : "iron"
                : "perc";
    playPadSound(ctx, profile, pad, vel);
  };

  // ============ LOOP SCHEDULER (clean, quantised) ============
  const scheduler = useCallback(() => {
    const ctx = getCtx();
    const sTick = barToTick(loopStart);
    const eTick = barToTick(loopEnd + 1);
    const secPerTick = 60 / bpm / TICKS_PER_BEAT;
    while (nextTimeRef.current < ctx.currentTime + 0.12) {
      const tickNow = nextTickRef.current;
      const tickNext = tickNow + 120;
      notesRef.current.forEach(n => {
        if (n.startTick >= tickNow && n.startTick < tickNext) {
          const track = tracks.find(
            t => t.id === n.trackId || t.name === n.trackId
          );
          if (track?.muted) return;
          const isOffBeat16th = Math.floor(n.startTick / 120) % 2 === 1;
          const swingDelay = isOffBeat16th
            ? swing * (60 / bpm) * 0.25 * 1000
            : 0;
          const delay =
            Math.max(
              0,
              (nextTimeRef.current +
                (n.startTick - tickNow) * secPerTick -
                ctx.currentTime) *
                1000
            ) + swingDelay;
          setTimeout(
            () => playGenreMidi(ctx, n.midi, n.velocity, n.trackId),
            delay
          );
        }
      });
      nextTimeRef.current += 120 * secPerTick;
      nextTickRef.current += 120;
      if (nextTickRef.current >= eTick) {
        nextTickRef.current = sTick + (nextTickRef.current - eTick);
        setPass(p => p + 1);
      }
      setCurrentTick(nextTickRef.current);
    }
  }, [
    bpm,
    loopStart,
    loopEnd,
    synthWave,
    tracks,
    profile,
    swing,
    filterCutoff,
    synthWaveOverride,
    genre,
  ]);

  useEffect(() => {
    if (!isPlaying) {
      clearInterval(timerRef.current);
      return;
    }
    const ctx = getCtx();
    nextTickRef.current = barToTick(loopStart);
    nextTimeRef.current = ctx.currentTime + 0.08;
    timerRef.current = setInterval(scheduler, 25);
    return () => clearInterval(timerRef.current);
  }, [isPlaying, scheduler, loopStart]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  // ============ FILE ACTIONS — NEW / SAVE / SAVE AS ============
  const saveCurrentProject = (id: string | undefined, title: string) => {
    const saved = saveProjectLocal({
      id,
      title,
      bpm,
      swing,
      loopStartBar: loopStart,
      loopEndBar: loopEnd,
      genre,
      notes,
      tracks,
      synthWave,
      synthOctave,
      synthPreset,
    } as any);
    setSavedList(loadAllProjectsLocal());
    setCurrentFileId(saved.id);
    setCurrentFileTitle(saved.title);
    setIsDirty(false);
    return saved;
  };

  const doNew = () => {
    if (isDirty) setShowNewConfirm(true);
    else createBlank();
  };
  const createBlank = () => {
    setIsPlaying(false);
    setIsRecording(false);
    setNotes([]);
    setPass(1);
    setCurrentTick(barToTick(1));
    setBpm(GENRES.dancehall.bpm);
    setGenre("dancehall");
    setSwing(GENRES.dancehall.swing);
    setSynthWaveOverride(null);
    setLoopStart(1);
    setLoopEnd(4);
    setSynthPreset("pluck");
    setStylePack("Dancehall");
    setSynthOctave(4);
    setSynthWave("sawtooth");
    setCurrentFileId(null);
    setCurrentFileTitle("Untitled Beat");
    setIsDirty(false);
    setShowNewConfirm(false);
    setShowFiles(false);
    showToast("New file — Untitled Beat — Start fresh");
  };
  const doSave = () => {
    if (!currentFileId) {
      openSaveAs();
      return;
    }
    const saved = saveCurrentProject(currentFileId, currentFileTitle);
    showToast(`Saved: ${saved.title}`);
  };
  const openSaveAs = () => {
    setSaveAsTitle(
      currentFileId ? `${currentFileTitle} Copy` : currentFileTitle
    );
    setShowSaveAs(true);
  };
  const confirmSaveAs = () => {
    const saved = saveCurrentProject(undefined, saveAsTitle);
    setShowSaveAs(false);
    setSaveAsTitle("");
    showToast(`Saved As: ${saved.title} — New file created`);
  };
  const openFile = async (project: Project) => {
    if (
      isDirty &&
      !(await pacinConfirm(
        `You have unsaved changes in "${currentFileTitle}". Open "${project.title}" anyway? Unsaved changes will be lost.`,
        "Open another project?",
        "Open anyway"
      ))
    )
      return;
    setIsPlaying(false);
    setIsRecording(false);
    setBpm(project.bpm);
    setLoopStart(project.loopStartBar);
    setLoopEnd(project.loopEndBar);
    const savedGenre = project.genre as GenreId;
    if (savedGenre && GENRES[savedGenre]) setGenre(savedGenre);
    if (typeof project.swing === "number") setSwing(project.swing);
    setNotes(project.notes);
    if (Array.isArray(project.tracks)) setTracks(project.tracks as Track[]);
    if (project.genre)
      setStylePack(
        project.genre.charAt(0).toUpperCase() + project.genre.slice(1)
      );
    if (project.synthWave) setSynthWave(project.synthWave as OscillatorType);
    if (project.synthOctave) setSynthOctave(project.synthOctave);
    if (project.synthPreset) setSynthPreset(project.synthPreset);
    setCurrentFileId(project.id);
    setCurrentFileTitle(project.title);
    setIsDirty(false);
    setPass(1);
    setShowFiles(false);
    showToast(`Opened: ${project.title}`);
  };
  const duplicateFile = (project: Project) => {
    const copy = saveProjectLocal({
      ...project,
      id: undefined as any,
      title: `${project.title} Copy`,
    } as any);
    setSavedList(loadAllProjectsLocal());
    showToast(`Duplicated: ${copy.title}`);
  };
  const deleteFile = (id: string) => {
    deleteProjectLocal(id);
    setSavedList(loadAllProjectsLocal());
    if (currentFileId === id) {
      setCurrentFileId(null);
      setCurrentFileTitle("Untitled Beat");
      setIsDirty(false);
    }
    setShowDeleteConfirm(null);
    showToast("File deleted");
  };
  const confirmRename = () => {
    if (!renameId) return;
    const old = loadProjectLocal(renameId);
    if (old) {
      const renamed = saveProjectLocal({
        ...old,
        id: renameId,
        title: renameTitle,
      } as any);
      setSavedList(loadAllProjectsLocal());
      if (currentFileId === renameId) setCurrentFileTitle(renamed.title);
    }
    setRenameId(null);
    showToast("Renamed");
  };

  // ============ RECORDING — Accurate + Quantize ============
  const recordNote = (midi: number, track: string) => {
    const ctx = getCtx();
    playGenreMidi(ctx, midi, velocity, track);
    setActiveMidi(midi);
    setTimeout(() => setActiveMidi(null), 150);
    if (!isRecording) return;
    const sTick = barToTick(loopStart);
    const eTick = barToTick(loopEnd + 1);
    const len = eTick - sTick;
    const secPerTick = 60 / bpm / TICKS_PER_BEAT;
    let tick = nextTickRef.current - Math.round(0.06 / secPerTick); // latency fix 60ms
    if (quantize) tick = Math.round(tick / 120) * 120;
    tick = sTick + ((((tick - sTick) % len) + len) % len);
    setNotes(prev => [
      ...prev,
      {
        id: `n${Date.now()}${Math.random().toString(36).slice(2, 4)}`,
        trackId: track,
        midi,
        startTick: tick,
        velocity,
        passId: pass,
        durationTicks: 120,
      },
    ]);
    setIsDirty(true);
  };

  const PADS = [
    { midi: 36, label: profile.kick.desc, color: "#FF9500" },
    { midi: 38, label: profile.snare.desc, color: "#FF2D55" },
    { midi: 42, label: profile.hat.desc, color: "#00C7BE" },
    { midi: 46, label: "OPEN HAT", color: "#00C7BE" },
    { midi: profile.perc.midi, label: profile.perc.label, color: "#FFD60A" },
    { midi: 72, label: "IRON / AGOGO", color: "#32ADE6" },
    { midi: 48, label: "TOM", color: "#BF5AF2" },
    { midi: 70, label: "SHAKER", color: "#34C759" },
  ];
  const filteredFiles = savedList
    .filter(p => p.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const progress = Math.max(
    0,
    Math.min(
      100,
      ((currentTick - barToTick(loopStart)) /
        (barToTick(loopEnd + 1) - barToTick(loopStart))) *
        100
    )
  );

  // Piano keyboard — white + black
  const renderPiano = () => {
    const whites = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
    const names = ["C", "D", "E", "F", "G", "A", "B"];
    return (
      <div
        style={{
          position: "relative",
          height: 170,
          background: "#111",
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", height: "100%" }}>
          {whites.map((semi, idx) => {
            const midi = (synthOctave + 1) * 12 + semi;
            return (
              <button
                key={idx}
                onPointerDown={() => recordNote(midi, synthPreset)}
                style={{
                  flex: 1,
                  background: activeMidi === midi ? "#FFD60A" : "#FFFEF5",
                  border: "1px solid #999",
                  borderRadius: "0 0 8px 8px",
                  fontWeight: 800,
                  fontSize: 11,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  paddingBottom: 8,
                }}
              >
                {names[idx % 7]}
              </button>
            );
          })}
        </div>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "62%",
            display: "flex",
            pointerEvents: "none",
          }}
        >
          {whites.map((semi, idx) => {
            const hasBlack = ![4, 11, 16, 23].includes(semi);
            const midi = (synthOctave + 1) * 12 + semi + 1;
            return (
              <div key={idx} style={{ flex: 1, position: "relative" }}>
                {hasBlack && (
                  <button
                    onPointerDown={() => recordNote(midi, synthPreset)}
                    style={{
                      position: "absolute",
                      left: "55%",
                      top: 0,
                      width: "70%",
                      height: "100%",
                      background: activeMidi === midi ? "#FF7A00" : "#111",
                      color: "#fff",
                      border: "1px solid #000",
                      borderRadius: "0 0 6px 6px",
                      fontSize: 9,
                      fontWeight: 800,
                      pointerEvents: "auto",
                      zIndex: 2,
                    }}
                  >
                    #
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        background: "#0A1230",
        color: "#fff",
        minHeight: "100vh",
        padding: "max(12px, env(safe-area-inset-top)) 12px 110px",
        fontFamily: "system-ui",
        overflowX: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 12,
          padding: "8px 4px",
          flexWrap: "wrap",
          position: "sticky",
          top: 0,
          background: "#0A1230",
          zIndex: 50,
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            border: 0,
            borderRadius: 10,
            padding: "10px 14px",
            fontWeight: 800,
          }}
        >
          ← PacinPlay
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img
            src={PACINSESSION_LOGO}
            alt="PacinPlay"
            style={{
              width: 44,
              height: 44,
              objectFit: "cover",
              borderRadius: 10,
            }}
          />
          <strong style={{ color: "#FFD60A", letterSpacing: ".08em" }}>
            PacinSession · SESSION UP
          </strong>
        </div>
      </div>

      {toast && (
        <div
          style={{
            background: "#34C759",
            color: "#000",
            padding: "12px 16px",
            borderRadius: 12,
            fontWeight: 800,
            textAlign: "center",
            marginBottom: 10,
          }}
        >
          ✅ {toast}
        </div>
      )}

      {/* ============ FILE MANAGER BAR — TOP, ALWAYS VISIBLE ============ */}
      <div
        style={{
          background: "#0F1A2E",
          borderRadius: 18,
          padding: 12,
          border: "2px solid #FFD60A",
          marginBottom: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, opacity: 0.6 }}>CURRENT FILE</div>
            <div
              style={{
                fontWeight: 900,
                fontSize: 17,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {currentFileTitle}{" "}
              {isDirty && <span style={{ color: "#FF9500" }}>• Unsaved</span>}
            </div>
            <div style={{ fontSize: 11, opacity: 0.6 }}>
              {currentFileId
                ? `Saved • ${notes.length} notes • ${bpm} BPM`
                : "New — Not saved yet"}{" "}
              {isDirty ? "• Tap Save" : "• Saved ✓"}
            </div>
          </div>
          <span
            style={{
              background: isDirty ? "#FF9500" : "#34C759",
              color: "#000",
              padding: "6px 10px",
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 800,
              whiteSpace: "nowrap",
            }}
          >
            {isDirty ? "● Unsaved" : "✓ Saved"}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button
            onClick={doNew}
            style={{
              flex: 1,
              minWidth: "calc(50% - 4px)",
              background: "#fff",
              color: "#000",
              padding: "14px 0",
              borderRadius: 14,
              fontWeight: 900,
              border: 0,
            }}
          >
            📄 NEW
          </button>
          <button
            onClick={doSave}
            style={{
              flex: 1,
              minWidth: "calc(50% - 4px)",
              background: "#FFD60A",
              color: "#000",
              padding: "14px 0",
              borderRadius: 14,
              fontWeight: 900,
              border: 0,
            }}
          >
            💾 SAVE
          </button>
          <button
            onClick={openSaveAs}
            style={{
              flex: 1,
              minWidth: "calc(50% - 4px)",
              background: "#32ADE6",
              color: "#fff",
              padding: "14px 0",
              borderRadius: 14,
              fontWeight: 900,
              border: 0,
            }}
          >
            💾 SAVE AS
          </button>
          <button
            onClick={() => setShowFiles(true)}
            style={{
              flex: 1,
              minWidth: "calc(50% - 4px)",
              background: "#BF5AF2",
              color: "#fff",
              padding: "14px 0",
              borderRadius: 14,
              fontWeight: 900,
              border: 0,
            }}
          >
            📁 FILES ({savedList.length})
          </button>
        </div>
        <p
          style={{
            fontSize: 11,
            opacity: 0.6,
            margin: "8px 0 0",
            textAlign: "center",
          }}
        >
          NEW = Start blank • SAVE = Overwrite this file • SAVE AS = Make a copy
          with new title • FILES = Open / Rename / Duplicate / Delete
        </p>
      </div>

      {/* ============ GENRE KIT — re-voices drums, synth, swing, groove ============ */}
      <div
        style={{
          background: "#0F1A2E",
          borderRadius: 20,
          padding: 14,
          marginBottom: 12,
          border: "2px solid #FFD60A",
        }}
      >
        <h3 style={{ margin: "0 0 8px" }}>
          🎵 STYLE PACK — Pick Genre, Kit Changes
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 8,
          }}
        >
          {(Object.keys(GENRES) as GenreId[]).map(g => (
            <button
              key={g}
              onClick={() => changeGenre(g)}
              style={{
                background: genre === g ? "#FFD60A" : "#1E2A4A",
                color: genre === g ? "#000" : "#fff",
                padding: "14px 4px",
                borderRadius: 12,
                fontWeight: 800,
                border: 0,
              }}
            >
              {GENRES[g].emoji} {GENRES[g].label}
              <div style={{ fontSize: 10, opacity: 0.7, fontWeight: 400 }}>
                {GENRES[g].bpm} BPM
              </div>
            </button>
          ))}
        </div>
        <div
          style={{
            background: "#0A1230",
            borderRadius: 12,
            padding: 10,
            marginTop: 10,
            fontSize: 12,
            lineHeight: 1.5,
          }}
        >
          <div>
            <b>
              {profile.emoji} {profile.label} — {profile.desc}
            </b>
          </div>
          <div style={{ opacity: 0.8 }}>🥁 Kick: {profile.kick.desc}</div>
          <div style={{ opacity: 0.8 }}>🥁 Snare: {profile.snare.desc}</div>
          <div style={{ opacity: 0.8 }}>🎹 Synth: {profile.synth.desc}</div>
          <div style={{ opacity: 0.8 }}>🎼 Groove: {profile.groove}</div>
        </div>
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 10,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 12 }}>Swing</span>
          <input
            type="range"
            min={0}
            max={30}
            value={Math.round(swing * 100)}
            onChange={e => {
              setSwing(Number(e.target.value) / 100);
              markDirty();
            }}
            style={{ flex: 1, minWidth: 100 }}
          />
          <span style={{ fontWeight: 800, fontSize: 12 }}>
            {Math.round(swing * 100)}%
          </span>
          <button
            onClick={() => setSwing(profile.swing)}
            style={{
              background: "#1E2A4A",
              color: "#fff",
              padding: "8px 10px",
              borderRadius: 10,
              border: 0,
            }}
          >
            Reset
          </button>
        </div>
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 8,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 12 }}>Velocity {velocity}</span>
          <input
            type="range"
            min={40}
            max={127}
            value={velocity}
            onChange={e => setVelocity(Number(e.target.value))}
            style={{ flex: 1, minWidth: 100 }}
          />
          <span style={{ fontSize: 12 }}>Filter {filterCutoff}%</span>
          <input
            type="range"
            min={30}
            max={150}
            value={filterCutoff}
            onChange={e => setFilterCutoff(Number(e.target.value))}
            style={{ flex: 1, minWidth: 80 }}
          />
        </div>
        <div
          style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}
        >
          {(["sine", "triangle", "sawtooth", "square"] as OscillatorType[]).map(
            w => (
              <button
                key={w}
                onClick={() =>
                  setSynthWaveOverride(synthWaveOverride === w ? null : w)
                }
                style={{
                  background:
                    (synthWaveOverride || profile.synth.wave) === w
                      ? "#BF5AF2"
                      : "#1E2A4A",
                  color: "#fff",
                  padding: "8px 10px",
                  borderRadius: 20,
                  border: 0,
                  textTransform: "capitalize",
                }}
              >
                {w}
              </button>
            )
          )}
        </div>
      </div>

      {/* Transport */}
      <div
        style={{
          background: "#0F1A2E",
          borderRadius: 20,
          padding: 14,
          border: "1px solid #1E2A4A",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 12,
            opacity: 0.8,
          }}
        >
          <span>
            {profile.emoji} {profile.label} Kit • Selected Track:{" "}
            <b style={{ color: "#FF9500" }}>{activeTrack}</b> — Tap a track
            below, then play here.
          </span>
          <span>
            {isPlaying ? "▶ PLAYING" : "■ STOPPED"}{" "}
            {isRecording ? "● REC" : ""} • Pass {pass}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            style={{
              flex: 1,
              background: "#34C759",
              padding: 14,
              borderRadius: 14,
              fontWeight: 800,
              border: 0,
            }}
          >
            {isPlaying ? "⏸ Pause" : "▶ Play"}
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setIsRecording(false);
              setPass(1);
              setCurrentTick(barToTick(loopStart));
            }}
            style={{
              flex: 1,
              background: "#2C2C2E",
              color: "#fff",
              padding: 14,
              borderRadius: 14,
              border: 0,
            }}
          >
            ⏹ Stop
          </button>
          <button
            onClick={() => {
              setIsRecording(!isRecording);
              if (!isPlaying) setIsPlaying(true);
              setIsDirty(true);
            }}
            style={{
              flex: 1,
              background: isRecording ? "#FF2D55" : "#2C2C2E",
              color: "#fff",
              padding: 14,
              borderRadius: 14,
              fontWeight: 800,
              border: "2px solid #FF2D55",
            }}
          >
            {isRecording ? "● REC" : "○ REC"}
          </button>
        </div>
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 8,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 12 }}>BPM</span>
          <input
            type="range"
            min={70}
            max={160}
            value={bpm}
            onChange={e => {
              setBpm(Number(e.target.value));
              setIsDirty(true);
            }}
            style={{ flex: 1 }}
          />
          <span style={{ fontWeight: 800 }}>{bpm}</span>
          <button
            onClick={() => {
              setNotes([]);
              setIsDirty(true);
            }}
            style={{
              background: "#FF3B30",
              color: "#fff",
              padding: "8px 12px",
              borderRadius: 10,
              border: 0,
              fontWeight: 700,
            }}
          >
            Clear
          </button>
          <button
            onClick={() => setQuantize(!quantize)}
            style={{
              background: quantize ? "#00C7BE" : "#2C2C2E",
              color: "#fff",
              padding: "8px 12px",
              borderRadius: 10,
              border: 0,
            }}
          >
            Quantize {quantize ? "ON" : "OFF"}
          </button>
        </div>
        <div
          style={{
            background: "#1E2A4A",
            height: 10,
            borderRadius: 20,
            margin: "10px 0",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              background: "#FFD60A",
              height: "100%",
            }}
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
          }}
        >
          {PADS.map((p, i) => (
            <button
              key={i}
              onPointerDown={() => {
                recordNote(p.midi, activeTrack);
              }}
              style={{
                background: "#111",
                color: p.color,
                padding: "20px 0",
                borderRadius: 14,
                fontWeight: 900,
                border: `2px solid ${p.color}`,
              }}
            >
              {p.label}
              <div style={{ fontSize: 10, opacity: 0.6 }}>PAD</div>
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          {["lead", "bass", "pad", "pluck"].map(s => (
            <button
              key={s}
              onClick={() => {
                setSynthPreset(s);
                setActiveTrack(s);
              }}
              style={{
                flex: 1,
                background: synthPreset === s ? "#FF9500" : "#1E2A4A",
                color: synthPreset === s ? "#000" : "#fff",
                padding: 10,
                borderRadius: 10,
                border: 0,
                fontWeight: 700,
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 10,
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 12 }}>OCTAVE</span>
          <button
            onClick={() => setSynthOctave(Math.max(2, synthOctave - 1))}
            style={{
              background: "#1E2A4A",
              color: "#fff",
              padding: "10px 16px",
              borderRadius: 10,
              border: 0,
              fontWeight: 900,
            }}
          >
            −
          </button>
          <span style={{ fontWeight: 800 }}>
            C{synthOctave} – B{synthOctave + 1}
          </span>
          <button
            onClick={() => setSynthOctave(Math.min(6, synthOctave + 1))}
            style={{
              background: "#1E2A4A",
              color: "#fff",
              padding: "10px 16px",
              borderRadius: 10,
              border: 0,
              fontWeight: 900,
            }}
          >
            +
          </button>
        </div>
        <div style={{ marginTop: 12 }}>{renderPiano()}</div>
      </div>

      {/* ============ TRACKS — reachable below Play, never over content ============ */}
      <div
        style={{
          background: "#0F1A2E",
          borderRadius: 20,
          padding: 14,
          marginTop: 12,
          border: "1px solid #1E2A4A",
        }}
      >
        <button
          onClick={() => setShowTracks(!showTracks)}
          style={{
            width: "100%",
            background: "transparent",
            color: "#fff",
            border: 0,
            fontWeight: 900,
            fontSize: 16,
            display: "flex",
            justifyContent: "space-between",
            padding: 0,
          }}
        >
          <span>🎹 TRACKS • {tracks.length}</span>
          <span>{showTracks ? "▲" : "▼"}</span>
        </button>
        {showTracks && (
          <div style={{ marginTop: 10 }}>
            {tracks.map(t => (
              <button
                key={t.id}
                onClick={() => {
                  setActiveTrack(t.name);
                  markDirty();
                }}
                style={{
                  width: "100%",
                  background: activeTrack === t.name ? t.color : "#1E2A4A",
                  color: activeTrack === t.name ? "#000" : "#fff",
                  padding: "14px 12px",
                  borderRadius: 12,
                  fontWeight: 800,
                  border: 0,
                  marginBottom: 8,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{t.name}</span>
                <span>
                  {activeTrack === t.name ? "• ARMED" : ""}{" "}
                  {t.muted ? "🔇" : ""}
                </span>
              </button>
            ))}
            <button
              onClick={async () => {
                const name = await pacinPrompt("New track name:", "Add track");
                if (name?.trim()) {
                  const clean = name.trim();
                  setTracks(prev => [
                    ...prev,
                    {
                      id: `track_${Date.now()}`,
                      name: clean,
                      color: "#32ADE6",
                      muted: false,
                    },
                  ]);
                  setActiveTrack(clean);
                  markDirty();
                }
              }}
              style={{
                width: "100%",
                background: "transparent",
                color: "#FFD60A",
                padding: 12,
                borderRadius: 12,
                border: "1px dashed #FFD60A",
                fontWeight: 800,
              }}
            >
              + Add Track
            </button>
          </div>
        )}
      </div>

      {/* ============ STYLE PACKS — reachable, compact, and collapsible ============ */}
      <div
        style={{
          background: "#0F1A2E",
          borderRadius: 20,
          padding: 14,
          marginTop: 12,
          border: "1px solid #1E2A4A",
        }}
      >
        <button
          onClick={() => setShowStyles(!showStyles)}
          style={{
            width: "100%",
            background: "transparent",
            color: "#fff",
            border: 0,
            fontWeight: 900,
            fontSize: 16,
            display: "flex",
            justifyContent: "space-between",
            padding: 0,
          }}
        >
          <span>🎵 STYLE PACKS</span>
          <span>{showStyles ? "▲" : "▼"}</span>
        </button>
        {showStyles && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
                marginTop: 10,
              }}
            >
              {[
                "Hiphop",
                "Rnb",
                "Reggae",
                "Dancehall",
                "Soca",
                "Calypso",
                "House",
                "Trance",
                "Drum",
                "Pop",
              ].map(style => (
                <button
                  key={style}
                  onClick={() => {
                    setStylePack(style);
                    markDirty();
                  }}
                  style={{
                    background: stylePack === style ? "#FFD60A" : "#1E2A4A",
                    color: stylePack === style ? "#000" : "#fff",
                    padding: "14px 0",
                    borderRadius: 12,
                    fontWeight: 800,
                    border: 0,
                  }}
                >
                  {style}
                </button>
              ))}
            </div>
            <p style={{ fontSize: 11, opacity: 0.6, margin: "8px 0 0" }}>
              Packs change kits, grooves, and presets. Patterns stay yours.
              Current: <b>{stylePack}</b>
            </p>
          </>
        )}
      </div>

      {/* Timeline mini */}
      <div
        style={{
          background: "#0F1A2E",
          borderRadius: 20,
          padding: 14,
          marginTop: 12,
        }}
      >
        <h3 style={{ margin: 0 }}>🧾 2. TIMELINE — Your Takes</h3>
        <p style={{ fontSize: 12, opacity: 0.6 }}>
          {notes.length} notes • Loop {loopStart}-{loopEnd} • File:{" "}
          {currentFileTitle}
        </p>
        <div
          style={{
            background: "#0A1230",
            borderRadius: 12,
            height: 70,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {notes.map(n => {
            const left =
              ((n.startTick - barToTick(loopStart)) /
                (barToTick(loopEnd + 1) - barToTick(loopStart))) *
              100;
            return (
              <div
                key={n.id}
                style={{
                  position: "absolute",
                  left: `${left}%`,
                  top: 24,
                  width: 12,
                  height: 12,
                  borderRadius: 4,
                  background: "#FFD60A",
                }}
              />
            );
          })}
          <div
            style={{
              position: "absolute",
              left: `${progress}%`,
              top: 0,
              bottom: 0,
              width: 2,
              background: "#FFD60A",
            }}
          />
        </div>
      </div>

      {/* ============ FILES MODAL ============ */}
      {showFiles && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            zIndex: 100,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "#0F1A2E",
              width: "100%",
              maxWidth: 520,
              maxHeight: "85vh",
              borderRadius: "24px 24px 0 0",
              padding: 16,
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h2 style={{ margin: 0 }}>
                📁 File Manager — {savedList.length} files
              </h2>
              <button
                onClick={() => setShowFiles(false)}
                style={{
                  background: "#2C2C2E",
                  color: "#fff",
                  padding: "8px 14px",
                  borderRadius: 10,
                  border: 0,
                }}
              >
                ✕ Close
              </button>
            </div>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search files..."
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 12,
                border: "1px solid #2A3A5F",
                background: "#0A1230",
                color: "#fff",
                marginTop: 12,
                boxSizing: "border-box",
              }}
            />
            <button
              onClick={() => {
                setShowFiles(false);
                doNew();
              }}
              style={{
                width: "100%",
                background: "#fff",
                color: "#000",
                padding: 14,
                borderRadius: 14,
                fontWeight: 900,
                border: 0,
                marginTop: 10,
              }}
            >
              📄 + NEW FILE — Start Blank
            </button>
            {filteredFiles.length === 0 && (
              <p style={{ opacity: 0.6, textAlign: "center", marginTop: 16 }}>
                No files found. Tap NEW to make your first beat.
              </p>
            )}
            {filteredFiles.map(p => (
              <div
                key={p.id}
                style={{
                  background: currentFileId === p.id ? "#1E2A4A" : "#0A1230",
                  border:
                    currentFileId === p.id
                      ? "2px solid #FFD60A"
                      : "1px solid #1E2A4A",
                  borderRadius: 14,
                  padding: 12,
                  marginTop: 10,
                }}
              >
                {renameId === p.id ? (
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      value={renameTitle}
                      onChange={e => setRenameTitle(e.target.value)}
                      autoFocus
                      style={{
                        flex: 1,
                        padding: 10,
                        borderRadius: 10,
                        border: "1px solid #2A3A5F",
                        background: "#0F1A2E",
                        color: "#fff",
                      }}
                    />
                    <button
                      onClick={confirmRename}
                      style={{
                        background: "#34C759",
                        padding: "10px 14px",
                        borderRadius: 10,
                        border: 0,
                        fontWeight: 800,
                      }}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setRenameId(null)}
                      style={{
                        background: "#2C2C2E",
                        color: "#fff",
                        padding: "10px 14px",
                        borderRadius: 10,
                        border: 0,
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 800 }}>
                          {p.title}{" "}
                          {currentFileId === p.id && (
                            <span style={{ color: "#FFD60A", fontSize: 11 }}>
                              • OPEN
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 11, opacity: 0.6 }}>
                          {p.bpm} BPM • {p.notes.length} notes • Bars{" "}
                          {p.loopStartBar}-{p.loopEndBar} •{" "}
                          {new Date(p.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                      <button
                        onClick={() => openFile(p)}
                        style={{
                          flex: 1,
                          background: "#34C759",
                          padding: "10px 0",
                          borderRadius: 10,
                          border: 0,
                          fontWeight: 800,
                        }}
                      >
                        Open
                      </button>
                      <button
                        onClick={() => {
                          setRenameId(p.id);
                          setRenameTitle(p.title);
                        }}
                        style={{
                          flex: 1,
                          background: "#2C2C2E",
                          color: "#fff",
                          padding: "10px 0",
                          borderRadius: 10,
                          border: 0,
                        }}
                      >
                        Rename
                      </button>
                      <button
                        onClick={() => duplicateFile(p)}
                        style={{
                          flex: 1,
                          background: "#32ADE6",
                          color: "#fff",
                          padding: "10px 0",
                          borderRadius: 10,
                          border: 0,
                          fontWeight: 800,
                        }}
                      >
                        Duplicate
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(p.id)}
                        style={{
                          flex: 1,
                          background: "#FF3B30",
                          color: "#fff",
                          padding: "10px 0",
                          borderRadius: 10,
                          border: 0,
                          fontWeight: 800,
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
                {showDeleteConfirm === p.id && (
                  <div
                    style={{
                      background: "#FF3B30",
                      borderRadius: 10,
                      padding: 10,
                      marginTop: 10,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontWeight: 800 }}>
                      Delete "{p.title}"? This cannot be undone.
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                      <button
                        onClick={() => deleteFile(p.id)}
                        style={{
                          flex: 1,
                          background: "#fff",
                          color: "#000",
                          padding: 10,
                          borderRadius: 10,
                          border: 0,
                          fontWeight: 800,
                        }}
                      >
                        Yes, Delete
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(null)}
                        style={{
                          flex: 1,
                          background: "#111",
                          color: "#fff",
                          padding: 10,
                          borderRadius: 10,
                          border: 0,
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============ SAVE AS MODAL ============ */}
      {showSaveAs && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            zIndex: 110,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#0F1A2E",
              borderRadius: 24,
              padding: 20,
              width: "100%",
              maxWidth: 420,
              border: "2px solid #32ADE6",
            }}
          >
            <h2 style={{ margin: "0 0 6px" }}>💾 Save As — New File</h2>
            <p style={{ opacity: 0.7, fontSize: 13 }}>
              This makes a NEW file. Your old file stays untouched. Perfect for
              making Version 2.
            </p>
            <label style={{ fontSize: 12, fontWeight: 800, opacity: 0.7 }}>
              NEW TITLE
            </label>
            <input
              value={saveAsTitle}
              onChange={e => setSaveAsTitle(e.target.value)}
              placeholder="e.g. Dancehall Fire 2"
              autoFocus
              style={{
                width: "100%",
                padding: 14,
                borderRadius: 12,
                border: "1px solid #2A3A5F",
                background: "#0A1230",
                color: "#fff",
                fontSize: 16,
                marginTop: 6,
                boxSizing: "border-box",
              }}
            />
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 6 }}>
              {notes.length} notes • {bpm} BPM • Bars {loopStart}-{loopEnd}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button
                onClick={() => setShowSaveAs(false)}
                style={{
                  flex: 1,
                  background: "#2C2C2E",
                  color: "#fff",
                  padding: 14,
                  borderRadius: 14,
                  border: 0,
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirmSaveAs}
                disabled={!saveAsTitle.trim()}
                style={{
                  flex: 1.5,
                  background: saveAsTitle.trim() ? "#32ADE6" : "#555",
                  color: "#fff",
                  padding: 14,
                  borderRadius: 14,
                  border: 0,
                  fontWeight: 800,
                  opacity: saveAsTitle.trim() ? 1 : 0.5,
                }}
              >
                Save As New File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ NEW CONFIRM MODAL ============ */}
      {showNewConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            zIndex: 110,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#0F1A2E",
              borderRadius: 24,
              padding: 20,
              width: "100%",
              maxWidth: 420,
              border: "2px solid #FF9500",
            }}
          >
            <h2 style={{ margin: "0 0 6px" }}>📄 Start New File?</h2>
            <p style={{ opacity: 0.7, fontSize: 13 }}>
              You have unsaved changes in "<b>{currentFileTitle}</b>". If you
              start new now, those changes will be lost unless you save first.
            </p>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                marginTop: 16,
              }}
            >
              <button
                onClick={() => {
                  setShowNewConfirm(false);
                  doSave();
                }}
                style={{
                  background: "#FFD60A",
                  color: "#000",
                  padding: 14,
                  borderRadius: 14,
                  border: 0,
                  fontWeight: 800,
                }}
              >
                💾 Save First, Then New
              </button>
              <button
                onClick={createBlank}
                style={{
                  background: "#FF3B30",
                  color: "#fff",
                  padding: 14,
                  borderRadius: 14,
                  border: 0,
                  fontWeight: 800,
                }}
              >
                Discard & Start New Blank
              </button>
              <button
                onClick={() => setShowNewConfirm(false)}
                style={{
                  background: "#2C2C2E",
                  color: "#fff",
                  padding: 14,
                  borderRadius: 14,
                  border: 0,
                }}
              >
                Cancel — Keep Working
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
