# BUILD BRIEF — VSL Synaptica (Remotion 4, 1920×1080, 30 fps)

Project: /tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/vsl/rproj
(run commands from that folder; node_modules is a symlink — do not run npm install)

## What already exists (DO NOT EDIT these shared files)
- src/brand.ts — tokens `B` (colours, fonts, type scale, radii, layout grid, motion), W/H/FPS, VIDEO_END (225.2 s).
- src/lib.ts — `useT()` current time in OUTPUT seconds; `p(t,a,b)` eased 0→1; `lin`; `win(t,start,end,inS,outS)`; `enter(k, from, dist)` → {opacity, transform}; `mix`, `mixColor`; `M` = key marks (data/marks_out.json); `f(sec)` → frame.
- src/ui/kit.tsx — `Card` (cream/navy, gold bar, own enter/exit window), `Label`, `Title`, `Body`, `Note` (mandatory compliance note: Inter Regular 30 px, 100 %), `Illustrative` ("Reprezentare ilustrativă", 24 px), `Scene` (full-screen navy/cream; enterMode 'cut'|'fade'|'rise'), `Draw` (SVG stroke that draws, k 0→1), `LowerThird`, `QuoteCard`, `Logo`, `CtaButton` (terracotta — ONLY chapter 07), `inkOf(tone)`.
- src/ui/maps.tsx — real EEG maps: names `map1_alerta` (ex.1: bottom rows red), `map2_albastru` (ex.2: almost all blue; 8–10 Hz red), `map3_rosu_jos` (ex.3: from the middle down red), `map4_obosit` (ex.4: fast rows blue), `map5_echilibru` (ex.5: mostly green, few red spots). Grid 5 rows × 9 cols: row 0 = 1–9 Hz … row 4 = 37–45 Hz. `MapImage({name, box, view?, reveal?})`, `geom(name, box, view)` → `pos(row,col)` screen coords + `r` radius, `fullView`, `rowsView(name,r0,r1)`, `lerpView` (Ken Burns), `RowBracket`, `RowOutline`, `CircleRing` (navy 4 px annotations that draw), `CircleSample` (one real circle cropped — use for legends).
- src/ui/media.tsx — `WaveGlyph` (animated stylised sine — illustrative), `BANDS` (Delta/Teta/Alfa/Beta/Gama + roles), `VerticalClip({clip:'cabluri'|'harta'|'neurofeedback', start, dur, clipFrom, x,y,w,h})` — client's vertical B-roll in a portrait card.
- src/core/core.tsx — video layer with the CameraTrack (zoom alternation on jump cuts — already done, do not add zooms), chapter pills 02–07 (top-left x 96, y 56–112, visible 3 s from each chapter start — do NOT duplicate them, keep that area free during those 3 s), subtitles (bottom band y ≈ 860–960 — ALWAYS keep y > 840 free of your graphics).
- src/index.tsx — composes everything; each chapter file is `src/chapters/chXX.tsx` exporting `default` (component), `NAVY` (navy full-screen intervals → subtitle band turns transparent) and `HIDE_SUBS`.

## Data (all times OUTPUT seconds, after the edit)
- src/data/beats_out.json — every planned beat with `start/end` (output), original `src_start/src_end`, kind, on_screen_text, full visual description (from the approved plan; the plan's px layouts are good guidance). `status` dropped = its sentence was cut from the video — do not build it.
- src/data/subs_out.json — `words` [{t, s, e}] with output times (onset-corrected) → sync animations to the exact word (search the word text near the beat time).
- src/data/shots_out.json — shots in output time with kind (FRONTAL / LATERAL / ECRAN) and face box [x1,y1,x2,y2] in px. NEVER cover her face (keep ≥ 40 px clearance).
- src/data/marks_out.json, camera_out.json, chapters_out.json.
- ../context/final_plan.md — the full approved plan (source times; mapping to output is in beats_out.json). ../context/brand_rules.md — brand manual rules (binding).

## Hard rules
1. Animations EXPLAIN, synced to the spoken word (±0.3 s). One idea on screen at a time. Calm, premium motion: fades + short slides (≤ 24 px), ease-out 250–450 ms, strokes that draw, gentle Ken Burns. No bounce, no shake, no glitch, no pulsing red, no shadows, no gradients.
2. Colours only from `B.c`. Cream scenes/cards for map reading; navy for abstract scenes, B-roll scenes and quotes. On cream: lines/icons `goldDark`, text charcoal/navy, small labels sage. On navy: gold accents, cream text. Real map colours (blue/green/red) appear ONLY as real map imagery (MapImage / CircleSample) — never draw them.
3. Fonts: Fraunces (titles, quotes) + Inter (everything else). Sizes from `B.t`; on-screen copy short (≤ 6–8 words/line), Romanian with correct diacritics (ș ț with comma).
4. Compliance — never put on screen: burnout, depresie, anxietate, ADHD, diagnostic labels, „exact”, „blocat”, „vindecă/tratează”, „garantat”, before/after framing, red→green morphs, „rezolvat”. Map labels describe the PATTERN („Tipar întâlnit la stres prelungit”, „Activitate rapidă crescută”, „Sub valorile de referință”). Real-map scenes carry „Exemplu anonimizat” (client consent confirmed) and „Exemplu ilustrativ, nu diagnostic.” where the plan says so. Every schematic without real data carries `<Illustrative/>` bottom-right.
5. Client decisions: keep the phrase 0:13–0:19 in the voice (no claims about it on screen); cuts already applied; Rebeca = „Rebeca · Specialist în brainmapping”; option A label = „A · Terapia cu casca”; option B = „B · Neurofeedback” + „antrenament cerebral non-invaziv”; confirmed numbers: 5 senzori (pe scalp și urechi), aproximativ 33 de minute, aproximativ 20 de ședințe. Do NOT add information she does not say in the cut (e.g. no „pauză în muzică” feedback loop, no slider labels „liniște/energie/focus”, no „după 10 ședințe”).
6. Safe zones: content x 96–1824, y 56–840. Subtitles own y 860–960. Chapter pill top-left during the first 3 s of chapters 02–07.
7. Full-screen scenes: list their intervals in `NAVY` if navy. Use `Scene` with enterMode 'cut' when entering exactly on a video cut (see shots_out.json), otherwise 'fade'.

## Workflow for your chapter
1. Read: this brief, ../context/brand_rules.md, your beats in src/data/beats_out.json (and the matching section of ../context/final_plan.md), the words of your range in subs_out.json, face boxes in shots_out.json. Look at the raw footage of your range: `node render.mjs sheet raw_<ch> <secs…>` BEFORE writing (stub renders nothing, so you see the clean video + subtitles).
2. Write ONLY your file src/chapters/<ch>.tsx (you may add helper components inside it). Import from '../brand', '../lib', '../ui/kit', '../ui/maps', '../ui/media'.
3. Verify: `node render.mjs sheet <ch>_vN <8–16 secs across your range, include entrances, key words, exits>` then LOOK at out/<ch>_vN.jpg with the Read tool. Check: face never covered, nothing in y > 840, no overflow/clipping, text readable, timing vs words, brand colours, one idea at a time, compliance notes present. Fix and re-render (max ~6 iterations). For detail checks use `SCALE=1 node render.mjs stills <sec>` and Read out/still_<frame>.png.
4. The bundle step prints TypeScript/JSX errors — fix them. Rendering is shared CPU: keep sheets ≤ 16 frames.
5. Final answer: what you built (beat → what appears, times), deviations from the plan and why, anything you could not solve, and the list of seconds the director should check.
