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
| `semnale` | listă | fiecare `{serviciu, sursa, text}`; `sursa` e `profil`, `site`, `google`, `social` sau `ads` |
| `nevoi` | obiect | `crm`, `funnel`, `video`, `google`, `reclame`: fiecare 0–3 |
| `serviciu_principal` | text | cheia serviciului cu nivelul cel mai mare |
| `rol` | text | `client`, `partener`, `client+partener` sau `concurent` |
| `potential_partener` | număr | 0–3 |
| `scor` | număr | 0–100 |
| `scor_detaliu` | obiect | `nevoie`, `portofoliu`, `acces`, `marime` |
| `motiv` | text | o propoziție cu dovada principală |
| `portofoliu` | text | ce putem arăta, sau „de construit” |
| `mesaj_121` | text | ciorna de mesaj; gol pentru concurenți |
| `limba` | text | `ro`, `es` sau `en` |
| `etapa` | text | `colectat` sau `analizat` |
| `status` | text | doar la creare: `nou`. După aceea îl schimbă echipa din panou |
| `note` | text | doar la creare: gol. După aceea îl scrie echipa |
| `colectat_la`, `analizat_la` | text | data, `AAAA-LL-ZZ` |

La etapa `colectat` completezi ce ai din BNI Connect; restul câmpurilor lipsesc până la analiză.

**Id-ul de rezervă**, când nu ai un număr din URL: `bni-` + numele și firma, cu litere mici, fără
diacritice, cu cratime în loc de spații (de exemplu `bni-ana-pop-clinica-dentara-sorriso`).

## Cum scrii

1. **La începutul rulării** citești ce există: `db_list` pe colecția `membri`, cu `limit` 1000, și
   treci prin toate paginile cu `cursor`. Păstrezi pentru fiecare id versiunea lui (`version`).
2. **Membru nou** (id-ul nu e în bază): operația `set`, fără `ifVersion`, cu tot documentul, inclusiv
   `status: "nou"` și `note: ""`.
3. **Membru existent**: operația `merge`, cu `ifVersion` egal cu ultima versiune pe care o știi, și
   doar cu câmpurile analizei. Nu trimiți `status` și nici `note`: sunt ale echipei.
4. Fiecare scriere întoarce versiunea nouă a documentului; o folosești la următoarea scriere pe
   același document (de exemplu când treci de la `colectat` la `analizat`).
5. Scrii câte 5–10 membri într-un singur apel `db_write` (maximum 50 de operații). Un singur apel o
   dată; după un apel mare aștepți 2 secunde.
6. Dacă un apel e refuzat pentru că versiunea s-a schimbat (cineva a modificat statusul din panou),
   citești documentul cu `db_get`, iei versiunea nouă și refaci `merge`-ul doar cu câmpurile analizei.

Textele pe care le scrii trebuie să fie text simplu, fără HTML. Linkurile din `link_bni`, `social` și
`google.link` încep cu https://. La `site` păstrezi `http://` dacă site-ul chiar nu are https: e un semnal,
iar panoul îl arată ca text.

## Rezerva: CSV

Dacă nu ai acces la bază, scrii `radar-bni-AAAA-LL-ZZ.csv` în folderul de lucru, cu aceleași câmpuri
drept coloane. Obiectele le scrii ca JSON într-o celulă, listele de semnale ca text despărțit cu „ | ”.
Îi spui utilizatorului unde e fișierul și că îl poți încărca în bază mai târziu.
