# Radar BNI în GoHighLevel: pagina personală și programarea

Fiecare membru cu audit (primii 50) sau cu propunere scurtă (locurile 51–150) primește o pagină a lui:
raportul, semnat de voi, și dedesubt calendarul din GoHighLevel în care își alege ora de 1-2-1.
Linkul îl trimiteți voi, personal. Membrii din primul val sunt în GoHighLevel dinainte, cu telefon și email,
în etapa „De contactat”; ceilalți intră când se programează.

## Cum curge

| Pas | Unde | Cine |
|---|---|---|
| 1. Auditul sau propunerea scurtă intră în bază | panoul Radar BNI | Claude, cu skill-ul `bni-radar` |
| 2. Pagina personală, cu calendarul | `skills/bni-radar/scripts/pagina.mjs`, apoi hostingul | Claude face fișierele, voi le urcați |
| 3. Contactele (telefon, email) în GHL, etapa „De contactat” | Cowork din BNI Connect, apoi `contacte.mjs` și conectorul GHL | Cowork noaptea, Claude importul |
| 3b. Mesajul cu linkul | BNI Connect, WhatsApp sau email | voi, de mână; statusul din panou devine „trimis” |
| 4. Deschiderea paginii (opțional) | o notificare pe telefon, prin n8n | automat |
| 5. Programarea | calendarul GHL de pe pagină | membrul; GHL face contactul din ce scrie el |
| 6. Confirmare, remindere, oportunitate în pipeline | GHL, workflow | automat |
| 7. Cine n-a răspuns în 7 zile | panoul arată „trimis · 8 zile” | voi reveniți în BNI Connect |
| 8. Cine s-a programat ajunge și în panou | `skills/bni-radar/scripts/ghl.mjs programari` | Claude, cu merge în bază |

## Telefoanele și emailurile: unde stau

- **În GoHighLevel, da, cu acordul.** Pe 28 decembrie 2026 Romică a hotărât să pună membrii în GHL cu
  telefon și email: are acordul lor, dat telefonic și prin BNI Connect. Fiecare contact are câmpul „Acord
  contact” (cum și când), ca dovadă dacă întreabă cineva; la lotul `import-bni-2027-01` textul e „Acord
  dat telefonic și prin BNI Connect · notat de Romică pe 28.12.2026”. Pașii: „Contactele în GoHighLevel”,
  mai jos.
- **În panoul Radar și în git, nu.** Baza panoului ține doar date de firmă. Fișierele cu contacte (de la
  Cowork și lotul de import) stau în afara repository-ului și se șterg după import.
- **Mesaje automate către cine n-a răspuns.** În capitol, un follow-up automat se simte ca spam și
  strică relația. Revenirea o face omul care a semnat, din BNI Connect. Panoul vă arată pe cine.

## Subcontul și cheia

Radar BNI stă în subcontul nostru „Romicat Sites / Marketing Clients”, lângă pipeline-urile „Site-uri (ITP &
Service Auto)” și „Marketing”. Clienții au fiecare subcontul lor, făcut după `docs/01-ghl-schema-si-taguri.md`;
programările din Radar nu se amestecă cu ale lor. Subcontul „BNI Romania Cluj” e al capitolului: Radar nu
scrie acolo.

Pe 28 decembrie 2026 Claude a creat în subcont, prin conectorul GoHighLevel din sesiune (fără token): cele
trei pipeline-uri, cele șase taguri, cele trei câmpuri, valoarea „Radar semnatura” și calendarul „1-2-1 cu
Romică”, cu Google Meet generat la fiecare programare. Linkul de programare, pentru `pagina.mjs --calendar`:
`https://api.leadconnectorhq.com/widget/booking/1xIINVGjq0EzPE1VsnIr` (sau, mai scurt,
`…/widget/bookings/radar-1-2-1`). Mai rămân în interfață formularul și workflow-urile (mai jos). Tokenul de
mai jos trebuie doar ca `ghl.mjs` să ruleze în afara unei sesiuni cu conector.

