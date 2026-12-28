---
name: bni-radar
description: Caută membri în BNI Connect, le scanează prezența online și îi salvează în baza „Radar BNI” cu nevoile de marketing (CRM și automatizări GoHighLevel, funnel sau site, video pentru reclame, Google Business Profile și SEO local, reclame, social media), cu scor, motiv și ciornă de mesaj pentru 1-2-1. Pentru primii 50 face audit în detaliu (Google, site, rețele, reclame, presă, date despre firmă) cu raport pentru membru și fișă internă, pentru locurile 51–150 o propunere scurtă cu trei idei, iar pentru toți aceștia o pagină personală cu calendarul de programare din GoHighLevel. Folosește-l ori de câte ori utilizatorul vrea să caute, să analizeze, să scaneze sau să prioritizeze membri BNI, să găsească clienți sau parteneri de recomandare în BNI, să facă un audit, o propunere sau paginile cu calendar, să importe un lot din BNI Connect, să vadă ce portofolii să facă, sau spune „rulează radarul”, „fă auditul pentru primii 50”, chiar dacă nu numește skill-ul.
---

# Radar BNI

Construiește, membru cu membru, o bază de date cu oamenii din BNI care au nevoie de ce oferim noi,
și cu dovezile pentru fiecare nevoie. Baza se vede în panoul „Radar BNI”, unde echipa filtrează,
ține statusul fiecărui contact și vede pe ce industrii să facă portofolii.

Oferta și portofoliul: `references/oferta.md`. Cum se judecă nevoile și scorul: `references/nevoi.md`.
Cum se navighează în BNI Connect: `references/bni-connect.md`. Cum se scrie în bază: `references/baza.md`.
Citește-le pe toate patru la prima rulare din conversație; sunt scurte. Pentru auditul primilor 50
citește și `references/audit.md`, iar pentru propunerea scurtă (locurile 51–150) `references/propunere.md`.

## Pâlnia, pe scurt

| Etapă | Pentru cine | Cine o face | Ce iese |
|---|---|---|---|
| 1. Colectare | toți (ținta: 1000+) | Claude in Chrome în BNI Connect, 50–100 de profiluri pe zi | `etapa: "colectat"` |
| 2. Scanare scurtă | toți | scanerul `scripts/scan.mjs` + tu | `scan`, nevoi, scor, mesaj; `etapa: "analizat"` |
| 3. Audit | primii 50 | Claude in Chrome pe Google, rețele, Ad Library, presă și aplicația de date despre firme, apoi tu | `audit`, `date_firma`, cele două rapoarte; `etapa: "audit"` |
| 4. Propunere scurtă | locurile 51–150 | `scripts/fapte.mjs` pe site, apoi tu | `propunere` („Trei idei pentru prezența online”); `etapa: "propunere"` |
| 5. Pagina personală | cei cu audit sau propunere | `scripts/pagina.mjs`, cu calendarul GoHighLevel | `pagina` (linkul), de trimis din BNI Connect |

Restul membrilor rămân la scanarea scurtă. Fluxul de mai jos acoperă toate etapele. Utilizatorul poate cere doar una dintre ele („scanează lotul”,
„fă auditul pentru primii 50”).

## Ce trebuie să existe înainte

- **Un browser în care utilizatorul e logat în BNI Connect**: Claude in Chrome sau browserul integrat
  din aplicația Claude desktop. Logarea o face utilizatorul. Nu cere parola și nu o tasta, chiar dacă
  ți-o oferă: dacă ești delogat, roagă-l să se logheze el și să-ți spună când a terminat.
  Fără browser, oferă modul manual: utilizatorul lipește textul profilurilor și tu faci doar analiza.
- **Baza**: artifactul „Radar BNI”, colecția `membri` (detalii în `references/baza.md`). Dacă unealta
  de scris în bază lipsește, salvezi într-un CSV, cum scrie acolo.

## Reguli, cu motivul lor

