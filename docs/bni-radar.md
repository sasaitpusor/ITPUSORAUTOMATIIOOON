# Radar BNI

O bază de date cu membrii BNI care au nevoie de ce oferim, construită membru cu membru din profilurile
din BNI Connect și din prezența lor online. Are două părți:

| Parte | Unde | Ce face |
|---|---|---|
| Skill-ul `bni-radar` | [`skills/bni-radar/`](../skills/bni-radar/) | caută în BNI Connect, scanează site-ul, Google, rețelele și reclamele, dă nivel de nevoie pe fiecare dintre cele șase servicii, scor și ciornă de mesaj pentru 1-2-1; pentru primii 50 face auditul și cele două rapoarte; scrie totul în bază |
| Panoul „Radar BNI” | [claude.ai/artifact/2ouNa8MRL2JYEt6ZrwR7uB](https://claude.ai/artifact/2ouNa8MRL2JYEt6ZrwR7uB), sursa în [`panouri/radar-bni/`](../panouri/radar-bni/) | arată matricea industrie × serviciu, ce portofolii să faceți întâi, tabelul filtrabil, statusul și notele fiecărui contact, raportul pentru membru și fișa internă |

## Pâlnia: 1000 pe scurt, 100 cu propunere, 50 în detaliu

| Etapă | Pentru cine | Cum | Ritm |
|---|---|---|---|
| 1. Colectare | toți membrii din lot | Claude in Chrome, logat în BNI Connect, cu [promptul de colectare rapidă](bni-radar-prompt-chrome-lista.md), sau Cowork peste noapte cu [promptul de noapte](bni-radar-prompt-cowork-noapte.md) | 50 pe conversație, 100 pe zi |
| 2. Scanare scurtă | toți | scanerul [`skills/bni-radar/scripts/scan.mjs`](../skills/bni-radar/scripts/scan.mjs) (site, formular, programare, pixeli, viteză pe mobil, Google Maps), apoi Claude dă nevoile, scorul și ciorna | câteva minute la 100 de membri |
| 3. Audit | primii 50 după scor | Claude in Chrome cu [promptul de audit](bni-radar-prompt-chrome-audit.md): Google Maps, rețele, Meta Ad Library (inclusiv domeniul pe care trimite fiecare reclamă), presă, aplicația voastră de date despre firme (deschisă de voi într-un tab); apoi [`funnel.mjs`](../skills/bni-radar/scripts/funnel.mjs) pe pagina pe care aterizează reclamele | 5 membri pe conversație |
| 4. Rapoarte | primii 50 | Claude scrie, din faptele auditului, raportul pentru membru și fișa internă; în panou se printează sau se salvează ca PDF | – |
| 5. Propunere scurtă | locurile 51–150 | [`fapte.mjs`](../skills/bni-radar/scripts/fapte.mjs) parcurge site-ul în browser și ia cifrele din ANAF, apoi Claude scrie „Trei idei pentru prezența online” ([regulile](../skills/bni-radar/references/propunere.md)) | zeci pe zi |
| 6. Pagina personală | cei cu audit sau propunere | [`pagina.mjs`](../skills/bni-radar/scripts/pagina.mjs): raportul plus calendarul GoHighLevel, la un link pe care îl trimiteți din BNI Connect ([ghidul GHL](bni-radar-ghl.md)) | – |

Cu 100 de profiluri pe zi, 1000 de membri înseamnă cam două săptămâni de colectare. Scanarea și
rapoartele nu depind de BNI Connect și merg în paralel.

### Scanerul

```bash
node skills/bni-radar/scripts/scan.mjs content/exports/lot.json --semnez "BNI Crystal" --oras Cluj-Napoca --top 50
```

- Rulează cu Node 18 sau mai nou, fără pachete de instalat. Scrie rezultatul în `content/exports/scan-<data>.json`.
- **Cheia Google** (`GOOGLE_API_KEY`): un proiect în Google Cloud cu PageSpeed Insights API și Places
  API (New) activate. PageSpeed e gratuit. Places costă, la căutarea cu notă și număr de recenzii,
  aproximativ 35 USD la 1000 de căutări, cu primele 1000 pe lună gratuite. Pentru 1000 de membri e
  deci gratuit sau câteva zeci de dolari o dată. Verificați prețul curent pe pagina de prețuri Google
  Maps Platform înainte de a porni.
- În sesiunea Claude Code din cloud, site-urile membrilor se deschid doar dacă rețeaua mediului le
  permite. Altfel scanerul le marchează „nescanat”, nu „căzut”. Cheia Google se poate salva în mediu
  (ca secret pentru `www.googleapis.com` și `places.googleapis.com`, în antetul `X-Goog-Api-Key`).

### Funnelul din reclame

```bash
node skills/bni-radar/scripts/funnel.mjs https://oferta.exemplu.ro/ https://exemplu.ro/
```

Reclamele duc des pe o pagină de ofertă separată, cu pixelul și plata acolo. Despre reclame tragem
concluzii doar pe pagina unde aterizează ele. Scriptul o parcurge ca un vizitator pe telefon:

- notează pixelii și evenimentele, uneltele (Stripe, Calendly, GoHighLevel...), bannerul de
  cookie-uri și linkul de confidențialitate;
- apasă butoanele principale fără să trimită formulare și citește din cod pașii de după formular;
- vede dacă cronometrul ofertei repornește la reîncărcare;
- verifică certificatul pe domeniul de bază și pe www, și cât de grea e pagina.

Cererile de măsurare (Meta, Google, TikTok, Clarity) le oprește înainte să plece, ca vizita să nu
strice statisticile membrului. Pentru plată se oprește înainte și nu lasă niciodată un lead de test.

Are nevoie de Playwright: în cloud e instalat, iar pe calculatorul vostru rulați
`npm i playwright && npx playwright install chromium`. În cloud, domeniile membrului trebuie permise
în rețeaua mediului. Pentru zeci de membri e mai simplu să-l rulați pe calculatorul vostru sau într-un
mediu cu rețea nerestricționată.

### Rapoartele

- **Raport pentru membru** („Audit de prezență online”): ce merge bine, unde pierde clienți, cu
  dovezi și data verificării, și trei pași pe care i-am face. Fără prețuri, fără promisiuni în cifre,
  fără nume de concurenți și fără nimic intern. Se dă la 1-2-1, ca dar.
- **Fișă internă**: scorul, pachetul propus, trei argumente, obiecțiile probabile cu răspuns, riscurile
  (de exemplu un concurent în același capitol) și ce ceri la final.

Amândouă se deschid din panou, la fiecare membru cu audit, și se salvează ca PDF din fereastra de
printare a browserului.

## Pornire

1. **Instalați skill-ul**: fișierul `bni-radar.skill` se încarcă acolo unde vă gestionați skill-urile în Claude.
2. **Browserul**: Claude in Chrome sau browserul integrat din aplicația Claude desktop, logat în BNI
   Connect. Logarea o faceți voi; skill-ul nu cere parola.
3. **Panoul**: e privat la început. Partajați-l din meniul Share al paginii. Cine trebuie să schimbe
   statusul sau notele are nevoie de drept de editare.
4. **Prima rulare (testul)**: într-o conversație nouă scrieți, de exemplu, „Rulează radarul pe
   capitolul BNI Health”. Verificați primii 20–30 de membri în panou și spuneți ce scoruri nu au sens;
   ajustăm criteriile din `skills/bni-radar/references/nevoi.md`.

Fără browser merge și manual: lipiți textul profilurilor în conversație și cereți „treci-i prin radar”.

## Ce nu face, intenționat

- Nu trimite mesaje și nu cere 1-2-1 din BNI Connect: ciornele le trimite un om.
- Nu folosește exportul și nu deschide zeci de profiluri deodată (cel mult 25 pe rulare cu analiză, 50 la colectarea simplă, 100 pe zi).
- Nu completează formulare, nu scrie pe chat și nu urmărește conturi la audit: orice acțiune îl contactează pe om.
- Nu lasă lead-uri de test și nu plătește în funnelul membrului, nici un avans mic. Ce se întâmplă după formular aflați de la el, la 1-2-1.
- Din aplicația de date despre firme ia doar date despre firmă, nu despre asociați ca persoane.
- Nu salvează telefoane, emailuri sau date din „My Bio”. Contactul rămâne în BNI Connect, la link.

## Etape

1. Testul: capitolele voastre (BNI Health, BNI Crystal), apoi Cluj.
2. România întreagă, în ordinea industriilor din `references/oferta.md` (întâi auto, unde avem ITP Ușor).
3. Portofoliile: din matricea panoului alegeți primele 2–3 combinații industrie × serviciu.
4. Spania, apoi țările vorbitoare de engleză: aceleași criterii, mesajele în limba membrului.

## Testul skill-ului

`skills/bni-radar/evals/` are un caz cu patru profiluri inventate (service auto, clinică, contabil,
agenție de social media) și șapte verificări. Ultima rulare le-a trecut pe toate.
