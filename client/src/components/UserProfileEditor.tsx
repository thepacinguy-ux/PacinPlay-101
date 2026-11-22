import { useState } from "react";
import { Check, UserRound, X } from "lucide-react";
import {
  DEFAULT_LOADOUT,
  DEFAULT_USER_PROFILE,
  LOADOUT_MODULES,
  PROFILE_AVATARS,
  PROFILE_BADGE_COLORS,
  getUserAvatar,
  readLoadout,
  readUserProfile,
  saveLoadout,
  saveUserProfile,
  type UserProfile,
} from "@shared/userProfile";
import { useHaptics } from "@/contexts/HapticsContext";

type UserProfileEditorProps = {
  onSaved?: (profile: UserProfile) => void;
  compact?: boolean;
};

export default function UserProfileEditor({ onSaved, compact = false }: UserProfileEditorProps) {
  const initial = readUserProfile();
  const { vibrate } = useHaptics();
  const [name, setName] = useState(initial.name || DEFAULT_USER_PROFILE.name);
  const [avatarId, setAvatarId] = useState(initial.avatarId);
  const [badgeColor, setBadgeColor] = useState(initial.badgeColor);
  const [loadout, setLoadout] = useState<string[]>(() => readLoadout());
  const [showAdd, setShowAdd] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const selectedAvatar = getUserAvatar(avatarId);
  const badgeName = PROFILE_BADGE_COLORS.find((color) => color.value === badgeColor)?.name || "Custom";

  const toggleModule = (id: string) => {
    vibrate("tap");
    setLoadout((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 5) return current;
      return [...current, id];
    });
  };

  const handleSave = () => {
    const profile = saveUserProfile({ name, avatarId, badgeColor });
    saveLoadout(loadout);
    setName(profile.name);
    setAvatarId(profile.avatarId);
    setBadgeColor(profile.badgeColor);
    setLoadout(readLoadout());
    setSavedNotice(true);
    vibrate("complete");
    onSaved?.(profile);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <section className={`profile-editor ${compact ? "profile-editor-compact" : ""}`} aria-label="Player profile and loadout editor">
      <div className="profile-editor-heading">
        <div>
          <span className="profile-kicker"><UserRound size={14} /> PLAYER PROFILE</span>
          <h3>Make the suite yours</h3>
          <p>Your name, avatar, badge, and favorite shortcuts stay on this device.</p>
        </div>
        <span className="profile-preview" style={{ borderColor: badgeColor, backgroundColor: `${badgeColor}18` }} aria-label={`${name || "Player"} avatar preview`}>{selectedAvatar.emoji}</span>
      </div>

      <label className="profile-name-label" htmlFor="pacinplay-player-name">Display name</label>
      <input id="pacinplay-player-name" className="profile-name-input" value={name} autoComplete="nickname" onChange={(event) => setName(event.target.value.slice(0, 32))} onBlur={() => { if (!name.trim()) setName(DEFAULT_USER_PROFILE.name); }} placeholder="Enter your name" maxLength={32} />

      <div className="profile-avatar-heading"><span>Choose an icon or avatar</span><small>{selectedAvatar.name} selected</small></div>
      <div className="profile-avatar-grid">
        {PROFILE_AVATARS.map((avatar) => <button key={avatar.id} type="button" className={`profile-avatar-option ${avatarId === avatar.id ? "is-selected" : ""}`} onClick={() => { setAvatarId(avatar.id); vibrate("tap"); }} style={{ borderColor: avatar.color, backgroundColor: `${avatar.color}12` }} aria-label={`Choose ${avatar.name} avatar`} aria-pressed={avatarId === avatar.id}><span>{avatar.emoji}</span><small>{avatar.name}</small>{avatarId === avatar.id && <Check size={12} />}</button>)}
      </div>

      <div className="profile-avatar-heading"><span>Choose a badge color</span><small>{badgeName}</small></div>
      <div className="profile-color-grid">
        {PROFILE_BADGE_COLORS.map((color) => <button key={color.id} type="button" className={`profile-color-option ${badgeColor === color.value ? "is-selected" : ""}`} onClick={() => { setBadgeColor(color.value); vibrate("tap"); }} style={{ backgroundColor: color.value }} aria-label={`Choose ${color.name} badge color`} aria-pressed={badgeColor === color.value}>{badgeColor === color.value ? <Check size={14} /> : null}</button>)}
      </div>

      <section className="profile-loadout" aria-label="Favorite module shortcuts">
        <div className="profile-loadout-heading"><div><strong>⚡ LOADOUT · FAVORITE SHORTCUTS</strong><small>Pin your top modules for instant launch from the home hub.</small></div><button type="button" onClick={() => setShowAdd((current) => !current)}>{showAdd ? "DONE" : "+ ADD"}</button></div>
        <div className="profile-loadout-chips">
          {loadout.length === 0 && <small className="profile-loadout-empty">No shortcuts yet — tap ADD.</small>}
          {loadout.map((id) => { const module = LOADOUT_MODULES.find((item) => item.id === id); if (!module) return null; return <div className="profile-loadout-chip" key={id} style={{ borderColor: module.color }}><span>{module.icon}</span><span><b>{module.name}</b><small>{module.description}</small></span><button type="button" onClick={() => toggleModule(id)} aria-label={`Remove ${module.name} shortcut`}><X size={12} /></button></div>; })}
        </div>
        {showAdd && <div className="profile-loadout-picker"><strong>ALL MODULES · TAP TO PIN</strong><div>{LOADOUT_MODULES.map((module) => { const pinned = loadout.includes(module.id); const disabled = loadout.length >= 5 && !pinned; return <button type="button" key={module.id} onClick={() => toggleModule(module.id)} disabled={disabled} className={pinned ? "is-pinned" : ""}><span>{module.icon}</span><span><b>{module.name}</b><small>{module.description}</small></span>{pinned && <Check size={13} />}</button>; })}</div></div>}
      </section>

      <button type="button" className="profile-save-btn" onClick={handleSave}>{savedNotice ? <><Check size={15} /> Profile saved</> : "Save profile"}</button>
      <small className="profile-loadout-limit">Loadout saves locally · maximum 5 shortcuts · current selection {loadout.length}/{5}.</small>
    </section>
  );
}