1. **Doar citești în BNI Connect.** Nu trimiți mesaje, nu ceri 1-2-1, nu apeși butoane care
   contactează pe cineva, nu modifici nimic. Mesajele de 1-2-1 rămân ciorne în bază și le trimite un
   om. Contul e al unui membru și, uneori, al unui președinte de capitol: un mesaj greșit trimis
   automat strică o relație pe care niciun lead nu o compensează.
2. **Ritm de om.** Un profil o dată, în același tab. Fără scripturi care extrag date din pagină, fără
   export și fără zeci de tab-uri. Cel mult 25 de profiluri pe rulare când faci și analiza, și cel
   mult 50 pe rulare (100 pe zi) când doar colectezi, dacă utilizatorul nu cere altceva. Accesul automat agresiv poate duce la blocarea contului. Dacă apare captcha, un avertisment
   sau ești delogat, te oprești și îi spui utilizatorului.
3. **Date minime.** Salvezi doar ce ajută la judecarea nevoii: firmă, clasificare, oraș, capitol,
   site, rețele sociale ale firmei, linkul profilului și un rezumat. Nu salvezi telefon, email,
   adresă de acasă și nici viața personală din „My Bio” (familie, hobby-uri). Contactul rămâne în BNI
   Connect, la link. Sunt date personale ale unor oameni din UE (GDPR), iar baza o vede toată echipa.
4. **Dovezi, nu presupuneri.** Fiecare nivel de nevoie peste 1 are cel puțin un semnal concret, cu
   sursa lui. Ce nu ai putut verifica marchezi „neverificat”, nu ghicești. Un singur scor umflat fără
   dovadă face echipa să nu mai aibă încredere în toată baza.
5. **Câmpurile oamenilor nu le atingi.** `status` și `note` le completează echipa în panou. La o
   reanaliză scrii doar câmpurile analizei.

## Fluxul

### 1. Stabilește lotul

Lotul înseamnă țara, orașul sau capitolul, plus clasificările pe care le cauți. Dacă utilizatorul
nu spune nimic, uită-te întâi în bază după membri cu `etapa` „colectat” (colectați, dar neanalizați)
și termină-i pe ei. Altfel, propune următorul lot după ordinea industriilor din `references/oferta.md`,
într-o propoziție, și pornește.

Citește lista de id-uri deja existente în bază (vezi `references/baza.md`), ca să nu dublezi pe nimeni.

### 2. Colectează din BNI Connect

Urmează `references/bni-connect.md`. Pentru fiecare membru din lot citești profilul și salvezi imediat
un document cu `etapa: "colectat"`. Dacă sesiunea se întrerupe, nu se pierde ce ai citit deja.

### 3. Scanează automat, apoi verifică ce lipsește

Dacă ai un terminal cu acces la internet, rulezi scanerul pe membrii colectați (exportul `db_list` cu
`as_file` sau un fișier JSON cu lotul):

```bash
node scripts/scan.mjs membri.json --semnez "BNI Crystal" --oras Cluj-Napoca --top 50
```

Scanerul citește site-ul și pagina de contact (formular, programare online, WhatsApp, pixel Meta,
Google Analytics, https, anul din subsol), măsoară viteza pe mobil cu PageSpeed și caută firma pe
Google Maps. Pentru PageSpeed și Google Maps are nevoie de o cheie Google (`GOOGLE_API_KEY`). Fără ea,
partea asta dă eroare și o faci manual. Fișierul lui are pentru fiecare membru `scan_baza`, semnale
cu dovezi și un scor preliminar. Semnalele lui sunt dovezi, dar nevoile și scorul final le decizi tu.

Multe site-uri pornesc pixelul și Google Analytics abia după ce vizitatorul acceptă cookie-urile. Scanerul
și `funnel.mjs` le găsesc fără să accepte nimic: citesc HTML-ul, scripturile site-ului și containerele
publice Tag Manager (`scripts/etichete.mjs`). Funnel dă pentru fiecare etichetă o stare: `activ`,
`dupa_acord`, `in_cod` sau `lipsa`. Doar `lipsa` înseamnă „n-are pixel”.

