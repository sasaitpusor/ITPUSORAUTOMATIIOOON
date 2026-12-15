# Propunerea scurtă (locurile 51–150)

Auditul complet costă o oră pe membru și îl fac doar primii 50. Următorii 100 primesc o propunere
scurtă: „Trei idei pentru prezența online”, scrisă din ce se vede pe site în 10 minute, cu dovezi pe care
membrul le poate verifica singur. E tot un dar, nu o ofertă: trebuie să-i fie util chiar dacă nu cumpără.

## Cum alegi lista

Membrii cu `etapa` „analizat” sau „colectat” (scanați), cu rol `client` sau `client+partener`, fără
`audit` și fără `propunere`, fără `status` „nepotrivit” sau „client”. Îi ordonezi după `scor` (sau după
`prescor`-ul scanerului dacă nu sunt încă analizați) și iei locurile 51–150. Dacă un membru din listă iese
cu scorul printre primii 50 după analiză, îl muți la audit și îi spui utilizatorului.

## Faptele

```bash
node scripts/fapte.mjs content/exports/scan-AAAA-LL-ZZ.json --id bni-1,bni-2,bni-3
```

Scriptul parcurge site-ul în browser, pe telefon, apasă butoanele principale fără să trimită nimic și
scrie un fișier mic pe membru: titlul și titlurile paginii, descrierea pentru Google, anul din subsol,
greutatea, formularele (pe pagina principală și la contact), programarea online, WhatsApp, dacă telefonul
se poate apăsa, ce măsurare se încarcă de fapt (pixel Meta, Google Analytics, Tag Manager, Google Ads),
politica de confidențialitate, certificatul, CUI-ul găsit pe site și cifrele din bilanțul ANAF.

Apoi te uiți tu pe site, pe telefon, 5 minute: primul ecran, butonul principal, pagina de contact și
pagina de prețuri sau de ofertă, dacă există. Scriptul nu vede tot. Formularele care se deschid dintr-un
buton de pe altă pagină decât cea principală (de exemplu „Cere oferta” de pe pagina de prețuri) și
paginile de contact cu adrese fără cuvântul „contact” (de exemplu `?page_id=84`) le găsești doar tu.
Linkurile din bannerul de cookie-uri și din subsol merită un clic: duc uneori pe adrese de test.

Google Maps, rețelele și Meta Ad Library nu intră în propunerea scurtă. Din cloud nu se văd, iar
propunerea rămâne la ce poate verifica membrul pe site-ul lui. Le treci în semnale cu „neverificat: ”.

## Documentul `propunere`

Îl scrii cu `merge`, împreună cu analiza membrului (`semnale`, `nevoi`, `scor`, `scor_detaliu`, `motiv`,
`serviciu_principal`, `mesaj_121`, `scan`, `date_firma` dacă ai CUI-ul) și `etapa: "propunere"`.

```json
{
  "propunere": {
    "la": "AAAA-LL-ZZ",
    "titlu": "numele de marcă, cum îl știu clienții",
    "semnat": "Nume, BNI Capitol · Romicat Marketing",
    "verificat": ["site", "firma"],
    "rezumat": "2 propoziții: ce merge bine, apoi unde se pierd clienți",
    "bine": [{"titlu": "", "dovada": ""}],
    "probleme": [{"titlu": "", "dovada": "", "de_ce": ""}],
    "propuneri": [{"pas": "", "ce_schimba": "", "serviciu": "crm|funnel|video|google|reclame|social"}],
    "pas_urmator": ""
  }
}
```

- **`bine`**: 1–2 lucruri reale, fiecare cu dovada. Merită căutate: un calculator de preț, servicii
  explicate pe domenii, datele firmei la vedere, un site în mai multe limbi.
- **`probleme`**: exact 3, ordonate după cât îl costă, fiecare cu dovada (ce, unde, data) și `de_ce`.
  Cele mai bune sunt cele pe care membrul le vede în 30 de secunde de pe telefon: un titlu „ARHIVE” pe
  prima pagină, un formular de ofertă care cere doar nume și email, un link care duce pe o adresă care
  nu mai există.
- **`propuneri`**: exact 3 pași, câte unul pentru fiecare problemă, fiecare legat de un serviciu de-al nostru.
- **`pas_urmator`**: invitația la 1-2-1, legată de problema cea mai scumpă.
- Fără canale cu bife (`canale`): într-o propunere scurtă ar ieși mai mult „neverificat” decât fapte.

Restul regulilor sunt cele din `audit.md` pentru raportul membrului: fără prețuri, fără promisiuni în
cifre, fără nume de concurenți, fără nimic intern (scor, cifra de afaceri, ID-uri de pixeli), fără termeni
tehnici neexplicați. Ce n-ai văzut nu apare.

## În panou și pe pagina personală

Panoul arată la membru butonul „Propunere pentru membru” (fără fișă internă: motivul și scorul sunt deja
în detaliul membrului). `scripts/pagina.mjs` face și pentru propunerea scurtă pagina personală cu
calendarul, ca la audit; vezi `docs/bni-radar-ghl.md`.

## Mesajul de 1-2-1

Ca la audit, propunerea e pomenită ca un dar: „Am trecut prin site și am notat trei idei care cred că
ți-ar aduce mai multe cereri. Ți le arăt la un 1-2-1?”. După ce pagina e urcată, pui linkul în mesaj.
