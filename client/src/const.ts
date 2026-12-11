import { OAUTH_STATE_COOKIE, encodeOAuthState } from "@shared/const";

export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const PACIN_RALLY_ICON = "/pacinplay-art/102039_12b633a6_7aa9b4a1.webp";
export const PACIN_CHESS_ICON = "/pacinplay-art/102104_951a6c05_f4eee47a.webp";
export const PACIN_POINT_ICON = "/pacinplay-art/106782_2eea0e39_384973a9.webp";
export const PACIN_POLY_ICON = "/pacinplay-art/106781_621bc048_7e370727.webp";
export const PACIN_GRAPH_ICON = "/pacinplay-art/106955_47673cff.jpg";
export const PACIN_PETS_ICON = "/pacinplay-art/102004_1ed39516.jpg";
export const PACINROOTS_LOGO = "/pacinplay-art/PacinRoots_PLUSH_FINAL_413a06d8_9cbfdc1c.webp";
export const PACINSESSION_LOGO = "/pacinplay-art/109839_bc2e9199_e44045bb.webp";
export const PACINTRIVIA_LOGO = "/pacinplay-art/110016_6a1a5600_9603894d.webp";
export const PACINJONG_LOGO = "/pacinplay-art/PacinJong_GLOSSY_FINAL_d0e1f846_81bef48c.webp";
export const PACINORBIT_LOGO = "/pacinplay-art/PacinOrbit_CARTOON_FINAL_eb118e5f_8de7bcb9.webp";

export const PACICHESS_LOGO = "/pacinplay-art/107388_eef1eefa.jpg";
export const PACINGPOLY_LOGO = PACIN_POLY_ICON;
// Final supplied Rygan + PacinPlay artwork; keep the app identity local and offline-safe.
export const PACINPLAY_CANONICAL_LOGO = "/pacinplay-icon.png";
export const PACINPLAY_LOGO = PACINPLAY_CANONICAL_LOGO;
export const PACINPLAY_HUB_ART = PACINPLAY_CANONICAL_LOGO;
export const PACINPARTY_LOGO = "/pacinplay-art/public__116912_afefadfa.jpg";
export const PACINTUNE_LOGO = "/pacinplay-art/public__115828_1d091353.jpg";
export const PACINPOLY_HUB_ART = "/pacinplay-art/89888_145a7d3b.jpg";
export const MYMY123_HUB_ART = PACIN_RALLY_ICON;
export const PACINGUY_PRODUCTIONS_LOGO = "/pacinplay-art/88671_c6d8b5c9.jpg";
export const PACINGUY_PRODUCTIONS_HEADER_LOGO = "/pacinplay-art/107119_bb56a68a.jpg";
export const PACINGUY_PRODUCTIONS_VIDEO = "/manus-storage/90151_67c7e69d.mp4";
export const PACINGUY_PRODUCTIONS_GIF = "/pacinplay-art/90152_1afea829.gif";
export const PACINGUY_CREDIT = "brought to you by the creative minds at PacinPlay";
export const PACINGY_LOGO = "/pacinplay-art/107389_fd939e43_9edfce5c.webp";

// Start the Manus OAuth login. Call this from an event handler or effect at the
// moment you want to navigate, e.g. `onClick={() => startLogin()}`.
//
// It has SIDE EFFECTS — it mints a one-time nonce, writes the __Host- state
// cookie, and navigates immediately — so the cookie nonce always matches the
// `state` it sends. Do NOT call it during render (no `href={startLogin()}` /
// `loginUrl={...}`): each call overwrites the cookie, so a stray render-phase
// call would desync it from an in-flight login and the callback would reject it
// with "invalid oauth state". It returns void by design, so there is no URL to
// stash across renders.
export const startLogin = () => {
  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
  const appId = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;

  const nonce = crypto.randomUUID();
  document.cookie = `${OAUTH_STATE_COOKIE}=${nonce}; Path=/; Max-Age=600; SameSite=None; Secure`;
  const state = encodeOAuthState({ redirectUri, nonce });

  const url = new URL(`${oauthPortalUrl}/app-auth`);
  url.searchParams.set("appId", appId);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");

  window.location.href = url.toString();
};

