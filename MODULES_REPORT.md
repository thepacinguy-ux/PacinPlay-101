# PacinPlay Modules Report

**Audit date:** 2026-11-28  
**Audited build:** Web checkpoint `d081a30c`  
**Scope:** Read-only repository and route audit. No module behavior was changed and nothing was published during this audit.

## Audit methodology and confidence

The tables below reconcile the canonical catalog (`client/src/data/pacin_catalog_v1.json`), the shell catalogue (`client/src/data/pacinPlayShellCatalogue.ts`), registered routes in `client/src/App.tsx`, and page files under `client/src/pages/`. “Playable? Yes*” means a route and component are statically registered and the tap target has a route target; it does **not** mean I individually tapped every module in this audit. The Free dashboard itself was visually opened and captured at 12/12. PacinShade was previously directly opened by the user and its implementation was source-audited here.

## A. FREE 12 — current live dashboard

| # | Display Name | File | Route | Status | Visibility | Dashboard Slot | Playable? | Rounds / Content Count | Last Verified | Notes |
|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | PacinGleich | `MatchingGame.tsx` | `/matching` | LIVE | FREE | Yes — 1 | Yes* | Memory-match game; count not declared in catalog | 2026-11-28 · `d081a30c` | Catalog name is PacinGleich; implementation file is generically named. |
| 2 | PacinGrid | `PacinGrid.tsx` | `/pacingrid` | LIVE | FREE | Yes — 2 | Yes* | Grid puzzle; count not declared | 2026-11-28 · `d081a30c` | Direct shell route exists. |
| 3 | PacinChess | `PacinChess.tsx` | `/chess` | LIVE | FREE | Yes — 3 | Yes* | Chess; no fixed round count declared | 2026-11-28 · `d081a30c` | Replaced Shade in the approved Free 12. |
| 4 | PacinPop | `PacinPop.tsx` | `/pop` | LIVE | FREE | Yes — 4 | Yes* | Arcade levels; count not declared | 2026-11-28 · `d081a30c` | Direct shell route exists. |
| 5 | PacinBounce | `PacinBounce.tsx` | `/bounce` | LIVE | FREE | Yes — 5 | Yes* | Arcade levels; count not declared | 2026-11-28 · `d081a30c` | Direct shell route exists. |
| 6 | PacinRally | `PacinRally.tsx` | `/mymy` | LIVE | FREE | Yes — 6 | Yes* | Counting game; count not declared | 2026-11-28 · `d081a30c` | Display name and route family differ (`Rally` / `mymy`). |
| 7 | PacinPoint | `PacinPoint.tsx` | `/pacepoint` | LIVE | FREE | Yes — 7 | Yes* | Connect 4; count not declared | 2026-11-28 · `d081a30c` | Explicit catalog and route mapping. |
| 8 | PacinSolitaire | `PacinSolitaire.tsx` | `/solitaire` | LIVE | FREE | Yes — 8 | Yes* | Solitaire; count not declared | 2026-11-28 · `d081a30c` | Also has legacy party/jong subroutes. |
| 9 | PacinMemo | `PacinMemo.tsx` | `/memo` | LIVE | FREE | Yes — 9 | Yes* | Local memos; user-created count, not fixed | 2026-11-28 · `d081a30c` | Catalog `is_free_10: false`; Free status is driven by the approved free-ID list. |
| 10 | PacinScribe | `PacinScribe.tsx` | `/scribe` | LIVE | FREE | Yes — 10 | Yes* | Notes and cursive practice; user-created count, not fixed | 2026-11-28 · `d081a30c` | Complex module with prior cursive work; no current crash claim from this audit. |
| 11 | PacinDoodle | `PacinDoodle.tsx` | `/doodle` | LIVE | FREE | Yes — 11 | Yes* | Drawings; user-created count, not fixed | 2026-11-28 · `d081a30c` | Cross-listed in catalog. |
| 12 | PacinPatch | `PacinPatch.tsx` | `/patch` | LIVE | FREE | Yes — 12 | Yes* | Patchwork/calm puzzle; count not declared | 2026-11-28 · `d081a30c` | Direct shell route exists. |

