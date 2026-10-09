import { OAUTH_STATE_COOKIE, encodeOAuthState } from "@shared/const";

export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const PACIN_RALLY_ICON = "/manus-storage/PacinRally_ade74441.png";
export const PACIN_CHESS_ICON = "/manus-storage/PacinChess_504690ab.png";
export const PACIN_POINT_ICON = "/manus-storage/PacinPoint_472781ef.png";
export const PACIN_POLY_ICON = "/manus-storage/PacinPoly_63e5e04f.png";
export const PACIN_GRAPH_ICON = "/manus-storage/PacinGraph_33a4c66b.png";
export const PACIN_PETS_ICON = "/manus-storage/PacinPets_f8860a15.png";

export const PACICHESS_LOGO = PACIN_CHESS_ICON;
export const PACINGPOLY_LOGO = PACIN_POLY_ICON;
export const PACINGAME_CANONICAL_LOGO = "/manus-storage/101867_23c4e8b0.jpg";
export const PACINGAME_LOGO = PACINGAME_CANONICAL_LOGO;
export const PACINGAME_HUB_ART = PACINGAME_CANONICAL_LOGO;
export const PACINPOLY_HUB_ART = "/manus-storage/89888_145a7d3b.jpg";
export const MYMY123_HUB_ART = PACIN_RALLY_ICON;
export const PACINGUY_PRODUCTIONS_LOGO = "/manus-storage/88671_c6d8b5c9.jpg";
export const PACINGUY_PRODUCTIONS_VIDEO = "/manus-storage/90151_67c7e69d.mp4";
export const PACINGUY_PRODUCTIONS_GIF = "/manus-storage/90152_1afea829.gif";
export const PACINGUY_CREDIT = "brought to you by the creative minds at PacinGuy Productions";
export const PACINGY_LOGO = "/manus-storage/100967_f2f77de8.jpg";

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

export const PACINGRID_LOGO = "/manus-storage/pacingrid-logo_c9c95b98.jpg";
export const PACINPERIMETER_LOGO = "/manus-storage/pacinperimeter-logo_7bed76bb.jpg";
export const PACEPOINT_LOGO = PACIN_POINT_ICON;
export const KINETIC_ORACLE_ART = "/manus-storage/90185_bb413ca3.jpg";
export const PACINGLEICH_LOGO = "/manus-storage/91580_a170b9f7.jpg";

export const PACIN_RIPOSTE_AVATARS = [
  { id: "mighty-mymy", name: "Mighty MyMy", image: "/manus-storage/92203_fd0967b7.jpg", fallback: "👑" },
  { id: "devastating-daylynn", name: "Devastating Daylynn", image: "/manus-storage/92165_f43d7c68.jpg", fallback: "🔥" },
  { id: "tenacious-tee", name: "Tenacious Tee", image: "/manus-storage/92201_6f9e84bc.jpg", fallback: "🌊" },
  { id: "kay-gee", name: "Kay Gee", image: "/manus-storage/92171_3be44abd.jpg", fallback: "🛡️" },
  { id: "electro-jen", name: "Electro Jen", image: "/manus-storage/92174_dcd97127.jpg", fallback: "⚡" },
] as const;
export const PACIN_RIPOSTE_LOGO = "/manus-storage/pacinriposte-logo_830b9731.jpg";

export const PACINPONG_LOGO = "/manus-storage/92772_529718b2.jpg";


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
export const PACIN_GROUNDS_ARBITRAGE_LOGO = "/manus-storage/pacingrounds-arbitrage_8e9bb4f8.jpg";
export const PACIN_GROUNDS_CARIBBEAN_LOGO = "/manus-storage/pacingrounds-caribbean_b1731c5f.jpg";
export const PACINYARD_LOGO = "/manus-storage/pacin-yard-caribbean-dominoes-cricket_974bf946.jpg";
export const PACINPETS_LOGO = PACIN_PETS_ICON;
export const PACINPUZZLE_LOGO = "/manus-storage/pacinpuzzle-logo_fa3e710f.jpg";
export const PACINLEAP_LOGO = "/manus-storage/pacinleap-logo_6f10bb43.jpg";

export const PACINPRESIDENTS_LOGO = "/manus-storage/pacinpresidents-logo_a71610bc.jpg";

export const PACINPOKER_LOGO = "/manus-storage/pacinpoker-logo_e67ab21e.jpg";

export const PACINPATH_LOGO = "/manus-storage/pacinpath-logo_dffbc5f4.jpg";
export const PACINPATCH_LOGO = "/manus-storage/pacinpatch-logo_34e7d0ba.jpg";
export const PACINPATCH_TRUTH_FOCUS_ART = "/manus-storage/pacinpatch-truth-focus_4bf8cb15.jpg";

