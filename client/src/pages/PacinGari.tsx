import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Bell, Clock3, Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINGARI_LOGO } from "@/const";

export type RyganThemeId = "zen" | "operator" | "night" | "sunrise" | "temple";
export const RYGAN_THEMES: Record<RyganThemeId, { name: string; bg: string; card: string; accent: string; text: string; clockRim: string; }> = {
  zen: { name: "RyGan Zen · Meditation", bg: "#f7f4ee", card: "#ffffff", accent: "#f59e0b", text: "#111827", clockRim: "#111111" },
  operator: { name: "RyGan Operator · Work Mode", bg: "#eef2ff", card: "#ffffff", accent: "#1a2744", text: "#121f3a", clockRim: "#1a2744" },
  night: { name: "RyGan Night Watch", bg: "#0a0e1a", card: "#141c32", accent: "#3b82f6", text: "#ffffff", clockRim: "#ffffff" },
  sunrise: { name: "RyGan Sunrise · Mumbai", bg: "#fff4e6", card: "#ffffffdd", accent: "#ea580c", text: "#431407", clockRim: "#ea580c" },
  temple: { name: "RyGan Temple Ghari", bg: "#fff7e6", card: "#fffbeb", accent: "#92400e", text: "#451a03", clockRim: "#92400e" },
};

type City = { label: string; tz: string; flag: string };
const CITIES: City[] = [
  { label: "Toronto", tz: "America/Toronto", flag: "🇨🇦" },
  { label: "New York", tz: "America/New_York", flag: "🇺🇸" },
  { label: "London", tz: "Europe/London", flag: "🇬🇧" },
  { label: "Dubai", tz: "Asia/Dubai", flag: "🇦🇪" },
  { label: "Mumbai", tz: "Asia/Kolkata", flag: "🇮🇳" },
  { label: "Tokyo", tz: "Asia/Tokyo", flag: "🇯🇵" },
  { label: "Sydney", tz: "Australia/Sydney", flag: "🇦🇺" },
  { label: "Singapore", tz: "Asia/Singapore", flag: "🇸🇬" },
];

function AnalogFace({ time, large, rim, show24 }: { time: Date; large: boolean; rim: string; show24: boolean }) {
  const dim = large ? 250 : 150;
  const hour = (time.getHours() % 12) * 30 + time.getMinutes() * 0.5;
  const minute = time.getMinutes() * 6;
  const second = time.getSeconds() * 6;
  return (
    <div className="pacingari-face" style={{ width: dim, height: dim, borderColor: rim }}>
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 - 90) * Math.PI / 180;
        const radius = large ? 39 : 38;
        return <span key={i} className="pacingari-number" style={{ left: `${50 + radius * Math.cos(angle)}%`, top: `${50 + radius * Math.sin(angle)}%`, fontSize: large ? 18 : 11 }}>{i === 0 ? 12 : i}</span>;
      })}
      {show24 && <span className="pacingari-24">24-hour face</span>}
      <i className="pacingari-hand hour" style={{ transform: `rotate(${hour - 90}deg)` }} />
      <i className="pacingari-hand minute" style={{ transform: `rotate(${minute - 90}deg)` }} />
      <i className="pacingari-hand second" style={{ transform: `rotate(${second - 90}deg)` }} />
      <b className="pacingari-pin" />
      <img src={PACINGARI_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="pacingari-face-mark" />
    </div>
  );
}

