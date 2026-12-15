# Radar BNI în GoHighLevel: pagina personală și programarea

Fiecare membru cu audit (primii 50) sau cu propunere scurtă (locurile 51–150) primește o pagină a lui:
raportul, semnat de voi, și dedesubt calendarul din GoHighLevel în care își alege ora de 1-2-1.
Linkul îl trimiteți voi din BNI Connect. GoHighLevel preia omul din momentul în care se programează.

## Cum curge

| Pas | Unde | Cine |
|---|---|---|
| 1. Auditul sau propunerea scurtă intră în bază | panoul Radar BNI | Claude, cu skill-ul `bni-radar` |
| 2. Pagina personală, cu calendarul | `skills/bni-radar/scripts/pagina.mjs`, apoi hostingul | Claude face fișierele, voi le urcați |
| 3. Mesajul cu linkul | BNI Connect | voi, de mână; statusul din panou devine „trimis” |
| 4. Deschiderea paginii (opțional) | o notificare pe telefon, prin n8n | automat |
| 5. Programarea | calendarul GHL de pe pagină | membrul; GHL face contactul din ce scrie el |
| 6. Confirmare, remindere, oportunitate în pipeline | GHL, workflow | automat |
| 7. Cine n-a răspuns în 7 zile | panoul arată „trimis · 8 zile” | voi reveniți în BNI Connect |

## Ce nu intră în GoHighLevel, și de ce

- **Telefoanele și emailurile din BNI Connect.** Contactul apare în GHL doar când membrul se programează
  și își scrie singur datele. Datele din BNI Connect sunt ale rețelei, nu ale noastre, iar un membru care
  primește un SMS de la un CRM în care nu s-a trecut niciodată nu mai vine la 1-2-1.
- **Mesaje automate către cine n-a răspuns.** În capitol, un follow-up automat se simte ca spam și
  strică relația. Revenirea o face omul care a semnat, din BNI Connect. Panoul vă arată pe cine.

## Ce creați în GoHighLevel, o singură dată

Numele meniurilor diferă puțin de la un cont la altul; pașii sunt aceiași.

### 1. Calendarul „1-2-1 Radar BNI”

În **Calendars**, un calendar nou, de tip personal (o singură persoană: cine semnează rapoartele).

- **Durata**: 20 de minute, ca pe pagină. Dacă alegeți alta, generați paginile cu `--minute 30`.
- **Pauză între întâlniri**: 10 minute. **Preaviz minim**: 12 ore. **Cât de departe în viitor**: 14 zile.
- **Locul**: Google Meet sau Zoom, ori „la tine sau la o cafea în Cluj”, cum faceți de obicei 1-2-1.
- **Formularul de programare**: prenume, nume, email, telefon și **numele firmei, obligatoriu**.
  Numele firmei e cheia după care știți cine s-a programat: GoHighLevel nu transmite sigur sursa
  dintr-un calendar pus pe altă pagină ([cererea deschisă la GHL](https://ideas.gohighlevel.com/ad-reporting-and-attribution/p/utm-parameters-for-calendars)),
  așa că nu vă bazați pe UTM-uri. Adăugați și bifa de acord pentru mesajele de reminder.
- **După programare**: mesaj pe ecran, de exemplu „Mulțumesc! Ne vedem la 1-2-1. Îți trimit și un
  reminder cu o zi înainte.”
- **Codul de pus pe pagină**: la calendar, **Share** sau **Embed**. Din codul afișat vă trebuie doar
  adresa din `src="…"` (arată ca `https://api.leadconnectorhq.com/widget/booking/…`). Pe ea o dați lui
  `pagina.mjs` la `--calendar`.

Faceți o programare de probă pe calendarul vostru, de pe o pagină generată, și verificați că apare
contactul cu numele firmei. Apoi o ștergeți.

### 2. Pipeline-ul „Radar BNI”

Etapele: **1-2-1 programat → 1-2-1 făcut → Ofertă trimisă → Client → Nu acum**.

„Trimis” și „deschis” nu sunt etape aici: până se programează, omul nu e contact în GHL. Ele stau în
panoul Radar BNI, la status.

### 3. Workflow „Radar BNI · programare”

- **Declanșator**: *Customer Booked Appointment* (sau *Appointment Status*: booked), filtrat pe
  calendarul „1-2-1 Radar BNI”.
- **Acțiuni**:
  1. tag `radar-bni`;
  2. oportunitate în pipeline-ul „Radar BNI”, etapa „1-2-1 programat”, cu numele firmei;
  3. notificare internă către cine semnează: „{{contact.company_name}} și-a ales 1-2-1 pe
     {{appointment.start_time}}”;
  4. reminder pentru membru cu 24 de ore și cu o oră înainte, pe email și, dacă îl aveți activ, pe SMS
     sau WhatsApp. El și-a lăsat datele și a bifat acordul, deci aici mesajele automate sunt în regulă.

### 4. Workflow „Radar BNI · după 1-2-1”

- **Declanșator**: *Appointment Status* schimbat în *Showed* sau *No Show*, pe același calendar.
- **Showed**: oportunitatea trece la „1-2-1 făcut” și apare o sarcină pentru voi: „Trimite oferta în 48 de ore”.
- **No Show**: o sarcină „Scrie-i în BNI Connect pentru altă oră”. Fără mesaj automat.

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