1. Fusul orar al subcontului: **Europe/Bucharest** (altfel orele din calendar ies decalate).
2. În subcont: **Settings > Private Integrations > Create new Integration**, numele „Radar BNI”, cu
   permisiunile de mai jos. Tokenul (începe cu `pit-`) se vede o singură dată: îl dați lui Claude doar prin
   formularul securizat pe care vi-l deschide în sesiune, niciodată în chat. Pe calculatorul vostru îl
   puneți în variabila de mediu `GHL_PIT`.
3. ID-ul subcontului (nu e secret): **Settings > Business Profile**, „Location ID”, sau din adresa paginii,
   după `/location/`. Îl dați la `--locatie` sau în `GHL_LOCATION_ID`.

Permisiunile integrării:

| Pentru | Permisiuni |
|---|---|
| subcont, utilizatori | View Locations, View Users |
| taguri, câmpuri, valori | View/Edit Tags, View/Edit Custom Fields, View/Edit Custom Values |
| calendar și programări | View/Edit Calendars, View Calendar Events |
| pipeline | View Opportunities și, dacă apare în listă, Create Pipelines |
| verificare | View Forms, View Workflows |
| contactele celor programați | View/Edit Contacts |

Nu bifați nimic pentru conversații, SMS sau email: scriptul nu trimite mesaje.

## Ce creează Claude, cu `ghl.mjs`

```bash
node skills/bni-radar/scripts/ghl.mjs verifica --locatie ID-UL-SUBCONTULUI
```

```bash
node skills/bni-radar/scripts/ghl.mjs pregateste --locatie ID-UL-SUBCONTULUI --scrie
```

`verifica` arată ce există și ce lipsește, iar la o secțiune refuzată spune ce permisiune îi lipsește
tokenului. `pregateste` fără `--scrie` doar arată ce ar crea. Ce există deja nu atinge. Creează:

- tagurile `radar-bni`, `radar-audit`, `radar-propunere`;
- câmpurile contactului „Radar pagina”, „Radar tip” și „Radar id baza” (în mesaje:
  `{{contact.radar_pagina}}`);
- valoarea „Radar semnatura” (Romică, BNI Crystal Cluj · Romicat Marketing), de folosit în remindere ca
  `{{custom_values.radar_semnatura}}`. „Radar link 1-2-1” apare doar dacă dați un link fix cu
  `--meet https://…`; altfel linkul vine pe fiecare programare;
- tagurile de sursă `sursa-radar`, `sursa-recomandare`, `sursa-itp`, ca rapoartele să arate ce canal
  aduce clienți (cei programați din Radar îl primesc singuri, cu `programari --completeaza`);
- trei pipeline-uri, fiecare cu etapele lui:

  | Pipeline | Cine intră | Etapele |
  |---|---|---|
  | **Radar BNI** (rece–mediu) | membrii care se programează din pagina personală | 1-2-1 programat → 1-2-1 făcut → Ofertă trimisă → Client → Nu acum |
  | **Recomandări** (calde) | recomandări primite în BNI și cunoștințe, adăugate de voi, de mână, când omul e de acord să-l contactați | Recomandare primită → Primul contact → Întâlnire → Ofertă → Client → Nu acum |
  | **Marketing ITP** (upsell) | stațiile ITP care sunt deja clientele voastre și au fost de acord să le scrieți | Client ITP → Discuție marketing → Ofertă → Client marketing → Nu acum |

  Dacă tokenul n-are voie să creeze pipeline-uri, scriptul spune asta și le faceți voi, în
  **Opportunities > Pipelines**, cu aceleași nume și etape. Un pipeline care există deja nu-l schimbă:
  dacă îi lipsesc etape, vi le spune, ca să nu mute oportunități;
