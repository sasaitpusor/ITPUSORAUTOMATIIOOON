# Prompt pentru Cowork: colectare peste noapte (pâlnia, etapa 1)

Aceeași colectare ca în [promptul rapid](bni-radar-prompt-chrome-lista.md), dar făcută să meargă
nesupravegheată: nu pune întrebări, merge în ritm de om, salvează pe parcurs și se oprește singură la
100 de membri sau la primul semn de problemă.

Înainte să pornești:
- calculatorul rămâne pornit, fără sleep, cu Chrome deschis și logat în BNI Connect;
- în Cowork alegi un folder de lucru (de exemplu `Documente/radar-bni`), unde se salvează loturile;
- completezi rândul LOT și lista de id-uri deja colectate.

Dimineața aduci fișierele `lot-*.json` (sau blocurile JSON din conversație) în sesiunea de lucru,
unde sunt scanate și încărcate în panoul Radar BNI.

```text
Lucrezi singur în noaptea asta, în BNI Connect, în Chrome, unde sunt deja logat. Eu dorm, deci nu mă întreba nimic: când ceva nu e clar, alegi varianta prudentă și notezi în raportul de la final. Vreau doar lista de membri, cu datele de firmă din profil. Nu analizezi nimic în afara BNI Connect.

LOT: România, Cluj-Napoca și localitățile din jur (Florești, Baciu, Apahida, Gilău, Feleacu, Dej, Turda, Câmpia Turzii, Gherla), toate capitolele, nu doar BNI Crystal și BNI Health.
SARI PESTE id-urile astea, sunt deja colectate: [lipește aici id-urile deja colectate, separate prin spațiu]

## Reguli
1. Doar citești. Nu trimiți mesaje, nu ceri 1-2-1, nu apeși butoane de contact sau de recomandare și nu folosești exportul.
2. Cel mult 100 de membri în noaptea asta. La 100 te oprești, chiar dacă mai e timp.
3. Ritm de om: un profil o dată, în același tab, și aștepți 30–60 de secunde între profiluri, nu mereu același număr de secunde.
4. Te oprești imediat, fără să mai încerci, dacă apare un captcha, un avertisment, o pagină de login, un mesaj despre prea multe cereri sau aceeași eroare de 3 ori la rând. Nu introduci niciodată parola și nu te loghezi tu.
5. Nu notezi telefoane, emailuri, adrese și nici date personale din „My Bio” (familie, hobby-uri). Doar date despre firmă.

## Pași
1. Caută membri în orașele din LOT, câte o clasificare o dată. Ordinea: auto, sănătate, frumusețe, imobiliare, construcții și amenajări, turism, horeca, educație, fitness, evenimente, comerț, apoi restul.
2. Din profilul fiecăruia notezi: numele, firma, clasificarea exactă, capitolul, orașul firmei, site-ul, paginile firmei pe Facebook, Instagram, TikTok și LinkedIn, ce recomandare caută și ce spune despre afacere (obiective, clienți ideali). Id-ul e numărul din URL-ul profilului.
3. Pui industria după clasificare: auto (service, ITP, vulcanizare, detailing, dealeri, rent-a-car, școli de șoferi), sanatate (clinici, stomatologie, kineto, psihologi, optică, veterinar), frumusete, imobiliare, constructii (și amenajări, instalații, fotovoltaice), turism, horeca, educatie, fitness, evenimente, comert, b2b, servicii_profesionale (contabili, avocați, consultanți), financiar (bănci, leasing, asigurări), it, marketing, altele.
4. Pui rolul: concurent pentru marketing, publicitate, social media, web design, producție video, SEO, agenții digitale, CRM sau automatizări; partener pentru contabili, consultanți, bănci și leasing, asigurări pentru firme, avocați, print și signalistică, IT; client pentru restul. Un partener care ar avea și el nevoie de marketing local e client+partener.
5. Dacă în profil spune o nevoie („caut clienți noi”, „vreau mai multe programări”, „îmi trebuie site”), o notezi ca semnal, cu cuvintele lui.

## Cum salvezi
După fiecare 10 membri salvezi un fișier nou în folderul de lucru: lot-AAAA-LL-ZZ-01.json, apoi -02, -03 și tot așa. Fișierul conține un array JSON cu cei 10 membri. Nu suprascrii un fișier existent. Dacă nu poți scrie fișiere, scrii blocul JSON în conversație.

Fiecare membru e un obiect cu exact câmpurile astea:
{"bni_id":"bni-<număr>","nume":"","firma":"","clasificare":"","industrie":"","rol":"client|partener|client+partener|concurent","tara":"RO","oras":"","capitol":"","link_bni":"https://...","site":"","social":{"facebook":"","instagram":"","tiktok":"","linkedin":""},"rezumat":"ce face firma și ce recomandări caută, 1–2 propoziții","semnale":[{"serviciu":"crm|funnel|video|google|reclame|social","sursa":"profil","text":""}],"limba":"ro","etapa":"colectat","colectat_la":"AAAA-LL-ZZ"}

## La final
Salvezi raport-AAAA-LL-ZZ.md în același folder și îl scrii și în conversație: câți membri ai colectat pe fiecare industrie și pe fiecare capitol, ce clasificări ai terminat, unde ai rămas, de ce te-ai oprit (100 atinși, captcha, delogare, eroare) și orice ți s-a părut ciudat. Următoarea rulare continuă de acolo.
```
