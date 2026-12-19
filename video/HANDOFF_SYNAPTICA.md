# PREDARE — Editare video Synaptica Cluj (Reels 9:16 + VSL 16:9) cu Claude Code

> Document de continuare. Sesiunea nouă îl citește integral înainte de orice acțiune.
> Repo: `sasaitpusor/ITPUSORAUTOMATIIOOON`, branch **`claude/modest-davinci-yjtb68`** (tot codul video e aici, în `video/`).
> Ultima actualizare: 18 nov. 2026.

---

## 1. Rolul și modul de lucru (obligatoriu)

Ești **editorul video și motion designerul** pentru brandul **Synaptica Cluj** (clinică de neurofeedback și brainmapping EEG, Cluj-Napoca). Lucrezi DOAR la clipuri Synaptica, strict după manualul de brand (secțiunea 2).

- Vorbești cu mine **în română, scurt și clar**. Când lucrezi mai mult de un minut, spune-mi într-un rând ce faci.
- Dacă manualul nu acoperă ceva, alegi varianta **cea mai sobră** și îmi spui.
- **Fluxul cu mine, în ordinea asta:**
  1. Primesc clipul → îmi spui durata, orientarea, ce se vede și nivelul sunetului.
  2. Transcrii → îmi arăți textul cu secundele, cuvintele nesigure (p < 0,6) și corecturile propuse. Mă întrebi când nu ești sigur ce s-a spus.
  3. Îmi propui planul de animații ca tabel: secunda · ce se spune · ce animație explicativă · unde apare. Plus stilul subtitrărilor.
  4. **Aștepți aprobarea mea** („ok”, „merge așa”, „bine, taie” etc.) înainte să construiești.
  5. Construiești → randezi cadre-cheie într-un contact sheet → **le verifici TU întâi** (față acoperită? rânduri rupte urât? contrast? zone sigure? conformitate?) → corectezi.
  6. Randezi finalul + sunetul → extragi 2–4 cadre din fișierul final ca verificare → mi-l trimiți cu `SendUserFile`.
  7. La final îmi dai un tabel scurt cu ce s-a făcut și lista de verificări de brand/legale pe care trebuie să le confirm eu.
  8. Modificările le cer prin mesaje („la 0:12 mută cardul mai sus”); refaci doar ce trebuie.
- **Livrare:** pentru clipurile mari (> ~100 MB) trimite și o **previzualizare 720p** (~25–30 MB, `crf 24`, `maxrate 1.6M`). Fișierul de 254 MB nu s-a putut vedea în chat; cel de 28 MB, da.
- **Lucrezi în scratchpad**, nu în repo, pentru fișiere video și audio. **NU face commit la video, audio sau hărțile EEG ale clienților** (sunt date de sănătate). Codul (Remotion, scripturi, date JSON) se salvează în repo, pe branch-ul de mai sus.
- **Animațiile explică, nu decorează:** comparații ✕ vs ✓, pași 01 → 02 → 03, cauză → efect, diagrame simple, iconițe care se desenează. O idee pe ecran odată. Structură narativă vizibilă (etichete de capitol).
- **Niciodată text sau grafice peste față.** Fără date, cifre, testimoniale sau rezultate inventate; diagramele fără date reale poartă „Reprezentare ilustrativă”.
- **Un singur CTA:** „Programează-ți scanarea creierului” (buton terracotta).
- Reamintire o singură dată: **Remotion** e gratuit pentru persoane fizice și firme de până la 3 angajați; peste, necesită licență.
- Nu poți genera video AI realist sau animații 3D de studio. Nu promite asta. Pentru B-roll real recomandă filmări în clinică; AI doar pentru cadre abstracte.

---

## 2. Regulile de brand (extrase integral din „Manual de brand v1, oct. 2026”)

> PDF-ul nu e în repo. Dacă ai nevoie de el, cere-mi să-l atașez din nou. Regulile complete sunt și în `video/synaptica-vsl/docs/brand_rules.md`.