**A result:** The current dashboard is **12/12**, Chess is the third tile, and there is **no PacinShade/PacinShadow tile** in the Free dashboard or Orbit View. The screenshot confirms the visible sequence through PacinRally and PacinPoint; the full page capture includes all 12.

### Manual smoke-test confirmation

On 2026-11-28, Ryan Glasgow personally opened and played all 12 Free modules: Gleich, Grid, Chess, Pop, Bounce, Rally, Point, Solitaire, Memo, Scribe, Doodle, and Patch. Reported results were PASS for all 12, with no empty/loading tiles and no crashes. Scribe was specifically tested for R stroke practice, Slow/Normal/Fast controls, arrows, and numbers. This supersedes the earlier static-route-only verification limitation for the Free 12.

## B. PacinShade / PacinShadow special audit

| Display Name | Real file | Real route | Status | Visibility | Playable? | Content | Notes |
|---|---|---|---|---|---|---|---|
| PacinShade / PacinShadow | `client/src/pages/PacinShadow.tsx` | `/shadow` | READY FOR NEXT RELEASE; ARCHIVED FROM CURRENT FREE 12 | NOT LISTED / ARCHIVED | Yes — user previously opened it; route is registered | **475 rounds, 29 real silhouettes**, score/streak/best/hearts, tap-the-word answer flow | These are **not two files**. They are one file/component: `PacinShadow.tsx`, whose header renders the product name “PacinShade 475.” It was reported as empty/incomplete in the Free-12 context because the prior shared Free list had a placeholder/fallback and the actual module was not part of the approved current list—not because this implementation is empty. Current answer to “Free #13 next release?”: **Yes, candidate for Free #13; not in this build.** |

The source file is retained for history and marked `PacinShade - INCOMPLETE - DO NOT PUBLISH`; the `/shadow` route remains available for legacy/direct testing but is excluded from Free/Dashboard/Orbit surfaces.

## C. All other canonical catalog modules

The following are the remaining **55** canonical catalog modules outside the current Free 12. Their status is based on source/route/catalog reconciliation, not individual tap-through.

