#!/usr/bin/env node
// Radar BNI: scanarea scurtă, automată, pentru sute de membri.
// Pentru fiecare membru cu site: citește pagina principală (și pagina de contact), măsoară viteza pe
// mobil cu PageSpeed Insights și caută firma pe Google Maps (Places API). Scoate semnale cu dovezi,
// nevoi preliminare și un scor preliminar după rubrica din skills/bni-radar/references/nevoi.md.
// Nu folosește nimic din BNI Connect: lucrează doar pe fișierul de membri pe care i-l dați.
//
//   node skills/bni-radar/scripts/scan.mjs <membri.json> [--out fișier.json] [--top 50] [--paralel 3]
//        [--fara-html] [--fara-psi] [--fara-places] [--captura] [--semnez "BNI CRYSTAL"] [--oras Cluj-Napoca]
//
// <membri.json> e un array de membri (schema din references/baza.md) sau exportul db_list (as_file),
// cu câte un document {id, data, version} pe linie.
// Cheia Google: variabila GOOGLE_API_KEY. Fără ea, cererile pleacă oricum (în sesiunile Claude Code din
// cloud cheia poate fi pusă de proxy, în antetul X-Goog-Api-Key). Fără cheie, PageSpeed dă de obicei 429.
// Nu salvăm adrese, telefoane sau emailuri: doar dacă există un telefon sau un link de WhatsApp.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { etichete } from "./etichete.mjs";

// fetch-ul din Node nu citește HTTPS_PROXY decât cu NODE_USE_ENV_PROXY=1 (Node 22.21+).
// În spatele unui proxy (de ex. sesiunile din cloud) ne repornim o dată cu setarea pusă.
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ["--no-warnings", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const WITH_VALUE = ["--out", "--top", "--paralel", "--semnez", "--oras"];
const input = args.find((a, i) => !a.startsWith("--") && !WITH_VALUE.includes(args[i - 1]));
if (!input) { console.error("Folosire: node skills/bni-radar/scripts/scan.mjs <membri.json> [--out scan.json] [--top 50]"); process.exit(1); }

const AZI = new Date().toISOString().slice(0, 10);
const OUT = opt("--out", `content/exports/scan-${AZI}.json`);
const TOP = +opt("--top", 50);
const PARALEL = Math.max(1, +opt("--paralel", 3));
const KEY = process.env.GOOGLE_API_KEY || "";
const CAPITOL = (opt("--semnez", process.env.RADAR_CAPITOL || "") || "").toLowerCase();
const ORAS = (opt("--oras", process.env.RADAR_ORAS || "") || "").toLowerCase();
// Localitățile din jurul orașului se socotesc „același oraș” la acces (rubrica din references/nevoi.md).
const ZONA = {
  "cluj-napoca": ["florești", "floresti", "apahida", "baciu", "gilău", "gilau", "feleacu", "jucu", "chinteni", "ciurila", "aiton", "vultureni", "sânpaul", "gârbău", "tureni", "județul cluj", "judetul cluj"],
};
const UA = "Mozilla/5.0 (compatible; RadarScan/1.0; verificare publica a prezentei online)";

// ---------- citirea membrilor ----------
function loadMembers(path) {
  const raw = readFileSync(path, "utf8").trim();
  let list;
  if (raw.startsWith("[")) list = JSON.parse(raw);
  else list = raw.split("\n").filter(Boolean).map((l) => JSON.parse(l));
  return list.map((m) => (m && m.data && m.id ? { ...m.data, bni_id: m.data.bni_id || m.id, _version: m.version } : m));
}

// ---------- utilitare ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function normUrl(u) {
  if (!u || typeof u !== "string") return "";
  u = u.trim();
  if (!u) return "";
  if (!/^https?:\/\//i.test(u)) u = "https://" + u.replace(/^\/+/, "");
  try { return new URL(u).toString(); } catch { return ""; }
}
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };
async function get(url, { timeout = 15000, headers = {}, method = "GET", body } = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeout);
  const t0 = Date.now();
  try {
    const r = await fetch(url, { method, body, headers: { "user-agent": UA, "accept-language": "ro,en;q=0.8", ...headers }, redirect: "follow", signal: ctl.signal });
    const text = await r.text();
    return { ok: r.ok, status: r.status, url: r.url, text, ms: Date.now() - t0, headers: r.headers };
  } catch (e) {
    // Unele rețele (proxy doar pentru HTTPS) nu ajung la http://. Încercăm o dată aceeași adresă pe https://.
    if (/^http:\/\//i.test(url) && !ctl.signal.aborted) return get(url.replace(/^http:/i, "https:"), { timeout, headers, method, body });
    return { ok: false, status: 0, error: (e.cause && (e.cause.code || e.cause.message)) || e.message, ms: Date.now() - t0 };
  } finally { clearTimeout(t); }
}
const strip = (s) => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const all = (re, s) => [...s.matchAll(re)];

