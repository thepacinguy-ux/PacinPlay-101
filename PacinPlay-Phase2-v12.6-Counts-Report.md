# PacinPlay Phase 2 v12.6 Counts Report

## Status

This is an inactive candidate only. `STORE_LIVE=false`, the candidate is not imported by the active store or entitlement layer, no Google Play Billing call was added, and nothing was published.

## Recount after mapping

The v12.6 candidate contains **70 total records**: repository 69 plus the pending new PacinPartyHub route. It contains **12 free** records and **58 paid** records. The category recount is: Arcade **17**, Boardroom **9**, Mind and Puzzle **7**, Card Table **10**, Life and Wellness **13**, and Workshop **14**.

The Free 12 uses repository IDs: `pacin-pop, pacin-chess, pacin-grid, pacin-leap, pacin-point, pacin-gleich, pacin-doodle, pacin-solitaire, pacin-patch, pacin-rally, pacin-roots, pacin-track`. `Pacin3` is in Mind and Puzzle. `PacinPartyHub` is Card Table and `pacin_create`; it is not in `pacin_party`. The existing `PacinParty` repository module remains separate.

## Bundle recount

| Bundle | Paid count | Free count | Mapped paid repository IDs | Mapped free repository IDs | Unmapped aliases pending |
|---|---:|---:|---|---|---|
| PacinKids (`pacin_kids`) | 4 | 1 | pacin-hopper, pacin-chef, pacin-3, pacin-pets | pacin-pop | — |
| PacinVanguard (`pacin_vanguard`) | 2 | 0 | pacin-conquest, pacin-orbit | — | blitz, shield, cipher, surge |
| PacinParty (`pacin_party`) | 0 | 0 | — | — | toast, spark, jester, groove, confetti |
| PacinSports (`pacin_sports`) | 1 | 1 | pacin-slam | pacin-rally | sprint, goal, ace, derby |
| PacinCreate (`pacin_create`) | 13 | 2 | PacinPartyHub, pacin-wave, pacin-processor, pacin-vault, pacin-log, pacin-chain, pacin-gari, pacin-memo, pacin-scribe, pacin-gear, pacin-doll, pacin-car, pacin-tune | pacin-doodle, pacin-track | craft |
| PacinArcade (`pacin_arcade`) | 0 | 2 | — | pacin-chess, pacin-point | turbo, nova, comet, vortex, pixel |
| PacinLearn (`pacin_learn`) | 1 | 4 | pacin-memo | pacin-grid, pacin-leap, pacin-gleich, pacin-doodle | enigma, riddle, maze |
| PacinCalm (`pacin_calm`) | 0 | 2 | — | pacin-solitaire, pacin-patch | breeze, harbor, meadow, ember, lullaby |
| PacinFamily (`pacin_family`) | 0 | 1 | — | pacin-roots | picnic, story, puzzlebox, harvest |
| PacinPrime (`pacin_prime`) | 0 | 0 | — | — | sovereign, oracle, titan, eclipse, zenith, monarch |

Bundle price sum was re-verified as **$69.91**: `0 + 4.99 + 6.99 + 6.99 + 9.99 + 8.99 + 7.99 + 7.99 + 7.99 + 7.99 = 69.91`. PacinPartyHub is assigned to PacinCreate only and does not enter PacinParty.

Category price sum was re-verified as **$59.94**: `9.99 + 7.99 + 6.99 + 9.99 + 11.99 + 12.99 = 59.94`.

## Pricing recalculation

Individual paid modules: `58 × $1.99 = $115.42`.

Complete Forever remains **$39.99**. Savings are `$59.94 - $39.99 = $19.95` versus categories, `$69.91 - $39.99 = $29.92` versus bundles, and `$115.42 - $39.99 = $75.43` versus individual paid modules. The price advisory is: “Proposed prices may change. Final prices appear in Google Play when the store goes live.”

The 12+8 Pack remains `$11.99` versus `$15.92` individually, saving `$3.93`. Subscription prices remain Plus `$2.99/month`, Solo `$7.99/month` or `$59.99/year`, Family `$11.99/month` or `$89.99/year`, and Educator `$149/year`.

## Pending data

Unmapped v12.4 aliases remain pending and are not assigned to wrong routes: `ace, blitz, breeze, cipher, comet, confetti, craft, derby, eclipse, ember, enigma, goal, groove, harbor, harvest, jester, lullaby, maze, meadow, monarch, nova, oracle, picnic, pixel, puzzlebox, riddle, shield, sovereign, spark, sprint, story, surge, titan, toast, turbo, vortex, zenith`.

Repository-only modules are preserved in the candidate and are listed in the v12.5 mapping report; none were deleted or hidden to force the count back to 69.

## Locked build evidence

The locked v7 AAB remains untouched. SHA-256: `18a3fabaad77dd9d8e8d6bba485cce0fba5346d3c374fd8c91e7f78921de2ed1`.

The candidate remains inactive, not imported into the active store, and not published. Owner approval is still required before any activation or release integration.
