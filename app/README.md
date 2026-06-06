# PulseTag — Mobile App

React Native app (Expo SDK 51, TypeScript, Expo Router) for tracking food
expiry across kitchen cabinets, with barcode scanning, notifications, and BLE
sync to the PulseTag LED tags.

See [`/docs`](../docs) for the PRD, hardware spec, and roadmap.

## Stack

| Layer       | Choice                                  |
| ----------- | --------------------------------------- |
| Framework   | Expo SDK 51 / React Native 0.74         |
| Language    | TypeScript (strict)                     |
| Navigation  | Expo Router (routes in `src/app/`)      |
| State       | Zustand                                 |
| Backend     | Firebase (Auth + Firestore)             |
| Barcode     | expo-camera (`CameraView`)              |
| Food DB     | Open Food Facts API                     |

## Project layout

```
src/
  app/            Expo Router routes (file-based navigation)
    (auth)/       Sign-in / sign-up
    (tabs)/       Pantry · Urgent · Stats · Settings
    container/    Cabinet detail + create
    product/      Add / edit product
    scan.tsx      Barcode scanner
  components/      Reusable UI (Button, TextField, ProductRow, …)
  constants/       Theme (light/dark) + product categories
  lib/             firebase, expiry logic, Open Food Facts client
  services/        Firestore CRUD (auth, user, containers, products)
  store/           Zustand stores (auth, pantry, scan)
  types/           Data model (mirrors the Firestore schema)
```

## Setup

1. **Install dependencies**

   ```sh
   npm install
   ```

2. **Create the Firebase project** (Tudor)
   - Enable **Authentication → Email/Password** (Apple & Google can be added later).
   - Create a **Firestore** database.
   - Add a **Web app** and copy its config.

3. **Configure environment** — copy `.env.example` to `.env` and paste the
   Firebase web config values. These are public client identifiers, not secrets.

   ```sh
   cp .env.example .env
   ```

4. **Run**

   ```sh
   npm run start      # then press a / i, or scan the QR code
   ```

   > Camera (barcode) and BLE require a **development build**, not Expo Go:
   > `npx expo run:android` / `npx expo run:ios`.

## Notes & known gaps

- **Node ≥ 20.19** is recommended (RN 0.74 tooling warns on older versions).
- **Offline:** the Firebase JS SDK uses an in-memory Firestore cache on RN.
  Scanned barcodes are cached in AsyncStorage. True offline persistence would
  require migrating to `@react-native-firebase`.
- **Not yet wired:** push/email notifications, BLE tag sync, onboarding screens,
  Apple/Google sign-in, global search, used-items history, drag-to-reorder
  cabinets, undo snackbars. See the roadmap.
- **Expiry thresholds** (red ≤ 7 days, orange 8–30) live in
  [`src/lib/expiry.ts`](src/lib/expiry.ts) — the source docs conflict slightly,
  so adjust there if the spec is finalized differently.

## Scripts

- `npm run start` — Expo dev server
- `npm run android` / `npm run ios` — open on a device/emulator
- `npm run typecheck` — `tsc --noEmit`
