# PulseTag — Business Model Canvas
> Empathy Software | Iunie 2026

---

## 1. CUSTOMER SEGMENTS

**Primar: Familia organizată (25–45 ani, Europa de Nord)**
- Gospodărie 2–4 persoane, dulap/cămară bine aprovizionată
- Conștientă de risipă alimentară (~400–600 EUR/an aruncați)
- Folosește deja smart home gadgeturi
- Dispusă să plătească 60–80 EUR pentru organizare
- Localizare: Suedia, Norvegia, Finlanda, Danemarca, Germania, Olanda

**Secundar: Singles & cupluri (22–35 ani, urban)**
- Tech-savvy, adoptă rapid apps noi
- Aruncă frecvent condimente și lactate
- Motivație: economie bani

**Terțiar: Gift market (cadouri)**
- Set 4 tag-uri la ~72 EUR = cadou perfect "util și smart"
- Crăciun, aniversare, casă nouă
- Cumpărătorul nu e utilizatorul final
- Oportunitate Q4 masivă

---

## 2. VALUE PROPOSITIONS

**Central:** „Știi instant, fără să deschizi dulapul, dacă ai ceva pe cale să expire. LED pulsează 7 ori pe zi la orele când ești în bucătărie. 2 ani fără să te gândești la baterie."

**Per segment:**
- Familie: LED pe fiecare dulap = overview instant fără telefon
- Singles: push dimineața + scan rapid la cumpărături
- Gift: packaging premium, concept explicabil în 5 secunde

**Diferențiatori cheie față de competiție:**
- Singurul produs cu LED pe dulap/cămară (nu frigider)
- Singurul complet autonom (fără WiFi, fără telefon prezent)
- 7 alerte/zi programate în orele active (07:00–21:00)
- 2 ani autonomie CR2032 — schimbi bateria ca la ceasul de perete
- Ecosistem complet: LED + push + email digest săptămânal

---

## 3. CHANNELS

**Faza 1–2 (pre-Kickstarter):**
- Website direct (Gumroad / Shopify)
- Kickstarter — validare cerere + finanțare producție + PR gratuit
- Reddit organic (r/ZeroWaste, r/mealprep, r/IKEA, r/Frugal)
- TikTok/Instagram — nișă #kitchenorganization (milioane de followeri)

**Faza 3–4 (post-launch):**
- Amazon EU (DE, SE, FR, NL) — volum, fee 15%
- Clas Ohlson (Suedia, Norvegia, Finlanda) — clientelă perfectă
- Elgiganten / MediaMarkt — canal electronics retail
- IKEA partnership (long shot, strategic)
- Gift boxes curate (Teknikmagasinet SE etc.)

---

## 4. CUSTOMER RELATIONSHIPS

**Achiziție:**
- Content marketing: tips organizare bucătărie, food waste reduction
- Kickstarter community — primii backers = brand ambassadors
- Referral: "Invită un prieten, amândoi primiți un tag gratuit"

**Retenție:**
- Push notifications inteligente (anti-spam: doar dacă există urgențe)
- Email digest luni — valoare reală, nu spam
- App updates cu features noi (shopping list, rețete din ce expiră)
- Statistici: "Ai salvat X EUR luna aceasta"

**Upsell natural:**
- Set 4 → după 30 zile utilizatorul vrea să acopere mai multe dulapuri → comandă extra
- App gratuit → upgrade premium pentru family sharing

---

## 5. KEY ACTIVITIES

**Non-negociabile:**
1. Firmware XIAO nRF52840 (logică LED, alarme DS3231, BLE, deep sleep)
2. App React Native (scanner, BLE sync, notificări, statistici)
3. Cloud Functions (push zilnic + email săptămânal)
4. Hardware QA (baterie, rezistență umiditate bucătărie, prindere magnet)

**Creștere:**
5. Content marketing SEO + social organic
6. Community building (Kickstarter → Discord)
7. Retail partnerships (Clas Ohlson, Amazon Seller Central)

---

## 6. KEY RESOURCES

**Umane (solo + micro-echipă):**
- Tudor: product strategy, business dev, asamblare hardware, operațiuni
- Claude: tot codul (firmware, app, backend, documentație)
- Freelancer hardware (opțional Faza 3): PCB custom design