| Display Name | File Name | Route / Path | Status | Visibility | Dashboard Slot | Playable? | Rounds / Content Count | Last Verified | Notes |
|---|---|---|---|---|---|---|---|---|---|
| PacinDrop | `PacinDrop.tsx` | `/drop` | LIVE | PAID | No | Yes* | Arcade content; not fixed | 2026-11-28 · `d081a30c` | Vanguard bundle. |
| PacinHockey | `PacinHockey.tsx` | `/hockey` | LIVE | PAID | No | Yes* | Hockey game; not fixed | 2026-11-28 · `d081a30c` | Sports bundle. |
| PacinPath | `PacinPath.tsx` | `/path` | LIVE | PAID | No | Yes* | Maze chase; not fixed | 2026-11-28 · `d081a30c` | Vanguard bundle. |
| PacinPong | `PacinPong.tsx` | `/pong` | LIVE | PAID | No | Yes* | Pong; not fixed | 2026-11-28 · `d081a30c` | Sports bundle. |
| PacinRiposte | `PacinRiposte.tsx` | `/riposte` | LIVE | PAID | No | Yes* | Fencing duel; not fixed | 2026-11-28 · `d081a30c` | Catalog flag says free legacy, but it is not in the approved Free 12. Treat as paid/not-listed in current dashboard until entitlement policy is reconciled. |
| PacinPortal | `PacinPortal.tsx` | `/portal` | LIVE | PAID | No | Yes* | 3-game arcade hub | 2026-11-28 · `d081a30c` | Arcade bundle. |
| PacinDRONE | `PacinDrone.tsx` | `/drone` | LIVE | PAID | No | Yes* | Flight levels; not fixed | 2026-11-28 · `d081a30c` | Name capitalization differs from file/class. |
| PacinTRUCK | `PacinTruck.tsx` | `/truck` | LIVE | PAID | No | Yes* | Driving content; not fixed | 2026-11-28 · `d081a30c` | Name capitalization differs from file/class. |
| PacinRC | `PacinRC.tsx` | `/rc` | LIVE | PAID | No | Yes* | RC driving; not fixed | 2026-11-28 · `d081a30c` | — |
| PacinHopper | `PacinHopper.tsx` | `/hopper` | LIVE | PAID | No | Yes* | 25-level style arcade; not fixed | 2026-11-28 · `d081a30c` | Kids bundle. |
| PacinChef | `PacinChef.tsx` | `/chef` | LIVE | PAID | No | Yes* | Cooking rush; not fixed | 2026-11-28 · `d081a30c` | Kids bundle. |
| PacinFoot | `PacinFoot.tsx` | `/foot` | LIVE | PAID | No | Yes* | Timed soccer kick; not fixed | 2026-11-28 · `d081a30c` | Sports bundle. |
| PacinSlam | `PacinSlam.tsx` | `/slam` | LIVE | PAID | No | Yes* | 17 named rounds in source | 2026-11-28 · `d081a30c` | Sports bundle. |
| PacinPutt | `PacinPutt.tsx` | `/putt` | LIVE | PAID | No | Yes* | Mini golf; not fixed | 2026-11-28 · `d081a30c` | Sports bundle. |
| PacinOrbit | `PacinOrbit.tsx` | `/orbit` | LIVE | PAID | No | Yes* | Space-flight levels; not fixed | 2026-11-28 · `d081a30c` | Also has `/arcade/orbit/*` detail routes. |
| PacinConquest | `PacinConquest.tsx` | `/conquest` | LIVE | PAID | No | Yes* | Territory strategy; not fixed | 2026-11-28 · `d081a30c` | Learn bundle. |
| PacinGrounds | `PacinGrounds.tsx` | `/grounds` | LIVE | PAID | No | Yes* | Courier/property game; not fixed | 2026-11-28 · `d081a30c` | Legacy `moduleMap.grounds` points to PacinLeap, but explicit `/grounds` route points to PacinGrounds; conflict noted below. |
| PacinLeap | `PacinLeap.tsx` | `/leap` | LIVE | PAID | No | Yes* | Tactical leap game; not fixed | 2026-11-28 · `d081a30c` | Learn bundle. |
| PacinPerimeter | `PacinPerimeter.tsx` | `/pacinperimeter` | LIVE | PAID | No | Yes* | Fleet hunt; not fixed | 2026-11-28 · `d081a30c` | Arcade bundle. |
| PacinPoly | `PacinPoly.tsx` | `/toronto` | LIVE | PAID | No | Yes* | 40-node property trading | 2026-11-28 · `d081a30c` | Route name does not match display name. |
| PacinAUCTION | `PacinAuction.tsx` | `/auction` | LIVE | PAID | No | Yes* | Simulated auction; not fixed | 2026-11-28 · `d081a30c` | Capitalization conflict: catalog `PacinAUCTION`, file `PacinAuction`. |
| Pacin3 | `Pacin3.tsx` | `/pacin3` | LIVE | PAID | No | Yes* | Match-3; not fixed | 2026-11-28 · `d081a30c` | — |
| PacinWords | `PacinWords.tsx` | `/words` | LIVE | PAID | No | Yes* | Word puzzles; not fixed | 2026-11-28 · `d081a30c` | — |
| PacinGraph | `PacinGraph.tsx` | `/pacingraph` | LIVE | PAID | No | Yes* | Sudoku/number logic; not fixed | 2026-11-28 · `d081a30c` | — |
| PacinDrum | `PacinDrum.tsx` | `/drum` | LIVE | PAID | No | Yes* | Rhythm pad; not fixed | 2026-11-28 · `d081a30c` | — |
| PacinSort | `PacinSort.tsx` | `/sort` | LIVE | PAID | No | Yes* | Sorting puzzles; not fixed | 2026-11-28 · `d081a30c` | — |
| PacinPoker | `PacinPoker.tsx` | `/poker` | LIVE | PAID | No | Yes* | Poker; not fixed | 2026-11-28 · `d081a30c` | Prime bundle. |
| PacinDojo | `PacinDojo.tsx` | `/dojo` | LIVE | PAID | No | Yes* | Training drills; not fixed | 2026-11-28 · `d081a30c` | Learn bundle. |
| PacinGin | `PacinGin.tsx` | `/gin` | LIVE | PAID | No | Yes* | Gin rummy; not fixed | 2026-11-28 · `d081a30c` | Party bundle. |
| PacinSpades | `PacinSpades.tsx` | `/spades` | LIVE | PAID | No | Yes* | Spades; not fixed | 2026-11-28 · `d081a30c` | Party bundle. |
| PacinCantina | `PacinCantina.tsx` | `/cantina` | LIVE | PAID | No | Yes* | Italian 40-card games; not fixed | 2026-11-28 · `d081a30c` | Party bundle. |
| PacinJack | `PacinJack.tsx` | `/pacinjack` | LIVE | PAID | No | Yes* | Blackjack-style cards; not fixed | 2026-11-28 · `d081a30c` | Legacy aliases exist. |
| PacinKing | `PacinKing.tsx` | `/pacinking` | LIVE | PAID | No | Yes* | King’s card game; not fixed | 2026-11-28 · `d081a30c` | Legacy aliases exist. |
| PacinJong | `PacinJong.tsx` | `/jong` | LIVE | PAID | No | Yes* | Mahjong plus party subroutes | 2026-11-28 · `d081a30c` | Multiple `/party/jong/*` routes. |
| PacinPets | `PacinPets.tsx` | `/pets` | LIVE | PAID | No | Yes* | Virtual pets; not fixed | 2026-11-28 · `d081a30c` | Kids bundle. |
| PacinYard | `PacinGroundsCaribbean.tsx` | `/caribbean` | LIVE | PAID | No | Yes* | Dominoes/Ludi/dice; not fixed | 2026-11-28 · `d081a30c` | Catalog name and implementation file differ. |
| PacinFlow | `PacinFlow.tsx` | `/flow` | LIVE | PAID | No | Yes* | Flow puzzles; not fixed | 2026-11-28 · `d081a30c` | Calm bundle. |
| PacinPeople | `PacinPeople.tsx` | `/people` | LIVE | PAID | No | Yes* | Mask maker/companionship; not fixed | 2026-11-28 · `d081a30c` | Family bundle. |
| PacinPulse | `PacinPulse.tsx` | `/pulse` | LIVE | PAID | No | Yes* | Calm frequency sessions; not fixed | 2026-11-28 · `d081a30c` | Calm bundle. |
| PacinBreathe | `PacinBreathe.tsx` | `/breathe` | LIVE | PAID | No | Yes* | Breathing guide; not fixed | 2026-11-28 · `d081a30c` | Calm bundle. |
| PacinGarden | `PacinGarden.tsx` | `/garden` | LIVE | PAID | No | Yes* | Virtual garden; not fixed | 2026-11-28 · `d081a30c` | Family bundle. |
| PacinFIT | `PacinFIT.tsx` | `/fit` | LIVE | PAID | No | Yes* | Fitness visual guide; not fixed | 2026-11-28 · `d081a30c` | Catalog capitalization differs from route map `PacinFit`. |
| PacinPeace | `PacinPeace.tsx` | `/peace` | LIVE | PAID | No | Yes* | Calm sessions; not fixed | 2026-11-28 · `d081a30c` | Family bundle. |
| PacinGyro | `PacinGy.tsx` | `/gy` | LIVE | PAID | No | Yes* | Handheld balance game; not fixed | 2026-11-28 · `d081a30c` | Catalog name, file name, and display route differ. |
| PacinRoots | `PacinRoots.tsx` | `/roots` | LIVE | PAID | No | Yes* | Roots/family-tree content; not fixed | 2026-11-28 · `d081a30c` | Catalog legacy free flag is true, but not in current approved Free 12. |
| PacinWave | `PacinWave.tsx` | `/wave` | LIVE | PAID | No | Yes* | Four-track audio; not fixed | 2026-11-28 · `d081a30c` | Workshop bundle. |
| PacinProcessor | `PacinProcessor.tsx` | `/processor` | LIVE | PAID | No | Yes* | Documents/word processing; not fixed | 2026-11-28 · `d081a30c` | Workshop bundle. |
| PacinVault | `PacinVault.tsx` | `/vault` | LIVE | PAID | No | Yes* | Local vault; not fixed | 2026-11-28 · `d081a30c` | Workshop bundle. |
| PacinLog | `PacinLog.tsx` | `/log` | LIVE | PAID | No | Yes* | Activity log; not fixed | 2026-11-28 · `d081a30c` | Workshop bundle. |
| PacinChain | `PacinChain.tsx` | `/chain` | LIVE | PAID | No | Yes* | Virtual keychain; not fixed | 2026-11-28 · `d081a30c` | Workshop bundle. |
| PacinGari | `PacinGari.tsx` | `/gari` | LIVE | PAID | No | Yes* | World clock; not fixed | 2026-11-28 · `d081a30c` | Workshop bundle. |
| PacinGear | `PacinGear.tsx` | `/gear` | LIVE | PAID | No | Yes* | Settings/gear; not fixed | 2026-11-28 · `d081a30c` | Workshop bundle. |
| PacinDoll | `PacinDoll.tsx` | `/doll` | LIVE | PAID | No | Yes* | Doll maker; not fixed | 2026-11-28 · `d081a30c` | Workshop bundle. |
| PacinCar | `PacinCar.tsx` | `/car` | LIVE | PAID | No | Yes* | Garage/driving; not fixed | 2026-11-28 · `d081a30c` | Workshop bundle. |