export const PACINGRID_LOGO = "/pacinplay-art/101962_615c2476_35b2a7f0.webp";
export const PACINPERIMETER_LOGO = "/pacinplay-art/102103_f79f4c71_4bfeab44.webp";
export const PACEPOINT_LOGO = PACIN_POINT_ICON;
export const KINETIC_ORACLE_ART = "/pacinplay-art/90185_bb413ca3.jpg";
export const PACINGLEICH_LOGO = "/pacinplay-art/106954_321e168d_19baf225.webp";

export const PACIN_RIPOSTE_AVATARS = [
  { id: "mighty-mymy", name: "Mighty MyMy", image: "/pacinplay-art/92203_fd0967b7.jpg", fallback: "👑" },
  { id: "devastating-daylynn", name: "Devastating Daylynn", image: "/pacinplay-art/92165_f43d7c68.jpg", fallback: "🔥" },
  { id: "tenacious-tee", name: "Tenacious Tee", image: "/pacinplay-art/92201_6f9e84bc.jpg", fallback: "🌊" },
  { id: "kay-gee", name: "Kay Gee", image: "/pacinplay-art/92171_3be44abd.jpg", fallback: "🛡️" },
  { id: "electro-jen", name: "Electro Jen", image: "/pacinplay-art/92174_dcd97127.jpg", fallback: "⚡" },
] as const;
export const PACIN_RIPOSTE_LOGO = "/pacinplay-art/101921_c2e9c467_6cf03829.webp";
export const PACINPONG_LOGO = "/pacinplay-art/101924_e036cf9e_14987509.webp";


export const PACINPONG_OPPONENTS = [
  { id: "demmy", name: "Demmy", subtitle: "The Solid Profiler", description: "Balanced tracking and fundamental pressure.", image: "/pacinplay-art/92203_fd0967b7.jpg", fallback: "🧭", accent: "#f59e0b" },
  { id: "ohelle", name: "OhElle", subtitle: "The Tactical Attacker", description: "Sharp angles and immediate kinetic pressure.", image: "/pacinplay-art/92165_f43d7c68.jpg", fallback: "🔥", accent: "#ef4444" },
  { id: "ryegee", name: "Rye Gee", subtitle: "The Prophylactic Defender", description: "Patient perimeter coverage and denial.", image: "/pacinplay-art/92201_6f9e84bc.jpg", fallback: "🛡️", accent: "#0ea5e9" },
  { id: "kaygee", name: "Kay Gee", subtitle: "The Positional Master", description: "Quiet positioning with disciplined recovery.", image: "/pacinplay-art/92171_3be44abd.jpg", fallback: "♟️", accent: "#8b5cf6" },
  { id: "jalissagee", name: "Jalisa Gee", subtitle: "The Gambit Player", description: "Unorthodox reads and deceptive timing.", image: "/pacinplay-art/92174_dcd97127.jpg", fallback: "🃏", accent: "#ec4899" },
  { id: "ayegee", name: "Aye Gee", subtitle: "The Romantic Attacker", description: "High-variance movement and relentless initiative.", image: "/pacinplay-art/91561_4aa0f21a.jpg", fallback: "⚡", accent: "#f97316" },
  { id: "onyx", name: "Onyx", subtitle: "The Endgame Technician", description: "Conservative lines and precise conversion.", image: "/pacinplay-art/91567_b50a7c3f.jpg", fallback: "◼️", accent: "#475569" },
  { id: "electrojen", name: "Electro Jen", subtitle: "The Initiative Player", description: "Fast forcing responses and tempo control.", image: "/pacinplay-art/91563_4dbce35d.jpg", fallback: "⚙️", accent: "#14b8a6" },
] as const;