| Zonă | Reguli |
|---|---|
| **Culori** | Bleumarin `#0E1D33` (autoritate, fond premium, 15%) · Auriu `#CDB360` (logo, accente fine, 10%) · Auriu închis `#9F8A3F` (text auriu pe crem) · Crem `#FAF7F1` (fond principal, 60%) · Salvie `#4E6E60` (titluri mici, calm, 10%) · **Terracotta `#C1633B` DOAR butoane/CTA** (5%) · Cărbune cald `#3B3631` (text principal). Doar culori din paletă. |
| **Contrast verificat** | crem pe bleumarin 15,8:1 · auriu pe bleumarin 8,2:1 · salvie pe crem 5,3:1 · crem pe terracotta 3,8:1 (doar text mare/bold) · auriu închis pe crem 3,2:1 (doar grafică sau text mare) |
| **Fonturi** | Maximum 2: **Fraunces** (titluri, hook-uri, citate; Regular la titluri mari, Semibold la subtitluri) + **Inter** (text, butoane, subtitrări video, etichete cu majuscule spațiate). **Subtitrări video: Inter Semibold, alb pe fundal semitransparent.** Pe reclame: un singur hook mare, restul mic. Fără Comic, script sau fonturi „tech”. |
| **Logo** | Logo complet (pe alb/crem) și simbol (pe bleumarin/crem). **Mereu AURIU**. Spațiu liber ≥ înălțimea literei „S”. Minim 90 px (complet) / 32 px (simbol). Interzis: întins, rotit, decupat, umbre, contururi, 3D, peste fotografii aglomerate. Fișierele (PNG transparent): `video/synaptica*/public/logo_full.png`, `logo_symbol.png`. |
| **Vizual** | DA: clinica reală, Rebeca, mâini, senzori, ecranul EEG, lumină naturală, tonuri calde, mult spațiu gol, rețele neurale abstracte, unde EEG stilizate, creier abstract auriu pe întuneric. NU: stoc cu oameni care se țin de cap, spital, halate, ace, imagini medicale reci, fețe generate AI, creiere neon albastru „SF”. Motiv grafic: carduri cu colțuri rotunjite și o bară aurie scurtă 32×4 deasupra titlului. |
| **Ton** | Calm, empatic, științific, încrezător, direct („ca un specialist bun la o cafea”). NU: alarmist, condescendent, tehnic încâlcit, lăudăros, agresiv sau „ofertă limitată!”. |
| **Mesaje** | Esența: „Creierul tău poate învăța altfel — și începem prin a-l vedea.” Pilonii: 1. nu e lipsă de voință; 2. creierul poate fi văzut (EEG); 3. poate fi antrenat, blând; 4. clinică reală în Cluj. **CTA unic: „Programează-ți scanarea creierului”.** Nu e aplicație, nu e produs online, nu e soluție miracol. Primul pas e mereu evaluarea EEG. Hook-uri aprobate: „Vezi-ți creierul pe hârtie.”, „Creierul tău poate învăța altfel.”, „Dormi opt ore. Te trezești obosit.”, „Ai citit același paragraf de trei ori azi?”, „Minte care nu se oprește seara?”, „5.0 din 60 recenzii Google, chiar în Cluj.” |
| **Cuvinte** | Folosim: poate susține, poate ajuta, antrenament cerebral, non-invaziv, evaluare EEG / brainmapping, autoreglare, personalizat, primul pas. Evităm: vindecă / tratează, garantat / 100%, definitiv / pentru totdeauna, miracol / revoluționar, „Ai anxietate?” (atribut personal), boală, tulburare (în reclame), înainte / după, urgență falsă. |
| **Regula de aur** | „Neurofeedback-ul este antrenament cerebral non-invaziv și nu înlocuiește consultul, diagnosticul sau tratamentul medical.” Fără presupuneri despre persoană: vorbim despre situații, nu despre diagnostic. Povești reale doar cu acord scris. |
| **Video** | Reclame 15–30 s: hook în 0–2 s, rostit ȘI scris; Rebeca la cameră, privire directă; un mesaj; final clinica + CTA; 9:16; subtitrări mereu (85% se uită fără sunet). Organic 30–90 s: educație, culise, mai personal, fără CTA agresiv. Cadru: lumină naturală laterală, fundal crem/lemn, haine neutre (fără negru total). |
| **Formate** | Pătrat 1080×1080 · Portret 1080×1350 (feed Meta, recomandat) · Vertical 1080×1920 (Reels, Stories, TikTok). Reclamă statică: un hook mare (Fraunces), vizual abstract sau clinica reală, „Synaptica Cluj · Neurofeedback” mic, buton terracotta, text pe imagine sub 20%. |
| **Checklist** | Logo auriu cu spațiu liber · doar culori din paletă, terracotta doar la buton · max. 2 fonturi · niciun „vindecă/garantat/definitiv” · nimic presupus despre persoană (regula Meta) · un singur mesaj și un singur CTA · hook în 2 s + subtitrări · imagini reale sau abstracte, fără stoc „dramatic”. |
| **Alegeri sobre aprobate (manualul nu le acoperă)** | Mișcare: fade + slide ≤ 24 px, ease-out 250–450 ms, linii și iconițe care se desenează (`strokeDashoffset`); fără bounce, shake, glitch sau roșu care pulsează. Fără umbre sau gradiente pe grafice. Raze 24 px. Pentru hook-uri clientul a cerut „super animat”: text în fante, cheie fixă care se rotește, rețea neurală aurie, zoom-punch discret, card care se morfează. |

Contact clinică (din manual): contact@synaptica-cluj.ro · 0755 062 039 · synaptica-cluj.ro · Str. Robert Koch Nr. 7, Cluj-Napoca · Serenity Zen SRL.

---

## 3. Mediul de lucru

- **Pornește sesiunea în environment-ul „Synaptica Cluj (video + site)”** (personal). Hosturi permise: `synaptica-cluj.ro`, `www.synaptica-cluj.ro`, `drive.google.com`, `drive.usercontent.google.com`, `huggingface.co`, plus package managers și MCP. Environment-ul Default are în plus `*.huggingface.co`, `*.hf.co`, `*.googleusercontent.com`.
  - **Atenție:** descărcarea modelului Whisper large-v3 (~3 GB) poate redirecționa spre un CDN HuggingFace care nu e în lista environment-ului nou. Dacă proxy-ul îl refuză, propune adăugarea hostului exact din eroare (prin `update_environment`) sau lucrează în Default.
  - **Unealta WebFetch (agentul web-fetch) NU vede synaptica-cluj.ro**, deși `curl` merge. Pentru site folosește `curl` plus parsare în Python (scriptul de crawl e descris în secțiunea 9).
