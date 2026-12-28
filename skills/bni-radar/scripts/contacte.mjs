#!/usr/bin/env node
// Radar BNI · contacte: pregătește lotul de contacte pentru GoHighLevel din fișierele lui Cowork.
//
//   node scripts/contacte.mjs <export.jsonl> <contacte-AAAA-LL-ZZ-NN.json | folder>... [--acord "<text>"]
//                             [--clasament clasament.json] [--out content/exports/ghl/contacte-lot.json]
//
// Cowork citește din profilul BNI Connect doar numele, telefonul și emailul (vezi docs/bni-radar-ghl.md,
// „Contactele în GoHighLevel”). Scriptul le verifică, le potrivește după bni_id cu membrul din bază și scrie
// lotul de import: contactul (prenume, nume, firmă, telefon E.164, email, site), tagurile, câmpurile Radar,
// acordul și oportunitatea din „Radar BNI”, etapa „De contactat”.
//
// Telefoanele și emailurile merg doar în lot și de acolo în GoHighLevel: nu intră în baza panoului, nu se
// afișează pe ecran și nu se pun în git (content/exports/ e în .gitignore). Lotul se șterge după import.
// Pe ecran apar doar numărători și, pentru cei săriți, bni_id-ul și motivul.
//
// Sare peste: membrii care nu sunt în bază, cei cu status client sau nepotrivit, staff-ul BNI, profilurile
// indisponibile, cei fără telefon și fără email valid și cei la care numele din profil nu se potrivește cu
// numele din bază (de verificat de mână). Doi membri cu același email sau telefon devin un singur contact.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const CU_VALOARE = ["--acord", "--clasament", "--out"];
const poz = args.filter((a, i) => !a.startsWith("--") && !CU_VALOARE.includes(args[i - 1]));
if (poz.length < 2) {
  console.error('Folosire: node scripts/contacte.mjs <export.jsonl> <contacte-*.json | folder>... [--acord "<text>"] [--clasament clasament.json] [--out <lot.json>]');
  process.exit(1);
}
const [exportPath, ...surse] = poz;
const ACORD = opt("--acord", "");
const OUT = opt("--out", "content/exports/ghl/contacte-lot.json");

export const TAGURI = ["radar-bni", "sursa-radar", "import-bni-2027-01"];
export const PIPELINE = { name: "Radar BNI", etapa: "De contactat" };

// ---------- normalizare ----------
const fara = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function telefonE164(brut) {
  if (!brut) return "";
  let s = String(brut).trim().replace(/^tel:/i, "").replace(/[\s.\-()/]/g, "");
  if (/^00/.test(s)) s = "+" + s.slice(2);
  if (/^\+40/.test(s)) return /^\+40[237]\d{8}$/.test(s) ? s : "";
  if (/^40[237]\d{8}$/.test(s)) return "+" + s;
  if (/^0[237]\d{8}$/.test(s)) return "+4" + s;
  if (/^\+[1-9]\d{7,14}$/.test(s)) return s; // număr din altă țară, lăsat cum e
  return "";
}

export function emailValid(brut) {
  const e = String(brut || "").trim().toLowerCase().replace(/^mailto:/, "");
  return /^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(e) ? e : "";
}

// Mobil întâi (eticheta sau prefixul +407), apoi ce e.
export function alegeTelefon(lista) {
  const valide = (lista || []).map((t) => ({ eticheta: fara(t.eticheta), e164: telefonE164(t.numar) })).filter((t) => t.e164);
  if (!valide.length) return { principal: "", altele: 0 };
  valide.sort((a, b) => scorTel(b) - scorTel(a));
  const unice = [...new Set(valide.map((t) => t.e164))];
  return { principal: unice[0], altele: unice.length - 1 };
}
const scorTel = (t) => (/mobil|mobile|cell/.test(t.eticheta) ? 2 : 0) + (/^\+407/.test(t.e164) ? 1 : 0);

// Prenumele din bază trebuie să apară în numele din profil (fără diacritice).
export function acelasiOm(numeBaza, numeVazut) {
  if (!numeVazut) return true; // Cowork n-a notat numele: ne bazăm pe bni_id
  const b = fara(numeBaza).split(/\s+/).filter((x) => x.length > 1);
  const v = fara(numeVazut);
  return b.some((x) => v.includes(x));
}

export function imparteNume(nume) {
  const p = String(nume || "").trim().split(/\s+/);
  if (p.length < 2) return { firstName: p[0] || "", lastName: "" };
  return { firstName: p[0], lastName: p.slice(1).join(" ") };
}

// „TEOCRIS LANDSCAPING (Grădini Cluj)” → firma; „X (firma din BNI: Y)” → X.
export function firmaCurata(f) {
  return String(f || "").replace(/\s*\(firma din BNI:[^)]*\)/i, "").trim();
}

// ---------- citire ----------
function citesteExport(p) {
  const db = new Map();
  for (const l of readFileSync(p, "utf8").split("\n")) {
    if (!l.trim()) continue;
    const d = JSON.parse(l); const x = d.data || d;
    if (x.bni_id) db.set(x.bni_id, x);
  }
  return db;
}

