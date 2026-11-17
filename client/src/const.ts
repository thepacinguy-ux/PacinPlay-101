import { OAUTH_STATE_COOKIE, encodeOAuthState } from "@shared/const";

export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const PACIN_RALLY_ICON = "/manus-storage/102039_12b633a6.jpg";
export const PACIN_CHESS_ICON = "/manus-storage/102104_951a6c05.jpg";
export const PACIN_POINT_ICON = "/manus-storage/106782_2eea0e39.jpg";
export const PACIN_POLY_ICON = "/manus-storage/106781_621bc048.jpg";
export const PACIN_GRAPH_ICON = "/manus-storage/106955_47673cff.jpg";
export const PACIN_PETS_ICON = "/manus-storage/102004_1ed39516.jpg";
export const PACINROOTS_LOGO = "/manus-storage/PacinRoots_PLUSH_FINAL_413a06d8.jpg";
export const PACINSESSION_LOGO = "/manus-storage/109839_bc2e9199.jpg";
export const PACINTRIVIA_LOGO = "/manus-storage/110016_6a1a5600.jpg";
export const PACINJONG_LOGO = "/manus-storage/PacinJong_GLOSSY_FINAL_d0e1f846.jpg";
export const PACINORBIT_LOGO = "/manus-storage/PacinOrbit_CARTOON_FINAL_eb118e5f.jpg";

export const PACICHESS_LOGO = "/manus-storage/107388_eef1eefa.jpg";
export const PACINGPOLY_LOGO = PACIN_POLY_ICON;
// Final flat 2D Rygan + PacinGame artwork; do not replace with retired or 3D marks.
export const PACINGAME_CANONICAL_LOGO = "/manus-storage/107493_7cec6f8b.jpg";
export const PACINGAME_LOGO = PACINGAME_CANONICAL_LOGO;
export const PACINGAME_HUB_ART = PACINGAME_CANONICAL_LOGO;
export const PACINPOLY_HUB_ART = "/manus-storage/89888_145a7d3b.jpg";
export const MYMY123_HUB_ART = PACIN_RALLY_ICON;
export const PACINGUY_PRODUCTIONS_LOGO = "/manus-storage/88671_c6d8b5c9.jpg";
export const PACINGUY_PRODUCTIONS_HEADER_LOGO = "/manus-storage/107119_bb56a68a.jpg";
export const PACINGUY_PRODUCTIONS_VIDEO = "/manus-storage/90151_67c7e69d.mp4";
export const PACINGUY_PRODUCTIONS_GIF = "/manus-storage/90152_1afea829.gif";
export const PACINGUY_CREDIT = "brought to you by the creative minds at PacinGuy Productions";
export const PACINGY_LOGO = "/manus-storage/107389_fd939e43.jpg";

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

export const PACINGRID_LOGO = "/manus-storage/101962_615c2476.jpg";
export const PACINPERIMETER_LOGO = "/manus-storage/102103_f79f4c71.jpg";
export const PACEPOINT_LOGO = PACIN_POINT_ICON;
export const KINETIC_ORACLE_ART = "/manus-storage/90185_bb413ca3.jpg";
export const PACINGLEICH_LOGO = "/manus-storage/106954_321e168d.jpg";

export const PACIN_RIPOSTE_AVATARS = [
  { id: "mighty-mymy", name: "Mighty MyMy", image: "/manus-storage/92203_fd0967b7.jpg", fallback: "👑" },
  { id: "devastating-daylynn", name: "Devastating Daylynn", image: "/manus-storage/92165_f43d7c68.jpg", fallback: "🔥" },
  { id: "tenacious-tee", name: "Tenacious Tee", image: "/manus-storage/92201_6f9e84bc.jpg", fallback: "🌊" },
  { id: "kay-gee", name: "Kay Gee", image: "/manus-storage/92171_3be44abd.jpg", fallback: "🛡️" },
  { id: "electro-jen", name: "Electro Jen", image: "/manus-storage/92174_dcd97127.jpg", fallback: "⚡" },
] as const;
export const PACIN_RIPOSTE_LOGO = "/manus-storage/101921_c2e9c467.jpg";
export const PACINPONG_LOGO = "/manus-storage/101924_e036cf9e.jpg";


