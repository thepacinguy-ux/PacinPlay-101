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

export const sounds = {
  playPieceSelect: () => tone(800, 0.1, 0.3),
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
