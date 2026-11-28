# Castify

[日本語版 README はこちら](./README.md)

![Thumbnail](./thumbnail.jpg)

<p align="center">
  <img src="./public/icon.png" alt="Castify icon" width="128" height="128" style="border-radius: 28px; box-shadow: 0 8px 24px rgba(0,0,0,0.15);">
</p>

<p align="center">
  <strong>Tune into the Soundscape.</strong><br>
  <em>つなぐ、ひろがる、あなただけの電波。</em><br>
  A polished, next-generation streaming player for "AzuraCast", the open-source internet radio broadcasting suite
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Nuxt-4.x-00DC82?logo=nuxtdotjs&logoColor=white" alt="Nuxt 4">
  <img src="https://img.shields.io/badge/Vue.js-3.5+-4FC08D?logo=vuedotjs&logoColor=white" alt="Vue 3">
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vuetify-3.x-1867C0?logo=vuetify&logoColor=white" alt="Vuetify 3">
  <img src="https://img.shields.io/badge/Capacitor-8.x-119EFF?logo=capacitor&logoColor=white" alt="Capacitor 8">
  <img src="https://img.shields.io/badge/PWA-Enabled-5A0FC8?logo=pwa&logoColor=white" alt="PWA">
  <img src="https://img.shields.io/badge/AzuraCast-Compatible-FF5722?logo=rss&logoColor=white" alt="AzuraCast Compatible">
  <img src="https://img.shields.io/badge/Platform-Web%20%7C%20Android%20%7C%20iOS%20%7C%20Linux-brightgreen" alt="Platforms">
  <img src="https://img.shields.io/badge/i18n-日本語%20%7C%20English-blue" alt="i18n">
</p>

---

## Table of Contents

