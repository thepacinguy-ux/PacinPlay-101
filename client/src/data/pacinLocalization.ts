import { PACIN_MODULE_COPY, type PacinModuleCopy } from "./pacinModuleCopy";
export type CatalogLocale = "en" | "fr" | "es";
export const CATALOG_LOCALES: { id: CatalogLocale; label: string }[] = [{ id: "en", label: "English" }, { id: "fr", label: "Français" }, { id: "es", label: "Español" }];
// Translation slots are intentionally fallback-safe: English remains the locked source of truth until reviewed translations are supplied.
const reviewed: Partial<Record<CatalogLocale, Record<string, PacinModuleCopy>>> = { en: PACIN_MODULE_COPY };
export function getModuleCopy(name: string, locale: CatalogLocale = "en"): PacinModuleCopy { return reviewed[locale]?.[name] ?? PACIN_MODULE_COPY[name] ?? { subtitle: "", description: "" }; }
export function localeLabel(locale: CatalogLocale) { return CATALOG_LOCALES.find((item) => item.id === locale)?.label ?? "English"; }
export function isFallbackCopy(name: string, locale: CatalogLocale) { return locale !== "en" && !reviewed[locale]?.[name]; }
