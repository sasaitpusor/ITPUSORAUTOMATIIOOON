# Plan final VSL (timpi SURSĂ)

## Capitole
- 00 „Deci de asta fac așa”: 0–21.167
- 01 Cum se citește harta: 21.167–43.867
- 02 5 exemple de hărți: 43.867–107.1
- 03 Cele 5 unde: 107.1–135.833
- 04 Nu e lipsă de voință: 135.833–165.533
- 05 Două variante: 165.533–210.967
- 06 Pas cu pas: 210.967–237.433
- 07 Primul pas: 237.433–254.9

## hook
0,00–1,90: Rebeca e la cameră. Pe „Stai!” cadrul trece de la 106% la 100%; e singurul zoom-punch din hook și nu cade pe twist. În stânga, cardul bleumarin existent scrie în fante, sincron cu vocea, „Stai! Deci de asta fac așa.”, între ghilimele aurii, și iese 1,90–2,20, exact când revin subtitrările. Așa, hook-ul e rostit și scris în primele 2 s și se citește ca reacția unui om, nu ca promisiunea clinicii. 4,12–6,30: lower-third „Rebeca [Nume] · Synaptica Cluj”. De la 6,40, în dreapta, pe „harta creierului” se desenează o grilă de 45 de cercuri. Grila rămâne peste tăietura de la 8,00, apoi se extinde exact pe tăietura de la 9,50 într-o scenă full-screen: într-o fereastră crem, harta reală se umple cerc cu cerc sub întrebarea „Doar o poză cu cercuri?”, cu nota „Hartă EEG reală · exemplu”. În varianta de bază (V1), fraza 12,72–18,84 e tăiată sub scenă: întrebarea rămâne deschisă și primește răspunsul direct în voce, „Haideți să-ți arăt cât de simplu se citesc.” Nu facem zoom pe twist și nu apar iconițe de somn sau emoții. 18,967: sus-stânga, un singur rând fără cifre, „Cum se citește · 5 exemple · Ce se poate face”, ținut ~2 s. Promisiunea implicită: în 4 minute înveți să citești singur o hartă EEG.

## jumpcut_strategy
Toți timpii sunt pe timeline-ul SURSĂ (0–250,567). EDL-ul de bază = pause_trims: 13 tăieri de pauză (4,76 s) + tăierea V1 12,72→18,84 (6,12 s), adică 10,88 s scoși. Ieșirea are ≈239,5 s până la „Cluj.”, plus cardul final obligatoriu de 4,5 s: ≈244,0 s (4:04). Video, audio, subtitrările și grafica trec toate prin aceeași funcție src→out.

SUNET
- remotion-public/vsl.mp4 are doar pistă video. Sunetul se ia din src/vsl.mov și trece prin aceeași funcție src→out (aceleași îmbinări, la nivel de eșantion).
- Sursa: −33,2 LUFS integrat, vârf real −13,2 dBFS. Lanț: denoise ușor (afftdn, ~6–8 dB) → loudnorm în două treceri (I −14 LUFS, TP −1,5 dBTP, cu valorile măsurate în prima trecere) → limitator (plafon −1,5 dBTP). Fără limitator, câștigul de ~+19 dB ar duce vârfurile la ~+6 dBFS.
- Crossfade de 10–20 ms (implicit 15 ms) pe fiecare îmbinare din pause_trims, inclusiv V1; 20 ms la 74,533 și 86,967, unde se scot și clicuri.
- Cardul final (250,40–254,90): ton de cameră buclat din 244,06–244,40 (crossfade 20 ms la buclă) sau liniște, cu fade-out de 300 ms.
- Verificare: −14 LUFS ±0,5, TP ≤ −1,5 dBTP, ascultare la căști pe toate îmbinările.

PRINCIPIU
Fiecare tăietură se rezolvă, în ordinea preferinței, astfel:
1. O scenă full-screen sau MapReader intră ori iese EXACT pe tăietură.
2. Altfel, alternanță de zoom instantanee pe cadrul tăieturii (CameraTrack: 100% ↔ 110–112%, ancorat pe centrul feței din shots.json), ca o a doua cameră. Plafonul este 113%, cu sharpen discret.
3. Pe aceeași tăietură intră sau se schimbă un card, ca ochiul să urmărească grafica.

Overlay-urile stau în afara containerului de zoom, deci nu sar odată cu imaginea. Adnotările de pe monitor stau în interiorul lui și se scalează cu imaginea, dar numai pe sub-cadre stabile (77,233–79,667). Îmbinările din tăierea pauzelor cad doar pe tăieturi existente sau sub scene, deci nu se creează jump-cut-uri noi.

CAMERATRACK (sursă: scară, ancoră)
- 0,00–8,00: 106→100% în 0,5 s, apoi 100% (894, 440).
- 8,00–9,50: 100%. E o reîncadrare naturală de la strâns la larg; cardul din dreapta rămâne peste tăietură.
- 9,50–12,72 și 18,84–18,967: sub scena FS (în bază, 12,72–18,84 e scos din EDL).
- 12,933–18,967 (doar în varianta C): 100%, fără zoom pe twist.
- 18,967–21,167: 112% (909, 482).
- 21,167–30,067: sub scena FS.
- 30,067–38,233: 100%.
- 38,233–43,867: 112% (932, 411).
- 43,867–47,13: 100%.
- 47,467–63,00: MapReader.
- 63,00–65,033: 100%.
- 65,033–77,233: MapReader.
- 77,233–79,667: LATERAL, 100%.
- 79,667–86,967: LATERAL, 110% (900, 450).
- 87,067–88,833: prim-plan, 100%.
- 88,833–94,44: MapReader.
- 94,68–96,967: 100%.
- 96,967–98,58: LATERAL, 100%.
- 98,58–107,10: MapReader.
- 107,10–113,40: 100%.
- 113,40–120,233: scenă FS.
- 120,233–129,90: LATERAL, 100%.
- 129,90–133,05: scenă FS.
- 133,05–135,833: 100%.
- 135,833–140,933: 110% (947, 355).
- 140,933–146,80: 100%.
- 147,02–155,533: push lent de la 108% la 113% (949, 368).
- 155,80–161,10: 100%.
- 161,10–165,533: 112% (990, 320).
- 165,533–173,08: 100%.
- 173,467–179,267: 110% (700, 1080), ancorat jos: casca rămâne în cadru (marginea ≈ x 194), fața ajunge la x ≈ 1155, cardul A începe la x 1264.
- 179,267–185,467: 100%.
- 185,467–188,467: 112% (940, 342).
- 188,467–193,82: 100%.
- 193,82–204,00: scenă FS.
- 204,00–210,967: 112% (942, 380).
- 211,20–226,167: push lent de la 100% la 106%, pe tot cadrul de 15 s.
- 226,167–237,433: scenă FS.
- 237,433–239,933: 100%.
- 239,933–244,25: 112% (913, 358).
- 245,28–250,40: 100%.
- 250,40–254,90: cardul final (prelungire obligatorie, fără video sursă).

TRATAMENT PE FIECARE TĂIETURĂ
- 8,00: reîncadrare naturală, cu cardul persistent peste ea.
- 9,50: intrarea scenei FS din hook (cardul se extinde și acoperă tot cadrul exact la 9,50).
- 12,933: în bază dispare în îmbinarea V1 (12,72→18,84), sub scena FS. În varianta C: ieșirea scenei FS.
- 18,967: ieșirea scenei FS + zoom 112% + banda foii de parcurs (sus-stânga).
- 21,167: intră scena FS a lecției, exact pe începutul real al lui „Fiecare” (~21,20).
- 30,067: iese scena FS + intră legenda.
- 38,233: zoom 112%.
- 43,867: zoom 100% + pastila 02.
- 47,467: pauză tăiată + intrare în MapReader.
- 55,433 și 74,533: tăieturi interne, invizibile. Plan A: aceeași imagine (JPEG original), deci nu există tăietură vizibilă. Plan B: still → sub-cadru live stabil, decupat prin omografie pe aceeași grilă. Pauza e tăiată exact pe tăietură.
- 63,00, 65,033, 77,233 și 88,833: schimbări de setup curate (ieșire sau intrare în MapReader).
- 79,667: LATERAL la 110% + rândul nou din lower-third; conturul de pe monitor se stinge pe tăietură.
- 87,033: cadrul-flash se elimină prin tăierea 86,967–87,067.
- 94,533: dispare în îmbinarea 94,44→94,68.
- 96,967: schimbare de setup.
- 99,6–103,0: mișcare de cameră nedetectată ca tăietură; o acoperă MapReader (imagine curată), pornit la 98,58.
- 103,267: dispare în tăierea 103,05–103,75.
- 107,10: schimbare de setup + pastila 03.
- 117,133: sub scena FS.
- 120,233: scena FS iese pe tăietură, iar WaveRow se strânge în panou.
- ~130,2–131,8: panoramarea spre frontal, sub scena FS 129,90–133,05.
- 135,833: 110% + pastila 04.
- 140,933: 100% + rândul 2 din CompareCard.
- 146,80: îmbinarea 146,80→147,02 + push de la 108%.
- 155,533: îmbinarea 155,533→155,80 + 100% + conținut nou în card.
- 161,10: 112% + text nou.
- 165,533: 100% + pastila 05.
- 173,467: îmbinarea 173,08→173,467 + 110% (700, 1080) + cardul A.
- 179,267: 100% + cardul cu setări.
- 185,467: 112% + cardul B.
- 188,467: 100% + comparația cu sala.
- 198,733 și 201,233: sub scena ședinței; clipul B-roll se schimbă exact pe tăietură.
- 210,967: îmbinarea 210,967→211,20 + 100% + pastila 06.
- 226,167 și 229,567: sub scena progresului.
- 237,433: scena FS iese pe tăietură + pastila 07.
- 239,933: 112%.
- 244,667: dispare în tăierea 244,25→245,28; revenirea la 100% vine odată cu CTA-ul.
- 250,40: cardul final intră după „Cluj.” și acoperă sfârșitul sursei (250,567).

PAUZE LĂSATE INTENȚIONAT
- 24,2–24,9: pauza reală e de doar ~0,2 s, iar „45” durează până la ~24,68.
- 81,9–82,6: „stare,” durează până la ~82,25, deci pauza reală e ~0,3 s.
- 148,3–148,65: moment emoțional.
- 149,75–150,15.
- 185,3–185,6.
- 215,6–216,05 și 219,7–220,15: sunt în interiorul cadrului continuu de 15 s și ar crea jump-cut-uri noi.
- 239,5–239,9: tăietura de la 239,933 cade chiar la începutul lui „dar”.

VARIANTE, DUPĂ DECIZIA CLIENTULUI
Modulele afectate sunt deja separate; EDL-ul le adaugă sau le scoate fără să atingă restul.
- Bază = V1 (12,72→18,84), verificată pe audio: „colorate.” se termină ~12,68, „Dar” începe ~12,92, „Haideți” ~18,88. Scena FS din hook ține până la tăietura de la 18,967, fără linie de tăiere; beat-ul „Tipare…” nu există.
- C (clientul păstrează fraza): EDL-ul nu mai scoate 12,72→18,84. Scena FS iese la 12,933, cu linia de tăiere pe „colorate”; intră beat-ul C (miniatură statică, fără bifă și fără paranteză pe rânduri, nota „Harta EEG nu măsoară direct emoții.” la 18,70, card ținut până la 21,10); foaia de parcurs nu apare. A (re-înregistrare): același modul, refăcut pe noua frază.
- V2 (109,25→113,52): scena celor 5 unde pornește la 109,25 și ascunde îmbinarea.
- V3 (133,10→135,80): scena „Nicio undă nu e bună sau rea” ține până la 135,833, apoi 110% + pastila 04. Dacă pauza rămasă e sub 0,25 s, se adaugă 6 cadre de liniște sub grafică.
- V4 (155,45→165,50): un bumper FS bleumarin de 0,5 s, „05 · Două variante”, centrat pe îmbinare (sursă 155,20–155,45 | 165,50–165,75), acoperă îmbinarea. „Un tipar care se poate antrena” apare deja pe „frecvență” (154,30), deci rămâne vizibil înainte de bumper. Beat-urile 155,80–165,533 dispar, iar la 165,533 nu mai apare o pastilă 05 separată.
- V5 (201,10→203,95): cipul „senzorii doar citesc” se mută pe „captează” (196,74), iar scena ședinței iese pe îmbinare.

Nicio variantă nu lasă un jump-cut neacoperit. V2–V5 la un loc scurtează VSL-ul cu încă ~20 s.

## screen_insert_treatment
SISTEM VIZUAL UNIC (pentru tot VSL-ul)

