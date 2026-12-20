# Prompt pentru Cowork: colectare peste noapte (pâlnia, etapa 1)

Aceeași colectare ca în [promptul rapid](bni-radar-prompt-chrome-lista.md), dar făcută să meargă
nesupravegheată: nu pune întrebări, merge în ritm de om, salvează pe parcurs și se oprește singură la
100 de membri sau la primul semn de problemă.

Înainte să pornești:
- calculatorul rămâne pornit, fără sleep, cu Chrome deschis și logat în BNI Connect;
- în Cowork alegi un folder de lucru (de exemplu `Documente/radar-bni`), unde se salvează loturile;
- completezi rândul LOT și lista de id-uri deja colectate;
- lași în folder loturile nopților trecute: Cowork le poate citi, ca să nu deschidă de două ori același profil.
  Dacă folderul de lucru e într-un folder sincronizat cu Google Drive, fișierele ajung dimineața în sesiunea
  de lucru fără să le muți.

Dimineața aduci fișierele `lot-*.json` (sau blocurile JSON din conversație) în sesiunea de lucru,
unde sunt scanate și încărcate în panoul Radar BNI.

```text
Lucrezi singur în noaptea asta, în BNI Connect, în Chrome, unde sunt deja logat. Eu dorm, deci nu mă întreba nimic: când ceva nu e clar, alegi varianta prudentă și notezi în raportul de la final. Vreau doar lista de membri, cu datele de firmă din profil. Nu analizezi nimic în afara BNI Connect.

LOT: România, Cluj-Napoca și localitățile din jur (Florești, Baciu, Apahida, Gilău, Feleacu, Dej, Turda, Câmpia Turzii, Gherla), toate capitolele, nu doar BNI Crystal și BNI Health.
SARI PESTE id-urile astea, sunt deja colectate: [lipește aici id-urile deja colectate, separate prin spațiu]

## Reguli
1. Doar citești. Nu trimiți mesaje, nu ceri 1-2-1, nu apeși butoane de contact sau de recomandare și nu folosești exportul.
2. Cel mult 100 de profiluri deschise în noaptea asta, socotind și pe cele pe care le deschizi și apoi le sari (alt oraș, altă clasă, deja colectat). Ții o listă cu id-urile deschise și nu deschizi de două ori același profil. Înainte să deschizi un profil, verifici după id (numărul din link) că nu e deja colectat. La 100 te oprești, chiar dacă mai e timp.
3. Ritm de om: un profil o dată, în același tab, și aștepți 30–60 de secunde între profiluri, nu mereu același număr de secunde. Căutările și paginile de rezultate le deschizi în același ritm, cel mult 100 de căutări pe noapte.
4. Te oprești imediat, fără să mai încerci, dacă apare un captcha, un avertisment, o pagină de login, un mesaj despre prea multe cereri sau aceeași eroare de 3 ori la rând. Nu introduci niciodată parola și nu te loghezi tu.
5. Nu notezi telefoane, emailuri, adrese și nici date personale din „My Bio” (familie, hobby-uri, profiluri personale). Doar date despre firmă. La LinkedIn iei doar pagina firmei (linkedin.com/company/…), nu linkedin.com/in/….
6. Orașele pot fi scrise în BNI Connect cu ș/ț (virgulă), cu ş/ţ (sedilă) sau fără diacritice: cauți în toate scrierile, dar în fișier scrii numele corect, cu ș și ț cu virgulă.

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

## Varianta lungă: colectare și fapte publice în aceeași noapte

Colectarea din BNI Connect se oprește la 100 de membri, ca să nu riscați contul. Restul nopții poate
aduna faptele pe care sesiunea din cloud nu le vede: Google Maps complet, rețelele firmei și Meta Ad
Library. Adăugați în prompt, după secțiunea „La final”, blocul de mai jos. Pentru calculator: Chrome
logat și în Google și în Facebook (contul vostru; promptul se oprește la orice avertisment Meta).
Instagram cere logare chiar și pentru paginile publice, așa că promptul nu-l deschide: ia doar numărul de
urmăritori, unde se vede în Ad Library.

```text
## B. După colectare: fapte publice pentru membrii colectați (în afara BNI Connect)
Iei membrii colectați, fără concurenți, întâi clienții din auto, sănătate, frumusețe, imobiliare, construcții, turism, horeca, educație, fitness și evenimente.
Ritm: 20–40 de secunde între căutările pe Google; 40–90 de secunde între paginile de Facebook, Instagram și Ad Library și cel mult 150 de pagini Meta pe noapte (orice pagină deschisă pe Facebook sau în Ad Library, inclusiv o căutare). La orice „mergi prea repede”, verificare de securitate, delogare sau cerere de login pe Facebook te oprești din tot ce ține de Meta până dimineață și continui doar cu Google; la un captcha pe Google te oprești din Google. Nu dai click pe nicio reclamă și pe niciun rezultat „Sponsorizat”. Nu accepți cookie-uri: „Respinge tot”. Pe Google Maps pui mereu orașul în căutare (Maps pornește din orașul calculatorului); la firmele din Ilfov pui „București”.
La fiecare membru:
1. Google Maps, „firmă + oraș”, doar dacă fișa se potrivește clar: numele fișei, categoria, nota, numărul de recenzii, câte din ultimele 5 au răspuns (fără cont, Maps arată doar 5), dacă are program, site-ul sau linkul de programare din fișă, linkul fișei. O fișă din alt oraș decât firma nu se ia: "gasit": false și o notezi în observații. Din ultimele 5 recenzii notezi pe scurt ce reproșează clienții (telefon, mesaje, programare, așteptare) și ce laudă, fără niciun nume.
2. Facebook și TikTok, doar paginile firmei: urmăritori, data ultimei postări, postări în ultimele 30 de zile, video în ultimele 90; dacă feedul nu se încarcă până la 90 de zile, "video_90z_minim": true. Nu deschizi instagram.com (cere logare): de pe Instagram iei doar urmăritorii, dacă se văd în Ad Library. Notezi și ce scrie despre timpul de răspuns („Răspunde de obicei în…”) și, din postările din ultimele 30 de zile, ce anunță nou (locație, serviciu, angajări, aniversare, premiu), cu data.
3. Meta Ad Library (România, toate reclamele, pagina firmei): reclame active, de când rulează cea mai veche, formatele, ce scrie exact sub reclame, câte reclame trimit în fiecare loc și ce butoane au. Adresa poate apărea ca OFERTA.EXEMPLU.RO, HTTPS://OFERTA.EXEMPLU.RO/…, WWW.EXEMPLU.RO, FB.ME, API.WHATSAPP.COM sau M.ME: o notezi exact cum apare; „fără domeniu” doar dacă sub reclamă nu e nimic. Dacă n-ai deschis Ad Library (oprire Meta sau limita de pagini), pui la ads "verificat": false; dacă n-ai căutat fișa Google, pui "gasit": null. Nu dai click pe reclamă.
4. La clienții din industriile principale, o căutare Google „<firmă> angajăm”: postul, sursa și data anunțurilor din ultimele 60 de zile, fără nume sau date de contact.
Salvezi câte 10 membri în fapte-AAAA-LL-ZZ-01.json, -02…, fiecare:
{"bni_id":"","la":"AAAA-LL-ZZ","google":{"gasit":true,"nume_fisa":"","categorie":"","link":"","rating":null,"recenzii":null,"raspunsuri_din_ultimele_5":null,"program":null,"site_fisa":"","teme_recenzii":{"plangeri":[],"laude":[]}},"site_gasit":"","social":{"facebook":{"link":"","urmaritori":null,"ultima_postare":"AAAA-LL-ZZ","postari_30z":null,"video_90z":null,"video_90z_minim":false,"raspunde_de_obicei":""},"instagram":{"link":"","urmaritori":null},"tiktok":{}},"ads":{"verificat":true,"active":null,"cea_mai_veche":"AAAA-LL-ZZ","formate":[],"destinatii":[{"sub_reclama":"","reclame":null,"butoane":[]}],"formular_meta":null,"whatsapp_messenger":null},"noutati":[{"data":"AAAA-LL-ZZ","ce":"","sursa":"facebook|tiktok|site"}],"angajari":{"cautat":true,"posturi":[{"post":"","sursa":"","data":"AAAA-LL-ZZ"}]},"neverificat":[],"observatii":""}
```

Dimineața, fișierele `fapte-*.json` intră în bază la importul de mai sus: nota și recenziile în
`google`, reclamele în `reclame_active` și în semnale (`sursa` `google`, `social` sau `ads`), iar
`site_gasit` în `site` dacă profilul n-avea unul. Reclamele cu „FB.ME” sau fără nimic sub ele rămân pe
Facebook: sunt reclame fără pagină de destinație (semnal pentru `funnel` și `reclame` în `nevoi.md`), iar
lipsa pixelului de pe site nu se mai socotește pentru ele.
