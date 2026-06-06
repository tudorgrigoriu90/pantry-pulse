# PulseTag — Unit Economics Model (text)
> Empathy Software | Iunie 2026
> Nota: modelul complet cu scenarii și sensitivity analysis se află în fișierul Excel separat

---

## COGS per unitate — prețuri reale

### Per unitate la comandă demo (prețuri Aliexpress/Seeed, cantități mici)

| Componentă | Cost |
|-----------|------|
| Seeed XIAO nRF52840 | 10.00 EUR |
| DS3231 RTC module | 0.90 EUR |
| LED RGB 5mm difuz | 0.05 EUR |
| LED albastru 5mm difuz | 0.05 EUR |
| 2× CR2032 Energizer | 0.70 EUR |
| CR2032 dual holder | 0.25 EUR |
| Rezistențe + condensator + tranzistor | 0.13 EUR |
| Magnet N52 + plăcuță oțel | 0.40 EUR |
| Carcasă PLA+ printată | 0.80 EUR |
| Fire / misc | 0.30 EUR |
| **COGS demo/tag** | **13.63 EUR** |

### Per unitate la producție (500+ buc, Kickstarter)

| Componentă | Cost |
|-----------|------|
| XIAO nRF52840 (bulk) | 8.50 EUR |
| DS3231 (chip pe PCB) | 0.40 EUR |
| LED-uri SMD | 0.08 EUR |
| 2× CR2032 branded | 0.70 EUR |
| Dual holder | 0.20 EUR |
| Rezistențe + componente pasive | 0.08 EUR |
| Magnet + plăcuță | 0.35 EUR |
| Carcasă injectată ABS | 0.55 EUR |
| Ambalaj retail | 0.40 EUR |
| Asamblare | 0.80 EUR |
| Shipping China→EU per tag | 0.35 EUR |
| **COGS producție/tag** | **12.41 EUR** |

---

## Prețuri de vânzare

| Produs | COGS | Preț | Marjă brută |
|--------|------|------|------------|
| Tag individual | 12.41 EUR | 18 EUR | 31% |
| Set 4 tag-uri | 49.64 EUR | 72 EUR | 31% |
| Set 8 tag-uri | 99.28 EUR | 135 EUR | 26% |
| Kickstarter Early Bird set 4 | 49.64 EUR | 59 EUR | 16%* |
| App Premium | — | 4.99 EUR/lună | ~95%** |

*Early bird: marjă mică intenționat — scopul e validarea cererii + finanțarea producției
**Estimat după costuri Firebase Cloud Functions

---

## Costuri fixe — Model Zero Fixed Cost

| Cost | Valoare |
|------|---------|
| Firebase Spark plan | 0 EUR (gratuit până la 50K req/zi) |
| Resend.com email | 0 EUR (gratuit 100/zi) |
| Domeniu pulsetag.com | ~10 EUR/an |
| Apple Developer | ~99 USD/an (~92 EUR) |
| Google Play | 25 USD one-time (~23 EUR) |
| Shopify (dacă folosit) | 29 EUR/lună |
| **Total fix lunar (minim)** | **~10 EUR/lună** |
| **Total fix lunar (cu Shopify)** | **~39 EUR/lună** |

**Break-even:** la marjă netă ~8 EUR/set (după shipping și misc):
- Cu costuri fixe 10 EUR/lună: break-even = 10/8 = **~2 seturi/lună**
- Cu costuri fixe 39 EUR/lună: break-even = 39/8 = **~5 seturi/lună**

---

## Scenarii financiare anuale

### Conservator (An 1 — 500 seturi vândute direct web)
```
Revenue hardware:     500 × 72 EUR = 36.000 EUR
Revenue app premium:  50 × 59.88 EUR = 2.994 EUR
Total revenue:        ~39.000 EUR

COGS:                 500 × 49.64 EUR = -24.820 EUR
Shipping client:      500 × 5 EUR = -2.500 EUR
Costuri fixe:         12 × 39 EUR = -468 EUR
Marketing organic:    -1.000 EUR
Total costuri:        ~-28.788 EUR

Profit net estimat:   ~10.200 EUR
```

### Realist (An 2 — 2.000 seturi, mix direct + Amazon)
```
Revenue hardware:     2.000 × 70 EUR (avg) = 140.000 EUR
Revenue app premium:  300 × 59.88 EUR = 17.964 EUR
Revenue extra tags:   400 × 9 EUR = 3.600 EUR
Total revenue:        ~161.564 EUR

COGS:                 2.000 × 49.64 EUR = -99.280 EUR
Amazon fee (30%):     42.000 × 15% = -6.300 EUR
Shipping:             2.000 × 5 EUR = -10.000 EUR
Costuri fixe:         12 × 39 EUR = -468 EUR
Marketing:            -5.000 EUR
Total costuri:        ~-121.048 EUR

Profit net estimat:   ~40.500 EUR
```

### Optimist (An 3 — 8.000 seturi, retail partnerships)
```
Revenue total:        ~580.000 EUR
Costuri totale:       ~390.000 EUR
Profit net estimat:   ~190.000 EUR
```

---

## Revenue streams

| Stream | % din revenue | Model |
|--------|--------------|-------|
| Hardware (seturi) | ~85% | One-time purchase |
| App Premium | ~10% | 4.99 EUR/lună sau 39.99 EUR/an |
| Replacement tags | ~5% | Organic upsell |

---

## Unit Economics per client (LTV 3 ani)

```
Hardware achiziție inițială (set 4):   72 EUR
Hardware replacement tags (30% prob.): 0.30 × 36 EUR = 10.80 EUR
App Premium An 1 (25% conv.):          0.25 × 59.88 EUR = 14.97 EUR
App Premium An 2 (75% retenție):       0.75 × 0.25 × 59.88 EUR = 11.23 EUR
App Premium An 3:                      0.56 × 0.25 × 59.88 EUR = 8.38 EUR

LTV total 3 ani:  ~117 EUR per client

CAC estimat (organic):   ~3–5 EUR
CAC estimat (paid):      ~8–12 EUR

LTV/CAC ratio organic:   ~25× ✅✅
LTV/CAC ratio paid:      ~12× ✅
```

---

*PulseTag — Empathy Software | Tudor Grigoriu | Iunie 2026*
*Modelul Excel complet cu 5 sheet-uri (Assumptions, Scenarii, Sensitivity, LTV, Zero Fixed Cost) se află în același folder.*