Culori
- Se folosesc doar tokenurile B. Nu se folosește alb.
- Crem #FAF7F1 e fondul pentru tot ce înseamnă citire de hartă: MapReader, legenda, cardurile peste cameră, fereastra hărții din hook.
- Bleumarin #0E1D33 e fondul pentru scenele abstracte și B-roll (hook FS, cele 5 unde, ședința, progresul) și pentru citate.
- Auriu #CDB360 se folosește doar pe bleumarin. Pe crem, liniile, săgețile și iconițele sunt auriu închis #9F8A3F, textul e cărbune #3B3631, iar etichetele mici sunt salvie #4E6E60.
- Adnotările PESTE hărțile reale sunt bleumarin, 4 px, cu capete rotunde, pentru că auriul nu se vede pe hartă.
- Terracotta apare doar pe butonul CTA.
- Albastrul, verdele și roșul apar doar ca imagine reală: inserturi, imagini curate și decupaje circulare. Nu le desenăm niciodată. Nimic roșu nu pulsează.
- Logo-ul apare doar ca fișier oficial (logo complet sau simbol), niciodată simbol + text tastat. Rețelele desenate (Gama, comparația cu sala) sunt libere, asimetrice, clar diferite de simbol.

Tipografie
- Fraunces: titluri de scenă 52–64 px, titluri de card 40–48 px, citate 60 px.
- Inter Semibold: text de card 30–36 px; etichete cu majuscule spațiate ≥ 24 px (+12% tracking).
- Note obligatorii: Inter Regular ≥ 30 px, opacitate 100% (cărbune pe crem, crem pe bleumarin): „Exemplu ilustrativ, nu diagnostic.”, „Harta EEG nu pune un diagnostic.”, „Nu înlocuiește consultul medical.”, „Numărul diferă de la o persoană la alta.”, „Hartă EEG reală · exemplu”, „Harta EEG nu măsoară direct emoții.” (doar în C).
- „Reprezentare ilustrativă”: Inter ≥ 24 px, 100%, jos-dreapta, pe toate schemele fără date reale: LegendGauge, toate stările WaveRow (mini, FS, panou, „Nicio undă…”, dezechilibrul de la 151), SliderSet, schema ședinței (193,82–204), bucla de feedback, comparația scanărilor.
- Regula de aur pe cardul final: Inter Regular ≥ 36 px, pe 3 rânduri. Lower-third: rândul 2 („SYNAPTICA CLUJ”) ≥ 28 px.
- Pe mobil (~360 px lățime de player), nicio informație esențială sub 30 px.
- Text pe ecran: grafie consecventă „Delta · Teta · Alfa · Beta · Gama”; „aproximativ” în loc de „~”; numerele cu cifre („5 exemple”, „5 unde”).

Carduri
- Raza colțurilor 24 px, bara aurie 32×4 deasupra titlului, padding 40.
- Fără umbre și fără gradiente.

Zone
- FRONTAL: panou stânga x 96–696, panou dreapta x 1224–1824, ambele pe y 120–840.
- Pastila de capitol: x 96, y 56–112, vizibilă 3 s la începutul capitolelor 02–07 (la capitolul 01 ajunge titlul panoului MapReader). Foaia de parcurs folosește aceeași zonă, ca bandă de un rând (x 96–880, y 56–120), 19,00–21,10.
- LATERAL: lower-third x 1000–1824, y 752–848 (cel mult 2 rânduri), sau panou peste monitor x 960–1824, y 104–784.
- MiniLegend: jos-dreapta (x 1224–1744, y 748–820) în FRONTAL și jos în panoul MapReader; ascunsă pe 77,233–88,833 (lower-third LATERAL și eticheta exemplului 4, mutată la y 560–656).
- Subtitrările stau pe y 860–960. Sub y 848 nu mai punem nimic altceva.

Mișcare
- Intrări: fade + slide ≤ 24 px, 300–450 ms, ease-out.
- Desen: strokeDashoffset, 400–600 ms; stagger 15–40 ms.
- Morph card↔scenă: 300–450 ms.
- Fără bounce și fără zoom decorativ. Schimbările de cameră sunt instantanee, pe tăietură.

Componente Remotion
- CameraTrack + EDL (src→out), aplicat și pistei audio.
- Existente: Subtitles, ChapterPill, HookCard, EndCard.
- Noi: PanelCard (L/R/lower-third), MiniGrid 5×9, MapReader + ReadingCard, LegendGauge + MiniLegend, WaveRow (5 carduri unul lângă altul: mini/FS/panou), VerticalClipScene, ProgressSteps (adaptat din „O evaluare simplă”).
- Mici: RoadmapStrip, QuoteCard, CompareCard, FlowFork, SliderSet, DotCounter, TimerRing, CTAPanel.
- Plus ~20 de iconițe liniare SVG.
Toate sunt parametrizate prin tabele de date, deci nu se scrie cod separat pentru fiecare beat.

INSERTURI DE ECRAN: MapReader

Sursa imaginii
- Măsurat pe vsl.mp4: insertul 1 face un push de ~1,35× între 49,3 și 52,5 s (rândurile cresc de la ~124 la ~165–176 px, rândul 1 iese sus din cadru, grila atinge x = 0); insertul 2 crește ~18% și urcă ~150 px între 70,5 și 72,0 s; moiré la 54, 57, 72, 75, 102 și 105 s. vidstab corectează doar translația și rotația, nu scara, deci nu îl folosim; un crop static nu poate ține grila.
- Plan A (recomandat): JPEG-urile originale ale celor 5 hărți, cerute clientului (numele se vede pe ecran: „WhatsApp Image 2026-10-27 at 14.35.05.jpeg”, 2048×943). Din ele se construiesc toate inserturile, harta din hook și din lecție și miniatura de la 155,8, cu Ken Burns 1,00→1,03. Dispar UI-ul, moiré-ul, stabilizarea și tăieturile interne, iar adnotările stau în coordonatele imaginii.
- Plan B (fără JPEG): still curat (cel mai frontal cadru, corectat în perspectivă, fără UI) pe tot 47,467–55,433 și pe tot 65,033–74,533. Footage live doar pe sub-cadrele stabile 55,433–63,0, 74,533–77,233 și 103,75–107,1, decupat cadru cu cadru prin omografie pe cele 4 colțuri ale grilei (tracking), nu prin vidstab. Dacă moiré-ul se vede la 1:1, still și acolo. Insertul 4 (88,833–94,44, stabil): corner-pin static.

Unde se folosește
- Lecția: 21,167–30,067 (harta 1).
- Inserturile: 47,467–63,00; 65,033–77,233 (shots.txt îl etichetează greșit LATERAL; e insert, iar detecțiile de față de acolo sunt false); 88,833–94,44; 98,58–107,10.

Layout, pe crem
- Fereastra: x 704–1824, y 120–776 (1120×656), r 24, chenar 2 px salvie la 30%.
- Banda-axă, x 616–696: săgeată verticală auriu închis, „LENTE” sus și „RAPIDE” jos (Inter Semibold 24, majuscule), cu intervalele 1–9 · 10–18 · 19–27 · 28–36 · 37–45 aliniate pe rânduri („Hz” o singură dată, sus). Pe insertul cu laptopul, rândul 2 are etichetele reale 10–18 Hz, deci cifrele sunt verificate. Când fereastra arată doar un crop de rânduri (60,52), banda păstrează doar intervalele lor.
- Panoul stâng, x 96–600: eticheta „EXEMPLUL n” (sau „01” la lecție), titlul tiparului (Fraunces 40–44), ReadingCard cu cel mult 3 rânduri, 5 puncte de progres și MiniLegend jos (y 720–800).
- Sub fereastră, y 792–832: „Exemplu ilustrativ, nu diagnostic.”, Inter Regular 30, cărbune 100%. „Exemplu anonimizat” doar după acordul scris al clientului.

Pre-procesare (ffmpeg + script de tracking), înainte de Remotion
0. Sunet: din src/vsl.mov, prin EDL; denoise ușor + loudnorm în două treceri (−14 LUFS, −1,5 dBTP) + limitator; crossfade 10–20 ms pe fiecare îmbinare (vezi jumpcut_strategy).
1. Imaginile hărților: Plan A, JPEG-urile originale, decupate pe grilă (fără UI). Plan B, still-uri corectate în perspectivă: harta 1 (~48,5 s), harta 2 (cel mai frontal cadru din 65–70 s), harta 4 (corner-pin static pe 88,833–94,44), harta 5 (~104,2 s).
2. Plan B, sub-cadre live (55,433–63,0; 74,533–77,233; 103,75–107,1): tracking pe colțurile grilei, omografie cadru cu cadru, crop cu 4% marjă; verificare la 1:1 pentru UI și moiré.
3. Decupaje circulare de 64 px din cercuri reale albastre, verzi și roșii, pentru legendă.
4. Sursa video se re-encodează all-intra pentru OffthreadVideo.
5. Blur de UI, în ffmpeg, nu în CSS:
 - LATERAL 77,233–79,667: dreptunghi static peste bara de titlu și „Activate Windows” (cadru stabil, ±10 px).
 - LATERAL 79,667–86,967: camera se mișcă (marginea stângă a grilei 1100→1040→980→1048 px, cea dreaptă 1900→1804→1856 px; pe tăietură grila coboară ~20 px), deci dreptunghi animat cu keyframe-uri la 0,5 s sau mască pe toată banda de sus și de jos a ecranului, pe toată amplitudinea mișcării.
 - LATERAL 96,967–98,58: static, de verificat la 1:1.
 - LATERAL 120,233–129,9: dreptunghi animat după drift (~70 px vertical) peste bara de titlu, colțul din dreapta-jos al ecranului și marginea de grilă care iese la x 1824–1844, lângă panou.
 - FRONTAL: verificați la 1:1 cadrele în care monitorul nu e acoperit de carduri: 133–135,8 și 237,4–245.

Adnotări
- Doar contururi: paranteze pe marginea ferestrei, aliniate pe rânduri; contur pe toată grila; inele pe pete, dar numai pe imagini curate (JPEG sau still).
- Bleumarin, 4 px, toleranță ±24 px. Pe footage live (Plan B) nu desenăm peste cercuri individuale și nu punem adnotări statice pe sub-cadre care se mișcă.

Tranziții
- Intrare în MapReader: tăietură, fereastra trece de la 104% la 100% cu fade de 300 ms, iar panoul stâng intră cu slide de 24 px. Ieșire: tăietură directă.
- Tăieturile interne (55,433 și 74,533) nu se văd: Plan A, aceeași imagine; Plan B, still → live aliniat pe aceeași grilă; îmbinarea pauzei cade exact pe tăietură.
- 60,52: fereastra trece în 400 ms pe crop-ul rândurilor 4–5 (imagine curată).
- Plan B pentru orice sub-cadru instabil: still + Ken Burns 1,00→1,03.

LATERAL cu monitor (77,233–87,0)
- 77,233–79,667: conturul peste rândurile 3–5 e un dreptunghi static (cadrul e stabil, ±10 px), pus în containerul CameraTrack; se stinge pe tăietura de la 79,667.
- 79,667–86,967: fără adnotări pe monitor (camera se mișcă până la ~120 px); mesajul e în lower-third.
- Cardul de explicație stă sub monitor, ca lower-third.

B-roll vertical (cabluri.mov, neurofeedback.mov, harta.mov)
- Se folosesc versiunile SDR din remotion-public, cu același tone-mapping mobius ca A-roll-ul.
- Stau în card portret de 432×768 px (r 24) pe bleumarin, fără întindere și fără crop agresiv.

## subtitle_style
Aspect și poziție
- Inter Semibold 46 px, crem #FAF7F1, pe o bandă bleumarin #0E1D33 la 72%, r 16, padding 12/24.
- Centrate pe x 960, lățime maximă 1400 px, în zona y 860–960, deasupra barei player-ului.
- De preferat un singur rând (≤ 38 de caractere); maximum 2 rânduri (≤ 42 de caractere pe rând).
- Bucăți de 3–6 cuvinte, tăiate la pauze și virgule.

Sincronizare
- Pe cuvânt, din transcript.json, cu onseturile corectate după nivelul audio (vezi riscurile: Whisper pornește uneori cu până la 0,4 s mai devreme).
- Timpii trec prin același EDL ca imaginea și sunetul (inclusiv tăierea V1).
- Cuvintele încă nerostite stau la 45% opacitate. Fără animație de intrare.

Fundal
- Pe scenele bleumarin, banda devine transparentă și textul crem stă direct pe fundal. Pe crem, banda rămâne.

Când se ascund
- Între 0,00 și 1,90, cât citatul e scris mare pe ecran (HookCard iese 1,90–2,20).
- Pe cardul final (250,40–254,90), unde nu mai există voce.

Accente aurii #CDB360 (3–5 cuvinte pe minut)
- Da: harta creierului (6,66), lente / rapide, albastru / roșu / verde, delta / teta / alfa / beta / gama, Nu este vina ta, sală, repetiție, Synaptica Cluj.
- Niciodată: fraza 12,82–18,66 (doar în varianta C; în bază e tăiată), burnoutul, terapie / terapii / terapia, exact, blocat, minuni, sănătos.