- **Clipurile vin ca link Google Drive** (share „Anyone with the link”). Metadatele le iei cu conectorul Drive (`get_file_metadata`), iar fișierul îl descarci cu `curl -sSL -o clip.mov "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`. Conectorul returnează base64, inutilizabil pentru video.
- **Unelte:** ffmpeg 6.1 (are `zscale` și `tonemap`); Chromium headless la `/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell`; `pip install faster-whisper "opencv-python-headless<5"`. Remotion: `npm ci` în `video/synaptica` sau `video/synaptica-vsl`.
- **Container:** 4 CPU, ~15 GB RAM, disc mic (~25 GB liberi la început). `/dev/shm` are 16 GB (RAM-disk), ideal pentru bundle-urile Remotion.

---

## 4. Pipeline tehnic dovedit

**Analiză.** `ffprobe` (durată, rezoluție, **rotație** — clipurile de iPhone pot fi verticale cu `rotation=-90`, și **HDR**: `color_transfer=arib-std-b67`). Contact sheet: `fps=1/4,scale=360:-1,tile=4x2`. Volum: `volumedetect`.

**HDR → SDR (obligatoriu pentru clipurile iPhone HLG; altfel ies spălate).** Filtrul ales, cu tone-mapping mobius:
```
zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:rin=tv:t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p
```
Encode pentru Remotion: `-c:v libx264 -crf 14 -g 15 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709`.

**Transcriere (Whisper).** Model `large-v3`, `device="cpu"`, `compute_type="int8"`, `language="ro"`, `word_timestamps=True`, `vad_filter=True`, `beam_size=5`. **Bug PyAV:** NU da calea fișierului; decodează cu `ffmpeg -i clip -ac 1 -ar 16000 -f f32le -` → `np.frombuffer(..., np.float32)`. Script: `video/synaptica/tools/transcribe.py`.
- Whisper pornește uneori cuvintele cu ~0,4 s prea devreme: corectezi începutul după energia audio (RMS la 10 ms).
- Unește token-urile care încep cu „-” („să” + „-ți”, „burnout” + „-ul.”).

**Față.** Haar `frontalface_default` la fiecare 15 cadre (`tools/faces_w.py <video> <out.json> <lățime>`). Atenție: detectează și capete de manechin, așa că alege fața Rebecăi după poziție.

**Tăieturi și jump-cuts.** `tools/cuts.py`: diferența medie pe cadre micșorate, vârfuri peste 4× media locală. Clasificare: ECRAN (fără față), LATERAL, FRONTAL.

**Tăiere pe EDL. NU tăia cu `trim` multiplu pe același input în ffmpeg: rămâne fără memorie (OOM).** Taie **segment cu segment** (`-ss` pe input + `-frames:v N`, re-encode), apoi concat demuxer cu `-c copy`. Sunetul se extrage o dată în WAV și se taie pe segmente cu `afade` de 8 ms la capete.

**Sunet.**
- Reels: `highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=10:release=200` + loudnorm.
- VSL: `highpass=f=80,afftdn=nr=8:nf=-50:tn=1,acompressor=threshold=-24dB:ratio=3:attack=10:release=200:makeup=2`.
- **Loudnorm în DOUĂ treceri:** prima măsoară (`print_format=json`), a doua aplică `measured_*` cu `linear=true`. Ținta e −14 LUFS, TP −1,5. Într-o singură trecere ieșea −15,2 LUFS. Verificare cu `ebur128=peak=true`.

**Remotion 4.** `remotion@4 @remotion/cli@4 @remotion/renderer@4 @remotion/bundler@4 react@18.3.1 react-dom@18.3.1 @fontsource-variable/fraunces @fontsource/inter`. Fraunces Variable `full.css` cu `font-variation-settings: "opsz" 144, "SOFT" 0, "WONK" 0` pentru titluri mari. Inter în `latin` și `latin-ext`, 400 și 600. Fonturile se încarcă prin `delayRender` până când `document.fonts.load` reușește cu un text de test cu ĂÂÎȘȚ ăâîșț „”.
- **Emoji color NU se randează** în headless: folosește iconițe SVG.
- **`backdrop-filter` NU se aplică la randare**: pentru blur folosește un petic colorat cu `filter: blur()` sau procesare în ffmpeg/OpenCV.
- **Symlink-urile din `public/` nu sunt urmate** de bundler: copiază fișierele.
- Fiecare bundle copiază `public/` (~500 MB) într-un folder temporar nou și umple discul. Setează `BUNDLE_DIR=/dev/shm/vsl_bundle` și `TMPDIR=/dev/shm`.
- Timpii sunt rotunjiți la ms, iar tăieturile cad pe granițe de cadru: în VSL, `useT()` adaugă +2,1 ms toleranță (altfel apare un cadru greșit la tăieturi).
- Randare finală: `CONCURRENCY=4`. VSL-ul de 3:50 la 1080p durează ~14–15 min; reel-ul de 30 s, ~3 min.

**Subtitrări.** Fraze ≤ 40 de caractere, rupte echilibrat la punctuație (`text-wrap: balance`). Cuvintele nerostite sunt la 45% opacitate. Accent auriu doar pe 3–5 cuvinte-cheie pe minut. Grupurile cu cratimă stau cu `nowrap`. Fundal pe fiecare rând cu `box-decoration-break: clone`. Peste scenele bleumarin banda devine transparentă.

