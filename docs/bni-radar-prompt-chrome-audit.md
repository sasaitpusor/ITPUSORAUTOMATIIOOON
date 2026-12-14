# Prompt pentru Claude in Chrome: faptele pentru audit (pâlnia, etapa 3)

Pentru primii 50 după scor, câte 5 membri pe conversație (10–15 minute pe membru). Claude adună
faptele din Google Maps, rețele, Meta Ad Library, presă și din aplicația voastră de date despre firme.
Rapoartele le scrie apoi Claude în sesiunea de lucru, din aceste fapte, după regulile din
`skills/bni-radar/references/audit.md`.

Înainte:

1. Completează lista MEMBRI: firma, orașul, site-ul și linkurile pe care le ai din panou.
2. Deschide aplicația de date despre firme într-un tab nou și loghează-te tu. Claude doar citește.

```text
Fac un audit al prezenței online pentru câțiva membri BNI. Tu aduni doar faptele publice, cu dovezi. Nu scrii raportul.

MEMBRI:
1. [bni-id] · [firma] · [oraș] · site: [...] · Facebook: [...] · Instagram: [...] · TikTok: [...]
2. ...

## Reguli
1. Doar citești. Nu completezi formulare, nu scrii pe chat sau în mesaje, nu dai like, nu urmărești conturi și nu suni. Orice acțiune de felul ăsta îl contactează pe om.
2. Doar paginile firmei. Nimic despre viața personală a membrului.
3. În aplicația de date despre firme (tab-ul deschis de mine) cauți firma după nume sau CUI și citești pagina ei. Nu te loghezi tu, nu exporți și nu notezi date personale ale asociaților (CNP, adrese, cote, firmele lor ca persoane). Dacă tab-ul nu e deschis sau cere logare, scrii „neverificat” și treci mai departe.
4. Ce n-ai putut vedea (cont privat, profil negăsit, pagină care nu se încarcă) scrii „neverificat”. Nu ghicești.

## Ce verifici la fiecare membru
- Google Maps, „firmă + oraș”: nota, numărul de recenzii, câte din ultimele 10 recenzii au răspuns de la firmă, câte poze și de când e cea mai nouă, dacă are program și postări în ultimele 3 luni. Apoi caută „serviciul lui + oraș” (de exemplu „EMS Cluj”) și notează nota și numărul de recenzii pentru primii 3 concurenți.
- Site, pe un ecran îngust ca de telefon: se vede din primul ecran ce oferă și cum ceri o programare? Ce butoane și formulare are (nu le trimiți)? Are prețuri, recenzii, înainte/după? Cât de repede se încarcă?
- Facebook, Instagram, TikTok: urmăritori, data ultimei postări, câte postări în ultimele 30 de zile, câte video în ultimele 90, dacă răspunde la comentarii, ce link are în bio.
- Meta Ad Library (facebook.com/ads/library, România, toate reclamele, numele paginii): câte reclame active, de când rulează cea mai veche, formatele (video, imagine, carusel), unde trimit (formular, site, WhatsApp, Messenger). La reclamele care trimit pe un site, notează domeniul scris sub reclamă, cu majuscule (de exemplu OFERTA.EXEMPLU.RO), și câte reclame trimit acolo. Nu da click pe butonul reclamei: domeniul îl copiezi din text. Pagina aceea o verific eu separat, cu scriptul de funnel.
- Presă: caută numele firmei și orașul pe Google și pe Google News. Doar articole despre afacere din ultimii 2 ani, cel mult 5.
- Date despre firmă, din tab-ul meu: CUI, anul înființării, codul și numele CAEN, cifra de afaceri și profitul pe ultimul an disponibil, numărul de angajați, câte firme legate are și cum se numesc.

## Ce îmi dai
Câte un bloc de cod JSON pentru fiecare membru, imediat ce termini cu el:
{"bni_id":"","la":"AAAA-LL-ZZ","fapte":{"google":{"gasit":true,"link":"","rating":null,"recenzii":null,"raspunsuri_din_ultimele_10":null,"poze":null,"poza_noua":"AAAA-LL","program":true,"postari_3_luni":null,"concurenti":[{"rating":null,"recenzii":null}],"cautare_concurenti":""},"site":{"primul_ecran":"","contact":"formular|programare online|telefon|WhatsApp|...","dovezi":"","viteza":"rapid|ok|lent"},"social":{"facebook":{"link":"","urmaritori":null,"ultima_postare":"AAAA-LL-ZZ","postari_30z":null,"video_90z":null,"raspunde_comentarii":null},"instagram":{},"tiktok":{}},"ads":{"active":null,"cea_mai_veche":"AAAA-LL-ZZ","formate":[],"destinatie":[],"destinatii":[{"domeniu":"","reclame":null}]}},"presa":[{"titlu":"","sursa":"","data":"AAAA-LL","link":"https://..."}],"date_firma":{"cui":"","an_infiintare":null,"caen":"","cifra_afaceri":null,"profit":null,"angajati":null,"an_date":null,"firme_legate":null,"sursa":"numele aplicației"},"neverificat":["ce n-ai putut vedea"],"observatii":"ce ți-a sărit în ochi, 2–3 propoziții, cu dovada"}

La final, o listă scurtă cu ce a fost blocat sau neclar.
```