Text
Textul urmează vocea, cu corecturile lingvistice:
- „Stai! Deci de asta fac așa.”, între ghilimele românești.
- „Haideți să-ți arăt cât de simplu se citesc.”, exact cuvântul rostit. În bază, vine imediat după „La prima vedere pare doar o poză cu cercuri colorate.”
- Virgule: „Unde vezi albastru, înseamnă deficit.” și „Iar unde vezi roșu, înseamnă exces, …”.
- „burnoutul”, aceeași formă peste tot.
- „întruna” la 58,72 și la 62,12, nu „într-o nă”. Fraza 55,62–62,86 e o singură subtitrare continuă.
- „suprasaturat”: audio confirmat, deci nu „supraturat” din script.
- „mintea-i fuge în 10 locuri diferite”.
- „de teta avem nevoie pentru relaxarea profundă.”, o singură frază.
- „Alfa – avem nevoie pentru calmitate și liniște.”, verbatim până la decizia clientului.
- „Și gama ajută la integrarea informațiilor.”
- „te foiești”.
- „Nu te mai învinovăți.”.
- „la clinica Synaptica”.
- „Cu 5 electrozi pe cap…”.
- „asculți”.
- „de pe o zi pe alta”.
- „cele două hărți una lângă alta”.
- „la Synaptica Cluj.”.

Convenții
- Cifrele se scriu cu cifre: 1, 45, 5, 10, 33, 20.
- Diacritice cu virgulă dedesubt (ș, ț).
- Grafia undelor e aceeași în subtitrări și în grafică: delta, teta, alfa, beta, gama.
- „Hz” apare doar în grafică, nu în subtitrări.
- Cuvintele rostite nu se omit din subtitrare. Conformitatea se rezolvă pe ecran și prin tăierile sau re-înregistrările decise de client.

## Beats

### B00 · 0–0.5 · zoom_punch · zona: cameră
- Spus: Stai!
- Text pe ecran: 
- Vizual: CameraTrack: cadrul pornește la 106%, ancorat pe centrul feței (894, 440), și ajunge la 100% în 0,5 s (ease-out). Nimic peste față.
- Explică: Dă energie primei secunde și marchează replica-surpriză.
- Acoperă tăietură: False · Reutilizare: Zoom-punch din hook-ul existent (CameraTrack)

### B01 · 0–2.2 · hook · zona: stânga (x 96–696, y 200–560)
- Spus: Stai! Deci de asta fac așa.
- Text pe ecran: „Stai! Deci de asta fac așa.”
- Vizual: HookCard bleumarin, x 96–696, y 200–560, r 24, cu bara aurie 32×4 la (136, 240). Intră la 0,00 cu fade + slide 24 px din stânga, în 300 ms. Textul e Fraunces 64 px crem, în fante, sincron pe cuvânt: „Stai!” la 0,00, „Deci de asta” la 0,50, „fac așa.” la 1,30. Ghilimelele românești aurii se desenează la 1,52 (strokeDashoffset, 300 ms). Subtitrarea e ascunsă 0,00–1,90. Ieșire 1,90–2,20 (fade + slide 24 px spre stânga), exact când revin subtitrările: citatul mare și subtitrarea frazei următoare („Asta aud de fiecare dată…”) nu stau împreună pe ecran. Nu scriem „de fiecare dată”.
- Explică: Hook rostit și scris în 2 s. Ghilimelele arată că e reacția unui om care își vede harta, nu o promisiune.
- Acoperă tăietură: False · Reutilizare: Hook animat existent: card bleumarin cu text în fante

### B02 · 4.12–6.3 · overlay · zona: stânga-jos (x 96–696, y 688–816)
- Spus: …în clinică când cineva își vede pentru prima dată…
- Text pe ecran: Rebeca [Nume]
SYNAPTICA CLUJ
- Vizual: Lower-third crem, x 96–696, y 688–816, r 24, cu bară aurie 32×4. Rândul 1: „Rebeca [Nume]”, Fraunces 40, cărbune. Rândul 2: „SYNAPTICA CLUJ”, Inter Semibold 28, majuscule spațiate, salvie. Titlul profesional se adaugă doar după confirmare. Intră pe „clinică” (4,12) cu fade + slide 24 px și iese 6,00–6,30, înainte să intre cardul hărții (6,40), ca cele două să nu apară deodată.
- Explică: Arată cine vorbește și unde: o specialistă dintr-o clinică reală (pilonul 4).
- Acoperă tăietură: False · Reutilizare: nou: PanelCard, varianta lower-third

### B03 · 6.4–9.2 · overlay · zona: dreapta (x 1224–1824, y 160–720)
- Spus: …harta creierului său. Hai să-ți arăt și de ce.
- Text pe ecran: HARTA CREIERULUI
EVALUARE EEG
- Vizual: PanelCard crem în dreapta, x 1224–1824, y 160–720, cu intrare la 6,40 (fade + slide 24 px), după ce lower-third-ul a ieșit. Eticheta, pe două rânduri: „HARTA CREIERULUI” / „EVALUARE EEG”, Inter Semibold 24, majuscule, salvie. Pe „harta creierului” (6,66–7,58), MiniGrid 5×9 se desenează rând cu rând: cercuri de 48 px, contur de 3 px auriu închis #9F8A3F, stagger 15 ms. Cardul rămâne neschimbat peste tăietura de la 8,00, unde se trece natural de la cadru strâns la cadru larg.
- Explică: Arată concret ce înseamnă „harta creierului”: o grilă de 45 de cercuri.
- Acoperă tăietură: True · Reutilizare: nou: MiniGrid (refolosit în hook, lecție și capitolele 04 și 06)

### B04 · 9.2–18.967 · fullscreen_broll · zona: ecran complet
- Spus: La prima vedere pare doar o poză cu cercuri colorate. [îmbinare V1, 12,72→18,84] Haideți…
- Text pe ecran: Doar o poză cu cercuri?
Hartă EEG reală · exemplu
- Vizual: 9,20–9,50: cardul se extinde în 300 ms (ease-in-out) și acoperă tot cadrul exact la tăietura de la 9,50. Fundalul trece din crem în bleumarin. O fereastră centrată, x 384–1536, y 236–776, r 24, fond crem #FAF7F1, conține MiniGrid mare. Între 9,60 și 11,40, contururile se umplu cerc cu cerc (mască circulară, 40 ms pe cerc) cu harta reală 1 (Plan A: JPEG-ul original cerut clientului; Plan B: still-ul curățat de la ≈48,5 s, fără UI). Titlul „Doar o poză cu cercuri?” intră sus (y 120–200) în fante pe „pare” (10,14), Fraunces 64, crem. Sub fereastră (y 792–832), Inter Regular 30, crem 100%: „Hartă EEG reală · exemplu”; „anonimizat” se adaugă doar după acordul scris al clientului. Varianta de bază (V1) scoate din EDL sursa 12,72–18,84 (verificat pe audio: „colorate.” se termină ~12,68, „Haideți” începe ~18,88): scena rulează pe 9,20–12,72 și 18,84–18,967, iar îmbinarea e ascunsă sub ea. Fără linie de tăiere: întrebarea rămâne deschisă, iar vocea răspunde „Haideți să-ți arăt cât de simplu se citesc.” Scena iese prin tăietură directă la 18,967. În varianta C, scena se termină la 12,933, iar pe „colorate” (12,04) linia de tăiere aurie se desenează peste titlu (12,10–12,60).
- Explică: Arată obiectul real mare și lizibil: pare doar o poză colorată, dar se poate citi.
- Acoperă tăietură: True · Reutilizare: Cardul care se morfează în scenă (hook existent)

### B05 · 12.933–21.1 · overlay · zona: dreapta (x 1224–1824, y 160–720)
- Spus: Dar aceste cercuri arată de fapt cât de repede te enervezi, cât de mult dormi, cât de bine te concentrezi. Haideți să-ți arăt…
- Text pe ecran: Tipare ale activității creierului
Harta EEG nu măsoară direct emoții.
- Vizual: DOAR în varianta C (dacă clientul păstrează fraza; în bază, intervalul 12,72–18,84 e tăiat și beat-ul nu există). Pe tăietura de la 12,933, scena se strânge înapoi în cardul crem din dreapta (12,933–13,30). Camera rămâne la 100%, fără zoom pe twist. Sus în card: miniatura statică a hărții reale (x 1264–1784, y 200–440), fără bifă și fără paranteză care să coboare pe rânduri. Pe „cercuri” (13,36) apare titlul „Tipare ale activității creierului”, Fraunces 44. Nota „Harta EEG nu măsoară direct emoții.” (Inter Regular 30, cărbune 100%, pe două rânduri) intră abia după frază, la 18,70, nu peste „te enervezi”. Cardul rămâne peste tăietura de la 18,967 (în afara containerului de zoom) și iese 21,00–21,10, ca nota să stea ~2,4 s. În C nu apare foaia de parcurs, ca nota să fie singurul text nou. Fără iconițe de somn sau emoții; subtitrarea frazei nu are accente aurii.
- Explică: Doar în C: răspunde prudent la „doar o poză?” fără să valideze vizual fraza despre emoții și somn.
- Acoperă tăietură: True · Reutilizare: PanelCard + MiniGrid (fără ✕→✓)

### B06 · 18.967–21.167 · chapter · zona: sus-stânga (x 96–880, y 56–120)
- Spus: Haideți să-ți arăt cât de simplu se citesc.
- Text pe ecran: Cum se citește · 5 exemple · Ce se poate face
- Vizual: Pe tăietura de la 18,967 camera trece la 112% (909, 482). La 19,00 intră sus-stânga (fade + slide 24 px, 300 ms) o bandă crem, x 96–880, y 56–120, r 32, cu un singur rând fără cifre: „Cum se citește · 5 exemple · Ce se poate face”, Inter Semibold 30, cărbune, cu separatori auriu închis. Fără eticheta „CE URMEAZĂ”, fără animație de zbor și fără buclă promisă. Banda ține 19,00–21,10 și iese prin fade 21,00–21,10, înainte de MapReader. Nu apare pastila 01; titlul panoului MapReader ajunge. În varianta C, banda nu apare.
- Explică: Arată pe scurt structura videoului, într-un singur rând care se citește în 2 s.
- Acoperă tăietură: True · Reutilizare: nou: RoadmapStrip (stilul pastilei de capitol existente)

### B07 · 21.167–23.8 · fullscreen_broll · zona: ecran complet (MapReader)
- Spus: Fiecare cerc este o frecvență a creierului tău de la 1 la 45.
- Text pe ecran: Cum se citește harta
1 cerc = 1 frecvență
De la 1 la 45 Hz
- Vizual: MapReader pe crem apare exact pe tăietura de la 21,167, odată cu începutul real al lui „Fiecare” (~21,20). Fereastra (x 704–1824, y 120–776) conține harta 1 (Plan A: JPEG-ul original; Plan B: still-ul curățat). În panoul stâng: eticheta „01” (Inter Semibold 24, salvie) și titlul „Cum se citește harta”, Fraunces 52; pastila 01 nu mai apare peste scenă. Pe „cerc” (21,40), un inel bleumarin de 4 px înconjoară primul cerc, cel din stânga-sus. Pe „frecvență” (22,08), în panou apare „1 cerc = 1 frecvență”, Inter Semibold 36. Între 22,60 și 23,90, un evidențiator bleumarin parcurge cele 45 de cercuri rând cu rând (28 ms pe cerc). În același timp, contorul din panou urcă „1 Hz → 45 Hz” și se oprește pe „45” (23,72).
- Explică: Explică unitatea de bază și ordinea cercurilor: frecvențe crescătoare, rând cu rând.
- Acoperă tăietură: True · Reutilizare: nou: MapReader (același layout la toate inserturile)

### B08 · 23.8–26.88 · fullscreen_broll · zona: ecran complet (MapReader)
- Spus: …45. Sunt unde lente și unde rapide.
- Text pe ecran: Unde lente · Unde rapide
1–9 · 10–18 · 19–27 · 28–36 · 37–45 Hz
- Vizual: Pe banda-axă (x 616–696) apar intervalele rândurilor, aliniate cu grila: 1–9 · 10–18 · 19–27 · 28–36 · 37–45 Hz (Inter Semibold 24; 24,00–24,40, stagger 80 ms). În panoul stâng se desenează două unde auriu închis de 4 px, fiecare cu eticheta ei: una largă, lentă, pe „lente” (~25,6), și una deasă, rapidă, pe „rapide” (~26,4). Sincronizarea se face la ureche: vocea începe la ~24,90, nu la 24,70.
- Explică: Arată diferența dintre o undă lentă și una rapidă; fiecare rând are intervalul lui.
- Acoperă tăietură: False · Reutilizare: Unde EEG stilizate din hook