export const PACINPONG_OPPONENTS = [
  { id: "demmy", name: "Demmy", subtitle: "The Solid Profiler", description: "Balanced tracking and fundamental pressure.", image: "/manus-storage/92203_fd0967b7.jpg", fallback: "🧭", accent: "#f59e0b" },
  { id: "ohelle", name: "OhElle", subtitle: "The Tactical Attacker", description: "Sharp angles and immediate kinetic pressure.", image: "/manus-storage/92165_f43d7c68.jpg", fallback: "🔥", accent: "#ef4444" },
  { id: "ryegee", name: "Rye Gee", subtitle: "The Prophylactic Defender", description: "Patient perimeter coverage and denial.", image: "/manus-storage/92201_6f9e84bc.jpg", fallback: "🛡️", accent: "#0ea5e9" },
  { id: "kaygee", name: "Kay Gee", subtitle: "The Positional Master", description: "Quiet positioning with disciplined recovery.", image: "/manus-storage/92171_3be44abd.jpg", fallback: "♟️", accent: "#8b5cf6" },
  { id: "jalissagee", name: "Jalisa Gee", subtitle: "The Gambit Player", description: "Unorthodox reads and deceptive timing.", image: "/manus-storage/92174_dcd97127.jpg", fallback: "🃏", accent: "#ec4899" },
  { id: "ayegee", name: "Aye Gee", subtitle: "The Romantic Attacker", description: "High-variance movement and relentless initiative.", image: "/manus-storage/91561_4aa0f21a.jpg", fallback: "⚡", accent: "#f97316" },
  { id: "onyx", name: "Onyx", subtitle: "The Endgame Technician", description: "Conservative lines and precise conversion.", image: "/manus-storage/91567_b50a7c3f.jpg", fallback: "◼️", accent: "#475569" },
  { id: "electrojen", name: "Electro Jen", subtitle: "The Initiative Player", description: "Fast forcing responses and tempo control.", image: "/manus-storage/91563_4dbce35d.jpg", fallback: "⚙️", accent: "#14b8a6" },
] as const;

export const PACINGROUNDS_LOGO = "/manus-storage/pacingrounds-logo_999db8a0.jpg";
export const PACIN_GROUNDS_ARBITRAGE_LOGO = "/manus-storage/101958_8295651d.jpg";
export const PACIN_GROUNDS_CARIBBEAN_LOGO = "/manus-storage/pacingrounds-caribbean_b1731c5f.jpg";
export const PACINYARD_LOGO = "/manus-storage/102037_c3fa387c.jpg";
export const PACINPETS_LOGO = PACIN_PETS_ICON;
export const PACINPUZZLE_LOGO = "/manus-storage/106961_acc6b1a6.jpg";
export const PACINLEAP_LOGO = "/manus-storage/102102_d6c81381.jpg";

export const PACINPRESIDENTS_LOGO = "/manus-storage/pacinpresidents-logo_a71610bc.jpg";

export const PACINPOKER_LOGO = "/manus-storage/101992_649583fb.jpg";
export const PACINJACK_LOGO = "/manus-storage/107512_b7a4fd9c.jpg";
export const PACINKING_LOGO = "/manus-storage/107588_c8735ee2.jpg";

export const PACINPATH_LOGO = "/manus-storage/101913_0d27cafe.jpg";
export const PACINPATCH_LOGO = "/manus-storage/102008_bb06ebce.jpg";
export const PACINPATCH_TRUTH_FOCUS_ART = "/manus-storage/pacinpatch-truth-focus_4bf8cb15.jpg";