// ---------- ce căutăm în pagină ----------
// Pixelii și Google Analytics îi caută etichete.mjs: în HTML, în scripturile site-ului și în containerele
// Tag Manager, ca să-i vadă și pe cei care pornesc doar după acordul pentru cookie-uri.
const CRM = {
  gohighlevel: /leadconnectorhq\.com|msgsndr\.com|gohighlevel/i,
  hubspot: /js\.hs-scripts\.com|hsforms\.net/i,
  calendly: /calendly\.com/i,
  booksy: /booksy\.com/i,
  fresha: /fresha\.com/i,
  simplybook: /simplybook\.(me|it)/i,
  setmore: /setmore\.com/i,
  acuity: /acuityscheduling\.com/i,
  calcom: /cal\.com\//i,
  mindbody_bsport: /mindbodyonline\.com|bsport\.io/i,
  docplanner: /docplanner|znanylekarz|doctoralia/i,
  tawk: /tawk\.to/i,
  crisp: /client\.crisp\.chat/i,
  intercom: /widget\.intercom\.io/i,
  tidio: /tidio\.co/i,
  messenger_chat: /connect\.facebook\.net\/[^"']*customerchat|fb-customerchat/i,
  whatsapp_widget: /elfsight|getbutton\.io|wa\.me\/|api\.whatsapp\.com|whatsapp:\/\//i,
};
const BUILDERS = [["WordPress", /wp-content|wp-includes/i], ["Wix", /static\.wixstatic\.com|wix\.com/i], ["Shopify", /cdn\.shopify\.com/i],
  ["Webflow", /webflow\.(js|com)/i], ["Squarespace", /squarespace\.com/i], ["GoDaddy", /img1\.wsimg\.com/i], ["Lovable", /__l5e\/|lovable/i],
  ["GoHighLevel", /leadconnectorhq|msgsndr/i], ["Joomla", /\/media\/jui\/|joomla/i], ["Gomag", /gomag/i], ["MerchantPro", /merchantpro/i]];
const SOCIAL = { facebook: /https?:\/\/(?:www\.|m\.)?facebook\.com\/[^"'\s<>]+/i, instagram: /https?:\/\/(?:www\.)?instagram\.com\/[^"'\s<>]+/i,
  tiktok: /https?:\/\/(?:www\.)?tiktok\.com\/@[^"'\s<>]+/i, youtube: /https?:\/\/(?:www\.)?youtube\.com\/(?:@|channel\/|c\/|user\/)[^"'\s<>]+/i,
  linkedin: /https?:\/\/(?:[a-z]{2}\.)?linkedin\.com\/(?:company|in)\/[^"'\s<>]+/i };

function readPage(html, base) {
  const m1 = (re) => { const m = html.match(re); return m ? strip(m[1]).slice(0, 300) : ""; };
  const ld = all(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi, html).map((m) => m[1]);
  const types = [...new Set(ld.flatMap((j) => all(/"@type"\s*:\s*(\[[^\]]*\]|"[^"]+")/g, j).flatMap((m) => m[1].replace(/[\[\]"]/g, "").split(",").map((s) => s.trim()))))];
  const links = all(/href\s*=\s*["']([^"'#]+)["']/gi, html).map((m) => m[1]);
  const abs = (h) => { try { return new URL(h, base).toString(); } catch { return ""; } };
  // Doar pagini: fără fișiere (css, js, imagini) și fără căile interne ale WordPress, unde pluginul de formular
  // de contact are și el „contact” în nume.
  const pagina = (u) => { const p = new URL(u).pathname; return !/\.(css|js|mjs|json|xml|png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|eot|pdf|zip|mp4)$/i.test(p) && !/\/wp-(content|includes|json|admin)\/|\/feed\/?$/i.test(p); };
  const sameHost = links.map(abs).filter((u) => u && host(u) === host(base) && pagina(u));
  const contact = sameHost.find((u) => /contact|programar|rezerv|booking|appointment|cita|reserv/i.test(new URL(u).pathname)) || "";
  const text = strip(html);
  const years = all(/(?:©|&copy;|copyright)\s*(?:[^<]{0,40}?)(20\d\d)/gi, html).map((m) => +m[1]);
  const social = {};
  for (const [k, re] of Object.entries(SOCIAL)) { const m = html.match(re); if (m) social[k] = m[0].replace(/&amp;/g, "&").replace(/["'<>].*$/, ""); }
  return {
    titlu: m1(/<title[^>]*>([\s\S]*?)<\/title>/i),
    descriere: (html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)/i) || html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i) || [, ""])[1].slice(0, 300),
    h1: all(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, html).map((m) => strip(m[1])).filter(Boolean).slice(0, 3),
    viewport: /<meta[^>]+name=["']viewport["']/i.test(html),
    limba: (html.match(/<html[^>]*\blang=["']([^"']+)/i) || [, ""])[1],
    schema: types.slice(0, 12),
    formulare: all(/<form\b/gi, html).length,
    telefon: /href=["']tel:/i.test(html),
    whatsapp: /wa\.me\/|api\.whatsapp\.com|whatsapp:\/\//i.test(html),
    email_link: /href=["']mailto:/i.test(html),
    contact_url: contact,
    blog: sameHost.some((u) => /\/(blog|jurnal|articole|noutati|stiri|news)(\/|$)/i.test(new URL(u).pathname)),
    pagini_interne: new Set(sameHost.map((u) => new URL(u).pathname)).size,
    an_subsol: years.length ? Math.max(...years) : null,
    cuvinte: text.split(" ").length,
    social,
    scripturi: all(/<script[^>]+src=["']([^"']+)["']/gi, html).map((m) => abs(m[1])).filter(Boolean),
  };
}
function detect(blob) {
  const crm = [];
  for (const [k, re] of Object.entries(CRM)) if (re.test(blob)) crm.push(k);
  const builder = (BUILDERS.find(([, re]) => re.test(blob)) || [""])[0];
  return { crm, builder };
}
// Bibliotecile cunoscute nu au ID-uri de măsurare: nu le mai descărcăm.
// Are banner de cookie: o unealtă de consimțământ (modul de consimțământ Google singur nu e banner).
const cereAcord = (d) => (d.consimtamant || []).some((k) => k !== "consent_mode");
const LIBRARIE = /jquery|wp-includes\/js|swiper|slick|bootstrap|owl\.carousel|lodash|gsap|lottie|elementor\/assets\/lib|polyfill|recaptcha|fontawesome|aos\.js/i;

async function scanSite(url) {
  const home = await get(url, { timeout: 20000 });
  if (!home.status) return { stare: "nescanat", eroare: String(home.error || "fără răspuns"), url };
  const base = home.url || url;
  const out = { stare: home.ok ? "ok" : "eroare_http", status: home.status, url: base, https: base.startsWith("https://"), ms: home.ms, kb: Math.round(home.text.length / 1024) };
  if (!home.ok) return out;
  const p = readPage(home.text, base);
  let blob = home.text;
  const texte = [home.text];
  // Pixelii pot sta în scripturile site-ului (aplicații JS, bannere de cookie făcute de mână, care pornesc
  // Google Analytics doar după „Accept”): citim până la 10 scripturi proprii, fără biblioteci cunoscute.
  const own = p.scripturi.filter((s) => host(s) === host(base) && !LIBRARIE.test(s)).slice(0, 10);
  for (const s of own) { const r = await get(s, { timeout: 15000 }); if (r.ok && r.text.length < 3_000_000) { blob += "\n" + r.text; texte.push(r.text); } }
  blob += "\n" + p.scripturi.join("\n");
  texte.push(p.scripturi.join("\n"));
  let contact = null;
  if (p.contact_url && p.contact_url !== base) {
    const c = await get(p.contact_url, { timeout: 15000 });
    if (c.ok) { const cp = readPage(c.text, c.url || p.contact_url); contact = { url: c.url || p.contact_url, formulare: cp.formulare, whatsapp: cp.whatsapp, telefon: cp.telefon }; blob += "\n" + c.text; texte.push(c.text); }
  }
  const d = detect(blob);
  const e = await etichete(texte, { get: async (u) => get(u, { timeout: 15000 }) });
  const tags = { meta_pixel: e.meta, ga4: e.ga4, gtm: e.gtm, google_ads: e.google_ads, tiktok_pixel: e.tiktok, linkedin_insight: e.linkedin, hotjar_clarity: e.hotjar || e.clarity };
  delete p.scripturi;
  // ID-urile rămân în fișierul scanerului (intern), nu în baza de date și nu în raport.
  return { ...out, ...p, contact, ...d, tags, consimtamant: e.consimtamant, din_tag_manager: e.din_tag_manager, etichete_id: e.id };
}

// ---------- PageSpeed Insights ----------
async function pagespeed(url, captura) {
  const q = new URLSearchParams({ url, strategy: "mobile", locale: "ro" });
  for (const c of ["performance", "seo", "accessibility", "best-practices"]) q.append("category", c);
  if (KEY) q.set("key", KEY);
  let r;
  for (let i = 0; i < 3; i++) {
    r = await get(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`, { timeout: 120000 });
    if (r.status !== 429 && r.status !== 500) break;
    await sleep(4000 * (i + 1));
  }
  if (!r.ok) {
    let msg = r.error || `HTTP ${r.status}`;
    try { msg = JSON.parse(r.text).error.message.slice(0, 160); } catch {}
    return { stare: "eroare", eroare: msg };
  }
  const j = JSON.parse(r.text), lh = j.lighthouseResult || {}, a = lh.audits || {}, cat = lh.categories || {};
  const sc = (k) => (cat[k] && cat[k].score != null ? Math.round(cat[k].score * 100) : null);
  const nv = (k) => (a[k] && a[k].numericValue != null ? a[k].numericValue : null);
  const terti = ((a["third-party-summary"] || {}).details || {}).items || [];
  const seoFail = Object.values(cat.seo ? cat.seo.auditRefs || [] : []).map((x) => a[x.id]).filter((x) => x && x.score === 0).map((x) => x.title).slice(0, 8);
  const out = {
    stare: "ok", la: AZI,
    performanta: sc("performance"), seo: sc("seo"), accesibilitate: sc("accessibility"), bune_practici: sc("best-practices"),
    lcp_s: nv("largest-contentful-paint") != null ? +(nv("largest-contentful-paint") / 1000).toFixed(1) : null,
    cls: nv("cumulative-layout-shift") != null ? +nv("cumulative-layout-shift").toFixed(2) : null,
    tbt_ms: nv("total-blocking-time") != null ? Math.round(nv("total-blocking-time")) : null,
    terti: terti.map((t) => (t.entity && (t.entity.text || t.entity)) || "").filter(Boolean).slice(0, 15),
    seo_probleme: seoFail,
    teren: j.loadingExperience && j.loadingExperience.overall_category ? j.loadingExperience.overall_category : null,
  };
  if (captura && a["final-screenshot"] && a["final-screenshot"].details) out.captura = a["final-screenshot"].details.data;
  return out;
}

// ---------- Google Maps (Places API, New) ----------
async function places(m) {
  const textQuery = [String(m.firma || m.nume || "").replace(/\b(S\.?R\.?L\.?|S\.?A\.?|PFA|II)\b/gi, "").replace(/\s+/g, " ").trim(), m.oras].filter(Boolean).join(" ");
  if (!textQuery) return { stare: "fără nume" };
  const headers = { "content-type": "application/json", "x-goog-fieldmask": "places.id,places.displayName,places.rating,places.userRatingCount,places.googleMapsUri,places.businessStatus,places.websiteUri,places.primaryTypeDisplayName" };
  if (KEY) headers["x-goog-api-key"] = KEY;
  const r = await get("https://places.googleapis.com/v1/places:searchText", { method: "POST", headers, body: JSON.stringify({ textQuery, languageCode: "ro", maxResultCount: 5 }), timeout: 20000 });
  if (!r.ok) { let msg = r.error || `HTTP ${r.status}`; try { msg = JSON.parse(r.text).error.message.slice(0, 160); } catch {} return { stare: "eroare", eroare: msg, cautare: textQuery }; }
  const res = (JSON.parse(r.text).places || []);
  if (!res.length) return { stare: "negasit", cautare: textQuery };
  const h = host(normUrl(m.site));
  let pick = h && res.find((p) => host(p.websiteUri || "") === h), potrivire = pick ? "site" : "";
  if (!pick) {
    const words = textQuery.toLowerCase().split(" ").filter((w) => w.length > 3);
    pick = res.find((p) => words.some((w) => ((p.displayName && p.displayName.text) || "").toLowerCase().includes(w)));
    potrivire = pick ? "nume" : "";
  }
  if (!pick) { pick = res[0]; potrivire = "nesigur"; }
  return { stare: "ok", la: AZI, potrivire, cautare: textQuery, nume: pick.displayName && pick.displayName.text, rating: pick.rating ?? null, recenzii: pick.userRatingCount ?? 0,
    link: pick.googleMapsUri || "", status: pick.businessStatus || "", tip: pick.primaryTypeDisplayName && pick.primaryTypeDisplayName.text, site_google: pick.websiteUri || "" };
}

// ---------- semnale, nevoi și scor preliminar (rubrica din nevoi.md) ----------
const PROGRAMARI = ["auto", "sanatate", "frumusete", "imobiliare", "turism", "educatie", "fitness", "constructii"];
const VIDEO_B2C = ["auto", "frumusete", "imobiliare", "turism", "horeca", "fitness", "sanatate", "constructii", "evenimente"];
const SOCIAL_B2C = ["auto", "frumusete", "imobiliare", "turism", "horeca", "fitness", "sanatate", "evenimente", "educatie", "comert"];
const LOCALE = ["auto", "sanatate", "frumusete", "horeca", "fitness", "turism", "imobiliare", "constructii", "educatie", "evenimente", "servicii_profesionale", "comert"];
const SVC = ["crm", "funnel", "video", "google", "reclame", "social"];

function evaluate(m, s) {
  const ind = m.industrie || "altele", sem = [], niv = Object.fromEntries(SVC.map((k) => [k, 0]));
  const add = (serviciu, sursa, text, nivel) => { sem.push({ serviciu, sursa, text }); niv[serviciu] = Math.max(niv[serviciu], nivel); hits[serviciu] = (hits[serviciu] || 0) + (nivel >= 2 ? 1 : 0); };
  const hits = {};
  if (PROGRAMARI.includes(ind)) niv.crm = 1;
  if (VIDEO_B2C.includes(ind)) niv.video = 1;
  if (SOCIAL_B2C.includes(ind)) niv.social = 1;
  if (LOCALE.includes(ind)) niv.google = 1;
  const site = s.site, ps = s.pagespeed, g = s.google;
  const siteUrl = normUrl(m.site) || (g && g.site_google) || "";

  if (!siteUrl && g && g.stare === "ok") add("funnel", "google", "Nu are site nici în profilul BNI, nici pe profilul Google.", 3);
  if (site && site.stare === "ok") {
    const d = site;
    if (!d.https) add("funnel", "site", `${host(d.url)} nu are https: browserul îl arată ca nesigur.`, 2);
    if (!d.viewport) add("funnel", "site", `${host(d.url)} nu e făcut pentru telefon (lipsește meta viewport).`, 2);
    if (d.an_subsol && d.an_subsol <= new Date().getFullYear() - 3) add("funnel", "site", `În subsolul site-ului scrie © ${d.an_subsol}: semn că nu a mai fost actualizat.`, 2);
    const forms = d.formulare + ((d.contact && d.contact.formulare) || 0), booking = d.crm.filter((c) => !["whatsapp_widget"].includes(c));
    if (!forms && !booking.length) add("crm", "site", `Pe ${host(d.url)} nu există formular sau programare online${d.whatsapp ? ", doar WhatsApp" : d.telefon ? ", doar telefon" : ""}.`, 2);
    if (booking.length) niv.crm = Math.max(0, niv.crm - 1);
    const t = d.tags;
    // Reclamele pot ateriza pe alt domeniu (o pagină de ofertă), cu pixelul acolo. Din site-ul principal
    // nu tragem concluzii despre reclame: nivelul 2 vine doar din funnel.mjs rulat pe destinația reclamelor.
    // „Nu are” înseamnă: nici în codul paginii, nici în scripturile ei, nici în Tag Manager. Un pixel
    // care pornește doar după acordul pentru cookie-uri se socotește că există.
    const unde = cereAcord(d) ? " (nici în codul care pornește după acordul pentru cookie-uri)" : "";
    if (!t.meta_pixel && !t.ga4 && !t.gtm && !t.google_ads) add("reclame", "site", m.reclame_active
      ? `${host(d.url)} nu are pixel Meta, Google Analytics sau Tag Manager${unde}. Reclamele pot duce pe altă pagină: de verificat cu funnel.mjs pe destinația lor.`
      : `${host(d.url)} nu are pixel Meta, Google Analytics sau Tag Manager${unde}: vizitele nu se măsoară.`, 1);
    else if (m.reclame_active && !t.meta_pixel) add("reclame", "site", `${host(d.url)} nu are pixel Meta, nici în Tag Manager${unde}. Reclamele pot duce pe altă pagină: de verificat cu funnel.mjs pe destinația lor.`, 1);
    if (!d.titlu || !d.descriere) add("google", "site", `Pagina principală nu are ${!d.titlu ? "titlu" : "descriere"} pentru Google.`, 1);
    if (LOCALE.includes(ind) && !d.schema.some((x) => /LocalBusiness|Store|Clinic|Dentist|Restaurant|AutoRepair|HealthClub|Hotel|RealEstateAgent|ProfessionalService|MedicalBusiness|BeautySalon|LegalService|Accounting/i.test(x)))
      add("google", "site", `Site-ul nu spune lui Google ce fel de afacere locală e (lipsește schema LocalBusiness).`, 1);
    const soc = Object.keys(d.social || {}), socBni = Object.entries(m.social || {}).filter(([, v]) => v).map(([k]) => k);
    const any = new Set([...soc, ...socBni]);
    if (SOCIAL_B2C.includes(ind) && !any.has("facebook") && !any.has("instagram") && !any.has("tiktok")) add("social", "site", "Nu are legături către Facebook, Instagram sau TikTok, nici pe site, nici în profilul BNI.", 2);
    if (VIDEO_B2C.includes(ind) && !any.has("tiktok") && !any.has("youtube")) add("video", "site", "Nu are TikTok sau YouTube legat de site sau de profil.", 1);
  } else if (site && site.stare === "eroare_http") {
    add("funnel", "site", `neverificat: ${host(site.url)} a răspuns cu eroarea ${site.status} la scanare; de verificat de pe telefon.`, niv.funnel);
  }
  if (ps && ps.stare === "ok" && ps.performanta != null) {
    if (ps.performanta < 50) add("funnel", "site", `Pe mobil, PageSpeed dă ${ps.performanta}/100${ps.lcp_s ? ` și conținutul principal apare abia după ${ps.lcp_s} s` : ""}.`, 2);
    else if (ps.performanta < 70) add("funnel", "site", `Pe mobil, PageSpeed dă ${ps.performanta}/100: se poate mai rapid.`, 1);
  }
  if (g && g.stare === "ok" && g.potrivire !== "nesigur") {
    if (g.recenzii < 20) add("google", "google", `Pe Google are ${g.recenzii} recenzii${g.rating ? `, nota ${g.rating}` : ""}.`, 2);
    else if (g.rating && g.rating < 4.3) add("google", "google", `Pe Google are nota ${g.rating} din ${g.recenzii} recenzii.`, 2);
    else if (g.rating >= 4.7 && g.recenzii >= 100) niv.google = 0;
  } else if (g && g.stare === "negasit" && LOCALE.includes(ind)) {
    add("google", "google", `neverificat: căutarea „${g.cautare}” nu găsește profilul pe Google Maps; poate lipsi sau are alt nume.`, niv.google);
  }
  // Reclame active, din colectarea din Chrome: mai multe cereri de gestionat.
  if (m.reclame_active === true && PROGRAMARI.includes(ind)) add("crm", "ads", "Rulează reclame acum: cererile venite din ele au nevoie de follow-up.", Math.max(niv.crm, 1));
  for (const k of SVC) if ((hits[k] || 0) >= 2) niv[k] = 3;
  // Ce a găsit deja analiza din Chrome rămâne: nu coborâm un nivel dovedit.
  const prev = m.nevoi || {};
  for (const k of SVC) niv[k] = Math.max(niv[k], Math.min(3, +prev[k] || 0));
  return { semnale: sem, nevoi: niv };
}

function scor(m, nevoi, s) {
  if (m.rol === "concurent") return { scor: 0, detaliu: { nevoie: 0, portofoliu: 0, acces: 0, marime: 0 } };
  const lv = SVC.map((k) => nevoi[k] || 0), mx = Math.max(...lv);
  const main = SVC.find((k) => nevoi[k] === mx) || "";
  const nevoie = Math.min(30, mx * 10) + Math.min(20, 5 * (lv.filter((v) => v >= 2).length - (mx >= 2 ? 1 : 0)));
  const ind = m.industrie || "altele";
  const portofoliu = ind === "auto" ? 20 : ind === "turism" ? 12 : [...PROGRAMARI, "evenimente"].includes(ind) ? 8 : 4;
  const oras = String(m.oras || "").toLowerCase(), cap = String(m.capitol || "").toLowerCase();
  const inZona = ORAS && oras && (oras.includes(ORAS) || ORAS.includes(oras) || (ZONA[ORAS] || []).some((z) => oras.includes(z)));
  let acces = CAPITOL && cap && cap === CAPITOL ? 15 : inZona ? 12 : (m.tara || "RO") === "RO" ? 8 : 5;
  if (main === "video" && acces <= 8) acces -= 3;
  let semn = 0;
  if (m.reclame_active) semn++;
  if (s.google && s.google.stare === "ok" && s.google.recenzii >= 100) semn++;
  if (s.site && s.site.pagini_interne >= 25) semn++;
  const marime = m.scor_detaliu && m.scor_detaliu.marime != null ? m.scor_detaliu.marime : semn ? Math.min(15, semn * 5) : 3;
  const detaliu = { nevoie, portofoliu, acces, marime };
  return { scor: nevoie + portofoliu + acces + marime, detaliu, principal: main };
}

// Rezumatul care intră în bază (câmpul `scan` din references/baza.md).
function compact(s) {
  const o = { la: s.la };
  if (s.site && s.site.stare) {
    const d = s.site, x = { stare: d.stare };
    if (d.stare === "ok") Object.assign(x, { https: d.https, telefon_mobil: d.viewport, formular: !!(d.formulare || (d.contact && d.contact.formulare)),
      programare: d.crm.filter((c) => c !== "whatsapp_widget"), whatsapp: !!(d.whatsapp || (d.contact && d.contact.whatsapp) || d.crm.includes("whatsapp_widget")),
      pixel_meta: d.tags.meta_pixel, ga4: d.tags.ga4, gtm: d.tags.gtm, google_ads: d.tags.google_ads, banner_cookie: cereAcord(d),
      constructor: d.builder || "", an_subsol: d.an_subsol, blog: d.blog });
    else if (d.status) x.status = d.status;
    o.site = x;
  }
  if (s.pagespeed && s.pagespeed.stare === "ok") o.pagespeed = { performanta: s.pagespeed.performanta, seo: s.pagespeed.seo, lcp_s: s.pagespeed.lcp_s };
  if (s.google && s.google.stare === "ok") o.google = { rating: s.google.rating, recenzii: s.google.recenzii, potrivire: s.google.potrivire, link: s.google.link };
  return o;
}

// ---------- rulare ----------
async function one(m, i, n) {
  const url = normUrl(m.site);
  const s = { la: AZI };
  if (url && !flag("--fara-html")) s.site = await scanSite(url);
  if (url && !flag("--fara-psi")) s.pagespeed = await pagespeed(url, flag("--captura"));
  if (!flag("--fara-places")) s.google = await places(m);
  const ev = evaluate(m, s);
  const sc = scor(m, ev.nevoi, s);
  const id = m.bni_id || m.id;
  const nume = m.firma || m.nume || id;
  const ps = s.pagespeed && s.pagespeed.stare === "ok" ? `PS ${s.pagespeed.performanta}` : s.pagespeed ? "PS –" : "";
  const gg = s.google && s.google.stare === "ok" ? `G ${s.google.rating ?? "?"}/${s.google.recenzii}` : s.google ? `G ${s.google.stare}` : "";
  console.error(`[${i + 1}/${n}] ${nume.slice(0, 38).padEnd(38)} ${String(sc.scor).padStart(3)}  ${[s.site ? s.site.stare : "fără site", ps, gg].filter(Boolean).join(" · ")}`);
  return { bni_id: id, firma: m.firma || "", nume: m.nume || "", industrie: m.industrie || "", rol: m.rol || "", _version: m._version, scan: s, scan_baza: compact(s), semnale_scan: ev.semnale, nevoi_scan: ev.nevoi, prescor: sc.scor, prescor_detaliu: sc.detaliu, serviciu_principal_scan: sc.principal };
}

const members = loadMembers(resolve(input)).filter((m) => m && (m.bni_id || m.id));
console.error(`Scanez ${members.length} membri, câte ${PARALEL} odată${KEY ? "" : " (fără GOOGLE_API_KEY: PageSpeed și Places merg doar dacă proxy-ul pune cheia)"}.`);
const results = new Array(members.length);
let next = 0;
await Promise.all(Array.from({ length: Math.min(PARALEL, members.length) }, async () => {
  while (next < members.length) { const i = next++; try { results[i] = await one(members[i], i, members.length); } catch (e) { results[i] = { bni_id: members[i].bni_id || members[i].id, eroare: String(e.message || e) }; console.error(`[${i + 1}] eroare: ${e.message}`); } }
}));
mkdirSync(dirname(resolve(OUT)), { recursive: true });
writeFileSync(resolve(OUT), JSON.stringify(results, null, 1));
const clienti = results.filter((r) => r && !r.eroare && r.rol !== "concurent" && r.rol !== "partener").sort((a, b) => b.prescor - a.prescor);
console.error(`\nScris: ${OUT}\nPrimii ${Math.min(TOP, clienti.length)} pentru analiza în detaliu:`);
clienti.slice(0, TOP).forEach((r, i) => console.error(`${String(i + 1).padStart(3)}. ${String(r.prescor).padStart(3)}  ${(r.firma || r.nume).slice(0, 44)}  (${r.industrie || "–"}, ${r.serviciu_principal_scan || "–"})`));
