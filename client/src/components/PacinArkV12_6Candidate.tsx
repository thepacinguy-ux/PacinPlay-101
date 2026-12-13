import { useMemo, useState } from "react";
import catalog from "@/data/pacin_catalog_v12_6.json";
import {
  buy,
  claimPacinKids,
  pacinCatalogV12_6,
  subscribe,
} from "@/lib/pacin_v12_6_candidate";

type Tab =
  | "bundles"
  | "categories"
  | "complete"
  | "individual"
  | "subscription"
  | "choice"
  | "links"
  | "parents";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "bundles", label: "Bundles" },
  { id: "categories", label: "Categories" },
  { id: "complete", label: "Complete" },
  { id: "individual", label: "Individual" },
  { id: "subscription", label: "Subscription" },
  { id: "choice", label: "12+8 Pack" },
  { id: "links", label: "Links" },
  { id: "parents", label: "For Parents & Educators" },
];

const parentEducatorCopy = [
  ["Title", "For Parents, Educators & Experienced Operators"],
  ["Overview", "PacinPlay is built for shared play - quick games, together in the same room, on one device."],
  ["Free", "What you get free, forever: 12 free modules. No subscription needed to play them. No chat. No strangers. No ads in gameplay. Ads only in marquee."],
  ["PacinArk", "PacinArk is the store and information hub for PacinPlay. In this build, PacinArk is Preview Only. Nothing in PacinArk charges you or grants a real entitlement."],
  ["Parents", "PacinPlay is local play. Kids play with family in the same room. Proposed - Not Yet Live - Unverified Until Launch: you will control which bundles are unlocked by choosing what to buy. There is no parental lock / PIN in Phase 2."],
  ["Educators", "PacinLearn, Chess, Grid, Doodle and Memo are proposed to build focus, strategy, pattern recognition and creativity. PacinArk Pass - Educator is proposed for classroom use under teacher supervision."],
  ["Experienced Operators", "PacinPlay is designed for you too - clear text, calm solo options like Solitaire and PacinCalm, and challenging options like Chess, PacinPrime and PacinVanguard. Play at your pace."],
  ["Privacy & Safety", "No in-game chat. No meeting strangers. No ads interrupting gameplay. Proposed - Not Yet Live - Unverified Until Launch: purchases are proposed to be tied to your Google Play account."],
  ["Pricing", "Catalog 70 modules (12 free + 58 paid). Categories $6.99-$12.99 one-time. Bundles $0-$9.99 one-time. Individual paid modules $1.99 one-time. Complete Forever $39.99 one-time. 12+8 Pack $11.99 one-time. Plus $2.99/mo. Pass Solo $7.99/mo or $59.99/yr. Pass Family $11.99/mo or $89.99/yr. Pass Educator $149/yr."],
  ["Ownership", "Free = always free, never purchased. Proposed - Not Yet Live: permanently unlocked = yours forever via one-time purchase when live. Accessible = free, permanently unlocked, claimed PacinKids, or active subscription. Complete Forever covers all modules through the 100-module cap."],
  ["Subscription expiry", "Access returns to the 12 free modules plus all permanently unlocked modules, including any claimed PacinKids bundle."],
] as const;

const money = (value: number) => `$${value.toFixed(2)}`;
const idsToNames = (ids: string[]) => ids.map((id) => pacinCatalogV12_6.modules.find((module) => module.id === id)?.name ?? id);

function PreviewButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-lg border-2 border-black bg-white px-3 py-2 text-xs font-black shadow-[2px_2px_0_black] active:translate-x-px active:translate-y-px active:shadow-none">
      {label}
    </button>
  );
}