O eroare de rețea la scanare nu înseamnă că site-ul e căzut: proxy-ul sau un firewall pot bloca
cererea. Asemenea cazuri le marchezi „neverificat” și nu le pui în mesaj.

Fără scaner (sau pentru ce n-a putut verifica), verifici manual, 2–4 minute pe membru:

- **Site**: există? Arată bine pe telefon? Are formular, programare online sau o ofertă clară?
  Pare abandonat (an vechi în subsol, fără https, design depășit)?
- **Google Business Profile**: caută „firmă + oraș” pe Google Maps. Notează ratingul, numărul de
  recenzii, dacă răspunde la ele și dacă are poze.
- **Facebook, Instagram, TikTok**: există? Ce a postat în ultimele 3 luni? A postat video?
- **Meta Ad Library** (facebook.com/ads/library, țara potrivită, numele paginii): rulează reclame acum?

Notezi fiecare constatare ca semnal, cu sursa. Dacă găsești mai multe firme cu același nume, alegi
doar ce se potrivește clar cu orașul și domeniul din BNI. Altfel marchezi „neverificat”.

### 4. Evaluează

Urmează `references/nevoi.md`: nivelul 0–3 pe fiecare dintre cele șase servicii, rolul (client, partener, concurent),
scorul 0–100 cu detaliul lui, motivul într-o propoziție, portofoliul pe care îl putem arăta și
ciorna de mesaj pentru 1-2-1.

La prima rulare din conversație întreabă o singură dată cine semnează mesajele și din ce capitol
(de exemplu BNI Health Cluj sau BNI Crystal). Folosește răspunsul în toate ciornele.

### 5. Salvează

Scrie analiza în documentul membrului cu `etapa: "analizat"`, cum scrie în `references/baza.md`.
Salvează pe parcurs, câte 5–10 membri o dată, nu totul la final.

### 5b. Auditul pentru primii 50

Când utilizatorul îl cere, sau după ce un lot mare e analizat, urmezi `references/audit.md`: alegi
lista, verifici canalele în detaliu, reevaluezi nevoile, scrii `audit` și `date_firma` și treci
membrul la `etapa: "audit"`. În panou, la fiecare membru cu audit, apar butoanele „Raport pentru
membru” și „Fișă internă”, gata de printat sau de salvat ca PDF.

Reclamele le judeci pe pagina unde aterizează, nu pe site-ul principal. Domeniul îl iei din Meta Ad
Library, apoi rulezi:

```bash
node scripts/funnel.mjs https://oferta.exemplu.ro/ https://exemplu.ro/
```

Scriptul (are nevoie de Playwright) parcurge pagina pe telefon, apasă butoanele fără să trimită
formulare, citește din cod pașii de după formular (plată, evenimente de pixel, ce se întâmplă după
plată) și verifică certificatul și confidențialitatea. Nu lași niciodată un lead de test și nu plătești.

Datele despre firmă (cifră de afaceri, profit, angajați) le iei din bilanțul public ANAF, după CUI:
`node scripts/firma.mjs 33688888`. Firmele legate vin din aplicația de date a utilizatorului: o
deschide el, logat, într-un tab nou, iar tu doar citești pagina firmei.

### 5c. Propunerea scurtă pentru locurile 51–150

Urmezi `references/propunere.md`: `scripts/fapte.mjs` pe lot, 5 minute de privit site-ul pe telefon,
apoi trei probleme cu dovezi și trei pași. Scrii `propunere` și analiza membrului și treci membrul la
`etapa: "propunere"`. În panou apare butonul „Propunere pentru membru”.

### 5d. Pagina personală, cu calendarul

