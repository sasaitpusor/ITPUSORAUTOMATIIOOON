# Cum judeci nevoile și scorul

## Nivelul nevoii, pe fiecare serviciu (0–3)

| Nivel | Înseamnă | Ce trebuie să ai |
|---|---|---|
| 0 | Nu are nevoie sau o are deja bine rezolvată | Ai văzut că o are rezolvată, sau domeniul nu se pretează |
| 1 | Posibil | Domeniul se pretează, dar n-ai niciun semnal concret |
| 2 | Probabil | Cel puțin un semnal concret, cu sursă |
| 3 | Clar | Mai multe semnale concrete, sau o spune chiar el în profil („caut clienți noi”, „vreau mai multe programări”) |

Sunt șase servicii: `crm`, `funnel`, `video`, `google`, `reclame`, `social`. Regulile de mai jos
dau nivelul pentru un semnal. Două sau mai multe semnale diferite pe același serviciu urcă nivelul la 3. Un serviciu care nu se potrivește domeniului rămâne la 0 dacă n-ai văzut
un semnal concret.

Ce n-ai găsit după nume (site, fișă Google, pagină de Facebook) dă cel mult 2, nu 3: firma poate lucra sub
alt brand. Nivelul 3 pentru „fără site” sau „fără fișă” cere o urmă care confirmă lipsa (o pagină de Facebook
fără site, o fișă goală). O fișă găsită în alt oraș decât cel din BNI e a membrului dacă are același site.
La Google, „sub 20 de recenzii, rating sub 4,3 sau fără răspuns” e un singur semnal; puține poze (sub 20),
program lipsă sau cea mai nouă recenzie mai veche de 3 luni e al doilea.

Un serviciu pe care nu l-ai putut verifica deloc rămâne la nivelul dat de domeniu (de obicei 1). Adaugi
un semnal cu `sursa` unde ai încercat și textul începând cu „neverificat: ”. Nu urca la 2 fără o dovadă.

### `crm` (CRM și automatizări)

- Domeniul trăiește din programări sau cereri de ofertă (auto, sănătate, frumusețe, imobiliare,
  turism, educație, fitness, construcții): pornești de la 1.
- Pe site se poate doar suna sau scrie email, fără programare online: semnal.
- Are formular simplu de contact, fără confirmare sau pas următor: semnal.
- În profilul BNI vorbește de clienți noi, fidelizare, timp pierdut, organizare, programări: semnal.
- Are mai multe locații sau o echipă mare (mai multe cereri de gestionat): semnal.
- În recenziile Google, clienții se plâng că nu răspund la telefon sau la mesaje, că e greu de programat
  sau că au așteptat o ofertă (`google.teme_recenzii.plangeri`): semnal, cu `sursa` `google`.
- Pagina de Facebook arată că răspunde de obicei într-o zi sau mai rar (`raspunde_de_obicei`): semnal.
- Angajează pe posturi care preiau cereri și programări (recepție, call center, vânzări, asistent):
  semnal.
- Are deja programare online integrată, chat sau aplicație proprie: scazi un nivel.

### `funnel` (funnel, landing page, site)

- Nu are site, doar pagină de Facebook: 3.
- Site vechi: design depășit, an vechi în subsol, fără https, nu arată bine pe telefon: 2.
- Site fără pas clar de contact (fără formular, fără ofertă, fără buton vizibil): 2.
- Rulează reclame care trimit pe pagina principală sau pe Messenger, fără landing page: semnal.
- Are landing page-uri bine făcute pentru campaniile lui: 0.

### `video` (clipuri pentru reclame)

- Afacere B2C care se vede bine pe video (auto, frumusețe, imobiliare, turism, horeca, amenajări,
  fitness, clinici estetice sau stomatologice): pornești de la 1.
- Rețele sociale fără niciun video în ultimele 3 luni sau postări rare: 2.
- Rulează reclame doar cu imagini statice sau cu video slab: 2–3.
- Afacere B2C fără conturi pe rețele: 2.
- Postează deja video bun, regulat: 0–1.

### `google` (Google Business Profile și SEO local)

- Afacere locală, la care clientul vine sau pe care o caută în oraș: pornești de la 1.
- Fără Google Business Profile, sau profil nerevendicat: 3.
- Sub 20 de recenzii, rating sub 4,3 sau recenzii fără răspuns: 2.
- Poze puține sau vechi, program lipsă: semnal în plus.
- Profil complet, peste 100 de recenzii, rating peste 4,7: 0.

### `reclame` (rulare campanii)

- Nu rulează reclame acum, dar e B2C cu marjă bună: 1–2.
- Rulează reclame fără landing page sau fără video: 2.
- Rulează reclame, dar pagina pe care aterizează reclamele nu are pixel Meta sau Google Analytics (nu știe
  ce reclamă aduce clienți): 2. Pagina o afli din Meta Ad Library (domeniul de sub reclamă) și o verifici
  cu `scripts/funnel.mjs`. Dacă știi doar că site-ul principal n-are pixel, rămâi la 1 cu semnal „de
  verificat”: multe afaceri trimit reclamele pe o pagină de ofertă separată, cu pixelul acolo.
  Un pixel care pornește doar după acordul pentru cookie-uri (starea `dupa_acord` din funnel.mjs) există:
  nu e semnal de „n-are pixel”. Doar starea `lipsa` (nici în cod, nici în Tag Manager) dă nivelul 2.
