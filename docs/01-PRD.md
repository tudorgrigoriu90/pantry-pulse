# PulseTag — PRD (Product Requirements Document)
> Empathy Software | Iunie 2026

---

## 1. OVERVIEW

### Produsul
PulseTag este un sistem hardware + software care alertează utilizatorii vizual (LED RGB pe dulap) când au produse aproape de expirare, gestionat printr-o aplicație mobilă cu ecosistem de notificări în 3 canale: LED fizic, push zilnic, email săptămânal.

### Obiectiv Faza 1
Validarea că utilizatorii adoptă obiceiul de a-și trackui produsele 30+ zile înainte de producție la scară.

### Metrici GO/NO-GO
| Metrică | Target |
|---------|--------|
| Retention D30 | > 40% |
| Produse adăugate/user activ | > 10 |
| NPS după 30 zile | > 40 |
| Timp adăugare produs | < 30 secunde |

---

## 2. PERSONAS

**Maria, 34 ani, Stockholm** — mamă cu 2 copii, aruncă conserve expirate la reorganizare. iPhone 14. Motivație: economie + control.

**Andrei, 27 ani, Malmö** — single, tech-savvy, aruncă condimente și lactate. Samsung Galaxy S24. Motivație: nu vrea să se îmbolnăvească.

**Elena, 52 ani, Göteborg** — gospodărie 4 persoane, preocupată de siguranța alimentară. iPhone SE. Preferă simplitate extremă.

---

## 3. USER STORIES

### Epic 1 — Onboarding
- **US-001:** Cont în < 60s (email / Apple / Google Sign-In)
- **US-002:** 3 ecrane onboarding cu skip (dulap → scan → notificări)

### Epic 2 — Containere (Dulapuri)
- **US-010:** Creare container (nume, emoji, culoare) — max 20 free
- **US-011:** Editare/ștergere (swipe-left → Edit/Delete)
- **US-012:** Reordonare drag & drop

### Epic 3 — Adăugare Produse
- **US-020:** Barcode scanner (ML Kit) → Open Food Facts → pre-fill nume + categorie
- **US-021:** Date picker rapid cu shortcut-uri (+7 zile, +1 lună, +3 luni, +1 an)
- **US-022:** Selectare container cu creare rapidă inline
- **US-023:** Adăugare manuală (fără cod de bare, câmpuri: Nume, Categorie, Cantitate, Notă)
- **US-024:** Re-adăugare rapidă din istoricul ultimelor 10 produse scanate

**Categorii produse:** Lactate, Carne, Legume/Fructe, Conserve, Condimente, Băuturi, Medicamente, Altele

### Epic 4 — Dashboard & Vizualizare
- **US-030:** Overview containere cu badge-uri 🔴🟠 și count produse urgente
- **US-031:** View container: sortare expirat → < 30 zile → < 60 zile → ok; color coding rows
- **US-032:** Tab "Urgente" global cu toate produsele urgente din toate containerele
- **US-033:** Căutare produs global (debounce 300ms, funcționează offline)

### Epic 5 — Notificări

**US-040: Push zilnic**
- 1 push/zi la 07:00 ora locală
- DOAR dacă există produse expirate sau < 30 zile
- Fără urgențe = fără push (anti-spam absolut)
- Text: "🔴 Dulap bucătărie: lapte expiră mâine, iaurt expirat ieri"
- Tap → deschide tab Urgente
- Ora configurabilă (06:00–10:00, default 07:00)

**US-041: Email digest săptămânal**
- Trimis luni 07:00 ora locală
- Conținut:
  - Produse expirate (acțiune imediată)
  - Expiră în 7 zile (planificare)
  - Expiră în 8–30 zile (awareness)
  - Shopping list (produse marcate ca epuizate)
- Link "Deschide PulseTag" în header
- Dezactivabil din setări
- Serviciu: Resend.com (gratuit 100/zi)

**US-042: Setări notificări**
- Toggle push ON/OFF + selector oră (06:00–10:00)
- Toggle email ON/OFF + zi configurabilă
- Salvate în Firestore (sync cross-device)

**US-043: Banner in-app**
- Dacă produs adăugat expiră în < 30 zile → banner inline 5 secunde

### Epic 6 — Management Produse
- **US-050:** Editare produs (tap → ecran detaliu, toate câmpurile editabile)
- **US-051:** Swipe-right → "Folosit" cu undo 5 secunde (snackbar)
- **US-052:** Istoric 50 produse folosite (re-adăugare rapidă, goale data expirare)
- **US-053:** Mutare produs între containere (long-press → bottom sheet)

### Epic 7 — Statistici
- **US-060:** Produse salvate vs. aruncate, estimare EUR economisiți, bar chart lunar vs. luna trecută, mesaj motivațional gamification

### Epic 8 — Setări & Cont
- **US-070:** Profil, logout cu confirmare, ștergere cont (GDPR), export date JSON
- **US-071:** Format dată din device locale, limbă (EN v1.0, SV v1.1, RO v1.2)

### Epic 9 — Integrare Hardware BLE
- **US-080:** Pairing tag PulseTag cu app via BLE scan
- **US-081:** Asociere tag cu container
- **US-082:** Sync liste date expirare app → tag (BLE, JSON)
- **US-083:** Alertă baterie slabă de la tag → push notificare
- **US-084:** Status tag în app (culoare curentă, ultima sync, baterie estimată)

---

