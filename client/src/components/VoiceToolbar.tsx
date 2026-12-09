import { useEffect, useRef, useState } from "react";
import { Download, Mic, Pause, Play, Plus, Save, Square, Volume2 } from "lucide-react";

export type VoiceNote = {
  id: string;
  fileName: string;
  mimeType: string;
  durationMs: number;
  dataUrl: string;
};

type SpeechRecognitionResultLike = { isFinal: boolean; 0: { transcript: string } };
type SpeechRecognitionResultListLike = { length: number; [index: number]: SpeechRecognitionResultLike };
type SpeechRecognitionEventLike = { resultIndex: number; results: SpeechRecognitionResultListLike };
type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type WindowWithSpeech = Window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor };

type Props = {
  editorRef: { current: HTMLTextAreaElement | null };
  onInsertTranscript: (text: string, selection?: { start: number; end: number }) => void;
  onInsertVoiceNote: (note: VoiceNote) => void;
  savedNotes?: VoiceNote[];
  onNotice?: (message: string) => void;
};

const localDateStamp = () => {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
};

const formatDuration = (milliseconds: number) => {
  const seconds = Math.max(0, Math.round(milliseconds / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
};

const toDataUrl = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = () => reject(new Error("Unable to read recording."));
  reader.onload = () => resolve(String(reader.result));
  reader.readAsDataURL(blob);
});

const encodeWav = (buffer: AudioBuffer) => {
  const channelCount = buffer.numberOfChannels;
  const frameCount = buffer.length;
  const arrayBuffer = new ArrayBuffer(44 + frameCount * channelCount * 2);
  const view = new DataView(arrayBuffer);
  const writeString = (offset: number, value: string) => { for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index)); };
  writeString(0, "RIFF"); view.setUint32(4, 36 + frameCount * channelCount * 2, true); writeString(8, "WAVE");
  writeString(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, channelCount, true);
  view.setUint32(24, buffer.sampleRate, true); view.setUint32(28, buffer.sampleRate * channelCount * 2, true); view.setUint16(32, channelCount * 2, true); view.setUint16(34, 16, true);
  writeString(36, "data"); view.setUint32(40, frameCount * channelCount * 2, true);
  const channels = Array.from({ length: channelCount }, (_, channel) => buffer.getChannelData(channel));
  let offset = 44;
  for (let frame = 0; frame < frameCount; frame += 1) for (let channel = 0; channel < channelCount; channel += 1) {
    const sample = Math.max(-1, Math.min(1, channels[channel][frame]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true); offset += 2;
  }
  return new Blob([view], { type: "audio/wav" });
};

const convertToWav = async (blob: Blob) => {
  const AudioContextConstructor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextConstructor) return null;
  const context = new AudioContextConstructor();
  try { return encodeWav(await context.decodeAudioData(await blob.arrayBuffer())); } finally { await context.close().catch(() => undefined); }
};

