import { useState } from "react";
import { Check, UserRound } from "lucide-react";
import {
  DEFAULT_USER_PROFILE,
  PROFILE_AVATARS,
  PROFILE_BADGE_COLORS,
  getUserAvatar,
  readUserProfile,
  saveUserProfile,
  type UserProfile,
} from "@shared/userProfile";

type UserProfileEditorProps = {
  onSaved?: (profile: UserProfile) => void;
  compact?: boolean;
};

export default function UserProfileEditor({ onSaved, compact = false }: UserProfileEditorProps) {
  const initial = readUserProfile();
  const [name, setName] = useState(initial.name || DEFAULT_USER_PROFILE.name);
  const [avatarId, setAvatarId] = useState(initial.avatarId);
  const [badgeColor, setBadgeColor] = useState(initial.badgeColor);
  const [savedNotice, setSavedNotice] = useState(false);
  const selectedAvatar = getUserAvatar(avatarId);

  const handleSave = () => {
    const profile = saveUserProfile({ name, avatarId, badgeColor });
    setName(profile.name);
    setAvatarId(profile.avatarId);
    setBadgeColor(profile.badgeColor);
    setSavedNotice(true);
    onSaved?.(profile);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <section className={`profile-editor ${compact ? "profile-editor-compact" : ""}`} aria-label="Player profile editor">
      <div className="profile-editor-heading">
        <div>
          <span className="profile-kicker"><UserRound size={14} /> PLAYER PROFILE</span>
          <h3>Make the suite yours</h3>
          <p>Your name and avatar stay on this device and appear on supported game boards.</p>
        </div>
        <span className="profile-preview" style={{ borderColor: badgeColor, backgroundColor: `${badgeColor}18` }} aria-label={`${name || "Player"} avatar preview`}>
          {selectedAvatar.emoji}
        </span>
      </div>

      <label className="profile-name-label" htmlFor="pacinggame-player-name">Display name</label>
      <input
        id="pacinggame-player-name"
        className="profile-name-input"
        value={name}
        autoComplete="nickname"
        onChange={(event) => setName(event.target.value.slice(0, 32))}
        onBlur={() => { if (!name.trim()) setName(DEFAULT_USER_PROFILE.name); }}
        placeholder="Enter your name"
        maxLength={32}
      />

      <div className="profile-avatar-heading"><span>Choose an icon or avatar</span><small>{selectedAvatar.name} selected</small></div>
      <div className="profile-avatar-grid">
        {PROFILE_AVATARS.map((avatar) => (
          <button
            key={avatar.id}
            type="button"
            className={`profile-avatar-option ${avatarId === avatar.id ? "is-selected" : ""}`}
            onClick={() => setAvatarId(avatar.id)}
            style={{ borderColor: avatar.color, backgroundColor: `${avatar.color}12` }}
            aria-label={`Choose ${avatar.name} avatar`}
            aria-pressed={avatarId === avatar.id}
          >
            <span>{avatar.emoji}</span>
            <small>{avatar.name}</small>
            {avatarId === avatar.id && <Check size={12} />}
          </button>
        ))}
      </div>

      <div className="profile-avatar-heading"><span>Choose a badge color</span><small>{PROFILE_BADGE_COLORS.find((color) => color.value === badgeColor)?.name || "Custom"}</small></div>
      <div className="profile-color-grid">
        {PROFILE_BADGE_COLORS.map((color) => (
          <button
            key={color.id}
            type="button"
            className={`profile-color-option ${badgeColor === color.value ? "is-selected" : ""}`}
            onClick={() => setBadgeColor(color.value)}
            style={{ backgroundColor: color.value }}
            aria-label={`Choose ${color.name} badge color`}
            aria-pressed={badgeColor === color.value}
          >
            {badgeColor === color.value ? <Check size={14} /> : null}
          </button>
        ))}
      </div>

      <button type="button" className="profile-save-btn" onClick={handleSave}>
        {savedNotice ? <><Check size={15} /> Profile saved</> : "Save profile"}
      </button>
    </section>
  );
}
