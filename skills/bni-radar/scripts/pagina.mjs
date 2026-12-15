#!/usr/bin/env node
// Radar BNI · pagina: o pagină personală pentru fiecare membru cu audit sau cu propunere scurtă,
// cu raportul pentru membru și, dedesubt, calendarul de programare din GoHighLevel.
//
//   node scripts/pagina.mjs <export.jsonl|lot.json> [--id bni-1,bni-2] [--calendar <url>|demo]
//        [--baza https://audit.exemplu.ro] [--webhook <url>] [--minute 20] [--out content/exports/pagini]
//
//   <export>     exportul bazei (db_list cu as_file: un document pe rând) sau un fișier JSON cu membri
//   --id         doar acești membri (altfel: toți cei cu audit sau propunere scurtă)
//   --calendar   linkul widgetului de programare din GHL (Calendars > Share > Embed Code, adresa din src);
//                „demo” pune un loc gol marcat, pentru previzualizare
//   --baza       adresa la care urcați folderul site/, ca linkurile să fie complete
//   --webhook    adresă care primește un GET la deschiderea paginii, când se vede calendarul și la PDF
//                (de exemplu un Webhook din n8n sau Make care vă trimite o notificare)
//
// Ce iese, în --out:
//   site/<slug>/index.html   paginile; urcați tot folderul site/ pe hosting (Netlify, Cloudflare Pages)
//   site/robots.txt, _headers, index.html, 404.html   ca paginile să nu apară în căutări
//   linkuri.json, linkuri.csv  linkul fiecărui membru; slug-ul se păstrează când regenerați
//   db/<bni_id>.json         câmpul `pagina` pentru bază, de scris cu merge
//
// Pe pagină ajunge doar ce e în raportul pentru membru. Scorul, fișa internă, datele firmei și
// ID-urile pixelilor nu ajung: dacă textul le conține, pagina nu se scrie și scriptul spune de ce.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";

