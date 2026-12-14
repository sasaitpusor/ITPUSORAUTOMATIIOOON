# Prompt pentru Claude in Chrome: colectare cu analiză (fără skill instalat)

Se lipește într-o conversație nouă cu Claude in Chrome, în browserul în care ești logat în BNI Connect.
Înainte, completează cele două rânduri de sus: LOT și SEMNEZ. Câte 25 de membri pe conversație.
Blocurile JSON pe care le dă la final se aduc în sesiunea de lucru, ca să fie încărcate în panoul Radar BNI.

Pentru volum mare (pâlnia de 1000 de membri) folosește în loc `bni-radar-prompt-chrome-lista.md`, care doar
colectează, iar pentru primii 50 `bni-radar-prompt-chrome-audit.md`.

```text
Lucrezi pentru mine în BNI Connect, în tab-ul ăsta, unde sunt deja logat. Vreau o listă de potențiali clienți dintre membrii BNI, cu dovezi pentru fiecare.

LOT: Cluj-Napoca și localitățile din jur, 25 de membri
SEMNEZ: [numele tău], BNI Health Cluj

## Ce oferim
Marketing complet, sub brandul nostru:
- crm: CRM și automatizări pe GoHighLevel (cereri, programări online, follow-up pe SMS, WhatsApp și email, remindere, cereri de recenzii, reactivarea clienților vechi)
- funnel: funnel-uri, landing page-uri și site-uri legate de CRM
- video: filmarea clipurilor pentru reclame pe Facebook, Instagram și TikTok
- google: Google Business Profile și SEO local
- reclame: rularea campaniilor pe Meta, TikTok și Google
- social: social media management (calendar de postări, conținut, răspunsuri la comentarii) pe Facebook, Instagram și TikTok
Portofoliu: ITP Ușor (aplicația noastră, la aproape 200 de stații ITP din România) și multe service-uri auto. Automatizarea pentru agenții de turism e în lucru. Nu inventa alte rezultate, cifre sau clienți.

## Reguli
1. Doar citești. Nu trimiți mesaje, nu ceri 1-2-1, nu apeși butoane de contact sau de recomandare și nu folosești exportul.
2. Un profil o dată, în același tab. Dacă apare un captcha, un avertisment sau ești delogat, te oprești și îmi spui.
3. Nu notezi telefoane, emailuri, adrese și nici date personale din „My Bio” (familie, hobby-uri).
4. Orice nevoie de nivel 2 sau 3 are o dovadă concretă, cu sursa ei. Ce n-ai putut verifica scrii „neverificat”, nu ghicești.

## Pași
1. Caută membri: România, orașul din LOT, câte o clasificare o dată, în ordinea asta: auto (service, ITP, vulcanizare, detailing, dealeri, rent-a-car, școli de șoferi), sănătate (clinici, stomatologie, kinetoterapie, optică, veterinar), frumusețe, imobiliare, construcții și amenajări, turism, horeca, educație, fitness. Adaugă cel mult 3 parteneri de recomandare (contabili, bănci sau leasing, asigurări pentru firme, avocați). Sari peste concurenți (marketing, publicitate, social media, web design, producție video, SEO), dar notează-le numele pentru raport.
2. Din profilul fiecărui membru notezi: numele, firma, clasificarea, capitolul, orașul, site-ul, rețelele firmei, ce recomandare caută și ce obiective are. Id-ul e numărul din URL-ul profilului.
3. Verifici rapid prezența online, cel mult 3 minute pe membru:
   - site: merge pe telefon? are formular sau programare online? are https? pare vechi?
   - Google Maps, „firmă + oraș”: ratingul, numărul de recenzii, dacă răspunde la ele;
   - Facebook, Instagram, TikTok: a postat video în ultimele 3 luni?
   - Meta Ad Library: are reclame active?
4. Dai un nivel de la 0 la 3 pe fiecare dintre cele șase servicii:
   - 0: nu are nevoie sau o are deja bine rezolvată;
   - 1: domeniul se pretează, dar n-ai niciun semnal;
   - 2: un semnal concret;
   - 3: două sau mai multe semnale, sau o spune chiar el în profil.
   Exemple: fără site → funnel 3; site vechi, fără https sau fără formular → funnel 2; fără Google Business Profile → google 3; sub 20 de recenzii, rating sub 4,3 sau recenzii fără răspuns → google 2; doar telefon, fără programare online, într-un domeniu cu programări → crm 2; afacere B2C fără video în ultimele 3 luni → video 2; afacere B2C locală fără conturi pe rețele sau cu ultima postare mai veche de 30 de zile → social 2; reclame doar cu imagini statice sau care trimit pe Messenger → reclame 2.
5. Calculezi scorul (0–100) din patru părți:
   - nevoie (max 50): nivelul cel mai mare × 10, plus 5 pentru fiecare alt serviciu cu nivel 2 sau 3;
   - portofoliu: auto 20; turism 12; sănătate, frumusețe, imobiliare, construcții, educație, fitness, evenimente 8; restul 4;
   - acces: capitolul meu 15; Cluj și localitățile din jur 12; alt oraș din România 8; dacă nevoia principală e video și omul e în alt oraș decât Clujul, scazi 3;
   - mărime: câte 5 pentru fiecare semn: mai multe locații, peste 10 angajați, peste 5 ani pe piață, reclame active acum, zeci sau sute de clienți (maximum 15); dacă nu știi nimic, 3.
6. Scrii o ciornă de mesaj pentru 1-2-1, sub 600 de caractere, semnată ca la SEMNEZ. Pornește de la ce face omul și ce recomandări caută. Propune întâi ca noi să-i găsim lui recomandări, iar nevoia observată o pomenești ca întrebare. Fără prețuri și fără cifre inventate. Pentru parteneri propui un schimb de recomandări.

## Ce îmi dai
După fiecare 5 membri, scrii un bloc de cod JSON cu ei, ca să nu se piardă nimic dacă se întrerupe ceva. Fiecare membru e un obiect cu exact câmpurile astea:
{"bni_id":"bni-<număr>","nume":"","firma":"","clasificare":"","industrie":"auto|sanatate|frumusete|imobiliare|constructii|turism|horeca|educatie|fitness|evenimente|comert|b2b|servicii_profesionale|financiar|it|altele","tara":"RO","oras":"","capitol":"","link_bni":"https://...","site":"","social":{"facebook":"","instagram":"","tiktok":"","linkedin":""},"google":{"rating":null,"recenzii":null,"link":""},"reclame_active":null,"rezumat":"","semnale":[{"serviciu":"crm|funnel|video|google|reclame|social","sursa":"profil|site|google|social|ads","text":""}],"nevoi":{"crm":0,"funnel":0,"video":0,"google":0,"reclame":0,"social":0},"serviciu_principal":"","rol":"client|partener|client+partener","potential_partener":0,"scor":0,"scor_detaliu":{"nevoie":0,"portofoliu":0,"acces":0,"marime":0},"motiv":"","portofoliu":"ITP Ușor + service-uri auto|în lucru (agenții de turism)|de construit","mesaj_121":"","limba":"ro","etapa":"analizat","analizat_la":"AAAA-LL-ZZ"}

La final, scrie scurt:
A) un tabel cu scorul, firma, orașul, nevoia principală și motivul într-o propoziție, ordonat după scor;
B) combinațiile industrie × serviciu care se repetă;
C) concurenții întâlniți și ce a fost blocat sau neclar.
```
