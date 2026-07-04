# PulseTag — Quality Review: Product & Code (mobile app build)

> Reviewer lens: entrepreneur / product owner / software solution architect.
> Date: 2026-07-04 · Scope: the `/app` Expo build (commit `06c30db`) measured against
> `01-PRD.md`, `00-REVIEW.md`, and `07-Mobile-App-Implementation-Plan.md`.
> Companion to `00-REVIEW.md` (strategy review of the docs); this document reviews **what was built**.

---

## TL;DR — Verdict

**The code is a clean, well-crafted skeleton. The product it implements is the one your own
strategy documents said would fail.** The app ships the barcode→manual-date-picker flow —
exactly the CozZo/Kitche-shaped experience that `00-REVIEW.md` called the existential risk and
that `07-…-Plan.md` §5/E3 was written to replace — and it ships with **zero instrumentation**,
so even as a deliberate throwaway probe it cannot produce the GO/NO-GO answer the whole
Phase 1 exists to obtain.

| Dimension | Score (1–5) | One-line |
|-----------|:-----------:|----------|
| Code craftsmanship | 4 | Clean layering, strict TS passes, consistent idiom, sensible comments. |
| Architecture | 3 | Right shape at this scale; two real defects (rules, atomicity) and schema choices that close future doors. |
| Product completeness vs PRD | 2.5 | Core CRUD loop works; the retention engine (notifications), undo, search, onboarding all absent. |
| Fidelity to own strategy | 2 | E3 capture engine — "the product" per the plan — is absent; North-Star metrics unmeasurable. |
| Learnability (can this build answer the validation question?) | 1.5 | No analytics, no crash reporting, no funnel events. Ship it and learn nothing. |
| Engineering process | 2 | No tests, no lint, no CI, one 19k-line "initial commit"; the plan's E0 was skipped wholesale. |

**One-sentence advice:** before adding a single screen, add (1) Firestore security rules,
(2) time-to-log + retention instrumentation, and (3) the undo/"Wasted" loop — those three
convert this from a demo into an experiment that can actually be trusted and measured.

---

## 1. What's genuinely good — keep doing this

1. **Layering discipline.** `routes → stores → services → lib/types` with one-way dependencies,
   no God files, every file small and single-purpose. This is the shape a codebase should have
   at this stage, and it's rarer than it sounds.
2. **The domain nucleus is right.** `src/lib/expiry.ts` is pure, documented, and resolves the
   B1 threshold conflict from `00-REVIEW.md` in exactly one place, with the reasoning written
   down. Date-only ISO strings parsed at local midnight with `Math.round` day-diffing is
   timezone/DST-correct — a subtle thing done properly.
3. **Types mirror the Firestore schema** (`src/types/models.ts`), with provenance comments back
   to PRD story IDs. Strict TypeScript passes cleanly (`tsc --noEmit` verified in this review).
4. **Judicious client code.** The Open Food Facts client (`src/lib/openfoodfacts.ts`) has a
   3 s timeout tied to the PRD NFR, cache-on-write, cache-fallback-on-failure, and a polite
   User-Agent. Auth errors map to human messages. Settings updates are optimistic with dotted
   field-path patches. These are senior-engineer instincts.
5. **Honest README.** The "Notes & known gaps" section tells the truth about what isn't wired.
   Candor in docs continues to be this project's superpower.

---

## 2. Product findings (Entrepreneur / PO lens), ranked

### 🔴 P1 — The build inverts its own strategy: capture friction was supposed to be the product

`07-…-Plan.md` is unambiguous: *"Epic E3 (Frictionless Capture) is the centre of gravity — it
is built first"*; North-Star = median time-to-log ≤ 8 s and ≥ 80% auto-date acceptance. What
was built first is E1/E2/E4/E5/E7 — the shell — while every E3 mechanism is absent: no OCR
date capture (S3.3/S3.4), no quick-date memory (S3.7), no produce quick-add (S3.15), no
deferred/optional expiry (S3.14), no batch mode (S3.8). The one date-entry aid present is four
static shortcut chips. `product.expiryDate` is **required** in the model, though the plan
explicitly made it optional with `expirySource`/`expiryEstimated` — a schema decision that now
has to be migrated later.

