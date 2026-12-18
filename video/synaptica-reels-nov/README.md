# Synaptica Cluj — reels din filmările „Brute 20 noiembrie” (9:16)

11 clipuri DJI Osmo Pocket 3 (1080×1920, 60 fps, SDR) → 9 scripturi → 9 reels. Folderul Drive: `18wLzob1c--Fq4DM1BCGMWmoyZLmkDuio`.

**Nu sunt în repo:** clipurile, sunetul și randările. Le găsești în scratchpad-ul sesiunii sau le descarci din nou cu `tools/fetch_raw20.sh`.

| Fișier | Ce face |
|---|---|
| `tools/fetch_raw20.sh` | descarcă cele 11 clipuri din Drive, 4 în paralel, și verifică mărimea |
| `tools/analyze_raw20.sh` | ffprobe, planșă de 12 cadre și sonoritate (ebur128) pentru fiecare clip |
| `tools/transcribe_fix.py` | **transcrierea de folosit**: Whisper large-v3, fără prompt, fără `condition_on_previous_text`, cu `hallucination_silence_threshold` |
| `tools/transcribe_batch.py` | prima variantă, cu `initial_prompt`. **Nu o folosi**: pe 0300 și 0310 a repetat la nesfârșit promptul sau „Nu uitați să dați like…” |
| `tools/takes.py <clip…>` | grupează dublele aceleiași fraze și le afișează cu probabilitatea medie |
| `data/picks.json` | dublele alese pentru fiecare reel: `[clip, start, end]`, în secunde din sursă |
| `tools/estimate.py` | durata estimată a fiecărui reel (VAD pe energie, pauzele > 0,35 s comprimate) → `data/estimate.json` |
| `tools/make_doc.py` | documentul de plan `docs/Plan_reels_Synaptica_20nov.html`, cu corecturile de text aplicate |
| `data/transcripts/*.json` | transcrierile pe cuvânt (`w`, `s`, `e`, `p`) |

| Reel | Script | Sursa |
|---|---|---|
| R1 | Telefonul și ochelarii | 0309 |
| R2 | Fluxul de gânduri | 0306 |
| R3 | Unde îți este gândul | 0307 |
| R4 | Epuizat stând pe scaun | 0304 |
| R5 | Timp de utilizare și dopamina | 0302 + 0303 |
| R6 | Secretul productivității | 0311 |
| R7 | Gândurile îți remodelează creierul | 0312 |
| R8 | Detox pentru creier | 0310 |
| R9 | De ce nu te lasă TikTok | 0300 |

Clipul 0301 e o repetiție a hook-ului din 0302.

## Doar vocea Rebecăi (obligatoriu, verificat la fiecare reel)

La filmare, cineva din afara cadrului **dictează fiecare frază**: o voce masculină, mai rar și o voce feminină care citește. Rebeca o repetă apoi, o dată sau de mai multe ori. Whisper contopește adesea fraza dictată cu repetarea identică, deci o transcriere obișnuită nu vede dublele Rebecăi. **Clientul nu vrea nicio silabă din vocea care dictează.**

| Unealtă | Ce face |
|---|---|
| `tools/speakers.py` | amprente vocale (WeSpeaker ResNet34, ONNX) pe ferestre de 1,5 s, grupate în Rebeca (aproape de microfon, ~38–41 dB) și alții (~25–33 dB) |
| `tools/rebeca_regions.py` | transcrie doar zonele Rebecăi → aici se găsesc dublele ei |
| `tools/match_rebeca.py` | prima potrivire frază ↔ dublă a Rebecăi |
| `tools/check_pick.py` | dovada pentru un fragment: cuvintele Rebecăi, % ferestre Rebeca, nivel, mișcarea buzelor |
| `tools/lips.py` | mișcarea gurii față de restul feței. Doar orientativ: greșește cu ochelari sau cu telefonul la ureche |
| `tools/verify_voice.py` | **testul final** pe vocea montată: fiecare fereastră trebuie să fie mai aproape de Rebeca decât de vocea care dictează (marjă > 0), plus transcrierea textului |

Rezultatul din 1 dec.:

- **R1:** 4 fraze erau dictarea, au fost înlocuite.
- **R2–R9:** 65 de fraze erau dictarea, au fost înlocuite.
- **Toate cele 9 reels:** 0 ferestre care nu sunt Rebeca. Cea mai mică marjă e +0,22, iar dictarea iese −0,5…−0,7 și vocea feminină −0,1…−0,2. Nu lipsește nicio frază.
- **Unde se găsesc:** `data/picks.json` păstrează și cuvintele pe care le spune efectiv Rebeca (`rebeca_text`); subtitrările le urmează pe ale ei.

## Stare (2 dec.): toate livrate

Fișierele finale sunt `Synaptica_R{n}_<titlu>_9x16.mp4` (organic), `…_AD.mp4` (reclamă ≤ 30 s), `Synaptica_R{n}_preview720.mp4` și `R{n}_verificare_cadre.jpg`. Toate sunt 1080×1920, 30 fps, la −14 LUFS (±0,1) și au vârful ≤ −1,6 dBTP. Pe toate, `verify_voice.py` dă 0 ferestre care nu sunt Rebeca.

| Reel | Organic | Reclamă | Reclama se oprește după |
|---|---|---|---|
| R1 | 42,3 s (v3) | 28,0 s (AD_v3) | „…se pot reface cu un pic de antrenament.” |
| R2 | 42,5 s | 22,9 s (AD_v2) | „…să îți schimbi automatismele de gândire.” |
| R3 | 51,5 s (v2) | 21,0 s (AD_v2) | „…adică momentul de acum.” |
| R4 | 64,9 s | 26,3 s | „Iar atenția noastră are o limită.” |
| R5 | 92,8 s | 26,9 s | „…prin neurofeedback.” (montaj propriu, `r5ad_*`) |
| R6 | 76,1 s | 24,9 s | „…și o minte limpede.” |
| R7 | 71,9 s | 25,2 s | „…să aleagă doar părțile bune.” |
| R8 | 67,0 s | 29,2 s | „…și iei decizii greșite.” |
| R9 | 93,7 s | 28,8 s | „La fiecare clip nou.” |

Duratele includ cardul final de 3,6 s. Compozițiile `R1`…`R9` și `R1Ad`…`R9Ad` sunt în `src/index.tsx`. Ca să randezi un singur reel, mai repede, folosește `src/entry_RN.tsx`: `ENTRY=src/entry_R4.tsx COMP=R4 node render.mjs …`.

## Descrieri Instagram + Facebook

Textele pentru postare (identice pe IG și FB, gândite să treacă și ca text de reclamă Meta) sunt în `docs/Descrieri_Meta_reels.md`.
