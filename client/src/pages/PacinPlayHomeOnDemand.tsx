import type { CSSProperties } from "react";
import { FREE_TWELVE_FINAL } from "@/data/bundleManager";
import {
  type ShellCategory,
  type ShellCategoryId,
  type ShellModule,
} from "@/data/pacinPlayShellCatalogue";
import LazyModuleThumbnail from "@/components/LazyModuleThumbnail";

type RecentRecord = { id: string; openedAt: string };

type Props = {
  modules: ShellModule[];
  favorites: string[];
  recents: RecentRecord[];
  onOpen: (module: ShellModule) => void;
  onToggleFavorite: (module: ShellModule) => void;
  onManage: () => void;
  onAdd: () => void;
  onSeeAll: () => void;
  categories: ReadonlyArray<ShellCategory>;
  onCustomize: () => void;
  onOpenCategory: (category: ShellCategoryId) => void;
};

const compareNames = (a: ShellModule, b: ShellModule) =>
  a.name.localeCompare(b.name, undefined, { sensitivity: "base" });

function Artwork({ module }: { module: ShellModule }) {
  return module.image ? (
    <LazyModuleThumbnail source={module.image} alt={module.name} />
  ) : null;
}

export default function PacinPlayHomeOnDemand({
  modules,
  favorites,
  recents,
  onOpen,
  onToggleFavorite,
  onManage,
  onAdd,
  onSeeAll,
  categories,
  onCustomize,
  onOpenCategory,
}: Props) {
  const favoriteModules = favorites
    .map(id => modules.find(module => module.id === id))
    .filter((module): module is ShellModule => Boolean(module))
    .sort(compareNames)
    .slice(0, 10);
  const freeModules = FREE_TWELVE_FINAL.map(name => modules.find(module => module.name === name))
    .filter((module): module is ShellModule => Boolean(module))
    .sort(compareNames);
  const played = new Set(recents.map(item => item.id));
  const quickOpen = ["pacin-doll", "pacin-people", "pacin-slam", "pacin-foot", "pacin-doodle"];

  return (
    <>
      <section className="shell-favs-bar" aria-label="My Favorites">
        <div className="shell-favs-heading">
          <div><strong>⭐ My Favorites</strong><span>{favoriteModules.length}/10</span></div>
          <div className="shell-favs-actions">
            <button type="button" onClick={onManage}>MANAGE</button>
            <button type="button" className="shell-favs-add" onClick={onAdd}>ADD +</button>
          </div>
        </div>
        {favoriteModules.length === 0 ? (
          <div className="shell-favs-empty"><span>No Favorites yet — add your first five shortcuts.</span><button type="button" onClick={onAdd}>BROWSE MODULES</button></div>
        ) : (
          <div className="shell-favs-scroller" tabIndex={0} aria-label="Favorite modules">
            {favoriteModules.map(module => (
              <button type="button" className="shell-fav-thumb" key={module.id} onClick={() => onOpen(module)} aria-label={`Open favorite ${module.name}`}>
                <span className="shell-fav-image"><Artwork module={module} /></span>
                <b>{module.name}</b>
              </button>
            ))}
            {favoriteModules.length < 10 && <button type="button" className="shell-fav-thumb shell-fav-add-tile" onClick={onAdd}><span>＋</span><b>Add</b></button>}
          </div>
        )}
      </section>

      <section className="shell-free-toolbar" aria-label="Free to Play modules">
        <div className="shell-free-heading"><strong>🆓 Free to Play · {FREE_TWELVE_FINAL.length} Free Modules</strong><button type="button" onClick={onSeeAll}>SEE ALL FREE</button></div>
        <div className="shell-free-grid">
          {freeModules.map(module => <button type="button" className="shell-free-tile" key={module.id} onClick={() => onOpen(module)} aria-label={`Open free module ${module.name}`}><span><Artwork module={module} /></span><b>{module.name}</b><small>{played.has(module.id) ? "Played ✓" : "FREE"}</small></button>)}
        </div>
      </section>

      <section className="shell-home-categories" aria-label="Categories">
        <div className="shell-free-heading"><strong>📚 Categories · Tap a logo to explore</strong><button type="button" onClick={onCustomize}>CUSTOMIZE</button></div>
        <div className="shell-home-category-grid">
          {categories.map(category => <button type="button" key={category.id} className="shell-home-category-tile" style={{ "--category-accent": category.accent } as CSSProperties} onClick={() => onOpenCategory(category.id)}><span className="shell-home-category-image"><img src={category.logo} alt="PacinPlay" /></span><span className="shell-home-category-overlay"><strong>{category.label}</strong><small>{modules.filter(module => module.categoryPlacements.includes(category.id)).length} modules</small></span></button>)}
        </div>
      </section>

      <section className="shell-quick-open" aria-label="Quick Open">
        <div className="shell-free-heading"><strong>Quick Open</strong><span>Practice surfaces</span></div>
        <div>{quickOpen.map(id => { const module = modules.find(item => item.id === id); return module ? <button type="button" key={id} onClick={() => onOpen(module)}>{module.name}</button> : null; })}</div>
      </section>
    </>
  );
}