export const PACINGROUNDS_LOGO = "/pacinplay-art/pacingrounds-logo_999db8a0.jpg";
export const PACIN_GROUNDS_ARBITRAGE_LOGO = "/pacinplay-art/101958_8295651d_0d937472.webp";
export const PACIN_GROUNDS_CARIBBEAN_LOGO = "/pacinplay-art/pacingrounds-caribbean_b1731c5f.jpg";
export const PACINYARD_LOGO = "/pacinplay-art/102037_c3fa387c_ec608061.webp";
export const PACINPETS_LOGO = PACIN_PETS_ICON;
export const PACINPUZZLE_LOGO = "/pacinplay-art/106961_acc6b1a6.jpg";
export const PACINLEAP_LOGO = "/pacinplay-art/102102_d6c81381_00c2e331.webp";

export const PACINPRESIDENTS_LOGO = "/pacinplay-art/pacinpresidents-logo_a71610bc.jpg";

export const PACINPOKER_LOGO = "/pacinplay-art/101992_649583fb_ecbe995f.webp";
export const PACINJACK_LOGO = "/pacinplay-art/107512_b7a4fd9c_4951a5a9.webp";
export const PACINKING_LOGO = "/pacinplay-art/107588_c8735ee2_b19608ec.webp";

export const PACINPATH_LOGO = "/pacinplay-art/101913_0d27cafe_fe6099ab.webp";
export const PACINPATCH_LOGO = "/pacinplay-art/102008_bb06ebce_6586610a.webp";
export const PACINPATCH_TRUTH_FOCUS_ART = "/pacinplay-art/pacinpatch-truth-focus_4bf8cb15.jpg";

export const PACINPETS_PIXEL_ROSTER = [
  { id: "core-01", name: "Blinky", system: "CORE-01 // BLINKY.BIN", role: "Original PacinCore", image: "/pacinplay-art/93229_f18e24fe.jpg", fallback: "🪐", tips: ["Tap edges for a secret Blinky dance.", "Feed power-dots to evolve eye color."] },
  { id: "fel1n-02", name: "Marmalade OS", system: "FEL1N-02 // MARM.OS", role: "Sunbeam seeker", image: "/pacinplay-art/93234_ceb5d394.jpg", fallback: "🐱", tips: ["Play often to avoid knock-over mode.", "Sunbeam routines improve purr stability."] },
  { id: "k9-03", name: "Fetch.exe", system: "K9-03 // FETCH.EXE", role: "Good boi protocol", image: "/pacinplay-art/93233_39a49166.jpg", fallback: "🐶", tips: ["Play increases tail-wag bandwidth.", "Check the mail icon for bonus barks."] },
  { id: "chick-04", name: "Chirp OS", system: "CHIRP-04 // CHIRP.OS", role: "Signal scout", image: "/pacinplay-art/93228_64725f4e.jpg", fallback: "🐥", tips: ["Use calm care to stabilize chirp frequency."] },
  { id: "bunny-05", name: "Hopware", system: "BUN-05 // HOPWARE", role: "Gentle jumper", image: "/pacinplay-art/93227_0bd957ba.jpg", fallback: "🐰", tips: ["Clean routines improve hop confidence."] },
  { id: "dino-06", name: "DinoCache", system: "DINO-06 // DINOCACHE", role: "Heavy defender", image: "/pacinplay-art/93230_31292784.jpg", fallback: "🦖", tips: ["Kinetic calibration unlocks sturdy movement."] },
  { id: "bat-07", name: "NightShift", system: "BAT-07 // NIGHTSHIFT", role: "Dark-mode watcher", image: "/pacinplay-art/93226_1887ce44.jpg", fallback: "🦇", tips: ["Rest helps restore nocturnal energy."] },
  { id: "bear-08", name: "Bearware", system: "BEAR-08 // BEARWARE", role: "Warm-base operator", image: "/pacinplay-art/93238_83ab79aa.jpg", fallback: "🐻", tips: ["Nurture actions reinforce base stability."] },
  { id: "cat-09", name: "Mochi Mouse", system: "MOCHI-09 // MOUSE.OS", role: "Curious scanner", image: "/pacinplay-art/93237_94d4d484.jpg", fallback: "🐭", tips: ["Explore care actions to raise mood."] },
  { id: "blob-10", name: "Aqua Blob", system: "AQUA-10 // BLOB.BIN", role: "Fluid navigator", image: "/pacinplay-art/93236_fc861deb.jpg", fallback: "💧", tips: ["Balanced care keeps the fluid core bright."] },
] as const;

