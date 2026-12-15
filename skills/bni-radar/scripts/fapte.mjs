#!/usr/bin/env node
// Radar BNI · fapte: faptele pentru propunerea scurtă (locurile 51–150), membru cu membru,
// într-un fișier mic din care Claude scrie cele trei idei.
//
//   node scripts/fapte.mjs <scan.json|export.jsonl> [--id bni-1,bni-2] [--fara-click] [--out content/exports/fapte-<data>.json]
//
// Pentru fiecare membru cu site:
//   1. parcurge site-ul în browser, pe telefon (scripts/funnel.mjs), apăsând butoanele principale fără
//      să trimită nimic (cu --fara-click nu le apasă, e mai repede, dar ratează formularele din ferestre):
//      ce se încarcă de fapt (pixel Meta, Google Analytics, Tag Manager, Google Ads), greutatea paginii,
//      formularele de pe pagina principală și de contact, programarea online, WhatsApp, certificatul,
//      politica de confidențialitate;
//   2. caută CUI-ul în pagina principală, la contact și în paginile legale;
//   3. ia din bilanțul ANAF cifra de afaceri, profitul și angajații (scripts/firma.mjs), pentru scor.
//
// Verificarea în browser contează: scanarea statică ratează etichetele Google puse prin pluginuri
// (de exemplu Site Kit, cu ID-uri GT-), iar „nu măsoară nimic” scris greșit strică încrederea.
// Google Maps, rețelele și Ad Library nu sunt aici: din cloud nu se văd (vezi references/audit.md).