export const PACINPETS_PIXEL_ROSTER = [
  { id: "gh0st-01", name: "Blinky", system: "GH0ST-01 // BLINKY.BIN", role: "Original PacinCore", image: "/manus-storage/93229_f18e24fe.jpg", fallback: "👻", tips: ["Tap edges for a secret Blinky dance.", "Feed power-dots to evolve eye color."] },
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

export const PACINHOCKEY_LOGO = "/manus-storage/pacin-hockey-badge_a913e387.jpg";
export const PACINHOCKEY_MASCOT = "/manus-storage/pacin-hockey-mascot_abc973dd.jpg";

export const PACINDROP_LOGO = "/manus-storage/pacindrop_ab70c19a.jpg";
export const PACINSTACK_LOGO = "/manus-storage/pacinstack_1e790e9a.jpg";
export const PACINPOP_LOGO = "/manus-storage/PacinPop_69e9834d.jpg";
export const PACIN3_LOGO = "/manus-storage/pacin3-match3-logo_bd438a4f.jpg";

export const PACINGRAPH_LOGO = PACIN_GRAPH_ICON;

export const PACINCARD_LOGO = "/manus-storage/pacin-cards_51a8b219.jpg";

export const PACINCONQUEST_LOGO = "/manus-storage/pacinconquest-world-domination_d2f07bc9.jpg";
export const PACINFLOW_LOGO = "/manus-storage/PacinFlow_fd708d3b.jpg";
export const PACINSOLITAIRE_LOGO = "/manus-storage/PacinSolitaire_aeca44cf.jpg";
export const PACINGIN_LOGO = "/manus-storage/PacinGin_0e9d669c.jpg";
export const PACINPULSE_LOGO = "/manus-storage/PacinPulse_8e1b46ca.jpg";

export const PACINSPADES_LOGO = "/manus-storage/PacinSpades_98f2004b.jpg";

export const PACINMEMO_LOGO = "/manus-storage/PacinMemo_cf7f237c.jpg";
export const PACINVAULT_LOGO = "/manus-storage/PacinVault_72a89131.jpg";
export const PACINTRACK_LOGO = "/manus-storage/PacinTrack_772e5f55.jpg";
export const PACINPORTAL_LOGO = "/manus-storage/PacinPortal_858d8f2b.jpg";
export const PACINCANTINA_LOGO = "/manus-storage/PacinCantina_9b72051a.jpg";
export const PACINLOG_LOGO = "/manus-storage/PacinLog_92c5730c.jpg";
export const PACINDOODLE_LOGO = "/manus-storage/PacinDoodle_eec22ea1.jpg";
export const PACINSORT_LOGO = "/manus-storage/PacinSort_a72b8b8f.jpg";
export const PACINBOUNCE_LOGO = "/manus-storage/PacinBounce_d3f4ab4e.jpg";
export const PACINBREATHE_LOGO = "/manus-storage/PacinBreathe_5d2eb931.jpg";
export const PACINDRUM_LOGO = "/manus-storage/PacinDrum_eb5f3121.jpg";
export const PACINKIDS_LOGO = "/manus-storage/PacinKids_9855faff.jpg";
export const PACINVANGUARD_LOGO = "/manus-storage/PacinVanguard_61b66933.jpg";
export const PACINPRIME_LOGO = "/manus-storage/PacinPrime_6a6d5cc1.jpg";
export const PACINARK_LOGO = "/manus-storage/PacinARK-pixel_eacdc98c.jpg";
export const PACINCAR_LOGO = PACINGAME_HUB_ART;
export const PACINSCRIBE_LOGO = "/manus-storage/PacinScribe_846af495.jpg";
export const PACINAUCTION_LOGO = "/manus-storage/PacinAUCTION_022121d1.jpg";
export const PACINDRONE_LOGO = "/manus-storage/PacinDRONE_3e8332a6.jpg";
export const PACINTRUCK_LOGO = "/manus-storage/PacinTRUCK_d91e5bf5.jpg";
export const PACINRC_LOGO = "/manus-storage/98796_9f54e937.jpg";
export const PACINHOPPER_LOGO = "/manus-storage/98825_5ac4c565.jpg";
export const PACINCHEF_LOGO = "/manus-storage/98824_d6b6dea7.jpg";
export const PACINWORDS_LOGO = "/manus-storage/98828_288baa19.jpg";
export const PACINSHADOW_LOGO = "/manus-storage/98830_72cb7570.jpg";
export const PACINCHAIN_LOGO = "/manus-storage/101122_df2a1b41.jpg";
export const PACINGARDEN_LOGO = "/manus-storage/98860_19c832d5.jpg";
export const PACINGEAR_LOGO = "/manus-storage/99230_b9e51e37.jpg";
export const PACINFIT_LOGO = "/manus-storage/99258_3e022986.jpg";

export const PACINFIT_EXERCISE_ART = "/manus-storage/99273_9ba42389.jpg";
export const PACINPEACE_LOGO = "/manus-storage/99651_7832d2bb.jpg";