### B09 · 26.88–30.067 · fullscreen_broll · zona: ecran complet (MapReader)
- Spus: Sus sunt undele lente și jos sunt cele rapide.
- Text pe ecran: Sus: unde lente
Jos: unde rapide
- Vizual: Săgeata verticală de pe axă se desenează de sus în jos (26,88–27,40). Pe „Sus” (26,88): paranteză bleumarin pe rândul 1, eticheta „SUS: UNDE LENTE”, iar unda lentă alunecă lângă rândul de sus. Pe „jos” (28,62): paranteză pe rândul 5, eticheta „JOS: UNDE RAPIDE”, iar unda rapidă alunecă jos. Scena se încheie cu tăietură directă exact la 30,067.
- Explică: Regula de orientare: rândurile de sus sunt lente, cele de jos sunt rapide.
- Acoperă tăietură: True · Reutilizare: MapReader + unde stilizate

### B10 · 30.067–34.95 · overlay · zona: dreapta (x 1224–1824, y 120–820)
- Spus: Unde vezi albastru, înseamnă deficit. Zona respectivă lucrează prea puțin, este ca și o baterie scăzută.
- Text pe ecran: Albastru
sub valorile de referință
- Vizual: Cardul LegendGauge, crem, în dreapta (x 1224–1824, y 120–820), intră pe tăietura de la 30,067 cu fade + slide 24 px. Titlul: „Culorile hărții”, Fraunces 48. În partea stângă a cardului e o scală verticală (x 1264–1300, y 260–720), cu o bandă salvie la mijloc (y 430–550) etichetată „interval de referință”, Inter Semibold 24. Pe „albastru” (30,46), un eșantion circular de 64 px decupat dintr-un cerc albastru real coboară sub bandă (400 ms, ease-out). Pe „deficit” (31,24) apare „Albastru” (Inter Semibold 36), cu „sub valorile de referință” dedesubt (Inter 30). Fără baterie.
- Explică: Albastrul înseamnă o valoare sub intervalul de referință, nu o judecată despre creier.
- Acoperă tăietură: True · Reutilizare: nou: LegendGauge (eșantioane decupate din harta reală)

### B11 · 34.96–39.3 · overlay · zona: dreapta (x 1224–1824, y 120–820)
- Spus: Iar unde vezi roșu, înseamnă exces, adică creierul este turat la maxim.
- Text pe ecran: Roșu
peste valorile de referință
- Vizual: Rândul albastru coboară la 60% opacitate. Pe „roșu” (35,58), eșantionul roșu real urcă deasupra benzii. Pe „exces” (36,40) apare „Roșu”, cu „peste valorile de referință” dedesubt. Pe tăietura de la 38,233 camera trece la 112% (932, 411). Cardul stă în afara containerului de zoom, deci nu se mișcă. Fără turometru.
- Explică: Roșul înseamnă o valoare peste intervalul de referință.
- Acoperă tăietură: True · Reutilizare: LegendGauge

### B12 · 39.36–43.867 · overlay · zona: dreapta (x 1224–1824, y 120–820)
- Spus: Iar verde înseamnă echilibru, adică creierul își face treaba în ritmul său.
- Text pe ecran: Verde
în intervalul de referință
Reprezentare ilustrativă
sub · în · peste referință
- Vizual: Pe „verde” (39,72), eșantionul verde real se așază în bandă. Pe „echilibru” (40,50) apare „Verde”, cu „în intervalul de referință” dedesubt. La 43,00 toate rândurile revin la 100% opacitate; jos-dreapta în card apare „Reprezentare ilustrativă”, Inter 24. Între 43,40 și 43,80 cardul se strânge în MiniLegend: 520×72, trei eșantioane și textul „sub · în · peste referință”. MiniLegend rămâne jos în dreapta (x 1224–1744, y 748–820) în cadrele FRONTAL ale exemplelor și jos în panoul MapReader; pe 77,233–88,833 e ascunsă.
- Explică: Legenda completă devine un reper permanent pentru cele 5 hărți.
- Acoperă tăietură: False · Reutilizare: LegendGauge → nou: MiniLegend

### B13 · 43.867–46.9 · chapter · zona: pastilă (x 96–640, y 56–112)
- Spus: Uite așa arată epuizarea prin stres, adică burnoutul.
- Text pe ecran: 02 · 5 exemple de hărți
- Vizual: Pe tăietura de la 43,867 camera revine la 100% și intră pastila „02 · 5 exemple de hărți” (x 96, y 56–112, slide 24 px), fără puncte de progres: progresul îl arată doar cardul „EXEMPLUL 1 DIN 5”. Pastila iese după 3 s.
- Explică: Anunță structura: urmează 5 hărți, una câte una.
- Acoperă tăietură: True · Reutilizare: Pastila de capitol existentă

### B14 · 44.66–47.13 · overlay · zona: dreapta (x 1224–1824, y 160–600)
- Spus: …epuizarea prin stres, adică burnoutul.
- Text pe ecran: EXEMPLUL 1 DIN 5
Tipar întâlnit la stres prelungit
Exemplu ilustrativ, nu diagnostic.
- Vizual: PanelCard crem în dreapta (x 1224–1824, y 160–600), cu intrare pe „epuizarea” (44,66). Conține eticheta „EXEMPLUL 1 DIN 5” cu 5 puncte, titlul „Tipar întâlnit la stres prelungit” (Fraunces 44) și, dedesubt, „Exemplu ilustrativ, nu diagnostic.” (Inter Regular 30, cărbune 100%). MiniLegend rămâne sub card. Cuvântul „burnout” nu apare pe ecran și nu primește accent în subtitrare.
- Explică: Dă tiparului un nume descriptiv, fără etichetă de diagnostic.
- Acoperă tăietură: False · Reutilizare: PanelCard + MiniLegend

### B15 · 47.467–55.433 · screen_annotation · zona: ecran complet (MapReader)
- Spus: Jos de tot, pe frecvențele rapide, este doar roșu. În mod normal, creierul folosește viteza asta doar când este în alertă maximă.
- Text pe ecran: Jos: frecvențele rapide
Mult roșu: peste referință
Activare crescută
- Vizual: MapReader intră pe tăietura de la 47,467 (după tăierea pauzei), cu fade 300 ms și 104→100%. Plan A (recomandat): fereastra arată JPEG-ul original al hărții 1 (2048×943), cu Ken Burns lent 1,00→1,03; dispar UI-ul, moiré-ul și tăietura internă. Plan B, fără JPEG: still-ul curățat (cadru ≈48,5 s, corectat în perspectivă) pe tot 47,467–55,433, cu același Ken Burns. Footage-ul live nu se folosește aici: camera face un push de ~1,35× între 49,3 și 52,5 s, iar grila iese din cadru. Adnotările stau în containerul ferestrei și urmează Ken Burns-ul. Panoul stâng: „EXEMPLUL 1”, titlul „Tipar întâlnit la stres prelungit”, 5 puncte (primul plin), MiniLegend jos. Pe „Jos” (~47,52), o paranteză bleumarin pe marginea dreaptă a ferestrei cuprinde rândurile 4–5 (28–45 Hz). ReadingCard adaugă câte un rând: „Jos: frecvențele rapide” pe „rapide” (48,94); „Mult roșu: peste referință” pe „roșu” (50,02), când eșantionul roșu din MiniLegend trece de la 60% la 100% (fără puls); „Activare crescută” pe „viteza” (52,46). Fără grafic de alertă și fără semne de avertizare.
- Explică: Citim harta reală cu regulile tocmai învățate: unde ne uităm și ce înseamnă culoarea.
- Acoperă tăietură: True · Reutilizare: MapReader + ReadingCard + MiniLegend

### B16 · 55.433–63 · screen_annotation · zona: ecran complet (MapReader)
- Spus: Omul stă într-o alertă continuă, îi merg gândurile întruna și nu poate pune frână, este o minte care merge întruna.
- Text pe ecran: 28–45 Hz
Jos: frecvențele rapide
Mult roșu: peste referință
Activare crescută
- Vizual: Tăietura internă de la 55,433 nu se vede: în Plan A imaginea e aceeași (JPEG); în Plan B, fereastra trece de pe still pe sub-cadrul live (stabil), decupat cadru cu cadru prin omografie pe cele 4 colțuri ale grilei și aliniat pe aceeași grilă; dacă moiré-ul se vede la 1:1 (~57 s), rămâne still-ul. Îmbinarea pauzei (55,08→55,433) cade exact pe tăietură. Doi pași noi de citire, legați de cuvinte, fără simptome: pe „continuă” (57,08), paranteza de pe rândurile 4–5 primește eticheta „28–45 Hz” (Inter Semibold 30, bleumarin, pe o etichetă crem lipită de paranteză). Pe „frână” (60,52), fereastra trece în 400 ms (ease-in-out) pe un crop al rândurilor 4–5 din imaginea curată (JPEG sau still); banda-axă păstrează doar „28–36 · 37–45”, eșantionul roșu din MiniLegend alunecă pe bandă, lângă rânduri, iar punctul 1 se umple. ReadingCard rămâne neschimbat. Fără iconițe de simptome. Ieșire prin tăietură directă la 63,00.
- Explică: Ține ritmul cât vocea dă exemplul: fiecare frază aduce un pas nou de citire pe hartă, fără să pună simptome pe ecran.
- Acoperă tăietură: True · Reutilizare: MapReader + MiniLegend

### B17 · 63–65.033 · overlay · zona: dreapta (x 1224–1824, y 160–600)
- Spus: Aici este aproape totul albastru.
- Text pe ecran: EXEMPLUL 2 DIN 5
Aproape totul albastru
- Vizual: Cadru FRONTAL la 100%, după o schimbare curată de setup. PanelCard în dreapta intră pe tăietura de la 63,00, cu „EXEMPLUL 2 DIN 5” și 5 puncte, dintre care 2 pline. Pe „albastru” (64,28) apare „Aproape totul albastru”, cu eșantionul albastru alături. MiniLegend rămâne sub card.
- Explică: Anunță harta 2 și ce trebuie căutat pe ea.
- Acoperă tăietură: True · Reutilizare: PanelCard + MiniLegend

### B18 · 65.033–74.533 · screen_annotation · zona: ecran complet (MapReader)
- Spus: Îl vedem la oamenii care nu mai au chef de nimic, nici energie, nici măcar bucurie. E ca și cum creierul a tras frâna de mână ca să se apere de prea mult stres și durere.
- Text pe ecran: Aproape toată harta: albastru
Sub valorile de referință
- Vizual: MapReader intră pe tăietura de la 65,033 (în shots.txt e etichetat greșit LATERAL). Plan A: JPEG-ul original al hărții 2, cu Ken Burns 1,00→1,03. Plan B: still curat pe tot 65,033–74,533 (cel mai frontal cadru, corectat în perspectivă), fără bara „WhatsApp Image…”, fără bara de jos și fără „Activate Windows”. Footage-ul live nu se folosește aici: grila crește ~18% și urcă ~150 px între 70,5 și 72,0 s. Panoul: „EXEMPLUL 2”, titlul „Activitate sub referință”. Între 65,30 și 65,90 se desenează un contur bleumarin de 4 px (r 16) în jurul întregii grile. ReadingCard: „Aproape toată harta: albastru” la 65,90 și „Sub valorile de referință” la 67,00. Pe „tras frâna de mână” (70,72–71,66), în panou se desenează o iconiță liniară de frână de mână (120×120, auriu închis), iar maneta se ridică 12°. Fără text despre „apărare” și fără listă de simptome.
- Explică: Albastrul aproape peste tot înseamnă activitate sub referință. Frâna de mână e metafora Rebecăi și apare doar ca imagine.
- Acoperă tăietură: True · Reutilizare: MapReader + iconițe care se desenează

### B19 · 74.533–77.233 · screen_annotation · zona: ecran complet (MapReader)
- Spus: Doar că odată cu durerea a scăzut și bucuria.
- Text pe ecran: Aproape toată harta: albastru
Sub valorile de referință
- Vizual: Tăietura internă de la 74,533 nu se vede: în Plan A imaginea e aceeași; în Plan B, still → sub-cadrul live stabil, decupat prin omografie și aliniat pe aceeași grilă (still și aici dacă moiré-ul de la ~75 s se vede la 1:1). Pauza e tăiată exact pe tăietură, cu crossfade audio de 20 ms. Exact pe tăietură, iconița frânei se estompează, punctul 2 se umple, iar eșantionul albastru din MiniLegend trece la 100%. Fără bare cu emoții. Ieșire prin tăietură directă la 77,233.
- Explică: Închide exemplul 2 și mută atenția înapoi pe legenda culorilor.
- Acoperă tăietură: True · Reutilizare: MapReader + MiniLegend