## D. Additional module-like, legacy, hidden, or support page files

These files are present under `client/src/pages/` but are not distinct canonical catalog rows in the 67-module JSON, or are alternate shells/support surfaces. They are included so no module-like file is silently omitted.

| File Name | Display / Role | Route / Path | Status | Visibility | Dashboard Slot | Playable? | Notes |
|---|---|---|---|---|---|---|---|
| `PacinShadow.tsx` | PacinShade / PacinShadow | `/shadow` | ARCHIVED / READY NEXT RELEASE | NOT LISTED | No | Yes — user-confirmed | One file, two names; 475 rounds / 29 silhouettes. |
| `PacinCalm.tsx` | PacinCalm | `/calm` | READY | PAID / NOT LISTED | No | Yes* | Wrapper/landing-style calm surface; not a canonical JSON module row. |
| `PacinCrypt.tsx` | PacinPuzzle implementation | `/puzzle` | READY | PAID / NOT LISTED | No | Yes* | App imports this file under the alias `PacinPuzzle`; filename/name conflict. |
| `PacinPummell.tsx` | PacinPummell child module | `/pummell` | READY | HIDDEN / CHILD | No | Yes* | Child of PacinDrop, not an independent Free/Dashboard tile. |
| `PacinTrio.tsx` | PacinTrio / Presidents | `/trio`, `/presidents`, `/cards` | READY | PAID / NOT LISTED | No | Yes* | Multiple aliases/routes. |
| `PacinCards.tsx` | Cards support surface | No direct App route found | HIDDEN | HIDDEN | No | No direct route found | Support/legacy page file. |
| `PacinModuleScreens.tsx` | Shared module-screen components | No standalone route | READY | NOT LISTED | No | No | Shared UI, not a standalone module. |
| `PacinSessionLoopEngine.ts` | Session engine | No standalone route | READY | NOT LISTED | No | No | Engine/helper, not a module page. |
| `PacinNewModule.tsx` | New-module template | No direct App route found | INCOMPLETE / TEMPLATE | HIDDEN | No | No direct route | Template/placeholder surface. |
| `PacinARK.tsx` | PacinARK bundle shell | `/ark` | LIVE | PAID / HUB | No | Yes* | Bundle/hub, not a single module. |
| `PacinOrbit.tsx` | PacinOrbit detail | `/orbit` and `/arcade/orbit/*` | LIVE | PAID / ORBIT | No | Yes* | Orbit detail surfaces exist outside Free 12. |
| `PacinPlayHub.tsx` | Legacy PacinPlay hub | `/` in legacy mode | LIVE / LEGACY | DASHBOARD/HUB | No | Yes* | Alternate shell; can expose legacy naming and quick-launch data. |
| `PacinPlayMasterV3.tsx` | Legacy master shell | `/` in v3 mode | LIVE / LEGACY | DASHBOARD/HUB | No | Yes* | Alternate UI, not a module tile. |
| `PacinPlayShellV4.tsx` | Current dashboard shell | `/` current root | LIVE | DASHBOARD | No | Yes* | Current source of Free 12 dashboard rendering. |
| `PacinStore.tsx` | Store | `/store` | LIVE | PAID / STORE | No | Yes* | Commercial surface, not a module. |
| `PacinCatalogReview.tsx` | Catalog audit surface | `/catalog-review` | READY / INTERNAL | HIDDEN | No | Yes* | Internal review surface. |
| `PacinRevampLab.tsx` | Revamp/test lab | `/revamp-lab` | READY / INTERNAL | HIDDEN | No | Yes* | Internal/testing surface. |
| `PacinKub.tsx` | PacinKub | `/kub` | LIVE | PAID / NOT LISTED | No | Yes* | Explicitly lazy-loaded and routed; not in the canonical 67-module Free 12. Content count not fixed in this audit. |
| `PacinTrack.tsx` | PacinTrack | `/track` | LIVE | PAID / NOT LISTED | No | Yes* | Explicitly lazy-loaded and routed; user-data tracker, count is user-created. |
| `PacinProduction.tsx` | PacinProduction | `/production` | LIVE | PAID / NOT LISTED | No | Yes* | Explicitly lazy-loaded and routed; production/workshop surface, count not fixed. |
| `PacinSession.tsx` | PacinSession | `/session` | LIVE | PAID / NOT LISTED | No | Yes* | Explicitly lazy-loaded and routed; standalone module, distinct from PacinRoots as required. |
| `PacinTrivia.tsx` | PacinTrivia | `/trivia` | LIVE | PAID / NOT LISTED | No | Yes* | Explicitly lazy-loaded and routed; trivia content count not fixed. |
| `PacinPuzzle.tsx` | PacinPuzzle legacy file | No direct App import/route | DUPLICATE / HIDDEN | HIDDEN | No | No direct route | App’s `PacinPuzzle` route is currently backed by `PacinCrypt.tsx`; this separate `PacinPuzzle.tsx` file is not the active route component. Keep as legacy until a controlled cleanup. |

