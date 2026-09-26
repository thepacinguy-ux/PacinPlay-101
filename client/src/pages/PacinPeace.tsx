import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Copy, Download, LockKeyhole, Mic, RotateCcw, Star, Volume2 } from "lucide-react";
import { useLocation } from "wouter";
import { PACINPEACE_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

type PeaceItem = { t: "joke" | "wyr" | "tongue"; q: string; a?: string };
type PeaceCategory = { id: string; label: string; items: PeaceItem[] };

const STARTER_CATEGORIES: PeaceCategory[] = [
  { id: "jokes", label: "Jokes", items: [
    "Why did the bicycle fall over? Because it was two-tired!", "What do you call a bear with no teeth? A gummy bear!", "Why couldn't the leopard play hide and seek? Because he was always spotted!", "What do you call a fish that wears a bowtie? Sofishticated!", "What did one wall say to the other wall? I'll meet you at the corner!", "Why don't seagulls fly over the bay? Because then they'd be bagels!", "What do you get when you cross a snowman and a vampire? Frostbite!", "Why did the golfer bring two pairs of pants? In case he got a hole in one!", "Why did the stadium get hot? Because all the fans left!", "What do you call an alligator in a vest? An investigator!", "What did the grape do when it got stepped on? Nothing, it just let out a little wine!", "What is a computer's favorite snack? Microchips!", "Why can't you give Elsa a balloon? Because she will let it go!", "What do you call a lazy kangaroo? A pouch potato!", "What do you call a cow with no legs? Ground beef!", "How does a penguin build its house? Igloos it together!", "Why did the cookie go to the doctor? Because it felt crummy!", "What do you call a factory that makes good products? A satisfactory!", "Why did the math book look sad? Because it had too many problems!", "What did the janitor say when he jumped out of the closet? Supplies!"
  ].map((q) => ({ t: "joke", q })) },
  { id: "wyr", label: "Would You Rather", items: [
    "Would you rather be able to fly or be invisible?", "Would you rather have a pet dinosaur or a pet dragon?", "Would you rather always have to sing instead of speaking or dance everywhere you go?", "Would you rather read minds or fly?", "Would you rather live in a world without music or a world without books?", "Would you rather always be 10 minutes late or 20 minutes early?", "Would you rather have a rewind button or a pause button in your life?", "Would you rather be a famous musician or a famous actor?", "Would you rather eat only pizza for a year or eat no pizza for a year?", "Would you rather travel to the past or the future?", "Would you rather live without the internet or air conditioning?", "Would you rather have a magic carpet or a talking dog?", "Would you rather always whisper or always shout?", "Would you rather fight one horse-sized duck or a hundred duck-sized horses?", "Would you rather have a photographic memory or forget anything you want?", "Would you rather be stuck with 10,000 tarantulas or 10,000 bees?", "Would you rather talk to animals or speak all human languages?", "Would you rather have unlimited money or unlimited time?", "Would you rather live in a treehouse or in a cave?", "Would you rather know how you will die or when you will die?"
  ].map((q) => ({ t: "wyr", q })) },
  { id: "tongue", label: "Tongue Twisters", items: [
    "Peter Piper picked a peck of pickled peppers.", "Betty Botter bought some butter, but she said the butter's bitter.", "How much wood would a woodchuck chuck if a woodchuck could chuck wood?", "I wish to wish the wish you wish to wish.", "Fuzzy Wuzzy was a bear. Fuzzy Wuzzy had no hair.", "She sells sea shells by the sea shore.", "Six slippery snails slid slowly seaward.", "A big black bug bit a big black dog on his big black nose.", "Red lorry, yellow lorry.", "Unique New York.", "Toy boat, toy boat, toy boat.", "How can a clam cram in a clean cream can?", "I saw Susie sitting in a shoeshine shop.", "The thirty-three thieves thought that they thrilled the throne throughout Thursday.", "A proper copper coffee pot.", "The big black bug bit a big black bear.", "If two witches would watch two watches, which witch would watch which watch?", "Which wristwatches are Swiss wristwatches?", "Sheena leads, Sheila needs.", "Can you can a can as a canner can can a can?"
  ].map((q) => ({ t: "tongue", q })) }
];

export const PACINPEACE_CONFIG = { id: "pacinPeace", name: "PacinPeace", sector: "Life & Wellness", description: "Ghosty-led all-ages humor, choices, and tongue twisters for a calm reset.", icon: PACINPEACE_LOGO } as const;
export const PACINPEACE_STARTER_COUNT = STARTER_CATEGORIES.reduce((total, category) => total + category.items.length, 0);
const DATA_KEY = "pacinpeace_content_v1";
const FAV_KEY = "pacinpeace_favorites_v1";
const POOL_KEY = "pacinpeace_pool_v1";

const read = <T,>(key: string, fallback: T): T => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } };

export default function PacinPeace() {
  const [, navigate] = useLocation();
  const { vibrate } = useHaptics();
  const [categories, setCategories] = useState<PeaceCategory[]>(() => read(DATA_KEY, STARTER_CATEGORIES));
  const [categoryId, setCategoryId] = useState("jokes");
  const [index, setIndex] = useState(0);
  const [pool, setPool] = useState<Record<string, number[]>>(() => read(POOL_KEY, {}));
  const [favorites, setFavorites] = useState<PeaceItem[]>(() => read(FAV_KEY, []));
  const [showAnswer, setShowAnswer] = useState(false);
  const [query, setQuery] = useState("");
  const [json, setJson] = useState("");
  const [wakeLocked, setWakeLocked] = useState(false);
  const [wakeRef, setWakeRef] = useState<WakeLockSentinel | null>(null);
  const category = categories.find((item) => item.id === categoryId) ?? categories[0];
  const current = category?.items[index % category.items.length];
  const results = useMemo(() => { const q = query.trim().toLowerCase(); return q ? categories.flatMap((cat) => cat.items.filter((item) => item.q.toLowerCase().includes(q)).map((item) => `${cat.label}: ${item.q}`)).slice(0, 8) : []; }, [categories, query]);

  useEffect(() => { localStorage.setItem(DATA_KEY, JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem(FAV_KEY, JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem(POOL_KEY, JSON.stringify(pool)); }, [pool]);

  const next = () => {
    vibrate("lightTap");
    const used = pool[category.id] ?? [];
    const remaining = category.items.map((_, itemIndex) => itemIndex).filter((itemIndex) => !used.includes(itemIndex));
    const nextIndex = remaining.length ? remaining[Math.floor(Math.random() * remaining.length)] : 0;
    setPool((previous) => ({ ...previous, [category.id]: remaining.length ? [...used, nextIndex] : [nextIndex] }));
    setIndex(nextIndex); setShowAnswer(false);
  };
  const previous = () => { setIndex((value) => (value - 1 + category.items.length) % category.items.length); setShowAnswer(false); };
  const favorite = () => { if (!current) return; setFavorites((items) => items.some((item) => item.q === current.q) ? items.filter((item) => item.q !== current.q) : [current, ...items].slice(0, 50)); };
  const speak = () => { if (current && "speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(current.q)); } };
  const copy = async () => { if (current) await navigator.clipboard?.writeText(current.q); };
  const loadJson = () => { try { const parsed = JSON.parse(json) as PeaceItem[]; if (!Array.isArray(parsed) || !parsed.every((item) => item && typeof item.q === "string")) throw new Error("Invalid"); const byType = new Map<string, PeaceItem[]>(); parsed.forEach((item) => byType.set(item.t, [...(byType.get(item.t) ?? []), item])); const additions = Array.from(byType.entries()).map(([id, items]) => ({ id, label: id === "wyr" ? "Would You Rather" : id === "tongue" ? "Tongue Twisters" : id[0].toUpperCase() + id.slice(1), items })); setCategories((existing) => [...existing.filter((item) => !additions.some((addition) => addition.id === item.id)), ...additions]); setJson(""); } catch { window.alert("Use a JSON array of { t, q } entries."); } };
  const download = () => { const blob = new Blob([JSON.stringify(categories.flatMap((item) => item.items), null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "pacinpeace-content.json"; link.click(); URL.revokeObjectURL(url); };
  const toggleWake = async () => { if (!("wakeLock" in navigator)) return; if (wakeRef) { await wakeRef.release().catch(() => undefined); setWakeRef(null); setWakeLocked(false); return; } try { const sentinel = await navigator.wakeLock.request("screen"); setWakeRef(sentinel); setWakeLocked(true); sentinel.addEventListener("release", () => { setWakeRef(null); setWakeLocked(false); }); } catch { setWakeLocked(false); } };

  return <main className="pacinpeace-page">
    <header className="pacinpeace-top"><button className="pacinpeace-brand-button" type="button" onClick={() => navigate("/")}>👻☮ PacinPeace · Ghosty Edition</button><button className="pacinpeace-button pacinpeace-teal" type="button" onClick={() => void toggleWake()}><LockKeyhole size={14} /> {wakeLocked ? "Blocker ON" : "Blocker OFF"}</button><button className="pacinpeace-button" type="button" onClick={() => navigate("/")}><ArrowLeft size={14} /> Quit to Menu</button></header>
    <div className="pacinpeace-wrap">
      <section className="pacinpeace-brand"><img src={PACINPEACE_LOGO} alt="PacinPeace Ghosty logo" /><div><h1>PacinPeace × Ghosty</h1><p>Ghosty-led calm resets for the PacinGuy Universe. Starter deck: {PACINPEACE_STARTER_COUNT} local prompts across three categories.</p><small>All content stays on this device. Import more entries with {`{ t, q }`} JSON.</small></div></section>
      <section className="pacinpeace-card"><div className="pacinpeace-tabs">{categories.map((item) => <button key={item.id} type="button" className={item.id === categoryId ? "active" : ""} onClick={() => { setCategoryId(item.id); setIndex(0); setShowAnswer(false); }}>{item.label}</button>)}</div></section>
      <section className="pacinpeace-card"><div className="pacinpeace-meta"><span>{category.label} · {index + 1}/{category.items.length}</span><div><button type="button" title="Speak" onClick={speak}><Volume2 size={15} /></button><button type="button" title="Copy" onClick={copy}><Copy size={15} /></button><button type="button" title="Favorite" onClick={favorite} className={favorites.some((item) => item.q === current?.q) ? "selected" : ""}><Star size={15} /></button></div></div><div className="pacinpeace-big">{current?.q}</div>{current?.a && <div className="pacinpeace-answer"><button type="button" onClick={() => setShowAnswer((value) => !value)}>{showAnswer ? "Hide answer" : "Reveal answer"}</button>{showAnswer && <span>{current.a}</span>}</div>}</section>
      <div className="pacinpeace-actions"><button type="button" className="primary" onClick={next}>👻 TAP FOR PEACE</button><button type="button" onClick={previous}><RotateCcw size={16} /></button></div>
      <section className="pacinpeace-card"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Ghosty peace..." aria-label="Search Ghosty peace" />{results.map((result) => <div className="pacinpeace-search-result" key={result}>{result}</div>)}</section>
      <section className="pacinpeace-card"><b>LOCAL CONTENT BOX</b><p className="pacinpeace-small">Paste an array of JSON entries to add or replace a category. Starter content is intentionally compact; import larger offline packs whenever you are ready.</p><textarea value={json} onChange={(event) => setJson(event.target.value)} placeholder='[{"t":"joke","q":"A new all-ages joke"}]' /><div className="pacinpeace-actions"><button type="button" onClick={loadJson}>Load JSON</button><button type="button" onClick={download}><Download size={14} /> Download</button></div></section>
      <section className="pacinpeace-card"><div className="pacinpeace-meta"><b>FAVORITES · {favorites.length}</b><button type="button" onClick={() => setFavorites([])}>Clear</button></div>{favorites.slice(0, 12).map((item) => <button className="pacinpeace-favorite" key={item.q} type="button" onClick={() => { const source = categories.find((cat) => cat.items.some((candidate) => candidate.q === item.q)); if (source) { setCategoryId(source.id); setIndex(source.items.findIndex((candidate) => candidate.q === item.q)); } }}>{item.q}</button>)}</section>
      <footer className="pacinpeace-small"><Mic size={12} /> Ghosty teaches peace · no repeats until a category pool is exhausted · local-first wellness play.</footer>
    </div>
  </main>;
}