export const PACINPETS_PIXEL_ROSTER = [
  { id: "core-01", name: "Blinky", system: "CORE-01 // BLINKY.BIN", role: "Original PacinCore", image: "/manus-storage/93229_f18e24fe.jpg", fallback: "🪐", tips: ["Tap edges for a secret Blinky dance.", "Feed power-dots to evolve eye color."] },
  { id: "fel1n-02", name: "Marmalade OS", system: "FEL1N-02 // MARM.OS", role: "Sunbeam seeker", image: "/manus-storage/93234_ceb5d394.jpg", fallback: "🐱", tips: ["Play often to avoid knock-over mode.", "Sunbeam routines improve purr stability."] },
  { id: "k9-03", name: "Fetch.exe", system: "K9-03 // FETCH.EXE", role: "Good boi protocol", image: "/manus-storage/93233_39a49166.jpg", fallback: "🐶", tips: ["Play increases tail-wag bandwidth.", "Check the mail icon for bonus barks."] },
  { id: "chick-04", name: "Chirp OS", system: "CHIRP-04 // CHIRP.OS", role: "Signal scout", image: "/manus-storage/93228_64725f4e.jpg", fallback: "🐥", tips: ["Use calm care to stabilize chirp frequency."] },
  { id: "bunny-05", name: "Hopware", system: "BUN-05 // HOPWARE", role: "Gentle jumper", image: "/manus-storage/93227_0bd957ba.jpg", fallback: "🐰", tips: ["Clean routines improve hop confidence."] },
  { id: "dino-06", name: "DinoCache", system: "DINO-06 // DINOCACHE", role: "Heavy defender", image: "/manus-storage/93230_31292784.jpg", fallback: "🦖", tips: ["Kinetic calibration unlocks sturdy movement."] },
  { id: "bat-07", name: "NightShift", system: "BAT-07 // NIGHTSHIFT", role: "Dark-mode watcher", image: "/manus-storage/93226_1887ce44.jpg", fallback: "🦇", tips: ["Rest helps restore nocturnal energy."] },
  { id: "bear-08", name: "Bearware", system: "BEAR-08 // BEARWARE", role: "Warm-base operator", image: "/manus-storage/93238_83ab79aa.jpg", fallback: "🐻", tips: ["Nurture actions reinforce base stability."] },
  { id: "cat-09", name: "Mochi Mouse", system: "MOCHI-09 // MOUSE.OS", role: "Curious scanner", image: "/manus-storage/93237_94d4d484.jpg", fallback: "🐭", tips: ["Explore care actions to raise mood."] },
  { id: "blob-10", name: "Aqua Blob", system: "AQUA-10 // BLOB.BIN", role: "Fluid navigator", image: "/manus-storage/93236_fc861deb.jpg", fallback: "💧", tips: ["Balanced care keeps the fluid core bright."] },
] as const;

export const PACINHOCKEY_LOGO = "/manus-storage/101909_8f059489.jpg";
export const PACINHOCKEY_MASCOT = "/manus-storage/pacin-hockey-mascot_abc973dd.jpg";

export const PACINDROP_LOGO = "/manus-storage/101915_67424b78.jpg";
export const PACINSTACK_LOGO = "/manus-storage/101917_a1a4cf91.jpg";
export const PACINPOP_LOGO = "/manus-storage/101911_e61258b8.jpg";
export const PACIN3_LOGO = "/manus-storage/pacin3-match3-logo_bd438a4f.jpg";

export const PACINGRAPH_LOGO = PACIN_GRAPH_ICON;

export const PACINCARD_LOGO = "/manus-storage/101994_3c804c8a.jpg";

export const PACINCONQUEST_LOGO = "/manus-storage/101960_11e2b1ee.jpg";
export const PACINGARI_LOGO = "/manus-storage/103475_b252f18a.jpg";
export const PACINFOOT_LOGO = "/manus-storage/103938_4de70770.jpg";
export const PACINSLAM_LOGO = "/manus-storage/103937_30a6d85f.jpg";
export const PACINPUTT_LOGO = "/manus-storage/103936_9a955705.jpg";
export const PACINFLOW_LOGO = "/manus-storage/102532_2323df10.jpg";
export const PACINFLOW_FOCUS_ART = PACINFLOW_LOGO;
export const PACINFLOW_BREATH_THUMBNAIL = "/manus-storage/102526_eb6e7253.jpg";
export const PACINFLOW_TASK_ART = "/manus-storage/102531_412a104c.jpg";
export const PACINFLOW_TASK_LOCKED_ART = "/manus-storage/102535_f0cf797f.jpg";
export const PACINFLOW_YOGA_ART = "/manus-storage/102527_0c055842.jpg";
export const PACINFLOW_YOGA_LOCKED_ART = "/manus-storage/102536_494b3180.jpg";
export const PACINSOLITAIRE_LOGO = "/manus-storage/101998_12f799c5.jpg";
export const PACINGIN_LOGO = "/manus-storage/102002_bfdad9e9.jpg";
export const PACINPULSE_LOGO = "/manus-storage/102033_b886fc06.jpg";