### B20 · 77.233–79.667 · screen_annotation · zona: monitor + jos-dreapta (x 1000–1824, y 752–848)
- Spus: Aici, de la mijloc în jos, totul apare cu roșu.
- Text pe ecran: EXEMPLUL 3 DIN 5
De la mijloc în jos: mult roșu
- Vizual: Cadru LATERAL la 100%. Pe acest sub-cadru grila de pe monitor stă pe loc (măsurat, ±10 px), deci conturul se măsoară o dată și stă static în containerul CameraTrack: un contur bleumarin de 4 px (r 12) în jurul rândurilor 3–5, desenat de la „mijloc” (77,78) până la „roșu” (79,14). Conturul se stinge exact pe tăietura de la 79,667 și nu trece în cadrul următor. Lower-third crem (x 1000–1824, y 752–848) intră pe „mijloc”: eticheta „EXEMPLUL 3 DIN 5” (Inter Semibold 24) și „De la mijloc în jos: mult roșu” (Inter Semibold 30). MiniLegend e ascunsă pe 77,233–88,833, ca să nu se suprapună cu lower-third-ul. Bara de titlu și „Activate Windows” de pe monitor sunt blurate static în pre-procesare.
- Explică: Arată, direct pe harta reală din cadru, zona despre care vorbește.
- Acoperă tăietură: False · Reutilizare: nou: contur pe monitor + PanelCard (lower-third)

### B21 · 79.667–86.967 · overlay · zona: jos-dreapta (x 1000–1824, y 752–848)
- Spus: E un creier suprasaturat, omul nu are stare, mintea-i fuge în 10 locuri diferite, iar noaptea are un somn foarte agitat.
- Text pe ecran: De la mijloc în jos: mult roșu
Activitate rapidă crescută
- Vizual: Pe tăietura de la 79,667 camera trece la 110%, ancorată la (900, 450). Pe monitor nu mai apare nicio adnotare: aici camera se mișcă (marginile grilei alunecă până la ~120 px), deci un contur static ar aluneca. Mesajul îl preia lower-third-ul: exact pe tăietură, eticheta „EXEMPLUL 3 DIN 5” iese, iar sub „De la mijloc în jos: mult roșu” intră al doilea rând, „Activitate rapidă crescută” (Inter Semibold 30). Blur-ul de UI (bara de titlu, „Activate Windows”) urmează monitorul: dreptunghi animat cu keyframe-uri la 0,5 s sau mască pe toată banda de sus și de jos a ecranului, pe toată amplitudinea mișcării (pre-procesare, pasul 5). Până la 86,967 nu mai apare nimic: fără iconițe de somn sau de agitație, fără „nu are stare” pe ecran.
- Explică: Descrie doar ce arată harta: activitate crescută pe frecvențele rapide.
- Acoperă tăietură: True · Reutilizare: PanelCard (lower-third)

### B22 · 87.067–88.833 · overlay · zona: dreapta (x 1320–1824, y 560–656)
- Spus: Aici este complet diferit.
- Text pe ecran: EXEMPLUL 4 DIN 5
- Vizual: Prim-plan frontal; cadrul-flash de la 87,033 a fost eliminat. La 87,30 intră o etichetă mică crem în dreapta (x 1320–1824, y 560–656), cu fade + slide 24 px: „EXEMPLUL 4 DIN 5” și 5 puncte, dintre care 4 pline. MiniLegend e ascunsă, deci zona de jos rămâne liberă.
- Explică: Orientează privitorul: urmează o hartă diferită.
- Acoperă tăietură: False · Reutilizare: PanelCard

### B23 · 88.833–94.44 · screen_annotation · zona: ecran complet (MapReader)
- Spus: E un creier obosit, cu ceață mentală. Te trezești greu dimineața și simți că tragi de tine toată ziua.
- Text pe ecran: Un alt tipar
Frecvențele rapide: mult albastru
Sub valorile de referință
- Vizual: MapReader intră pe tăietura de la 88,833 cu harta 4. Plan A: JPEG-ul original, cu Ken Burns 1,00→1,03. Plan B: insertul de pe laptop (filmat în unghi, cadru stabil), corectat cu un corner-pin static (matrix3d din 4 colțuri măsurate) și decupat în interiorul ramei. Panoul: „EXEMPLUL 4”, titlul „Un alt tipar”. Pe „creier” (89,08), paranteza bleumarin cuprinde rândurile 3–5. ReadingCard: „Frecvențele rapide: mult albastru” pe „ceață” (89,92) și „Sub valorile de referință” pe „trezești” (91,04). Fără eticheta „creier obosit” și fără ceață animată.
- Explică: Aplică același mod de citire pe o hartă opusă celei de la exemplul 3.
- Acoperă tăietură: True · Reutilizare: MapReader

### B24 · 94.68–96.967 · overlay · zona: dreapta (x 1224–1824, y 160–600)
- Spus: Și așa arată un creier echilibrat.
- Text pe ecran: EXEMPLUL 5 DIN 5
Mult verde
- Vizual: Îmbinarea 94,44→94,68 (insert→FRONTAL) înghite tăietura de la 94,533. Camera e la 100%. PanelCard în dreapta intră pe îmbinare: „EXEMPLUL 5 DIN 5”. Pe „echilibrat” (96,20) apare „Mult verde” cu eșantionul verde alături, iar toate cele 5 puncte devin pline.
- Explică: Dă reperul de comparație: o hartă în intervalul de referință.
- Acoperă tăietură: True · Reutilizare: PanelCard + MiniLegend

### B25 · 96.967–98.58 · none · zona: cameră
- Spus: Mai sunt unele…
- Text pe ecran: 
- Vizual: Cadru LATERAL la 100%, fără grafică: Rebeca și harta verde reală pe monitor, cu blur pe „Activate Windows”.
- Explică: O scurtă respirație cu Rebeca și harta reală în același cadru.
- Acoperă tăietură: False · Reutilizare: —

### B26 · 98.58–103.05 · screen_annotation · zona: ecran complet (MapReader)
- Spus: …zone roșii, dar este firesc să fie așa, nu vrem să fim roboți.
- Text pe ecran: Câteva zone roșii: firesc
Echilibru, nu perfecțiune
- Vizual: Pe „zone” (98,58) intră MapReader (fade + 104→100%, 300 ms) cu harta 5 (Plan A: JPEG-ul original; Plan B: still-ul curățat de la ~104,2 s) și un Ken Burns 1,00→1,02. Scena acoperă mișcarea camerei spre monitor (99,6–103,0). Panoul: „EXEMPLUL 5”, titlul „Echilibru”. Pe „roșii” (98,86) se desenează inele bleumarin de 3 px în jurul celor 3–4 pete roșii de pe rândul 4 (coordonate măsurate pe imaginea curată). ReadingCard: „Câteva zone roșii: firesc” pe „firesc” (100,66) și „Echilibru, nu perfecțiune” pe „roboți” (102,42).
- Explică: Echilibrul nu înseamnă o hartă perfectă; abaterile mici sunt firești.
- Acoperă tăietură: True · Reutilizare: MapReader (imagine curată)

### B27 · 103.75–107.1 · screen_annotation · zona: ecran complet (MapReader)
- Spus: Vrem doar ca mintea noastră să aibă un echilibru sănătos.
- Text pe ecran: Verde: în intervalul de referință
- Vizual: După îmbinarea 103,05→103,75, în care dispare și tăietura internă de la 103,267, Plan A rămâne pe JPEG; în Plan B, fereastra trece de pe still pe insertul live, decupat prin omografie și aliniat pe aceeași grilă (still și aici dacă moiré-ul de la ~105 s se vede la 1:1). Pe „echilibru” (105,86) apare „Verde: în intervalul de referință”, iar eșantionul verde din MiniLegend urcă la 100%. Ieșire prin tăietură directă la 107,10.
- Explică: Arată ținta, o hartă cu mult verde, și închide seria celor 5 exemple.
- Acoperă tăietură: True · Reutilizare: MapReader

### B28 · 107.1–110.1 · chapter · zona: pastilă (x 96–640, y 56–112)
- Spus: Creierul nostru are 5 unde.
- Text pe ecran: 03 · Cele 5 unde
- Vizual: Pe tăietura de la 107,10 (FRONTAL, 100%) intră pastila „03 · Cele 5 unde” și iese după 3 s.
- Explică: Trecem de la hartă la undele care o compun.
- Acoperă tăietură: True · Reutilizare: Pastila de capitol existentă

### B29 · 107.1–113.4 · overlay · zona: dreapta (x 1224–1824, y 160–720)
- Spus: Creierul nostru are 5 unde. Avem nevoie de toate 5 în mod egal ca să funcționăm sănătos și corect.
- Text pe ecran: 5 tipuri de unde
Fiecare undă are rolul ei
Reprezentare ilustrativă
- Vizual: PanelCard crem în dreapta (x 1224–1824, y 160–720) cu WaveRow mini: 5 carduri mici așezate unul lângă altul, de la stânga la dreapta (x 1264–1784, y 300–540, câte 92 px, r 12, contur salvie 40%), fiecare cu o undă scurtă auriu închis, tot mai deasă spre dreapta, fără nume. Forma e intenționat diferită de grila hărții (carduri pe orizontală, nu rânduri), ca să nu sugereze că fiecare rând al hărții e o undă. Pe „5” (108,26) apare titlul „5 tipuri de unde” (Fraunces 44), iar undele se desenează de la stânga la dreapta, cu stagger 120 ms. La 110,24 apare „Fiecare undă are rolul ei” (Inter Semibold 30). Undele nu devin egale niciun moment. Jos-dreapta în card: „Reprezentare ilustrativă”, Inter 24. Între 113,10 și 113,40 cardul se extinde în scena full-screen.
- Explică: Introduce undele ca 5 tipuri de activitate, fără să le lege de rândurile hărții și fără afirmația „în mod egal”.
- Acoperă tăietură: False · Reutilizare: nou: WaveRow (mini → full-screen → panou)

### B30 · 113.4–120.233 · fullscreen_broll · zona: ecran complet
- Spus: De delta avem nevoie în timpul somnului profund, de teta avem nevoie pentru relaxarea profundă.
- Text pe ecran: Delta · somn profund
Teta · relaxare profundă
mai lente → mai rapide
Reprezentare ilustrativă
- Vizual: WaveRow full-screen pe bleumarin: 5 carduri unul lângă altul, x 136–1784, y 168–600 (câte 312 px, spațiu 22 px, r 24, contur salvie 40%). În fiecare card: numele sus (Fraunces 48, crem), o undă scurtă la mijloc (tot mai deasă de la stânga la dreapta) și rolul jos (Inter Semibold 30, crem, pe cel mult 2 rânduri). Sub carduri (y 616–648), o săgeată orizontală subțire „mai lente → mai rapide”, Inter 24, auriu; nu există săgeată verticală și nimic nu seamănă cu axa din MapReader. Cardurile inactive sunt la 40%; cel activ are contur și undă aurii. Pe „delta” (114,08) se aprinde Delta, cu o lună liniară; „somn profund” apare pe „somnului” (115,60). Pe „teta” (117,52) se aprinde Teta, cu o frunză liniară; „relaxare profundă” apare pe „relaxarea” (118,84). Sub scenă rămân tăietura de la 117,133 și pauza tăiată 116,72–116,88. Intervalele în Hz rămân ascunse; doar după confirmarea lor, săgeata devine o axă 1–45 Hz cu benzile marcate ca segmente (Delta și Teta, amândouă în 1–9 Hz). Jos-dreapta (y 800–832), Inter 24, crem: „Reprezentare ilustrativă”.
- Explică: Prezintă rolul fiecărei unde, una câte una, de la lent la rapid, fără corespondență falsă cu rândurile hărții.
- Acoperă tăietură: True · Reutilizare: WaveRow + estetica „unde aurii pe întuneric” din hook

### B31 · 120.233–129.9 · overlay · zona: peste monitor (x 960–1824, y 104–784)
- Spus: Alfa avem nevoie pentru calmitate și liniște. Beta este viteza de zi cu zi, pentru gândire, concentrare și pentru focus. Și gama ajută la integrarea informațiilor.
- Text pe ecran: Alfa · calm și liniște
Beta · gândire, concentrare
Gama · integrarea informațiilor
Reprezentare ilustrativă
- Vizual: Pe tăietura de la 120,233 fundalul bleumarin dispare și apare cadrul LATERAL. În același timp, WaveRow se strânge în 450 ms într-un panou bleumarin x 960–1824, y 104–784, r 24, care acoperă toată harta de pe monitor (grila reală: x ≈ 1016–1844, cu drift vertical ~70 px); fața e la x ≤ 630 în tot segmentul, deci rămâne liberă. În panou, cele 5 carduri stau tot unul lângă altul (x 1000–1784, y 168–520, câte 144 px), cu numele în Fraunces 32: un rând orizontal de carduri, nu o listă de rânduri care s-ar suprapune cu rândurile hărții. Sub carduri (y 568–616), rolul undei active, Inter Semibold 36, crem. Alfa se aprinde pe „Alfa” (~120,40), cu cercuri concentrice, iar „Alfa · calm și liniște” apare la 121,80. Beta se aprinde pe „Beta” (123,22), cu o țintă liniară, iar „Beta · gândire, concentrare” apare la 125,40. Gama se aprinde pe „gama” (127,94), cu câteva puncte care se leagă liber (formă clar diferită de simbolul logo), iar „Gama · integrarea informațiilor” apare la 128,88. Jos-dreapta în panou: „Reprezentare ilustrativă”, Inter 24. Bara de titlu, colțul din dreapta-jos al ecranului și marginea de grilă care iese la x 1824–1844 primesc blur pe un dreptunghi animat după drift (pre-procesare, pasul 5).
- Explică: Completează lista celor 5 unde, cu Rebeca din nou în cadru.
- Acoperă tăietură: True · Reutilizare: WaveRow (panou) + iconițe liniare