export default function VoiceToolbar({ editorRef, onInsertTranscript, onInsertVoiceNote, savedNotes = [], onNotice }: Props) {
  const [recording, setRecording] = useState(false);
  const [recordingMs, setRecordingMs] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedNote, setRecordedNote] = useState<VoiceNote | null>(null);
  const [playing, setPlaying] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [notice, setNotice] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldListenRef = useRef(false);
  const speechCursorRef = useRef({ start: 0, end: 0 });

  const showNotice = (message: string) => { setNotice(message); onNotice?.(message); };
  useEffect(() => () => { if (timerRef.current) window.clearInterval(timerRef.current); recorderRef.current?.stop(); recognitionRef.current?.stop(); audioRef.current?.pause(); }, []);
  useEffect(() => { if (!notice) return; const id = window.setTimeout(() => setNotice(""), 4200); return () => window.clearTimeout(id); }, [notice]);

  const startRecording = async () => {
    if (recording) return;
    if (!("MediaRecorder" in window) || !navigator.mediaDevices?.getUserMedia) { showNotice("Voice recording is not supported on this device."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferred = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus", "audio/webm"].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, preferred ? { mimeType: preferred } : undefined);
      chunksRef.current = []; startedAtRef.current = Date.now(); setRecordingMs(0); setRecordedBlob(null); setRecordedNote(null);
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => { stream.getTracks().forEach((track) => track.stop()); const durationMs = Date.now() - startedAtRef.current; if (durationMs < 1000) { showNotice("Recording was too short. Hold Mic for at least one second."); return; } const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" }); setRecordedBlob(blob); setRecordingMs(durationMs); showNotice(`Saved - ${formatDuration(durationMs)}`); };
      recorder.start(); recorderRef.current = recorder; setRecording(true); timerRef.current = window.setInterval(() => setRecordingMs(Date.now() - startedAtRef.current), 250);
    } catch { showNotice("Mic permission needed - Allow mic in Settings to record."); }
  };

  const stopRecording = () => { if (!recorderRef.current || !recording) return; if (timerRef.current) window.clearInterval(timerRef.current); timerRef.current = null; recorderRef.current.stop(); recorderRef.current = null; setRecording(false); };
  const playBlob = (blob: Blob, onEnd?: () => void) => { audioRef.current?.pause(); const audio = new Audio(URL.createObjectURL(blob)); audioRef.current = audio; audio.onended = () => { setPlaying(false); URL.revokeObjectURL(audio.src); onEnd?.(); }; setPlaying(true); void audio.play().catch(() => { setPlaying(false); showNotice("Playback could not start. Tap Play again."); }); };
  const playRecorded = () => { if (recordedBlob) playBlob(recordedBlob); };

  const saveVoiceFile = async (format: "wav" | "mp3") => {
    if (!recordedBlob) return;
    let blob = recordedBlob;
    let extension = recordedBlob.type.includes("mpeg") ? "mp3" : recordedBlob.type.includes("mp4") ? "mp4" : recordedBlob.type.includes("ogg") ? "ogg" : "webm";
    if (format === "wav") { const wav = await convertToWav(recordedBlob); if (wav) { blob = wav; extension = "wav"; } else showNotice("WAV conversion is unavailable on this browser; saving the device recording format."); }
    if (format === "mp3" && !recordedBlob.type.includes("mpeg")) { showNotice("MP3 is not supported by this device; choose WAV instead."); return; }
    try {
      const dataUrl = await toDataUrl(blob); const note: VoiceNote = { id: `voice_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, fileName: `PacinMemo_${localDateStamp()}.${extension}`, mimeType: blob.type || "audio/webm", durationMs: recordingMs, dataUrl }; setRecordedNote(note); setRecordedBlob(blob); showNotice(`Voice note ready: ${note.fileName}`);
    } catch { showNotice("The recording could not be saved. Device storage may be full."); }
  };
  const downloadNote = (note: VoiceNote) => { const link = document.createElement("a"); link.href = note.dataUrl; link.download = note.fileName; link.click(); };

  const startSpeech = () => {
    const Constructor = (window as WindowWithSpeech).SpeechRecognition || (window as WindowWithSpeech).webkitSpeechRecognition;
    if (!Constructor) { setSpeechSupported(false); showNotice("Speech to Text not supported on this device - you can still use Voice Note recording."); return; }
    const target = editorRef.current; const start = target?.selectionStart ?? target?.value.length ?? 0; const end = target?.selectionEnd ?? start; speechCursorRef.current = { start, end };
    const recognition = new Constructor(); recognition.continuous = true; recognition.interimResults = true; recognition.lang = navigator.language || "en-US";
    recognition.onresult = (event) => { let transcript = ""; for (let index = event.resultIndex; index < event.results.length; index += 1) if (event.results[index].isFinal) transcript += event.results[index][0].transcript; if (transcript) { const selection = speechCursorRef.current; onInsertTranscript(transcript, selection); const next = selection.start + transcript.length; speechCursorRef.current = { start: next, end: next }; } };
    recognition.onerror = (event) => { shouldListenRef.current = false; setListening(false); showNotice(event.error === "not-allowed" ? "Mic permission needed - Allow mic in Settings to use Speech to Text." : "Speech to Text could not start."); };
    recognition.onend = () => { if (shouldListenRef.current) window.setTimeout(() => { try { recognition.start(); } catch { /* already restarting */ } }, 120); else setListening(false); };
    recognitionRef.current = recognition; shouldListenRef.current = true; setListening(true); showNotice("Listening... Speak now"); try { recognition.start(); } catch { showNotice("Speech to Text could not start."); setListening(false); shouldListenRef.current = false; }
  };
  const stopSpeech = () => { shouldListenRef.current = false; recognitionRef.current?.stop(); recognitionRef.current = null; setListening(false); };

  return <section className="pacin-voice-toolbar" aria-label="Voice recording and speech tools">
    <div className="pacin-voice-toolbar-heading"><Volume2 size={16} /><strong>Voice notes</strong>{recording && <span className="pacin-voice-recording-state"><i /> Recording... {formatDuration(recordingMs)}</span>}{listening && <span className="pacin-voice-listening-state">Listening... Speak now</span>}</div>
    <div className="pacin-voice-toolbar-actions">
      {!recording ? <button type="button" onClick={() => void startRecording}><Mic size={16} /> Mic - Record Voice Note</button> : <button type="button" onClick={stopRecording}><Square size={16} /> Stop</button>}
      <button type="button" onClick={playRecorded} disabled={!recordedBlob || playing}><Play size={16} /> Play</button>
      <button type="button" onClick={listening ? stopSpeech : startSpeech} className={listening ? "is-active" : ""}><Pause size={16} /> {listening ? "Stop Speech" : "Speech to Text"}</button>
    </div>
    {recordedBlob && !recordedNote && <div className="pacin-voice-save-row"><span>Saved - {formatDuration(recordingMs)}</span><button type="button" onClick={() => void saveVoiceFile("wav")}><Save size={15} /> Save as WAV</button><button type="button" onClick={() => void saveVoiceFile("mp3")}><Save size={15} /> Save as MP3</button></div>}
    {recordedNote && <div className="pacin-voice-note-card"><span>{recordedNote.fileName} · {formatDuration(recordedNote.durationMs)}</span><button type="button" onClick={() => playBlob(new Blob([Uint8Array.from(atob(recordedNote.dataUrl.split(",")[1]), (character) => character.charCodeAt(0))], { type: recordedNote.mimeType }))}><Play size={15} /> Play</button><button type="button" onClick={() => downloadNote(recordedNote)}><Download size={15} /> Download Voice File</button><button type="button" onClick={() => { onInsertVoiceNote(recordedNote); showNotice("Voice note inserted into memo."); }}><Plus size={15} /> Insert into Memo</button></div>}
    {savedNotes.length > 0 && <div className="pacin-voice-saved-list"><strong>Voice notes in this memo</strong>{savedNotes.map((note) => <div key={note.id}><span>{note.fileName} · {formatDuration(note.durationMs)}</span><button type="button" onClick={() => playBlob(new Blob([Uint8Array.from(atob(note.dataUrl.split(",")[1]), (character) => character.charCodeAt(0))], { type: note.mimeType }))}><Play size={14} /> Play</button><button type="button" onClick={() => downloadNote(note)}><Download size={14} /> Download</button></div>)}</div>}
    {!speechSupported && <p className="pacin-voice-support-note">Speech to Text not supported on this device - you can still use Voice Note recording.</p>}
    {notice && <p className="pacin-voice-notice" role="status">{notice}</p>}
  </section>;
}
