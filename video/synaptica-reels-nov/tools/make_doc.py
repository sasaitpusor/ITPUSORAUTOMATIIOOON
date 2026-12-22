import json, re, html
S='/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad'
E=json.load(open(f'{S}/reels/estimate.json'))
FIX=[(r'\s+-', '-'),(r'[Ss]inaptica','Synaptica'),(r'\bVină\b','Vino'),(r'să-ți pune mintea','să-ți punem mintea'),
     (r'unde iese gândul','unde este gândul'),(r'supra-săluștea','suprasolicitat'),(r'recapit\b','recapeți'),
     (r'\bD-ai\b','Dai'),(r'\bdea scroll','da scroll'),(r'nemişcat','nemișcat'),(r'formularea','formularul'),
     (r'brain mapping','brainmapping'),(r'e-mail-uri','e-mailuri'),(r'\bpună ce ai','spună ce ai'),
     (r'^Și să scoți','Ci să scoți'),(r'o antrenez\b','o antrenezi'),(r'\.\.\.$',''),(r'atât de de','atât de'),(r'acum spunem','acum spune-mi'),(r'^dar de ce','Dar de ce'),(r'timpul\.$','timpul?'),(r'Hai să-ți explic Gândește','Hai să-ți explic. Gândește'),(r'permanență Să','permanență să'),(r'continuare$','continuare.'),(r'predicție$','predicție.')]
def fix(t):
    for a,b in FIX: t=re.sub(a,b,t)
    return t.strip()
CLIPS=[('0300','6:19','birou, la masă (tabloul cu creierul); întâi derulează pe telefon, apoi vorbește','−22,1'),
 ('0301','0:20','hol, vine spre cameră cu telefonul (repetiție pentru hook-ul din 0302)','−21,6'),
 ('0302','0:34','hol, hook „Hai să-ți arăt un truc” + ecranul telefonului (Timp de utilizare 1 h 59 m), apoi se așază','−22,9'),
 ('0303','4:31','birou, la masă','−23,3'),('0304','2:46','birou, la masă','−21,6'),
 ('0306','1:52','sufragerie, în picioare (tablou auriu, canapea crem)','−21,1'),('0307','3:27','sufragerie, în picioare','−22,7'),
 ('0309','2:12','sufragerie, în picioare; scenetă la telefon, cu ochelari','−22,8'),('0310','6:55','sufragerie, pe canapea, cu suc și cafea','−21,7'),
 ('0311','3:38','sufragerie, pe canapea','−20,9'),('0312','4:35','sufragerie, pe canapea, lângă perdea','−22,3')]