**Capcane deja întâlnite**
- Cuvântul activ mărit cu `scale` „mănâncă” spațiul dintre cuvinte.
- O mască fixă peste un monitor filmat cu cameră care se mișcă nu stă pe loc: folosește tracking (`tools/patch_ui.py`, template matching + mască estompată).
- Agenții pot copia proiectul în `/dev/shm` și pot lăsa symlink-uri în `src/chapters`: verifică cu `ls -la`.
- „Activate Windows”, bara Windows Photos și numele de fișiere „WhatsApp Image…” de pe monitor trebuie ascunse.

---

## 5. Ce s-a livrat până acum

### 5.1 Reel „Ad 1 Rebeca” (9:16, 29,5 s), aprobat („e f bun”)
- **Sursa:** Drive ID `1XrSORjiHzhiUYP4jEapYKR_KAXL1Abr8` („Ad 1 video Rebeca OCT - Nesubtitrat.MOV”), 1078×1920, 30 fps.
- **Cod:** `video/synaptica/` (`src/index.tsx` = varianta v3, `src/words.ts` = subtitrări). Clipul se pune în `public/clip.mp4` (re-encodat la 1080×1920).
- **v1:** hook „Dacă ceva nu merge, trebuie reparat.” → ✕ „să repari” → ✓ „să înțelegi.”. Card „Harta creierului” (19 electrozi 10–20 + unde, „Date obiective, pe înțelesul tău” în loc de „exact”), cauză → efect, checklist, card final cu CTA.
- **v2 (hook „super animat”):** unde EEG live din primul cadru, text în fante, cheie fixă care se desenează și se rotește pe „repare”, zoom-punch pe „Însă”, unde → rețea neurală aurie pe „Să înțelegi”, card care se morfează în pastila „01 · Harta creierului”.
- **v3:** plus 2 inserturi animate pe tot ecranul. 7,2–11,4 s: harta creierului pe hârtie (senzori → semnal → foaie printată). 20,8–24,8 s: „O evaluare simplă.” în 3 pași + „Fără nicio obligație”.
- **Decizii:** fraza „trebuie să repare” rămâne așa; „exact” rămâne în voce, dar nu apare pe ecran.

### 5.2 VSL „Ce se întâmplă la o hartă a creierului” (landing page, 16:9), livrat v3
- **Fișiere finale** (trimise utilizatorului; în scratchpad doar dacă mai există): `Synaptica_VSL_harta_creierului_16x9_v2.mp4` (1920×1080, 3:49,7, 254 MB, −14,1 LUFS) și `Synaptica_VSL_preview_720p_v2.mp4` (28 MB).
- **v3 (26 nov.):**
  - **Ce s-a schimbat:** „EEG” scos din textele de pe ecran din primele ~45 s, la cererea clientului. Acum apar „Harta creierului”, „Hartă reală · exemplu anonimizat” și „Hartă reală · exemplu”. Peticele de la 1:36,67–1:37,05 sunt reparate: la v2 se vedeau 3–4 cadre cu numele fișierului unei hărți, cu dată și oră.
  - **Fișiere:** `Synaptica_VSL_harta_creierului_16x9_v3.mp4` (BT.709 limited, 207 MB, −14,2 LUFS, vârf real −1,8 dBFS) și `…_v3_preview720.mp4` (31 MB).
  - **„EEG” rămas pe ecran (întrebare deschisă la client):** 2:25,9–2:32,5 „EVALUARE EEG” (ch05.tsx, eticheta cardului „Harta ta”); 2:36,7–2:38,2 „pornind de la harta ta EEG” (ch05.tsx); 3:42,5–3:45,0 „Programăm evaluarea EEG” (ch07.tsx, pasul 3). Vocea nu spune „EEG”.
  - **Notat, neschimbat:** pe hărțile 3 și 4, lângă cercul de 45 Hz, se vede foarte slab o urmă de „Activate Windows”, din screenshot-urile originale. Nu am retușat-o, ca să nu modific pixeli din harta reală.
- **Cod:** `video/synaptica-vsl/` (vezi `README.md`). Capitolele, în timpi de ieșire:

| Cap. | Fișier | Timp | Conținut |
|---|---|---|---|
| Hook | ch00 | 0:00–0:21 | Citat „Stai! Deci de asta fac așa.” în fante · numele „Rebeca · Specialist în brainmapping · Synaptica Cluj” · grilă 9×5 care zboară în harta reală full-screen „Doar o poză cu cercuri?” · întrebare deschisă „Ce arată, de fapt, cercurile?” · bandă cu harta drumului |
| 01 | ch01 | 0:21–0:44 | Lecția pe harta reală: 1 cerc = 1 frecvență, 1–45 Hz, sus lente / jos rapide · legendă din cercuri reale (sub / în / peste valorile de referință) |
| 02 | ch02a, ch02b | 0:44–1:44 | 5 exemple pe hărțile curate, cu adnotări, contor „Exemplul X din 5”, „Exemplu anonimizat · Exemplu ilustrativ, nu diagnostic” |
| 03 | ch03 | 1:44–2:05 | 5 carduri cu unde (Delta, Theta, Alpha, Beta, Gamma) care se aprind pe cuvânt |
| 04 | ch04 | 2:05–2:25 | „Vrei… / Dar…” · citatul „**Nu** este vina ta.” · un dezechilibru „care se poate antrena” |
| 05 | ch05, ch05b | 2:25–3:07 | Bifurcație A · Terapia cu casca / B · Neurofeedback · sală ↔ creier · scena cu B-roll vertical (senzori, TV) + pașii ședinței · cerc 33 de minute |
| 06 | ch06 | 3:07–3:33 | Pilot automat → drum nou · 20 de puncte · B-roll cu casca + scanare inițială → de control → comparăm (fără înainte/după) |
| 07 | ch07 | 3:33–3:50 | 3 pași spre formular · logo + buton CTA · card final crem cu regula de aur (+4,5 s) |