export default function PacinArkV12_6Candidate() {
  const [tab, setTab] = useState<Tab>("bundles");
  const [notice, setNotice] = useState("Preview Only - No Purchases");
  const [category, setCategory] = useState<string>("All");
  const categories = useMemo(() => Object.keys(catalog.categoryCounts), []);
  const filteredModules = category === "All" ? catalog.modules : catalog.modules.filter((module) => module.category === category);
  const showPreview = (message: string) => setNotice(message);

  const previewBuy = (label: string) => showPreview(`${label}: Preview Only - Coming Soon`);
  const previewClaim = () => {
    const result = claimPacinKids();
    showPreview(`${result.message} · real entitlement: ${result.realEntitlement ? "yes" : "no"}`);
  };

  return (
    <main className="min-h-screen bg-[#071226] p-3 text-white sm:p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <header className="rounded-2xl border-2 border-orange-400 bg-[#0d1d3d] p-4 shadow-[0_8px_28px_rgba(0,0,0,.28)]">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-orange-300">PacinArk · Preview Store</p>
          <h1 className="mt-1 text-2xl font-black sm:text-4xl">PacinArk - The PacinPlay Store</h1>
          <p className="mt-2 text-sm text-slate-200">70 Modules · Catalog v12.6 · Preview Store, Not Live Yet · No Purchases</p>
          <p className="mt-3 rounded-lg border border-orange-300/40 bg-black/20 p-2 text-xs text-orange-100">Launch Gate: {catalog.launchGate.rule}</p>
          <p className="mt-2 text-xs text-slate-300">{catalog.pricing.priceAdvisory}</p>
        </header>

        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="PacinArk candidate tabs">
          {tabs.map((item) => (
            <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)} className={`whitespace-nowrap rounded-full border px-3 py-2 text-xs font-black ${tab === item.id ? "border-orange-300 bg-orange-400 text-black" : "border-slate-500 bg-[#10244a] text-white"}`}>
              {item.label}
            </button>
          ))}
        </div>

        <p role="status" className="rounded-lg border border-slate-600 bg-[#10244a] px-3 py-2 text-sm">{notice}</p>

        {tab === "bundles" && (
          <section className="grid gap-3 md:grid-cols-2">
            {catalog.bundles.map((bundle) => (
              <article key={bundle.id} className="rounded-2xl border border-slate-600 bg-[#0d1d3d] p-4">
                <div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-black">{bundle.name}</h2><p className="text-xs text-slate-300">{bundle.paidCount} paid · {bundle.freeCount} free</p></div><strong>{money(bundle.priceUSD)}</strong></div>
                <p className="mt-3 text-xs text-slate-300">Paid: {idsToNames(bundle.paidNames).join(", ") || "None"}</p>
                <p className="mt-1 text-xs text-slate-300">Free: {idsToNames(bundle.freeNames).join(", ") || "None"}</p>
                <p className="mt-2 text-xs text-orange-200">$ {money(bundle.priceUSD)} - Proposed - Preview Only</p>
                {bundle.id === "pacin_kids" ? <PreviewButton label="Claim Free Bundle - Preview Only - Demo" onClick={previewClaim} /> : <PreviewButton label="Preview Only - Coming Soon" onClick={() => previewBuy(bundle.name)} />}
              </article>
            ))}
          </section>
        )}

        {tab === "categories" && (
          <section className="rounded-2xl border border-slate-600 bg-[#0d1d3d] p-4">
            <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setCategory("All")} className={`rounded-full px-3 py-2 text-xs font-black ${category === "All" ? "bg-orange-400 text-black" : "bg-[#10244a]"}`}>All · {catalog.totalModuleCount}</button>{categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-full px-3 py-2 text-xs font-black ${category === item ? "bg-orange-400 text-black" : "bg-[#10244a]"}`}>{item} · {catalog.categoryCounts[item as keyof typeof catalog.categoryCounts]}</button>)}</div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{filteredModules.map((module) => <div key={module.id} className="rounded-xl border border-slate-700 bg-[#10244a] p-3"><strong>{module.name}</strong><p className="text-xs text-slate-300">{module.category} · {module.isFree ? "Free - Already yours" : "$1.99 Proposed - Preview Only"}</p><p className="mt-1 text-xs text-slate-400">{module.description}</p></div>)}</div>
          </section>
        )}

        {tab === "complete" && <section className="rounded-2xl border border-orange-300 bg-[#0d1d3d] p-5"><h2 className="text-2xl font-black">{catalog.complete.name} · {money(catalog.complete.priceUSD)} Proposed</h2><p className="mt-3 text-sm text-slate-200">{catalog.complete.entitlement}</p><div className="mt-4 grid gap-2 sm:grid-cols-3">{Object.entries(catalog.complete.savings).map(([key, value]) => <div key={key} className="rounded-xl bg-[#10244a] p-3 text-sm"><strong>Save {value}</strong><p className="text-xs text-slate-300">vs {key.replace("vs", "")}</p></div>)}</div><div className="mt-4"><PreviewButton label="Preview Only - Coming Soon" onClick={() => previewBuy("Complete Forever")} /></div></section>}

        {tab === "individual" && <section className="rounded-2xl border border-slate-600 bg-[#0d1d3d] p-4"><h2 className="text-xl font-black">Individual · {money(catalog.pricing.individualPaidModulePriceUSD)} Proposed</h2><p className="mt-1 text-sm text-slate-300">{catalog.paidModuleCount} paid modules · 12 free modules are already yours.</p><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{catalog.modules.filter((module) => !module.isFree).map((module) => <div key={module.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#10244a] p-3"><span className="text-sm font-bold">{module.name}</span><PreviewButton label="Preview Only" onClick={() => previewBuy(module.name)} /></div>)}</div></section>}

        {tab === "subscription" && <section className="grid gap-3 md:grid-cols-2">{catalog.subscriptions.map((subscription) => <article key={subscription.id} className="rounded-2xl border border-slate-600 bg-[#0d1d3d] p-4"><h2 className="font-black">{subscription.name}</h2><p className="mt-1 text-lg font-black">{money(subscription.priceUSD)} / {subscription.billing}</p>{subscription.profiles && <p className="text-xs text-slate-300">+ {subscription.profiles} profiles on same device.</p>}{subscription.savingsVsMonthly && <p className="text-xs text-orange-200">Saves {subscription.savingsVsMonthly}</p>}<p className="mt-2 text-xs text-slate-300">{catalog.subscriptionCopy}</p><PreviewButton label="Preview Only - Coming Soon" onClick={() => { subscribe(subscription); showPreview(`${subscription.name}: Preview Only - Coming Soon`); }} /></article>)}</section>}

        {tab === "choice" && <section className="rounded-2xl border border-slate-600 bg-[#0d1d3d] p-5"><h2 className="text-2xl font-black">{catalog.choicePack.name}</h2><p className="mt-2 text-lg font-black">{money(catalog.choicePack.priceUSD)} Proposed · Save {catalog.choicePack.savingsVsIndividual}</p><p className="mt-2 text-sm text-slate-300">12 free modules plus 8 paid permanent unlocks on a fresh account.</p><PreviewButton label="Preview Only - Coming Soon" onClick={() => previewBuy(catalog.choicePack.name)} /></section>}

        {tab === "links" && <section className="rounded-2xl border border-slate-600 bg-[#0d1d3d] p-5"><h2 className="text-xl font-black">Links</h2><div className="mt-3 grid gap-2 sm:grid-cols-2"><button type="button" className="rounded-xl bg-[#10244a] p-3 text-left font-bold" onClick={() => showPreview("Privacy: Preview Only")}>Privacy</button><button type="button" className="rounded-xl bg-[#10244a] p-3 text-left font-bold" onClick={() => showPreview("Terms: Preview Only")}>Terms</button><button type="button" className="rounded-xl bg-[#10244a] p-3 text-left font-bold" onClick={() => showPreview("Contact / Support: Preview Only")}>Contact / Support</button><button type="button" className="rounded-xl bg-[#10244a] p-3 text-left font-bold" onClick={() => showPreview(catalog.pricing.priceAdvisory)}>{catalog.pricing.priceAdvisory}</button></div></section>}

        {tab === "parents" && <section className="space-y-3 rounded-2xl border border-slate-600 bg-[#0d1d3d] p-5">{parentEducatorCopy.map(([label, copy]) => <div key={label}><h2 className="text-sm font-black text-orange-200">{label}</h2><p className="mt-1 text-sm leading-6 text-slate-200">{copy}</p></div>)}</section>}

        <footer className="rounded-xl border border-slate-700 bg-[#0b1934] p-3 text-xs text-slate-400">PacinPlay · PacinArk · v12.6 candidate · STORE_LIVE=false · No billing calls · No real entitlements · Advertise hidden</footer>
      </div>
    </main>
  );
}