**Tehnologice:**
- XIAO nRF52840 + componente
- Firebase (gratuit la scară mică)
- Open Food Facts API (gratuit, 3M+ produse)
- React Native + Expo (gratuit)
- Resend.com email (gratuit 100/zi)

**Intelectuale:**
- Brand PulseTag (de înregistrat trademark EU la Kickstarter)
- Know-how firmware BLE + deep sleep
- Relație cu producătorul China (activ valoros post-Kickstarter)

---

## 7. KEY PARTNERS

| Partener | Rol |
|---------|-----|
| Seeed Studio | XIAO nRF52840 module, livrare EU |
| Open Food Facts | Baza de date produse (gratuit, open source) |
| Firebase / Google | Backend, push notifications |
| Kickstarter | Launch platform + validare cerere |
| Clas Ohlson / Amazon EU | Distribuție retail (Faza 4) |
| JLCPCB / PCBWay | PCB fabrication pentru producție (Faza 3) |
| Producător Shenzhen | Asamblare la volum (post-Kickstarter) |

---

## 8. COST STRUCTURE

**Costuri fixe (lunare, operațional):**
- Firebase Spark (gratuit până la 50K req/zi): 0 EUR
- Gumroad / Shopify: 0 EUR fix sau 29 EUR/lună
- Domeniu + email: ~5 EUR/lună
- Apple Developer: ~8 EUR/lună (99 USD/an)
- Resend.com email: 0 EUR (gratuit 100/zi)
- **Total fix: ~13–42 EUR/lună**

**Costuri variabile (per set 4 vândut):**
- COGS 4 tag-uri: ~54.52 EUR
- Shipping client EU: ~4–6 EUR/comandă
- Gumroad fee (dacă folosit): 10% variabil

**One-time:**
- Trademark EU: ~850 EUR (la Kickstarter)
- PCB custom (Faza 3): ~1.500 EUR design
- Tooling carcasă injectată: ~5.000 EUR
- Kickstarter video: ~500–2.000 EUR

---

## 9. REVENUE STREAMS

**Stream 1: Hardware (85% din revenue)**
| Produs | Preț | Marjă brută |
|--------|------|------------|
| Set 4 tag-uri | 72 EUR | ~24% |
| Set 8 tag-uri | 135 EUR | ~19% |
| Tag individual | 18 EUR | ~24% |

> ⚠️ **Reviewer note:** marjele de aici (24%/19%) sunt calculate pe **COGS demo** (13.63 EUR/tag, cantități mici). `04-Unit-Economics.md` folosește **COGS de producție** (12.41 EUR/tag) și raportează ~31%. De ales o singură bază (recomand COGS de producție pentru prețuri de listă) și de aliniat ambele documente. Vezi `00-REVIEW.md` §Unit economics.

**Stream 2: App Premium (10%)**
- 4.99 EUR/lună sau 39.99 EUR/an
- Features: family sharing, statistici avansate, shopping list auto, integrare Home Assistant
- Target: 20–30% din utilizatori activi convertesc

**Stream 3: Replacement tags (5%)**
- Utilizatorul extinde natural la noi dulapuri
- Mediu: 30% din clienți cumpără extra în primele 3 luni

---

## Insight strategic

PulseTag nu e business de hardware pur — e **platform play**:
- Hardware = customer acquisition (one-time purchase → utilizator captiv)
- App = retention engine (deschide zilnic pentru alerte)
- Premium = LTV maximizer (recurring revenue)
- Tags extra = organic growth (utilizatorul extinde singur)

Model cel mai apropiat: Tile/AirTag adaptat pentru food tracking.

---

## Scenarii financiare

**Conservator An 1 (500 seturi):**
Revenue: 36.000 EUR → Profit net: ~8.000 EUR

**Realist An 2 (2.000 seturi):**
Revenue: 144.000 EUR + premium 5.000 EUR → Profit net: ~45.000 EUR

**Optimist An 3 (8.000 seturi + retail):**
Revenue: ~650.000 EUR → Profit net: ~180.000 EUR

---

*PulseTag — Empathy Software | Tudor Grigoriu | Iunie 2026*
