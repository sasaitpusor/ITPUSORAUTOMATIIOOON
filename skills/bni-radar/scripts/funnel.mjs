#!/usr/bin/env node
// Radar BNI · funnel: parcurge pagina pe care aterizează reclamele unui membru,
// ca un vizitator pe telefon, și spune ce se întâmplă la fiecare pas.
//
//   node scripts/funnel.mjs <url> [<url> ...] [--out f.json] [--fara-click] [--pagini 6]
//
// Ce face:
//   - deschide pagina în Chromium (iPhone 13), notează tot ce se încarcă:
//     pixeli Meta (ID-uri și evenimente), GA4, GTM, Google Ads, TikTok, Clarity, Hotjar,
//     Stripe, Calendly, GoHighLevel/LeadConnector, Supabase și alte unelte;
//   - verifică dacă are banner de cookie și dacă pixelul pornește înainte de acord;
//   - caută pixelii și în codul paginii și în containerele Tag Manager (etichete.mjs): fără să
//     accepte cookie-urile, vede și măsurarea care pornește doar după „Accept”;
//   - apasă pe butoanele principale (o dată fiecare, pe pagină proaspătă) și notează
//     ce deschid: fereastră cu formular, altă pagină, plată, WhatsApp;
//   - citește codul paginii (scripturile site-ului) ca să vadă pașii de după formular
//     fără să-l trimită: evenimente de pixel, linkuri de plată, funcții de server, rute;
//   - vede dacă cronometrul de ofertă repornește la reîncărcare;
//   - verifică certificatul pe domeniul principal și pe www;
//   - vizitează câteva rute interne găsite (titlu și început de text).
//
// Ce NU face, niciodată: nu completează și nu trimite formulare, nu plătește,
// nu deschide plata, nu sună, nu scrie pe WhatsApp. Cererile de măsurare către
// Meta, Google, TikTok, Clarity și Hotjar sunt notate și oprite înainte să plece,
// ca vizita noastră să nu le strice statisticile membrului.
//
// Are nevoie de Playwright (`npm i playwright` + `npx playwright install chromium`
// pe calculatorul tău; în mediul cloud e deja instalat). În mediul cloud, rețeaua
// trebuie să permită domeniul membrului: un refuz al proxy-ului nu înseamnă site căzut.

import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import tls from "node:tls";
import { execFile } from "node:child_process";
import { etichete, stare } from "./etichete.mjs";

const require = createRequire(import.meta.url);
let chromium, devices;
try { ({ chromium, devices } = require("playwright")); }
catch { console.error("Lipsește Playwright: npm i playwright && npx playwright install chromium"); process.exit(1); }

const args = process.argv.slice(2);
const WITH_VALUE = ["--out", "--pagini"];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const urls = args.filter((a, i) => !a.startsWith("--") && !WITH_VALUE.includes(args[i - 1]));
if (!urls.length) { console.error("Folosire: node scripts/funnel.mjs <url> [--out f.json] [--fara-click] [--pagini 6]"); process.exit(1); }
const FARA_CLICK = args.includes("--fara-click");
const MAX_PAGINI = +opt("--pagini", 6);
const azi = new Date().toISOString().slice(0, 10);
const OUT = opt("--out", `content/exports/funnel-${azi}.json`);

// Cereri de măsurare: le notăm, nu le lăsăm să plece.
const BEACON = [
  /facebook\.com\/tr/, /google-analytics\.com\/(g\/)?collect/, /analytics\.google\.com\/g\/collect/,
  /googleadservices\.com\/pagead\/conversion/, /google\.com\/pagead\/1p-conversion/, /doubleclick\.net\/pagead/,
  /analytics\.tiktok\.com\/api/, /clarity\.ms\/collect/, /\.clarity\.ms\/collect/, /hotjar\.(com|io)\/api/,
  /px\.ads\.linkedin\.com/, /ct\.pinterest\.com/,
];
// Plata și contactul: nu le deschidem.
const STOP_NAV = /buy\.stripe\.com|checkout\.stripe\.com|paypal\.com\/checkout|netopia|euplatesc|mobilpay|\/checkout|wa\.me|api\.whatsapp\.com|^tel:|^mailto:/i;