import { spawnSync } from "node:child_process";
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ["--no-warnings", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const AICI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const CU_VALOARE = ["--id", "--out"];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const intrari = args.filter((a, i) => !a.startsWith("--") && !CU_VALOARE.includes(args[i - 1]));
if (!intrari.length) { console.error("Folosire: node scripts/fapte.mjs <scan.json|export.jsonl> [--id bni-1,bni-2] [--out f.json]"); process.exit(1); }
const IDS = (opt("--id", "") || "").split(",").map(s => s.trim()).filter(Boolean);
const azi = new Date().toISOString().slice(0, 10);
const OUT = opt("--out", `content/exports/fapte-${azi}.json`);

function citeste(f) {
  const t = readFileSync(f, "utf8").trim();
  const l = f.endsWith(".jsonl") ? t.split("\n").filter(Boolean).map(x => JSON.parse(x)) : [].concat(JSON.parse(t));
  return l.map(x => x && x.data && typeof x.data === "object" ? { ...x.data, id: x.id || x.data.bni_id } : { ...x, id: x.id || x.bni_id }).filter(x => x.id);
}
const toti = intrari.flatMap(citeste);
const membri = toti.filter(m => !IDS.length || IDS.includes(m.id));
const siteDe = m => (m.scan && m.scan.site && m.scan.site.url) || m.site || "";
const cuSite = membri.filter(m => /^https?:\/\//i.test(siteDe(m)));
if (!cuSite.length) { console.error("Niciun membru cu site în lot."); process.exit(1); }

// 1. Browserul, o singură pornire pentru tot lotul.
const tmp = mkdtempSync(join(tmpdir(), "fapte-"));
const fOut = join(tmp, "funnel.json");
console.error(`Parcurg ${cuSite.length} site-uri în browser…`);
// Fără clickuri, formularele care se deschid din butoane („Cere ofertă”) nu se văd; le lăsăm doar la cerere.
const f = spawnSync(process.execPath, [join(AICI, "funnel.mjs"), ...cuSite.map(siteDe), ...(args.includes("--fara-click") ? ["--fara-click"] : []), "--pagini", "3", "--out", fOut],
  { stdio: ["ignore", "ignore", "inherit"], env: process.env, timeout: 30 * 60 * 1000 });
const funnel = existsSync(fOut) ? JSON.parse(readFileSync(fOut, "utf8")) : [];
const gazda = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const dupaGazda = Object.fromEntries(funnel.map(x => [gazda(x.url), x]));

// 2. CUI-ul, din textul paginilor.
const RE_CUI = /(?:C\.?\s?U\.?\s?I\.?|C\.?\s?I\.?\s?F\.?|cod\s+(?:unic\s+de\s+înregistrare|fiscal|de\s+identificare\s+fiscal[aă])|VAT(?:\s+number)?)\s*[:.\-]?\s*(?:RO\s?)?(\d{6,10})\b/i;
const text = h => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ");
async function pagina(u) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
  try { const r = await fetch(u, { signal: ctl.signal, redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (radar-bni)" } }); return r.ok ? await r.text() : ""; }
  catch { return ""; } finally { clearTimeout(t); }
}
async function cautaCui(m, fx) {
  const baza = (fx && fx.url_final) || siteDe(m);
  const legale = fx && fx.legal ? [fx.legal.privacy && fx.legal.privacy.href, fx.legal.termeni && fx.legal.termeni.href] : [];
  const contact = (m.scan && m.scan.site && m.scan.site.contact_url) || "";
  // Paginile legale obișnuite, chiar dacă nu sunt legate din pagina principală.
  const obisnuite = ["contact", "politica-de-confidentialitate", "privacy-policy", "termeni-si-conditii", "terms-and-conditions", "despre-noi"]
    .map(x => { try { return new URL("/" + x, baza).href; } catch { return ""; } });
  const vazute = new Set();
  for (const u of [baza, contact, ...legale, ...obisnuite].filter(Boolean)) {
    if (vazute.has(u)) continue; vazute.add(u);
    const h = await pagina(u); const g = RE_CUI.exec(text(h));
    if (g) return { cui: g[1], gasit_pe: u };
  }
  return null;
}

// 3. ANAF.
function anaf(cuis) {
  if (!cuis.length) return {};
  const r = spawnSync(process.execPath, [join(AICI, "firma.mjs"), ...cuis], { encoding: "utf8", env: process.env, timeout: 5 * 60 * 1000 });
  const o = {};
  for (const l of (r.stdout || "").split("\n").filter(Boolean)) { try { const j = JSON.parse(l); const c = j.cui || (j.date_firma && j.date_firma.cui); if (c) o[c] = j; } catch {} }
  return o;
}

const mb = kb => kb == null ? null : Math.round(kb / 102.4) / 10;
const rezultate = [];
for (const m of membri) {
  const s = siteDe(m), fx = dupaGazda[gazda(s)];
  const sc = (m.scan && m.scan.site) || {};
  const r = { id: m.id, firma: m.firma, clasificare: m.clasificare, oras: m.oras, capitol: m.capitol, limba: m.limba || "ro", site: s || null, la: azi };
  if (!s) { r.site_stare = "fără site în profil"; rezultate.push(r); continue; }
  if (!fx || fx.eroare || !fx.status) { r.site_stare = `neverificat (${(fx && fx.eroare) || "browserul n-a deschis pagina"})`; }
  else {
    const ms = fx.masurare || {}, pg = fx.pagina || {}, ct = fx.contact || {};
    const contactPg = (fx.pagini || []).find(p => /contact/i.test(p.ruta || "") || /^contact\b/i.test(p.titlu || ""));
    r.site_stare = fx.status < 400 ? "ok" : `HTTP ${fx.status}`;
    r.pagina = { titlu: pg.titlu || "", descriere_google: sc.descriere ?? null, h1: pg.h1 || [], lang: pg.lang || "", an_subsol: sc.an_subsol ?? null };
    r.viteza = { incarcare_s: fx.incarcare_ms ? Math.round(fx.incarcare_ms / 100) / 10 : null, greutate_mb: mb(fx.greutate && fx.greutate.kb),
      cele_mai_mari: ((fx.greutate && fx.greutate.cele_mai_mari) || []).slice(0, 2).map(x => `${x.fisier} (${mb(x.kb)} MB)`) };
    r.contact = {
      formular_principala: (ct.formulare || []).filter(x => !(x.campuri || []).every(c => /^(s|q|search|submit)$/i.test(c))).length,
      formular_contact: contactPg ? contactPg.formulare ?? null : null, pagina_contact: contactPg ? contactPg.ruta : null,
      whatsapp: !!ct.whatsapp, telefon_click: (ct.tel || []).length > 0,
      programare_online: (fx.unelte || []).filter(u => /calendly|booking|programar|leadconnector|gohighlevel|fresha|setmore|simplybook|acuity/i.test(u)),
    };
    r.masurare = { pixel_meta: (ms.meta_pixeli || []).length > 0, ga4: (ms.ga4 || []).length > 0 || (ms.gtag || []).some(g => /^G-|^GT-/.test(g)),
      tag_manager: (ms.gtm || []).length > 0, google_ads: (ms.google_ads || []).length > 0, tiktok: !!ms.tiktok };
    r.legal = fx.legal ? { confidentialitate: !!(fx.legal.privacy && !fx.legal.privacy.rupt), banner_cookie: !!fx.legal.banner_cookie, pixel_fara_acord: !!fx.legal.pixel_fara_acord } : null;
    r.certificat = (fx.domenii || []).map(d => `${d.host}: ${d.ok ? "valid" : (d.eroare || "invalid")}`);
    r.butoane = (fx.butoane || []).slice(0, 6).map(b => `${b.text} → ${b.rezultat || b.eroare || "?"}`);
    r.unelte = fx.unelte || [];
    r.semnale_browser = fx.semnale || [];
  }
  r._fx = fx;
  rezultate.push(r);
}

console.error("Caut CUI-urile…");
for (const r of rezultate) {
  const m = membri.find(x => x.id === r.id);
  if (r.site) { const c = await cautaCui(m, r._fx); r.cui = c ? c.cui : null; r.cui_gasit_pe = c ? c.gasit_pe : null; }
  delete r._fx;
}
const cuis = [...new Set(rezultate.map(r => r.cui).filter(Boolean))];
if (cuis.length) console.error(`Citesc ${cuis.length} bilanțuri ANAF…`);
const din = anaf(cuis);
for (const r of rezultate) if (r.cui) {
  const j = din[r.cui];
  r.date_firma = j && j.date_firma ? j.date_firma : null;
  r.denumire_anaf = j && j.firma ? j.firma : null;
  if (j && j.eroare) r.date_firma_eroare = j.eroare;
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(rezultate, null, 1));
console.log(`Fapte scrise pentru ${rezultate.length} membri în ${OUT}`);
for (const r of rezultate) console.log(`  ${r.id}  ${String(r.firma || "").slice(0, 32).padEnd(32)}  site ${r.site_stare || "–"}${r.cui ? `  CUI ${r.cui}${r.date_firma ? "" : " (fără bilanț)"}` : "  CUI negăsit"}`);