const AICI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const CU_VALOARE = ["--id", "--calendar", "--baza", "--webhook", "--out", "--minute", "--embed-js"];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const intrari = args.filter((a, i) => !a.startsWith("--") && !CU_VALOARE.includes(args[i - 1]));
if (!intrari.length) {
  console.error("Folosire: node scripts/pagina.mjs <export.jsonl|lot.json> [--id bni-1,bni-2] [--calendar <url>|demo] [--baza https://...] [--webhook <url>] [--out dir]");
  process.exit(1);
}
const IDS = (opt("--id", "") || "").split(",").map(s => s.trim()).filter(Boolean);
const CAL = opt("--calendar", "");
const BAZA = (opt("--baza", "") || "").replace(/\/+$/, "");
const HOOK = opt("--webhook", "");
const MIN = +opt("--minute", 20) || 20;
const EMBED_JS = opt("--embed-js", "https://link.msgsndr.com/js/form_embed.js");
const OUT = opt("--out", "content/exports/pagini");
const azi = new Date().toISOString().slice(0, 10);
const httpsUrl = u => /^https:\/\/[^\s"'<>]+$/i.test(u || "");
for (const [k, v] of [["--calendar", CAL !== "demo" && CAL], ["--webhook", HOOK], ["--baza", BAZA]])
  if (v && !httpsUrl(v)) { console.error(`${k} trebuie să fie o adresă https://`); process.exit(1); }

// ---------- citirea membrilor ----------
function citeste(f) {
  const t = readFileSync(f, "utf8").trim();
  let lista;
  if (f.endsWith(".jsonl") || (t.startsWith("{") && t.includes("\n{"))) lista = t.split("\n").filter(Boolean).map(l => JSON.parse(l));
  else { const j = JSON.parse(t); lista = Array.isArray(j) ? j : [j]; }
  return lista.map(x => x && x.data && typeof x.data === "object" ? { ...x.data, id: x.id || x.data.bni_id } : { ...x, id: x.id || x.bni_id }).filter(x => x.id);
}
const membri = intrari.flatMap(citeste);

// ---------- textele raportului (aceleași ca în panou) ----------
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const arr = v => Array.isArray(v) ? v : [];
const BRAND = "Romicat Marketing";
const CH = ["google", "site", "social", "video", "reclame", "automatizare"];
const FILL = { bine: 3, mediu: 2, slab: 1, lipsa: 0 };
const SURSE = {
  ro: { site: "site-ul", google: "Google Maps", social: "paginile firmei pe rețele", ads: "Meta Ad Library", si: " și " },
  en: { site: "the website", google: "Google Maps", social: "the company’s social pages", ads: "the Meta Ad Library", si: " and " },
  es: { site: "la web", google: "Google Maps", social: "las páginas de la empresa en redes", ads: "la Biblioteca de anuncios de Meta", si: " y " },
};
const L = {
  ro: { t: "Audit de prezență online", tp: "Trei idei pentru prezența online", ver: "verificat la", ch: "Pe scurt, canal cu canal", bine: "Ce merge bine", prob: "Unde pierzi clienți", why: "De ce contează: ", prop: "Ce am face, în ordine", ex: "Ce am făcut deja", next: "Pasul următor", by: "Pregătit de",
    st: { bine: "Bine", mediu: "De îmbunătățit", slab: "Slab", lipsa: "Lipsește", neverificat: "Neverificat" },
    cn: { google: "Google", site: "Site", social: "Rețele sociale", video: "Video", reclame: "Reclame", automatizare: "Cereri și follow-up" },
    cta: `Hai să vorbim ${MIN} de minute la un 1-2-1 despre ce ai vrea să schimbi întâi.`,
    met: (d, s) => `Am folosit doar informații publice: ${s}, verificate la ${d}. Nu am completat formulare și nu am contactat pe nimeni.`,
    pdf: "Salvează ca PDF", book: "Programare 1-2-1", calH: "Programare pentru un 1-2-1",
    calP: `${MIN} de minute, la ora care se potrivește, aleasă direct din calendar.`,
    track: "Pagina îmi arată doar când a fost deschisă, ca să știu când să revin cu un mesaj.",
    demo: "Aici apare calendarul de programare din GoHighLevel.", calT: "Calendar de programare" },
  en: { t: "Online presence audit", tp: "Three ideas for your online presence", ver: "checked on", ch: "At a glance, channel by channel", bine: "What works well", prob: "Where you lose customers", why: "Why it matters: ", prop: "What we would do, in order", ex: "What we have already done", next: "Next step", by: "Prepared by",
    st: { bine: "Good", mediu: "Could be better", slab: "Weak", lipsa: "Missing", neverificat: "Not checked" },
    cn: { google: "Google", site: "Website", social: "Social media", video: "Video", reclame: "Ads", automatizare: "Enquiries and follow-up" },
    cta: `Let’s talk for ${MIN} minutes at a 1-2-1 about what you would change first.`,
    met: (d, s) => `We used public information only: ${s}, checked on ${d}. We did not fill in any form or contact anyone.`,
    pdf: "Save as PDF", book: "Book a 1-2-1", calH: "Book a 1-2-1",
    calP: `${MIN} minutes, at a time that suits you, picked straight from the calendar.`,
    track: "This page only tells me when it was opened, so I know when to follow up.",
    demo: "The GoHighLevel booking calendar appears here.", calT: "Booking calendar" },
  es: { t: "Auditoría de presencia online", tp: "Tres ideas para tu presencia online", ver: "revisado el", ch: "En resumen, canal por canal", bine: "Lo que funciona bien", prob: "Dónde pierdes clientes", why: "Por qué importa: ", prop: "Lo que haríamos, en orden", ex: "Lo que ya hemos hecho", next: "Siguiente paso", by: "Preparado por",
    st: { bine: "Bien", mediu: "Mejorable", slab: "Débil", lipsa: "No existe", neverificat: "Sin revisar" },
    cn: { google: "Google", site: "Web", social: "Redes sociales", video: "Vídeo", reclame: "Anuncios", automatizare: "Solicitudes y seguimiento" },
    cta: `Hablemos ${MIN} minutos en un 1-2-1 sobre lo que cambiarías primero.`,
    met: (d, s) => `Solo usamos información pública: ${s}, revisadas el ${d}. No rellenamos formularios ni contactamos a nadie.`,
    pdf: "Guardar como PDF", book: "Reservar un 1-2-1", calH: "Reservar un 1-2-1",
    calP: `${MIN} minutos, a la hora que mejor te venga, elegida directamente en el calendario.`,
    track: "Esta página solo me indica cuándo se abrió, para saber cuándo volver a escribir.",
    demo: "Aquí aparece el calendario de reservas de GoHighLevel.", calT: "Calendario de reservas" },
};
const fdate = (iso, lang) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); if (!m) return String(iso || "");
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "ro-RO", { day: "numeric", month: "long", year: "numeric" }).format(new Date(+m[1], m[2] - 1, +m[3]));
};
const surse = (v, lang) => {
  const S = SURSE[lang] || SURSE.ro, l = arr(v).filter(k => S[k] && k !== "si").map(k => S[k]);
  const u = l.length ? l : [S.site, S.google];
  return u.length < 2 ? u[0] : u.slice(0, -1).join(", ") + S.si + u.at(-1);
};
const meter = (st, lg) => {
  const f = FILL[st];
  if (f == null) return `<span class="mt nv"><b>${esc(lg.st.neverificat)}</b></span>`;
  return `<span class="mt">${[0, 1, 2].map(i => `<i class="${i < f ? "f" : ""}"></i>`).join("")}<b>${esc(lg.st[st])}</b></span>`;
};
const canale = (a, lg) => {
  const c = a.canale || {};
  return `<div class="cg">${CH.filter(k => c[k]).map(k => `<div class="c"><div><strong>${esc(lg.cn[k])}</strong>${meter(c[k].stare, lg)}</div>${c[k].nota ? `<p>${esc(c[k].nota)}</p>` : ""}</div>`).join("")}</div>`;
};

