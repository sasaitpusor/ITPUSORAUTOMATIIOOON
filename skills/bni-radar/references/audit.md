# Auditul în detaliu (primii 50)

Scanarea scurtă (`scripts/scan.mjs`) trece prin toți membrii. Auditul e pentru cei care
merită o oră de muncă: primii 50 după scor, cu rol `client` sau `client+partener`, sau membrii pe care
îi numește utilizatorul. Din audit ies două rapoarte din aceleași fapte: unul pentru membru, pe care
i-l dați la 1-2-1, și unul intern, pentru cine merge la întâlnire.

## Cum alegi lista

1. Citește colecția (vezi `baza.md`). Ia membrii cu `etapa` „analizat”, fără `audit`, care nu au
   `status` „nepotrivit” sau „client”.
2. Ordonează după `scor`; la egalitate, întâi cei din capitolul celui care semnează, apoi industriile
   cu portofoliu (auto, turism).
3. Arată utilizatorului lista în chat (scor, firmă, motiv) și pornește auditul în grupuri de câte 5.

## Ce verifici, pe canale

Lucrezi doar cu ce e public și doar cu paginile firmei. Nu completezi formulare, nu scrii pe chat,
nu dai like și nu urmărești conturi: orice acțiune de felul ăsta îl contactează pe om în numele vostru.

| Canal | Ce notezi | Unde |
|---|---|---|
| `google` | nota, numărul de recenzii, câte din ultimele 10 au răspuns, câte poze și cât de recente, programul, categoria, postări în ultimele 3 luni; nota și recenziile primilor 3 concurenți la „serviciu + oraș” | Google Maps |
| `site` | ce dă scanarea (viteză, formular, pixeli, https) plus ce vezi pe telefon: se vede din primul ecran ce oferă și cum ceri o programare? oferta e clară? are dovezi (recenzii, înainte/după)? | site, PageSpeed |
| `social` | pe Facebook, Instagram și TikTok: urmăritori, data ultimei postări, postări în ultimele 30 de zile, câte video în ultimele 90, dacă răspunde la comentarii, linkul din bio | rețelele firmei |
| `video` | ce fel de video are, cât de des, dacă e filmat cu grijă sau doar din mână, dacă are subtitrări și un îndemn clar | rețele, reclame |
| `reclame` | câte reclame active, de când rulează cea mai veche, formatele (video, imagine, carusel), unde trimit: domeniul scris sub fiecare reclamă (de exemplu OFERTA.EXEMPLU.RO), formular Meta, WhatsApp, Messenger | Meta Ad Library, Google Ads Transparency Center |
| funnel | pagina pe care aterizează reclamele, parcursă cu `scripts/funnel.mjs`: pixeli și evenimente, butoane, pașii formularului, plata, ce urmează după, cronometre, confidențialitate, certificat, greutate | destinația reclamelor |
| `automatizare` | cum ajunge o cerere la ei și ce se întâmplă după: formular, programare online, chat, confirmare, remindere | site, funnel, reclame |
| presă | articole despre firmă din ultimii 2 ani: titlul, publicația, data, linkul; cel mult 5 | căutare Google și Google News |
| date firmă | CUI, anul înființării, CAEN, cifra de afaceri și profitul pe ultimul an, angajați, câte firme legate | `scripts/firma.mjs <CUI>` (bilanțul public ANAF; CUI-ul e de obicei în subsolul site-ului sau în politica de confidențialitate); firmele legate, din aplicația de date despre firme, într-un tab deschis de utilizator |

## Ce se vede de unde

Dintr-o sesiune din cloud (terminal fără cont Google sau Facebook) merg site-ul, `funnel.mjs`,
`firma.mjs` și căutarea de presă. Google Maps arată acolo doar vederea limitată: nota, categoria,
programul și linkurile din fișă, dar nu numărul de recenzii, pozele sau postările. Meta Ad Library
nu întoarce reclamele. Pe acestea le aduce Claude in Chrome sau Cowork, în browserul utilizatorului,
cu promptul `docs/bni-radar-prompt-chrome-audit.md`, iar până atunci rămân `neverificat`. Nu accepta
cookie-urile Google în locul utilizatorului ca să vezi mai mult.

## Funnelul din reclame

Reclamele nu duc mereu pe site-ul principal. Des trimit pe o pagină de ofertă separată, uneori pe alt
domeniu, cu pixelul și plata acolo. De aceea măsurarea reclamelor se judecă doar pe pagina unde
aterizează reclamele, niciodată doar pe site-ul principal.

Măsurarea care pornește doar după acordul pentru cookie-uri contează ca măsurare. Nu accepta cookie-urile
ca s-o vezi: `scan.mjs` și `funnel.mjs` citesc codul paginii și containerele Tag Manager și o găsesc
fără acord. Scrie „n-are pixel” doar când starea e `lipsa`.

