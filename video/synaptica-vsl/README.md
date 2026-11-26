# Synaptica Cluj — VSL „Ce se întâmplă la o hartă a creierului” (Remotion 4, 16:9)

VSL pentru landing page, 1920×1080, 30 fps, 3:49,7 (3:45,2 vorbire + 4,5 s card final).
Animațiile explicative stau peste Rebeca, iar unele scene acoperă tot ecranul. Totul respectă
*Manualul de brand v1* și deciziile clientului din proiect.

**Nu sunt în repo:** clipurile (`public/vsl.mp4`, `public/broll_*.mp4`), hărțile EEG reale
(`public/maps/`, date de sănătate ale clienților, folosite cu acord), sunetul și randările.

## Structură

| Fișier | Conține |
|---|---|
| `src/brand.ts` | tokenurile de brand (culori, fonturi, scară tipografică, raze, grilă 16:9, mișcare) |
| `src/lib.ts` | timpi în secunde de ieșire (`useT`), easing, ferestre de vizibilitate, intrări |
| `src/core/core.tsx` | video + CameraTrack (zoom alternativ pe jump-cut-uri), pastilele de capitol 02–07, subtitrări sincronizate pe cuvânt, petice peste UI-ul monitorului |
| `src/ui/kit.tsx` | carduri, etichete, titluri, note de conformitate, „Reprezentare ilustrativă”, scene full-screen, linii care se desenează, buton CTA |
| `src/ui/maps.tsx` | hărți EEG reale: geometrie pe grilă 5×9, ferestre, Ken Burns, adnotări (paranteze, contururi, inele), eșantioane de cerc |
| `src/ui/media.tsx` | unde stilizate (ilustrative), cele 5 benzi, cadrele B-roll verticale ale clientului |
| `src/chapters/ch00–ch07` | câte un capitol: hook, cum se citește, 5 exemple (02a/02b), cele 5 unde, nu e lipsă de voință, două variante (05/05b), pas cu pas, primul pas + card final |
| `src/data/*.json` | EDL-ul tăieturii, subtitrări (cuvinte cu timpi), planul pe beat-uri, camera, cadrele, metadatele hărților |
| `tools/` | transcriere Whisper, detecția feței, detecția tăieturilor, rectificarea hărților, petice urmărite peste UI-ul monitorului |

## Pași

```bash
npm ci
# public/: vsl.mp4 (tăietura SDR, 1920×1080, 6756 cadre), broll_{cabluri,harta,neurofeedback}.mp4, maps/*.png
node render.mjs sheet verificare 12 47 90 180      # planșă de cadre → out/verificare.jpg
./render_chunks.sh overlay                         # out/overlay.mp4 (fără sunet), pe bucăți, vezi mai jos
node render.mjs full 20 21.5 test                  # o bucată scurtă → out/test.mp4
# sunetul: comanda ffmpeg de mai jos (limitator + pad)
```

Pentru randări repetate, setează `BUNDLE_DIR` la un singur folder: altfel fiecare bundle copiază `public/` într-un folder temporar nou.

**Export complet: folosește `./render_chunks.sh overlay`.** Scriptul randează în bucăți de 30 s, fiecare într-un proces separat, cu reîncercări, apoi le lipește fără re-encodare și verifică numărul de cadre. Exportul dintr-o bucată (`node render.mjs full`) poate pica după câteva minute cu „Failed to fetch …/proxy?src=…vsl.mp4 … disk space is low” (OffthreadVideo), chiar dacă discul are loc.

**Masterul final.** Se face într-o singură codare, cu trei reglaje:

- **Imagine:** Remotion scoate `yuvj420p` full range cu matrice BT.601. Masterul se convertește la BT.709 limited (standardul web), cu etichete explicite. Altfel, playerele care ignoră marcajul full range întunecă bleumarinul și ard cremul.
- **Sunet:** limitator cu supraeșantionare înainte de AAC, ca vârful real să rămână sub −1,5 dBFS după codare. `latency=true` compensează întârzierea de 2 ms a limitatorului.
- **Durată:** `apad` umple sunetul până la durata video, în loc de `-shortest`, care tăia ultimele 3 cadre.

```bash
VF="scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=limited:flags=accurate_rnd+full_chroma_int,format=yuv420p"
AF="aresample=192000,alimiter=limit=0.7943:attack=2:release=60:level=false:latency=true,aresample=48000,apad=whole_dur=229.7"
ffmpeg -i out/overlay.mp4 -i vsl_audio_final.wav -map 0:v -map 1:a -vf "$VF" -c:v libx264 -preset slow -crf 16 -profile:v high -g 60 \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -af "$AF" -c:a aac -b:a 192k -ar 48000 -t 229.7 -movflags +faststart final.mp4
```

Patch-urile UI din `src/core/core.tsx` țin până la 97,05 s. Blur-ul inclus în `vsl.mp4` se oprește la cadrul 2899, iar cardul cu harta 5 intră treptat (0,3 s). Fără patch-uri, la cadrele 2900–2903 s-ar vedea numele fișierului clientului, cu dată și oră.

## Licență

Remotion e gratuit pentru persoane fizice și firme de până la 3 angajați; peste, necesită licență.
