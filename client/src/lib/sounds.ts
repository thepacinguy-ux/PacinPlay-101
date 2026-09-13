import { isSoundEnabled } from "@/contexts/SoundContext";

function withAudio(callback: (context: AudioContext, now: number) => void) {
  if (typeof window === "undefined" || !isSoundEnabled()) return;
  try {
    const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    const context = new AudioCtor();
    callback(context, context.currentTime);
  } catch {
    // Audio is an enhancement; never interrupt gameplay when unavailable.
  }
}

function tone(frequency: number, duration: number, volume = 0.2, delay = 0) {
  withAudio((context, now) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.connect(gain);
    gain.connect(context.destination);
    const start = now + delay;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + duration);
    oscillator.start(start);
    oscillator.stop(start + duration);
  });
}

type CelebrationNote = { frequency: number; type: OscillatorType; duration: number; delay: number };

const WIN_CELEBRATION: CelebrationNote[] = [
  { frequency: 523.25, type: "sine", duration: 0.5, delay: 0 },
  { frequency: 659.25, type: "sine", duration: 0.5, delay: 0.15 },
  { frequency: 783.99, type: "sine", duration: 0.5, delay: 0.3 },
  { frequency: 1046.5, type: "sine", duration: 0.5, delay: 0.45 },
];

const LOSS_CELEBRATION: CelebrationNote[] = [
  { frequency: 349.23, type: "sawtooth", duration: 0.6, delay: 0 },
  { frequency: 329.63, type: "sawtooth", duration: 0.6, delay: 0.25 },
  { frequency: 311.13, type: "sawtooth", duration: 0.6, delay: 0.5 },
  { frequency: 293.66, type: "sawtooth", duration: 0.6, delay: 0.75 },
  { frequency: 261.63, type: "sawtooth", duration: 0.6, delay: 1 },
];

function playCelebration(notes: CelebrationNote[]) {
  withAudio((context, now) => {
    void context.resume().catch(() => undefined);
    notes.forEach(({ frequency, type, duration, delay }) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = now + delay;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.15, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
    });
    window.setTimeout(() => context.close().catch(() => undefined), 1900);
  });
}

export const sounds = {
  playPieceSelect: () => tone(800, 0.1, 0.3),
  playInvalid: () => { tone(150, 0.28, 0.22); tone(100, 0.34, 0.2, 0.08); },
  playCombat: () => { tone(200, 0.1, 0.2); tone(150, 0.2, 0.2, 0.1); },
  playConquest: () => [400, 600, 800].forEach((frequency, index) => tone(frequency, 0.12, 0.2, index * 0.1)),
  playMove: () => {
    tone(600, 0.15, 0.2);
    tone(400, 0.1, 0.18, 0.05);
  },
  playCapture: () => withAudio((context, now) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.frequency.setValueAtTime(1000, now);
    oscillator.frequency.exponentialRampToValueAtTime(600, now + 0.2);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
  }),
  playPromotion: () => [800, 1000, 1200].forEach((frequency, index) => tone(frequency, 0.1, 0.2, index * 0.1)),
  playWin: () => playCelebration(WIN_CELEBRATION),
  playLoss: () => playCelebration(LOSS_CELEBRATION),
  playCheckmate: () => withAudio((context, now) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.frequency.setValueAtTime(400, now);
    oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.5);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    oscillator.start(now);
    oscillator.stop(now + 0.5);
  }),
};