1. Din Meta Ad Library notezi, la fiecare reclamă activă, domeniul scris sub ea și dacă e formular Meta.
   Le pui în `fapte.ads.destinatii`, cu câte reclame are fiecare.
2. Rulezi `node scripts/funnel.mjs <destinație> <site principal>`. Scriptul parcurge pagina ca un
   vizitator pe telefon, apasă butoanele principale fără să trimită nimic, citește din codul paginii
   pașii de după formular și verifică certificatul pe domeniul de bază. În mediul cloud, domeniile
   trebuie permise în rețea; altfel îl rulezi pe calculatorul tău.
3. Ce scoate scriptul intră în `fapte.funnel`. Ce n-ai văzut (destinația necunoscută, pagina blocată,
   reclame doar cu formular Meta) rămâne `neverificat` și nu ajunge problemă în raport.

Nu lași date de test în formular și nu plătești, nici măcar un avans mic: lead-ul ajunge în lista
membrului, îi strică cifrele și îl contactezi fără să știe. Ce se întâmplă după formular (email,
SMS, apel) afli de la membru, la 1-2-1.

În raportul pentru membru scrii doar ce vede orice vizitator: textele paginii, pașii, ce se întâmplă
la reîncărcare, linkurile, certificatul. Numele funcțiilor din cod, tabelele în care ajung datele și
ID-urile pixelilor rămân în fișa internă.

**Date despre firmă.** Aplicația de date o deschide utilizatorul, logat, într-un tab nou. Tu doar
citești pagina firmei. Nu te loghezi tu și nu exporți. Salvezi doar date despre firmă. Despre asociați
și administratori nu notezi CNP, adrese, cote sau alte firme ale lor ca persoane. Notezi doar câte
firme legate are firma și cum se numesc ele.

**Presă.** Doar articole despre afacere: o deschidere, un premiu, o investiție, un interviu despre
firmă. Nimic despre viața personală a membrului, procese sau datorii personale.

**Raportul se scrie în limba membrului** (`limba`: `ro`, `es`, `en`); titlurile secțiunilor le pune panoul.

**Ce nu se poate verifica** (cont privat, profil Google negăsit, aplicația de date închisă) are
starea `neverificat` și nu intră în raportul pentru client ca problemă.

## Reevaluezi nevoile

Cu faptele noi, refaci nivelurile după `nevoi.md`, pe toate cele șase servicii, și recalculezi scorul.
Dacă auditul contrazice un semnal vechi (de exemplu „nu are formular”, dar pagina de contact are),
scoți semnalul greșit, pui în locul lui ce ai văzut și scrii corecția în `audit.corectii`. Echipa
trebuie să vadă de ce s-a schimbat scorul.

## Documentul `audit`

Îl scrii în documentul membrului, cu `merge`, împreună cu câmpurile reevaluate (`semnale`, `nevoi`,
`scor`, `scor_detaliu`, `motiv`, `serviciu_principal`), plus `date_firma` și `etapa: "audit"`.

```json
{
  "audit": {
    "la": "AAAA-LL-ZZ",
    "titlu": "Numele de marcă, cum îl știu clienții (de exemplu „Grădini Cluj”); gol = numele firmei din BNI",
    "semnat": "Nume Prenume, BNI Capitol",
    "verificat": ["site", "google", "social", "ads", "presa", "firma"],
    "canale": {
      "google":       {"stare": "bine|mediu|slab|lipsa|neverificat", "nota": "o propoziție cu dovada"},
      "site":         {"stare": "...", "nota": "..."},
      "social":       {"stare": "...", "nota": "..."},
      "video":        {"stare": "...", "nota": "..."},
      "reclame":      {"stare": "...", "nota": "..."},
      "automatizare": {"stare": "...", "nota": "..."}
    },
    "rezumat": "2–3 propoziții pentru membru",
    "bine":      [{"titlu": "", "dovada": ""}],
    "probleme":  [{"titlu": "", "dovada": "", "de_ce": ""}],
    "propuneri": [{"pas": "", "ce_schimba": "", "serviciu": "crm|funnel|video|google|reclame|social"}],
    "exemplu": "",
    "pas_urmator": "",
    "intern": {
      "pachet": ["crm", "reclame"],
      "argumente": ["", "", ""],
      "obiectii": [{"obiectie": "", "raspuns": ""}],
      "riscuri": [""],
      "urmatorul_pas": ""
    },
    "fapte": {"google": {}, "social": {}, "ads": {"destinatii": [{"domeniu": "", "reclame": null}]}, "site": {},
              "funnel": {"url": "", "pasi": [""], "pixeli": null, "evenimente": [], "plata": "", "dupa_plata": "",
                         "confidentialitate": "", "cookie": null, "cronometru_reporneste": null, "certificat": [""],
                         "greutate_mb": null, "sursa": "funnel.mjs, AAAA-LL-ZZ"}},
    "presa": [{"titlu": "", "sursa": "", "data": "AAAA-LL", "link": "https://..."}],
    "corectii": [""]
  },
  "date_firma": {"cui": "", "an_infiintare": null, "caen": "", "cifra_afaceri": null, "profit": null,
                 "angajati": null, "an_date": null, "firme_legate": null, "sursa": "", "la": "AAAA-LL-ZZ"}
}
```