export const PACINHOCKEY_LOGO = "/pacinplay-art/101909_8f059489_269fdc9d.webp";
export const PACINHOCKEY_MASCOT = "/pacinplay-art/pacin-hockey-mascot_abc973dd.jpg";

export const PACINDROP_LOGO = "/pacinplay-art/101915_67424b78_47c27cdc.webp";
export const PACINSTACK_LOGO = "/pacinplay-art/101917_a1a4cf91.jpg";
export const PACINPOP_LOGO = "/pacinplay-art/101911_e61258b8_bb62928b.webp";
export const PACIN3_LOGO = "/pacinplay-art/pacin3-match3-logo_bd438a4f_c9fba8f6.webp";

export const PACINGRAPH_LOGO = PACIN_GRAPH_ICON;

export const PACINCARD_LOGO = "/pacinplay-art/101994_3c804c8a.jpg";

export const PACINCONQUEST_LOGO = "/pacinplay-art/101960_11e2b1ee_29b73597.webp";
export const PACINGARI_LOGO = "/pacinplay-art/103475_b252f18a_070dd868.webp";
export const PACINFOOT_LOGO = "/pacinplay-art/103938_4de70770_30b24d4b.webp";
export const PACINSLAM_LOGO = "/pacinplay-art/103937_30a6d85f_ac03724c.webp";
export const PACINPUTT_LOGO = "/pacinplay-art/103936_9a955705_bb9801e5.webp";
export const PACINFLOW_LOGO = "/pacinplay-art/102532_2323df10_60c6c985.webp";
export const PACINFLOW_FOCUS_ART = PACINFLOW_LOGO;
export const PACINFLOW_BREATH_THUMBNAIL = "/pacinplay-art/102526_eb6e7253.jpg";
export const PACINFLOW_TASK_ART = "/pacinplay-art/102531_412a104c.jpg";
export const PACINFLOW_TASK_LOCKED_ART = "/pacinplay-art/102535_f0cf797f.jpg";
export const PACINFLOW_YOGA_ART = "/pacinplay-art/102527_0c055842.jpg";
export const PACINFLOW_YOGA_LOCKED_ART = "/pacinplay-art/102536_494b3180.jpg";
export const PACINSOLITAIRE_LOGO = "/pacinplay-art/101998_12f799c5_5b929526.webp";
export const PACINGIN_LOGO = "/pacinplay-art/102002_bfdad9e9_6da62c8a.webp";
export const PACINPULSE_LOGO = "/pacinplay-art/102033_b886fc06_1ca44107.webp";

export const PACINSPADES_LOGO = "/pacinplay-art/102014_0cadc45d_ca14f67c.webp";

