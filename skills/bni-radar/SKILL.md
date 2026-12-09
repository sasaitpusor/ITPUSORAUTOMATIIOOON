---
name: bni-radar
description: Caută membri în BNI Connect, le citește profilul și prezența online și îi salvează în baza „Radar BNI” cu nevoile de marketing pe care le au (CRM și automatizări GoHighLevel, funnel sau site, clipuri video pentru reclame, Google Business Profile și SEO local, rulare reclame), cu scor, motiv și ciornă de mesaj pentru 1-2-1. Folosește-l ori de câte ori utilizatorul vrea să caute, să analizeze sau să prioritizeze membri BNI, să găsească clienți sau parteneri de recomandare în BNI (România, Spania, țări vorbitoare de engleză), să vadă ce nevoi au membrii pe industrii ca să decidă ce portofolii să facă, sau spune „rulează radarul”, „continuă cu Clujul”, „analizează capitolul X”, „ce portofolii facem”, chiar dacă nu numește skill-ul.
---

# Radar BNI

Construiește, membru cu membru, o bază de date cu oamenii din BNI care au nevoie de ce oferim noi,
și cu dovezile pentru fiecare nevoie. Baza se vede în panoul „Radar BNI”, unde echipa filtrează,
ține statusul fiecărui contact și vede pe ce industrii să facă portofolii.

Oferta și portofoliul: `references/oferta.md`. Cum se judecă nevoile și scorul: `references/nevoi.md`.
Cum se navighează în BNI Connect: `references/bni-connect.md`. Cum se scrie în bază: `references/baza.md`.
Citește-le pe toate patru la prima rulare din conversație; sunt scurte.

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
   export și fără zeci de tab-uri. Cel mult 25 de profiluri pe rulare, dacă utilizatorul nu cere
   altceva. Accesul automat agresiv poate duce la blocarea contului. Dacă apare captcha, un avertisment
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

### 3. Verifică prezența online (2–4 minute pe membru)

Datele din BNI Connect spun ce face omul. Nevoia se vede de obicei în afara lui:

- **Site**: există? Arată bine pe telefon? Are formular, programare online sau o ofertă clară?
  Pare abandonat (an vechi în subsol, fără https, design depășit)?
- **Google Business Profile**: caută „firmă + oraș” pe Google Maps. Notează ratingul, numărul de
  recenzii, dacă răspunde la ele și dacă are poze.
- **Facebook, Instagram, TikTok**: există? Ce a postat în ultimele 3 luni? A postat video?
- **Meta Ad Library** (facebook.com/ads/library, țara potrivită, numele paginii): rulează reclame acum?

Notezi fiecare constatare ca semnal, cu sursa. Dacă găsești mai multe firme cu același nume, alegi
doar ce se potrivește clar cu orașul și domeniul din BNI. Altfel marchezi „neverificat”.

Pentru membrii cu scor de cel puțin 75, dacă utilizatorul cere o analiză mai adâncă și skill-ul
`analiza-site` e instalat, îl poți folosi pe site-ul lor.

### 4. Evaluează

Urmează `references/nevoi.md`: nivelul 0–3 pe fiecare serviciu, rolul (client, partener, concurent),
scorul 0–100 cu detaliul lui, motivul într-o propoziție, portofoliul pe care îl putem arăta și
ciorna de mesaj pentru 1-2-1.

La prima rulare din conversație întreabă o singură dată cine semnează mesajele și din ce capitol
(de exemplu BNI Health Cluj sau BNI Crystal). Folosește răspunsul în toate ciornele.

### 5. Salvează

Scrie analiza în documentul membrului cu `etapa: "analizat"`, cum scrie în `references/baza.md`.
Salvează pe parcurs, câte 5–10 membri o dată, nu totul la final.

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

## Mod manual (fără browser)

Utilizatorul lipește textul unuia sau mai multor profiluri. Faci pașii 3–6 pentru ele și scrii fiecare
membru o singură dată, direct cu `etapa: "analizat"`. Dacă textul are linkul profilului, iei id-ul din
el; altfel folosești regula de rezervă din `references/baza.md` și lași `link_bni` gol.
