export type Range = { label: string; unit: string; min?: number; max?: number; def: number | string; inc?: number; note: string };

export const PARAMS = {
  height: { label: "Height", unit: "m", min: 1.4, max: 2.1, def: 1.75, inc: 0.01, note: "Leg and torso proportions remain bounded." },
  build: { label: "Build", unit: "0–1", min: 0, max: 1, def: 0.5, inc: 0.01, note: "Lean to heavy interpolation." },
  shoulderW: { label: "Shoulder Width", unit: "m", min: 0.32, max: 0.55, def: 0.42, inc: 0.005, note: "Clamped to waist × 1.3." },
  chest: { label: "Chest", unit: "m", min: 0.75, max: 1.3, def: 0.96, inc: 0.01, note: "Upper torso circumference." },
  waist: { label: "Waist", unit: "m", min: 0.6, max: 1.2, def: 0.82, inc: 0.01, note: "Minimum is chest × 0.65." },
  hip: { label: "Hip Width", unit: "m", min: 0.32, max: 0.55, def: 0.4, inc: 0.005, note: "Bi-trochanteric width." },
  legRatio: { label: "Leg Ratio", unit: "%h", min: 0.42, max: 0.54, def: 0.48, inc: 0.005, note: "42% short to 54% long." },
  armLen: { label: "Arm Length", unit: "m", min: 0.55, max: 0.85, def: 0.7, inc: 0.005, note: "Clamped to height × 0.45." },
  posture: { label: "Posture", unit: "deg", min: -10, max: 15, def: 0, inc: 1, note: "Straight to slouched." },
  headScale: { label: "Head Scale", unit: "×", min: 0.9, max: 1.15, def: 1, inc: 0.01, note: "Mii-style head proportion." },
  headShape: { label: "Head Shape", unit: "enum", min: 0, max: 4, def: 2, inc: 1, note: "Round, square, oval, long, wide." },
  skinTone: { label: "Skin", unit: "hex", def: "#C68660", note: "Fitzpatrick I–VI palette." },
  jaw: { label: "Jaw Width", unit: "0–1", min: 0.3, max: 1, def: 0.6, inc: 0.02, note: "Face width." },
  cheek: { label: "Cheek Height", unit: "0–1", min: 0, max: 1, def: 0.5, inc: 0.02, note: "Cheekbone height." },
  chin: { label: "Chin Projection", unit: "mm", min: -10, max: 15, def: 0, inc: 1, note: "Forward projection." },
  noseLen: { label: "Nose Length", unit: "mm", min: 35, max: 62, def: 48, inc: 0.5, note: "Nasion to tip." },
  noseW: { label: "Nose Width", unit: "mm", min: 28, max: 45, def: 34, inc: 0.5, note: "Alar width." },
  hairStyle: { label: "Hair Style", unit: "enum", min: 0, max: 9, def: 3, inc: 1, note: "Bald, buzz, afro, locs, braids, twists, fade, coils, long, mohawk." },
  hairLen: { label: "Hair Length", unit: "cm", min: 0, max: 60, def: 12, inc: 1, note: "Style-aware length." },
  hairColor: { label: "Hair Color", unit: "hex", def: "#111111", note: "Hair color." },
  facialHair: { label: "Facial Hair", unit: "enum", min: 0, max: 6, def: 0, inc: 1, note: "None through full beard." },
  eyeShape: { label: "Eye Shape", unit: "enum", min: 0, max: 5, def: 0, inc: 1, note: "Almond, round, narrow, wide, hooded, monolid." },
  eyeSize: { label: "Eye Size", unit: "mm", min: 20, max: 32, def: 26, inc: 0.5, note: "Fissure length." },
  eyeSpace: { label: "Eye Spacing", unit: "mm", min: 55, max: 72, def: 63, inc: 0.5, note: "Mean interpupillary distance." },
  eyeColor: { label: "Eye Color", unit: "hex", def: "#3B2F2F", note: "Eye color." },
  browStyle: { label: "Brow Style", unit: "enum", min: 0, max: 5, def: 2, inc: 1, note: "Thin, medium, thick, arched, straight, bushy." },
  browThick: { label: "Brow Thickness", unit: "0–1", min: 0.2, max: 1, def: 0.6, inc: 0.05, note: "Fine to bold." },
  outfit: { label: "Outfit", unit: "enum", min: 0, max: 7, def: 1, inc: 1, note: "Casual through base." },
  outColor: { label: "Outfit Color", unit: "hex", def: "#0F3D2E", note: "Outfit color." },
  pattern: { label: "Pattern", unit: "enum", min: 0, max: 4, def: 0, inc: 1, note: "Solid, camo, stripe, maze, RyGan print." },
  shoes: { label: "Shoes", unit: "enum", min: 0, max: 4, def: 1, inc: 1, note: "Bare, sneaker, boot, sandal, tactical." },
  glasses: { label: "Glasses", unit: "enum", min: 0, max: 4, def: 0, inc: 1, note: "None through tactical." },
  jewel: { label: "Jewellery", unit: "enum", min: 0, max: 4, def: 0, inc: 1, note: "Jewellery palette." },
  spineX: { label: "Spine Bend", unit: "deg", min: -20, max: 20, def: 0, inc: 1, note: "Flex." },
  spineY: { label: "Spine Twist", unit: "deg", min: -20, max: 20, def: 0, inc: 1, note: "Twist." },
  armL: { label: "Left Arm", unit: "deg", min: -90, max: 180, def: 15, inc: 2, note: "Flexion." },
  armR: { label: "Right Arm", unit: "deg", min: -90, max: 180, def: -15, inc: 2, note: "Flexion." },
  elbowL: { label: "Left Elbow", unit: "deg", min: 0, max: 150, def: 15, inc: 2, note: "Bend." },
  elbowR: { label: "Right Elbow", unit: "deg", min: 0, max: 150, def: 15, inc: 2, note: "Bend." },
  legL: { label: "Left Hip", unit: "deg", min: -30, max: 90, def: 0, inc: 2, note: "Pose." },
  legR: { label: "Right Hip", unit: "deg", min: -30, max: 90, def: 0, inc: 2, note: "Pose." },
  kneeL: { label: "Left Knee", unit: "deg", min: 0, max: 140, def: 5, inc: 2, note: "Bend." },
  kneeR: { label: "Right Knee", unit: "deg", min: 0, max: 140, def: 5, inc: 2, note: "Bend." },
  expr: { label: "Expression", unit: "enum", min: 0, max: 5, def: 0, inc: 1, note: "Neutral, smile, frown, surprised, focus, smirk." },
} as const;