1. [Overview](#overview)
2. [Key Features](#key-features)
3. [First-Launch Tutorial & Guide](#first-launch-tutorial--guide)
4. [User Guide](#user-guide)
   - [1. Explore recommended channels](#1-explore-recommended-channels)
   - [2. Add an external AzuraCast server (custom domain)](#2-add-an-external-azuracast-server-custom-domain--private-streams)
   - [3. My Playlist & favorites](#3-my-playlist--favorites)
   - [4. Spotify-like player & broadcast history](#4-spotify-like-player--broadcast-history)
   - [5. Revisit the tutorial from Settings](#5-revisit-the-tutorial-from-settings)
   - [6. Change the display language](#6-change-the-display-language)
5. [Multilingual Support (i18n)](#multilingual-support-i18n)
6. [Tech Stack](#tech-stack)
7. [Directory Structure](#directory-structure)
8. [Setup & Quick Start](#setup--quick-start)
   - [Prerequisites](#prerequisites)
   - [1. Install dependencies](#1-install-dependencies)
   - [2. Start the development server](#2-start-the-development-server)
   - [3. Production build & static export](#3-production-build--static-export)
9. [Mobile App Development (Capacitor 8)](#mobile-app-development-capacitor-8)
   - [Syncing web assets](#syncing-web-assets)
   - [Debugging on an Android device / emulator](#debugging-on-an-android-device--emulator)
   - [Android 15 Edge-to-Edge](#android-15-edge-to-edge)
   - [Native playback & Android Auto](#native-playback--android-auto)
10. [Linux (Ubuntu-based / .deb)](#linux-ubuntu-based--deb)
11. [Creators](#creators)
12. [License](#license)

---

## Overview

**Castify** is a cross-platform music player for enjoying [AzuraCast](https://www.azuracast.com/) internet radio stations from all over the world with the best possible experience, anywhere.

It runs in web browsers (PWA) and as a smartphone app (iOS / Android). No sign-up or login is required — you can enjoy crystal-clear streaming broadcasts the moment you open the app.

- **Uninterrupted music**: A singleton audio engine keeps the music playing while you switch screens or browse other tabs
- **Freely customizable**: Add your own AzuraCast server or the domain of your favorite community FM to build your personal station collection
- **Sleek, Spotify-like UI**: Ambient gradient glow, real-time track info and on-air status, broadcast history, and full Media Session API integration
- **Japanese / English**: The UI follows your browser or Android language, and you can switch it any time in Settings

---

## Key Features

| Feature                                 | Details                                                                                                                                         |
| :-------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- |
| 📻 **AzuraCast integration**            | Real-time sync with the AzuraCast REST API and Now Playing data. Fetches song title, artist, cover art and listener count in real time          |
| 🌐 **Custom domains**                   | Just enter any AzuraCast server URL (e.g. `https://radio.example.com`) to instantly import all of its channels                                  |
| 🎵 **Smart mini player**                | Stays docked at the bottom of every screen, letting you play, pause and switch tracks seamlessly                                                |
| 🎨 **Spotify-like UI**                  | Ambient background glow matched to the album artwork, LIVE badge and track progress display                                                     |
| 📜 **History modal**                    | Check recently played tracks, the next scheduled track (Next Up) and live DJ info at any time                                                   |
| 📱 **Media Session API**                | Shows artwork and track info in the Android notification shade, lock screen and desktop media hubs. Works with Bluetooth earphone buttons       |
| 💡 **Keep screen on (prevent sleep)**   | Keeps the device awake — handy when you leave the radio playing as background music                                                             |
| 🌓 **System-synced dark mode**          | Automatically switches between light and dark themes according to your OS, with matching status bar colors                                     |
| 🌍 **Japanese / English (i18n)**        | Detects the browser / Android language (English for anything other than Japanese), switchable and saved in Settings > Appearance > Language    |
| 🚀 **Android 15 Edge-to-Edge**          | Supports the latest Android 15 Edge-to-Edge behavior and automatically optimizes padding for notches, cutouts and the navigation bar             |
| 🔰 **First-launch tutorial**            | A 4-page slide tutorial for first-time users. You can view it again at any time from Settings                                                   |

---

## First-Launch Tutorial & Guide

When you launch the app for the first time, a **4-page tutorial** that introduces Castify and how to use it is shown automatically.

```
┌─────────────────────────────────────────────────────────────┐
│                      Castify Tutorial                       │
├─────────────────────────────────────────────────────────────┤
│  [Page 1] Welcome to Castify                                │
│           - "Tune into the Soundscape."                     │
│           - Features and overview of the AzuraCast player   │
│                                                             │
│  [Page 2] Explore recommended channels                      │
│           - Real-time on-air tracks & listener counts       │
│           - One-tap playback & uninterrupted mini player    │
│                                                             │
│  [Page 3] Add your favorite servers (custom domains)        │
│           - Enter your own AzuraCast server or any URL      │
│           - Auto-fetch channels and add to My Playlist      │
│                                                             │
│  [Page 4] A superb listening experience                     │
│           - Spotify-like UI, history & next track           │
│           - Notification / earphone controls, keep screen   │
│             on, dark mode                                   │
│           - "Get started with Castify!"                     │
└─────────────────────────────────────────────────────────────┘
```

- **Swipe & buttons**: Switch slides comfortably by flicking left/right, tapping the indicator dots, or using the "Previous" / "Next" buttons.
- **Revisit any time**: Even after skipping or finishing it once, you can open it again **from Settings as many times as you like**.

---

## User Guide

### 1. Explore recommended channels

1. Tap the "**Explore**" icon (compass) in the bottom navigation.
2. Official, hand-picked AzuraCast stations are listed.
3. You can see the current song title, artist name, album cover and listener count in real time.
4. Tap a card or its play button to start the live stream immediately.

### 2. Add an external AzuraCast server (custom domain / private streams)

1. Tap the "**+**" floating button at the bottom right of the Home (Playlist) screen (positioned so it never overlaps the playback bar).
2. Enter the URL of the AzuraCast server you want to add (e.g. `https://radio.example.com`).
3. (Optional) To register a private or limited stream that doesn't appear in the server's public list, specify its **channel slug**. With a slug, only that channel is looked up and registered directly.
4. Tap "Add" to save the channels to My Playlist so you can play them right away next time.

### 3. My Playlist & favorites

- **Home screen**: View and play all registered channels in a grid or list.
- **Favorites (heart)**: Tap the heart icon on a card to mark it as a favorite for quick access.
- **Reorder & tidy up**: Open the dedicated screen from the "**Reorder**" button at the top of the playlist to rearrange channels by drag & drop or with arrow buttons. To prevent accidental operations, removing channels from the playlist is also done safely from this screen (direct removal from the top page is disabled).

### 4. Spotify-like player & broadcast history

- While playing, tap the "mini player" at the bottom of the screen to open the full-screen player.
- **Ambient glow**: The background glows with a beautiful gradient that matches the artwork's colors.
- **Info icon (ⓘ)**: Tap the information button at the top right to open the "Station Details" modal, where you can check:
  - Previously aired tracks (Song History)
  - The track scheduled to play next (Next Up)
  - The current stream quality (bitrate / codec)
  - Live DJ info for live broadcasts

### 5. Revisit the tutorial from Settings

1. Tap the "**Settings**" icon (gear) in the bottom navigation.
2. Tap "**Tutorial** (How to use the app and basic controls)" in the menu.
3. You can review the same 4-page guide shown on first launch at any time.
4. Tap the "×" button at the top right or "Back to Settings" on the last page to return smoothly to the Settings screen.
   _(You can also open the tutorial from the "More" menu at the right end of the bottom navigation.)_

### 6. Change the display language

1. Tap the "**Settings**" icon (gear) in the bottom navigation.
2. Open "**Appearance**" (Theme (Light / Dark / System), Language).
3. Choose "**Auto (device language)**", "**日本語**" or "**English**" under "**Language**".
4. Your choice is saved on the device and used the next time you launch the app.

---

## Multilingual Support (i18n)

Castify supports Japanese and English with [`@nuxtjs/i18n`](https://i18n.nuxtjs.org/).

| Item                  | Behavior                                                                                                                                                                 |
| :-------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Default language**  | "Auto": uses the browser language (`navigator.language`) on the web and the Android system language (`@capacitor/device`) in the app. **English for anything other than Japanese** |
| **Switching**         | Settings > Appearance > Language (Auto / 日本語 / English)                                                                                                                 |
| **Persistence**       | Saved to localStorage as `settings.display.language` in the Pinia `settings` store (`auto` / `ja` / `en`)                                                                 |
| **Translation files** | `i18n/locales/ja.json`, `i18n/locales/en.json`                                                                                                                           |
| **Search engines / OGP** | Japanese pages at `/...` and English pages at `/en/...` are statically generated, each with its own `title` / `description` / `og:*`, plus `hreflang` alternates, `canonical` and `sitemap.xml` |
| **Android Auto**      | Follows the Android system language (`android/app/src/main/res/values/strings.xml` = English, `values-ja/strings.xml` = Japanese)                                        |

- The in-app display language is decided by the setting, not by the URL (`strategy: 'no_prefix'`). `/en/...` exists for search engines and social sharing; even when opened from `/en/...`, the app switches to your language setting after loading.
- The site URL used for `hreflang` / `canonical` / `sitemap.xml` can be changed with the `NUXT_PUBLIC_SITE_URL` environment variable (default: `https://castify.enoki.xyz`).
- To add text, add the same key to both `ja.json` and `en.json` and use `$t('key')` in templates, `this.$t()` in the Options API, `useI18n().t()` in `<script setup>`, or `tr()` from `app/utils/i18n.ts` in stores and utilities.
- The PWA `manifest.json`, RSS feeds and server API error messages only support a single language, so they remain in Japanese.

---

## Tech Stack

| Category             | Technology / Library                  | Version        | Purpose / Notes                                                                        |
| :------------------- | :------------------------------------ | :------------- | :------------------------------------------------------------------------------------- |
| **Frontend**         | [Nuxt 4](https://nuxt.com/)           | `4.3.x+` (4.6) | Modern full-stack framework based on Vue 3 + Vite (`future.compatibilityVersion: 4`)   |
| **UI Framework**     | [Vuetify 3](https://vuetifyjs.com/)   | `3.7.x+`       | Material Design 3 component library (`vuetify-nuxt-module`)                            |
| **Mobile Bridge**    | [Capacitor](https://capacitorjs.com/) | `8.x`          | Builds and runs the web app as native Android / iOS apps                               |
| **State Management** | [Pinia](https://pinia.vuejs.org/)     | `3.x`          | Reactive management of player state, playlists and settings                            |
| **Persistence**      | `pinia-plugin-persistedstate`         | `1.x`          | Persists settings, custom domains and favorites to localStorage                        |
| **i18n**             | [`@nuxtjs/i18n`](https://i18n.nuxtjs.org/) | `10.x`    | Japanese / English UI, per-language SEO & OGP                                          |
| **Audio Engine**     | HTML5 Audio + Media Session API       | Web standard   | Singleton playback, background playback, lock screen controls                          |
| **Font & Icons**     | Zen Maru Gothic + MDI Font            | -              | A cohesive, modern rounded Gothic font & Material Design Icons                         |
| **Styling**          | Sass (SCSS)                           | Embedded       | Mobile / tablet / desktop optimization with a responsive mixin (`@mixin mq`)           |

---

## Directory Structure

The project uses Nuxt 4's standard `app/` directory structure.

```
castify/
├── app/                          # Nuxt 4 application root
│   ├── app.vue                   # Root component (theme, keep screen on, first-launch check, SEO / hreflang)
│   ├── components/               # Vue components
│   │   ├── about/                # About page view
│   │   ├── common/               # Shared components (BottomNav, commonSplash)
│   │   └── player/               # Player components (MiniPlayer, StationDetailModal)
│   ├── data/                     # Constant data (profile.ts, templateInfo)
│   ├── js/                       # Utilities & API scripts
│   ├── mixins/                   # Vue mixins
│   ├── pages/                    # Page routing
│   │   ├── index.vue             # Home (My Playlist & add domain)
│   │   ├── explore.vue           # Explore recommended channels
│   │   ├── player.vue            # Spotify-like full-screen player
│   │   ├── tutorial.vue          # Tutorial for first launch / from Settings (4 pages)
│   │   ├── about.vue             # App overview & creators
│   │   └── settings/             # Settings screens (appearance & language, notifications, developer options, etc.)
│   ├── plugins/                  # Nuxt plugins (storage restore, PWA elements, display language, etc.)
│   ├── stores/                   # Pinia stores (player, stations, settings, myProfile)
│   ├── types/                    # TypeScript types (azuracast.ts)
│   └── utils/                    # Shared utilities (azuracast API, keepScreenOn, locale, i18n, etc.)
├── i18n/                         # Multilingual support
│   ├── i18n.config.ts            # vue-i18n config
│   └── locales/                  # Translation files (ja.json, en.json)
├── android/                      # Capacitor Android native project
├── assets/                       # SCSS stylesheets, fonts
├── public/                       # Static assets (icons, manifest.json, sw.js)
├── capacitor.config.ts           # Capacitor 8 config
├── nuxt.config.ts                # Nuxt 4 config
├── package.json                  # Packages & npm scripts
├── README.md                     # Documentation (Japanese)
└── README_ENGLISH.md             # This document (English)
```

---

## Setup & Quick Start

### Prerequisites

- **Node.js**: `20.x` or later (LTS recommended)
- **Package manager**: `npm` or `yarn`
- **Android Studio** (to build the Android app): latest Android SDK / Command-line Tools

### 1. Install dependencies

```bash
# Using yarn
yarn install

# Or using npm
npm install
```

### 2. Start the development server

```bash
# Start the dev server (default port: 10000)
npm run dev
# or
yarn dev
```

Open `http://localhost:10000` in your browser to launch the app. Open `http://localhost:10000/en` to check the English SEO page.

### 3. Production build & static export

```bash
# Production build for SSR / Node
npm run build

# Generate static assets for Capacitor (.output/public)
npm run generate
```

---

## Mobile App Development (Capacitor 8)

With Capacitor 8, Castify can output its web codebase as native Android / iOS apps as-is.

### Syncing web assets

Generate the frontend static assets and sync them with the native platforms.

```bash
# Run nuxt generate and sync to the native projects
npm run cap:sync
```

### Debugging on an Android device / emulator

```bash
# Open Android Studio
npm run cap:open:android
```

Once Android Studio opens, just press the Run button (▶) at the top to install and launch the app on the connected device or emulator.

### Android 15 Edge-to-Edge

Castify supports the Edge-to-Edge behavior enforced on Android 15.

- Content is drawn behind the status bar and navigation bar, while padding for the safe areas (notches and camera cutouts) is calculated automatically to prevent layout issues.
- From Developer Options (`Settings > Developer Options`) you can toggle a simulated status bar notch to check the behavior.

### Native playback & Android Auto

In the Android app, audio is played by the native **Media3 ExoPlayer** instead of the WebView (HTMLAudioElement). The web / PWA version continues to play audio with HTMLAudioElement.

- **Android Auto**: Shows two tabs, "My Playlist" and "Explore", on the car screen, along with each channel's current song title and artwork. The playback screen shows the current track info.
- **Voice commands**: "Hey Google, play ○○ on Castify" searches by station name, song title or artist name and starts playback (also available on Android Auto).
- **Background playback**: Playback continues after you close the app screen, and can be controlled from notifications, the lock screen and Bluetooth buttons.
- My Playlist is synced to the native side automatically while the app is running, so you can play it from your car even when the app isn't open on your phone.
- Android Auto text follows the Android system language (Japanese if the system language is Japanese, otherwise English).

| File | Role |
| :--- | :--- |
| `android/.../media/CastifyPlaybackService.java` | Playback service (ExoPlayer + MediaLibrarySession). Android Auto browsing, voice search and periodic track info updates |
| `android/.../media/CastifyPlayerPlugin.java` | Capacitor plugin (`CastifyPlayer`) for controlling the playback service from the WebView |
| `android/.../media/ChannelRepository.java` | Stores playlists and recommendations (SharedPreferences) |
| `android/.../media/AzuraCastClient.java` | Native AzuraCast Now Playing API client |
| `android/.../media/ArtworkProvider.java` | Provides artwork to Android Auto via `content://` |
| `app/utils/nativePlayer.ts` | Bridge definitions on the JS side |
| `app/plugins/stations-native-sync.client.ts` | Syncs the playlist to the native side and reflects in-car operations in the UI |

#### Testing on Android Auto (DHU)

1. In your phone's Android Auto settings, enable "Developer settings" and turn on "Unknown sources" (to show apps installed outside the Play Store in the car).
2. Choose "Start head unit server" from the Android Auto menu.
3. On your PC, run `adb forward tcp:5277 tcp:5277` and launch `extras/google/auto/desktop-head-unit` from the Android SDK.

---

## Linux (Ubuntu-based / .deb)

The Linux version wraps the same UI as the web version in a desktop app using [Tauri 2](https://tauri.app/) (WebKitGTK). It does not affect the web or Android versions (Linux-only code paths are guarded by `isLinuxApp()`).

```bash
# Build the .deb (missing build packages and Rust are installed automatically)
./build.sh

# Install
sudo apt install ./dist/castify.deb
```

After installing, launch "Castify" from the app menu or run `castify`.

- **Media controls (MPRIS)**: play / pause / previous / next channel from the KDE Plasma or GNOME media player, keyboard media keys, Bluetooth device buttons and `playerctl` (D-Bus name `org.mpris.MediaPlayer2.castify`). Song title, artist and artwork are shown too.
- **Display language**: when the language setting is "Auto", the UI is Japanese if the OS language (`LANG`, etc.) is Japanese, otherwise English.
- **External links** open in the default browser. Launching a second instance brings the existing window to the front.

> `dist/` is the output folder for the Linux .deb. Capacitor reads `.output/public` directly.

---

## Creators

Castify is developed with respect for the open-source community and internet radio culture.

- **Enoki Denki (エノキ電気)**

  - Role: App development / Server & infrastructure
  - Website: [https://enoki.xyz](https://enoki.xyz)
  - Station: [radio.enoki.xyz](https://radio.enoki.xyz)
  - About: Works on web, infrastructure and app development, AI music production and more.

- **Neruru (ねるる)**
  - Role: Radio broadcasting / Content & music production
  - Website: [https://architectural-n.net](https://architectural-n.net)
  - Station: [cast.architectural-n.net](https://cast.architectural-n.net)
  - About: Broadcasts internet radio shows such as "Neruru Radio" and "Neruru no Nichijo" and produces original music.

---

## License

This project is published as open source.
Please see the license terms in the repository for details.