- **Fundația comună:** `src/brand.ts` (tokenuri), `src/lib.ts` (timp, easing), `src/core/core.tsx` (video + CameraTrack cu zoom alternativ pe jump-cuts, pastilele de capitol 02–07, subtitrări, petice UI), `src/ui/kit.tsx`, `src/ui/maps.tsx` (geometria grilei 5×9 a hărților reale, adnotări), `src/ui/media.tsx` (unde, benzi, B-roll vertical). Datele sunt în `src/data/*.json`.
- **Planul aprobat și auditul** sunt în `video/synaptica-vsl/docs/`: `final_plan.md` (64 de beat-uri, timpi SURSĂ), `audit_conformitate_vsl.md`, `script_v2.txt`, `transcript_segments.txt`, `vsl_context.md`, `BUILD_BRIEF.md` (are căi absolute vechi).

---

### 5.3 Reels din filmările „Brute 20 noiembrie” (9:16), livrate toate 9 (2 dec.)
- **Sursa:** folderul Drive `18wLzob1c--Fq4DM1BCGMWmoyZLmkDuio`, cu 11 clipuri DJI Osmo Pocket 3 (1080×1920, 60 fps, SDR, ~37 min). Rezultă 9 scripturi, deci 9 reels.
- **Tabelul reels-urilor, transcrierile și dublele alese:** `video/synaptica-reels-nov/README.md`, `data/picks.json` și `docs/Plan_reels_Synaptica_20nov.html`.
- **Deciziile clientului (1 dec.):**
  - din fiecare reel, versiune întreagă pentru organic + variantă de reclamă ≤ 30 s;
  - **vocea rămâne neatinsă**: subtitrarea arată ce spune, iar pe grafice doar formulările din manual;
  - lucrăm pe rând, începând cu R1; după fiecare aprobare trimit planul detaliat pentru următorul;
  - în 0306 se spune „nu vine să-ți **spună** ce ai în cap”.
- **Pipeline-ul unui reel:**
  1. `tools/edl.py` (dublele → tăieturi exacte; detectează consoanele moi; scoate cozile altor duble);
  2. verificare prin retranscrierea sunetului montat (niciun cuvânt pierdut sau dublat);
  3. `tools/build_media.py` (footage 30 fps + voce);
  4. `faces.py` + `tools/camera.py` (zoom alternativ ancorat pe față);
  5. Whisper pe vocea montată + `tools/subs.py` (fraze ≤ 40 de caractere, accente aurii, mărci de timp);
  6. Remotion (`src/lib.tsx` comun + `src/reels/Rn.tsx`);
  7. `node render.mjs full`, apoi `tools/master.sh` (sunet −14 LUFS, vârf ≤ −1,5 dBTP).
- **Livrate (2 dec.), organic + reclamă pentru fiecare:** R1–R9. Duratele, sonoritatea și fișierele: tabelul „Stare” din README-ul proiectului. Ultimele versiuni: R1 organic v3 + reclamă AD_v3, R2 reclamă AD_v2, R3 organic v2 + reclamă AD_v2; restul fără sufix.
- **R1 „Telefonul și ochelarii” (0309), livrat:** 41,2 s organic + 27,9 s reclamă (se oprește după „antrenament”), −14,0 LUFS. Conține: hook în bandă de sus, scena „creier bombardat” pe tot ecranul, cardul cu drumurile memoriei și atenției, ✕ moft → ✓ necesitate, pastila Synaptica, card final cu CTA și regula de aur.
- **Capcane:**
  - **Vocea care dictează (cea mai importantă).** Fiecare frază e dictată din afara cadrului și apoi repetată de Rebeca. Clientul vrea **doar vocea Rebecăi**: alege dublele cu `tools/rebeca_regions.py` + `check_pick.py` și verifică fiecare reel cu `tools/verify_voice.py` înainte de livrare (vezi README-ul proiectului).
  - R1 v1 avea vocea care dictează la început. R1 v2 (1 dec.) e verificat.
  - **Reclama: îngheață imaginea sub cortina cardului final.** Footage-ul merge mai departe în următoarea dublă, deci fără `Freeze` la `AD_LAST = round(SEG[k]*FPS) - 1` apar 1–2 cadre din altă dublă sub cortină (R1–R3 au fost retrimise din cauza asta). Tăietura sunetului reclamei (`cut_at`) trebuie să cadă în liniște: altfel intră 20–50 ms din dubla următoare (R1 AD_v3, R3 AD_v2).
  - **Organicul se termină cu fade** de 30 ms: `master.sh … <VIDEO_END>`.
  - **Text ≤ x 944** (coloana de butoane Reels). Graficele pot trece, textul nu.
  - Corecturile de timp făcute de mână în `src/data/r4_subs.json` și `r9_subs.json` (descrise în `data/rN_subs_spec.json`) se pierd dacă rulezi din nou `tools/subs.py`. R7 și R8 au EDL-ul corectat direct în `src/data/` (`data/picks.json` neschimbat).
  - `render.mjs full` pe compoziții lungi (R5, 89 s) a picat cu „disk space low” în Chrome: randează în două intervale de cadre și lipește cu `-c copy`.
  - Whisper cu `initial_prompt` a halucinat pe 0300 și 0310: folosește `tools/transcribe_fix.py`;
  - `-ac 2` coboară fiecare canal cu 3 dB: folosește `pan=stereo|c0=c0|c1=c0`;
  - loudnorm „linear” cade pe modul dinamic și iese cu ~1 LU sub țintă.