export type AvatarSpecKey = keyof typeof PARAMS;
export type Avatar = { id: string; name: string; fav: string } & Record<AvatarSpecKey, number | string>;

export const DEFAULT_AVATAR: Avatar = {
  id: `op_${Date.now()}`, name: "", fav: "#06B6D4", height: 1.75, build: 0.5, shoulderW: 0.42, chest: 0.96, waist: 0.82, hip: 0.4, legRatio: 0.48, armLen: 0.7, posture: 0,
  headScale: 1, headShape: 2, skinTone: "#C68660", jaw: 0.6, cheek: 0.5, chin: 0, noseLen: 48, noseW: 34, hairStyle: 3, hairLen: 12, hairColor: "#111111", facialHair: 0,
  eyeShape: 0, eyeSize: 26, eyeSpace: 63, eyeColor: "#3B2F2F", browStyle: 2, browThick: 0.6, outfit: 1, outColor: "#0F3D2E", pattern: 0, shoes: 1, glasses: 0, jewel: 0,
  spineX: 0, spineY: 0, armL: 15, armR: -15, elbowL: 15, elbowR: 15, legL: 0, legR: 0, kneeL: 5, kneeR: 5, expr: 0,
};

export function clampAvatar(input: Partial<Avatar>): Avatar {
  const result = { ...DEFAULT_AVATAR, ...input } as Avatar;
  for (const key of Object.keys(PARAMS) as AvatarSpecKey[]) {
    const spec = PARAMS[key];
    const value = result[key];
    if (typeof spec.def === "string") continue;
    result[key] = Math.max(spec.min!, Math.min(spec.max!, Number(value))) as never;
  }
  result.waist = Math.max(Number(result.waist), Number(result.chest) * 0.65);
  result.shoulderW = Math.min(Number(result.shoulderW), Number(result.waist) * 1.3);
  result.armLen = Math.min(Number(result.armLen), Number(result.height) * 0.45);
  return result;
}