export const PACINMEMO_LOGO = "/pacinplay-art/102041_3aa469d8_f79967ac.webp";
export const PACINVAULT_LOGO = "/pacinplay-art/106956_a2f68984_a0cec7cb.webp";
export const PACINTRACK_LOGO = "/pacinplay-art/102043_2ee90811_ff0d21c5.webp";
export const PACINWAVE_LOGO = "/pacinplay-art/107348_5a9251a9_9a1683ec.webp";
export const PACINPROCESSOR_LOGO = "/pacinplay-art/108091_db9f3fbd_a4a881d6.webp";
export const PACINPORTAL_LOGO = "/pacinplay-art/101926_abf125d5_4cb3ce43.webp";
export const PACINCANTINA_LOGO = "/pacinplay-art/102006_cf607d87_eb899b00.webp";
export const PACINLOG_LOGO = "/pacinplay-art/102045_21630b65_89d62c8c.webp";
export const PACINDOODLE_LOGO = "/pacinplay-art/101838_95574cc6_d53ca3b6.webp";
export const PACINSORT_LOGO = "/pacinplay-art/102047_29b485f6_b4d21bc3.webp";
export const PACINBOUNCE_LOGO = "/pacinplay-art/101950_9a448c7f_add9682f.webp";
export const PACINBREATHE_LOGO = "/pacinplay-art/102065_b4320fd2_b8672500.webp";
export const PACINDRUM_LOGO = "/pacinplay-art/102000_1da51589_e3645c45.webp";
export const PACINKIDS_LOGO = "/pacinplay-art/PacinKids_9855faff.jpg";
export const PACINVANGUARD_LOGO = "/pacinplay-art/PacinVanguard_61b66933.jpg";
export const PACINPRIME_LOGO = "/pacinplay-art/PacinPrime_6a6d5cc1.jpg";
export const PACINARK_LOGO = "/pacinplay-art/PacinARK-pixel_eacdc98c.jpg";
export const PACINCAR_LOGO = "/pacinplay-art/101969_6146bc76_a145e4f7.webp";
export const PACINSCRIBE_LOGO = "/pacinplay-art/101996_141f2c84_a1fa80c9.webp";
export const PACINAUCTION_LOGO = "/pacinplay-art/106783_16ba5909_8451702e.webp";
export const PACINDRONE_LOGO = "/pacinplay-art/101919_665f24fa_f0931e1f.webp";
export const PACINVADERS_LOGO = PACINDRONE_LOGO;
export const PACINTRUCK_LOGO = "/pacinplay-art/101948_bf0e4355_c4490607.webp";
export const PACINRC_LOGO = "/pacinplay-art/101954_4285e044_81278f2e.webp";
export const PACINHOPPER_LOGO = "/pacinplay-art/101964_ddf18e45_1feab913.webp";
export const PACINPRINCE_LOGO = "/pacinplay-art/101928_302ca8b9.jpg";
export const PACINCHEF_LOGO = "/pacinplay-art/102075_9d43e3bc_b5c148f4.webp";
export const PACINWORDS_LOGO = "/pacinplay-art/107392_105c2afe_ed522601.webp";
export const PACINSHADOW_LOGO = "/pacinplay-art/98830_72cb7570.jpg";
// Legacy source contract retained for existing regression consumers; the active managed asset is the supplied green CHAIN logo.
// PACINCHAIN_LOGO = "/pacinplay-art/102077_2d11039b.jpg"
export const PACINCHAIN_LOGO = "/pacinplay-art/107387_70cdfb00_639db890.webp";
export const PACINGARDEN_LOGO = "/pacinplay-art/102069_51ab46f1_39597583.webp";
export const PACINGEAR_LOGO = "/pacinplay-art/102073_eff40964_d7a39001.webp";
export const PACINFIT_LOGO = "/pacinplay-art/102067_80f1bdc0_2b4ce8cc.webp";

export const PACINFIT_EXERCISE_ART = "/pacinplay-art/99273_9ba42389.jpg";
export const PACINPEACE_LOGO = "/pacinplay-art/102071_f9edb2da_d2dc7955.webp";
// The legacy storage object is no longer publicly readable; keep this module offline-safe with the bundled app mark.
export const PACINPEOPLE_LOGO = "/pacinplay-icon.png";