const UNELTE = [
  ["meta_pixel", /connect\.facebook\.net\/.*fbevents/], ["gtm", /googletagmanager\.com\/gtm\.js/],
  ["gtag", /googletagmanager\.com\/gtag\/js/], ["tiktok_pixel", /analytics\.tiktok\.com\/i18n\/pixel/],
  ["clarity", /clarity\.ms\/tag/], ["hotjar", /static\.hotjar\.com/], ["linkedin_insight", /snap\.licdn\.com/],
  ["stripe", /js\.stripe\.com|buy\.stripe\.com|checkout\.stripe\.com/], ["calendly", /calendly\.com/],
  ["gohighlevel", /leadconnectorhq\.com|msgsndr\.com|gohighlevel|link\.msgsndr/], ["hubspot", /hs-scripts\.com|hsforms/],
  ["mailchimp", /list-manage\.com|chimpstatic/], ["typeform", /typeform\.com/], ["tally", /tally\.so/],
  ["supabase", /\.supabase\.co/], ["firebase", /firebaseio|firestore\.googleapis/], ["bunny_video", /mediadelivery\.net|b-cdn\.net/],
  ["youtube", /youtube\.com\/embed|ytimg/], ["vimeo", /vimeo\.com/], ["wistia", /wistia/],
  ["booking_widget", /booksy|fresha|simplybook|setmore|treatwell|mindbodyonline|zenchef|bookingkit/],
  ["chat_widget", /tawk\.to|crisp\.chat|intercom|livechatinc|tidio|manychat/], ["recaptcha", /recaptcha/],
];

const CTA = /vreau|rezerv|program|începe|incepe|înscri|inscri|comand|cumpăr|cumpar|ofert|profit|aplic|solicit|\bbook|\bstart|\bjoin|\bget\b|\bclaim|\bbuy\b|sign up|reserv|quiero|empez|pedir|contact/i;
const URGENTA = /ultimel[ea]\s+\d+\s+locuri|doar\s+\d+\s+locuri|locuri limitate|ofert[aă] limitat|expir[aă]|last\s+\d+\s+spots|only\s+\d+\s+left|limited spots|plazas limitadas|últimas\s+\d+/i;
const TIMER = /\b(\d{1,2}):(\d{2})(?::(\d{2}))?\b/;