- calendarul „1-2-1 cu Romică”, de tip personal, pe numele celui care semnează (`--utilizator` dacă în
  subcont sunt mai mulți): 20 de minute, 10 minute pauză între întâlniri, preaviz de 12 ore, programări pe
  cel mult 14 zile înainte, luni–vineri 10–17 (orele le potriviți apoi în interfață), mesajul „Mulțumesc!
  Ne vedem la 1-2-1. Linkul de Google Meet e în confirmare; îți trimit și un reminder cu o zi înainte.” și
  bifa de acord pentru remindere. Locul întâlnirii e Google Meet: GoHighLevel face un link nou la fiecare
  programare și îl trimite în invitația Google, dacă utilizatorul are Google Calendar legat (**Settings >
  Calendars > Connections**). `--meet zoom` face la fel cu Zoom, `--meet https://…` pune un link fix.
  Numele calendarului apare pe pagina membrului, de aceea nu conține „BNI”: nu suntem afiliați BNI.
  Durata e aceeași ca pe pagină; dacă o schimbați, generați paginile cu `--minute 30`.

La final, `verifica` dă linkul calendarului (`https://api.leadconnectorhq.com/widget/booking/…`), pe care
îl primește `pagina.mjs` la `--calendar`. Comparați-l o dată cu cel din **Calendars > Share > Embed**.

„Trimis” și „deschis” nu sunt etape în pipeline: până se programează, omul nu e contact în GHL. Ele stau
în panoul Radar BNI, la status.

## Ce faceți voi în interfață

API-ul GoHighLevel nu creează formulare și workflow-uri. Numele meniurilor diferă puțin de la un cont
la altul; pașii sunt aceiași.

### 1. Formularul de programare

