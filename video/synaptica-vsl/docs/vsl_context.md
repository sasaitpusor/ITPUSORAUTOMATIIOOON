# VSL Synaptica — context tehnic și cerințe

## Livrabil
- VSL pentru LANDING PAGE (nu rulează pe Meta). Format 16:9, 1920x1080, 30 fps. Durata tăieturii clientului: 250.57 s (4:10.6).
- Clientul a tăiat deja dublurile; cere: (1) să mai tăiem din pauze, (2) să rezolvăm săriturile de cadru (jump-cuts) care „nu-s nu știu ce”, (3) „mega animat” — animații explicative PESTE ea în timp ce vorbește + B-roll complet animat (full-screen) pe unele părți, „să înțeleagă oamenii”, (4) foarte bine făcut.
- Clientul mai are 3–4 cadre B-roll filmate (încă se încarcă pe Drive; conținut necunoscut încă).
- Clientul va lipi scriptul original (încă nu l-am primit).

## Filmare
- Sursa: iPhone HEVC HDR (HLG/BT.2020), 1920x1078 → convertit în SDR cu tone-mapping mobius (arată natural, cald).
- Decor: Rebeca la birou, centrat. Stânga: plantă, casca NeurOptimal argintie (sferică, cu LED verde), un cap-manechin alb mic; dreapta: monitor Samsung cu hărți EEG (qEEG topografice — grilă de cercuri colorate albastru/verde/galben/roșu, rânduri = frecvențe 1–45 Hz), laptop. Tablou colorat sus.
- Setup-uri: FRONTAL (Rebeca centru, fața x≈760–1150, y≈140–600), LATERAL (Rebeca stânga x≈200–770, monitor mare dreapta), PRIM-PLAN frontal scurt la 87 s, INSERTURI ECRAN (prim-plan pe monitor: 47.5–63.0, 88.8–94.5, 103.3–107.1 s; Rebeca vorbește off).
- Pe inserturile de ecran se văd: bara Windows Photos (titlu „WhatsApp Image 2026-10-27 at 14.35.05.jpeg”, „JPEG 2048x943”), watermark „Activate Windows — Go to Settings to activate Windows” în dreapta-jos. Nu se vede niciun nume de pacient. Hărțile au etichete „10 Hz, 11 Hz …”. Recomandare: zoom/crop pe zona hărților sau mască, ca să nu se vadă UI-ul.
- Sunet: încet (medie −36 dB), se normalizează la −14 LUFS.

## Tăieturi
- 41 de puncte de tăietură (vezi shots.txt). ~14 sunt schimbări de setup/inserturi (curate); ~27 sunt jump-cut-uri în același cadru, dense mai ales 135–250 s (la 3–10 s). Strategie standard: zoom alternativ 100% ↔ 110–115% pe fiecare jump-cut (simulează o a doua cameră), și/sau acoperire cu animație full-screen / B-roll.
- Pauzele rămase sunt puține (vezi pauses.txt; cea mai lungă ~0.7 s).

## Zone sigure (16:9, landing page)
- Bara player-ului: nimic important în y > 960 (ultimii ~120 px) în afara subtitrărilor, care stau deasupra (y≈860–960).
- Margini laterale ≥ 96 px; margini multipli de 8.
- NICIODATĂ text/grafice peste față. În FRONTAL zonele libere sunt coloana stângă (x 96–700) și dreapta (x 1220–1824), y 120–840; atenție: stânga acoperă casca NeurOptimal/planta, dreapta monitorul. În LATERAL zona liberă e dreapta jos/sus peste monitor sau stânga sus.