function fisiere(surse) {
  const out = [];
  for (const s of surse) {
    if (statSync(s).isDirectory()) for (const f of readdirSync(s).sort()) { if (/^contacte-.*\.json$/.test(f)) out.push(join(s, f)); }
    else out.push(s);
  }
  return out;
}

function tipDinLoc(loc, x) {
  if (x.audit || x.etapa === "audit") return "audit";
  if (x.propunere || x.etapa === "propunere") return "propunere";
  if (loc && loc <= 50) return "audit";
  if (loc && loc <= 150) return "propunere";
  return "scan";
}

// ---------- lot ----------
function main() {
  const db = citesteExport(exportPath);
  const loc = new Map();
  const clas = opt("--clasament", "");
  if (clas) for (const r of JSON.parse(readFileSync(clas, "utf8"))) loc.set(r.id, r.loc);

  const intrari = [];
  for (const f of fisiere(surse)) {
    const v = JSON.parse(readFileSync(f, "utf8"));
    for (const r of Array.isArray(v) ? v : []) intrari.push(r);
  }

  const sarite = [];
  const peCheie = new Map(); // email sau telefon → intrare din lot
  const lot = [];
  const vazute = new Set();
  let telefoaneInPlus = 0;

  for (const r of intrari) {
    const id = r.bni_id;
    if (!id || vazute.has(id)) { if (id) sarite.push([id, "apare de două ori în fișierele Cowork: l-am luat o dată"]); continue; }
    vazute.add(id);
    const m = db.get(id);
    if (!m) { sarite.push([id, "nu e în bază"]); continue; }
    if (m.status === "client" || m.status === "nepotrivit") { sarite.push([id, `status ${m.status}`]); continue; }
    if (m.staff_bni) { sarite.push([id, "staff BNI"]); continue; }
    if (r.profil && r.profil !== "gasit") { sarite.push([id, `profil ${r.profil}`]); continue; }
    if (!acelasiOm(m.nume, r.nume_vazut)) { sarite.push([id, "numele din profil nu se potrivește cu baza: de verificat de mână"]); continue; }

    const { principal, altele } = alegeTelefon(r.telefoane || (r.telefon ? [{ numar: r.telefon }] : []));
    const email = emailValid(r.email);
    if (!principal && !email) { sarite.push([id, "fără telefon și fără email valid"]); continue; }
    const existent = (email && peCheie.get(email)) || (principal && peCheie.get(principal));
    if (existent) {
      existent.bni_ids.push(id);
      existent.campuri["Radar id baza"] = existent.bni_ids.join(", ");
      sarite.push([id, `același om ca ${existent.bni_ids[0]}: un singur contact`]);
      continue;
    }
    telefoaneInPlus += altele;

    const { firstName, lastName } = imparteNume(m.nume);
    const l = loc.get(id);
    const tip = tipDinLoc(l, m);
    const intrare = {
      bni_ids: [id],
      loc: l || null,
      contact: {
        firstName, lastName, name: m.nume,
        companyName: firmaCurata(m.firma),
        ...(email ? { email } : {}),
        ...(principal ? { phone: principal } : {}),
        ...(m.site ? { website: m.site } : {}),
        country: (m.tara || "RO").toUpperCase(),
        source: "Radar BNI",
      },
      taguri: [...TAGURI, ...(tip === "audit" ? ["radar-audit"] : tip === "propunere" ? ["radar-propunere"] : [])],
      campuri: {
        "Radar id baza": id,
        "Radar tip": tip,
        ...(m.pagina?.url && /^https?:\/\//.test(m.pagina.url) ? { "Radar pagina": m.pagina.url } : {}),
        ...(ACORD ? { "Acord contact": ACORD } : {}),
      },
      oportunitate: { pipeline: PIPELINE.name, etapa: PIPELINE.etapa, name: `${firmaCurata(m.firma)} · Radar` },
    };
    if (email) peCheie.set(email, intrare);
    if (principal) peCheie.set(principal, intrare);
    lot.push(intrare);
  }

  lot.sort((a, b) => (a.loc ?? 1e9) - (b.loc ?? 1e9));
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify({ facut_la: new Date().toISOString(), acord: ACORD || null, lot }, null, 1));

  console.log(`Fișiere Cowork: ${fisiere(surse).length} · intrări: ${intrari.length}`);
  const cuTelefon = lot.filter((x) => x.contact.phone).length, cuEmail = lot.filter((x) => x.contact.email).length;
  console.log(`În lot: ${lot.length} contacte (cu telefon: ${cuTelefon}, cu email: ${cuEmail}; telefoane în plus, neimportate: ${telefoaneInPlus})`);
  console.log(`Lotul: ${OUT} (are telefoane și emailuri: nu-l puneți în git, ștergeți-l după import)`);
  if (!ACORD) console.log('! Lipsește --acord "<cum și când v-au dat acordul>": câmpul „Acord contact” rămâne gol.');
  if (sarite.length) {
    console.log(`\nSăriți (${sarite.length}):`);
    for (const [id, motiv] of sarite) console.log(`  ${id}: ${motiv}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
