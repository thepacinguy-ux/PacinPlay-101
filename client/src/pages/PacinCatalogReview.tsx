import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Search, Languages } from "lucide-react";
import { useLocation } from "wouter";
import { PACIN_CATALOG } from "@/data/pacinCatalog";
import { CATALOG_LOCALES, getModuleCopy, isFallbackCopy, type CatalogLocale } from "@/data/pacinLocalization";

export default function PacinCatalogReview() {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const [locale, setLocale] = useState<CatalogLocale>("en");
  const [category, setCategory] = useState("all");
  const rows = useMemo(() => PACIN_CATALOG.modules.filter((module) => {
    const q = query.trim().toLowerCase(); const copy = getModuleCopy(module.name, locale);
    return (category === "all" || module.category === category) && (!q || `${module.name} ${copy.subtitle} ${copy.description}`.toLowerCase().includes(q));
  }), [query, locale, category]);
  const complete = PACIN_CATALOG.modules.filter((module) => getModuleCopy(module.name, locale).subtitle && getModuleCopy(module.name, locale).description).length;
  return <main className="pacin-review"><header><button type="button" onClick={() => navigate("/store")}><ArrowLeft size={16}/> Store</button><div><small>CATALOG QA · COPY REVIEW</small><h1><Languages size={24}/> Pacin 67 Copy Review</h1></div><span>{complete}/{PACIN_CATALOG.modules.length} complete</span></header><section className="pacin-review-toolbar"><label><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search names, subtitles, descriptions" /></label><select value={locale} onChange={(e) => setLocale(e.target.value as CatalogLocale)}>{CATALOG_LOCALES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="all">All categories</option>{Array.from(new Set(PACIN_CATALOG.modules.map((item) => item.category))).map((item) => <option key={item}>{item}</option>)}</select></section><p className="pacin-review-note">English is the locked source. Non-English locales currently fall back to English and are marked for translation review.</p><section className="pacin-review-table" aria-label="Module copy review">{rows.map((module) => { const copy = getModuleCopy(module.name, locale); return <article key={module.id}><div><b>{module.name}</b><small>{module.category} · {module.bundles.length ? module.bundles.join(", ") : "Free / catalogue"}</small></div><div><strong>{copy.subtitle || "Missing subtitle"}</strong><p>{copy.description || "Missing description"}</p></div><span className={isFallbackCopy(module.name, locale) ? "fallback" : "reviewed"}>{isFallbackCopy(module.name, locale) ? "EN fallback" : <><CheckCircle2 size={15}/> Reviewed</>}</span></article>; })}</section></main>;
}