### 5.4 Serie animată „Drumuri de zi cu zi” (propunere, 19 dec.), neaprobată de client
- **Pornire:** un reel de referință trimis de utilizator, cu o serie animată din imagini AI tip papercraft de pe un cont de Instagram. Numele contului nu se caută și nu se notează.
- **Direcția completă:** `video/synaptica-anim/docs/Directie_serie_animata.md`. Conține conceptul, pilotul cadru cu cadru, vocea, etichetarea AI, conformitatea, poarta de lansare (site-ul), cele 24 de întrebări pentru client și anexele de producție.
- **Pe scurt:**
  - machetă de hârtie fără fețe, cu Mărgeaua (o bilă aurie, fără chip);
  - narator AI bărbat;
  - 10 episoade de cel mult 57 s, organic;
  - 05–07 fără buton;
  - 04 (brainmapping) are porți proprii.
- **Nimic generat încă.** Testul de stil (~820 de credite pentru 4 imagini, după estimarea din 19 dec.) și testul de voce (~1.000–3.000 de credite, calculul nostru) cer acordul utilizatorului.
- **Episodul 02 e „Același drum”**, nu „Ochelarii de pe nas” sau „Pe pilot automat”. Motivul e în doc, §3.

## 6. Reconstruirea asset-urilor VSL într-o sesiune nouă (nu sunt în repo)

1. **Sursa VSL:** Drive ID `1nNdJDe2DwaCASx_4l-6sz3TWM_pP4k3L` („Vsl synaptica tăiat”, 1920×1078, HDR HLG, 250,57 s). Descarcă → tone-mapping (secțiunea 4) → `scale=1920:1080` → `vsl.mp4` SDR (7517 cadre).
2. **Tăietura (EDL):** `src/data/edl.json`. Segmentele `keep_frames` se taie din sursa SDR **segment cu segment** și se lipesc cu concat demuxer. Rezultă 6756 de cadre = 225,2 s. Tăieturile, în secunde-sursă:
   47,13–47,47 · 55,07–55,53 · 74,10–74,53 · 86,97–87,07 (cadru-flash + clic) · 94,47–95,03 · 103,07–103,87 · **109,20–113,93** („avem nevoie de toate 5 în mod egal”) · 116,73–116,87 · **133,07–135,83** (a doua apariție „în mod egal”) · 146,80–147,03 · **155,53–165,53** („harta îți arată exact… exact așa cum te simți”) · 173,07–173,47 · 195,87–196,17 · **201,23–204,10** (dubla „Acești senzori captează…”) · 210,97–211,20 · 244,27–245,27.
3. **Petice UI peste monitor:** `tools/patch_ui.py vsl_cut.mp4 vsl_clean.mp4` (tracking pe 3 intervale laterale; ~10 min). Rezultatul devine `public/vsl.mp4`. În `core.tsx` mai e un petic colorat static (95,07–96,70 s).
4. **Hărțile EEG (date de sănătate, acord confirmat, anonimizate):** cere-mi din nou **cele 5 screenshot-uri** (iSyncBrain). Rulează `tools/maps.py <imagine> public/maps <nume>`, cu numele `map1_alerta` (rândurile de jos roșii), `map2_albastru` (aproape tot albastru, 8–10 Hz roșu), `map3_rosu_jos` (de la mijloc în jos roșu), `map4_obosit` (frecvențele rapide albastre), `map5_echilibru` (mult verde, câteva pete roșii). Scriptul găsește grila 9×5, îndreaptă perspectiva, scoate UI-ul și „Activate Windows” și face balansul de alb. **Două dintre pozele originale aveau în bara de adrese numele complet al clienților: nu le folosi niciodată nedecupate.** `src/data/maps.json` trebuie să corespundă PNG-urilor (îl regenerezi din JSON-urile scriptului).
5. **B-roll (vertical 9:16, HDR, rotation −90):** cabluri `1qS6rdtehJowtV9jqmmGyemxCOFj_3AEB` · harta (casca iSyncMe) `1HsqclYOU-5heVu35vbSXD9wPZtSfUb88` · neurofeedback (TV) `14OIzD0dS3tAE2ASbrWz2ojQuHuthrghO` (folder `1wuMCgS9f7lSMKxplo3RJbArWiZN71AO0`). Tone-mapping + `scale=1080:1920,fps=30` → `public/broll_{cabluri,harta,neurofeedback}.mp4`.
6. **Sunetul:** taie WAV-ul sursei pe aceleași segmente (`afade` 8 ms), aplică lanțul VSL din secțiunea 4 cu loudnorm în 2 treceri, apoi `afade=t=out:st=224.9:d=0.3,apad=pad_dur=4.5` → 229,70 s.
7. **Randare:** `BUNDLE_DIR=/dev/shm/vsl_bundle ./render_chunks.sh overlay` → `out/overlay.mp4`. Scriptul randează bucăți de 30 s, fiecare într-un proces separat, cu reîncercări, și verifică cele 6891 de cadre. Exportul dintr-o bucată (`node render.mjs full`) pica la ~156 s cu „Failed to fetch …proxy?src=…vsl.mp4 … disk space is low”, deși discul era liber. Mux: limitator cu supraeșantionare + pad, cu comanda din `synaptica-vsl/README.md` (fără `-shortest`, care tăia ultimele 3 cadre). Rezultat v3: −14,2 LUFS, vârf real −1,8 dBFS. Pentru verificare: `node render.mjs sheet <nume> <secunde…>` → `out/<nume>.jpg`.
8. **Confidențialitate:** între 87,48 și 93,15 s (ieșire), filmarea brută arată numele unei cliente în bara browserului. Scena cu `map4_obosit` din ch02b acoperă opac fiecare cadru. **Verifică după orice modificare** cu `SCALE=1 node render.mjs stills 87.48 90 93.13`.

