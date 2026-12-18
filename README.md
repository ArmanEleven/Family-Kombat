# Family Kombat

Family Kombat is a landscape-first fighting game packaged as an offline Android app and installable PWA.

## Android APK
Every push to `main` runs the browser checks and builds a debug APK. Download it from the workflow run's **Artifacts** or the latest **Releases** entry.

## Local development
```bash
npm install
npm run serve
npm test
npm run android:prepare
npm run android:build
``

The native app uses immersive landscape mode and keeps the screen awake. The web app caches its shell for offline use.