// Raportul pentru membru: audit (cu canalele) sau propunere scurtă (fără ele).
function raport(r, a, tip, lang, sig, extra) {
  const lg = L[lang], d = fdate(a.la, lang);
  return `<article class="rep cl" lang="${lang}"><div class="rh"><p class="br"><span>${esc(BRAND)}</span><span>${esc(tip === "audit" ? lg.t : lg.tp)} · ${esc(lg.ver)} ${esc(d)}</span></p>
    <h1>${esc(a.titlu || r.firma || r.nume)}</h1>${a.rezumat ? `<p class="ld">${esc(a.rezumat)}</p>` : ""}</div>
    ${tip === "audit" && a.canale ? `<section><h2>${esc(lg.ch)}</h2>${canale(a, lg)}</section>` : ""}
    ${arr(a.bine).length ? `<section><h2>${esc(lg.bine)}</h2><ul>${arr(a.bine).map(x => `<li><strong>${esc(x.titlu)}</strong>${x.dovada ? `<p>${esc(x.dovada)}</p>` : ""}</li>`).join("")}</ul></section>` : ""}
    ${arr(a.probleme).length ? `<section><h2>${esc(lg.prob)}</h2><ol>${arr(a.probleme).map(x => `<li><strong>${esc(x.titlu)}</strong>${x.dovada ? `<p>${esc(x.dovada)}</p>` : ""}${x.de_ce ? `<p class="why">${esc(lg.why + x.de_ce)}</p>` : ""}</li>`).join("")}</ol></section>` : ""}
    ${arr(a.propuneri).length ? `<section><h2>${esc(lg.prop)}</h2><ol class="st">${arr(a.propuneri).map(x => `<li><strong>${esc(x.pas)}</strong><p>${esc(x.ce_schimba || "")}</p></li>`).join("")}</ol></section>` : ""}
    ${a.exemplu ? `<section><h2>${esc(lg.ex)}</h2><p>${esc(a.exemplu)}</p></section>` : ""}
    <div class="cta"><h2>${esc(lg.next)}</h2><p>${esc(a.pas_urmator || lg.cta)}</p>${sig ? `<p class="sig">${esc(lg.by)}: ${esc(sig)}</p>` : ""}</div>
    ${extra}
    <footer>${esc(lg.met(d, surse(a.verificat, lang)))}${HOOK ? " " + esc(lg.track) : ""}</footer></article>`;
}

// Ce nu are voie să ajungă pe pagină, chiar dacă a scăpat în text.
const INTERN = [
  [/\b(?:GT|G|AW|GTM)-[A-Z0-9]{6,}\b/, "un ID de etichetă Google"],
  [/\bANAF\b|cifr[aă] de afaceri/i, "date financiare ale firmei"],
  [/fi[sș]a intern[aă]/i, "trimiteri la fișa internă"],
  [/\[|\]/, "un loc de completat între paranteze drepte"],
];

