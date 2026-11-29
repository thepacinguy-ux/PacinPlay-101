# PacinPlay 1.0.1 Android Export

- **Package:** `com.pacinguy.pacinplay`
- **Version name:** `1.0.1`
- **Version code:** `2`
- **Release type:** unsigned AAB build only
- **Current Free modules:** Gleich, Grid, Chess, Pop, Bounce, Rally, Point, Solitaire, Memo, Scribe, Doodle, Patch
- **Held for next release:** PacinShade 475 as Free #13

This export contains the complete updated project, the Capacitor `android/` project, and the built web output copied to `www/`. No keystore, password, signing configuration, Play Console upload, or publication is included.

## Exact build command

From the project root:

```bash
pnpm install --frozen-lockfile && pnpm build && pnpm exec cap sync android && cd android && ./gradlew bundleRelease --no-daemon
```

The resulting unsigned bundle is:

```text
android/app/build/outputs/bundle/release/app-release.aab
```

An Android SDK is required. The repository must have `ANDROID_HOME`/`ANDROID_SDK_ROOT` configured or `android/local.properties` pointing to a valid SDK. No SDK is bundled in this ZIP.

## GitHub Actions build

The workflow is:

```text
.github/workflows/build-aab.yml
```

Run it with GitHub Actions manually (`workflow_dispatch`) or push a tag matching `v*`. It installs dependencies, builds the web assets, syncs Capacitor, builds the unsigned release AAB, and uploads the AAB and release notes as workflow artifacts. It explicitly verifies that no `android/keystore.properties` exists.

## Play Console

This package is not uploaded or published by this export. The owner must create the new app in Google Play Console and upload the generated AAB manually. PacinShade remains excluded from this 12-module release.