### B32 · 129.9–133.05 · fullscreen_broll · zona: ecran complet
- Spus: Nu există o frecvență mai bună sau mai rea.
- Text pe ecran: Nicio undă nu e bună sau rea
Fiecare are rolul ei
Reprezentare ilustrativă
- Vizual: Între 129,90 și 130,20 panoul se extinde din nou pe tot ecranul (WaveRow full-screen) și acoperă panoramarea camerei spre frontal (~130,2–131,8). Pe „există” (130,62) toate cele 5 carduri devin aurii deodată, fiecare cu amplitudinea ei: fără bare egale, fără balanță. Jos-centru (y 660–760), Fraunces 56 crem: „Nicio undă nu e bună sau rea” la 130,62, apoi „Fiecare are rolul ei” la 131,66. Jos-dreapta: „Reprezentare ilustrativă”, Inter 24. Ieșire prin tăietură la 133,05, după „rea.” și înainte de „Avem” (~133,15).
- Explică: Ideea-cheie: nu există unde „rele”, contează proporțiile dintre ele.
- Acoperă tăietură: True · Reutilizare: WaveRow full-screen

### B33 · 133.05–135.833 · none · zona: cameră
- Spus: Avem nevoie de toate 5 în mod egal.
- Text pe ecran: 
- Vizual: FRONTAL la 100%, fără grafică. Pe ecran nu apare nimic despre „în mod egal”. Dacă se aprobă tăierea V3, segmentul dispare.
- Explică: Rebeca revine ca ancoră înainte de capitolul emoțional.
- Acoperă tăietură: False · Reutilizare: —

### B34 · 135.833–138.42 · chapter · zona: pastilă (x 96–640, y 56–112)
- Spus: Știu că de multe ori știi și tu ce ai de făcut.
- Text pe ecran: 04 · Nu e lipsă de voință
- Vizual: Pe tăietura de la 135,833 camera trece la 110% (947, 355) și intră pastila „04 · Nu e lipsă de voință”, care iese după 3 s.
- Explică: Marchează schimbarea de ton, de la hartă la experiența omului (pilonul 1).
- Acoperă tăietură: True · Reutilizare: Pastila de capitol existentă

### B35 · 138.42–146.8 · overlay · zona: stânga (x 96–696, y 160–720)
- Spus: Vrei să te pui în pat să dormi și te foiești. Vrei să te concentrezi, dar mintea îți fuge în 10 părți. Vrei să fii calm, dar explodezi din orice.
- Text pe ecran: Vrei… / Dar…
să dormi → somn greu de prins
să te concentrezi → concentrare care fuge
să fii calm → reacții prea mari la stres
- Vizual: CompareCard crem în stânga (x 96–696, y 160–720), cu antet pe două coloane: „Vrei…” (salvie) și „Dar…” (cărbune). Rândul 1 intră pe „pat” (139,20): „să dormi” → „somn greu de prins”; săgeata auriu închis dintre coloane se desenează pe „foiești” (140,16). Rândul 2 intră exact pe tăietura de la 140,933, când camera revine la 100%: „să te concentrezi” → „concentrare care fuge”, pe „fuge” (142,88). Rândul 3: „să fii calm”, pe „calm” (144,94) → „reacții prea mari la stres”, pe „explodezi” (145,36). Cardul iese pe tăietura de la 146,80.
- Explică: Diferența dintre intenție și ce se întâmplă, formulată ca situații, nu ca etichete despre persoană.
- Acoperă tăietură: True · Reutilizare: Cardul crem checklist, adaptat în CompareCard

### B36 · 146.8–148.68 · zoom_punch · zona: cameră
- Spus: Nu te mai învinovăți.
- Text pe ecran: 
- Vizual: Îmbinarea 146,80→147,02 scurtează pauza pe tăietura existentă. Camera pornește la 108% și face un push lent (ease-in-out) până la 113% (ancoră 949, 368), pe tot segmentul, până la 155,533. Doar fața, fără grafică. Pauza dintre „învinovăți” și „Nu este” rămâne netăiată.
- Explică: Ascunde jump-cut-ul și apropie privitorul de momentul emoțional.
- Acoperă tăietură: True · Reutilizare: CameraTrack (push lent)

### B37 · 148.68–151.2 · overlay · zona: stânga (x 96–696, y 300–560)
- Spus: Nu este vina ta. De fapt,
- Text pe ecran: „Nu este vina ta.”
- Vizual: QuoteCard bleumarin în stânga (x 96–696, y 300–560, r 24). Pe „Nu este” (148,68) apare „Nu este vina ta.”, Fraunces 60 crem; ghilimelele aurii se desenează. Pe „vina” (149,14) se desenează o subliniere aurie. Ieșire 151,00–151,20.
- Explică: Pilonul 1, nu e lipsă de voință: mută explicația de la caracter la creier.
- Acoperă tăietură: False · Reutilizare: nou: QuoteCard (stilul cardului din hook)

### B38 · 151.24–155.533 · overlay · zona: dreapta (x 1224–1824, y 160–720)
- Spus: …problema poate fi că creierul tău a rămas blocat pe o frecvență nepotrivită.
- Text pe ecran: Un dezechilibru între frecvențe
Un tipar care se poate antrena
Reprezentare ilustrativă
- Vizual: PanelCard crem în dreapta cu WaveRow mini (5 carduri mici, unul lângă altul). De la „poate” (151,24), cele 5 unde se mișcă normal. Pe „rămas” (152,94), în 300 ms, unda din cardul 4 (Beta) devine prea amplă, iar cea din cardul 3 (Alfa) prea slabă. Pe „blocat” (153,24) apare „Un dezechilibru între frecvențe”, iar pe „frecvență” (154,30) „Un tipar care se poate antrena” (mutat de pe „nepotrivită”, ca să nu se suprapună cu bumper-ul din V4). Fără lacăt și fără un ac înțepenit pe o singură undă. Jos-dreapta, Inter 24: „Reprezentare ilustrativă”.
- Explică: Arată ce înseamnă de fapt „frecvență nepotrivită”: proporții ieșite din echilibru, care se pot antrena (pilonul 3).
- Acoperă tăietură: False · Reutilizare: WaveRow mini

### B39 · 155.8–161.1 · overlay · zona: dreapta (x 1224–1824, y 160–720)
- Spus: Iar harta creierului îți arată exact care este această frecvență pe care este blocat creierul tău,
- Text pe ecran: Harta arată ce frecvențe
ies din intervalul de referință
- Vizual: Pe îmbinarea 155,533→155,80 camera revine la 100%, iar cardul își schimbă conținutul: miniatura hărții reale (imagine curată). O lupă bleumarin trece peste miniatură (156,20–158,60) și marchează, unul câte unul, 3–4 cercuri răspândite pe rânduri diferite, cu inele de 3 px; pe „frecvență” (158,68) inelele rămân aprinse. Lupa nu se oprește pe un rând întreg și nu evidențiază o singură frecvență. Textul: „Harta arată ce frecvențe ies din intervalul de referință”. Cuvântul „exact” nu apare pe ecran.
- Explică: Rolul hărții, formulat corect: arată mai multe abateri de la referință, nu o singură frecvență „blocată”.
- Acoperă tăietură: True · Reutilizare: Imaginea curată a hărții + iconiță lupă

### B40 · 161.1–165.533 · overlay · zona: dreapta (x 1224–1824, y 160–720)
- Spus: de ce reacționezi de cele mai multe ori așa și de ce te simți exact așa cum te simți.
- Text pe ecran: Un punct de plecare
Harta EEG nu pune un diagnostic.
- Vizual: Pe tăietura de la 161,10 camera trece la 112% (990, 320), iar textul din card se schimbă în „Un punct de plecare” (Fraunces 44), cu „Harta EEG nu pune un diagnostic.” dedesubt (Inter Regular 30, cărbune 100%). Nimic despre ce simte sau cum reacționează omul. Dacă se aprobă tăierea V4, acest beat și cel anterior dispar.
- Explică: Pune harta la locul ei: un punct de plecare pentru discuție, nu un verdict.
- Acoperă tăietură: True · Reutilizare: PanelCard

### B41 · 165.533–169.3 · chapter · zona: pastilă + dreapta (x 1224–1824, y 160–720)
- Spus: După ce vedem harta creierului tău și vedem pe ce frecvență este blocat,
- Text pe ecran: 05 · Două variante
Harta ta · evaluare EEG
- Vizual: Pe tăietura de la 165,533 camera revine la 100% și intră pastila „05 · Două variante”, care iese după 3 s. În dreapta, FlowFork: pe „harta” (166,40) se desenează nodul „Harta ta · evaluare EEG”, cu o iconiță de grilă.
- Explică: Arată ordinea: primul pas e mereu evaluarea EEG.
- Acoperă tăietură: True · Reutilizare: Pastila de capitol + nou: FlowFork (linia aurie din „O evaluare simplă”)

### B42 · 169.3–173.08 · overlay · zona: dreapta (x 1224–1824, y 160–720)
- Spus: avem două terapii prin care te putem ajuta să-ți reglăm creierul.
- Text pe ecran: A · Programul cu casca
B · Neurofeedback
- Vizual: Pe „două” (169,62), linia auriu închis se bifurcă spre „A · Programul cu casca” și „B · Neurofeedback”. Atât: fără sub-etichetă și fără notă aici, ca textul să se poată citi în 3,8 s. Nota medicală se mută pe cardul B (185,467), unde se referă clar la neurofeedback și nu spune nimic despre cască. Cuvântul „terapie” nu apare pe ecran și nu primește accent în subtitrare.
- Explică: Prezintă cele două variante în ordine, fără text în plus.
- Acoperă tăietură: False · Reutilizare: FlowFork

### B43 · 173.467–179.267 · overlay · zona: dreapta (x 1264–1824, y 160–600)
- Spus: Prima variantă este terapia cu casca. Îți setăm un protocol personalizat, țintit pe problema ta.
- Text pe ecran: A · Programul cu casca
Protocol personalizat
pornind de la harta ta EEG
- Vizual: Pe îmbinarea 173,08→173,467 camera trece la 110%, ancorată la (700, 1080): casca pe care Rebeca o ridică și o deschide (~175,5–179,3) rămâne în cadru (marginea ei ≈ x 194), iar fața ajunge la x ≈ 1155. Cardul A crem intră în dreapta pe îmbinare (x 1264–1824, y 160–600), la ~109 px de față, și nu atinge casca. Pe „variantă” (~174,0) apare „A · Programul cu casca” (Fraunces 40). Pe „personalizat” (176,52) apare „Protocol personalizat”, iar pe „țintit” (177,68) „pornind de la harta ta EEG”. Fără nume de producător și fără mecanism.
- Explică: Explică prima variantă într-o frază, fără termeni de tratament.
- Acoperă tăietură: True · Reutilizare: PanelCard

### B44 · 179.267–185.467 · overlay · zona: dreapta (x 1224–1824, y 160–720)
- Spus: Protocolul personalizat este setat în funcție de problema pe care o identificăm în harta creierului.
- Text pe ecran: Harta ta → setări personalizate
Reprezentare ilustrativă
- Vizual: Pe tăietura de la 179,267 camera revine la 100%, iar cardul se schimbă: miniatura MiniGrid cu un rând evidențiat, o săgeată auriu închis și SliderSet cu 3 glisoare care se reglează pe „setat” (181,02). Etichetele „liniște · energie · focus” apar doar după confirmare. Pe „identificăm” (183,38), rândul evidențiat se conturează o dată. Textul: „Harta ta → setări personalizate”. Jos-dreapta, Inter 24: „Reprezentare ilustrativă”.
- Explică: Cauză → efect: setările pornesc de la ce s-a măsurat pe hartă (Rigoare).
- Acoperă tăietură: True · Reutilizare: MiniGrid + nou: SliderSet

