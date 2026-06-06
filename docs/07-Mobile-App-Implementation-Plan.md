# PulseTag — Mobile App Implementation Plan

> Author: Solution Architecture (Claude) · Date: 2026-06-06 · Status: Proposed v1
> Companion to: `00-REVIEW.md`, `01-PRD.md`, `02-Hardware-Spec.md`
> Scope: the **PulseTag mobile application** (iOS + Android). Firmware and backend functions are referenced where they touch the app, but their internals live in their own docs.

---

## 0. Reading guide

This is an execution document, not a vision deck. It is organized as **Epics → Stories → Tasks** with stable IDs (`E#`, `S#.#`, `T#.#.#`) so individual items can be referenced in commits and PRs. Every story carries **Acceptance Criteria (AC)** and a **Definition of Done (DoD)**. Cross-cutting non-functionals are in §6 and are treated as first-class work, not afterthoughts.

**The single most important sentence in this plan:** the review (`00-REVIEW.md`) concluded that *data-entry friction is the existential risk* and that *logging an expiry date is the real product*. Therefore **Epic E3 (Frictionless Capture) is the centre of gravity** — it is built first, instrumented hardest, and held to the highest bar. Everything else exists to support a user who will actually keep logging.

---

## 1. North-Star & guardrail metrics

| Type | Metric | Target | Why |
|------|--------|:------:|-----|
| ⭐ North-Star | **Median time-to-log one item** (camera opened → item saved) | **≤ 8 s** | The friction wall that killed CozZo/Kitche. |
| ⭐ North-Star | **Auto-date acceptance rate** (% items saved with an OCR/suggested date the user did *not* manually edit) | **≥ 80%** | Proves the date-capture engine actually works. |
| Retention | **D30 logging retention** (users who log ≥1 item in week 4) | **> 40%** | The PRD's GO/NO-GO. |
| Engagement | Items added per active user (first 30 days) | **> 10** | PRD GO/NO-GO. |
| Guardrail | p90 time-to-log | ≤ 20 s | Tail must not be miserable. |
| Guardrail | Crash-free sessions | > 99.5% | Trust. |
| Guardrail | Cold start (p50) | < 2.0 s | First impression. |
| 💰 Guardrail | **Infra run-cost per 1,000 DAU** | **≈ €0 (free tier) → flat & predictable** | Cloud cost is what killed CozZo (`00-REVIEW.md` Risk #4). See §7. |

These are wired into the app from day one (E10 / S10.7). **A feature that does not move or protect one of these does not ship in v1.**

---

## 2. Technology stack (Architecture Decision Record summary)

Chosen for three constraints simultaneously: (a) **cross-platform parity with a single codebase**, (b) **maximal fluency for an AI-led build** — i.e. the stack where Claude is strongest, with the largest, highest-quality training corpus and the most deterministic, well-documented APIs, and (c) **lowest possible dev + run cost** — every choice below favours free tiers, on-device compute, and serverless/no-idle-cost infra. TypeScript + React Native/Expo satisfies all three decisively. The detailed cost engineering is in §7.

| Layer | Choice | Rationale (Claude-mastery + parity) |
|-------|--------|------|
| App framework | **Expo (React Native), SDK 51+** | One codebase, native modules via config plugins, EAS Build/Update. Highest-corpus RN flavour. |
| Language | **TypeScript (strict, `noUncheckedIndexedAccess`)** | Type safety end-to-end; Claude's strongest language. |
| Navigation | **Expo Router (file-based)** | Deep links from notifications/tags; typed routes. |
| UI lists | **@shopify/flash-list** | 60 fps long lists (pantries with hundreds of items). |
| Local UI state | **Zustand** | Minimal, predictable, easy to reason about. |
| Server/async state | **TanStack Query** | Caching, retries, offline mutations for Open Food Facts + sync. |
| Camera + vision | **react-native-vision-camera v4 + frame processors** | High-FPS frames for on-device barcode + OCR; the engine behind E3. |
| OCR | **On-device ML Kit Text Recognition v2** (Android) / **Apple Vision** (iOS), behind a `TextRecognizer` interface | On-device = offline, free, private (no images leave the phone). Per-platform best engine, one app-facing API. |
| Barcode | **ML Kit barcode scanning** (vision-camera plugin) | EAN/UPC on-device. |
| Date parsing | **chrono-node + custom locale grammar** | Parses messy OCR text ("BB END 11/2026", "Bäst före 2026-11-30") into dates. |
| Forms | **react-hook-form + zod** | Schema-validated, minimal re-renders. |
| Local persistence | **Firestore offline persistence** (system of record) **+ react-native-mmkv** (hot cache: barcode→product, shelf-life memory, flags) | Offline-first reads/writes; MMKV for synchronous, fast lookups. |
| Backend | **Firebase** — Auth, Firestore, FCM, Cloud Functions | Continuity with PRD; free at small scale (see §7 cost caveat). |
| Food DB | **Open Food Facts API** (cached) | 3M+ products, EU coverage, free. |
| Email | **Resend.com** (via Cloud Function) | Weekly digest. |
| BLE | **react-native-ble-plx** | Talks to XIAO nRF52840. |
| i18n | **i18next + expo-localization** | **Swedish + English at launch** (per review). |
| Dates/format | **date-fns + date-fns-tz** | Locale-aware formatting; SE defaults to ISO `YYYY-MM-DD`. |
| Secure storage | **expo-secure-store** | Tokens/keys in Keychain/Keystore. |
| Errors/perf | **Sentry (React Native)** | Crash + performance tracing. |
| Product analytics | **PostHog** (or Firebase Analytics) | Measures the North-Star funnel (§1). |
| Unit/component tests | **Jest + React Native Testing Library** | Logic + components. |
| E2E tests | **Maestro** | Cross-platform flow tests, ideal for the capture funnel. |
| CI/CD | **GitHub Actions + EAS Build/Submit/Update** | Lint→typecheck→test→build→OTA. |

> **ADR-001 (offline store):** v1 uses Firestore offline persistence as the system of record. If field testing shows sync/conflict pain, ADR-002 will evaluate a local-first store (WatermelonDB / SQLite via Drizzle) with a sync layer. Tracked as a risk in §8, not pre-committed.

---

## 3. Architecture overview

```
┌──────────────────────────────────────────────────────────────┐
│                        EXPO APP (iOS / Android)                │
│                                                                │
│  UI (Expo Router screens, FlashList, react-hook-form)          │
│        │                                                       │
│  Domain hooks (TanStack Query + Zustand)                       │
│        │                                                       │
│  ┌──────────────┐   ┌───────────────────┐   ┌──────────────┐  │
│  │ Capture core │   │ Repositories      │   │ BLE service  │  │
│  │  (E3 engine) │   │  (products/       │   │ (ble-plx)    │  │
│  │  Camera ▸    │   │   containers/tags)│   └──────┬───────┘  │
│  │  Barcode ▸   │   └─────────┬─────────┘          │          │
│  │  OCR ▸ Date  │             │                    │          │
│  │  parser ▸    │   Firestore offline cache  ◀─────┘          │
│  │  confidence  │   + MMKV hot cache                          │
│  └──────┬───────┘             │                               │
│         │ (on-device, images never leave phone)               │
└─────────┼─────────────────────┼───────────────────────────────┘
          │                     │  sync
   Open Food Facts        Firebase (Auth · Firestore · FCM)
     (cached lookups)     Cloud Functions (daily push · weekly email/Resend)
```

**Principles:** offline-first (every read/write works with no network); on-device vision (privacy + zero cost + speed); optimistic UI (save in <500 ms, reconcile in background); platform-parity by construction (one capability layer, per-OS adapters only where the OS forces it — camera, BLE background, notifications, haptics).

---

## 4. Epic map (build order reflects priority)

| # | Epic | Why it exists | Phase |
|---|------|---------------|:-----:|
| **E0** | Foundations & project scaffolding | Nothing ships without this. | P0 |
| **E3** | ⭐ **Frictionless product capture** | The product. The North-Star. Built early. | P1 |
| E1 | Auth & onboarding | Get to first capture in <60 s. | P1 |
| E2 | Containers (cupboards) | Where products live. | P1 |
| E4 | Dashboard & urgency views | Make logged data feel valuable. | P2 |
| E5 | Product lifecycle (use / undo / history / move) | Close the loop; reduce re-entry. | P2 |
| E6 | Notifications (push · email · in-app) | Retention engine, anti-spam. | P2 |
| E7 | Statistics & gamification | "You saved €X" reward loop. | P3 |
| E8 | BLE hardware integration | The LED tag. | P3 |
| E9 | Settings · account · GDPR · i18n | Trust, compliance, Nordic localization. | P2–P3 |
| **E10** | **Non-functional hardening** | Perfect on both platforms. Continuous. | All |
| E11 | Release engineering & QA | CI/CD, store submission. | All |

---

## 5. Epics, Stories & Tasks

### E0 — Foundations & project scaffolding `Phase 0`

**Goal:** a typed, linted, tested, CI-wired Expo app that builds for both stores from commit one.

- **S0.1 — Repo & tooling**
  - T0.1.1 Init Expo (TS, strict) app under `/app`; configure path aliases.
  - T0.1.2 ESLint + Prettier + `tsc --noEmit` + Husky pre-commit; commitlint.
  - T0.1.3 EAS project, `eas.json` profiles (development/preview/production), dev-client (required for vision-camera).
  - T0.1.4 GitHub Actions: lint → typecheck → unit → EAS preview build on PR.
  - T0.1.5 Sentry + PostHog SDK init behind env config; secrets via EAS.
  - **AC:** `eas build --profile development` produces installable iOS + Android dev clients; CI green on PR.
- **S0.2 — App shell & design system**
  - T0.2.1 Expo Router layout (tabs: Home · Add · Stats · Settings); typed routes.
  - T0.2.2 Theme tokens (light/dark, dynamic type, 44pt min targets); color-blind-safe palette (urgency uses **color + icon + text**, never color alone — carries the LED metaphor accessibly).
  - T0.2.3 Base components (Button, Sheet, Chip, ListRow, EmptyState, Toast/Snackbar with undo).
  - T0.2.4 i18n scaffolding (i18next, `en` + `sv` resource files, locale detection).
  - **AC:** shell navigates on both OSes; dark mode + dynamic type respected; strings externalized.
- **S0.3 — Data layer**
  - T0.3.1 Firestore schema + typed converters (zod) per `01-PRD.md §5`.
  - T0.3.2 Firestore **security rules** (owner-only access) + emulator suite for tests.
  - T0.3.3 Repository interfaces (containers/products/tags) with offline-first reads.
  - T0.3.4 MMKV hot-cache wrapper (barcode→product, shelf-life memory, feature flags).
  - **AC:** CRUD against Firestore emulator passes unit tests offline and online.

---

### E3 — ⭐ Frictionless product capture `Phase 1` — THE EPIC

> **Mission:** make logging an item — *especially its expiry date* — feel like nothing. Target: median ≤ 8 s, ≥ 80% auto-date acceptance. This epic gets the deepest tasking and the most test coverage in the project.

#### Capture model — two axes, one converging pipeline
> The organising principle: **identity and expiry are separate questions, answered by interchangeable sources, in any order — and expiry is *always* optional/deferrable.** Many producers, one normalized draft, one committer. This is what keeps "multiple flows" from becoming multiple codebases or a confusing UI.

| Axis | Sources (producers) |
|------|---------------------|
| **Identity** — *what is it?* | barcode→Open Food Facts · receipt line item · manual name · re-add from history · (later) photo recognition |
| **Expiry** — *when?* — **optional, deferrable** | OCR printed date · quick-date chip · category shelf-life preset · per-product memory · manual · **none / "add later"** |
| **Entry mode** | single item · batch (receipt or rapid-scan) |

- **Converging pipeline:** every flow emits a normalized `DraftItem { identity, expiry?, container?, source }`. All drafts flow through **one** review/confirm screen and **one** committer (single save path to test, regardless of flow). Batch flows (receipt, rapid-scan) reuse the same review screen.
- **Date provenance:** each product records *how* its date was set — `expirySource: ocr | manual | quick | category | memory | none` (+ `expiryEstimated: boolean`). Drives UI (show "≈" for estimates), the learning loop (S3.7), and per-source acceptance analytics (S3.12).
- **Expiry never blocks a save.** Identity is enough to log "I have this"; the date can be added now, deferred, or skipped. See S3.14 for the deferred path and **OQ-7** (skip behaviour) in §10.
- **One front door:** a single **Add** entry point opens live capture by default (barcode + date); *Scan receipt · Add manually · From history* are one tap away. Flows converge; the UI feels like one thing.
- **Data-model impact (refines `01-PRD.md §5`):** `product.expiryDate` becomes **optional**; add `expirySource`, `expiryEstimated`, and a `status` value `needs_date`. Update Firestore converters (T0.3.1) and security rules accordingly.

#### S3.1 — Camera foundation
- T3.1.1 Integrate react-native-vision-camera v4; permissions flow with graceful denial + Settings deep-link.
- T3.1.2 Performance config: frame processor at throttled FPS (~5), process a **center ROI crop** (not full frame), downscale before OCR.
- T3.1.3 Controls: torch toggle, tap-to-focus, capture haptic, shutter fallback (still-photo path for shaky hands / hard surfaces).
- T3.1.4 Thermal/battery guard: auto-stop session after inactivity; release camera on blur.
- **AC:** sustained scanning holds ≥ 5 fps processing on a mid-range Android (e.g. Pixel 6a) and iPhone SE without thermal warnings in 2 min.

#### S3.2 — Barcode → product identity
- T3.2.1 ML Kit barcode (EAN-8/13, UPC) in the frame processor; debounce + de-dupe reads.
- T3.2.2 Open Food Facts lookup via TanStack Query; map to {name, brand, category}.
- T3.2.3 Cache results in MMKV; **offline path**: cache hit prefills with no network.
- T3.2.4 Miss/unknown-barcode handling → seamless drop into manual entry (S3.9) with barcode retained.
- T3.2.5 **Identity ≠ expiry:** once identified, the item is immediately saveable **with no date** (expiry deferred to S3.3/S3.6/S3.14). Date capture is an offered next step, never a gate.
- **AC:** known EU barcode prefills name+category in < 1.5 s (p50); offline repeat scan prefills instantly; an identified item can be committed without an expiry in ≤ 2 taps.

#### S3.3 — ⭐ Expiry-date OCR capture (centrepiece)
- T3.3.1 `TextRecognizer` interface; adapters: ML Kit Text Recognition v2 (Android), Apple Vision `VNRecognizeTextRequest` (iOS). Parity-tested to the same app-facing output.
- T3.3.2 Continuous OCR over the ROI; collect recognized text blocks with bounding boxes + per-line confidence over a short rolling window (e.g. last ~10 frames).
- T3.3.3 Guidance UX: "point at the printed date" overlay with a target reticle; live highlight when a date candidate is detected.
- T3.3.4 Capture stabilization: accept a candidate only after it is seen consistently across N frames OR user taps shutter; haptic + freeze-frame on lock.
- T3.3.5 Privacy guarantee: frames processed on-device only; **no image bytes leave the device or get persisted** beyond the in-memory buffer. Documented + asserted in tests.
- **AC:** for a held-still printed date under normal light, a correct candidate is locked in < 1.5 s (p50); flaky/low-contrast input degrades to candidate chips (S3.5), never to a dead end.

#### S3.4 — Date-candidate extraction & parsing engine
> The brain behind S3.3. Pure, fully unit-tested, no UI — a deterministic function from messy OCR text → ranked date candidates.
- T3.4.1 Multi-format regex set: `YYYY-MM-DD` (ISO — **Swedish default**), `DD.MM.YYYY`, `DD/MM/YYYY`, `DD-MM-YY`, `DD MMM YYYY`, `MMM YYYY`, `MM/YYYY`, `END MM/YYYY`.
- T3.4.2 chrono-node integration for natural/partial phrases; custom refiners for label grammar.
- T3.4.3 **Keyword proximity scoring** in EN/SV/DE: `BEST BEFORE`/`BB`/`BBE`/`USE BY`/`EXP`/`SELL BY`; `Bäst före`/`Använd före`/`Sista förbrukningsdag`/`Bäst före utgången av`; `Mindestens haltbar bis`/`MHD`/`verwendbar bis`. A date near these scores higher.
- T3.4.4 Plausibility filter: must be future-ish (allow a few days past for already-expired logging), within ~3 years; reject obvious manufacture dates / lot codes.
- T3.4.5 **Locale-aware DD/MM vs MM/DD disambiguation**: default to device locale, fall back to EU (DD/MM) for the Nordic market; ISO is unambiguous and preferred.
- T3.4.6 Partial-date resolution: `MM/YYYY` and `END MM/YYYY` → last day of month; `YYYY` only → flagged low-confidence.
- T3.4.7 Confidence model combining: OCR line confidence × keyword proximity × format specificity × plausibility. Output: ranked candidates with scores.
- **AC:** a fixture suite of ≥ 60 real-world label strings (EN/SV/DE, ISO/EU formats, partials, "best before end") parses to the correct date as **rank-1 in ≥ 90%** of cases; ambiguous inputs surface ≥ 2 candidates.

#### S3.5 — Confidence & confirmation UX
- T3.5.1 High-confidence path: pre-fill the date, show a single large **Confirm** (one tap) with subtle "tap to edit".
- T3.5.2 Medium/low path: show top 2–3 candidate **chips** + a quick-date row; one tap selects.
- T3.5.3 Always-available manual fallback (S3.6) inline — never a dead end, never a modal maze.
- T3.5.4 Edit affordance opens a fast date wheel pre-positioned at the best guess.
- **AC:** from a locked OCR candidate, a correct save is reachable in **one tap**; a wrong guess is correctable in ≤ two taps.

#### S3.6 — Quick-date fallback & category shelf-life presets
- T3.6.1 Quick-date chips: `+3d · +7d · +2w · +1mo · +3mo · +1yr` (per US-021).
- T3.6.2 Category shelf-life presets (e.g. dairy ≈ +7d, canned ≈ +1yr) seed the default when no date is detected. For fresh **fruit & vegetables**, the richer item-level produce engine in **S3.15** supersedes the flat category number.
- T3.6.3 Tunable presets in settings (stretch).
- **AC:** with the camera never finding a date, a plausible date is one tap away for every category.

#### S3.7 — Per-product shelf-life memory & smart defaults (learning loop)
- T3.7.1 On save, record `{barcode → chosen shelf-life}` in MMKV.
- T3.7.2 Next scan of the same barcode pre-fills the previously chosen offset ("last time you set +14 days").
- T3.7.3 When the user corrects an OCR result, capture the correction locally to improve ranking heuristics; **opt-in, anonymized** telemetry only (privacy-first).
- **AC:** second purchase of a known product prefills a correct date with zero camera time.

#### S3.8 — Batch capture mode (unpacking groceries)
- T3.8.1 "Keep scanning" mode: scan → quick-confirm → auto-advance, building a pending list.
- T3.8.2 Review screen: edit/remove rows, bulk-assign container, single **Save all**.
- T3.8.3 Optimistic bulk write with per-row failure recovery.
- **AC:** logging 10 items in one sitting beats 10 individual flows on total time and tap count (measured).

#### S3.9 — Manual entry (delightful, not a consolation)
- T3.9.1 Fast form (react-hook-form + zod): Name, Category, Date, Container, Qty, Note — sensible defaults, autofocus, keyboard-aware.
- T3.9.2 Inline container quick-create (US-022).
- T3.9.3 Reachable in one tap from anywhere in capture.
- **AC:** a no-barcode item logs in ≤ 15 s with the date wheel pre-set to a category default.

#### S3.10 — Re-add from history
- T3.10.1 Recent-items list (last ~10 scanned / 50 used) with one-tap re-add (US-024/052).
- T3.10.2 Re-add clears the old expiry, drops straight into date capture.
- **AC:** re-adding a recently used product takes ≤ 5 s.

#### S3.11 — Voice capture *(stretch / flag-gated)*
- T3.11.1 Speech-to-text ("oat milk, expires next Friday") → chrono-node parse → prefilled draft.
- **AC:** behind a feature flag; not a v1 gate.

#### S3.12 — Capture analytics & North-Star instrumentation
- T3.12.1 Funnel events: camera_opened → barcode_hit → date_locked → saved, with durations.
- T3.12.2 Compute & dashboard **median time-to-log** and **auto-date acceptance rate** (§1).
- T3.12.3 Privacy: event metadata only, no images, no PII; respects analytics opt-out.
- T3.12.4 Segment funnel + acceptance by **flow** (live · receipt · manual · history) and **date source** (`expirySource`) to learn which producers actually work.
- **AC:** the two North-Star metrics are visible in PostHog from the first internal build, sliceable by flow and date source.

#### S3.13 — Receipt capture → triage list `Phase 2`
> Batch *identity* producer for the "just got home from shopping" moment. Reference to beat: NoWaste's receipt scanner (`05-Competitive-Analysis.md`). Higher build cost → phased just behind live capture.
- T3.13.1 Capture/scan receipt image; on-device OCR (reuse the `TextRecognizer` from S3.3) → raw text lines.
- T3.13.2 Line parser: detect item lines; **filter non-items** (deposit/pant, discount, subtotal, total, VAT, card lines); strip price/qty columns; handle multi-store layouts.
- T3.13.3 Fuzzy-match each item name to Open Food Facts / a category (names are abbreviated & noisy, e.g. `MJÖLK ARLA 1.5%`); attach a confidence.
- T3.13.4 **Triage list UI** (reuses the S3.8 batch review screen): per line → keep (set date via quick-date/category/manual) **or skip (exclude entirely)**; edit name/category; bulk-assign container.
- T3.13.5 Kept items carry **no printed expiry** → land as `needs_date` / category-estimate per **OQ-7**; never auto-commit without review.
- **AC:** a typical Nordic grocery receipt yields an editable item list with ≥ ~70% of food lines correctly identified; non-item lines are excluded by default; one **Save all** commits the kept items.

#### S3.14 — Deferred / optional expiry & "Add dates" backlog `Phase 2`
> Makes "expiry is optional" a real, recoverable state instead of a dead end — the friction-killer behind your point #3.
- T3.14.1 Allow committing any item with `expirySource: none` (status `needs_date`), per **OQ-7** default behaviour.
- T3.14.2 **"Add dates" backlog** view: all `needs_date` items, fastest-path date entry (quick-date / OCR / category) to clear them one tap at a time.
- T3.14.3 Gentle, non-spammy nudge (in-app surface; respects notification anti-spam rules) when the backlog is non-empty — never nags.
- T3.14.4 Items still without a usable date are excluded from urgency alerts (E4/E6) until dated, and clearly marked as such.
- **AC:** an item can be logged with no date and later dated from the backlog in ≤ 5 s; dateless items never produce false expiry alerts.

#### S3.15 — Fresh produce quick-add & shelf-life knowledge base `Phase 2`
> Fruit & vegetables (Romanian *legume/fructe*) usually have **no barcode and no printed date** — and are the highest-waste category — so an item-level shelf-life *estimate* is their **primary** date source, not a fallback. This flow is camera-free and the fastest in the app.
- T3.15.1 **Shelf-life knowledge base** (~80–150 common fruit & veg): each entry `{ key, name{en,sv}, emoji, baseDays, byStorage: {counter, fridge, pantry, freezer}, ripenessAdjust }`. Seed from **USDA FoodKeeper** (public-domain storage timelines), adjusted for EU/Nordic habits.
- T3.15.2 **Ship as static JSON bundled in the app, OTA-updatable (EAS Update)** → **zero backend cost**, no per-lookup call (aligns with §7 FinOps).
- T3.15.3 **"Add fresh produce" fast path:** searchable visual grid (emoji/icon) of common produce; tap item → prefilled estimated date; no camera/barcode required.
- T3.15.4 **Storage-location modifier:** default the estimate from the chosen container's `storageType` (T2.4); allow per-item pick/override; recompute on change (apple: counter ≈ 1 wk vs fridge ≈ 3–4 wk; potatoes prefer pantry).
- T3.15.5 Optional **ripeness adjuster** (unripe / ripe / very ripe) shifting the estimate ±.
- T3.15.6 Dates set here are `expirySource: category`, `expiryEstimated: true` (shown as "≈"), and feed the **personal learning loop** (extends S3.7) so per-item overrides stick ("you keep bananas ~7 days").
- T3.15.7 Unknown/unlisted produce → broad *fruit* / *vegetable* default; offer to remember it.
- **AC:** adding "🍌 bananas" yields a sensible estimated date in ≤ 2 taps with no camera; the estimate shifts correctly with storage location; a personal override is remembered next time.

---

### E1 — Auth & onboarding `Phase 1`
- **S1.1 Auth** — T1.1.1 Firebase Auth (Apple, Google, email); T1.1.2 expo-secure-store token handling; T1.1.3 account state machine + protected routes. **AC:** account in < 60 s (US-001).
- **S1.2 Onboarding** — T1.2.1 3 skippable screens (cupboard → scan → notifications, US-002); T1.2.2 **first-run goes straight to a capture** of one real item (activate the North-Star immediately); T1.2.3 notification permission primer (ask in context, not cold).
- **AC:** a new user logs their first item within the onboarding session.

### E2 — Containers (cupboards) `Phase 1`
- S2.1 CRUD (name, emoji, color; max 20 free) — US-010/011. S2.2 Reorder drag-and-drop — US-012. S2.3 Inline quick-create from capture.
- **S2.4 Storage type** — optional `storageType` on each container (`counter / fridge / pantry / freezer`), inferred from name/emoji on create with one-tap override. Feeds the produce shelf-life estimates (S3.15.4). *AC:* a container carries a storage type that changes produce date suggestions.
- **AC:** create/edit/delete/reorder work offline and sync; swipe actions parity on both OSes.

### E4 — Dashboard & urgency views `Phase 2`
- S4.1 Overview with per-container urgency badges (🔴🟠 + icon + count) — US-030.
- S4.2 Container view: sorted expired → ≤7d → ≤30d → ok; color+icon+text rows — US-031 (and aligns the **B1 threshold fix** from `00-REVIEW.md`: orange = 8–30 d, red = ≤7 d/expired).
- S4.3 Global **Urgent** tab — US-032. S4.4 Global search, debounced, offline — US-033 (FlashList).
- **AC:** opening a stocked pantry feels glanceable; urgency never relies on color alone.

### E5 — Product lifecycle `Phase 2`
- S5.1 Edit product — US-050. S5.2 Swipe "Used" with 5 s undo snackbar — US-051. S5.3 Used-history (50) + re-add — US-052. S5.4 Move between containers — US-053.
- **AC:** the common actions are one gesture; undo always available; history feeds S3.10.

### E6 — Notifications `Phase 2`
- S6.1 Daily push — 1×/day, **only if urgencies** (anti-spam), configurable hour — US-040/042. (Backend cron lives in functions; app handles token, deep-link to Urgent tab, permission.)
- S6.2 Weekly email digest (Mon 07:00, Resend) — US-041; app surfaces toggle.
- S6.3 In-app banner for newly-added soon-to-expire items — US-043.
- **AC:** zero notifications when nothing is urgent; tapping a push deep-links correctly on both OSes (cold + warm start).

### E7 — Statistics & gamification `Phase 3`
- S7.1 Saved vs wasted, € estimate, monthly bar chart, motivational message — US-060. S7.2 Value model (category price presets vs user input — OQ-4).
- **AC:** stats render offline from local data; numbers reconcile with product history.

### E8 — BLE hardware integration `Phase 3`
- S8.1 Pair tag (BLE scan) — US-080. S8.2 Associate tag ↔ container — US-081. S8.3 Sync expiry lists app→tag (JSON over BLE) — US-082. S8.4 Low-battery alert from tag → push — US-083. S8.5 Tag status (color, last sync, battery) — US-084.
- T8.x **Opportunistic recalc on every successful sync** (implements review Risk #3 fix), not only the weekly wake.
- **AC:** pairing + first sync < 10 s; iOS/Android BLE background limitations documented and handled (foreground-driven sync; no false promises).

### E9 — Settings, account, GDPR, i18n `Phase 2–3`
- S9.1 Profile, logout (confirm), **delete account (GDPR)**, **JSON export** — US-070. S9.2 Locale date format, language (**SV + EN at launch**, RO later) — US-071/OQ-1. S9.3 Notification settings sync (Firestore) — US-042.
- **AC:** GDPR delete removes all user data server-side; export produces a complete JSON.

---

### E10 — Non-functional hardening `continuous` — "perfect on both platforms"

> NFRs are scheduled work with owners and gates, not hopes. Each story has measurable AC enforced in CI or release checklists.

- **S10.1 Performance budgets** — cold start < 2 s; barcode→result < 3 s; **OCR date-lock < 1.5 s p50**; save < 500 ms (optimistic); lists 60 fps via FlashList; JS-thread frame-drop budget. *Gate:* perf smoke test in CI + manual device pass.
- **S10.2 Cross-platform parity matrix** — explicit checklist covering camera/permissions, **BLE background behaviour**, notification scheduling + deep-link cold start, haptics, safe-area/notch/Dynamic Island, Android back gesture + predictive back, dark mode, dynamic type, keyboard avoidance. *Gate:* matrix signed off on a real iPhone **and** a real mid-range Android each release.
- **S10.3 Offline-first correctness** — full CRUD offline; barcode cache; queued mutations; reconnect sync; conflict policy (last-write-wins + surfaced merge for edits). *Gate:* airplane-mode E2E (Maestro) for capture + edit + sync.
- **S10.4 Accessibility (WCAG 2.2 AA)** — TalkBack/VoiceOver labels on every interactive element and the capture flow; dynamic font scaling to XXL without clipping; **urgency conveyed by color + icon + text**; min 44pt targets; reduced-motion support. *Gate:* a11y audit + screen-reader pass of the capture flow each release.
- **S10.5 Security & privacy** — Firestore owner-only rules (tested in emulator); tokens in Secure Store; **OCR/images never leave device**; no PII in logs/Sentry (scrubbing); cert/pinning review; GDPR export/delete verified. *Gate:* security checklist + rules tests in CI.
- **S10.6 Reliability** — crash-free sessions > 99.5%; Sentry release health gating; graceful camera/BLE/permission-denied states everywhere. *Gate:* no Sentry release-health regression before promote.
- **S10.7 Observability & North-Star wiring** — the §1 funnel and guardrails live in PostHog/Sentry from build one; dashboards reviewed weekly. *Gate:* metrics present before any new capture change merges.
- **S10.8 Localization quality** — SV + EN reviewed by a native Swedish speaker; locale date/number formats (SE = ISO `YYYY-MM-DD`); no hard-coded strings (lint rule). *Gate:* pseudo-locale + missing-key check in CI.
- **S10.9 Battery & thermal** — camera/OCR session caps; release camera on background/blur; profile a 2-minute batch session for thermal/drain. *Gate:* manual device thermal check each release.
- **S10.10 Cost budget & FinOps** — model Firestore reads/writes + Cloud Function invocations **per active user per month** *before* enabling the Blaze plan; enforce the design rules in §7.1 (batched cron, denormalized counts, cache-first); track cloud spend per DAU in a dashboard with an anomaly alert; keep all dev tooling on free tiers (§7.2). *Gate:* a merged capture/notification change must not increase modeled reads-per-DAU without sign-off; monthly infra-cost review.

---

### E11 — Release engineering & QA `continuous`
- S11.1 CI pipeline: lint → typecheck → unit → component → Maestro E2E (capture happy-path) → EAS build. S11.2 EAS Submit to TestFlight + Play Internal Testing; staged rollout. S11.3 EAS Update (OTA) for JS-only fixes; release checklist incl. §6 gates. S11.4 Crash/perf monitoring wired to release health. S11.5 Store assets, privacy nutrition labels / Data Safety form (reflecting on-device OCR + minimal data).
- **AC:** a tagged commit produces signed builds for both stores with the NFR checklist enforced.

---

## 6. Definition of Done (every story)

A story is Done only when: code + types + lint clean · unit/component tests cover the logic · **applicable §5/E10 NFR gates pass on both a real iOS and a real Android device** · strings localized (en+sv) · a11y labels present · analytics events emitted where relevant · no Sentry release-health regression · docs/AC updated. Capture-related stories additionally require the North-Star metrics (§1) to hold or improve.

---

## 7. Cost engineering (dev + run / FinOps)

> Explicit goal: **keep both development and ongoing run/maintenance cost as close to €0 as possible**, and where cost is unavoidable, make it *flat and predictable* rather than per-request and surprising. Guiding principle: **the cheapest backend call is the one you never make.** This is the same axis that bankrupted CozZo (`00-REVIEW.md` Risk #4), so it is engineered, not hoped for.

### 7.1 Design rules that keep recurring cost ≈ €0
- **On-device vision = zero per-scan cost.** OCR + barcode run locally (ML Kit / Apple Vision), avoiding cloud Vision APIs (~$1.50/1,000 images). At 10 logs/user/day this is the difference between free and a real bill. (Already the E3 design.)
- **Cache-first everything.** Open Food Facts results and barcode→product maps live in MMKV; Firestore offline persistence serves reads from local cache. Network/DB calls only on cache miss.
- **Firestore reads are the dominant cost — engineer them down.** Denormalize per-container urgency **counts** so the dashboard is O(1) reads, not a fan-out scan; paginate lists; scope listeners tightly; never use collection-group scans on the hot path.
- **Minimize Cloud Function work.** The daily push **batches by timezone** (≤24 buckets/day, one query per bucket) instead of one invocation+scan per user; the weekly email batches likewise. This caps invocations *and* reads — the exact failure mode that killed CozZo.
- **Free messaging tiers.** FCM is free at any scale; Resend covers ~700 weekly-digest users free (100/day), with **Amazon SES** as the cheap off-ramp (~$0.10/1,000) beyond that.
- **Serverless only — no idle cost.** No always-on servers to pay for between requests.

### 7.2 Free-tier ceiling map (when does it actually start costing money?)

| Service | Free tier | Approx. ceiling | Beyond it |
|---------|-----------|-----------------|-----------|
| Firebase Auth | 50k MAU | ~50k users | Cheap per-MAU; negligible. |
| Firestore | ~50k reads / 20k writes / 1 GiB per day | ~1–2k DAU **with §7.1 caching** | Blaze pay-as-you-go; cost stays low if reads stay low. |
| Cloud Functions | 2M invocations/mo | Batched cron ≈ (24 + email batches)/day → trivial | Fractions of a cent. |
| FCM (push) | Unlimited | — | Always free. |
| Resend (email) | 100/day | ~700 weekly-digest users | SES ~$0.10/1,000. |
| Open Food Facts | Free/open | — | Free; we cache to be polite. |
| Sentry | 5k errors/mo | Small team | Cheap tier or self-host (GlitchTip). |
| PostHog | 1M events/mo | ~10–12k active sessions/mo (~8 events/log) | Generous paid tier or self-host. |
| EAS Build | Limited free builds | — | **`eas build --local` (free)** + EAS Update OTA to avoid rebuilds. |
| GitHub Actions | 2,000 min/mo (free for public repos) | — | Cheap; or public-repo unlimited. |
| Apple Developer | — | — | **$99/yr (unavoidable).** |
| Google Play | — | — | **$25 one-time (unavoidable).** |

**Net:** realistic infra run-cost is **€0 up to ~1–2k DAU**; the only guaranteed spend is the two store accounts (~€100/yr combined).

### 7.3 Development & maintenance cost levers
- **Single codebase (Expo)** ≈ half the maintenance of twin-native iOS+Android.
- **OTA updates (EAS Update)** ship JS-only fixes without store review or a native rebuild — lower maintenance latency *and* lower build spend for the majority of fixes.
- **Minimize native modules.** Every native dependency adds upgrade/maintenance burden and can break the managed workflow. Prefer Expo-managed APIs; each native dep (vision-camera, ble-plx) must justify its keep.
- **Dependency discipline.** Renovate/Dependabot, pinned versions, minimal dependency count, prefer the standard library — fewer deps = less breakage = less maintenance time (the real long-tail cost).
- **Types + tests + Sentry** front-load quality so debugging/regression cost (the dominant maintenance expense for an AI-built codebase) stays low.
- **Free CI + local/EAS builds**; avoid paid macOS runners.
- **Budget one Expo SDK upgrade per year** — the main predictable maintenance task for RN; everything else is incremental.

### 7.4 Backend swappability off-ramp (ADR-003)
The repository abstraction (S0.3) deliberately isolates the backend behind interfaces, so if Firestore's per-read pricing ever becomes material, migrating to **flat-priced infra** (Supabase/Postgres, or Cloudflare Workers + D1) is a contained change rather than a rewrite. **Designing for swap now is the cheapest insurance against future cost.** Do not migrate pre-emptively — instrument (S10.10) and decide on data.

---

## 8. Sequencing, milestones & critical path

The build deliberately front-loads the friction-killer to validate the North-Star **before** investing in hardware/notifications — directly implementing the review's "build the app-only loop first, measure seconds-per-item."

| Milestone | Contents | Exit criteria |
|-----------|----------|---------------|
| **M0 — Foundations** | E0 | Dev clients build via EAS; CI green; data layer tested. |
| **M1 — Capture vertical slice ⭐** | E3 (S3.1–S3.5, S3.9, S3.12) + minimal E1/E2 | A real user logs an item with an OCR date end-to-end; North-Star instrumented. |
| **M2 — Capture excellence** | E3 remainder (S3.6–S3.8, S3.10, **S3.13 receipt, S3.14 deferred-date, S3.15 produce KB**) + E4 + E5 | Median time-to-log ≤ 8 s, auto-date acceptance ≥ 80% on internal testers; receipt import, "Add dates" backlog, and camera-free produce quick-add working. |
| **M3 — Retention loop** | E6 + E7 + E9 | Anti-spam push + weekly email + stats; GDPR + SV/EN. |
| **M4 — Hardware** | E8 | Pair + sync with a real XIAO tag; opportunistic recalc. |
| **M5 — Harden & ship** | E10 sign-off + E11 | NFR matrix green on both OSes; TestFlight + Play Internal; 30-day field test. |

**Critical path:** E0 → E3 (S3.1→S3.3→S3.4→S3.5) → North-Star validation. If M2 cannot hit the time-to-log / acceptance targets after honest iteration, **that is the GO/NO-GO signal** — escalate before building M3+ (per `00-REVIEW.md`).

---

## 9. Risks & mitigations

| Risk | Impact | Mitigation |
|------|--------|-----------|
| OCR accuracy on cans / curved / low-contrast / embossed dates | Undermines the whole thesis | Per-platform best engine (S3.3), robust parser fixtures (S3.4), candidate-chip + quick-date fallback (S3.5/S3.6) so it's never a dead end; measure acceptance rate (S3.12). |
| DD/MM vs MM/DD ambiguity | Wrong dates erode trust | ISO-first (SE), locale default, explicit disambiguation, plausibility filter (S3.4). |
| Open Food Facts coverage gaps on fresh/Nordic SKUs | Many items have no barcode hit | Delightful manual entry (S3.9), category presets (S3.6), shelf-life memory (S3.7); measure hit-rate in field test. |
| iOS background BLE / Android OEM battery killers | Sync unreliability, support load | Foreground/app-open-driven sync, documented limits, no false promises (E8/S10.2). |
| Firestore/Functions cost at scale (killed CozZo) | Margin erosion | Full cost-engineering programme in **§7** + FinOps gate **S10.10**: on-device vision, cache-first, denormalized counts, per-timezone batched cron, model reads/invocations per DAU before Blaze; swappable backend off-ramp (ADR-003). |
| Firestore offline conflict edge cases | Data integrity | LWW + surfaced merge; ADR-002 local-first fallback if field testing demands. |
| Camera thermal/drain in batch mode | Bad UX, drain | Session caps, ROI crop, throttled FPS, release-on-blur (S3.1/S10.9). |

---

## 10. Open decisions (need founder input)

1. **B1 LED thresholds** (from review) — confirm orange = 8–30 d, red = ≤7 d/expired so app urgency (E4) and firmware agree. *Recommend: yes.*
2. **Launch languages** (OQ-1) — *Recommend SV + EN at launch.*
3. **Free-tier product limit** (OQ-2) — 50 vs 100. *Recommend 100 to avoid early friction.*
4. **"Medicines" category in v1** (OQ-3) — regulatory tone; *recommend defer or label clearly non-medical.*
5. **Value estimate model** (OQ-4) — category price presets vs user input for the "€ saved" stat (E7).
6. **Analytics vendor** — PostHog vs Firebase Analytics (both fit; PostHog gives richer funnels for the North-Star).
7. **OQ-7 — Skip-date behaviour (S3.14):** when a user logs an item without a date, do we **(A)** store a true "no date" (`needs_date`, inert until filled) or **(B)** auto-assign the category shelf-life estimate (marked "estimated", refinable)? *Recommend **B by default, A available** for genuine non-perishables — keeps the alert loop alive at near-zero friction.* (Note: in the **receipt** flow, "skip" means exclude the line entirely, not "add without date".)

---

## 11. Division of labour

**Claude:** all app code (TypeScript/Expo), the capture engine (E3), parser + tests, Cloud Functions, Firestore rules, CI/CD config, this plan's execution. **Tudor:** Firebase/EAS console + secrets, Apple/Google store accounts + submission, real-device testing (one iPhone + one mid-range Android), native-Swedish localization review, hardware/firmware side.

---

*PulseTag — Empathy Software | Mobile App Implementation Plan v1 | 2026-06-06*
*The whole plan rests on one bet: if logging an expiry date feels like nothing, this product lives. Everything in E3 serves that bet.*