## 4. FLOWS PRINCIPALE

### Adăugare produs (< 20 secunde)
```
Container → + → Camera → Scan EAN → "Lapte UHT Arla" pre-fill
→ Date picker → 15 Iun 2026 → Container pre-selectat
→ Salvează → Animație confirmare
```

### Dimineața cu urgențe
```
07:00 Push: "🔴 Lapte expiră mâine, iaurt expirat ieri"
→ Tap → Tab Urgente → Swipe-right "Folosit" sau Swipe-left "Șterge"
→ Badge dispare
```

### Email luni dimineața
```
Inbox: "PulseTag — Rezumatul săptămânii"
→ Expirate: "Iaurt — expirat sâmbătă" → Expiră curând: "Lapte 3 zile"
→ Shopping list → CTA "Deschide PulseTag →"
```

### Pairing hardware
```
Setări → Tag-uri → + → BLE scan → "PulseTag găsit"
→ Asociere "Dulap bucătărie" → Sync date → LED verde 3s confirmare
```

---

## 5. ARHITECTURA TEHNICĂ

### Stack

| Layer | Tehnologie | Justificare |
|-------|-----------|-------------|
| Framework | React Native (Expo SDK 51+) | iOS + Android, un codebase |
| Language | TypeScript | Type safety |
| Navigation | Expo Router | Deep linking din notificări |
| State | Zustand | Lightweight |
| Backend | Firebase (Firestore + Auth + FCM) | Gratuit la scară mică |
| Barcode | expo-camera + ML Kit | On-device, offline |
| Food DB | Open Food Facts API | Gratuit, 3M+ produse, EU coverage |
| Push | Firebase Cloud Messaging | Gratuit, cross-platform |
| Email | Resend.com | Gratuit 100/zi, API simplu |
| BLE | react-native-ble-plx | Comunicare cu XIAO nRF52840 |
| Scheduled | Firebase Cloud Functions | Cron: push zilnic + email luni |

### Schema Firestore
```
users/{userId}/
  profile: { name, email, locale, timezone }
  settings: { pushEnabled, pushHour, emailEnabled, emailDayOfWeek, fcmToken }
  containers/{containerId}/
    { name, emoji, color, order, tagBleId }
    products/{productId}/
      { name, barcode, category, expiryDate, openedAt,
        quantity, note, status, addedAt, usedAt }
  tags/{tagId}/
    { bleId, containerId, lastSync, batteryMv, currentColor }
```

### Cloud Functions
```typescript
// Push zilnic — rulează la fiecare oră, filtrează după timezone user
export const dailyPush = functions.pubsub.schedule('0 * * * *').onRun(...)

// Email săptămânal — luni 07:00 UTC (trimite timezone-adjusted)
export const weeklyEmail = functions.pubsub.schedule('0 7 * * 1').onRun(...)
```

### BLE Protocol (XIAO ↔ App)
```
Service UUID: 12345678-1234-1234-1234-123456789abc

Char 1 — Dates List (Write): JSON [{name, expiryDate, containerId}]
Char 2 — Status (Read/Notify): {color, batteryMv, lastCalc}
Char 3 — Config (Write): {alertTimes: [7,9,11,13,15,18,21], pulseSeconds: 15}
```

---

## 6. NON-FUNCTIONAL REQUIREMENTS

| Metric | Target |
|--------|--------|
| Cold start app | < 2s |
| Barcode scan → rezultat | < 3s |
| Salvare produs | < 500ms (optimistic update) |
| BLE sync complet | < 10s |
| iOS minim | iOS 15 |
| Android minim | API 26 (Android 8.0) |
| Dark mode | ✅ suportat (system preference) |
| Offline | ✅ Firestore persistence + barcode cache |

---

## 7. OUT OF SCOPE — Faza 1

| Feature | Target |
|---------|--------|
| Family sharing multi-user | App Premium v1.1 |
| Recipe suggestions | Faza 3 |
| OCR pe data de expirare | Faza 3+ |
| Home Assistant integration | Post-Kickstarter |
| Web app | Faza 4 |
| Social features | N/A |

---

## 8. PLAN LANSARE

| Milestone | Durată | Deliverable |
|-----------|--------|-------------|
| M1 — Setup + Auth | Săpt 1 | Firebase, auth, navigation |
| M2 — Containere | Săpt 2 | CRUD, dashboard |
| M3 — Produse | Săpt 3–4 | Scanner, adăugare, editare |
| M4 — Notificări | Săpt 5 | FCM push + email Cloud Function |
| M5 — BLE hardware | Săpt 6 | Pairing + sync cu XIAO |
| M6 — Polish + stats | Săpt 7 | Statistici, onboarding, dark mode |
| M7 — Testing + submit | Săpt 8 | TestFlight + Play Internal Testing |
| M8 — Launch | Săpt 9 | App Store + Google Play |

---

## 9. OPEN QUESTIONS

| # | Întrebare | Deadline |
|---|-----------|---------|
| OQ-1 | Limbă default v1.0: Engleză sau Suedeză? | Înainte de M6 |
| OQ-2 | Limita produse free tier: 50 sau 100? | Înainte de M2 |
| OQ-3 | Includem "Medicamente" în v1.0? | Înainte de M3 |
| OQ-4 | Estimare valoare: prețuri fixe per categorie sau input user? | Înainte de M6 |

---

*PulseTag — Empathy Software | Tudor Grigoriu | Iunie 2026*
