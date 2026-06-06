# PulseTag — Roadmap & Master Checklist
> Empathy Software | Iunie 2026

---

## Ce este PulseTag

Tag-uri LED inteligente care se montează pe dulapurile de bucătărie și pulsează colorat când ai produse aproape de expirare. Complet autonome, funcționează fără telefon sau internet. Gestionate printr-o aplicație mobilă cu barcode scanner și ecosistem de notificări în 3 canale.

**Numele produsului:** PulseTag
**Compania:** Empathy Software (enskild firma, Tudor Grigoriu, Växjö SE)
**Domeniu țintă:** pulsetag.com / pulsetag.app / pulsetag.se

---

## Soluția tehnică finală

| Parametru | Decizie |
|-----------|---------|
| MCU | Seeed XIAO nRF52840 |
| Baterie | 2× CR2032 paralel (440 mAh) |
| RTC | DS3231 (alarm săptămânal XIAO + alarme zilnice LED) |
| Trezire XIAO | 1×/săptămână (recalcul + BLE sync) |
| LED puls | 15 secunde per pulsare |
| Momente/zi | 7 (07:00 · 09:00 · 11:00 · 13:00 · 15:00 · 18:00 · 21:00) |
| Autonomie | ~2 ani (marketing: "minim 2 ani") |
| Push notificare | 1×/zi dimineața (doar dacă există urgențe) |
| Email digest | 1×/săptămână (luni 07:00) |

---

## Sistemul LED — 4 stări

| Culoare | Condiție | Comportament |
|---------|----------|-------------|
| — stins — | Toate produsele > 30 zile | Zero consum LED |
| 🟠 Portocaliu | Cel puțin 1 produs cu 8–30 zile | 15s ON la 7 momente/zi |
| 🔴 Roșu | Cel puțin 1 produs cu ≤ 7 zile sau expirat | 15s ON la 7 momente/zi |
| 🔵 Albastru | Tensiune baterie < 2.7V | 1s ON / 30s OFF (clipire, prioritate maximă) |

> ⚠️ **Reviewer note:** pragul Roșu era „< 30 zile" și se suprapunea cu Portocaliu (8–30). De aliniat cu `02-Hardware-Spec.md` și firmware. Vezi `00-REVIEW.md`.

**Regulă:** Roșu = produs în luna de expirare (nu expirat deja) — permite detectare în fereastra săptămânală.

---

## Autonomie baterie — calculat

```
2× CR2032 = 440 mAh
Costuri fixe/săpt: 2.61 mAh (deep sleep + trezire + DS3231 + BLE)
LED 15s × 7 momente/zi × 7 zile = 49 pulsări/săpt
Consum LED/săpt: 10mA × 15s × 49 / 3600 = 2.04 mAh/săpt
Total/săpt: 4.65 mAh

Autonomie: 440 / 4.65 / 52 = 1.82 ani (worst case, tot timpul alertă)
Autonomie realistă (8 luni stins): ~2.5 ani
Marketing: "minim 2 ani"
```

---

## Prețuri

| Produs | COGS | Preț vânzare |
|--------|------|-------------|
| Tag individual | ~13.63 EUR | 18 EUR |
| Set 4 tag-uri | ~54.52 EUR | 72 EUR |
| Set 8 tag-uri | ~109.04 EUR | 135 EUR |
| Kickstarter Early Bird set 4 | ~54.52 EUR | 59 EUR |

---

## Status documente

| Document | Status |
|----------|--------|
| Roadmap & Checklist (acest doc) | ✅ |
| Competitive Analysis | ✅ |
| Business Model Canvas | ✅ |
| Unit Economics Model | ✅ |
| PRD — Product Requirements | ✅ |
| Hardware & Tehnic | ✅ |

---

## Diviziunea de muncă

**Claude:** firmware XIAO nRF52840, app React Native, Cloud Functions, schema PCB, debugging, arhitectură, toate documentele.
**Tudor:** comenzi componente, Firebase console, App Store/Play Store, domeniu pulsetag.com, asamblare hardware, flashuire firmware.

---

## Plan execuție

### Acum — Tudor comandă (2–3 săptămâni livrare)

**seeedstudio.com:**
- Seeed XIAO nRF52840 × 7 buc (~$70)

**Aliexpress:**

| Search query | Cant. |
|-------------|-------|
| `DS3231 AT24C32 RTC module arduino` | 10 |
| `RGB LED 5mm diffuse common cathode` | 50 |
| `LED blue 5mm diffuse` | 20 |
| `CR2032 battery holder dual parallel` | 10 |
| `CR2032 3V lithium battery` | 20 |
| `resistor kit assorted 1/4W` | 1 kit |
| `capacitor 100uf 6.3v electrolytic` | 10 |
| `BC547 NPN transistor` | 20 |
| `neodymium magnet N52 10mm 3mm disc` | 20 |
| `self adhesive steel plate round 20mm` | 10 |
| `dupont wire 20cm jumper cables` | 1 set |
| `breadboard 400 points` | 1 |

**Total estimat: ~$27 Aliexpress + ~$70 Seeed = ~$97**

**Per unitate singulară:** ~$14 componente.

---

### Paralel cu livrarea — Claude scrie codul

**Firmware XIAO nRF52840:**
- [ ] DS3231 I2C driver + alarme zilnice
- [ ] Logică LED (calcul culoare săptămânală)
- [ ] Deep sleep System OFF + trezire alarm
- [ ] Detecție baterie via ADC + voltage divider
- [ ] BLE advertising + sync date expirare
- [ ] LittleFS stocare date în flash

**App React Native:**
- [ ] Firebase Auth (Apple, Google, email)
- [ ] CRUD containere
- [ ] Barcode scanner + Open Food Facts API
- [ ] Adăugare produs (scan → dată → container)
- [ ] Dashboard + tab Urgente
- [ ] BLE pairing + sync cu tag-urile
- [ ] Push notifications (FCM, 1×/zi 07:00)
- [ ] Email digest (Cloud Function cron luni 07:00, Resend.com)
- [ ] Statistici

---

### După livrare — Tudor asamblează

- [ ] Asamblare 5 unități pe breadboard
- [ ] Flashuire firmware via USB-C
- [ ] Test LED toate culorile
- [ ] Test DS3231 alarm + trezire
- [ ] Test BLE sync cu app

---

### Testare 30 zile

| Metrică | Target |
|---------|--------|
| Retention D30 | > 40% |
| Produse adăugate/user | > 10 |
| NPS | > 40 |
| Consum baterie măsurat | < 5 mAh/săpt |

---

### Dacă GO — Kickstarter

```
Target minim: 15.000 EUR (400 backers × 37 EUR early bird)
Target stretch: 40.000 EUR

Tiers:
  Early Bird set 4:  59 EUR
  Standard set 4:    72 EUR
  Family set 8:     120 EUR
  Pro set 12:       169 EUR
```

---

## Timeline estimat

```
Săpt 1–3:   Comandă componente + Claude scrie firmware + app
Săpt 4–5:   Asamblare + flashuire + test hardware
Săpt 5–12:  Testare 30 zile
Săpt 13:    GO/NO-GO Kickstarter
Săpt 14–20: Pregătire Kickstarter
Săpt 20+:   Launch
```

---

*PulseTag — Empathy Software | Tudor Grigoriu | Iunie 2026*