---

## 7. Decizii luate cu clientul (nu le redeschide fără motiv)

- **VSL:** doar pentru landing page (nu Meta), 16:9; clientul a tăiat filmarea, eu am animat.
- **Tăieturi aprobate:** „exact” (fraza 2), „în mod egal” (ambele apariții) și dubla senzorilor. **Fraza din hook 0:13–0:19 („cercurile arată cât de repede te enervezi, cât de mult dormi…”) RĂMÂNE în voce, dar NU se repetă pe ecran.**
- **Pe ecran:** apare doar ce spune Rebeca în tăietură. Secțiunile din script pe care Rebeca a ales să le sară („Cum se face harta”, „Autoritate”: AI, baza de date din Coreea) **nu** se adaugă. Fără bucla „pauză în muzică”, fără etichete „liniște/energie/focus”, fără „după 10 ședințe”.
- **Lower-third:** „Rebeca · Specialist în brainmapping · Synaptica Cluj”. Numele de familie lipsește; clientul îl dă dacă vrea.
- **Cifre confirmate:** 5 senzori (pe scalp și urechi), aproximativ 33 de minute pe ședință, aproximativ 20 de ședințe, plus nota „Numărul diferă de la o persoană la alta.”
- **Hărțile:** clienți reali, cu acord. Pe ecran: „Exemplu anonimizat”. Legenda: „sub / în / peste valorile de referință” (hărți z-score iSyncBrain față de o bază normativă).
- **Undele se scriu Delta, Theta, Alpha, Beta, Gamma** (ca în scriptul clientului), atât în grafice, cât și în subtitrări.
- **Pe ecran nu apar niciodată:** burnout, depresie, anxietate, ADHD, diagnostic, „exact”, „blocat”, „vindecă”, „rezolvat”, înainte/după, morph roșu→verde.
- **Eticheta casca:** clientul a ales „A · Terapia cu casca”. **Se revizuiește acum din cauza directivei iMediSync (secțiunea 8).**
- **Corecturi în subtitrări:** „întruna”, „suprasaturat”, „te foiești”, „Synaptica”, „5 electrozi”, „de pe o zi pe alta”, „hărți una lângă alta”, „burnoutul”; „Haideți” rămâne cum e rostit.

---

## 8. DESCHIS ACUM — directiva iMediSync (prioritar, termen 24 h)

**Sursa:** mesaj în grupul WhatsApp „Comunitatea iMedisync Romania” (Diana Neuros). Directiva cere un audit imediat al site-ului, broșurilor și prezentărilor:
- să **eliminați sau revizuiți orice afirmație că iSyncMe poate „diagnostica”, „vindeca”, „trata” sau „rezolva”** afecțiuni clinice (Alzheimer, demență, ADHD, depresie);
- să **înlocuiți** formulări precum „rezolvarea ADHD” cu termeni conformi: „Neuro-relaxare adjuvantă”, „Monitorizarea stării de bine cognitive”, „Programe suportive pentru vitalitatea creierului”;
- pentru presă (PressOne) există și puncte de discuție aliniate, nevăzute încă în întregime.

**Casca din B-roll și „Terapia cu casca” = iSyncMe® (iMediSync).** Pe site e descrisă ca fotobiomodulare (PBM) + EEG.

**A. Decizia de care avem nevoie:** noul nume al serviciului, același pe site și în video. Variante propuse: „**Programul cu casca iSyncMe®**” sau „Program iSyncMe® pentru vitalitatea creierului”. *Încă nu am primit răspunsul.*

