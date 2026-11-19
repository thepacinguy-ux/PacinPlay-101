
import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'wouter';
import { PACINSESSION_LOGO } from '@/const';
import { MidiNote, Track, RecordMode, QuantizeGrid, TICKS_PER_BEAT, BEATS_PER_BAR, barToTick, quantizeNotes, unquantizeNotes, wrapTick } from './PacinSessionEngine';

// ---------- Deep Drum Synth — 808 untouched ----------
const playDrum = (ctx: AudioContext, midi: number, vel: number) => {
  const t = ctx.currentTime;
  const out = ctx.createGain(); out.gain.value = vel / 127; out.connect(ctx.destination);
  const osc = (type: OscillatorType, f: number, e: number, d: number, g: number) => {
    const o = ctx.createOscillator(); const gg = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, e), t + d);
    gg.gain.setValueAtTime(g, t); gg.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(gg); gg.connect(out); o.start(t); o.stop(t + d + 0.02);
  };
  const noise = (d: number, g: number, freq: number, type: BiquadFilterType = 'bandpass') => {
    const len = Math.floor(ctx.sampleRate * d); const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const gg = ctx.createGain(); gg.gain.setValueAtTime(g, t); gg.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(f); f.connect(gg); gg.connect(out); s.start(t);
  };
  // MIDI Map — customizable
  if (midi === 36) { osc('sine', 150, 40, 0.45, 1.0); } // 808 KICK — PERFECT, DO NOT CHANGE
  else if (midi === 35) { osc('sine', 120, 35, 0.28, 1.0); osc('sine', 60, 30, 0.18, 0.6); noise(0.02, 0.35, 3000, 'highpass'); } // Kick depth
  else if (midi === 38) { osc('triangle', 190, 120, 0.12, 0.5); noise(0.18, 0.8, 1800); noise(0.05, 0.5, 6000, 'highpass'); } // Snare: body + noise + snap
  else if (midi === 39) { [0, 0.03, 0.06].forEach(dt => { const s = ctx.createBufferSource(); const b = ctx.createBuffer(1, 400, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < 400; i++) d[i] = Math.random() * 2 - 1; s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; s.connect(f); f.connect(out); s.start(t + dt); }); noise(0.22, 0.4, 1000); } // Clap 3x burst
  else if (midi === 42) { noise(0.06, 0.6, 8000, 'highpass'); noise(0.04, 0.3, 10000, 'highpass'); } // Closed Hat 2-layer
  else if (midi === 46) { noise(0.35, 0.5, 7500, 'highpass'); } // Open Hat
  else if (midi === 45) { osc('sine', 220, 80, 0.3, 0.9); osc('triangle', 180, 70, 0.2, 0.4); } // Tom
  else if (midi === 49) { noise(1.2, 0.6, 5000, 'highpass'); } // Crash
  else { osc('sine', 200, 100, 0.2, 0.6); }
};