## Ce avem deja construit (Remotion 4, React) — se poate refolosi/adapta la 16:9
- Tokenuri de brand într-un obiect B; fonturi Fraunces Variable (opsz 144) + Inter; subtitrări sincronizate pe cuvânt (cuvinte nerostite estompate, 3–5 cuvinte accent auriu); pastilă de capitol cu simbolul logo („01 · Harta creierului”).
- Hook animat: card bleumarin cu text în fante (slot roll), cheie fixă care se desenează, linie de tăiere aurie ✕ → text auriu ✓, unde EEG live → rețea neurală aurie (ca logo-ul), card care se morfează în pastila de capitol; zoom-punch pe twist.
- Scenă full-screen „Harta creierului pe hârtie”: cap văzut de sus cu 19 electrozi 10–20 care se aprind, undă de activitate față→spate, particule care curg într-o foaie crem pe care se „printează” harta stilizată (culori din paletă) + unde; zoom spre hartă.
- Scenă full-screen „O evaluare simplă” în 3 pași cu linie aurie, cercuri numerotate, iconițe care se desenează, insignă „Fără nicio obligație”.
- Carduri crem (diagramă cauză→efect cu iconițe, checklist cu bife), card final cu logo complet + buton terracotta „Programează-ți scanarea creierului” + săgeată.
- Randare: ~6 s de randare per 1 s de video la 9:16; un VSL de ~4 min ≈ 25–40 min de randare.

## Resurse (fișiere)
- transcript_segments.txt, pauses.txt, shots.txt în acest folder; transcript.json (cuvinte cu timpi) în ../work/.
- Contact sheets cu timp afișat: ../work/sheet_min0.jpg … sheet_min4.jpg (un cadru la 3 s, minutul 0–4).
- Perechi înainte/după pentru fiecare tăietură: ../work/cuts_a.jpg, ../work/cuts_b.jpg.

## ACTUALIZARE (primite de la client după pornirea planificării)
### Scriptul original v2: script_v2.txt (în acest folder)
- Folosește-l pentru formulări corecte în subtitrări (ex. „te foiești”, „întruna”, „supraturat”, „hărțile una lângă alta”, „Synaptica Cluj”) și pentru structura pe capitole: HOOK → CUM SE CITEȘTE (legenda culorilor) → CELE 5 HĂRȚI (burnout, „totul albastru”, „de la mijloc în jos roșu”, „creier obosit / ceață mentală”, echilibrat) → FRECVENȚELE (cele 5 unde) → NU E LIPSĂ DE VOINȚĂ → [CUM SE FACE HARTA — NU e în tăietură] → [AUTORITATE — NU e în tăietură] → CASCA ȘI NEUROFEEDBACKUL → SINCERITATE (20 de ședințe, progres) → CTA.
- Vocea din tăietură diferă pe alocuri de script: subtitrările urmează VOCEA, nu scriptul.
- Scriptul numește hărțile „Burn-out”, „Depresie”, „Creier Hiperactiv”, „Creier Lent și Obosit”, „Creier echilibrat”. PE ECRAN NU folosim nume de diagnostic (manual: fără boală/tulburare, nu presupunem nimic despre persoană) → etichete descriptive de tipar, ex. „Tipar: alertă continuă”, „Tipar: frână de mână”, „Tipar: supraturat”, „Tipar: lent și obosit”, „Tipar: echilibru”.
### Cele 3 cadre B-roll reale (în ../broll/, FILMATE VERTICAL 9:16, HDR — se convertesc cu același tone-mapping)
- cabluri.mov (12.3 s): mâinile Rebecăi cu senzorii/cablurile (fire galbene/albastre, clipsuri de ureche) lângă fotoliul alb, apoi amplificatorul NeurOptimal (zAmp) cu logo „NEUROPTIMAL”. Potrivit pentru neurofeedback, ~194.8–204 s („cinci electrozi pe cap … senzori captează”).
- harta.mov (12.6 s): Rebeca ține casca argintie și o deschide — se văd electrozii din interior; monitorul cu hărți în fundal. Potrivit pentru „Prima variantă este terapia cu casca” ~173.3–185 s (sau „facem scanarea” ~228–233 s).
- neurofeedback.mov (8.4 s): televizor cu vizualul abstract NeurOptimal (inel colorat animat). Potrivit pentru „în timp ce tu asculți muzică și te uiți la televizor” ~198.4–201 s.
- Fiind verticale într-un VSL 16:9: NU le întindem și nu le decupăm agresiv; tratament recomandat = scenă full-screen bleumarin cu clipul vertical într-un card portret cu colțuri rotunjite (≈ 540x960, stânga sau dreapta) + explicație animată pe cealaltă parte (etichete, iconițe, pași). Vocea Rebecăi continuă peste.
