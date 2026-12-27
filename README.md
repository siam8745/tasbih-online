# Tasbih Online

A privacy-first digital tasbih counter, Quran reader (114 surahs, 9 translations), Qibla compass, dhikr library, history tracker, statistics dashboard, and offline-capable Progressive Web App built with React, TypeScript, Vite, and Tailwind CSS v4.

## Features

- **Counter (`/`)**: Targets (`33`, `34`, `99`, `100`, `200`, `1000`, custom), increments (`+1`, `+5`, `+10`), Decrease, Undo, Focus mode, `Space`/`Enter` keyboard counting, 7-lap completion ring colors, reset confirmation with session saving, and a 6-tab Companion drawer.
- **Quran (`/quran`)**: 114 surahs, 30 Juz, revelation order sorting, surah name/exact reference (`2:255`)/translation phrase search, 9 translations (`en`, `bn`, `ur`, `hi`, `id`, `es`, `fr`, `pt`, `zh`) via AlQuran Cloud API with IndexedDB offline caching, reading modes/themes/font sliders, bookmarks (`/quran/bookmarks`), all 15 Sajdah ayahs (`/quran/sajdah`), and sources/licenses (`/quran/sources`).
- **Qibla (`/qibla`)**: Great-circle bearing and Haversine distance to the Kaaba (`21.4225° N, 39.8262° E`), geolocation, manual coordinate input with validation, live `DeviceOrientationEvent` compass support with permission handling and calibration guidance.
- **Dhikr Library (`/library`)**: Search, 6 categories (`General Dhikr`, `Morning Adhkar`, `Evening Adhkar`, `After Prayer`, `Istighfar`, `Salawat`) + `My dhikr`, full custom Dhikr CRUD with delete confirmation, and detail pages (`/dhikr/:slug`).
- **History (`/history`) & Statistics (`/stats`)**: Session records for completed rounds, resets, and dhikr switches; accurate deduplicated daily/all-time/rounds/streak metrics, 14-day activity chart, and dhikr-wise breakdown.
- **Settings (`/settings`)**: Dark / Light / System themes, 9 interface languages (with Urdu RTL), counting increment/target defaults, auto-save, transliteration/meaning visibility, vibration, Web Audio completion chime, Screen Wake Lock, counter size slider (`0.8–1.3`), reduced motion, high contrast, and validated JSON backup export/import.
- **Offline & Privacy**: 100% local IndexedDB persistence with synchronous mirror; no login, no ads, no tracking backend. Includes PWA manifest and Service Worker (`public/sw.js`).

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Data Sources

- Quran Arabic Uthmanic text and translations are fetched at runtime from the public [AlQuran Cloud API](https://alquran.cloud/api) (Tanzil-aligned metadata) and cached locally for offline reading.
- Structural metadata (114 surahs, 30 Juz, revelation order, 15 Sajdah markers) is bundled locally in `src/data/quran-meta.json`.