// ---------- Collapsible Section — used for EVERY menu ----------
function Section({ title, id, openId, setOpenId, children, badge }: any) {
  const open = openId === id;
  return (
    <div style={{ background: '#0f1a2e', borderRadius: 20, margin: '10px 0', overflow: 'hidden', border: '1px solid #1e2a4a' }}>
      <button onClick={() => setOpenId(open ? null : id)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 18px', background: 'transparent', border: 0, color: '#fff', fontSize: 17, fontWeight: 800, textAlign: 'left' }}>
        <span>{title} {badge && <span style={{ background: '#ffd60a', color: '#000', fontSize: 11, padding: '2px 8px', borderRadius: 20, marginLeft: 6 }}>{badge}</span>}</span>
        <span style={{ opacity: 0.7 }}>{open ? '▲' : '▼'}</span>
      </button>
      {open && <div style={{ padding: '0 14px 16px' }}>{children}</div>}
    </div>
  );
}

// ---------- Sidebar ----------
function Sidebar({ genre, setGenre, sidebarOpen, setSidebarOpen, tracks, setTracks, activeTrackId, setActiveTrackId }: any) {
  if (!sidebarOpen) return (
    <button onClick={() => setSidebarOpen(true)} style={{ position: 'fixed', left: 10, top: 10, zIndex: 50, background: '#0f1a2e', color: '#fff', border: '1px solid #2a3a5f', padding: '10px 14px', borderRadius: 12, fontWeight: 800 }}>☰ MENU</button>
  );
  return (
    <div style={{ width: 280, background: '#0a1230', borderRight: '1px solid #1e2a4a', padding: 14, overflowY: 'auto', flexShrink: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, fontSize: 22 }}>🎛️ PacinSession</h2>
        <button onClick={() => setSidebarOpen(false)} style={{ background: '#1e2a4a', color: '#fff', border: 0, padding: '6px 10px', borderRadius: 10 }}>✕</button>
      </div>
      <p style={{ opacity: 0.6, fontSize: 12 }}>Session UP — Loop • Overdub • Quantize</p>

      <Section title="📁 PROJECTS" id="sb-projects" openId={'sb-projects'} setOpenId={() => {}} badge="3">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button style={{ background: '#ffd60a', color: '#000', padding: 12, borderRadius: 12, fontWeight: 800, border: 0 }}>+ New Project</button>
          <button style={{ background: '#1e2a4a', color: '#fff', padding: 12, borderRadius: 12, border: 0, textAlign: 'left' }}>🔥 Dancehall Sketch — 8 bars</button>
          <button style={{ background: '#1e2a4a', color: '#fff', padding: 12, borderRadius: 12, border: 0, textAlign: 'left' }}>🎤 Trap Beat — 4 bars</button>
          <button style={{ background: '#1e2a4a', color: '#fff', padding: 12, borderRadius: 12, border: 0, textAlign: 'left' }}>🏠 House Loop — 8 bars</button>
        </div>
      </Section>

      <Section title="🎹 TRACKS" id="sb-tracks" openId={'sb-tracks'} setOpenId={() => {}} badge={`${tracks.length}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {tracks.map((tr: Track) => (
            <div key={tr.id} onClick={() => setActiveTrackId(tr.id)} style={{ background: activeTrackId === tr.id ? tr.color : '#1e2a4a', color: activeTrackId === tr.id ? '#000' : '#fff', padding: 12, borderRadius: 12, cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 800 }}>{tr.name}</span>
              <span>{tr.armed ? '● ARMED' : ''} {tr.muted ? '🔇' : ''}</span>
            </div>
          ))}
          <button onClick={() => setTracks([...tracks, { id: `t${Date.now()}`, name: `Track ${tracks.length + 1}`, type: 'melody', color: '#bf5af2', armed: false, muted: false, solo: false, kit: 'Keys', volume: 0.8, pan: 0 }])} style={{ background: 'transparent', color: '#ffd60a', border: '1px dashed #ffd60a', padding: 10, borderRadius: 12 }}>+ Add Track</button>
        </div>
      </Section>

      <Section title="🎵 STYLE PACKS" id="sb-packs" openId={'sb-packs'} setOpenId={() => {}}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {['hiphop', 'rnb', 'reggae', 'dancehall', 'soca', 'calypso', 'house', 'trance', 'edm', 'pop'].map((g: any) => (
            <button key={g} onClick={() => setGenre(g)} style={{ background: genre === g ? '#ffd60a' : '#1e2a4a', color: genre === g ? '#000' : '#fff', padding: 10, borderRadius: 12, border: 0, fontWeight: 700, textTransform: 'capitalize' }}>{g}</button>
          ))}
        </div>
        <p style={{ fontSize: 11, opacity: 0.6, marginTop: 8 }}>Packs change kits + grooves + presets. Patterns stay yours.</p>
      </Section>

      <Section title="🌀 GROOVES" id="sb-grooves" openId={'sb-grooves'} setOpenId={() => {}}>
        <button style={{ width: '100%', background: '#1e2a4a', color: '#fff', padding: 10, borderRadius: 10, border: 0, marginBottom: 6, textAlign: 'left' }}>Boom-Bap — Swing 18%</button>
        <button style={{ width: '100%', background: '#1e2a4a', color: '#fff', padding: 10, borderRadius: 10, border: 0, marginBottom: 6, textAlign: 'left' }}>Dancehall — Swing 12%</button>
        <button style={{ width: '100%', background: '#1e2a4a', color: '#fff', padding: 10, borderRadius: 10, border: 0, marginBottom: 6, textAlign: 'left' }}>House — Straight 4/4</button>
        <button style={{ width: '100%', background: '#1e2a4a', color: '#fff', padding: 10, borderRadius: 10, border: 0, textAlign: 'left' }}>Soca — Shuffle 22%</button>
      </Section>

      <Section title="⬇️ EXPORT" id="sb-export" openId={'sb-export'} setOpenId={() => {}}>
        <button style={{ width: '100%', background: '#34c759', padding: 12, borderRadius: 12, fontWeight: 800, border: 0, marginBottom: 8 }}>Export WAV</button>
        <button style={{ width: '100%', background: '#1e2a4a', color: '#fff', padding: 12, borderRadius: 12, border: 0 }}>Export MIDI</button>
      </Section>
    </div>
  );
}

// ---------- Main Session ----------
export default function PacinSession() {
  const [, navigate] = useLocation();
  const [status, setStatus] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [genre, setGenre] = useState('dancehall');
  const [bpm, setBpm] = useState(120);
  const [swing, setSwing] = useState(0.12);
  const [loopStart, setLoopStart] = useState(1);
  const [loopEnd, setLoopEnd] = useState(8);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordMode, setRecordMode] = useState<RecordMode>('overdub');
  const [countIn, setCountIn] = useState(1); // bars
  const [metronome, setMetronome] = useState(true);
  const [quantizeOn, setQuantizeOn] = useState(true);
  const [quantizeGrid, setQuantizeGrid] = useState<QuantizeGrid>(0.25); // 1/16 NOTE
  const [quantizeStrength, setQuantizeStrength] = useState(0.85);
  const [latencyMs, setLatencyMs] = useState(15);
  const [openId, setOpenId] = useState<string | null>('play');
  const [currentTick, setCurrentTick] = useState(0);
  const [pass, setPass] = useState(1);
  const [history, setHistory] = useState<MidiNote[][]>([]);

  const [tracks, setTracks] = useState<Track[]>([
    { id: 'drums', name: 'Drums', type: 'drums', color: '#ff2d55', armed: true, muted: false, solo: false, kit: 'Dancehall Kit', volume: 0.9, pan: 0 },
    { id: 'bass', name: 'Bass — 808', type: 'bass', color: '#ff9500', armed: false, muted: false, solo: false, kit: '808 Bass', volume: 0.85, pan: 0 },
    { id: 'chords', name: 'Chords', type: 'chords', color: '#34c759', armed: false, muted: false, solo: false, kit: 'Keys', volume: 0.8, pan: 0 },
    { id: 'melody', name: 'Melody', type: 'melody', color: '#32ade6', armed: false, muted: false, solo: false, kit: 'Pluck', volume: 0.8, pan: 0 },
  ]);
  const [activeTrackId, setActiveTrackId] = useState('drums');
  const [notes, setNotes] = useState<MidiNote[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('pacinsession-engine-project') || 'null');
      if (!saved) return;
      if (typeof saved.bpm === 'number') setBpm(saved.bpm);
      if (typeof saved.swing === 'number') setSwing(saved.swing);
      if (typeof saved.loopStartBar === 'number') setLoopStart(saved.loopStartBar);
      if (typeof saved.loopEndBar === 'number') setLoopEnd(saved.loopEndBar);
      if (Array.isArray(saved.notes)) setNotes(saved.notes);
      if (Array.isArray(saved.tracks)) setTracks(saved.tracks);
    } catch { /* ignore invalid local project data */ }
  }, []);
  useEffect(() => {
    localStorage.setItem('pacinsession-engine-project', JSON.stringify({ bpm, swing, loopStartBar: loopStart, loopEndBar: loopEnd, notes, tracks }));
  }, [bpm, swing, loopStart, loopEnd, notes, tracks]);

  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<any>(null);
  const playheadRef = useRef(0);
  const lastPassRef = useRef<number[]>([]);

  const getCtx = () => {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  };

  // Transport — Loop Scheduler with Wrap + Overdub
  useEffect(() => {
    if (!isPlaying) { clearInterval(timerRef.current); return; }
    const ctx = getCtx();
    let lastTime = ctx.currentTime;
    playheadRef.current = barToTick(loopStart);
    timerRef.current = setInterval(() => {
      const now = ctx.currentTime;
      const dt = now - lastTime; lastTime = now;
      const ticksPerSec = (TICKS_PER_BEAT * bpm) / 60;
      let nextTick = playheadRef.current + dt * ticksPerSec;
      // Loop wrap
      const loopStartTick = barToTick(loopStart);
      const loopEndTick = barToTick(loopEnd + 1);
      if (nextTick >= loopEndTick) {
        nextTick = loopStartTick + (nextTick - loopEndTick);
        setPass(p => p + 1); // New pass — overdub continues, nothing deleted
        lastPassRef.current = [];
      }
      // Play notes in this window
      notes.forEach(n => {
        if (n.startTick >= playheadRef.current && n.startTick < nextTick) {
          const tr = tracks.find(t => t.id === n.trackId);
          if (tr && !tr.muted) playDrum(ctx, n.midi, n.velocity);
        }
      });
      // Metronome
      if (metronome) {
        const beat = Math.floor(nextTick / TICKS_PER_BEAT);
        const prevBeat = Math.floor(playheadRef.current / TICKS_PER_BEAT);
        if (beat !== prevBeat) playDrum(ctx, 42, beat % 4 === 0 ? 40 : 20);
      }
      playheadRef.current = nextTick;
      setCurrentTick(Math.floor(nextTick));
    }, 20);
    return () => clearInterval(timerRef.current);
  }, [isPlaying, bpm, loopStart, loopEnd, notes, metronome, tracks]);

  const tapPad = (midi: number, label: string) => {
    const ctx = getCtx();
    playDrum(ctx, midi, 100);
    if (!isRecording) return;
    // Capture in TICKS with latency comp + loop wrap
    const rawTick = playheadRef.current;
    const compensated = rawTick - (latencyMs * (TICKS_PER_BEAT * bpm / 60) / 1000);
    const wrapped = wrapTick(compensated, loopStart, loopEnd);
    const note: MidiNote = {
      id: `n${Date.now()}${Math.random()}`,
      trackId: activeTrackId,
      midi,
      startTick: Math.round(wrapped),
      durationTicks: 120,
      velocity: 90 + Math.floor(Math.random() * 25), // Human velocity variation
      passId: pass,
      takeId: `take-${pass}`,
    };
    if (recordMode === 'replace') {
      // Replace: delete notes from THIS pass window on this track only
      setNotes(prev => [...prev.filter(n => !(n.trackId === activeTrackId && n.passId === pass)), note]);
    } else {
      // Overdub: ADD, never delete
      setNotes(prev => [...prev, note]);
    }
    lastPassRef.current.push(1);
  };

  const startRecording = () => {
    setHistory(h => [...h, notes]); // Save for Undo
    setIsRecording(true);
    setIsPlaying(true);
    // Count-in: wait countIn bars before first note lands — simplified: playhead starts at loopStart - countIn
    // In production, delay scheduler by countIn * bar duration and show COUNT-IN UI
  };

  const undo = () => {
    if (history.length > 0) {
      setNotes(history[history.length - 1]);
      setHistory(h => h.slice(0, -1));
    }
  };

  const clearLastPass = () => {
    setNotes(prev => prev.filter(n => n.passId !== pass - 1 && n.passId !== pass));
  };

  const applyQuantize = () => {
    if (!quantizeOn) return;
    setHistory(h => [...h, notes]);
    setNotes(prev => quantizeNotes(prev, quantizeGrid, quantizeStrength, swing));
  };

  const restoreTiming = () => setNotes(prev => unquantizeNotes(prev));

  const PADS = [
    { midi: 36, label: '808 KICK', color: '#ff2d55' },
    { midi: 35, label: 'KICK', color: '#ff9500' },
    { midi: 38, label: 'SNARE', color: '#ffd60a' },
    { midi: 39, label: 'CLAP', color: '#34c759' },
    { midi: 42, label: 'HAT', color: '#00c7be' },
    { midi: 46, label: 'OPEN HAT', color: '#32ade6' },
    { midi: 45, label: 'TOM', color: '#bf5af2' },
    { midi: 49, label: 'CRASH', color: '#ffffff' },
  ];

  const loopBars = loopEnd - loopStart + 1;
  const progress = ((currentTick - barToTick(loopStart)) / (barToTick(loopEnd + 1) - barToTick(loopStart))) * 100;

  return (
    <div style={{ display: 'flex', background: '#0a1230', color: '#fff', minHeight: '100vh', fontFamily: 'system-ui' }}>
      <Sidebar genre={genre} setGenre={setGenre} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} tracks={tracks} setTracks={setTracks} activeTrackId={activeTrackId} setActiveTrackId={setActiveTrackId} />

      <div style={{ flex: 1, padding: 14, maxWidth: 900, margin: '0 auto', width: '100%' }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12, padding: '8px 4px' }}>
          <button onClick={() => navigate('/')} style={{ background: '#1e2a4a', color: '#fff', border: 0, borderRadius: 10, padding: '10px 14px', fontWeight: 800 }}>← PacinGame</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><img src={PACINSESSION_LOGO} alt="PacinGuy Productions- PcinGame Universe" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 10 }} /><strong style={{ color: '#ffd60a', letterSpacing: '.08em' }}>PacinSession · SESSION UP</strong></div>
        </header>
        {/* Transport — always visible */}
        <div style={{ background: '#0f1a2e', borderRadius: 20, padding: 16, border: '1px solid #1e2a4a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, opacity: 0.8 }}>
            <span>{genre.toUpperCase()} • {bpm} BPM • {loopStart}-{loopEnd} ({loopBars} bars) • Pass {pass}</span>
            <span>{isPlaying ? '▶ PLAYING' : '■ READY'} {isRecording ? '● REC' : ''} {recordMode.toUpperCase()}</span>
          </div>
          {/* Loop progress bar — playhead + loop start/end visible */}
          <div style={{ background: '#1e2a4a', height: 10, borderRadius: 20, margin: '12px 0', overflow: 'hidden' }}>
            <div style={{ width: `${Math.max(0, Math.min(100, progress))}%`, background: '#ffd60a', height: '100%' }} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setIsPlaying(true)} style={{ flex: 1, background: '#34c759', padding: 14, borderRadius: 14, fontWeight: 800, border: 0 }}>▶ PLAY</button>
            <button onClick={() => setIsPlaying(false)} style={{ flex: 1, background: '#2c2c2e', color: '#fff', padding: 14, borderRadius: 14, border: 0 }}>⏸ PAUSE</button>
            <button onClick={() => { setIsPlaying(false); setIsRecording(false); setPass(1); setCurrentTick(barToTick(loopStart)); }} style={{ flex: 1, background: '#2c2c2e', color: '#fff', padding: 14, borderRadius: 14, border: 0 }}>⏹ STOP</button>
            <button onClick={startRecording} style={{ flex: 1, background: isRecording ? '#ff2d55' : '#ff2d55', color: '#fff', padding: 14, borderRadius: 14, fontWeight: 800, border: '2px solid #ff2d55' }}>● REC</button>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button onClick={() => setRecordMode(recordMode === 'overdub' ? 'replace' : 'overdub')} style={{ flex: 1, background: recordMode === 'overdub' ? '#00c7be' : '#ff9500', padding: 10, borderRadius: 12, fontWeight: 700, border: 0 }}>{recordMode === 'overdub' ? '🔁 OVERDUB' : '✏️ REPLACE'}</button>
            <button onClick={undo} style={{ flex: 1, background: '#2c2c2e', color: '#fff', padding: 10, borderRadius: 12, border: 0 }}>↩ UNDO</button>
            <button onClick={clearLastPass} style={{ flex: 1, background: '#2c2c2e', color: '#fff', padding: 10, borderRadius: 12, border: 0 }}>🧹 CLEAR LAST PASS</button>
            <button onClick={() => setQuantizeOn(!quantizeOn)} style={{ flex: 1, background: quantizeOn ? '#bf5af2' : '#2c2c2e', color: '#fff', padding: 10, borderRadius: 12, fontWeight: 700, border: 0 }}>✨ QUANTIZE {quantizeOn ? 'ON' : 'OFF'}</button>
          </div>
          <p style={{ fontSize: 12, opacity: 0.65, margin: '10px 0 0' }}>Workflow: Set loop 1-8 → Arm track → REC → Play clap → Loop wraps → Add 808 → Add snare → TIDY BEAT. Nothing gets deleted in Overdub.</p>
        </div>

        <Section title="🎹 1. PLAY — Pads + Synth" id="play" openId={openId} setOpenId={setOpenId} badge={`${notes.length} notes`}>
          <p style={{ fontSize: 13, opacity: 0.7 }}>Armed: <b>{tracks.find(t => t.id === activeTrackId)?.name}</b> • Tap to preview + record. Velocity varies so hits don't sound identical.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
            {PADS.map(p => (
              <button key={p.midi} onClick={() => tapPad(p.midi, p.label)} style={{ background: p.color, color: p.midi === 49 || p.midi === 38 ? '#000' : '#fff', padding: '24px 0', borderRadius: 16, fontWeight: 900, fontSize: 16, border: 0 }}>{p.label}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button onClick={() => setActiveTrackId('drums')} style={{ flex: 1, background: '#ff2d55', padding: 10, borderRadius: 10, border: 0, fontWeight: 700 }}>Drums</button>
            <button onClick={() => setActiveTrackId('bass')} style={{ flex: 1, background: '#ff9500', padding: 10, borderRadius: 10, border: 0, fontWeight: 700 }}>Bass 808</button>
            <button onClick={() => setActiveTrackId('chords')} style={{ flex: 1, background: '#34c759', padding: 10, borderRadius: 10, border: 0, fontWeight: 700 }}>Chords</button>
          </div>
        </Section>

        <Section title="🧾 2. TIMELINE — Loop + Takes" id="timeline" openId={openId} setOpenId={setOpenId} badge={`Bars ${loopStart}-${loopEnd}`}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <label>Loop:</label>
            <input type="number" value={loopStart} onChange={e => setLoopStart(+e.target.value)} style={{ width: 60, padding: 8, borderRadius: 8 }} /> to
            <input type="number" value={loopEnd} onChange={e => setLoopEnd(+e.target.value)} style={{ width: 60, padding: 8, borderRadius: 8 }} />
            <button onClick={() => { setLoopStart(1); setLoopEnd(4); }} style={{ background: '#1e2a4a', color: '#fff', padding: 8, borderRadius: 8, border: 0 }}>4 bars</button>
            <button onClick={() => { setLoopStart(1); setLoopEnd(8); }} style={{ background: '#ffd60a', padding: 8, borderRadius: 8, border: 0, fontWeight: 800 }}>8 bars</button>
          </div>
          <div style={{ background: '#0a1230', borderRadius: 12, padding: 12, marginTop: 10, fontSize: 13 }}>
            <p style={{ margin: 0 }}><b>Timeline:</b> {notes.length} notes across {pass} passes. Each pass adds, nothing deleted in Overdub.</p>
            <p style={{ opacity: 0.6, margin: '6px 0 0' }}>Playhead: Bar {Math.floor(currentTick / (TICKS_PER_BEAT * BEATS_PER_BAR)) + 1} • Tick {currentTick}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {notes.slice(-12).map(n => <span key={n.id} style={{ background: '#1e2a4a', padding: '4px 8px', borderRadius: 20, fontSize: 11 }}>MIDI {n.midi} @ {n.startTick} vel {n.velocity}</span>)}
            </div>
          </div>
          <button onClick={() => setNotes([])} style={{ width: '100%', background: '#ff3b30', color: '#fff', padding: 12, borderRadius: 12, border: 0, marginTop: 10, fontWeight: 800 }}>Clear All Notes</button>
        </Section>

        <Section title="🎛️ 3. PAD MIXER — Volume + Pan + Kit" id="mixer" openId={openId} setOpenId={setOpenId}>
          {tracks.map(tr => (
            <div key={tr.id} style={{ background: '#0a1230', borderRadius: 12, padding: 12, marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>{tr.name}</b><span>{tr.kit}</span></div>
              <label style={{ fontSize: 12, opacity: 0.7 }}>Volume {Math.round(tr.volume * 100)}%</label>
              <input type="range" min={0} max={1} step={0.01} value={tr.volume} onChange={e => setTracks(tracks.map(t => t.id === tr.id ? { ...t, volume: +e.target.value } : t))} style={{ width: '100%' }} />
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <button onClick={() => setTracks(tracks.map(t => t.id === tr.id ? { ...t, armed: !t.armed } : t))} style={{ flex: 1, background: tr.armed ? '#ff2d55' : '#1e2a4a', color: '#fff', padding: 8, borderRadius: 8, border: 0 }}>{tr.armed ? '● ARMED' : 'ARM'}</button>
                <button onClick={() => setTracks(tracks.map(t => t.id === tr.id ? { ...t, muted: !t.muted } : t))} style={{ flex: 1, background: '#1e2a4a', color: '#fff', padding: 8, borderRadius: 8, border: 0 }}>{tr.muted ? '🔇 MUTED' : 'MUTE'}</button>
                <button onClick={() => setTracks(tracks.map(t => t.id === tr.id ? { ...t, solo: !t.solo } : t))} style={{ flex: 1, background: '#1e2a4a', color: '#fff', padding: 8, borderRadius: 8, border: 0 }}>SOLO</button>
              </div>
            </div>
          ))}
        </Section>

        <Section title="⚙️ 4. SETTINGS — Tempo, Swing, Quantize, Latency" id="settings" openId={openId} setOpenId={setOpenId}>
          <label>BPM: {bpm}</label><input type="range" min={60} max={180} value={bpm} onChange={e => setBpm(+e.target.value)} style={{ width: '100%' }} />
          <label style={{ display: 'block', marginTop: 10 }}>Swing: {Math.round(swing * 100)}% — groove feel</label><input type="range" min={0} max={0.3} step={0.01} value={swing} onChange={e => setSwing(+e.target.value)} style={{ width: '100%' }} />
          <label style={{ display: 'block', marginTop: 10 }}>Count-in: {countIn} bar(s)</label>
          <div style={{ display: 'flex', gap: 8 }}>{[0, 1, 2].map(v => <button key={v} onClick={() => setCountIn(v)} style={{ flex: 1, background: countIn === v ? '#ffd60a' : '#1e2a4a', color: countIn === v ? '#000' : '#fff', padding: 10, borderRadius: 10, border: 0 }}>{v} bar</button>)}</div>
          <label style={{ display: 'block', marginTop: 12 }}>Quantize Grid — 1/16 NOTE = subdivision, not 16 bars</label>
          <div style={{ display: 'flex', gap: 8 }}>{[{ v: 1, l: '1/4' }, { v: 0.5, l: '1/8' }, { v: 0.25, l: '1/16' }, { v: 0.125, l: '1/32' }].map((g: any) => <button key={g.v} onClick={() => setQuantizeGrid(g.v)} style={{ flex: 1, background: quantizeGrid === g.v ? '#ffd60a' : '#1e2a4a', color: quantizeGrid === g.v ? '#000' : '#fff', padding: 10, borderRadius: 10, border: 0 }}>{g.l}</button>)}</div>
          <label style={{ display: 'block', marginTop: 12 }}>Quantize Strength: {Math.round(quantizeStrength * 100)}% — lower = more human</label><input type="range" min={0} max={1} step={0.05} value={quantizeStrength} onChange={e => setQuantizeStrength(+e.target.value)} style={{ width: '100%' }} />
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button onClick={applyQuantize} style={{ flex: 1, background: '#bf5af2', padding: 12, borderRadius: 12, fontWeight: 800, border: 0 }}>✨ TIDY BEAT (Quantize)</button>
            <button onClick={restoreTiming} style={{ flex: 1, background: '#1e2a4a', color: '#fff', padding: 12, borderRadius: 12, border: 0 }}>↩ Restore Human Feel</button>
          </div>
          <label style={{ display: 'block', marginTop: 12 }}>Metronome</label><button onClick={() => setMetronome(!metronome)} style={{ background: metronome ? '#34c759' : '#1e2a4a', color: '#fff', padding: 10, borderRadius: 10, border: 0, width: '100%' }}>{metronome ? '🔔 ON' : '🔕 OFF'}</button>
          <label style={{ display: 'block', marginTop: 12 }}>Input Latency Comp: {latencyMs}ms</label><input type="range" min={0} max={50} value={latencyMs} onChange={e => setLatencyMs(+e.target.value)} style={{ width: '100%' }} />
        </Section>

        <Section title="⬇️ 5. EXPORT — Save + Share" id="export" openId={openId} setOpenId={setOpenId}>
          <p style={{ fontSize: 13, opacity: 0.7 }}>Auto-save after every pass. Recover after interruption.</p>
          <button onClick={() => { localStorage.setItem('pacinsession-engine-project', JSON.stringify({ bpm, swing, loopStartBar: loopStart, loopEndBar: loopEnd, notes, tracks })); setStatus('Project saved on this device.'); }} style={{ width: '100%', background: '#34c759', padding: 14, borderRadius: 12, fontWeight: 800, border: 0, marginBottom: 8 }}>💾 Save Project</button>
          <button style={{ width: '100%', background: '#ffd60a', padding: 14, borderRadius: 12, fontWeight: 800, border: 0, marginBottom: 8 }}>⬇️ Export WAV — 8-bar Sketch</button>
          <button onClick={() => setStatus('MIDI + stems export is queued for the next audio-export pass.')} style={{ width: '100%', background: '#1e2a4a', color: '#fff', padding: 14, borderRadius: 12, border: 0 }}>Export MIDI + Stems</button>{status && <p style={{ color: '#ffd60a', fontSize: 12, marginBottom: 0 }}>{status}</p>}
        </Section>

        <p style={{ textAlign: 'center', opacity: 0.4, fontSize: 11, marginTop: 10 }}>PacinSession • Session UP • Overdub is default • Quantize is non-destructive • 808 untouched</p>
      </div>
    </div>
  );


}