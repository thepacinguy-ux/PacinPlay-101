# PacinPlay Appeal Evidence Pack

**Purpose:** Stability and in-app-experience evidence for an appeal concerning enforcement/repeated rejection feedback. This is a repository evidence pack only. No appeal was submitted.

## Application identity preserved

- App name: **PacinPlay**
- Package identity: **`com.pacinguy.pacinplay`**
- No app-name, package-name, or new-feature changes were made while assembling this pack.

## Before / after stability record

### BEFORE: reported in-app experience

- Cold launch opened to **Search** rather than the Dashboard.
- Floating **Back / Menu / Fwd** circles were positioned at the bottom and could cover Dashboard cards and other content.
- There was no visible top toolbar for the primary navigation controls.
- Content and card rows could be cut off or obscured by floating controls and bottom navigation.
- There was no clear way to hide the toolbar or restore it without covering the page.
- The Operator Message was visibly truncated on narrow screens.

### AFTER: current verified experience

- Cold launch and `/dashboard` open to the Dashboard-first experience.
- A sticky top toolbar presents **[Back] [Fwd] [Menu] [Floating] [Hide]** on narrow screens.
- The floating pill is draggable and its position persists locally on the device.
- Hidden mode shows only a small **`⊞` restore dot**; that dot is also draggable, bounded to the viewport, and persists locally.
- Tapping the restore dot shows the toolbar; dragging it does not reopen the toolbar.
- Mobile content keeps bottom clearance so floating controls do not cover the module cards.
- The Operator Message displays the complete text and wraps without ellipsis or horizontal scrolling:
  `Welcome to PacinPlay · Tap a module to open it · Long-press to add to favorites ·`
- TypeScript passed.
- Full regression passed: **97 test files / 424 tests**.
- Production build passed.

## Final release AAB

The one release bundle produced from the current fixed source is [`app-release.aab`](./android/app/build/outputs/bundle/release/app-release.aab).

| Field | Verified value |
|---|---|
| File | `android/app/build/outputs/bundle/release/app-release.aab` |
| Package | `com.pacinguy.pacinplay` |
| Version code | **13** |
| Version name | **1.0.5** |
| Size | **5.57 MiB** / 5,844,423 bytes |
| SHA-256 | `b1f7113fa4db70dc569a18a0d1b2c9d44ba0848c1b497f467dc12bc812966ec1` |
| Release verification | `jarsigner -verify`: **jar verified** |

This is the only bundle in the current release output directory and the only bundle produced for this task. Before upload, set all older bundles to **Not included** in every Play Console track and keep only version code 13 included in the intended track. Play Console track changes were not performed by this task.

## Screenshot evidence

All images below were captured from the current preview after the fixes. They are stored in this repository under [`appeal-evidence/`](./appeal-evidence/).

1. **360px Dashboard** — two-column mobile Dashboard, top toolbar, full Operator Message, and unobstructed cards: [dashboard-360px.png](./appeal-evidence/dashboard-360px.png)
2. **390px Dashboard** — three-column mobile Dashboard, all five toolbar controls, full Operator Message, and unobstructed cards: [dashboard-390px.png](./appeal-evidence/dashboard-390px.png)
3. **Floating pill** — floating toolbar mode visible over the Dashboard: [floating-pill.webp](./appeal-evidence/floating-pill.webp)
4. **Hidden restore dot** — hidden mode showing only the `⊞` restore control: [hidden-restore-dot.webp](./appeal-evidence/hidden-restore-dot.webp)
5. **Operator Message** — cropped mobile evidence showing the complete wrapped message: [operator-message-readable.png](./appeal-evidence/operator-message-readable.png)
6. **Release-source 360px Dashboard** — captured after the production web assets were synced into the AAB: [release-dashboard-360px.png](./appeal-evidence/release-dashboard-360px.png)
7. **Release-source 390px Dashboard** — captured after the production web assets were synced into the AAB: [release-dashboard-390px.png](./appeal-evidence/release-dashboard-390px.png)

The sandbox had no Android emulator or ADB runtime, so the two release-source screenshots are not represented as screenshots from an installed AAB. They are fresh screenshots of the exact production web assets copied into this AAB before Gradle packaging. A direct installed-AAB screenshot requires a physical Android device or an emulator outside this sandbox.

## Developer-account floating-button pattern statement

Within the supplied PacinPlay project and evidence context, no other app or project was identified with the same floating-button pattern. This workspace does not provide an account-wide Play Console inventory, so the developer should perform a final manual account-level confirmation before submitting the appeal. No other app was changed or added as part of this evidence pack.

## Paste-ready appeal paragraph

PacinPlay’s current release build addresses the reported in-app experience problems directly. The app now opens to the Dashboard at `/dashboard` instead of Search, uses a sticky top toolbar with Back, Fwd, Menu, Floating, and Hide controls, and keeps navigation controls from covering cards or other content. The floating toolbar is draggable, while hidden mode leaves only a small draggable `⊞` restore dot that reopens the toolbar only when tapped. The Operator Message is fully readable on narrow screens, and mobile content has sufficient bottom clearance so cards are not obscured. We verified the source with TypeScript, a full regression suite of 97 files and 424 passing tests, a successful production build, and a signed release AAB with package `com.pacinguy.pacinplay`, version code 13, and version name 1.0.5. This pack documents stability evidence only; no appeal was submitted.

## Scope and exclusions

- Repository documentation, screenshots, and one final release AAB.
- No appeal submission.
- No app-name or package change.
- No new feature work.
- No code-splitting or unrelated refactoring.