### B45 · 185.467–188.467 · overlay · zona: dreapta (x 1224–1824, y 160–600)
- Spus: Iar a doua variantă este terapia cu neurofeedback.
- Text pe ecran: B · Neurofeedback
antrenament cerebral non-invaziv
Nu înlocuiește consultul medical.
- Vizual: Pe tăietura de la 185,467 camera trece la 112% (940, 342) și intră cardul B, cu aceeași formă ca A: „B · Neurofeedback”. La 185,80, jos în card, apare nota „Nu înlocuiește consultul medical.” (Inter Regular 30, cărbune 100%). Pe „neurofeedback” (187,50) apare, pe două rânduri, „antrenament cerebral” / „non-invaziv”. Nota rămâne la baza cardului și în comparația cu sala, până la 193,82, ca să se poată citi.
- Explică: Numește a doua variantă cu vocabularul brandului și spune onest limita ei.
- Acoperă tăietură: True · Reutilizare: PanelCard

### B46 · 188.467–193.82 · overlay · zona: dreapta (x 1224–1824, y 160–720)
- Spus: Așa cum mergi la sală ca să-ți antrenezi corpul, vii la clinica Synaptica și îți antrenăm creierul.
- Text pe ecran: Corpul: antrenament la sală
Creierul: antrenament prin repetiție
Nu înlocuiește consultul medical.
- Vizual: Pe tăietura de la 188,467 camera revine la 100%, iar cardul devine o comparație pe două rânduri. Pe „sală” (189,08) se desenează o ganteră liniară, cu textul „Corpul: antrenament la sală”. Pe „antrenăm” (192,82) se desenează o rețea liberă de câteva puncte legate, în auriu închis #9F8A3F, cu o formă clar diferită de simbolul logo, cu textul „Creierul: antrenament prin repetiție”. Nota „Nu înlocuiește consultul medical.” rămâne la baza cardului.
- Explică: Metafora sălii: e vorba de antrenament prin repetiție, nu de o intervenție.
- Acoperă tăietură: True · Reutilizare: Iconițe care se desenează (rețea simplă, nu simbolul logo)

### B47 · 193.82–198.733 · real_broll_slot · zona: ecran complet
- Spus: Cum facem asta? Cu 5 electrozi pe cap care captează activitatea creierului tău
- Text pe ecran: Cum arată o ședință
Senzori mici, puși pe cap
Reprezentare ilustrativă
- Vizual: VerticalClipScene pe bleumarin intră pe „Cum” (193,82), cu fade de 300 ms. Card portret x 120–552, y 72–840, r 24, cu cabluri.mov 0,0–4,6 s: senzorii în palma Rebecăi. În coloana dreaptă (x 648–1824), titlul „Cum arată o ședință” (Fraunces 56 crem) apare la 193,90. Pasul 1: un contur de cap, 3 px, auriu. Pe „electrozi” (195,26) apar pe creștet câteva puncte discrete, fără puncte pe urechi, cu textul „Senzori mici, puși pe cap”, exact ce spune vocea. Cifra „5” și poziția („pe scalp și urechi”) apar doar după confirmarea clientului. Pe „captează” (196,74), o undă aurie curge de la cap spre dreapta. Jos-dreapta, pe toată scena ședinței (193,82–204,00): „Reprezentare ilustrativă”, Inter 24, crem. Pauza tăiată 195,86–196,16 e sub scenă.
- Explică: Arată ce se pune concret pe cap: ceva mic și simplu, care reduce teama de „aparat”.
- Acoperă tăietură: False · Reutilizare: nou: VerticalClipScene (B-roll vertical în card portret)

### B48 · 198.733–201.233 · real_broll_slot · zona: ecran complet
- Spus: în timp ce tu asculți muzică și te uiți la televizor.
- Text pe ecran: Muzică și imagini pe ecran
- Vizual: Exact pe tăietura de la 198,733, cardul portret trece prin crossfade de 300 ms la neurofeedback.mov 1,0–3,5 s: televizorul cu inelul animat. Pasul 2: pe „muzică” (199,72) se desenează căștile, iar pe „televizor” (200,56) un ecran. Textul: „Muzică și imagini pe ecran”. „Reprezentare ilustrativă” rămâne jos-dreapta.
- Explică: Arată ce face omul în timpul ședinței: nimic dificil.
- Acoperă tăietură: True · Reutilizare: VerticalClipScene

### B49 · 201.233–204 · real_broll_slot · zona: ecran complet
- Spus: Acești senzori captează activitatea creierului tău.
- Text pe ecran: Non-invaziv · senzorii doar citesc
- Vizual: Pe tăietura de la 201,233, cardul trece la cabluri.mov 9,3–12,07 s: amplificatorul ținut în mâini. Logo-ul NeurOptimal se vede de la ~10,7 s; rămâne doar cu acordul clientului, altfel primește blur. Pasul 3: se desenează drumul cap → amplificator → calculator, iar unda curge într-un singur sens, spre calculator. Pe „captează” (202,26) apare cipul „Non-invaziv · senzorii doar citesc”. „Reprezentare ilustrativă” rămâne jos-dreapta. Scena iese la 204,00 cu fade de 300 ms, direct pe Rebeca la 112%.
- Explică: Arată drumul semnalului: senzorii doar citesc, nimic nu e trimis spre creier.
- Acoperă tăietură: True · Reutilizare: VerticalClipScene

### B50 · 204–207.6 · overlay · zona: dreapta (x 1224–1824, y 160–600)
- Spus: Durata unei ședințe de neurofeedback este de 33 de minute,
- Text pe ecran: O ședință:
aproximativ 33 de minute
- Vizual: FRONTAL la 112% (942, 380). PanelCard în dreapta cu TimerRing: arcul auriu închis se desenează de la 0 la 33 între 204,60 și 206,94. Pe „33” (206,58) apare, pe două rânduri, „O ședință:” / „aproximativ 33 de minute”, doar după confirmare.
- Explică: Arată durata concretă a unei ședințe.
- Acoperă tăietură: False · Reutilizare: nou: TimerRing

### B51 · 207.68–210.967 · overlay · zona: dreapta (x 1224–1824, y 160–600)
- Spus: în care creierul tău este ținut în prezent.
- Text pe ecran: Auzi o pauză scurtă în muzică
Reprezentare ilustrativă
(doar după confirmare)
- Vizual: Doar dacă clientul confirmă mecanismul: în card se desenează bucla de feedback, care se închide prin căști: undă → calculator → „‖” în muzică → iconiță de căști (sau ureche). Nicio săgeată nu intră în cap sau în senzori. Pe „prezent” (210,18) apare textul „Auzi o pauză scurtă în muzică”. Jos-dreapta în card: „Reprezentare ilustrativă”, Inter 24. Fără confirmare, cardul iese la 208,00 și Rebeca rămâne fără grafică. „Ținut în prezent” nu se scrie pe ecran.
- Explică: Arată feedback-ul ca sunet: o pauză scurtă în muzică, auzită în căști; nimic nu e trimis spre creier.
- Acoperă tăietură: False · Reutilizare: FlowFork (variantă buclă)

### B52 · 210.967–213.18 · chapter · zona: pastilă + stânga (x 96–696, y 160–720)
- Spus: Nu-ți promit minuni de pe o zi pe alta,
- Text pe ecran: 06 · Pas cu pas
Schimbarea cere timp și repetiție.
- Vizual: Pe îmbinarea 210,967→211,20 camera revine la 100%, apoi face un push lent până la 106% pe tot cadrul de 15 s (până la 226,167). Intră pastila „06 · Pas cu pas”. PanelCard crem în stânga (x 96–696, y 160–720): pe „promit” (~211,74) apare „Schimbarea cere timp și repetiție.” (Fraunces 40). Cuvântul „minuni” nu apare.
- Explică: Setează așteptări realiste, spuse calm (Onestitate).
- Acoperă tăietură: True · Reutilizare: Pastila de capitol + PanelCard

### B53 · 213.18–215.72 · overlay · zona: stânga (x 96–696, y 160–720)
- Spus: creierul învață orice obicei prin repetiție.
- Text pe ecran: Se învață prin repetiție
- Vizual: În același card, sub titlu, o cărare punctată între două puncte (x 136–656, y 420). Pe „repetiție” (214,90), un punct auriu închis o parcurge de 3 ori, câte 220 ms pe trecere, iar cărarea devine o linie plină.
- Explică: Arată cum se formează un obicei: fiecare repetare întărește drumul.
- Acoperă tăietură: False · Reutilizare: nou: cărare care se întărește

### B54 · 215.72–219.7 · overlay · zona: stânga (x 96–696, y 160–720)
- Spus: Tocmai de asta, pentru a-l scoate de pe pilotul automat pe care este blocat,
- Text pe ecran: pilot automat → un drum nou, exersat
- Vizual: Lângă cărare se desenează o buclă circulară salvie, cu eticheta „pilot automat”, pe „pilotul automat” (217,74). La 219,00, o cărare aurie nouă iese tangent din buclă. Textul: „Un drum nou, exersat”. Cuvântul „blocat” nu apare.
- Explică: Explică de ce e nevoie de antrenament: un tipar vechi se schimbă prin exercițiu.
- Acoperă tăietură: False · Reutilizare: nou

### B55 · 219.78–226.167 · overlay · zona: stânga (x 96–696, y 160–720)
- Spus: trebuie 20 de ședințe, 20 de repetări ca să învețe noul mod de a funcționa sănătos.
- Text pe ecran: Program recomandat:
aproximativ 20 de ședințe
Numărul diferă de la o persoană la alta.
- Vizual: Cardul devine un DotCounter: o grilă 4×5 de puncte de 28 px, cu contur auriu închis, care se umplu unul câte unul între „20” (220,60) și „repetări” (223,46), câte ~140 ms fiecare. La 220,60 apare, pe două rânduri, „Program recomandat:” / „aproximativ 20 de ședințe” (doar după confirmare). La 222,14 apare, în Inter Regular 30, cărbune 100%, pe două rânduri: „Numărul diferă” / „de la o persoană la alta.”. La final nu apare niciun „creier vindecat” și nicio bifă de rezultat. Cuvântul „sănătos” nu apare.
- Explică: Explică de ce e vorba de un program, nu de o ședință: contează numărul de repetări.
- Acoperă tăietură: False · Reutilizare: nou: DotCounter

### B56 · 226.167–229.567 · real_broll_slot · zona: ecran complet
- Spus: În programul cu casca urmărim progresul. Facem scanarea,
- Text pe ecran: Programul cu casca: măsurăm și comparăm
1 · Scanare inițială
- Vizual: Pe tăietura de la 226,167 intră VerticalClipScene pe bleumarin. În cardul portret (x 120–552, y 72–840) rulează harta.mov de la 0,0 s: casca închisă, cu harta pe monitor în fundal, apoi casca se deschide. În dreapta, pe „urmărim” (227,24), apare titlul „Programul cu casca: măsurăm și comparăm” (Fraunces 56 crem, pe două rânduri), care nu presupune niciun progres. ProgressSteps, cu linie aurie și cercuri numerotate: pasul 1, „Scanare inițială”, pe „scanarea” (228,94).
- Explică: Leagă casca de măsurare: urmărim cu date, fără să promitem un rezultat.
- Acoperă tăietură: True · Reutilizare: VerticalClipScene + ProgressSteps (din „O evaluare simplă”)

### B57 · 229.567–233.07 · real_broll_slot · zona: ecran complet
- Spus: măsurăm activitatea, facem din nou scanarea și măsurăm activitatea,
- Text pe ecran: 2 · Scanare de control
- Vizual: Tăietura de la 229,567 rămâne sub scenă. harta.mov continuă (3,4–6,9 s) și se văd electrozii din interiorul căștii. Între pași se desenează un segment punctat cu eticheta „ședințe”, fără număr. Pasul 2, „Scanare de control”, apare pe „din nou” (231,30).
- Explică: Arată al doilea punct de măsurare, după ședințe.
- Acoperă tăietură: True · Reutilizare: ProgressSteps

### B58 · 233.07–237.433 · real_broll_slot · zona: ecran complet
- Spus: iar la final punem cele două hărți una lângă alta și vedem ce s-a schimbat.
- Text pe ecran: 3 · Comparăm măsurătorile
Scanarea 1 · Scanarea 2
Reprezentare ilustrativă
- Vizual: harta.mov 6,9–11,27 s. Pasul 3, „Comparăm măsurătorile”, apare pe „final” (233,30). Pe „lângă” (234,96), două foi identice cu MiniGrid alunecă una lângă alta: doar contur, fără culori, cu etichetele „Scanarea 1” și „Scanarea 2”. Pe „vedem” (235,68), o lupă le parcurge sincron, rând cu rând. Jos-dreapta: „Reprezentare ilustrativă”, Inter 24, crem. Fără „Înainte / După”, fără morph roșu→verde, fără bife. Ieșire prin tăietură la 237,433.
- Explică: Progresul se judecă din măsurători comparate, nu din impresii, fără să promitem vreun rezultat.
- Acoperă tăietură: True · Reutilizare: ProgressSteps + MiniGrid