// ---------- pagina ----------
const CSS = readFileSync(join(AICI, "..", "assets", "raport.css"), "utf8");
const PAGE_CSS = `html{color-scheme:light}body{margin:0;background:#f4f6f5;color:#0b0b0b}
.bar{max-width:794px;margin:0 auto;display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding:14px 8px}
.bar a,.bar button{font:600 15px Inter,system-ui,sans-serif;min-height:44px;padding:0 18px;border-radius:6px;border:1px solid #0b0b0b;display:inline-flex;align-items:center;text-decoration:none;cursor:pointer}
.bar .p{background:#0b0b0b;color:#fff}.bar .s{background:#fff;color:#0b0b0b}
.bar a:focus-visible,.bar button:focus-visible{outline:2px solid #0b0b0b;outline-offset:2px}
.rep{box-shadow:0 1px 3px rgba(0,0,0,.12),0 8px 28px rgba(0,0,0,.08);margin-bottom:48px}
.rep .cal{scroll-margin-top:12px;padding-top:20px}.rep .cal .ch{margin:0 0 14px}
.rep .cal iframe{display:block;width:100%;border:0;min-height:680px;overflow:hidden}
.rep .cal .demo{border:2px dashed var(--l);border-radius:6px;min-height:320px;display:grid;place-items:center;text-align:center;color:var(--m);padding:24px}
@media print{.bar,.rep .cal{display:none!important}}
@media(prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}`;

function calendar(lg) {
  if (!CAL) return "";
  const corp = CAL === "demo"
    ? `<div class="demo">${esc(lg.demo)}</div>`
    : `<iframe src="${esc(CAL)}" title="${esc(lg.calT)}" scrolling="no" id="cal-${randomBytes(3).toString("hex")}"></iframe><script src="${esc(EMBED_JS)}"></script>`;
  return `<section class="cal" id="programare"><p class="ch"><strong>${esc(lg.calH)}</strong><br>${esc(lg.calP)}</p>${corp}</section>`;
}

function urmarire(id, slug) {
  if (!HOOK) return "";
  // GET simplu, fără cookie: merge cu orice primitor (n8n, Make, Zapier). Deschiderea cu ?eu=1
  // marchează browserul vostru, ca să nu vă numărați singuri.
  return `<script>(()=>{const W=${JSON.stringify(HOOK)},P={id:${JSON.stringify(id)},pagina:${JSON.stringify(slug)}};
try{if(new URLSearchParams(location.search).has("eu"))localStorage.setItem("radar-eu","1");if(localStorage.getItem("radar-eu"))return}catch(_){}
const send=e=>{try{const u=new URL(W);u.searchParams.set("eveniment",e);for(const k in P)u.searchParams.set(k,P[k]);u.searchParams.set("la",new Date().toISOString());fetch(u,{mode:"no-cors",keepalive:true,credentials:"omit"}).catch(()=>{})}catch(_){}};
const once=e=>{try{if(sessionStorage.getItem("radar-"+e))return;sessionStorage.setItem("radar-"+e,"1")}catch(_){}send(e)};
once("deschis");
const c=document.getElementById("programare");if(c&&"IntersectionObserver"in window){const o=new IntersectionObserver(x=>{if(x.some(i=>i.isIntersecting)){once("calendar");o.disconnect()}},{threshold:.25});o.observe(c)}
const b=document.getElementById("pdf");if(b)b.addEventListener("click",()=>once("pdf"));
})()</script>`;
}