A walking skeleton first is a defensible engineering choice — **but nothing anywhere says
that's the intent**, and the sequencing contradicts the plan's own M1 exit criterion ("a real
user logs an item with an OCR date end-to-end"). Decide explicitly, in writing, which of these
this build is: (a) the M0 skeleton with E3 next, or (b) a scope cut. If (b), update the plan —
otherwise the docs and the code are making different bets with the same money.

### 🔴 P2 — Zero instrumentation: the validation experiment cannot report a result

There is no analytics, no crash reporting, no event of any kind in the codebase. The PRD's
GO/NO-GO gates (D30 > 40%, >10 products/user, time-to-add < 30 s) and the plan's S3.12/S10.7
("metrics visible from the first internal build") are all unmeasurable. For a validation-phase
product this is the most expensive kind of missing feature: you can put this in 30 testers'
hands for a month and come back with anecdotes. Wiring PostHog (or even Firebase Analytics)
with ~6 funnel events is days of work and multiplies the value of everything else shipped.

### 🔴 P3 — The stats value-prop is structurally corrupted by the resolution UX

The entire reward loop ("you saved €X", gamification, eventually the Kickstarter story) depends
on distinguishing *used* from *wasted*. But on the two highest-traffic surfaces — the Urgent
tab and the container list — the only swipe actions are **Used** and **Delete**
(`src/app/(tabs)/urgent.tsx:48-62`, `src/app/container/[id].tsx:66-76`). "Wasted" exists only
as a button buried in the edit screen. The dominant real behavior — clearing an expired item —
will be recorded as either a save (wrong) or a hard delete (erased from history entirely,
since stats are computed only over surviving documents, `src/app/(tabs)/stats.tsx:18-25`).
Save-rate will read as flattering fiction, and the € figure inherits it.

**Fix:** for expired items make the destructive swipe **"Wasted"** (soft state), demote hard
delete to the edit screen, and compute stats from lifecycle events rather than live documents.

### 🟠 P4 — Destructive actions are instant and irreversible

PRD US-051 specifies swipe-with-5s-undo. As built, a swipe-delete fires immediately with no
confirmation and no undo — on a gesture surface where accidental triggers are routine. Combined
with P3 this actively destroys data. Container delete does confirm (good), product swipe-delete
doesn't. Undo-snackbar is also the cheapest trust feature in the app.

### 🟠 P5 — Dead controls erode the trust you need from your only 30 testers

Settings shows working-looking toggles for daily push and weekly email
(`src/app/(tabs)/settings.tsx:49-62`) — but no notification pipeline exists; nothing will ever
arrive. "Apple & Google sign-in coming soon" sits on the sign-in screen. A tester who flips a
toggle and receives nothing quietly downgrades everything else the app claims. Either wire
local notifications (expo-notifications is already a dependency — currently unused weight) as
an interim daily check, or hide the section behind a "coming soon" state that says so.

### 🟠 P6 — The i18n decision was made twice and ignored

`00-REVIEW.md` §6 and the plan (S0.2, S10.8) both commit to **Swedish + English at launch**.
Every string in the app is hardcoded English (`src/constants/categories.ts` even documents
"i18n comes in v1.1+"). The cost of retrofitting grows with every screen; externalizing strings
now is cheap, translating later is easy — leaving them inline is the one choice that gets
worse over time. For a Nordic-first strategy targeting persona "Elena, 52, prefers extreme
simplicity," English-only field tests will also contaminate your retention data.

### 🟡 P7 — Free-tier limits half-enforced

`FREE_TIER_MAX_PRODUCTS = 100` is defined (`src/types/models.ts:136`) and enforced nowhere.
The container limit is checked client-side only (`src/app/container/new.tsx:34`) — trivially
bypassed, and meaningless without security rules (see C1). Fine for now, but the premium
paywall this implies deserves a real enforcement story before any pricing test.

### 🟡 P8 — Smaller product gaps worth a line each

- **No onboarding** (US-002; plan T1.2.2's "first run goes straight to a capture" is the single
  highest-leverage activation idea in the plan).
- **Quantity has no decrement** — "used one of 3" marks all 3 used.
- **No global search** (US-033), no used-history re-add (US-052) — both feed re-logging, i.e.
  the friction metric.
- Scanner blocks inside the camera for up to 3 s awaiting the OFF lookup
  (`src/app/scan.tsx:21-28`); return immediately and resolve in the form instead.
- Expiry statuses are computed at render; an app left open across midnight shows stale urgency.
- Repo is `pantry-pulse`, product is PulseTag — pick one before anything public indexes it.

---

## 3. Code & architecture findings (Solution Architect lens), ranked

### 🔴 C1 — No Firestore security rules exist anywhere in the repo

The plan made owner-only rules + emulator tests part of the foundation (T0.3.2, S10.5); the
repo contains no `firestore.rules`, no `firebase.json`, no emulator config. Whatever gets
clicked in the console is invisible and unreviewable. If the project is created in test mode
(the path of least resistance), **any authenticated user can read and write every user's
data** — profile, email, full pantry. This is the one finding I'd block any external tester on.
Rules are ~20 lines for this schema (`users/{uid}/**` where `request.auth.uid == uid`); commit
them, and let the repo own them.

### 🔴 C2 — Offline NFR quietly downgraded from "requirement" to "README footnote"

PRD NFR: "Offline ✅ Firestore persistence + barcode cache". Reality: the Firebase **JS** SDK
on React Native has memory-only persistence (README admits this), so offline writes die with
the process and cold-start offline shows an empty pantry. `00-REVIEW.md` praised offline-first
as "correct"; the plan's ADR-001 made it the system of record. This is an architecture decision
being reversed by dependency choice rather than by decision. Either adopt
`@react-native-firebase` (native persistence) before field testing, or amend ADR-001 and the
PRD explicitly. Don't let an NFR fail silently.

### 🟠 C3 — `moveProduct` is a non-atomic copy+delete

`src/services/products.ts:95-105` runs `setDoc` then `deleteDoc` as two independent awaits. A
crash/offline-kill between them duplicates the product (or, reordered under retry, loses it).
Firestore gives you `writeBatch` for exactly this — same two operations, one atomic commit.
Two-line fix; do it before anyone builds on the pattern.

### 🟠 C4 — Firebase bootstrap has two live footguns

`src/lib/firebase.ts`:
1. `initializeAuth` is called unconditionally at module load (line 47). Under Fast Refresh it
   throws `auth/already-initialized` — every developer of this codebase will hit this within
   the first hour. Guard the app **and** the auth init.
2. `isFirebaseConfigured` is exported with a comment promising the UI "a friendly 'backend not
   configured' state" — **no code consumes it**. With an empty `.env`, the app boots into
   cryptic Firebase runtime errors instead of the promised state. Either build the friendly
   gate (one conditional in `src/app/index.tsx`) or delete the promise.

### 🟠 C5 — The listener topology and schema close the cost doors the plan cares about

`src/store/pantry.ts` opens one `onSnapshot` per container (1 + up to 20 concurrent listeners),
and every dashboard render fans out over all product docs. Fine at this scale — but §7.1 of the
plan ("denormalize urgency counts, never fan-out scan on the hot path") exists because Firestore
reads are the exact cost axis that killed CozZo. More importantly, product documents carry **no
`uid` or `containerId` field** (`containerId` is glued on client-side in `flattenProducts`),
which forecloses `collectionGroup` queries and the batched Cloud-Function cron
(`00-REVIEW.md` Risk #4 fix) without a data migration. Denormalizing those two fields at write
time today costs one line each in `addProduct`/`moveProduct`; migrating thousands of live
documents later costs a weekend and a prayer. Cheap insurance — buy it now.

### 🟠 C6 — Zero tests, zero lint, zero CI — and the absences are already visible

The plan's E0 mandated ESLint + CI-on-PR from commit one, `noUncheckedIndexedAccess`, and unit
tests for the data layer. None exist. The tell-tale symptoms are already in the tree: unused
imports (`query`, `where` in `src/services/products.ts:7,10`; `parseIsoDate` in
`src/app/product/add.tsx:19`), and `tsconfig.json` lacks the strictness flag the plan itself
specified. The highest-value target is `src/lib/expiry.ts`: it's pure, it encodes the B1
threshold decision that firmware must eventually agree with, and a 20-case fixture suite would
make it the contract between app and hardware. An hour of setup (eslint + a Jest run on `lib/`
+ a GitHub Action) buys compounding returns; skipping it on an AI-built codebase — where the
plan itself notes regression cost is the dominant maintenance expense — is the wrong corner
to cut.

### 🟡 C7 — Android permission overreach shipped ahead of the feature

`app.json` requests `BLUETOOTH_SCAN`, `BLUETOOTH_CONNECT`, and `ACCESS_FINE_LOCATION` (plus iOS
Bluetooth usage strings) while the app contains no BLE code and no BLE library. Location is the
scariest permission on Android; requesting it for nothing invites Play-review questions, Data
Safety form mismatches, and user distrust. Strip these until E8 actually lands.

### 🟡 C8 — Minor code notes (one line each)

- `getSettings` is fetch-once with a swallowed error (`src/app/(tabs)/settings.tsx:19`); US-042
  promises cross-device sync — use a snapshot listener, and don't hide the failure.
- `deleteContainer` batches product deletes with no awareness of Firestore's 500-op batch
  limit — safe only because of the (unenforced, see P7) 100-product cap; document or chunk it.
- Edit screen state seeds from `product?.id` once (`src/app/product/[id].tsx:36-43`); a remote
  update mid-edit silently loses; acceptable now, worth a comment.
- Negative OFF lookups aren't cached, so unknown barcodes re-hit the network every scan.
- Expo SDK 51 / RN 0.74 / Firebase 10 were already 1–2 majors behind at build time; the plan
  budgets one SDK upgrade/year — this build spends that budget before launch. Upgrade before
  the surface area grows.
- Process: the app landed as one 19k-line commit titled "initial commit" on top of existing
  history. The plan defined stable story IDs precisely so commits could reference them
  (`feat(S3.2): …`). Small commits are how a solo-founder+AI team reviews itself — use them.

---

## 4. Plan-vs-build scorecard

| Plan commitment (07-Plan) | Status in build |
|---|---|
| E0: lint, tests, CI, security rules, emulator | ❌ none |
| E3 capture engine (OCR, presets, memory, produce KB, deferred dates) | ❌ none — barcode + manual picker only |
| North-Star instrumentation from build one (S3.12/S10.7) | ❌ none |
| `expiryDate` optional + `expirySource` provenance | ❌ required field, no provenance |
| SV + EN at launch (S0.2/S10.8) | ❌ hardcoded EN |
| Anti-spam push + weekly email (E6) | ❌ absent (toggles present — see P5) |
| Undo snackbar (US-051/T0.2.3) | ❌ absent |
| Offline-first system of record (ADR-001) | ❌ memory cache only |
| Auth, containers, products CRUD, urgent view, stats shell, dark mode | ✅ built, and built cleanly |
| B1 threshold reconciliation in one place | ✅ `lib/expiry.ts` |
| FlashList, TanStack Query, MMKV, react-hook-form, vision-camera | ➖ simpler substitutes chosen — defensible for a skeleton, but undocumented deviations from the ADR |

---

## 5. What I'd do next (priority order, ~2 weeks)

1. **Day 1 — Security rules + emulator test** (C1). Nothing external before this.
2. **Days 1–2 — Atomic `moveProduct`, auth-init guard, unconfigured-state gate, strip BLE
   permissions** (C3, C4, C7). All small.
3. **Days 2–4 — Instrumentation** (P2): PostHog/Firebase Analytics, 6 events
   (`camera_opened → barcode_hit → saved` + durations, `resolve_action`), crash reporting.
4. **Days 4–6 — Fix the resolution loop** (P3+P4): "Wasted" swipe on expired items, undo
   snackbar, stats from events not surviving docs.
5. **Week 2 — First E3 slice**: quick-date memory per barcode (S3.7 — pure MMKV/AsyncStorage,
   no camera work) + category shelf-life presets (S3.6) + produce quick-add grid (S3.15,
   camera-free). These three cut time-to-log *without* touching OCR, and instrumentation will
   tell you how far they get you before you invest in vision-camera.
6. **Continuous — lint + expiry fixture tests + a CI job** (C6); denormalize `uid`/`containerId`
   on writes (C5); externalize strings (P6).

Then put it in 20 Nordic households and let the funnel numbers — which will finally exist —
decide whether OCR (S3.3/S3.4) is the next bet, exactly as the plan's M2 gate intended.

---

## 6. Review verification notes

- Full read of all 30 app source files, `app.json`, `package.json`, `tsconfig.json`, and all
  eight `/docs` documents; git history inspected.
- `npm ci && npm run typecheck` executed during this review: **passes clean** (strict mode).
- No runtime execution (no Firebase project configured in this environment); findings C3/C4
  are from code inspection of documented SDK behavior.

*Review by Claude (entrepreneur / PO / architect lens), commissioned by Tudor Grigoriu —
Empathy Software.*
