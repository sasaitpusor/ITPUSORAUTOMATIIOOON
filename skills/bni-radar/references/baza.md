# Baza „Radar BNI”

- Artifact (slug): `0ea5a09e-9ca1-4993-a97d-0617f65b68ea`
- Panoul, pentru linkul din raport: https://claude.ai/artifact/2ouNa8MRL2JYEt6ZrwR7uB
- Colecția: `membri`, un document pe membru, cu calea `membri/<bni_id>`.
- Unelte: `db_list`, `db_get`, `db_write` (de la conectorul de artifacte). Dacă nu le vezi în lista ta,
  caută-le după nume înainte să treci la CSV.

## Documentul unui membru

| Câmp | Tip | Ce conține |
|---|---|---|
| `bni_id` | text | ca în cale, de exemplu `bni-123456` |
| `nume` | text | numele membrului |
| `firma` | text | numele firmei |
| `clasificare` | text | exact cum apare în BNI Connect |
| `industrie` | text | o cheie din `oferta.md` |
| `tara` | text | codul țării: `RO`, `ES`, `GB`, `IE`, `US`… |
| `oras` | text | localitatea firmei (de exemplu „Florești”), nu orașul capitolului |
| `capitol` | text | doar numele capitolului, de exemplu „BNI Crystal” |
| `link_bni` | text | linkul profilului în BNI Connect (începe cu https://) |
| `site` | text | adresa site-ului cum funcționează ea, cu `https://` sau `http://`, ori gol |
| `social` | obiect | `facebook`, `instagram`, `tiktok`, `linkedin`: doar paginile firmei, sau gol |
| `google` | obiect | `rating` (număr sau null), `recenzii` (număr sau null), `link` (text) |
| `reclame_active` | adevărat / fals / null | din Meta Ad Library; null dacă n-ai verificat |
| `rezumat` | text | ce face firma, 1–2 propoziții, cu cuvintele tale |
| `semnale` | listă | fiecare `{serviciu, sursa, text}`; `sursa` e `profil`, `site`, `google`, `social`, `ads`, `presa` sau `firma` |
| `nevoi` | obiect | `crm`, `funnel`, `video`, `google`, `reclame`, `social`: fiecare 0–3 (membrii vechi pot să nu aibă `social`) |
| `serviciu_principal` | text | cheia serviciului cu nivelul cel mai mare |
| `rol` | text | `client`, `partener`, `client+partener` sau `concurent` |
| `potential_partener` | număr | 0–3 |
| `scor` | număr | 0–100 |
| `scor_detaliu` | obiect | `nevoie`, `portofoliu`, `acces`, `marime` |
| `motiv` | text | o propoziție cu dovada principală |
| `portofoliu` | text | ce putem arăta, sau „de construit” |
| `mesaj_121` | text | ciorna de mesaj; gol pentru concurenți |
| `limba` | text | `ro`, `es` sau `en` |
| `etapa` | text | `colectat` (doar din BNI Connect), `analizat` (scanare scurtă și scor), `propunere` (propunere scurtă, locurile 51–150) sau `audit` (audit în detaliu, cu rapoarte) |
| `status` | text | doar la creare: `nou`. După aceea îl schimbă echipa din panou (`de contactat`, `trimis` după ce a plecat linkul, `1-2-1 cerut`…) |
| `note` | text | doar la creare: gol. După aceea îl scrie echipa |
| `colectat_la`, `analizat_la` | text | data, `AAAA-LL-ZZ` |
| `scan` | obiect | rezumatul scanării automate, vezi mai jos |
| `audit` | obiect | auditul în detaliu și cele două rapoarte, vezi `audit.md` |
| `propunere` | obiect | propunerea scurtă pentru membru, vezi `propunere.md` |
| `pagina` | obiect | pagina personală: `url`, `slug`, `tip` (`audit` sau `propunere`), `la`; o scrie `scripts/pagina.mjs` |
| `ghl` | obiect | programarea din GoHighLevel: `programare` (data și ora), `stare` (confirmed, showed, noshow, cancelled), `contact` și `calendar` (id-urile din GoHighLevel), `actualizat`; o scrie `scripts/ghl.mjs programari`. Fără nume, telefon sau email |
| `date_firma` | obiect | date publice despre firmă, din audit, vezi `audit.md` |

La etapa `colectat` completezi ce ai din BNI Connect; restul câmpurilor lipsesc până la analiză.

**`scan`** e scurt, ca baza să rămână ușoară la 1000 de membri. Scanerul îl dă gata făcut, în câmpul
`scan_baza` al fiecărui membru din fișierul lui:

```json
{"la": "AAAA-LL-ZZ",
 "site": {"stare": "ok|eroare_http|nescanat", "https": true, "telefon_mobil": true, "formular": true,
          "programare": ["calendly"], "whatsapp": true, "pixel_meta": false, "ga4": false, "gtm": false,
          "google_ads": false, "banner_cookie": true,
          "constructor": "WordPress", "an_subsol": 2021, "blog": true},
 "pagespeed": {"performanta": 54, "seo": 92, "lcp_s": 4.1},
 "google": {"rating": 4.8, "recenzii": 61, "potrivire": "site|nume|nesigur", "link": "https://maps.google.com/?cid=..."}}
```

`telefon_mobil` vine din `viewport`, iar `formular` e adevărat dacă pagina principală sau cea de
contact au formular. Ce a dat eroare lipsește din obiect. Captura de ecran a site-ului nu intră în
bază. Dacă `google.potrivire` e `site` sau `nume`, copiezi nota și recenziile și în câmpul `google`
al membrului; la `nesigur` le lași cum erau.

**Id-ul de rezervă**, când nu ai un număr din URL: `bni-` + numele și firma, cu litere mici, fără
diacritice, cu cratime în loc de spații (de exemplu `bni-ana-pop-clinica-dentara-sorriso`).

## Cum scrii

1. **La începutul rulării** citești ce există: `db_list` pe colecția `membri`, cu `limit` 1000, și
   treci prin toate paginile cu `cursor`. Păstrezi pentru fiecare id versiunea lui (`version`).
2. **Membru nou** (id-ul nu e în bază): operația `set`, fără `ifVersion`, cu tot documentul, inclusiv
   `status: "nou"` și `note: ""`. Excepție: un membru exclus din outreach intră direct cu `status`
   „client” (e deja client) sau „nepotrivit” (staff BNI, exclus de utilizator) și cu motivul în `note`.
   Cine e exclus pe nume scrie în `content/exports/excluderi.json` (ignorat de git); membrii cu
   `staff_bni: true` sunt „nepotrivit” cu `note` „Staff BNI (<rol>): fără outreach”, până spune
   utilizatorul altfel. Echipa poate schimba statusul din panou.
3. **Membru existent**: operația `merge`, cu `ifVersion` egal cu ultima versiune pe care o știi, și
   doar cu câmpurile analizei. Nu trimiți `status` și nici `note`: sunt ale echipei.
4. Fiecare scriere întoarce versiunea nouă a documentului; o folosești la următoarea scriere pe
   același document (de exemplu când treci de la `colectat` la `analizat`).
5. Scrii câte 5–10 membri într-un singur apel `db_write` (maximum 50 de operații). Un singur apel o
   dată; după un apel mare aștepți 2 secunde.
6. Dacă un apel e refuzat pentru că versiunea s-a schimbat (cineva a modificat statusul din panou),
   citești documentul cu `db_get`, iei versiunea nouă și refaci `merge`-ul doar cu câmpurile analizei.

**După scanarea automată**, pentru fiecare membru din fișierul scanerului: `merge` cu `scan`, cu
semnalele noi adăugate la cele vechi (fără dubluri), cu nevoile reevaluate de tine și cu scorul
recalculat. Scorul preliminar al scanerului (`prescor`) nu se scrie în bază: e doar pentru ordine.

Textele pe care le scrii trebuie să fie text simplu, fără HTML. Linkurile din `link_bni`, `social` și
`google.link` încep cu https://. La `site` păstrezi `http://` dacă site-ul chiar nu are https: e un semnal,
iar panoul îl arată ca text.

## Rezerva: CSV

Dacă nu ai acces la bază, scrii `radar-bni-AAAA-LL-ZZ.csv` în folderul de lucru, cu aceleași câmpuri
drept coloane. Obiectele le scrii ca JSON într-o celulă, listele de semnale ca text despărțit cu „ | ”.
Îi spui utilizatorului unde e fișierul și că îl poți încărca în bază mai târziu.