Când utilizatorul are calendarul din GoHighLevel și un loc unde urcă paginile, generezi pentru cei cu
audit sau propunere câte o pagină cu raportul și calendarul de programare:

```bash
node scripts/pagina.mjs export.jsonl --calendar "https://api.leadconnectorhq.com/widget/booking/ID" --baza https://audit.domeniu.ro
```

Exportul e `db_list` cu `as_file`. Scriptul scrie folderul `site/` de urcat pe hosting, linkurile
(`linkuri.csv`) și câte un fișier `db/<bni_id>.json` cu câmpul `pagina`, pe care îl scrii în bază cu
`merge`. Apoi rescrii `mesaj_121` cu linkul. Pagina nu se scrie dacă raportul conține ceva intern (un ID
de etichetă Google, cifra de afaceri, „fișa internă”) sau dacă lipsește semnătura. Pașii din GoHighLevel
(calendar, pipeline, workflow) și notificarea la deschidere: `docs/bni-radar-ghl.md` din repository.

Telefoanele și emailurile intră în GoHighLevel doar pe drumul din `docs/bni-radar-ghl.md`, „Contactele în
GoHighLevel”: Cowork le citește din BNI Connect, `scripts/contacte.mjs` face lotul, iar tu îl imporți prin
conector, cu „Acord contact” completat (utilizatorul a hotărât pe 28 decembrie 2026 că are acordul
membrilor). În baza panoului și în git nu intră niciodată; lotul și fișierele Cowork le ștergi după import.
Unui contact care există deja în GHL (crearea e refuzată ca dublură și primești id-ul lui) nu-i schimbi
datele, nici numele: îi completezi doar câmpurile goale (email, firmă, site), îi pui câmpurile Radar și
tagurile, și îi arăți utilizatorului lista, cu numele care par greșit salvate.
Revenirea la cine n-a răspuns o face omul, personal: fără secvențe automate.

### 5e. Subcontul GoHighLevel și programările

`scripts/ghl.mjs` vorbește cu subcontul prin API. Tokenul vine din `GHL_PIT` sau, în cloud, din cheia
salvată pe mediu (o ceri cu formularul securizat, niciodată în chat). ID-ul subcontului îl dă `--locatie`.

```bash
node scripts/ghl.mjs verifica --locatie ID
node scripts/ghl.mjs pregateste --locatie ID --scrie   # Meet generat; --meet zoom|<link> altfel
node scripts/ghl.mjs programari export.jsonl --locatie ID --completeaza
```

`verifica` arată ce există și linkul calendarului pentru `pagina.mjs --calendar`. `pregateste` creează
tagurile, câmpurile contactului, valorile, pipeline-urile (Radar BNI, Recomandări, Marketing ITP) și
calendarul „1-2-1 cu Romică”; fără `--scrie` doar arată planul. Formularul și workflow-urile le face utilizatorul în interfață. `programari` scrie
`ghl/db/<bni_id>.json` cu câmpul `ghl`, pe care îl pui în bază cu `merge`; programările la care firma nu
se potrivește sigur cu un singur membru i le arăți utilizatorului. Statusul din panou nu-l schimbi tu.

### 6. Raportează în chat

Scurt, în limba utilizatorului:

- câți membri ai colectat și câți ai analizat în lotul ăsta;
- primii 5 după scor (sau câți sunt), fiecare cu motivul pe un rând;
- combinațiile industrie × serviciu care se repetă: ele arată ce portofolii merită făcute;
- conflictele de capitol: un concurent de-al nostru e în același capitol cu un prospect sau cu cine
  semnează. În BNI fiecare clasificare e ocupată de un singur membru în capitol, așa că pentru
  serviciile pe care le acoperă colegul cel mai bine e o discuție întâi cu el;
- ce a fost neclar sau blocat (un câmp care lipsește din BNI Connect, un site care nu se deschide);
- ce lot propui pentru rularea următoare;
- linkul spre panou (îl găsești în `references/baza.md`).

## Când utilizatorul întreabă „ce portofolii facem?”