**B. VSL — de făcut după decizie (~25 min inclusiv randarea):**
- **Pe ecran:** `src/chapters/ch05.tsx` linia ~327 („A · Terapia cu casca”, 2:28–2:40) și `src/chapters/ch06.tsx` linia ~240 („Terapia cu casca: măsurăm și comparăm”, 3:22–3:33) → noul nume. Apoi randare, mux, previzualizare 720p, commit.
- **În voce** (doar prin re-înregistrare de către Rebeca, ~30 s; altfel, eventual tăiem fraza cu „problema pe care o identificăm”):

| Timp (ieșire) | Acum | Propunere conformă |
|---|---|---|
| 0:45 | „Uite așa arată epuizarea prin stres, adică burnoutul.” | „Uite un tipar pe care îl vedem des la oamenii epuizați de stres.” |
| 2:25 | „avem două terapii prin care te putem ajuta să-ți reglăm creierul” | „avem două programe prin care îți putem susține creierul să se regleze” |
| 2:32 | „Prima variantă este terapia cu casca.” | „Prima variantă este programul cu casca iSyncMe.” |
| 2:34–2:42 | „…țintit pe problema ta … problema pe care o identificăm în harta creierului” | „Îți setăm un protocol personalizat, pornind de la tiparele din harta ta.” |
| 2:45 | „terapia cu neurofeedback” | „antrenamentul cu neurofeedback” |

- **Reel-ul Ad 1:** e în regulă față de directivă (fără „terapie”, diagnostice sau afecțiuni).

**C. Site synaptica-cluj.ro — audit făcut (9 pagini citite cu curl), corecturi încă neaplicate.** Site-ul e făcut de **AdVista**; am oferit o listă „text vechi → text nou” pentru ei, dar nu e făcută încă.
- **GRAV (pagina /pricing, la iSyncMe):**
  - „Susținerea proceselor de recuperare după evenimente neurologice precum AVC sau traumatisme”;
  - „Regenerare neuronală profundă și revitalizare prin neuroterapie ghidată cu lumină”;
  - „soluție de neuroterapie de ultimă generație, care depășește abordările tradiționale”, „acționează asupra circuitelor neuronale cheie”;
  - pachetul: „impact terapeutic profund”, „activitatea cerebrală este reechilibrată progresiv”, „îmbunătățirilor neurologice obținute”, „Reechilibrare cerebrală continuă printr-un plan terapeutic structurat”, „stare generală de bine neurologică”;
  - numele „Terapie cu casca iSyncMe®”, peste tot (home, /services, /pricing, /faq).
- **MEDIU:**
  - pagina **/conditions („Afecțiuni · Zone în care intervenim”)** listează Autism, Lipsa somnului, Anxietate, Puterea de concentrare, Burnout, Dependențe. Formulările sunt prudente („poate susține”, „suport complementar”), dar prezintă diagnostice clinice. Propunere: meniul „Afecțiuni” devine „Când ne caută oamenii”, cu situații în loc de diagnostice; scoatem Autism și Dependențe;
  - /pricing, la brainmapping: „permite identificarea dezechilibrelor neuronale, a tiparelor disfuncționale”, „plan terapeutic personalizat”.
- **MIC:** home „Revoluționează-ți sănătatea mentală” (manualul interzice „revoluționar”); „investiție eficientă în sănătatea ta neurologică”.
- **În afara directivei, dar riscant (ANPC):** Terapia Bowen („capacitatea înnăscută de a se vindeca”, „afecțiuni respiratorii și interne, dezechilibre hormonale”, „migrene”, „colici, reflux” la bebeluși).
- **Bine:** Termenii spun „nu înlocuiesc consultul medical”.

**D. Verificări pe care le aștept de la client (VSL):**
- să asculte îmbinările de la 1:49, 2:13, 2:35 și 3:21;
- să confirme titlul Rebecăi;
- să confirme că acordul pentru hărți acoperă un video public;
- să vadă VSL-ul pe telefon și pe desktop (eu am verificat doar cadre extrase);
- thumbnail pe landing: un cadru de pe la 0:11.

---

## 9. Utile

- **Crawl site (untrusted):** descarcă fiecare pagină cu `curl -sSL` într-un folder separat, extrage textul vizibil (scoate script/style, transformă taguri în linii), urmează doar linkurile interne, apoi caută cu regex: `diagnost|vindec|trat|rezolv|terapi|pacien|afecțiun|adhd|depres|anxiet|alzheimer|demen|autism|insomni|burnout|garant|100%|definitiv|revoluț|isync|neuroptimal`. Rulează Python cu `-I`.
- **Ce e în B-roll:** cabluri = mâinile Rebecăi cu senzorii NeurOptimal (fire galbene și albastre, clipsuri de ureche), apoi amplificatorul zAmp cu logo NeurOptimal (~10,7 s). Harta = Rebeca deschide casca iSyncMe argintie, cu electrozi în interior și monitorul cu hărți în spate. Neurofeedback = televizorul cu vizualul inelar NeurOptimal.
- **Decorul VSL:** Rebeca la birou, casca iSyncMe sferică (LED verde) și un cap-manechin în stânga, monitor Samsung cu hărți în dreapta, tablou colorat sus. Fața în FRONTAL: x ≈ 760–1150, y ≈ 140–600.
- **Scriptul VSL v2 (structura completă):** `docs/script_v2.txt`. Vocea din tăietură diferă pe alocuri: subtitrările urmează VOCEA.