## E. Duplicates and conflicts

| Conflict | Finding | Recommended canonical choice |
|---|---|---|
| PacinShade vs PacinShadow | **One file**, `PacinShadow.tsx`, route `/shadow`; its rendered header says `PacinShade 475`. | Keep `PacinShadow.tsx` as retained source; use **PacinShade** as the product display name when Phase 2 is approved. Do not create a second Shade file. |
| PacinGleich vs `MatchingGame.tsx` | Display/catalog name is PacinGleich, but implementation file is generic `MatchingGame.tsx`; `/matching` is the real route. | Keep `MatchingGame.tsx` implementation and PacinGleich catalog identity; optionally rename only in a future cleanup with route tests. |
| PacinPuzzle vs `PacinCrypt.tsx` | App aliases `PacinPuzzle` to `PacinCrypt.tsx`; catalog uses PacinPuzzle. | Keep the current route working; normalize filename later, not during a release freeze. |
| PacinGrounds vs moduleMap `grounds` | Explicit route `/grounds` renders `PacinGrounds`, but legacy moduleMap maps `grounds` to PacinLeap. | Treat `/grounds` explicit route as canonical; fix legacy map separately. |
| PacinYard vs `PacinGroundsCaribbean.tsx` | Catalog display name PacinYard uses the Caribbean implementation file and `/caribbean`. | Keep route/file for now; normalize naming in a separate migration. |
| PacinFIT vs PacinFit | Catalog/file uses `PacinFIT`; route map includes `PacinFit` alias. | Keep catalog/file capitalization; preserve alias for compatibility. |
| PacinAUCTION vs PacinAuction | Catalog uses all-caps display name; file/class uses title case. | Keep catalog display identity; normalize later if needed. |
| Multiple shells | `PacinPlayHub`, `PacinPlayMasterV3`, and `PacinPlayShellV4` all represent shell/dashboard generations. | `PacinPlayShellV4` is the current Free-12 source; treat the others as legacy/alternate shells. |
| Free flags vs approved Free 12 | Catalog still contains legacy `is_free_10: true` flags for PacinRoots and PacinRiposte, while the approved shared Free list excludes them. | Use the approved shared Free list for current UI; reconcile legacy flags in a future catalog cleanup. |