export const PACINSPADES_LOGO = "/manus-storage/102014_0cadc45d.jpg";

export const PACINMEMO_LOGO = "/manus-storage/102041_3aa469d8.jpg";
export const PACINVAULT_LOGO = "/manus-storage/106956_a2f68984.jpg";
export const PACINTRACK_LOGO = "/manus-storage/102043_2ee90811.jpg";
export const PACINWAVE_LOGO = "/manus-storage/107348_5a9251a9.jpg";
export const PACINPROCESSOR_LOGO = "/manus-storage/108091_db9f3fbd.jpg";
export const PACINPORTAL_LOGO = "/manus-storage/101926_abf125d5.jpg";
export const PACINCANTINA_LOGO = "/manus-storage/102006_cf607d87.jpg";
export const PACINLOG_LOGO = "/manus-storage/102045_21630b65.jpg";
export const PACINDOODLE_LOGO = "/manus-storage/101838_95574cc6.jpg";
export const PACINSORT_LOGO = "/manus-storage/102047_29b485f6.jpg";
export const PACINBOUNCE_LOGO = "/manus-storage/101950_9a448c7f.jpg";
export const PACINBREATHE_LOGO = "/manus-storage/102065_b4320fd2.jpg";
export const PACINDRUM_LOGO = "/manus-storage/102000_1da51589.jpg";
export const PACINKIDS_LOGO = "/manus-storage/PacinKids_9855faff.jpg";
export const PACINVANGUARD_LOGO = "/manus-storage/PacinVanguard_61b66933.jpg";
export const PACINPRIME_LOGO = "/manus-storage/PacinPrime_6a6d5cc1.jpg";
export const PACINARK_LOGO = "/manus-storage/PacinARK-pixel_eacdc98c.jpg";
export const PACINCAR_LOGO = "/manus-storage/101969_6146bc76.jpg";
export const PACINSCRIBE_LOGO = "/manus-storage/101996_141f2c84.jpg";
export const PACINAUCTION_LOGO = "/manus-storage/106783_16ba5909.jpg";
export const PACINDRONE_LOGO = "/manus-storage/101919_665f24fa.jpg";
export const PACINVADERS_LOGO = PACINDRONE_LOGO;
export const PACINTRUCK_LOGO = "/manus-storage/101948_bf0e4355.jpg";
export const PACINRC_LOGO = "/manus-storage/101954_4285e044.jpg";
export const PACINHOPPER_LOGO = "/manus-storage/101964_ddf18e45.jpg";
export const PACINPRINCE_LOGO = "/manus-storage/101928_302ca8b9.jpg";
export const PACINCHEF_LOGO = "/manus-storage/102075_9d43e3bc.jpg";
export const PACINWORDS_LOGO = "/manus-storage/107392_105c2afe.jpg";
export const PACINSHADOW_LOGO = "/manus-storage/98830_72cb7570.jpg";
// Legacy source contract retained for existing regression consumers; the active managed asset is the supplied green CHAIN logo.
// PACINCHAIN_LOGO = "/manus-storage/102077_2d11039b.jpg"
export const PACINCHAIN_LOGO = "/manus-storage/107387_70cdfb00.jpg";
export const PACINGARDEN_LOGO = "/manus-storage/102069_51ab46f1.jpg";
export const PACINGEAR_LOGO = "/manus-storage/102073_eff40964.jpg";
export const PACINFIT_LOGO = "/manus-storage/102067_80f1bdc0.jpg";

export const PACINFIT_EXERCISE_ART = "/manus-storage/99273_9ba42389.jpg";
export const PACINPEACE_LOGO = "/manus-storage/102071_f9edb2da.jpg";
export const PACINPEOPLE_LOGO = "/manus-storage/107040_4c0d3d0e.jpg";
