# Prompt pentru Claude in Chrome: colectare rapidă (pâlnia, etapa 1)

Pentru cei 1000 de membri. Claude doar citește profilurile din BNI Connect și scoate lista, fără să
verifice site-uri sau rețele: de asta se ocupă scanerul automat. Cel mult 50 de membri pe conversație
și 100 pe zi, ca accesul să arate ca al unui om.

Completează rândul LOT, apoi lipește promptul într-o conversație nouă cu Claude in Chrome, în browserul
în care ești logat în BNI Connect. Blocurile JSON de la final le aduci în sesiunea de lucru, unde sunt
scanate și încărcate în panoul Radar BNI.

```text
Lucrezi pentru mine în BNI Connect, în tab-ul ăsta, unde sunt deja logat. Vreau doar lista de membri, cu datele de firmă din profil. Nu analizezi nimic în afara BNI Connect.

LOT: România, Cluj-Napoca și localitățile din jur, 50 de membri. Sari peste id-urile: [lipește aici id-urile deja colectate, dacă le ai]

## Reguli
1. Doar citești. Nu trimiți mesaje, nu ceri 1-2-1, nu apeși butoane de contact sau de recomandare și nu folosești exportul.
2. Un profil o dată, în același tab, în ritm de om. Dacă apare un captcha, un avertisment sau ești delogat, te oprești și îmi spui.
3. Nu notezi telefoane, emailuri, adrese și nici date personale din „My Bio” (familie, hobby-uri). Doar date despre firmă.

## Pași
1. Caută membri în orașul din LOT, câte o clasificare o dată. Ordinea: auto, sănătate, frumusețe, imobiliare, construcții și amenajări, turism, horeca, educație, fitness, evenimente, comerț, apoi restul.
2. Din profilul fiecăruia notezi: numele, firma, clasificarea exactă, capitolul, orașul firmei, site-ul, paginile firmei pe Facebook, Instagram, TikTok și LinkedIn, ce recomandare caută și ce spune despre afacere (obiective, clienți ideali). Id-ul e numărul din URL-ul profilului.
3. Pui industria după clasificare: auto (service, ITP, vulcanizare, detailing, dealeri, rent-a-car, școli de șoferi), sanatate (clinici, stomatologie, kineto, psihologi, optică, veterinar), frumusete, imobiliare, constructii (și amenajări, instalații, fotovoltaice), turism, horeca, educatie, fitness, evenimente, comert, b2b, servicii_profesionale (contabili, avocați, consultanți), financiar (bănci, leasing, asigurări), it, marketing, altele.
4. Pui rolul: concurent pentru marketing, publicitate, social media, web design, producție video, SEO, agenții digitale, CRM sau automatizări; partener pentru contabili, consultanți, bănci și leasing, asigurări pentru firme, avocați, print și signalistică, IT; client pentru restul. Un partener care ar avea și el nevoie de marketing local e client+partener.
5. Dacă în profil spune o nevoie („caut clienți noi”, „vreau mai multe programări”, „îmi trebuie site”), o notezi ca semnal, cu cuvintele lui.

## Ce îmi dai
După fiecare 10 membri, un bloc de cod JSON cu ei. Fiecare membru e un obiect cu exact câmpurile astea:
{"bni_id":"bni-<număr>","nume":"","firma":"","clasificare":"","industrie":"","rol":"client|partener|client+partener|concurent","tara":"RO","oras":"","capitol":"","link_bni":"https://...","site":"","social":{"facebook":"","instagram":"","tiktok":"","linkedin":""},"rezumat":"ce face firma și ce recomandări caută, 1–2 propoziții","semnale":[{"serviciu":"crm|funnel|video|google|reclame|social","sursa":"profil","text":""}],"limba":"ro","etapa":"colectat","colectat_la":"AAAA-LL-ZZ"}

La final, scrie scurt: câți membri ai colectat pe fiecare industrie, ce clasificări ai terminat și unde ai rămas, ca următoarea conversație să continue de acolo.
```
