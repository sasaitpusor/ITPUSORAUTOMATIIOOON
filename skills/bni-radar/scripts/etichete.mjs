// Radar BNI · etichete: ce măsurare are o pagină (pixel Meta, Google Analytics, Google Ads, Tag Manager,
// TikTok, Clarity, Hotjar, LinkedIn), inclusiv cea care pornește doar după acordul pentru cookie-uri.
//
// Multe site-uri cu banner de cookie (CookieYes, Cookiebot, Complianz sau unul făcut de mână) încarcă
// pixelul și Google Analytics abia după „Accept”. Un vizitator care n-a apăsat nimic nu vede nicio
// cerere de măsurare, deși măsurarea există. De aceea nu ne uităm doar la ce pornește: citim codul
// public al paginii (HTML, scripturile site-ului) și containerele publice Google Tag Manager
// (googletagmanager.com/gtm.js?id=GTM-…), unde stau etichetele puse din Tag Manager.
//
// Nu acceptă niciun banner și nu trimite nimic: doar citește cod public.
// Folosit de scan.mjs (fără browser) și de funnel.mjs (în browser).

export const CONSIMTAMANT = [
  ["cookieyes", /cookieyes/i], ["cookiebot", /cookiebot/i], ["onetrust", /onetrust|cookielaw\.org/i],
  ["complianz", /complianz|cmplz_/i], ["cookie_law_info", /cookie-law-info|cookielawinfo/i], ["borlabs", /borlabs/i],
  ["iubenda", /iubenda/i], ["usercentrics", /usercentrics/i], ["cookiefirst", /cookiefirst/i], ["didomi", /didomi/i],
  ["termly", /termly\.io/i], ["real_cookie_banner", /real-cookie-banner/i], ["cookie_notice", /cookie-notice|cookie_notice/i],
  ["gdpr_cookie_compliance", /moove_gdpr|gdpr-cookie-compliance/i], ["cookieadmin", /cookieadmin/i], ["klaro", /klaro\.(js|min)|klaroConfig/i],
  ["tarteaucitron", /tarteaucitron/i], ["axeptio", /axeptio/i], ["cookiehub", /cookiehub/i], ["cookie_script", /cookie-script\.com/i],
  // Modul de consimțământ Google: etichetele Google așteaptă acordul.
  ["consent_mode", /gtag\(\s*\\?['"]consent\\?['"]\s*,\s*\\?['"]default/],
  // Banner făcut de mână: alegerea vizitatorului ținută în localStorage sau într-un cookie cu „consent”.
  ["banner_propriu", /localStorage\.(?:get|set)Item\(\s*['"][^'"]*(?:consent|cookie)[^'"]*['"]|['"]cookie[-_](?:banner|consent|notice)['"]|hasMarketingConsent|marketing_consent/i],
];

// Meta: scriptul fbevents.js, fbq('init', …) sau eticheta Facebook Pixel din galeria Tag Manager.
// În containerele GTM codul e scăpat (\"), de aici \\? din expresii.
// Eticheta din galerie se vede după permisiunea ei („key":"fbq"); pixelul pus ca imagine, după adresa
// facebook.com/tr?id=; pluginul WordPress PixelYourSite, după „pixelIds” din pysOptions.
const RE_META = /connect\.facebook\.net\\?\/[A-Za-z_]+\\?\/fbevents\.js|fbq\(\s*\\?['"]init|"vtp_pixelId"|"key":"fbq"|facebook\.com\\?\/tr\?id=|"pixelIds"\s*:\s*\[\s*"\d{10,17}"/;
const RE_META_ID = /fbq\(\s*\\?['"]init\\?['"]\s*,\s*\\?['"]?(\d{10,17})|"vtp_pixelIds?"\s*:\s*"(\d{10,17})|PIXEL_?ID\s*[:=]\s*['"]?(\d{10,17})|"pixelIds"\s*:\s*\[\s*"(\d{10,17})"/gi;
const RE_META_IMG = /facebook\.com\\?\/tr\?id=/g;
const RE_GTM = /\bGTM-[A-Z0-9]{4,9}\b/g;
const RE_GA4 = /\bG-[A-Z0-9]{8,12}\b/g;
const RE_GT = /\bGT-[A-Z0-9]{6,12}\b/g;
// Universal Analytics (UA-…): Google l-a oprit în 2024 și nu mai măsoară nimic. Contează doar dacă
// eticheta lui încarcă o proprietate GA4 legată (G-…), pe care o găsim citindu-i containerul.
const RE_UA = /\bUA-\d{4,10}-\d{1,4}\b/g;
const RE_AW = /\bAW-\d{8,12}\b/g;
// Evenimentele trimise (Lead, Purchase…): spun dacă se măsoară cererile, nu doar vizitele.
const RE_EV_META = /fbq\(\s*\\?['"]track(?:Custom)?\\?['"]\s*,\s*\\?['"]([A-Za-z_]+)/g;
const RE_EV_GA4 = /"vtp_eventName"\s*:\s*"([A-Za-z_]+)"|gtag\(\s*\\?['"]event\\?['"]\s*,\s*\\?['"]([A-Za-z_]+)/g;
// Eticheta de conversie Google Ads din Tag Manager ține doar numărul, fără „AW-”.
const RE_AW_GTM = /"vtp_conversionId"\s*:\s*"(\d{8,12})"/g;
const ALTE = {
  tiktok: /analytics\.tiktok\.com|ttq\.load\(|"key":"ttq"/,
  clarity: /clarity\.ms\\?\/tag|www\.clarity\.ms|"key":"clarity\.q"/,
  hotjar: /static\.hotjar\.com|_hjSettings/,
  linkedin: /snap\.licdn\.com|_linkedin_partner_id/,
};
// În pagină (nu în container: biblioteca Tag Manager are adresele astea oricum).
const RE_ADS_PAGINA = /googleadservices\.com\/pagead\/conversion|gtag\(\s*['"]config['"]\s*,\s*['"]AW-/;
const RE_GA4_PAGINA = /googletagmanager\.com\/gtag\/js\?id=G-|gtag\(\s*['"]config['"]\s*,\s*['"]G-/;

// Un ID de Analytics are litere și cifre (G-Q6NSDC4MY9); „G-SOMETHING” din text sau CSS nu e ID.
const idBun = (s) => /[A-Z]/.test(s.slice(2)) && /\d/.test(s);

function nou() {
  return { gasit: new Map(), id: { gtm: new Set(), ga4: new Set(), gt: new Set(), aw: new Set(), meta: new Set() },
    ev: { meta: new Set(), ga4: new Set() }, ua: new Set(), consimtamant: new Set(), containere: [] };
}
function noteaza(acc, cheie, sursa) { if (!acc.gasit.has(cheie)) acc.gasit.set(cheie, new Set()); acc.gasit.get(cheie).add(sursa); }

// Citește un text (HTML, JS sau container). sursa: "pagina" sau "container".
export function citeste(text, acc, sursa = "pagina", propriu = "") {
  if (!text) return acc;
  for (const m of text.matchAll(RE_GTM)) if (m[0] !== propriu) { acc.id.gtm.add(m[0]); noteaza(acc, "gtm", sursa); }
  for (const m of text.matchAll(RE_GA4)) if (idBun(m[0])) { acc.id.ga4.add(m[0]); noteaza(acc, "ga4", sursa); }
  for (const m of text.matchAll(RE_GT)) if (m[0] !== propriu) { acc.id.gt.add(m[0]); noteaza(acc, "google_tag", sursa); }
  for (const m of text.matchAll(RE_AW)) { acc.id.aw.add(m[0]); noteaza(acc, "google_ads", sursa); }
  for (const m of text.matchAll(RE_AW_GTM)) { acc.id.aw.add("AW-" + m[1]); noteaza(acc, "google_ads", sursa); }
  if (sursa === "pagina" && RE_ADS_PAGINA.test(text)) noteaza(acc, "google_ads", sursa);
  if (sursa === "pagina" && RE_GA4_PAGINA.test(text)) noteaza(acc, "ga4", sursa);
  if (RE_META.test(text)) noteaza(acc, "meta", sursa);
  // Pixelul pus din Tag Manager cu ID-ul într-o variabilă: există, dar ID-ul nu se vede.
  for (const m of text.matchAll(RE_META_ID)) acc.id.meta.add(m[1] || m[2] || m[3] || m[4]);
  for (const m of text.matchAll(RE_META_IMG)) { const e = text.slice(m.index, m.index + 240).match(/ev=([A-Za-z_]+)/); if (e) acc.ev.meta.add(e[1]); }
  if (sursa === "pagina") for (const m of text.matchAll(RE_UA)) acc.ua.add(m[0]);
  for (const m of text.matchAll(RE_EV_META)) acc.ev.meta.add(m[1]);
  for (const m of text.matchAll(RE_EV_GA4)) acc.ev.ga4.add(m[1] || m[2]);
  for (const [k, re] of Object.entries(ALTE)) if (re.test(text)) noteaza(acc, k, sursa);
  // Doar în pagină: biblioteca Tag Manager pomenește oricum unelte de consimțământ (OneTrust, Cookiebot).
  if (sursa === "pagina") for (const [k, re] of CONSIMTAMANT) if (re.test(text)) acc.consimtamant.add(k);
  return acc;
}

async function getText(url, timeout = 15000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeout);
  try { const r = await fetch(url, { signal: ctl.signal }); return { ok: r.ok, status: r.status, text: r.ok ? await r.text() : "" }; }
  catch (e) { return { ok: false, status: 0, eroare: (e.cause && e.cause.code) || e.message, text: "" }; }
  finally { clearTimeout(t); }
}

// texte: listă de șiruri (HTML, scripturi). Citește apoi până la 4 containere Tag Manager și până la
// 3 etichete Google (gtag.js), unde pot sta ID-uri de Analytics și Google Ads legate.
export async function etichete(texte, { get = getText, maxGtm = 4, maxGtag = 3 } = {}) {
  const acc = nou();
  for (const t of texte) citeste(t, acc, "pagina");
  const citite = new Set();
  for (const id of [...acc.id.gtm].slice(0, maxGtm)) {
    citite.add(id);
    const r = await get(`https://www.googletagmanager.com/gtm.js?id=${id}`);
    acc.containere.push({ id, ok: !!r.ok, status: r.status });
    if (r.ok) citeste(r.text, acc, "container", id);
  }
  // Containerele pot aduce alte containere: le citim și pe ele, în limita de mai sus.
  for (const id of [...acc.id.gtm].filter((x) => !citite.has(x)).slice(0, Math.max(0, maxGtm - citite.size))) {
    const r = await get(`https://www.googletagmanager.com/gtm.js?id=${id}`);
    acc.containere.push({ id, ok: !!r.ok, status: r.status });
    if (r.ok) citeste(r.text, acc, "container", id);
  }
  for (const id of [...acc.id.gt, ...acc.ua, ...acc.id.ga4].slice(0, maxGtag)) {
    const r = await get(`https://www.googletagmanager.com/gtag/js?id=${id}`);
    acc.containere.push({ id, ok: !!r.ok, status: r.status });
    if (r.ok) citeste(r.text, acc, "container", id);
  }
  return rezultat(acc);
}

function rezultat(acc) {
  const are = (k) => acc.gasit.has(k);
  const doarContainer = (k) => are(k) && [...acc.gasit.get(k)].every((s) => s === "container");
  const chei = ["meta", "ga4", "google_tag", "google_ads", "gtm", "tiktok", "clarity", "hotjar", "linkedin"];
  return {
    meta: are("meta"), ga4: are("ga4") || are("google_tag"), google_ads: are("google_ads"), gtm: are("gtm"),
    tiktok: are("tiktok"), clarity: are("clarity"), hotjar: are("hotjar"), linkedin: are("linkedin"),
    // ID-urile rămân interne: nu intră în raportul pentru client.
    id: { meta: [...acc.id.meta], gtm: [...acc.id.gtm], ga4: [...acc.id.ga4], google_tag: [...acc.id.gt], google_ads: [...acc.id.aw], universal: [...acc.ua] },
    evenimente: { meta: [...acc.ev.meta], ga4: [...acc.ev.ga4] },
    din_tag_manager: chei.filter(doarContainer),
    consimtamant: [...acc.consimtamant],
    containere: acc.containere,
  };
}

// Starea unei etichete pe o pagină încărcată fără acord (funnel.mjs):
//   „activ”      a pornit la încărcare, înainte de orice acord;
//   „dupa_acord” e în cod sau în Tag Manager și pagina cere acord pentru cookie-uri: pornește după „Accept”;
//   „in_cod”     e în cod, dar n-a pornit și nu se vede banner: poate porni la un clic sau pe altă pagină;
//   „lipsa”      nu e nici în cod, nici în Tag Manager.
export function stare(porneste, inCod, cereAcord) {
  if (porneste) return "activ";
  if (!inCod) return "lipsa";
  return cereAcord ? "dupa_acord" : "in_cod";
}