Citește toată colecția. Pentru membrii cu rol de client, numără pe fiecare pereche industrie ×
serviciu câți au nivelul 2 sau 3 și ce scor mediu au. Recomandă primele 3 portofolii și spune pentru
fiecare: câți membri sunt, scorul mediu, ce dovezi avem deja (de exemplu ITP Ușor pentru auto) și ce
ar trebui să conțină portofoliul ca să răspundă la nevoia văzută. Panoul arată aceeași matrice vizual.

## Import din Claude in Chrome

Utilizatorul poate lucra și fără skill, cu prompturile din `docs/`: `bni-radar-prompt-chrome-lista.md`
(colectare rapidă), `bni-radar-prompt-chrome.md` (colectare cu analiză, câte 25) și
`bni-radar-prompt-chrome-audit.md` (faptele pentru audit, câte 5) și `bni-radar-prompt-cowork-noapte.md`
(colectare nesupravegheată peste noapte, cel mult 100, salvată în fișiere `lot-*.json` plus un raport).
Când lipește blocurile JSON sau aduce fișierele:

1. verifici fiecare membru: câmpurile din `baza.md`, scorul egal cu suma părților, nicio nevoie de nivel
   2 fără semnal și niciun telefon, email sau adresă. Cauți fiecare firmă și în
   `content/exports/excluderi.json` și pe cei cu `staff_bni: true`: intră cu statusul din `baza.md`
   („client” sau „nepotrivit”), nu primesc audit, propunere sau mesaj și îi spui utilizatorului;
2. pentru faptele de audit, scrii tu rapoartele după `audit.md`;
3. salvezi în bază cum scrie în `baza.md` și spui pe scurt ce ai importat și ce ai corectat;
4. după o rulare peste noapte, citești și raportul ei: de ce s-a oprit și unde a rămas. Dacă s-a oprit la
   un captcha sau la o delogare, următoarea rulare așteaptă o zi;
5. fișierele `fapte-*.json` din varianta lungă a rulării de noapte le pui pe membrii lor: nota și recenziile
   în `google`, reclamele în `reclame_active`, iar fiecare constatare ca semnal cu sursa ei (`google`,
   `social`, `ads`). Ce scrie „neverificat” rămâne neverificat. Domeniile de sub reclame sunt destinațiile
   pentru `scripts/funnel.mjs`; reclamele cu „FB.ME” sau fără nimic sub ele rămân pe Facebook, deci nu
   au pagină de destinație, iar pixelul site-ului nu se judecă pentru ele. Adresele scrise „HTTPS://…”,
   „WWW.…” sau cu majuscule sunt tot domenii. `"ads": {"verificat": false}` înseamnă că Ad Library nu a
   fost deschis: nu pui „fără reclame” și nu dai semnal din lipsa lor. `"gasit": null` la Google la fel.
   `judet` și `oras` le scrii cu ș și ț cu virgulă, oricum au venit, ca filtrele din panou să-i prindă.
   `teme_recenzii`, `raspunde_de_obicei` și `angajari` dau semnale după `nevoi.md`; `noutati` merge în
   `motiv`. `"angajari": {"cautat": false}` nu înseamnă că nu angajează.
   Un fișier de reverificare (`fapte-*-reverificare.json`) înlocuiește reclamele vechi ale membrului doar
   unde a fost citit; ce scrie în `fata_de_inainte` merge în corecțiile auditului, dacă membrul are unul.

Fișierele cu date despre membri nu intră în git: țin-le în `content/exports/`, care e ignorat.

## Mod manual (fără browser)

Utilizatorul lipește textul unuia sau mai multor profiluri. Faci pașii 3–6 pentru ele și scrii fiecare
membru o singură dată, direct cu `etapa: "analizat"`. Dacă textul are linkul profilului, iei id-ul din
el; altfel folosești regula de rezervă din `references/baza.md` și lași `link_bni` gol.