No duplicate App route path was found for the core Free 12 routes. The notable issues are naming aliases and legacy lookup conflicts, not two components mounted to the same exact primary path.

## F. Google Play readiness

| Check | Result | Evidence / blocker |
|---|---|---|
| Web build | **PASS** | `pnpm build` completed successfully for web checkpoint `d081a30c`; non-blocking large-chunk warning remains. |
| Android plugin directory | **RESTORED** | `pnpm exec cap sync android` regenerated `android/capacitor-cordova-android-plugins/cordova.variables.gradle`; no publish action was performed. |
| Android AAB | **NOT YET BUILT** | A signed release build is still blocked until the release keystore is securely provided/configured. |
| Release signing | **NO** | `android/keystore.properties` is missing; `android/app/build.gradle` expects a release keystore configuration. |
| Play Console upload | **NOT AVAILABLE** | No configured Play Console upload tool/credential was present in the repository/session. No upload was attempted. |
| Current app version | `1.0.0` | `package.json` version `1.0.0`; Android `versionName "1.0.0"`. |
| Current Android version code | `1` | `android/app/build.gradle` has `versionCode 1`. |

### What is needed from Ryan to publish to Google Play

1. Restore/regenerate the Capacitor Android plugin directory, including `cordova.variables.gradle`.
2. Provide or configure the release keystore securely: `storeFile`, `storePassword`, `keyAlias`, and `keyPassword` (preferably through the project’s secret/credential mechanism rather than committing secrets).
3. Provide Google Play Console access or a service-account upload credential with permission for `com.pacinguy.pacinplay`, and confirm whether this is an Internal, Closed, or Open testing release.
4. Confirm the desired version code increment. The current project is still version `1.0.0`, code `1`; Play updates require a higher version code after the first upload.

## G. Final publish checklist — do not publish yet

- [x] Free 12 list reconciled: Gleich, Grid, Chess, Pop, Bounce, Rally, Point, Solitaire, Memo, Scribe, Doodle, Patch
- [x] Dashboard visually shows 12/12; Chess is slot 3
- [x] Shade/Shadow tile absent from the current Free dashboard/Orbit View
- [x] Shade source retained and marked incomplete/archive for a later release
- [x] Web production build passed (`d081a30c`)
- [x] Individually tap/open and play all 12 modules — user-confirmed smoke test
- [x] Confirm no empty/loading tile or crash in every Free-12 route — user-confirmed
- [x] Web preview/checkpoint link available
- [x] Android plugin files restored with `pnpm exec cap sync android`
- [ ] Signed AAB generated
- [ ] Play Console testing track and upload credentials configured
- [ ] Google Play upload completed

**Bottom line:** Do not publish to Google Play yet. The web build is healthy and the Free-12 dashboard is reconciled, but the Android AAB pipeline is currently blocked before signing/upload, and the full 12-module tap-through smoke test remains outstanding.