- Spune în profil că vrea creștere sau clienți noi: semnal în plus.

### `social` (social media management)

Postarea constantă și comunitatea, nu clipul pentru reclamă: aici e vorba de calendar, postări,
povești, răspunsuri la comentarii.

- Afacere B2C locală care trăiește din încredere și recomandări (frumusețe, fitness, horeca, sănătate,
  turism, imobiliare, auto, evenimente, educație, comerț): pornești de la 1.
- Fără conturi de Facebook, Instagram sau TikTok ale firmei: 2.
- Ultima postare e mai veche de 30 de zile, sau sub 4 postări pe lună: 2.
- Comentarii și mesaje publice fără răspuns: semnal.
- Postează des, dar doar oferte, fără nimic despre oameni, rezultate sau culise: semnal.
- Postează regulat, cu video și răspunde la comentarii: 0–1.

### Momentul (nu schimbă scorul)

Noutățile din postări (`noutati`: o locație nouă, un serviciu nou, o aniversare) și angajările arată de ce
merită scris acum. Nu urcă niciun nivel: le pui în `motiv` și pot deschide mesajul („am văzut că ați
deschis a doua locație”). Ce laudă clienții în recenzii (`teme_recenzii.laude`) e materie pentru ideile de
video și de reclame din audit. Din recenzii nu citezi niciodată nume.

## Rolul

Vezi „Concurenți și parteneri” în `oferta.md`. Valori: `client`, `partener`, `client+partener`,
`concurent`. Câmpul `potential_partener` (0–3) spune cât de natural ne-ar trimite clienți: 3 pentru
cine are exact clienții noștri (un contabil cu multe firme mici locale), 0 pentru cine nu are.

## Scorul (0–100)

Scorul e pentru client: cât merită să ceri un 1-2-1 acum. Scanerul automat calculează un scor
preliminar după aceeași rubrică; cel din bază îl scrii tu, după ce ai văzut dovezile. Se adună din patru părți, pe care le
salvezi separat în `scor_detaliu`, ca echipa să vadă de unde vine.

| Parte | Puncte | Cum |
|---|---|---|
| `nevoie` | 0–50 | nivelul cel mai mare × 10 (maximum 30), plus 5 pentru fiecare alt serviciu cu nivel ≥ 2 (maximum 20) |
| `portofoliu` | 0–20 | 20 dacă avem portofoliu în industria lui (auto); 12 dacă e în lucru (turism); 8 pentru celelalte industrii cu programări sau cereri (sănătate, frumusețe, imobiliare, construcții, educație, fitness, evenimente); 4 în rest |
| `acces` | 0–15 | 15 în același capitol cu cine semnează; 12 în același oraș sau în localitățile din jurul lui (Florești sau Apahida pentru Cluj); 8 în aceeași țară; 5 în altă țară. Dacă nevoia principală e `video` și omul e mai departe de zona orașului, scazi 3: filmarea cere deplasare |
| `marime` | 0–15 | câte 5 pentru fiecare semnal că își permite: mai multe locații, echipă de peste 10 oameni, peste 5 ani pe piață, reclame active acum, zeci sau sute de clienți declarați. Dacă nu știi nimic despre mărime, 3. Când ai `date_firma` din audit, folosești cifra de afaceri pe ultimul an: peste 5 milioane de lei 15, între 1 și 5 milioane 12, între 300.000 și 1 milion 8, sub 300.000 4 |

Pentru `concurent` totul e 0: `nevoi`, `scor_detaliu`, `scor` și `potential_partener`, iar
`serviciu_principal` e gol. Pentru un `partener` fără nicio nevoie de nivel 2, scorul iese mic și e
corect așa: în panou echipa îi găsește după rol, nu după scor.

`serviciu_principal` e serviciul cu nivelul cel mai mare. La egalitate alegi serviciul pentru care
avem dovezi (portofoliu) sau care deschide lanțul (de obicei `crm` sau `funnel`).

## Motivul

O propoziție, cu dovada principală, pe care un coleg o poate verifica în 30 de secunde.

Bun: „Service auto în Florești cu 14 recenzii pe Google și site fără programare online; avem ITP
Ușor ca dovadă.”
Slab: „Are nevoie de marketing.”

## Ciorna de mesaj pentru 1-2-1

În limba membrului (`ro`, `es` sau `en`), sub 600 de caractere, pe care cine semnează o poate trimite
din BNI Connect aproape neschimbată.

- Începe de la ceva concret din profilul lui de afaceri (ce face, ce fel de recomandare caută),
  nu de la viața personală.
- Pune întâi ce poate primi el: o întâlnire ca să înțelegem ce recomandări îi căutăm (Givers Gain).
- Pomenește nevoia observată ușor, ca o întrebare, nu ca un diagnostic sau ca o vânzare.
- Fără prețuri, fără promisiuni de rezultate, fără cifre pe care nu le avem.
- Semnează cu numele și capitolul date de utilizator la începutul rulării.

Pentru `concurent` câmpul rămâne gol. Pentru `partener`, mesajul propune un schimb de recomandări,
nu o vânzare.