function parseBeacon(u, body) {
  const q = new URL(u).searchParams;
  if (body && /=/.test(body) && !/^\s*[{[]/.test(body)) for (const [k, v] of new URLSearchParams(body)) if (!q.has(k)) q.set(k, v);
  if (/facebook\.com\/tr/.test(u)) return { tip: "meta", id: q.get("id"), ev: q.get("ev"), valoare: q.get("cd[value]") || undefined, moneda: q.get("cd[currency]") || undefined };
  if (/collect/.test(u) && q.get("tid")) return { tip: "ga4", id: q.get("tid"), ev: q.get("en") || q.get("t") };
  if (/conversion/.test(u)) { const m = u.match(/AW-\d+|\/(\d{6,})\//); return { tip: "google_ads", id: m && m[0] }; }
  if (/tiktok/.test(u)) return { tip: "tiktok", ev: q.get("event") };
  if (/clarity/.test(u)) return { tip: "clarity" };
  return { tip: "alt", url: u.slice(0, 120) };
}

function registrabil(host) {
  const p = host.split(".");
  const two = p.slice(-2).join(".");
  return /^(co|com|org|net|gov|ac)\.[a-z]{2}$/.test(two) ? p.slice(-3).join(".") : two;
}

function certificat(host) {
  return new Promise((res) => {
    const s = tls.connect({ host, port: 443, servername: host, timeout: 10000 }, () => {
      const c = s.getPeerCertificate();
      res({ host, ok: s.authorized, eroare: s.authorized ? undefined : String(s.authorizationError), emis_pentru: c && c.subject && c.subject.CN });
      s.end();
    });
    s.on("error", (e) => res({ host, ok: false, eroare: e.code || e.message }));
    s.on("timeout", () => { s.destroy(); res({ host, ok: false, eroare: "timeout" }); });
  });
}

// Prin curl: în mediul cloud trece prin proxy și vede certificatul adevărat al site-ului.
function certificatCurl(host) {
  return new Promise((res) => {
    execFile("curl", ["-sS", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", "15", `https://${host}/`], (err, out, errOut) => {
      if (err && err.code === "ENOENT") return res(null);
      if (!err) return res({ host, ok: true, status: +out });
      if (/SSL|certificate/i.test(errOut)) {
        const e = errOut.split("\n")[0];
        const motiv = /subject name|does not match|no alternative/i.test(e) ? "certificatul nu e emis pentru acest domeniu" : /expired/i.test(e) ? "certificat expirat" : /self.signed/i.test(e) ? "certificat autosemnat" : e.replace(/^curl: \(\d+\)\s*/, "").slice(0, 120);
        return res({ host, ok: false, eroare: motiv });
      }
      if (/Could not resolve/i.test(errOut)) return res({ host, ok: false, eroare: "domeniul nu are adresă (DNS)" });
      res(null);
    });
  });
}

// Varianta prin browser, ultima: un proxy poate ascunde eroarea de certificat (răspunde 502).
async function certificatBrowser(browser, host) {
  const ctx = await browser.newContext(); const pg = await ctx.newPage();
  try {
    const rs = await pg.goto(`https://${host}/`, { waitUntil: "domcontentloaded", timeout: 20000 });
    const sd = await rs?.securityDetails();
    if ((rs?.status() || 0) >= 500) return { host, ok: null, eroare: `neverificat (răspuns ${rs.status()})` };
    return { host, ok: true, emis_pentru: sd?.subjectName, status: rs?.status() };
  } catch (e) {
    const cod = (e.message.match(/ERR_[A-Z_]+/) || [""])[0];
    if (/ERR_CERT|ERR_SSL/.test(cod)) return { host, ok: false, eroare: cod };
    if (/ERR_NAME_NOT_RESOLVED/.test(cod)) return { host, ok: false, eroare: "domeniul nu are adresă (DNS)" };
    return { host, ok: null, eroare: `neverificat (${cod || "rețea"})` };
  } finally { await ctx.close(); }
}

async function newCtx(browser, log) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "ro-RO" });
  await ctx.route("**/*", (route) => {
    const req = route.request(), u = req.url();
    if (BEACON.some((r) => r.test(u))) { log.beacons.push({ t: Date.now(), ...parseBeacon(u, req.postData()) }); return route.abort(); }
    let principal = false; try { principal = req.isNavigationRequest() && req.frame() === req.frame().page().mainFrame(); } catch {}
    if (principal && STOP_NAV.test(u)) { log.oprite.push(u.split("?")[0]); return route.abort(); }
    return route.continue();
  });
  ctx.on("request", (r) => log.cereri.push(r.url()));
  ctx.on("requestfinished", async (r) => { try { const s = await r.sizes(); const u = r.url().split("?")[0]; if (log.vazute.has(u)) return; log.vazute.add(u); log.octeti += s.responseBodySize; log.mari.push([u, s.responseBodySize]); } catch {} });
  ctx.on("page", (p) => log.popups.push(p.url()));
  // Codul încărcat (HTML și scripturi), ca să găsim pixelii care așteaptă acordul pentru cookie-uri.
  if (log.corpuri) ctx.on("response", async (rs) => {
    try {
      const tip = rs.request().resourceType();
      if ((tip !== "script" && tip !== "document") || log.corpuri.length >= 80 || log.corpuri_kb > 30000) return;
      const t = await rs.text();
      if (t.length < 3_000_000) { log.corpuri.push([rs.url(), t]); log.corpuri_kb += t.length / 1024; }
    } catch {}
  });
  return ctx;
}
const freshLog = (cuCod = false) => ({ beacons: [], cereri: [], oprite: [], popups: [], octeti: 0, mari: [], vazute: new Set(), ...(cuCod ? { corpuri: [], corpuri_kb: 0 } : {}) });

const vizibil = `(el)=>{const r=el.getBoundingClientRect();const s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=="hidden"&&s.display!=="none"}`;

async function citestePagina(page) {
  return page.evaluate((vizStr) => {
    const viz = eval(vizStr);
    const meta = (n) => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content || undefined;
    const links = [...document.querySelectorAll("a[href]")].map((a) => ({ text: a.innerText.trim().slice(0, 60), href: a.getAttribute("href") }));
    const privacy = links.find((l) => /privacy|confiden|gdpr|date personale|privacidad/i.test(l.text + " " + l.href));
    const terms = links.find((l) => /termeni|terms|condi/i.test(l.text + " " + l.href));
    const fixed = [...document.querySelectorAll("body *")].filter((e) => { const p = getComputedStyle(e).position; return (p === "fixed" || p === "sticky") && viz(e); });
    const banner = fixed.find((e) => /cookie|consim|gdpr|accept/i.test(e.innerText || ""));
    const forms = [...document.querySelectorAll("form")].map((f) => ({ action: f.getAttribute("action") || "", campuri: [...f.querySelectorAll("input,select,textarea")].filter((i) => i.type !== "hidden").map((i) => i.name || i.id || i.type) }));
    const consimtamant = [...document.querySelectorAll("input[type=checkbox]")].some((c) => /gdpr|termeni|acord|consim|privacy|confiden/i.test((c.closest("label")?.innerText || "") + (c.parentElement?.innerText || "")));
    return {
      titlu: document.title, descriere: meta("description"), cuvinte_cheie: meta("keywords"), lang: document.documentElement.lang || undefined,
      og: { titlu: meta("og:title"), imagine: meta("og:image"), descriere: meta("og:description") },
      h1: [...document.querySelectorAll("h1")].map((h) => h.innerText.trim()).filter(Boolean).slice(0, 3),
      text: document.body.innerText,
      privacy: privacy ? { text: privacy.text, href: privacy.href, rupt: !privacy.href || privacy.href === "#" || privacy.href.startsWith("javascript") } : null,
      termeni: terms ? { text: terms.text, href: terms.href } : null,
      banner_cookie: !!banner, formulare: forms, bifa_consimtamant: consimtamant,
      tel: links.filter((l) => /^tel:/.test(l.href)).map((l) => l.href.slice(4)).slice(0, 3),
      whatsapp: links.some((l) => /wa\.me|whatsapp/.test(l.href)),
      externe: [...new Set(links.map((l) => l.href).filter((h) => /^https?:/.test(h) && !h.includes(location.hostname)).map((h) => new URL(h).hostname))].slice(0, 15),
      interne: [...new Set(links.map((l) => l.href).filter((h) => h && (h.startsWith("/") || h.includes(location.hostname))).map((h) => new URL(h, location.href).pathname))].slice(0, 30),
    };
  }, vizibil);
}

async function butoane(page) {
  return page.evaluate(({ vizStr, ctaSrc }) => {
    const viz = eval(vizStr), cta = new RegExp(ctaSrc, "i");
    const els = [...document.querySelectorAll("button,a,[role=button]")].filter((e) => viz(e) && !e.closest("form"));
    const seen = new Set(), out = [];
    for (const e of els) {
      const t = (e.innerText || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ");
      const href = e.getAttribute("href") || null;
      // telefon, mail, WhatsApp și rețele sociale: le notăm în altă parte, nu le apăsăm
      if (href && /^(tel:|mailto:)|wa\.me|whatsapp|facebook\.com|instagram\.com|tiktok\.com|youtube\.com|linkedin\.com/i.test(href)) continue;
      if (!t || t.length > 70 || !cta.test(t) || seen.has(t)) continue;
      seen.add(t); out.push({ text: t, href, i: out.length });
    }
    return out.slice(0, 8);
  }, { vizStr: vizibil, ctaSrc: CTA.source });
}

async function citesteCod(page, origin) {
  const srcs = await page.$$eval("script[src]", (s) => s.map((x) => x.src));
  const proprii = srcs.filter((s) => s.startsWith(origin)).slice(0, 4);
  const cod = { evenimente: [], plati: [], functii: [], rute: [], webhook: [] };
  for (const s of proprii) {
    let js = ""; try { js = await page.evaluate(async (u) => (await fetch(u)).text(), s); } catch { continue; }
    cod.scripturi_citite = (cod.scripturi_citite || 0) + 1;
    for (const m of js.matchAll(/fbq\(\s*["'](track|trackCustom)["']\s*,\s*["']([A-Za-z]+)["']\s*(?:,\s*\{([^}]{0,120})\})?/g)) cod.evenimente.push(`${m[2]}${m[3] ? " {" + m[3].replace(/\s+/g, "") + "}" : ""}`);
    for (const m of js.matchAll(/gtag\(\s*["']event["']\s*,\s*["']([a-z_]+)["']/g)) cod.evenimente.push(`gtag:${m[1]}`);
    for (const m of js.matchAll(/ttq\.track\(\s*["']([A-Za-z]+)["']/g)) cod.evenimente.push(`tiktok:${m[1]}`);
    for (const m of js.matchAll(/https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|calendly\.com|[a-z0-9.-]*msgsndr\.com|[a-z0-9.-]*leadconnectorhq\.com|api\.leadconnectorhq\.com)\/[A-Za-z0-9/_-]+/g)) cod.plati.push(m[0]);
    for (const m of js.matchAll(/functions\.invoke\(\s*["']([a-z0-9-]+)["']|functions\/v1\/([a-z0-9-]+)/g)) cod.functii.push(m[1] || m[2]);
    for (const m of js.matchAll(/hooks\.zapier\.com\/[^"'\s]+|hook\.[a-z0-9]+\.make\.com\/[^"'\s]+|n8n[^"'\s]*\/webhook\/[^"'\s]+/g)) cod.webhook.push(m[0].split("/").slice(0, 3).join("/"));
    for (const m of js.matchAll(/path\s*:\s*["'](\/[a-z0-9/_:-]*)["']/gi)) cod.rute.push(m[1]);
  }
  for (const k of Object.keys(cod)) if (Array.isArray(cod[k])) cod[k] = [...new Set(cod[k])];
  cod.scripturi_citite = cod.scripturi_citite || 0;
  return cod;
}

const timerVal = (txt) => { const m = txt.match(TIMER); if (!m) return null; return m[3] ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : (+m[1]) * 60 + (+m[2]); };

async function analizeaza(browser, url) {
  const r = { url, la: new Date().toISOString() };
  const log = freshLog(true);
  const ctx = await newCtx(browser, log);
  const page = await ctx.newPage();
  const t0 = Date.now();
  let resp;
  try { resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 }); }
  catch (e) { r.eroare = /ERR_TUNNEL|ERR_PROXY|cancelled|403/i.test(e.message) ? "blocat de rețea (nu înseamnă site căzut)" : e.message.split("\n")[0]; await ctx.close(); return r; }
  r.status = resp?.status(); r.url_final = page.url();
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  r.incarcare_ms = Date.now() - t0;
  await page.waitForTimeout(1500);
  // Unele site-uri (de ex. verificarea Cloudflare) se reîncarcă singure: mai încercăm o dată după ce se așază.
  let p;
  try { p = await citestePagina(page); }
  catch { await page.waitForLoadState("load", { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(3000); r.url_final = page.url(); p = await citestePagina(page); }
  const firstBeacon = log.beacons.find((b) => b.tip === "meta");
  r.pagina = { titlu: p.titlu, descriere: p.descriere, cuvinte_cheie: p.cuvinte_cheie, lang: p.lang, og: p.og, h1: p.h1 };
  r.legal = { privacy: p.privacy, termeni: p.termeni, banner_cookie: p.banner_cookie, bifa_consimtamant: p.bifa_consimtamant,
    // nu acceptăm nimic, deci orice pixel pornit până aici a pornit fără acord
    pixel_fara_acord: !!firstBeacon };
  r.contact = { tel: p.tel, whatsapp: p.whatsapp, formulare: p.formulare };
  r.externe = p.externe;

  // cronometru și urgență
  const tA = timerVal(p.text);
  r.urgenta = { texte: [...new Set((p.text.match(new RegExp(URGENTA.source, "gi")) || []).map((s) => s.trim()))].slice(0, 5) };
  if (tA != null) {
    await page.waitForTimeout(3000);
    const tB = timerVal(await page.evaluate(() => document.body.innerText));
    if (tB != null && tB < tA) {
      await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(2500);
      const tC = timerVal(await page.evaluate(() => document.body.innerText));
      r.urgenta.cronometru = { porneste_de_la: tA, dupa_reincarcare: tC, reporneste: tC != null && tC >= tB };
    }
  }

  r.cod = await citesteCod(page, new URL(r.url_final).origin);
  // Măsurarea din cod: HTML-ul paginii, scripturile de pe domeniul ei și containerele Tag Manager.
  // Scripturile altor firme (widgeturi, hărți) pot avea ID-urile lor: nu le citim.
  const dom = await page.content().catch(() => "");
  const reg0 = registrabil(new URL(r.url_final).hostname);
  const proprii = log.corpuri.filter(([u]) => { try { const h = new URL(u).hostname; return h === reg0 || h.endsWith("." + reg0); } catch { return false; } }).map(([, t]) => t);
  r.etichete_cod = await etichete([dom, ...proprii, log.cereri.join("\n")]);
  const ctas = FARA_CLICK ? [] : await butoane(page);
  await ctx.close();

  // butoanele, fiecare pe pagină proaspătă
  r.butoane = [];
  for (const b of ctas) {
    const l2 = freshLog(); const c2 = await newCtx(browser, l2); const pg = await c2.newPage();
    try {
      await pg.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 }); await pg.waitForTimeout(2000);
      const inainte = await pg.$$eval("input,select,textarea", (e) => e.length);
      const nBeacon = l2.beacons.length, nPop = l2.popups.length, u0 = pg.url();
      const gasit = await pg.evaluate(({ vizStr, text }) => {
        const viz = eval(vizStr);
        const e = [...document.querySelectorAll("button,a,[role=button]")].find((x) => viz(x) && !x.closest("form") && (x.innerText || x.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ") === text);
        if (e) e.setAttribute("data-radar-cta", "1");
        return !!e;
      }, { vizStr: vizibil, text: b.text });
      if (!gasit) throw new Error("butonul nu mai e vizibil");
      await pg.locator("[data-radar-cta]").first().click({ timeout: 5000 });
      await pg.waitForTimeout(2500);
      const campuri = await pg.$$eval("input,select,textarea", (els) => els.filter((i) => i.type !== "hidden" && i.offsetParent !== null).map((i) => ({ nume: i.name || i.id || "", tip: i.type, eticheta: i.placeholder || i.closest("label")?.innerText?.trim()?.slice(0, 50) || "" })));
      const pasi = (await pg.evaluate(() => document.body.innerText)).match(/\d{1,3}% Complet|pasul \d+ (din|of) \d+|step \d+ of \d+/i);
      r.butoane.push({
        text: b.text, href: b.href,
        rezultat: l2.oprite.length ? "plată/contact (oprit)" : l2.popups.length > nPop ? "filă nouă" : pg.url().split("#")[0] !== u0.split("#")[0] ? (campuri.length ? "altă pagină, cu formular" : "altă pagină") : campuri.length > inainte ? "formular deschis pe pagină" : pg.url() !== u0 ? "derulează la o secțiune" : "nimic vizibil",
        url: pg.url() !== u0 ? pg.url() : undefined, oprite: l2.oprite.length ? l2.oprite : undefined,
        campuri: campuri.length ? campuri : undefined, progres: pasi ? pasi[0] : undefined,
        evenimente: l2.beacons.slice(nBeacon).filter((x) => x.tip !== "clarity").map((x) => `${x.tip}:${x.ev || ""}`),
      });
    } catch (e) { r.butoane.push({ text: b.text, rezultat: "nu s-a putut apăsa", eroare: e.message.split("\n")[0].slice(0, 100) }); }
    await c2.close();
  }

  // măsurare: ce a pornit la încărcare
  const meta = log.beacons.filter((b) => b.tip === "meta");
  r.masurare = {
    meta_pixeli: [...new Set(meta.map((b) => b.id).filter(Boolean))],
    meta_evenimente_la_incarcare: [...new Set(meta.map((b) => b.ev))],
    ga4: [...new Set(log.beacons.filter((b) => b.tip === "ga4").map((b) => b.id))],
    google_ads: [...new Set(log.beacons.filter((b) => b.tip === "google_ads").map((b) => b.id).filter(Boolean))],
    tiktok: log.beacons.some((b) => b.tip === "tiktok"), clarity: log.beacons.some((b) => b.tip === "clarity"),
    gtm: [...new Set(log.cereri.map((u) => (u.match(/gtm\.js\?id=(GTM-[A-Z0-9]+)/) || [])[1]).filter(Boolean))],
    gtag: [...new Set(log.cereri.map((u) => (u.match(/gtag\/js\?id=([A-Z]+-[A-Z0-9]+)/) || [])[1]).filter(Boolean))],
  };
  // Starea fiecărei etichete: activ (pornește fără acord), după acord, în cod, lipsă. Vezi etichete.mjs.
  const e = r.etichete_cod || { id: {}, evenimente: {}, consimtamant: [], din_tag_manager: [] };
  const cereAcord = !!(r.legal.banner_cookie || (e.consimtamant || []).some((k) => k !== "consent_mode"));
  const M = r.masurare;
  const pornit = { meta: M.meta_pixeli.length > 0 || meta.length > 0, ga4: M.ga4.length > 0, google_ads: M.google_ads.length > 0 || log.beacons.some((b) => b.tip === "google_ads"),
    gtm: M.gtm.length > 0, tiktok: M.tiktok, clarity: M.clarity };
  M.stare = Object.fromEntries(Object.entries(pornit).map(([k, v]) => [k, stare(v, v || !!e[k], cereAcord)]));
  M.in_cod = { meta_pixeli: e.id.meta || [], gtm: e.id.gtm || [], ga4: e.id.ga4 || [], google_tag: e.id.google_tag || [], google_ads: e.id.google_ads || [],
    evenimente: e.evenimente, din_tag_manager: e.din_tag_manager };
  r.legal.consimtamant = e.consimtamant;
  r.unelte = UNELTE.filter(([, re]) => log.cereri.some((u) => re.test(u)) || r.cod.plati.some((u) => re.test(u))).map(([n]) => n);
  if (/lovable|gpteng/i.test(log.cereri.join(" "))) r.unelte.push("lovable");
  r.greutate = { kb: Math.round(log.octeti / 1024), cereri: log.cereri.length,
    cele_mai_mari: log.mari.sort((a, b) => b[1] - a[1]).slice(0, 5).map(([u, s]) => ({ fisier: u.split("/").pop().slice(0, 80), kb: Math.round(s / 1024) })) };

  // certificate: domeniul principal și www
  const reg = registrabil(new URL(r.url_final).hostname);
  r.domenii = [];
  for (const h of [...new Set([reg, "www." + reg, new URL(r.url_final).hostname])]) {
    let c = await certificat(h);
    if (!c.ok && /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT|timeout/.test(c.eroare)) c = (await certificatCurl(h)) || (await certificatBrowser(browser, h));
    r.domenii.push(c);
  }

  // rute interne
  // Paginile de contact și programare întâi: acolo stă de obicei formularul.
  const CONTACT = /contact|programar|rezerv|booking|appointment|oferta|cere|solicit/i;
  const rute = [...new Set([...p.interne, ...r.cod.rute])]
    .filter((x) => x !== "/" && !x.includes(":") && !x.includes("@") && !/\.(png|jpe?g|webp|svg|pdf|css|js)$/i.test(x) && !/\/wp-(content|includes|json|admin)\//i.test(x) && x !== new URL(r.url_final).pathname)
    .sort((a, b) => CONTACT.test(b) - CONTACT.test(a)).slice(0, MAX_PAGINI);
  r.pagini = [];
  if (rute.length) {
    const l3 = freshLog(); const c3 = await newCtx(browser, l3); const pg = await c3.newPage();
    for (const ruta of rute) {
      try {
        const rs = await pg.goto(new URL(ruta, r.url_final).href, { waitUntil: "domcontentloaded", timeout: 20000 }); await pg.waitForTimeout(1800);
        const info = await pg.evaluate(() => ({ titlu: document.title, h1: document.querySelector("h1")?.innerText?.trim(), text: document.body.innerText.trim().replace(/\s+/g, " ").slice(0, 220),
          // formulare reale: fără căutarea din site; câmpurile după nume, fără valori
          formulare: [...document.querySelectorAll("form")].map((f) => [...f.querySelectorAll("input,select,textarea")].filter((i) => !["hidden", "submit", "button"].includes(i.type)).map((i) => i.name || i.type))
            .filter((c) => c.length && !c.every((n) => /^(s|q|search|post_type|lang)$/i.test(n))).length }));
        r.pagini.push({ ruta, status: rs?.status(), ...info });
      } catch (e) { r.pagini.push({ ruta, eroare: e.message.split("\n")[0].slice(0, 80) }); }
    }
    await c3.close();
  }
  r.semnale = semnale(r);
  return r;
}

// Constatări scurte, gata de pus în audit. Doar ce s-a văzut; restul rămâne neverificat.
function semnale(r) {
  const s = [], m = r.masurare || {}, st = m.stare || {}, inc = m.in_cod || {};
  const tm = (k) => (inc.din_tag_manager || []).includes(k) ? ", pus din Tag Manager" : "";
  if (m.meta_pixeli?.length) s.push(`Pixel Meta activ (${m.meta_pixeli.length} ${m.meta_pixeli.length > 1 ? "pixeli" : "pixel"}), pornește la încărcare: ${m.meta_evenimente_la_incarcare.join(", ")}`);
  else if (st.meta === "dupa_acord") s.push(`Pixel Meta prezent${tm("meta")}: pornește doar după acordul pentru cookie-uri`);
  else if (st.meta === "in_cod") s.push(`Pixel Meta în cod${tm("meta")}, dar nu a pornit la încărcare (poate porni la un clic sau pe altă pagină)`);
  else s.push("Niciun pixel Meta pe această pagină, nici în cod, nici în Tag Manager");
  const ev = r.cod?.evenimente || [];
  if (ev.length) s.push(`În cod sunt evenimente de conversie: ${ev.join("; ")}`);
  const evTm = { meta: inc.evenimente?.meta || [], ga4: inc.evenimente?.ga4 || [] };
  if (evTm.meta.length || evTm.ga4.length) s.push(`Evenimente în cod și în Tag Manager: ${[...evTm.meta.map((x) => "Meta " + x), ...evTm.ga4.map((x) => "GA4 " + x)].slice(0, 12).join(", ")}`);
  const areMeta = m.meta_pixeli?.length || st.meta === "dupa_acord" || st.meta === "in_cod";
  const LEAD = /^(Lead|CompleteRegistration|Contact|Schedule|SubmitApplication)/;
  if (areMeta && !ev.some((e) => LEAD.test(e)) && !evTm.meta.some((e) => LEAD.test(e))) s.push("Nu se vede un eveniment Lead la trimiterea formularului, nici în cod, nici în Tag Manager (poate fi setat direct din Meta)");
  const uniq = (a) => [...new Set(a)];
  const gActiv = uniq([...(m.gtm || []), ...(m.gtag || []), ...(m.ga4 || []), ...(m.google_ads || [])]);
  const gCod = uniq([...(inc.gtm || []), ...(inc.ga4 || []), ...(inc.google_tag || []), ...(inc.google_ads || [])]).filter((x) => !gActiv.includes(x));
  const gDupa = ["ga4", "google_ads", "gtm"].some((k) => st[k] === "dupa_acord"), gInCod = ["ga4", "google_ads", "gtm"].some((k) => st[k] === "in_cod");
  const rest = gCod.length ? `; ${gDupa ? "după acordul pentru cookie-uri" : "în cod, nepornite la încărcare"}: ${gCod.join(", ")}` : "";
  if (gActiv.length) s.push(`Google: ${gActiv.join(", ")}${rest}`);
  else if (gDupa || gInCod) {
    const ce = [st.ga4 !== "lipsa" && "Google Analytics", st.google_ads !== "lipsa" && "Google Ads", st.gtm !== "lipsa" && "Tag Manager"].filter(Boolean).join(", ");
    s.push(gDupa ? `${ce} în cod (${gCod.join(", ")}): pornește doar după acordul pentru cookie-uri` : `${ce} în cod (${gCod.join(", ")}), dar nu a pornit la încărcare`);
  }
  else s.push("Fără Google Analytics sau Tag Manager, nici în cod");
  if (r.legal?.privacy?.rupt) s.push(`Linkul „${r.legal.privacy.text}” nu duce nicăieri`);
  if (!r.legal?.privacy) s.push("Nu există link de politică de confidențialitate");
  if (r.legal?.pixel_fara_acord) s.push(r.legal.banner_cookie ? "Pixelul pornește înainte ca vizitatorul să accepte cookie-urile" : "Fără banner de cookie: pixelul pornește fără acordul vizitatorului");
  if (r.urgenta?.cronometru?.reporneste) s.push(`Cronometrul ofertei repornește de la ${Math.floor(r.urgenta.cronometru.porneste_de_la / 60)} minute la fiecare vizită`);
  if (r.urgenta?.texte?.length) s.push(`Mesaje de urgență: ${r.urgenta.texte.join("; ")}`);
  for (const b of r.butoane || []) if (b.rezultat !== "nimic vizibil") s.push(`Butonul „${b.text}” → ${b.rezultat}${b.campuri ? ` (${b.campuri.map((c) => c.nume || c.tip).join(", ")})` : ""}${b.progres ? `, ${b.progres}` : ""}`);
  if (r.cod?.plati?.length) s.push(`Plată/programare online: ${[...new Set(r.cod.plati.map((u) => new URL(u).hostname))].join(", ")}`);
  if (r.cod?.functii?.length) s.push(`Funcții de server: ${r.cod.functii.join(", ")}`);
  for (const d of r.domenii || []) if (d.ok === false) s.push(`${d.host}: certificat invalid (${d.eroare}${d.emis_pentru ? `, emis pentru ${d.emis_pentru}` : ""})`);
  if (r.pagina?.lang && !/^ro\b/i.test(r.pagina.lang) && /[ăâîșț]/i.test(r.pagina.titlu + (r.pagina.h1 || []).join(" "))) s.push(`Pagina e marcată în limba „${r.pagina.lang}”, dar textul e în română`);
  if (r.greutate?.kb > 3000) s.push(`Pagină grea: ${(r.greutate.kb / 1024).toFixed(1)} MB pe telefon; cele mai mari: ${r.greutate.cele_mai_mari.slice(0, 3).map((f) => `${f.fisier} ${(f.kb / 1024).toFixed(1)} MB`).join(", ")}`);
  return s;
}

const browser = await chromium.launch();
const rezultate = [];
for (const u of urls) {
  console.error(`→ ${u}`);
  // O pagină care cade nu oprește restul listei.
  const r = await analizeaza(browser, u.startsWith("http") ? u : "https://" + u)
    .catch((e) => ({ url: u, la: new Date().toISOString().slice(0, 10), eroare: "nu s-a putut citi: " + e.message.split("\n")[0].slice(0, 120) }));
  rezultate.push(r);
  for (const s of r.semnale || [r.eroare]) console.error("   · " + s);
}
await browser.close();
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(rezultate, null, 1));
console.error(`\nScris: ${OUT}`);