function DigitalFace({ time, city, large, sleeping, onToggle }: { time: Date; city: City; large: boolean; sleeping: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} className={`pacingari-digital ${large ? "large" : ""}`} aria-label={`${city.label} digital clock`}>
      {sleeping ? <><img src={PACINGARI_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><small>RyGan · Mmm... Zzz</small></> : <><strong>{time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</strong><small>{city.flag} {city.label} · RyGan awake</small></>}
    </button>
  );
}

export default function PacinGari() {
  const [, navigate] = useLocation();
  const [now, setNow] = useState(new Date());
  const [themeId, setThemeId] = useState<RyganThemeId>("zen");
  const [selected, setSelected] = useState(0);
  const [sleeping, setSleeping] = useState<Record<number, boolean>>({});
  const [soundOn, setSoundOn] = useState(true);
  const theme = RYGAN_THEMES[themeId];
  const selectedCity = CITIES[selected];
  const selectedTime = useMemo(() => { try { return new Date(now.toLocaleString("en-US", { timeZone: selectedCity.tz })); } catch { return now; } }, [now, selectedCity.tz]);

  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 1000); return () => window.clearInterval(id); }, []);
  const toggleSleep = (id: number) => {
    const next = !sleeping[id];
    setSleeping((value) => ({ ...value, [id]: next }));
    if (soundOn && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(next ? "Mmm..." : "Let's go!"));
    }
  };

  return (
    <main className="pacingari-page" style={{ background: theme.bg, color: theme.text, ["--pacingari-accent" as string]: theme.accent, ["--pacingari-card" as string]: theme.card }}>
      <header className="pacingari-header">
        <button type="button" onClick={() => navigate("/")} className="pacingari-back" aria-label="Back to PacinGuy Universe"><ArrowLeft size={16} /></button>
        <img src={PACINGARI_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
        <div><strong>PACIN GARI · RYGAN</strong><small>WORLD CLOCK WALL · LOCAL TIME TOOL</small></div>
        <button type="button" className="pacingari-sound" onClick={() => setSoundOn((value) => !value)} aria-label={soundOn ? "Mute clock voice" : "Enable clock voice"}>{soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
      </header>

      <section className="pacingari-theme-bar" aria-label="RyGan clock themes">
        <div><b>RYGAN THEMES</b><small>{theme.name}</small></div>
        <div className="pacingari-theme-buttons">{(Object.keys(RYGAN_THEMES) as RyganThemeId[]).map((id) => <button type="button" key={id} className={themeId === id ? "active" : ""} onClick={() => setThemeId(id)}>{id === "night" ? <Moon size={13} /> : id === "sunrise" ? <Sun size={13} /> : <Clock3 size={13} />} {id}</button>)}</div>
      </section>

      <section className="pacingari-layout">
        <aside className="pacingari-info" style={{ background: theme.card }}>
          <img src={PACINGARI_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="pacingari-hero-logo" />
          <h1>PacinGari RyGan</h1>
          <p>One calm clock wall for cities, schedules, focus blocks, and shared time awareness.</p>
          <div className="pacingari-selected"><span>SELECTED CITY</span><b>{selectedCity.flag} {selectedCity.label}</b><strong>{selectedTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</strong><small>{selectedCity.tz}</small></div>
          <div className="pacingari-city-list">{CITIES.map((city, index) => <button type="button" key={city.label} className={index === selected ? "active" : ""} onClick={() => setSelected(index)}>{city.flag} {city.label}<span>{new Date(now.toLocaleString("en-US", { timeZone: city.tz })).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></button>)}</div>
          <div className="pacingari-note"><Bell size={14} /> Tap a clock to let RyGan sleep or wake.</div>
        </aside>

        <section className="pacingari-wall" style={{ background: theme.card }} aria-label="PacinGari world clock wall">
          <div className="pacingari-watermark"><img src={PACINGARI_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></div>
          <div className="pacingari-clock-grid">{CITIES.map((city, index) => {
            const time = new Date(now.toLocaleString("en-US", { timeZone: city.tz }));
            const isLarge = index < 3;
            return <button type="button" key={city.label} className={`pacingari-clock-card ${index === selected ? "selected" : ""}`} onClick={() => { setSelected(index); toggleSleep(index); }} aria-label={`Select ${city.label} clock`}>
              <div className="pacingari-clock-stack"><AnalogFace time={time} large={isLarge} rim={theme.clockRim} show24 /><DigitalFace time={time} city={city} large={isLarge} sleeping={Boolean(sleeping[index])} onToggle={() => toggleSleep(index)} /></div>
              <span>{city.flag} {city.label} · {sleeping[index] ? "Mmm..." : "RyGan"}</span>
            </button>;
          })}</div>
        </section>
      </section>
      <footer className="pacingari-footer">OPERATOR NOTE · USE PACIN GARI FOR TIME AWARENESS, FOCUS BLOCKS, AND CALM TRANSITIONS · NOT MEDICAL</footer>
    </main>
  );
}

export const PacinGariConfig = { id: "pacinGari", name: "PacinGari", sector: "Life & Wellness", description: "RyGan world clock wall with city time zones, themes, analog/digital faces, and calm wake/sleep interactions.", icon: PACINGARI_LOGO } as const;