function pagina(r, a, tip, slug) {
  const lang = L[r.limba] ? r.limba : "ro", lg = L[lang];
  const sig = String(a.semnat || "").trim();
  const titlu = a.titlu || r.firma || r.nume;
  const corp = raport(r, a, tip, lang, sig, calendar(lg));
  const bar = `<nav class="bar" aria-label="${esc(lg.book)}"><button class="s" type="button" id="pdf" onclick="print()">${esc(lg.pdf)}</button>${CAL ? `<a class="p" href="#programare">${esc(lg.book)}</a>` : ""}</nav>`;
  const head = `${tip === "audit" ? lg.t : lg.tp} · ${titlu}`;
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(head)}</title><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(head)}"><meta property="og:description" content="${esc(lg.by + ": " + sig)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
<style>${CSS}\n${PAGE_CSS}</style></head><body>${bar}<main>${corp}</main>${urmarire(r.id, slug)}</body></html>`;
}

// ---------- linkuri stabile ----------
const slugify = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/\b(s\.?r\.?l\.?|s\.?a\.?|pfa|ii)\b/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "") || "firma";
const FL = join(OUT, "linkuri.json");
const linkuri = existsSync(FL) ? JSON.parse(readFileSync(FL, "utf8")) : {};

const SITE = join(OUT, "site");
mkdirSync(SITE, { recursive: true }); mkdirSync(join(OUT, "db"), { recursive: true });
const gol = `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>${BRAND}</title></head><body></body></html>`;
writeFileSync(join(SITE, "index.html"), gol);
writeFileSync(join(SITE, "404.html"), gol);
writeFileSync(join(SITE, "robots.txt"), "User-agent: *\nDisallow: /\n");
writeFileSync(join(SITE, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Content-Type-Options: nosniff\n");

const facute = [], sarite = [];
for (const r of membri) {
  const explicit = IDS.includes(r.id);
  if (IDS.length && !explicit) continue;
  const aud = r.audit && typeof r.audit === "object" && r.audit.canale ? r.audit : null;
  const pro = r.propunere && typeof r.propunere === "object" && arr(r.propunere.propuneri).length ? r.propunere : null;
  const a = aud || pro, tip = aud ? "audit" : "propunere";
  if (!a) { if (explicit) sarite.push([r.id, "n-are nici audit, nici propunere scurtă"]); continue; }
  if (!explicit && (["nepotrivit", "client"].includes(r.status) || r.rol === "concurent")) { sarite.push([r.id, `status „${r.status || r.rol}”`]); continue; }
  const sig = String(a.semnat || "").trim();
  if (!sig || /\[|\]/.test(sig)) { sarite.push([r.id, "lipsește semnătura (audit.semnat)"]); continue; }

  const vechi = linkuri[r.id] || {};
  const slug = vechi.slug || (r.pagina && r.pagina.slug) || `${slugify(a.titlu || r.firma || r.nume)}-${randomBytes(4).toString("hex")}`;
  const html = pagina(r, a, tip, slug);
  const vizibil = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ");
  const scapat = INTERN.find(([re]) => re.test(vizibil));
  if (scapat) { sarite.push([r.id, `textul conține ${scapat[1]}: corectați raportul în bază`]); continue; }

  mkdirSync(join(SITE, slug), { recursive: true });
  writeFileSync(join(SITE, slug, "index.html"), html);
  const url = BAZA ? `${BAZA}/${slug}/` : `/${slug}/`;
  linkuri[r.id] = { slug, tip, firma: a.titlu || r.firma || r.nume, url, link_bni: r.link_bni || "", la: azi, calendar: CAL ? (CAL === "demo" ? "demo" : "da") : "nu" };
  writeFileSync(join(OUT, "db", `${r.id}.json`), JSON.stringify({ pagina: { url, slug, tip, la: azi } }));
  facute.push(r.id);
}

writeFileSync(FL, JSON.stringify(linkuri, null, 1));
const csv = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
writeFileSync(join(OUT, "linkuri.csv"), "﻿bni_id,firma,tip,link,profil_bni,calendar,generat\n" +
  Object.entries(linkuri).map(([id, x]) => [id, x.firma, x.tip, x.url, x.link_bni, x.calendar, x.la].map(csv).join(",")).join("\n") + "\n");

console.log(`Pagini scrise: ${facute.length} în ${SITE}`);
for (const id of facute) console.log(`  ${id}  ${linkuri[id].tip.padEnd(9)} ${linkuri[id].url}`);
if (sarite.length) { console.log(`Sărite: ${sarite.length}`); for (const [id, de] of sarite) console.log(`  ${id}: ${de}`); }
if (!CAL) console.log("Atenție: fără --calendar, paginile n-au programare; membrul răspunde doar în BNI Connect.");
if (CAL === "demo") console.log("Atenție: --calendar demo e doar pentru previzualizare; nu trimiteți aceste pagini.");
if (!BAZA) console.log("Atenție: fără --baza, linkurile sunt relative. Dați adresa la care urcați folderul site/.");
