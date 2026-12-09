# Radar BNI

O bază de date cu membrii BNI care au nevoie de ce oferim, construită membru cu membru din profilurile
din BNI Connect și din prezența lor online. Are două părți:

| Parte | Unde | Ce face |
|---|---|---|
| Skill-ul `bni-radar` | [`skills/bni-radar/`](../skills/bni-radar/) | caută în BNI Connect, verifică site-ul, Google, rețelele și reclamele, dă nivel de nevoie pe fiecare serviciu, scor și ciornă de mesaj pentru 1-2-1, și scrie totul în bază |
| Panoul „Radar BNI” | [claude.ai/artifact/2ouNa8MRL2JYEt6ZrwR7uB](https://claude.ai/artifact/2ouNa8MRL2JYEt6ZrwR7uB), sursa în [`panouri/radar-bni/`](../panouri/radar-bni/) | arată matricea industrie × serviciu, ce portofolii să faceți întâi, tabelul filtrabil, statusul și notele fiecărui contact |

## Pornire

1. **Instalați skill-ul**: fișierul `bni-radar.skill` se încarcă acolo unde vă gestionați skill-urile în Claude.
2. **Browserul**: Claude in Chrome sau browserul integrat din aplicația Claude desktop, logat în BNI
   Connect. Logarea o faceți voi; skill-ul nu cere parola.
3. **Panoul**: e privat la început. Partajați-l din meniul Share al paginii. Cine trebuie să schimbe
   statusul sau notele are nevoie de drept de editare.
4. **Prima rulare (testul)**: într-o conversație nouă scrieți, de exemplu, „Rulează radarul pe
   capitolul BNI Health”. Verificați primii 20–30 de membri în panou și spuneți ce scoruri nu au sens;
   ajustăm criteriile din `skills/bni-radar/references/nevoi.md`.

Fără browser merge și manual: lipiți textul profilurilor în conversație și cereți „treci-i prin radar”.

## Ce nu face, intenționat

- Nu trimite mesaje și nu cere 1-2-1 din BNI Connect: ciornele le trimite un om.
- Nu folosește exportul și nu deschide zeci de profiluri deodată (cel mult 25 pe rulare).
- Nu salvează telefoane, emailuri sau date din „My Bio”. Contactul rămâne în BNI Connect, la link.

## Etape

1. Testul: capitolele voastre (BNI Health, BNI Crystal), apoi Cluj.
2. România întreagă, în ordinea industriilor din `references/oferta.md` (întâi auto, unde avem ITP Ușor).
3. Portofoliile: din matricea panoului alegeți primele 2–3 combinații industrie × serviciu.
4. Spania, apoi țările vorbitoare de engleză: aceleași criterii, mesajele în limba membrului.

## Testul skill-ului

`skills/bni-radar/evals/` are un caz cu patru profiluri inventate (service auto, clinică, contabil,
agenție de social media) și șapte verificări. Ultima rulare le-a trecut pe toate.