În **Sites > Forms**, un formular numit „Formular 1-2-1 Radar”: prenume, nume, email, telefon și **numele
firmei (Company Name), obligatoriu**, plus bifa de acord pentru mesajele de reminder. Numele firmei e cheia
după care `ghl.mjs programari` știe cine s-a programat: GoHighLevel nu transmite sigur sursa dintr-un
calendar pus pe altă pagină ([cererea deschisă la GHL](https://ideas.gohighlevel.com/ad-reporting-and-attribution/p/utm-parameters-for-calendars)),
așa că nu vă bazați pe UTM-uri.

Calendarul există deja, deci formularul îl alegeți în setările lui: **Calendars > „1-2-1 cu Romică” >
Forms & Payment**. (La un subcont nou, făcut înainte de `pregateste`, calendarul îl ia singur, după
„Radar” sau „1-2-1” din nume, ori `--formular <id>`.)

### 2. Programarea de probă

Faceți o programare de probă pe calendarul vostru, de pe o pagină generată, și verificați că apare
contactul cu numele firmei și că invitația are un link de Google Meet. Apoi o ștergeți.

### 3. Workflow „Radar BNI · programare”

- **Declanșator**: *Customer Booked Appointment* (sau *Appointment Status*: booked), filtrat pe
  calendarul „1-2-1 cu Romică”.
- **Acțiuni**:
  1. tag `radar-bni`;
  2. *Create/Update Opportunity* în pipeline-ul „Radar BNI”, etapa „1-2-1 programat”, cu numele firmei
     (la cei importați, mută oportunitatea din „De contactat”; la ceilalți o creează);
  3. notificare internă către cine semnează: „{{contact.company_name}} și-a ales 1-2-1 pe
     {{appointment.start_time}}”;
  4. reminder pentru membru cu 24 de ore și cu o oră înainte, pe email și, dacă îl aveți activ, pe SMS
     sau WhatsApp. El și-a lăsat datele și a bifat acordul, deci aici mesajele automate sunt în regulă.
     În text: linkul de Google Meet al programării, `{{appointment.meeting_location}}` (verificați-l pe
     programarea de probă), și semnătura, `{{custom_values.radar_semnatura}}`.

### 4. Workflow „Radar BNI · după 1-2-1”

- **Declanșator**: *Appointment Status* schimbat în *Showed* sau *No Show*, pe același calendar.
- **Showed**: oportunitatea trece la „1-2-1 făcut” și apare o sarcină pentru voi: „Trimite oferta în 48 de ore”.
- **No Show**: o sarcină „Scrie-i în BNI Connect pentru altă oră”. Fără mesaj automat.

## Contactele în GoHighLevel

1. **Înainte de primul import**, în **Automation > Workflows**, verificați fiecare workflow publicat:
   unul cu declanșatorul *Contact Created*, *Contact Tag* sau *Opportunity Created* ar trimite mesaje la
   toți cei importați deodată. Îl opriți sau îi puneți un filtru care exclude tagul `import-bni-2027-01`.
   (API-ul de workflow-uri nu e pornit în subcont, deci Claude nu le poate vedea singur.)
2. **Cowork, noaptea**: din profilul BNI Connect al fiecărui membru din listă notează numele, telefoanele
   și emailul, nimic altceva, cel mult 100 de profiluri pe noapte, în ritm de om. Lasă
   `contacte-AAAA-LL-ZZ-NN.json` și un raport fără date de contact, în `contacte-AAAA-LL-ZZ.zip`.
3. **Lotul**, cu arhiva dezarhivată într-un folder din afara repository-ului:

   ```bash
   node skills/bni-radar/scripts/contacte.mjs content/exports/db-AAAA-LL-ZZ.jsonl <folderul> --clasament clasament.json --acord "<cum și când>" --out <folderul>/lot.json
   ```

   Verifică telefoanele (le scrie E.164, +40…) și emailurile, sare peste clienți, staff BNI, profiluri
   indisponibile și nume care nu se potrivesc, și unește doi membri cu același email sau telefon. Pe
   ecran arată doar numărători și bni_id-urile sărite, cu motivul.
4. **Importul**, de Claude, prin conectorul GoHighLevel. Un contact nou îl creează (prenume, nume, firmă,
   telefon, email, site, câmpurile Radar, „Acord contact”) și îi pune tagurile `radar-bni`, `sursa-radar`,
   `import-bni-2027-01` și `radar-audit` sau `radar-propunere`. Subcontul nu primește dubluri: dacă
   telefonul sau emailul e deja pe un contact, GHL refuză crearea și dă id-ul contactului existent. Acelui
   contact nu-i schimbă nimic din ce are, nici numele: îi completează doar câmpurile goale (email, firmă,
   site), îi pune câmpurile Radar și tagurile, iar lista lor v-o arată. Uitați-vă la numele lor înainte să
   scrieți: contactele venite din WhatsApp au uneori numele salvat altfel (cu firma în nume, sau prenumele
   greșit). Apoi pune oportunitatea în „Radar BNI”, etapa „De contactat”; doi membri de la aceeași firmă
   primesc oportunități cu numele omului în titlu. După import, lotul și fișierele Cowork se șterg.
5. **Când scrieți**, mutați oportunitatea din „De contactat” doar când omul se programează: o face
   workflow-ul „Radar BNI · programare” (acțiunea *Create/Update Opportunity*, care găsește oportunitatea
   existentă și o mută la „1-2-1 programat”).

## Cine s-a programat, înapoi în panou

```bash
node skills/bni-radar/scripts/ghl.mjs programari content/exports/db-AAAA-LL-ZZ.jsonl --locatie ID-UL-SUBCONTULUI --completeaza
```

Scriptul citește programările din calendarul „1-2-1 cu Romică” (ultimele 60 de zile și următoarele 30) și
găsește fiecare firmă în bază: întâi după site, apoi după numele firmei din formular. Pentru fiecare
membru găsit scrie `content/exports/ghl/db/<bni_id>.json` cu câmpul `ghl` (data programării, starea:
confirmed, showed, noshow, cancelled), pe care Claude îl pune în bază cu merge. Statusul din panou îl
schimbați tot voi.

Din GoHighLevel nu ajunge în bază nici numele omului, nici telefonul, nici emailul. Cu `--completeaza`,
contactul din GoHighLevel primește linkul paginii lui, tipul (audit sau propunere), id-ul din bază și
tagurile, ca să le aveți la 1-2-1 și în workflow. Programările la care firma nu se potrivește sigur cu un
singur membru le arată separat, ca să le potriviți de mână.

## Paginile: unde le urcați

`pagina.mjs` scrie în `content/exports/pagini/site/` un folder pentru fiecare membru, cu un nume greu de
ghicit (`clinica-exemplu-3f9a2c1b`), plus `robots.txt` și `_headers`, ca paginile să nu apară în Google.
Folderul nu intră în git, pentru că are date despre membri.

1. Alegeți un subdomeniu, de exemplu `audit.domeniul-vostru.ro`.
2. Urcați folderul `site/` pe **Netlify** (app.netlify.com/drop: trageți folderul în pagină) sau pe
   **Cloudflare Pages** (Upload assets), apoi legați subdomeniul din setările site-ului.
3. Generați paginile cu adresa finală, ca linkurile din bază să fie complete:

```bash
node skills/bni-radar/scripts/pagina.mjs content/exports/db-toti.jsonl --calendar "https://api.leadconnectorhq.com/widget/booking/ID-UL-VOSTRU" --baza https://audit.domeniul-vostru.ro
```

4. Claude scrie în bază câmpul `pagina` al fiecărui membru (fișierele din `content/exports/pagini/db/`),
   iar panoul arată linkul cu butonul „Copiază linkul”.

La o regenerare, fiecare membru își păstrează linkul (`linkuri.json`). Urcați din nou tot folderul `site/`.

Nu folosiți GitHub Pages: paginile ar trebui să stea într-un repository, iar datele membrilor nu intră în git.

## Notificarea la deschidere (opțional)

GoHighLevel nu poate primi „a deschis pagina” fără un contact, așa că deschiderile merg separat, la un
webhook din n8n sau Make. Cu `--webhook https://…/webhook/radar-bni`, pagina trimite un GET simplu,
fără cookie-uri, cu `eveniment` (`deschis`, `calendar` când ajunge la calendar, `pdf`), `id` (id-ul din
bază) și `pagina`. Fiecare eveniment pleacă o dată pe vizită.

În n8n: un nod **Webhook** (metoda GET) urmat de un nod **Telegram** sau **Gmail** care vă scrie de
exemplu „bni-1234567 a deschis auditul · a ajuns la calendar”. Statusul din panou îl schimbați voi.

Pe pagină apare o propoziție care spune asta: „Pagina îmi arată doar când a fost deschisă, ca să știu
când să revin cu un mesaj.” Deschideți fiecare pagină o dată cu `?eu=1` la final, pe telefonul și pe
calculatorul vostru: browserele marcate așa nu mai trimit nimic, ca să nu vă numărați singuri.

## Mesajul din BNI Connect

După ce pagina e urcată, Claude rescrie ciorna `mesaj_121` cu linkul. De exemplu:

> Salut, Ana! Ți-am pregătit un audit scurt al prezenței Clinicii Exemplu online: ce merge bine și trei
> lucruri pe care le-aș schimba. Îl găsești aici: https://audit.domeniul-vostru.ro/clinica-exemplu-3f9a2c1b/
> Dacă vrei să-l discutăm, îți alegi direct o oră pentru un 1-2-1, la finalul paginii.
> Romică, BNI Crystal Cluj

Pentru propunerea scurtă: „Am trecut prin site-ul vostru și am notat trei idei care cred că v-ar aduce
mai multe cereri. Le-am pus aici: …”.

## Ce urmăriți

În panou, pe status: câți au primit linkul („trimis”), câți au făcut 1-2-1, câți au cerut ofertă. În
GHL, pe pipeline: programări, prezență, oferte, clienți. Comparați auditul complet cu propunerea
scurtă: dacă propunerea aduce 1-2-1 aproape la fel de des, merită extinsă spre locurile 150–300.