### B59 · 237.433–239.933 · chapter · zona: pastilă (x 96–640, y 56–112)
- Spus: Poate că nu este ușor să te uiți în interior,
- Text pe ecran: 07 · Primul pas
- Vizual: Pe tăietura de la 237,433 Rebeca revine la 100% și intră pastila „07 · Primul pas”, care iese la 239,70. Nicio altă grafică.
- Explică: Semnalează finalul și pasul următor.
- Acoperă tăietură: True · Reutilizare: Pastila de capitol existentă

### B60 · 239.933–244.25 · zoom_punch · zona: cameră
- Spus: dar este mult mai ușor când cineva te ajută să înțelegi de ce tu trăiești lucrurile astea.
- Text pe ecran: 
- Vizual: Pe tăietura de la 239,933 camera trece la 112% (913, 358). Doar fața, fără grafică: o respirație înainte de CTA.
- Explică: Ascunde jump-cut-ul și lasă loc empatiei înainte de CTA.
- Acoperă tăietură: True · Reutilizare: CameraTrack

### B61 · 245.28–250.4 · cta · zona: stânga (x 96–696, y 160–720)
- Spus: Completează formularul de mai jos și te sunăm noi ca să programăm harta creierului tău la Synaptica Cluj.
- Text pe ecran: 1 · Completezi formularul
2 · Te sunăm noi
3 · Programăm evaluarea EEG
- Vizual: Îmbinarea 244,25→245,28 face să dispară tăietura de la 244,667, iar camera revine la 100%. În stânga (x 96–696, y 160–720), un card crem cu o linie verticală auriu închis și 3 cercuri numerotate, cu iconițe care se desenează: „Completezi formularul” pe „Completează” (~245,40), „Te sunăm noi” pe „sunăm” (247,22), „Programăm evaluarea EEG” pe „programăm” (247,90).
- Explică: Arată ce se întâmplă concret după click; primul pas e evaluarea.
- Acoperă tăietură: True · Reutilizare: Scena „O evaluare simplă” în 3 pași (adaptată pe coloană)

### B62 · 245.4–250.4 · cta · zona: dreapta (x 1224–1824, y 200–720; x 1144–1824 doar în varianta fără prelungire)
- Spus: Completează formularul de mai jos și te sunăm noi ca să programăm harta creierului tău la Synaptica Cluj.
- Text pe ecran: Programează-ți scanarea creierului
↓ formularul e sub video
- Vizual: În dreapta (x 1224–1824, y 200–720), un card crem cu logo-ul complet oficial, auriu (240 px lățime, cu spațiu liber cel puțin cât înălțimea lui „S”), în locul simbolului urmat de text tastat. Butonul terracotta „Programează-ți scanarea creierului” (Inter Semibold 26 crem, ~443 px de text, 520×80, r 16, padding ≥ 32 px pe laterale) intră la 245,60. Pe „mai jos” (246,54) se desenează o singură dată o săgeată ↓ auriu închis, cu textul „formularul e sub video” (Inter Semibold 30). Insigna „Fără nicio obligație” apare doar dacă se confirmă. Terracotta apare doar aici și pe cardul final. Doar dacă clientul refuză prelungirea finalului: cardul se lărgește la x 1144–1824, y 160–760 (fața e la x ≤ 1032), iar sub buton intră regula de aur, Inter Regular 30, cărbune 100%, pe 3 rânduri: „Neurofeedback-ul este antrenament cerebral” / „non-invaziv și nu înlocuiește consultul,” / „diagnosticul sau tratamentul medical.” (de verificat ≤ 616 px pe rând; dacă depășește, 4 rânduri).
- Explică: CTA unic, legat de formularul de pe pagină.
- Acoperă tăietură: False · Reutilizare: Cardul final existent (logo complet + buton terracotta + săgeată)

### B63 · 250.4–254.9 · cta · zona: ecran complet
- Spus: (după „…la Synaptica Cluj.”; ton de cameră)
- Text pe ecran: Creierul tău poate învăța altfel —
și începem prin a-l vedea.
Programează-ți scanarea creierului
Neurofeedback-ul este antrenament cerebral non-invaziv
și nu înlocuiește consultul, diagnosticul
sau tratamentul medical.
- Vizual: Prelungire obligatorie: după „Cluj.” (~250,38), cardul final full-screen pe crem intră la 250,40 (morph 300 ms) și ține până la 254,90 (4,5 s), pe ton de cameră buclat din 244,06–244,40 (sau liniște), cu fade-out audio de 300 ms. Sus, logo-ul complet auriu, lat de 360 px, cu spațiu liber cel puțin cât înălțimea lui „S”. Esența brandului pe două rânduri, Fraunces 52 cărbune. Dedesubt, butonul terracotta și săgeata ↓ auriu închis. Jos (y 650–800), regula de aur pe 3 rânduri, Inter Regular 36, cărbune 100%: „Neurofeedback-ul este antrenament cerebral non-invaziv” / „și nu înlocuiește consultul, diagnosticul” / „sau tratamentul medical.” Pe card nu există subtitrare. Dacă clientul refuză prelungirea, cardul final nu se pune peste voce, iar regula intră sub butonul CTA de la 245,60 (beat-ul anterior).
- Explică: Închiderea de brand, CTA-ul și nota medicală obligatorie, lizibilă și pe mobil.
- Acoperă tăietură: False · Reutilizare: Cardul final existent (logo complet + buton terracotta + săgeată)

## Riscuri
- Timpii Whisper pornesc cu până la 0,4 s mai devreme la mai multe cuvinte (verificat pe nivelul audio): „Fiecare” ~21,20, „Sunt” ~24,90, „Jos” ~47,52, „Vrem” ~103,95, „Iar” ~156,02, „Prima” ~173,62, „Nu-ți” ~211,38, „Completează” ~245,40. În plus, „45” durează până la ~24,68, iar „stare,” până la ~82,25. Din cauza asta, tăierile de pauză propuse anterior la 24,32–24,58 și 81,98–82,30 ar fi tăiat din cuvinte și au fost scoase. Animațiile se sincronizează pe transcript.json, apoi se verifică la ureche (±2 cadre).
- shots.txt greșește în trei locuri: 65,03–77,23 e insert de ecran, nu LATERAL; la 96,97–103,27 camera se mișcă spre monitor (~99,6–103,0); la 120,23–135,83 e o panoramare spre frontal (~130,2–131,8). Planul le acoperă cu MapReader (de la 98,58) și cu scena FS 129,90–133,05. Dacă aceste scene se scurtează, mișcările devin vizibile.
- Mișcare măsurată pe inserturi: insertul 1 face un push de ~1,35× între 49,3 și 52,5 s (rândul 1 iese din cadru, grila atinge x = 0); insertul 2 crește ~18% și urcă ~150 px între 70,5 și 72,0 s; moiré la 54, 57, 72, 75, 102 și 105 s. vidstab nu corectează scara, deci un crop static nu ține grila, iar adnotările ar aluneca. Plan A: JPEG-urile originale (2048×943) + Ken Burns. Plan B: still curat pe 47,467–55,433 și 65,033–74,533, footage live doar pe sub-cadrele stabile, decupat prin omografie cadru cu cadru.
- LATERAL 79,667–86,967 nu e stabil: marginile grilei alunecă până la ~120 px, iar pe tăietură grila coboară ~20 px. Conturul de pe monitor stă doar pe 77,233–79,667 (stabil, ±10 px). Blur-ul de UI pe 79,667–86,967 e animat (keyframe-uri la 0,5 s) sau acoperă toată banda de sus și de jos a ecranului; la fel, pe 120,233–129,9, blur-ul urmează drift-ul de ~70 px.
- La 87,033 există un cadru-flash de 1 frame, însoțit de un clic audio. Tăierea 86,967–87,067 le elimină pe amândouă; trebuie verificat după randare.
- vsl_context numește casca „NeurOptimal”, dar e greșit. NeurOptimal este sistemul de neurofeedback cu 5 senzori (amplificatorul zAmp din cabluri.mov); casca e un dispozitiv separat. Nu scriem niciodată „NeurOptimal” lângă cască.
- Vocea păstrează formulări pe care nu le punem pe ecran: burnout, terapie, exact, în mod egal, blocat, minuni, sănătos; în varianta C, și enervezi / dormi / te concentrezi (în bază, fraza e tăiată prin V1). Dacă nu se taie sau nu se re-înregistrează, ele rămân audibile, chiar dacă grafica nu le repetă și nu le accentuează. Decizia îi aparține clientului.
- Tăierea V1 e acum în EDL-ul de bază. Variantele C/A și V2–V5 (încă ~20 s) schimbă timpii de după ele. Modulele afectate sunt separate, iar EDL-ul le adaugă sau le scoate fără să atingă restul. Randarea finală se face abia după decizia clientului.
- WaveRow: cele 5 unde nu corespund rândurilor hărții. Rândurile sunt 1–9 · 10–18 · 19–27 · 28–36 · 37–45 Hz: Delta și Teta sunt amândouă în rândul 1, Alfa în rândurile 1–2, Beta în 2–4. De aceea undele stau în 5 carduri unul lângă altul, nu în 5 rânduri, nu se pun aliniate peste hartă și nu au săgeata verticală a axei din MapReader. Legătura cu harta apare doar după confirmarea intervalelor, ca segmente pe o axă 1–45 Hz, cu „Reprezentare ilustrativă”.
- Albastrul, verdele și roșul hărții nu sunt în paleta de brand; apar doar ca imagine reală. Dacă clientul nu acceptă, legenda și inserturile trebuie refăcute pe hărți demonstrative.
- Hărțile reale sunt date de sănătate (GDPR, art. 9). Până la confirmare scriem doar „Hartă EEG reală · exemplu”, fără „anonimizat”. Fără acord scris sau fără confirmarea că sunt demonstrative, se înlocuiesc cu o hartă demonstrativă toate cele cinci utilizări ale hărții 1 (hook 9,2–12,72; lecția 21,167–30,067; miniatura din varianta C, 12,933; insertul 1, 47,467–63,0; lupa de la 155,8), nu doar inserturile, plus inserturile 2–5 și decupajele de culoare. Hărțile vizibile pe monitor în cadrele LATERAL (77–87, 97–98,6, 120–130) se blurează sau se acoperă. Alternativa: hărți demo de la producătorul software-ului.
- Pe o pagină văzută pe mobil, un video 16:9 are ~360 px lățime, deci 22 px devin ~4 px. Notele obligatorii au minimum 30 px, Inter Regular, opacitate 100%; „Reprezentare ilustrativă” minimum 24 px; regula de aur pe cardul final 36 px; titlurile 40 px sau mai mult; explicațiile dense stau în scene full-screen.
- Regula de aur completă apare doar pe cardul final, deci prelungirea de 4,5 s după „Cluj.” e obligatorie. Dacă clientul o refuză, regula intră sub butonul CTA de la 245,60 (card lărgit la x 1144–1824, 3 rânduri la 30 px).
- Sunetul nu e în vsl.mp4 (doar video): se ia din src/vsl.mov. Sursa are −33,2 LUFS și vârf real −13,2 dBFS; câștigul de ~+19 dB până la −14 LUFS cere limitator (altfel vârfuri ~+6 dBFS) și ridică zgomotul de fond, deci denoise ușor. Fără crossfade de 10–20 ms, îmbinările pot face clic.
- Zoomul de 110–113% pe o sursă 1080p înmoaie puțin imaginea. Plafonul e 113%, cu sharpen discret. Ancora e pe față, cu o excepție: la 173,467 e la (700, 1080), ca să rămână casca în cadru; fața ajunge la x ≈ 1155, la ~109 px de cardul A (x 1264).
- Clipurile B-roll sunt verticale și filmate HDR: trebuie același tone-mapping mobius ca A-roll-ul. Logo-ul NeurOptimal e vizibil în cabluri.mov de la ~10,7 s.
- Toți timpii sunt pe timeline-ul sursă. Video, audio, subtitrări și grafică trebuie trecute prin aceeași funcție src→out, altfel apar desincronizări.
- Randarea durează ~30–45 min pentru ~4:04. Recomand proxy all-intra și randare pe capitole; blur-urile se fac în ffmpeg, nu în CSS.
- Fără un titlu profesional confirmat, lower-third-ul rămâne doar cu numele. Pe ecran nu scriem „psiholog”, „terapeut” sau „medic” fără confirmare.
- Cea mai lungă absență a Rebecăi e insertul 1 (47,5–63,0, ~15 s), impus de filmare. Ca să nu existe un gol de informație, insertul are pași noi de citire pe „continuă” (57,08) și „frână” (60,52). Scena undelor e împărțită (FS 6,7 s + panou peste LATERAL 9,7 s + FS 3,2 s), ca să nu lipsească 20 s la rând.
