# PulseTag — Hardware & Specificații Tehnice
> Empathy Software | Iunie 2026 | DECIZIE FINALĂ

---

## BOM complet per unitate

| Componentă | Preț |
|-----------|------|
| Seeed XIAO nRF52840 | ~10.00 EUR |
| DS3231 RTC module | ~0.90 EUR |
| LED RGB 5mm difuz common cathode | ~0.05 EUR |
| LED albastru 5mm difuz | ~0.05 EUR |
| 2× CR2032 Energizer | ~0.70 EUR |
| CR2032 dual holder paralel | ~0.25 EUR |
| Rezistențe (150Ω ×2, 22Ω ×3, 100kΩ ×2, 100Ω ×1) | ~0.10 EUR |
| Condensator 100µF 6.3V | ~0.05 EUR |
| Tranzistor NPN BC547 | ~0.02 EUR |
| Rezistență 10kΩ (baza tranzistor) | ~0.01 EUR |
| Magnet N52 10×3mm + plăcuță oțel adezivă | ~0.40 EUR |
| Carcasă PLA+ printată 3D | ~0.80 EUR |
| Fire / misc | ~0.30 EUR |
| **COGS total per unitate** | **~13.63 EUR** |

---

## Justificarea alegerilor hardware

### Seeed XIAO nRF52840 (nu Holyiot + PCB)
- Deep sleep real: ~2.4 µA System OFF (măsurat PPK2)
- CE/FCC incluse pe modul — zero certificare suplimentară
- Arduino IDE + librărie Seeed nRF52 — Claude scrie tot firmware-ul
- Programare USB-C direct, fără J-Link programmer
- Charging IC onboard — upgrade la LiPo posibil fără modificări hardware
- Livrare din depozit EU Germania, 3–5 zile
- Diferența de marjă față de Holyiot+PCB: 25% vs 27% — nesemnificativă la volumele actuale
- La 5.000+ seturi/an se re-evaluează Holyiot + PCB custom

### 2× CR2032 paralel (440 mAh, nu LiPo)
- LiPo necesită charging IC, port USB, circuit de management — overhead BOM și carcasă
- CR2032 dual: +0.50 EUR BOM, shelf life 8–10 ani, schimb familiar pentru user
- La 2× CR2032: 15s puls × 7 momente/zi → ~2 ani autonomie
- La CR2032 single: maxim 3–4 luni cu același program — inacceptabil

### DS3231 (nu RTC intern ESP32/nRF52840)
- nRF52840 nu menține ora la întreruperi de curent fără backup extern
- DS3231 cu CR2032 proprie menține ora ani întregi independent
- Acuratețe ±2ppm (0°C–40°C) = derivă <1 minut/an
- 2 alarme programabile via pin SQW → trezire XIAO fără polling
- Tranzistorul BC547 permite DS3231 să controleze LED direct fără XIAO activ

---

## Calculul autonomiei — verificat

### Parametri măsurați real

| Parametru | Valoare | Sursă |
|-----------|---------|-------|
| Deep sleep XIAO System OFF | ~2.4 µA | Seeed forum, PPK2 |
| Trezire XIAO (30mA × 60s) | 0.50 mAh/săpt | Conservator |
| DS3231 backup mode | 0.59 mAh/săpt | Datasheet |
| BLE sync săptămânal | 0.07 mAh/săpt | Nordic |
| Deep sleep 7 zile | 1.45 mAh/săpt | 2.4µA × 604800s |

### Costuri fixe: 2.61 mAh/săpt

### LED: 15s × 7 momente/zi × 7 zile × 10mA / 3600 = 2.04 mAh/săpt

### Total: 4.65 mAh/săpt → 440 / 4.65 / 52 = **1.82 ani worst case**

### Realist (8 luni stins, 3 portocaliu, 1 roșu): **~2.5 ani**

### Marketing: **"minim 2 ani"**

---

## Sistemul LED

### 4 stări

| Stare | Culoare | Condiție | Comportament | Autonomie în stare |
|-------|---------|----------|-------------|-------------------|
| Normal | — stins — | > 30 zile | Zero consum | Indefinit |
| Atenție | 🟠 Portocaliu | 8–30 zile | 15s ON × 7/zi | ~2+ ani |
| Urgent | 🔴 Roșu | < 30 zile | 15s ON × 7/zi | ~2 ani |
| Sistem | 🔵 Albastru | V < 2.7V | 1s ON / 30s OFF | Prioritate maximă |

> ⚠️ **Reviewer note (inconsistență de rezolvat):** pragurile Portocaliu (8–30 zile) și Roșu (< 30 zile) se suprapun pe intervalul 8–30 zile, deci ambele condiții sunt adevărate simultan. Intenția pare a fi Portocaliu = 8–30 zile, Roșu = ≤ 7 zile **sau** expirat. De fixat în firmware și aliniat cu `06-Roadmap-Checklist.md`. Vezi `00-REVIEW.md` §Bugs.

**Prioritate:** Albastru > Roșu > Portocaliu > stins

**Roșu = "în luna de expirare"** (nu expirat deja) — permite detectare în fereastra săptămânală de recalcul.