META={
'R1':dict(src='0309',flags=['„Vrei un impuls rapid ca să-ți recapeți puterea de concentrare?” promite un rezultat rapid (manualul: nu e soluție miracol). Recomand să tai fraza.','„să-ți punem mintea pe picioare” e o promisiune ușoară, colocvială. Poate rămâne.'],
  anim='(planul detaliat e mai jos)'),
'R2':dict(src='0306',flags=['„Lasă-ne un mesaj” e un al doilea CTA, iar butonul spune „Programează-ți scanarea creierului”. Recomand să tai doar „Lasă-ne un mesaj,”.','„nu vine să-ți spună / pună ce ai în cap”: de confirmat.'],
  anim='Gânduri (bule) care se înmulțesc și se rotesc în buclă · un punct negru care crește · „cerc vicios” desenat, care se deschide pe „să ieși din acest cerc” · ✕ automatism vechi → ✓ drum nou · linie rigidă care devine undă („flexibilitate”) · citat Fraunces „Creierul nu este împotriva ta” · card final.'),
'R3':dict(src='0307',flags=['„Scrie-ne, iar noi te ajutăm” e un al doilea CTA. Recomand să-l tai.'],
  anim='Axa TRECUT ← ACUM → VIITOR, cu un punct (gândul) care fuge stânga-dreapta · „zgomot”: undă agitată care se liniștește · punctul se oprește pe ACUM la „aici și acum” · card final.'),
'R4':dict(src='0304',flags=['Fără probleme de brand. Pe ecran nu pun cifre despre energia creierului, fiindcă ea nu dă una.'],
  anim='Iconițe care se adună pe cuvânt (discuții, mesaje, e-mailuri, notificări, decizii) · bara „atenție” care se umple până la limită · ✕ n-ai alergat ✕ n-ai cărat greutăți → ✓ ai suprasolicitat mecanismul care prelucrează tot · pași 01 brainmapping (vedem unde s-a blocat mintea) → 02 neurofeedback (o învățăm să se relaxeze) · card final.'),
'R5':dict(src='0302 + 0303',flags=['„dopamină, hormonul plăcerii” e imprecis științific. Pe ecran scriu doar „dopamină · sistemul de recompensă”.','Durează ~95 s, peste 90 s. Propun să scurtez exemplul „De exemplu, când dai scroll pe Instagram…”.'],
  anim='Hook cu telefonul (ecranul real, „1 h 59 m”) · mitul „îți prăjește creierul” ✕ · bucla recompensei: reel → dopamină → încă un reel · bara „atenție prelungită” care se scurtează · feed animat cu carduri „pe placul tău” / „neașteptate” amestecate · „viața reală pare lentă”: task, conversație · „puțin câte puțin”: trepte · card final.'),
'R6':dict(src='0311',flags=['„terapia prin neurofeedback”: pe ecran scriu „antrenament prin neurofeedback” (manualul).','„fără niciun efort” e o promisiune. Recomand să tai cuvintele, se poate tăia curat.','„de ce nu mai ai nicio putere de concentrare” presupune ceva despre persoană. E risc la reclame Meta, la organic e ok.','Pe ecran nu apare „exact” (decizia de la VSL).'],
  anim='✕ mai multă voință / ambiție → ✓ mai puține distrageri · listă: ✕ adaugi pe listă → ✓ scoți ce te distrage (rânduri tăiate) · telefon care bipăie „la 2 minute” + „o mie de griji” · pași 01 scanare (brainmapping) → 02 unde e blocajul → 03 antrenament prin neurofeedback · card final.'),
'R7':dict(src='0312',flags=['„terapia cu neurofeedback”: pe ecran „antrenament”.','„fără niciun efort” și „să funcționeze optim” sunt promisiuni. Recomand să tai „fără niciun efort”.','„aproximativ 86 de miliarde de neuroni” e o cifră științifică reală, rostită de ea. Pot s-o scriu pe ecran cu „≈”.'],
  anim='Rețea aurie de neuroni care se desenează („≈ 86 de miliarde”) · „fiecare gând repetat întărește o conexiune”: o linie care se îngroașă la fiecare repetare · două drumuri: atent la rău → „probleme” / atent la bine → „părți bune” · calendar cu puncte „zi de zi” · citatul de final „Mintea ta devine ceea ce gândești cel mai des.” · card final.'),
'R8':dict(src='0310',flags=['„fără niciun efort”: recomand să tai.','„Dacă nopțile tale au devenit un chin și nu poți să adormi nicicum” presupune insomnie. E risc la reclame Meta, la organic e ok.','„detox pentru creier” e un termen popular. Ea îl corectează imediat (nu e în suplimente, e în somn), deci e ok.'],
  anim='Hook „Vrei detox pentru creier?” · suplimente ✕ · lună + „somn adânc” → 3 roluri: consolidează memoria · reglează emoțiile · curăță ce s-a acumulat peste zi · după o noapte albă: nervos, neatent, uiți, decizii greșite · cafeaua „doar acoperă temporar” · neurofeedback → tipare de somn (undă care se reglează, „Reprezentare ilustrativă”) · card final.'),
'R9':dict(src='0300',flags=['„Se poate îmbunătăți această dependență? Cu siguranță.” sună a garanție. Recomand să tai „Cu siguranță.”.','„dependenți de TikTok”: e sensul colocvial, ok la organic.','Durează ~100 s. Propun fie scurtat la ~75 s, fie împărțit în 2 părți.'],
  anim='Hook: ea dă scroll, apoi se întoarce: „Stai! Nu da scroll încă!” · bucla dopaminei · „creierul, o mașină de predicție”: semn de întrebare → clipul următor · feed amestecat (râs / dramă / viață perfectă / enervare) care accelerează · predicții care nu se potrivesc („se bulversează”) · „lipit de ecran” · „antrenăm mintea să se liniștească” · card final.'),
}
R1PLAN=[('0:00–0:03','„Ți se întâmplă să cauți telefonul prin casă în timp ce vorbești la el?”','HOOK animat: text Fraunces în fante „Cauți telefonul… în timp ce vorbești la el?”. Iconița de telefon vibrează, o lupă aurie o caută prin cadru.','jos-centru, pe cămașă'),
('0:03–0:06','„Sau să-ți cauți ochelarii fiind cu ei pe ochi?”','Ochelari desenați din linie aurie + „?” care se rotește. Zoom discret al camerei spre ea.','jos'),
('0:06–0:08','„Aici nu vorbim doar de oboseală.”','Cuvântul „oboseală” e tăiat cu o linie.','jos'),
('0:08–0:13','„Este pur și simplu un creier bombardat zilnic cu prea multe informații.”','Contur de creier. Iconițe (mesaj, e-mail, notificare, calendar) zboară spre el, tot mai des.','insert pe tot ecranul, bleumarin'),
('0:13–0:16','„Gândește-te că memoria și atenția sunt ca niște drumuri.”','Două drumuri aurii se desenează: „Memorie”, „Atenție”.','insert pe tot ecranul'),
('0:16–0:20','„Dacă nu mai circulăm pe ele regulat, aceste drumuri se îngustează.”','Drumurile se subțiază, un punct trece pe ele tot mai rar. Notă „Reprezentare ilustrativă”.','același insert'),
('0:20–0:24','„Partea bună este că aceste drumuri se pot reface cu un pic de antrenament.”','Punctul trece de mai multe ori și drumul se lărgește la loc, cu un contor de repetiții. Apoi revenim la Rebeca.','același insert → Rebeca'),
('0:24–0:27','„Să ai mintea limpede nu este un moft, este o necesitate.”','✕ „un moft” → ✓ „o necesitate”.','jos'),
('(0:27–0:31)','„Vrei un impuls rapid ca să-ți recapeți puterea de concentrare?”','Recomand să tai fraza (promite rezultat rapid). Dacă rămâne: doar subtitrare.','—'),
('0:27–0:30','„Vino la Synaptica Cluj pentru ședințe de neurofeedback.”','Pastilă „Synaptica Cluj · Neurofeedback” cu simbolul auriu.','jos'),
('0:30–0:32','„Te așteptăm să-ți punem mintea pe picioare.”','Doar subtitrare.','—'),
('0:32–0:36','—','Card final crem: logo auriu, buton terracotta „Programează-ți scanarea creierului”, regula de aur cu litere mici.','tot ecranul')]
h=[]
h.append('''<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reels Synaptica · brute 20 nov.</title>
<style>:root{--navy:#0E1D33;--gold:#CDB360;--golddk:#9F8A3F;--cream:#FAF7F1;--sage:#4E6E60;--terra:#C1633B;--char:#3B3631;--line:#E6DFD2}
body{margin:0;background:var(--cream);color:var(--char);font:15px/1.5 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:860px;margin:0 auto;padding:20px 16px 60px}h1,h2,h3{font-family:Fraunces,Georgia,serif;color:var(--navy);font-weight:500}
h1{font-size:28px;margin:8px 0 4px}h2{font-size:22px;margin:36px 0 8px;padding-top:8px;border-top:1px solid var(--line)}h3{font-size:16px;margin:18px 0 6px;color:var(--sage);font-family:Inter,sans-serif;font-weight:600;text-transform:uppercase;letter-spacing:.06em}
.bar{width:32px;height:4px;background:var(--gold);border-radius:2px;margin:24px 0 0}.muted{color:#6d665d;font-size:13px}
table{width:100%;border-collapse:collapse;margin:8px 0;font-size:14px}th,td{text-align:left;vertical-align:top;padding:7px 8px;border-bottom:1px solid var(--line)}th{color:var(--sage);font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.05em}
.wrap{overflow-x:auto}.line{display:flex;gap:10px;padding:4px 0;border-bottom:1px dashed var(--line)}.src{flex:0 0 92px;color:var(--golddk);font-size:12px;padding-top:2px;font-variant-numeric:tabular-nums}
.flag{background:#fff;border-left:3px solid var(--terra);padding:6px 10px;margin:6px 0;font-size:14px}.ok{border-left-color:var(--sage)}.pill{display:inline-block;background:var(--navy);color:var(--cream);border-radius:999px;padding:2px 10px;font-size:12px;margin-right:6px}
</style></head><body><main>''')
h.append('<div class="bar"></div><h1>Reels Synaptica · filmările din 20 noiembrie</h1><p class="muted">11 clipuri DJI Osmo Pocket 3 → 9 scripturi → 9 reels 9:16. Text transcris cu Whisper large-v3, dublele alese de mine (de obicei ultima completă), corecturile aplicate. Planul detaliat de animații e la Reel 1; celelalte au schița.</p>')
h.append('<h2>Clipurile</h2><div class="wrap"><table><tr><th>Clip</th><th>Durată</th><th>Ce se vede</th><th>Sunet (LUFS)</th></tr>')
for c,du,what,l in CLIPS: h.append(f'<tr><td>{c}</td><td>{du}</td><td>{html.escape(what)}</td><td>{l}</td></tr>')
h.append('</table></div><p class="muted">Toate: vertical 1080×1920, 60 fps, SDR, microfon DJI în mână. Zgomot de fond −53…−59 dBFS, vocea ~−19 dBFS: sunet curat. La export îl aduc la −14 LUFS.</p>')
h.append('<h2>Cele 9 reels</h2><div class="wrap"><table><tr><th>#</th><th>Titlu</th><th>Sursa</th><th>Durată estimată</th></tr>')
for r,v in E.items(): h.append(f'<tr><td>{r}</td><td>{html.escape(v["title"])}</td><td>{META[r]["src"]}</td><td>~{round(v["speech"]+3.5)} s</td></tr>')
h.append('</table></div><p class="muted">Manualul: reclame 15–30 s, organic 30–90 s. Fiecare reel are subtitrări pe cuvânt (Inter Semibold, alb pe bleumarin), hook scris și rostit în primele 2 s și card final cu un singur CTA, „Programează-ți scanarea creierului”, plus regula de aur.</p>')
for r,v in E.items():
    m=META[r]
    h.append(f'<h2>{r} · {html.escape(v["title"])}</h2><p><span class="pill">{m["src"]}</span><span class="pill">~{round(v["speech"]+3.5)} s</span></p>')
    h.append('<h3>Textul (dublele alese)</h3>')
    for L in v['lines']:
        mm=int(L['a']//60); ss=L['a']-60*mm
        h.append(f'<div class="line"><div class="src">{L["clip"]} · {mm}:{ss:04.1f}</div><div>{html.escape(fix(L["text"]))}</div></div>')
    h.append('<h3>De verificat (brand / legal)</h3>')
    for f in m['flags']: h.append(f'<div class="flag">{html.escape(f)}</div>')
    if r=='R1':
        h.append('<h3>Plan de animații · Reel 1</h3><div class="wrap"><table><tr><th>Secunda</th><th>Ce spune</th><th>Animația</th><th>Unde</th></tr>')
        for a,b,c_,d_ in R1PLAN: h.append(f'<tr><td>{a}</td><td>{html.escape(b)}</td><td>{html.escape(c_)}</td><td>{html.escape(d_)}</td></tr>')
        h.append('</table></div><p class="muted">Subtitrări: Inter Semibold, alb pe bleumarin 72%, pe cuvânt, în zona pieptului (sub față, deasupra interfeței Instagram). Accent auriu pe 3–4 cuvinte (oboseală, drumuri, antrenament, necesitate). Între duble: zoom alternativ 100% ↔ 110%, ca tăieturile să nu sară.</p>')
    else:
        h.append(f'<h3>Schiță de animații</h3><p>{html.escape(m["anim"])}</p>')
h.append('<h2>Corecturi față de transcrierea automată</h2><p>Sinaptica → Synaptica · Vină → Vino · „să-ți pune” → „să-ți punem” (verificat) · „unde iese gândul” → „unde este gândul” (verificat) · „uităm corpului” → „îi dăm corpului” (verificat pe a doua dublă) · „supra-săluștea” → „suprasolicitat” · „recapit” → „recapeți” · „D-ai swipe” → „Dai swipe” · „Nu dea scroll” → „Nu da scroll” · „formularea” → „formularul” · „o antrenez” → „o antrenezi” (verificat).</p>')
h.append('<h3>Nesigure (te rog confirmă)</h3><div class="flag">0306: „Metoda noastră nu vine să-ți <b>spună</b> ce ai în cap” sau „să-ți <b>pună</b> ce ai în cap”? Cele două duble sună diferit.</div><div class="flag">0311: „nu înseamnă să adaugi mereu ceva nou pe listă, <b>ci</b> să scoți tot ce te distrage”. Whisper aude „și”, cu încredere mică; propun „ci”.</div>')
h.append('</main></body></html>')
open(f'{S}/reels/doc/Plan_reels_Synaptica_20nov.html','w').write('\n'.join(h)); print('written')