`stare` înseamnă: `bine` (nimic important de schimbat), `mediu` (merge, dar pierde ceva concret),
`slab` (pierde clienți vizibil), `lipsa` (canalul nu există), `neverificat`. Cifrele din `date_firma`
sunt în lei, ca numere, fără text.

## Raportul pentru membru („Audit de prezență online”)

Îl citește un antreprenor care nu v-a cerut nimic. Trebuie să-i fie util chiar dacă nu cumpără
nimic, altfel ajunge la coș și strică relația din capitol.

- **`rezumat`**: 2–3 propoziții. Întâi ce face bine, apoi unde pierde clienți. Pe tu sau pe dumneavoastră,
  cum vorbește membrul în profil. În BNI România, de obicei pe tu.
- **`bine`**: 2–4 lucruri reale, fiecare cu dovada. Nu complimente generale.
- **`probleme`**: 3–5, ordonate după cât îl costă. Fiecare are dovada (ce, unde, data verificării) și
  `de_ce`: ce pierde concret (cereri, oameni care nu revin, bani pe reclame care nu se pot măsura).
  Fără termeni tehnici nelămuriți: „pixel Meta” se explică într-o paranteză.
- **`propuneri`**: exact 3 pași, în ordinea în care i-ai face, fiecare legat de un serviciu de-al nostru.
  Fără prețuri. Fără promisiuni în cifre („+30% clienți”). Spui ce se schimbă, nu cât.
- **`exemplu`**: doar dacă avem portofoliu în industria lui (`oferta.md`), într-o propoziție. Altfel gol.
- **`pas_urmator`**: o propoziție de încheiere, cu invitația la un 1-2-1. Dacă e gol, panoul pune una
  standard în limba membrului. `semnat` e numele și capitolul celui care dă raportul; dacă nu-l știi,
  pui „[numele tău], BNI capitol”, iar panoul cere numele înainte de descărcare.
- Fără nume de concurenți: „primii 3 studiouri de la «EMS Cluj» pe Google au între 80 și 200 de
  recenzii”, nu numele lor.
- Fără nimic din câmpurile interne: scor, rol, pachet, obiecții.
- Fiecare dovadă se poate verifica în 30 de secunde. Ce n-ai verificat nu apare.

## Fișa internă

Pentru cine merge la 1-2-1. E scurtă: trebuie citită în parcare, în 3 minute.

- **`pachet`**: serviciile pe care le propui, în ordinea în care le vinzi. De obicei unul care rezolvă
  problema cea mai scumpă, apoi lanțul.
- **`argumente`**: 3 fraze pe care le poți spune la masă, fiecare sprijinită pe o dovadă din audit.
- **`obiectii`**: 2–3 obiecții probabile („am deja pe cineva”, „nu am buget”, „fac singur pe Instagram”),
  fiecare cu un răspuns scurt, fără presiune.
- **`riscuri`**: ce ar putea strica discuția. De exemplu un concurent de-al nostru în același capitol,
  o relație existentă cu o agenție sau o firmă mică după cifra de afaceri.
- **`urmatorul_pas`**: ce ceri la finalul întâlnirii (de exemplu acces la Meta Business Manager pentru o
  analiză gratuită a reclamelor, sau o a doua întâlnire cu oferta).

Mărimea din `date_firma` intră și în scor: vezi „Mărimea” în `nevoi.md`.

## Mesajul de 1-2-1 după audit

Rescrie `mesaj_121` ca să pomenească auditul ca pe un dar, nu ca pe o vânzare: „Am pregătit un
audit scurt al prezenței XbodY online, cu ce merge bine și trei lucruri pe care le-aș schimba. Ți-l
aduc la un 1-2-1?”. Restul regulilor din `nevoi.md` rămân.

Când membrul are pagina personală (`pagina.url`, vezi pasul 5d din `SKILL.md`), linkul intră în mesaj:
„L-am pus aici: <link>. Dacă vrei să-l discutăm, îți alegi direct o oră pentru un 1-2-1, la finalul
paginii.”