**Verde stins:** absența LED-ului = informația că totul e ok.

### Detecție baterie
```
Voltage divider: 100kΩ / 100kΩ între VCC și GND
ADC pe GPIO A0
VCC = 3.0V → ADC = 1.50V (baterie plină)
Trigger albastru solid  → VCC < 2.7V → ADC < 1.35V (~3 săpt rămase)
Trigger albastru rapid  → VCC < 2.5V → ADC < 1.25V (critic)
```

---

## Programul de alerte — 7 momente/zi

```
07:00 — puls LED 15s  +  push notification (dacă urgențe)
09:00 — puls LED 15s
11:00 — puls LED 15s
13:00 — puls LED 15s
15:00 — puls LED 15s
18:00 — puls LED 15s
21:00 — puls LED 15s
21:01–06:59 — deep sleep complet, niciun puls
```

**Luni 07:00:** email digest săptămânal (suplimentar față de push zilnic)

**Justificare:** 7 momente distribuite în fereastra activă 07:00–21:00, interval ~2h. Prinde toate vizitele în bucătărie (micul dejun, prânz, după-amiază, cină). Zero deranj noaptea.

---

## Arhitectura firmware

```
CICLU SĂPTĂMÂNAL (duminică 07:00):
  1. DS3231 alarm SQW LOW → trezire XIAO din System OFF
  2. Măsoară tensiune baterie (ADC + voltage divider)
  3. Dacă V < 2.7V → scrie "ALBASTRU" în EEPROM DS3231 → sleep
  4. Citește data curentă de la DS3231 (I2C)
  5. Citește liste date expirare din LittleFS (flash XIAO)
  6. Calculează culoarea: stins / portocaliu / roșu
  7. Scrie culoarea în EEPROM DS3231
  8. BLE advertising 60s (sync cu app dacă telefon în range)
  9. Setează cele 7 alarme zilnice în DS3231
  10. System OFF deep sleep → 2.4µA până duminică viitoare

CICLU ZILNIC LED (7× pe zi, XIAO doarme):
  DS3231 alarm → SQW LOW → BC547 pornit
  → Citește culoarea din EEPROM → aprinde LED corespunzător 15s
  → SQW revine HIGH → BC547 oprit → LED stins
  → XIAO nu se trezește
```

### Schema conexiuni (breadboard / prototip)

```
XIAO nRF52840:
  D4 (SDA) → DS3231 SDA
  D5 (SCL) → DS3231 SCL
  D6 (GPIO wakeup) → DS3231 SQW
  D0 → 150Ω → LED Roșu (anod)
  D1 → 22Ω  → LED Verde (anod)
  D2 → 100Ω → LED Albastru baterie (anod)
  A0 → Voltage divider midpoint
  GND → LED Catod comun + GND comun

DS3231:
  SQW → 10kΩ → BC547 baza
  VCC → 3V (CR2032)
  GND → GND comun

BC547:
  Colector → Rezistențe LED → VCC
  Emitor → GND

Condensator 100µF între VCC și GND (aproape de XIAO)
```

---

## Lista de cumpărături — 1 prototip

### seeedstudio.com
- Seeed XIAO nRF52840 × 2 (1 + 1 rezervă) → ~$20

### Aliexpress (un singur coș)
| Search query | Cant. | Est. |
|-------------|-------|------|
| `DS3231 AT24C32 RTC module arduino` | 2 | ~$2 |
| `RGB LED 5mm diffuse common cathode` | 20 | ~$1 |
| `LED blue 5mm diffuse` | 10 | ~$0.80 |
| `CR2032 battery holder dual parallel` | 2 | ~$1 |
| `CR2032 3V lithium battery Energizer` | 5 | ~$2 |
| `resistor kit assorted 1/4W 400 values` | 1 kit | ~$4 |
| `capacitor 100uf 6.3v electrolytic` | 5 | ~$0.50 |
| `BC547 NPN transistor` | 10 | ~$0.50 |
| `neodymium magnet N52 10mm 3mm disc` | 5 | ~$1 |
| `self adhesive steel plate round 20mm` | 5 | ~$0.80 |
| `dupont wire 20cm jumper cables` | 1 set | ~$1 |
| `breadboard 400 points` | 1 | ~$1.50 |
| **Total Aliexpress** | | **~$16** |

**Total comandă 1 prototip: ~$36 (~33 EUR)**

---

## Producție la scară — Faza 3 (post-Kickstarter)

La volum 1.000+ unități:
- XIAO nRF52840: ~8–9 EUR/buc (bulk Seeed)
- Sau Holyiot 18010 + PCB custom JLCPCB: ~6.50 EUR MCU + ~1.50 EUR PCB = ~8 EUR (CE/FCC incluse pe modul Holyiot)
- Carcasă injectată ABS: ~0.55 EUR (în loc de PLA+ printat)
- COGS producție/tag: ~10 EUR
- Preț vânzare set 4: 72 EUR → marjă brută ~31%

---

*PulseTag — Empathy Software | Tudor Grigoriu | Iunie 2026*
