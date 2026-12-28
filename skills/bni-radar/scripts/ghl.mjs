#!/usr/bin/env node
// Radar BNI · ghl: legătura cu subcontul vostru din GoHighLevel.
//
//   node scripts/ghl.mjs verifica   [--locatie <id>]
//   node scripts/ghl.mjs pregateste [--locatie <id>] [--meet google|zoom|<link>] [--utilizator <nume>] [--formular <id>] [--scrie]
//   node scripts/ghl.mjs programari <export.jsonl> [--locatie <id>] [--zile 60] [--out content/exports/ghl] [--completeaza]
//
// Tokenul: GHL_PIT în mediu, un Private Integration Token din subcont (Settings > Private Integrations).
// Într-o sesiune Claude din cloud cu cheia salvată pe mediu, proxy-ul o pune singur pe cereri, iar scriptul
// trimite doar un înlocuitor. ID-ul subcontului (nu e secret): --locatie sau GHL_LOCATION_ID.
//
// verifica    arată ce există: subcontul și fusul lui orar, utilizatorii, calendarul, pipeline-urile, formularele,
//             workflow-urile, tagul, câmpurile și valorile Radar. La final dă linkul calendarului pentru
//             pagina.mjs --calendar. La o secțiune refuzată spune ce permisiune îi lipsește tokenului.
// pregateste  creează ce lipsește: tagurile, câmpurile contactului, valorile, cele trei pipeline-uri
//             (Radar BNI, Recomandări, Marketing ITP) și calendarul.
//             Fără --scrie doar arată ce ar trimite. Ce există deja nu se atinge.
//             Calendarul pune implicit Google Meet: GoHighLevel face un link nou la fiecare programare, dacă
//             utilizatorul are Google Calendar legat. --meet zoom face la fel cu Zoom; --meet <link> pune un
//             link fix, care ajunge și în valoarea „Radar link 1-2-1”.
// programari  citește programările din calendarul Radar, găsește fiecare firmă în bază după site sau nume și
//             scrie în <out>/db/<bni_id>.json câmpul `ghl` (data, starea), de pus în bază cu merge.
//             Din GoHighLevel nu ajunge în bază nici numele omului, nici telefonul, nici emailul.
//             Cu --completeaza pune pe contactul din GoHighLevel linkul paginii, tipul și id-ul din bază,
//             plus tagurile. Firmele negăsite le arată, ca să le potriviți de mână.
//
// Ce nu face, pentru că API-ul nu poate sau pentru că nu e treaba lui: nu creează workflow-uri și formulare
// (le faceți în interfață, după docs/bni-radar-ghl.md), nu importă contacte și nu trimite mesaje.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

// fetch-ul din Node nu citește HTTPS_PROXY decât cu NODE_USE_ENV_PROXY=1 (Node 22.21+). În spatele unui
// proxy (sesiunile din cloud, unde proxy-ul pune și cheia) ne repornim o dată cu setarea pusă.
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ["--no-warnings", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}

// Ce așteptăm în subcont. Numele câmpurilor și ale valorilor sunt fără diacritice: GoHighLevel face din
// ele cheile pentru merge tags ({{contact.radar_pagina}}, {{custom_values.radar_semnatura}}).
const RADAR = {
  tag: "radar-bni",
  taguriTip: { audit: "radar-audit", propunere: "radar-propunere" },
  // De unde vine contactul, ca rapoartele să arate ce canal aduce clienți.
  taguriSursa: { radar: "sursa-radar", recomandare: "sursa-recomandare", itp: "sursa-itp" },
  // Lotul de membri importați cu telefon și email (scripts/contacte.mjs), ca să poată fi găsiți sau scoși.
  taguriImport: ["import-bni-2027-01"],
  campuri: [
    { cheie: "pagina", name: "Radar pagina", dataType: "TEXT", placeholder: "linkul paginii personale" },
    { cheie: "tip", name: "Radar tip", dataType: "TEXT", placeholder: "audit sau propunere" },
    { cheie: "id", name: "Radar id baza", dataType: "TEXT", placeholder: "bni-…" },
    { cheie: "acord", name: "Acord contact", dataType: "TEXT", placeholder: "cum și când a fost dat acordul" },
  ],
  valori: [
    { name: "Radar semnatura", value: "Romică, BNI Crystal Cluj · Romicat Marketing" },
    // Doar cu --meet <link>. Cu Meet sau Zoom generat, linkul vine pe fiecare programare:
    // {{appointment.meeting_location}} în remindere.
    { name: "Radar link 1-2-1", din: "meet", optional: true },
  ],
  // Radar BNI: membrii care se programează din pagina personală (rece–mediu). Recomandări: recomandări și
  // cunoștințe din BNI, adăugate de mână, cu acordul lor (calde). Marketing ITP: stațiile ITP care sunt
  // deja clientele noastre, pentru upsell de marketing.
  pipelineuri: [
    // sanse: probabilitatea de câștig pe etapă, pentru prognoză (Client 100, Nu acum 0).
    // „De contactat”: membrii importați cu contacte (scripts/contacte.mjs), cărora încă nu le-ați scris.
    { name: "Radar BNI", etape: ["De contactat", "1-2-1 programat", "1-2-1 făcut", "Ofertă trimisă", "Client", "Nu acum"], sanse: [10, 20, 40, 60, 100, 0] },
    { name: "Recomandări", etape: ["Recomandare primită", "Primul contact", "Întâlnire", "Ofertă", "Client", "Nu acum"], sanse: [20, 35, 50, 70, 100, 0] },
    { name: "Marketing ITP", etape: ["Client ITP", "Discuție marketing", "Ofertă", "Client marketing", "Nu acum"], sanse: [15, 35, 60, 100, 0] },
  ],
  // Numele calendarului apare pe pagina membrului, deci nu conține „BNI”: nu suntem afiliați BNI.
  calendar: {
    name: "1-2-1 cu Romică",
    slug: "radar-1-2-1",
    description: "20 de minute despre ce am găsit și ce ai putea schimba. Online, pe Google Meet: linkul vine în confirmare.",
    multumire: "Mulțumesc! Ne vedem la 1-2-1. Linkul de Google Meet e în confirmare; îți trimit și un reminder cu o zi înainte.",
    acord: "Sunt de acord să primesc confirmarea și reminderele pentru această întâlnire.",
  },
  workflowuri: ["Radar BNI · programare", "Radar BNI · după 1-2-1"],
  fus: "Europe/Bucharest",
};

// Ce permisiune îi trebuie tokenului pentru fiecare parte (Settings > Private Integrations > Scopes).
const SCOPURI = {
  subcont: "View Locations (locations.readonly)",
  utilizatori: "View Users (users.readonly)",
  calendare: "View Calendars / Edit Calendars (calendars.readonly, calendars.write)",
  programari: "View Calendar Events (calendars/events.readonly)",
  pipeline: "View Opportunities (opportunities.readonly); pentru creare: pipelines.create",
  formulare: "View Forms (forms.readonly)",
  workflowuri: "View Workflows (workflows.readonly)",
  taguri: "View Tags / Edit Tags (locations/tags.readonly, locations/tags.write)",
  campuri: "View Custom Fields / Edit Custom Fields (locations/customFields.readonly, .write)",
  valori: "View Custom Values / Edit Custom Values (locations/customValues.readonly, .write)",
  contacte: "View Contacts / Edit Contacts (contacts.readonly, contacts.write)",
};

const argv = process.argv.slice(2);
const CU_VALOARE = ["--locatie", "--meet", "--utilizator", "--formular", "--zile", "--out", "--api", "--calendar"];
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : d; };
const are = (k) => argv.includes(k);
const pozitionale = argv.filter((a, i) => !a.startsWith("--") && !CU_VALOARE.includes(argv[i - 1]));
const [COMANDA, FISIER] = pozitionale;

const FOLOSIRE = "Folosire: node scripts/ghl.mjs verifica|pregateste|programari [<export.jsonl>] [--locatie <id>] [--meet <link>] [--scrie]";
if (!["verifica", "pregateste", "programari"].includes(COMANDA)) { console.error(FOLOSIRE); process.exit(2); }

const LOC = opt("--locatie", process.env.GHL_LOCATION_ID || "");
if (!LOC) {
  console.error("Lipsește ID-ul subcontului: --locatie <id> sau GHL_LOCATION_ID.");
  console.error("Îl găsiți în GoHighLevel, în subcont: Settings > Business Profile (Location ID), sau în adresa paginii, după /location/.");
  process.exit(2);
}
const API = opt("--api", "https://services.leadconnectorhq.com").replace(/\/$/, "");
// Fără GHL_PIT, cererea pleacă cu un înlocuitor: în cloud proxy-ul pune cheia salvată pe mediu.
const TOKEN = process.env.GHL_PIT || "cheia-vine-din-proxy";
const VERSIUNE = "2021-07-28";

const dormi = (ms) => new Promise((r) => setTimeout(r, ms));

class EroareGhl extends Error {
  constructor(msg, status, corp) { super(msg); this.status = status; this.corp = corp; }
}

// Un apel la API, cu reîncercare pe 429 și 5xx. Erorile se văd: status, mesajul GHL și calea.
async function ghl(metoda, cale, { query, body } = {}) {
  const url = new URL(API + cale);
  for (const [k, v] of Object.entries(query || {})) if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  const headers = { Authorization: `Bearer ${TOKEN}`, Version: VERSIUNE, Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  for (let incercare = 0; ; incercare++) {
    let r;
    try {
      r = await fetch(url, { method: metoda, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch (e) {
      if (incercare >= 3) throw new EroareGhl(`rețea: ${e.message}`, 0);
      await dormi(800 * 2 ** incercare);
      continue;
    }
    const text = await r.text();
    let corp = null;
    try { corp = text ? JSON.parse(text) : null; } catch { corp = { brut: text.slice(0, 300) }; }
    if (r.ok) return corp;
    if ((r.status === 429 || r.status >= 500) && incercare < 3) {
      const asteapta = Number(r.headers.get("retry-after"));
      await dormi(Number.isFinite(asteapta) && asteapta > 0 ? asteapta * 1000 : 800 * 2 ** incercare);
      continue;
    }
    const mesaj = corp?.message ? (Array.isArray(corp.message) ? corp.message.join("; ") : corp.message) : corp?.brut || "";
    throw new EroareGhl(`${metoda} ${cale} → ${r.status}${mesaj ? `: ${mesaj}` : ""}`, r.status, corp);
  }
}

const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Citește o secțiune; dacă tokenul n-are voie, spune ce permisiune lipsește și merge mai departe.
const lipsuri = [];
async function citeste(parte, fn) {
  try { return await fn(); } catch (e) {
    if (e.status === 401 || e.status === 403) {
      lipsuri.push(parte);
      console.log(`  ✗ ${parte}: tokenul n-are voie (${e.status}). Permisiunea: ${SCOPURI[parte] || "?"}`);
    } else console.log(`  ✗ ${parte}: ${e.message}`);
    return null;
  }
}

async function stare() {
  const s = {};
  s.subcont = await citeste("subcont", async () => (await ghl("GET", `/locations/${LOC}`)).location);
  s.utilizatori = await citeste("utilizatori", async () => (await ghl("GET", "/users/", { query: { locationId: LOC } })).users || []);
  s.calendare = await citeste("calendare", async () => (await ghl("GET", "/calendars/", { query: { locationId: LOC } })).calendars || []);
  s.pipelineuri = await citeste("pipeline", async () => (await ghl("GET", "/opportunities/pipelines", { query: { locationId: LOC } })).pipelines || []);
  s.formulare = await citeste("formulare", async () => (await ghl("GET", "/forms/", { query: { locationId: LOC, limit: 50 } })).forms || []);
  s.workflowuri = await citeste("workflowuri", async () => (await ghl("GET", "/workflows/", { query: { locationId: LOC } })).workflows || []);
  s.taguri = await citeste("taguri", async () => (await ghl("GET", `/locations/${LOC}/tags`)).tags || []);
  s.campuri = await citeste("campuri", async () => (await ghl("GET", `/locations/${LOC}/customFields`, { query: { model: "contact" } })).customFields || []);
  s.valori = await citeste("valori", async () => (await ghl("GET", `/locations/${LOC}/customValues`)).customValues || []);
  return s;
}

const calendarRadar = (cal) => (cal || []).find((c) => c.id === opt("--calendar", "") || c.slug === RADAR.calendar.slug || c.widgetSlug === RADAR.calendar.slug || norm(c.name) === norm(RADAR.calendar.name));
const gasestePipeline = (lista, nume) => (lista || []).find((x) => norm(x.name) === norm(nume));
const toateTagurile = () => [RADAR.tag, ...Object.values(RADAR.taguriTip), ...Object.values(RADAR.taguriSursa), ...RADAR.taguriImport];
const linkCalendar = (c) => `https://api.leadconnectorhq.com/widget/booking/${c.id}`;
const bifa = (ok) => (ok ? "✓" : "·");

function etapeLipsa(p, dorit) {
  const are = (p.stages || []).map((s) => norm(s.name));
  return dorit.etape.filter((e) => !are.includes(norm(e)));
}

async function verifica() {
  console.log(`Subcontul ${LOC}`);
  const s = await stare();
  if (s.subcont) {
    const fus = s.subcont.timezone || "?";
    console.log(`  ${bifa(fus === RADAR.fus)} ${s.subcont.name || "(fără nume)"} · fus orar ${fus}${fus === RADAR.fus ? "" : `: puneți ${RADAR.fus} în Settings > Business Profile, altfel orele din calendar ies decalate`}`);
  }
  if (s.utilizatori) console.log(`  ${bifa(s.utilizatori.length)} utilizatori: ${s.utilizatori.map((u) => `${u.name || [u.firstName, u.lastName].filter(Boolean).join(" ")} (${u.id})`).join(", ") || "niciunul"}`);
  let cal = null;
  if (s.calendare) {
    cal = calendarRadar(s.calendare);
    console.log(`  ${bifa(cal)} calendarul „${RADAR.calendar.name}”${cal ? ` (${cal.id})${cal.formId ? "" : ": n-are formular propriu, deci nu cere numele firmei"}` : ": lipsește"}`);
  }
  if (s.pipelineuri) {
    for (const dorit of RADAR.pipelineuri) {
      const p = gasestePipeline(s.pipelineuri, dorit.name);
      const lipsa = p ? etapeLipsa(p, dorit) : dorit.etape;
      console.log(`  ${bifa(p && !lipsa.length)} pipeline-ul „${dorit.name}”${p ? (lipsa.length ? `: îi lipsesc etapele ${lipsa.join(", ")}` : "") : ": lipsește"}`);
    }
  }
  if (s.formulare) {
    const f = s.formulare.filter((x) => /radar|1-2-1/i.test(x.name || ""));
    console.log(`  ${bifa(f.length)} formular pentru programare: ${f.length ? f.map((x) => `„${x.name}” (${x.id})`).join(", ") : "niciunul cu „Radar” sau „1-2-1” în nume"}`);
  }
  if (s.workflowuri) {
    for (const nume of RADAR.workflowuri) {
      const w = s.workflowuri.find((x) => norm(x.name) === norm(nume));
      console.log(`  ${bifa(w && w.status === "published")} workflow „${nume}”${w ? (w.status === "published" ? "" : `: e ${w.status}, nu publicat`) : ": lipsește (se face în interfață)"}`);
    }
  }
  if (s.taguri) {
    const nume = new Set(s.taguri.map((t) => norm(t.name)));
    const toate = toateTagurile();
    console.log(`  ${bifa(toate.every((t) => nume.has(t)))} taguri: ${toate.map((t) => `${t}${nume.has(t) ? "" : " (lipsește)"}`).join(", ")}`);
  }
  if (s.campuri) {
    const nume = new Map(s.campuri.map((c) => [norm(c.name), c]));
    console.log(`  ${bifa(RADAR.campuri.every((c) => nume.has(norm(c.name))))} câmpuri: ${RADAR.campuri.map((c) => `„${c.name}”${nume.has(norm(c.name)) ? ` ${nume.get(norm(c.name)).fieldKey || ""}` : " (lipsește)"}`).join(", ")}`);
  }
  if (s.valori) {
    const nume = new Map(s.valori.map((v) => [norm(v.name), v]));
    console.log(`  ${bifa(RADAR.valori.every((v) => v.optional || nume.has(norm(v.name))))} valori: ${RADAR.valori.map((v) => `„${v.name}”${nume.has(norm(v.name)) ? "" : v.optional ? " (doar cu un link fix; cu Meet generat nu trebuie)" : " (lipsește)"}`).join(", ")}`);
  }
  if (cal) {
    console.log(`\nLinkul calendarului, pentru pagina.mjs --calendar (comparați-l cu Calendars > Share > Embed):\n  ${linkCalendar(cal)}`);
  }
  if (lipsuri.length >= 8) console.log("\nToate secțiunile au fost refuzate: cheia lipsește, e greșită sau e din alt subcont decât --locatie.");
  else if (lipsuri.length) console.log(`\nTokenului îi lipsesc permisiuni pentru: ${lipsuri.join(", ")}. Le bifați la integrare, apoi rulați din nou.`);
}

// --meet: „google” (implicit) sau „zoom” = link nou la fiecare programare; altfel un link fix.
function locMeet(meet) {
  const m = (meet || "google").toLowerCase();
  if (m === "google" || m === "meet") return { kind: "google_conference" };
  if (m === "zoom") return { kind: "zoom_conference" };
  return { kind: "custom", location: meet };
}
const linkFix = (meet) => (/^https?:\/\//i.test(meet || "") ? meet : "");

function corpCalendar(utilizator, meet, formId) {
  const loc = locMeet(meet);
  const descriere = loc.kind === "google_conference" ? RADAR.calendar.description
    : RADAR.calendar.description.replace("pe Google Meet", loc.kind === "zoom_conference" ? "pe Zoom" : "pe video");
  const multumire = loc.kind === "google_conference" ? RADAR.calendar.multumire
    : RADAR.calendar.multumire.replace("de Google Meet", loc.kind === "zoom_conference" ? "de Zoom" : "întâlnirii");
  return {
    locationId: LOC,
    name: RADAR.calendar.name,
    description: descriere,
    slug: RADAR.calendar.slug,
    widgetSlug: RADAR.calendar.slug,
    calendarType: "personal",
    widgetType: "default",
    eventTitle: "1-2-1 · {{contact.company_name}}",
    teamMembers: [{ userId: utilizator.id, priority: 1, isPrimary: true, locationConfigurations: [loc] }],
    slotDuration: 20, slotDurationUnit: "mins",
    slotInterval: 30, slotIntervalUnit: "mins",
    slotBuffer: 10, slotBufferUnit: "mins",
    appointmentPerSlot: 1,
    allowBookingAfter: 12, allowBookingAfterUnit: "hours",
    allowBookingFor: 14, allowBookingForUnit: "days",
    // GoHighLevel cere câte o intrare pe zi; cu mai multe zile într-una răspunde 422.
    openHours: [1, 2, 3, 4, 5].map((zi) => ({ daysOfTheWeek: [zi], hours: [{ openHour: 10, openMinute: 0, closeHour: 17, closeMinute: 0 }] })),
    autoConfirm: true, allowReschedule: true, allowCancellation: true,
    stickyContact: true, googleInvitationEmails: true,
    formSubmitType: "ThankYouMessage", formSubmitThanksMessage: multumire,
    consentLabel: RADAR.calendar.acord,
    ...(formId ? { formId } : {}),
  };
}

async function pregateste() {
  const scrie = are("--scrie");
  const meet = opt("--meet", "");
  console.log(`Subcontul ${LOC}${scrie ? "" : " · simulare: nu scriu nimic (adăugați --scrie)"}`);
  const s = await stare();
  const pasi = [];

  if (s.taguri) {
    const nume = new Set(s.taguri.map((t) => norm(t.name)));
    for (const t of toateTagurile())
      if (!nume.has(t)) pasi.push({ ce: `tagul ${t}`, metoda: "POST", cale: `/locations/${LOC}/tags`, body: { name: t } });
  }
  if (s.campuri) {
    const nume = new Set(s.campuri.map((c) => norm(c.name)));
    for (const c of RADAR.campuri)
      if (!nume.has(norm(c.name))) pasi.push({ ce: `câmpul „${c.name}”`, metoda: "POST", cale: `/locations/${LOC}/customFields`, body: { name: c.name, dataType: c.dataType, placeholder: c.placeholder, model: "contact" } });
  }
  if (s.valori) {
    const nume = new Map(s.valori.map((v) => [norm(v.name), v]));
    for (const v of RADAR.valori) {
      const valoare = v.din === "meet" ? linkFix(meet) : v.value;
      const are_ = nume.get(norm(v.name));
      if (!valoare) continue;
      if (!are_) pasi.push({ ce: `valoarea „${v.name}”`, metoda: "POST", cale: `/locations/${LOC}/customValues`, body: { name: v.name, value: valoare } });
      else if (String(are_.value) !== valoare) pasi.push({ ce: `valoarea „${v.name}”: „${are_.value}” → „${valoare}”`, metoda: "PUT", cale: `/locations/${LOC}/customValues/${are_.id}`, body: { name: v.name, value: valoare } });
    }
  }
  if (s.pipelineuri) {
    for (const dorit of RADAR.pipelineuri) {
      const p = gasestePipeline(s.pipelineuri, dorit.name);
      if (!p) pasi.push({ ce: `pipeline-ul „${dorit.name}” (${dorit.etape.join(" → ")})`, metoda: "POST", cale: "/opportunities/pipelines", body: { locationId: LOC, name: dorit.name, stages: dorit.etape.map((name, i) => ({ name, position: i, ...(dorit.sanse ? { stageWinProbability: dorit.sanse[i] } : {}), showInFunnel: true, showInPieChart: true })), showInFunnel: true, showInPieChart: true }, ui: `Opportunities > Pipelines > Create new pipeline „${dorit.name}”, cu etapele ${dorit.etape.join(" → ")}` });
      else if (etapeLipsa(p, dorit).length) console.log(`  ! pipeline-ul „${dorit.name}” există, dar îi lipsesc etapele ${etapeLipsa(p, dorit).join(", ")}: le adăugați în interfață (nu le schimb eu, ca să nu mut oportunități)`);
    }
  }
  if (s.calendare && !calendarRadar(s.calendare)) {
    const u = alegeUtilizator(s.utilizatori);
    const formulare = (s.formulare || []).filter((x) => /radar|1-2-1/i.test(x.name || ""));
    const formId = opt("--formular", formulare.length === 1 ? formulare[0].id : "");
    if (!u) console.log(`  · calendarul: nu știu pe cine să pun în el. Dați --utilizator <numele> (unul din: ${(s.utilizatori || []).map((x) => x.name).join(", ") || "lista nu s-a putut citi"})`);
    else {
      if (!formId) console.log("  ! nu găsesc un formular „Radar” sau „1-2-1”: calendarul ar folosi formularul implicit, fără numele firmei. Faceți formularul (docs/bni-radar-ghl.md) și dați --formular <id>.");
      pasi.push({ ce: `calendarul „${RADAR.calendar.name}” pentru ${u.name}${formId ? `, cu formularul ${formId}` : ""}`, metoda: "POST", cale: "/calendars/", body: corpCalendar(u, meet, formId) });
    }
  }

  if (!pasi.length) { console.log(lipsuri.length ? "\nNu pot calcula tot: tokenului îi lipsesc permisiuni." : "\nTotul e deja în subcont."); return; }
  console.log(`\nDe creat (${pasi.length}):`);
  for (const p of pasi) console.log(`  + ${p.ce}`);
  if (!scrie) { console.log("\nSimulare. Rulați cu --scrie ca să le creez."); return; }
  let ok = 0;
  for (const p of pasi) {
    try {
      const r = await ghl(p.metoda, p.cale, { body: p.body });
      ok++;
      const id = r?.id || r?.tag?.id || r?.customField?.id || r?.customValue?.id || r?.pipeline?.id || r?.calendar?.id || "";
      console.log(`  ✓ ${p.ce}${id ? ` (${id})` : ""}`);
      if (r?.calendar?.id) console.log(`    linkul pentru pagina.mjs --calendar: ${linkCalendar(r.calendar)}`);
    } catch (e) {
      console.log(`  ✗ ${p.ce}: ${e.message}${p.ui && (e.status === 401 || e.status === 403) ? `\n    Îl faceți în interfață: ${p.ui}` : ""}`);
    }
  }
  console.log(`\n${ok} din ${pasi.length} create. Workflow-urile și formularul le faceți în interfață (docs/bni-radar-ghl.md).`);
}

function alegeUtilizator(lista) {
  if (!lista?.length) return null;
  const dorit = opt("--utilizator", "");
  if (dorit) return lista.find((u) => norm(u.name || `${u.firstName} ${u.lastName}`).includes(norm(dorit))) || null;
  return lista.length === 1 ? { ...lista[0], name: lista[0].name || `${lista[0].firstName || ""} ${lista[0].lastName || ""}`.trim() } : null;
}

// Potrivirea firmei din GoHighLevel cu membrul din bază: întâi după site, apoi după nume.
const FORME = /\b(s\.?\s?r\.?\s?l\.?|s\.?\s?a\.?|s\.?\s?c\.?|p\.?\s?f\.?\s?a\.?|i\.?\s?i\.?|i\.?\s?f\.?|ltd|gmbh|company|srl-d)\b/g;
const numeCurat = (s) => norm(s).replace(/[„”"'’`]/g, "").replace(FORME, " ").replace(/[^a-z0-9]+/g, " ").trim();
const domeniu = (u) => { try { return new URL(/^https?:/i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };

function variante(firma) {
  const v = new Set();
  const f = String(firma || "");
  v.add(numeCurat(f));
  v.add(numeCurat(f.replace(/\(.*?\)/g, "")));
  for (const m of f.matchAll(/\(([^)]*)\)/g)) for (const p of m[1].split(/[,;/]| acum | firma din bni: /i)) v.add(numeCurat(p));
  return [...v].filter((x) => x.length >= 3);
}

function potriveste(membri, firma, site) {
  const d = domeniu(site);
  if (d) {
    const dupaSite = membri.filter((m) => m.site && domeniu(m.site) === d);
    if (dupaSite.length) return dupaSite;
  }
  const n = numeCurat(firma);
  if (n.length < 3) return [];
  const exact = membri.filter((m) => variante(m.firma).includes(n));
  if (exact.length) return exact;
  return membri.filter((m) => variante(m.firma).some((v) => v.length >= 5 && n.length >= 5 && (v.includes(n) || n.includes(v))));
}

function citesteExport(fisier) {
  const text = readFileSync(fisier, "utf8").trim();
  const randuri = text.startsWith("[") ? JSON.parse(text) : text.split("\n").filter(Boolean).map((l) => JSON.parse(l));
  return randuri.map((r) => (r.data ? { id: r.id, ...r.data } : { id: r.id || r.bni_id, ...r })).filter((r) => r.id);
}

async function programari() {
  if (!FISIER) { console.error("Dați exportul bazei: node scripts/ghl.mjs programari content/exports/db-AAAA-LL-ZZ.jsonl"); process.exit(2); }
  const membri = citesteExport(FISIER);
  const zile = Number(opt("--zile", "60"));
  const OUT = opt("--out", "content/exports/ghl");
  const cal = calendarRadar(await citeste("calendare", async () => (await ghl("GET", "/calendars/", { query: { locationId: LOC } })).calendars || []));
  if (!cal) { console.error(`Nu găsesc calendarul „${RADAR.calendar.name}” (slug ${RADAR.calendar.slug}). Rulați verifica sau dați --calendar <id>.`); process.exit(1); }
  const acum = Date.now();
  const ev = await ghl("GET", "/calendars/events", { query: { locationId: LOC, calendarId: cal.id, startTime: acum - zile * 864e5, endTime: acum + 30 * 864e5 } });
  const evenimente = (ev?.events || []).filter((e) => !e.deleted);
  console.log(`Calendarul „${cal.name}”: ${evenimente.length} programări între ultimele ${zile} zile și următoarele 30.`);

  let campuri = null;
  if (are("--completeaza")) {
    const lista = await citeste("campuri", async () => (await ghl("GET", `/locations/${LOC}/customFields`, { query: { model: "contact" } })).customFields || []);
    if (lista) campuri = Object.fromEntries(RADAR.campuri.map((c) => [c.cheie, lista.find((x) => norm(x.name) === norm(c.name))?.id]));
    if (!campuri || Object.values(campuri).some((x) => !x)) { console.log("  ! lipsesc câmpurile Radar: rulați întâi pregateste --scrie. Continui fără --completeaza."); campuri = null; }
  }

  mkdirSync(join(OUT, "db"), { recursive: true });
  const azi = new Date().toISOString().slice(0, 10);
  const rezultat = [];
  const peMembru = new Map();
  for (const e of evenimente.sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)))) {
    const c = await citeste("contacte", async () => (await ghl("GET", `/contacts/${e.contactId}`)).contact);
    const firma = c?.companyName || "";
    const gasiti = c ? potriveste(membri, firma, c.website) : [];
    const rand = { programare: e.startTime, stare: e.appointmentStatus || "", firma_din_ghl: firma || "(fără firmă)", contact: e.contactId, potrivit: gasiti.length === 1 ? gasiti[0].id : "", variante: gasiti.length > 1 ? gasiti.map((m) => m.id) : [] };
    rezultat.push(rand);
    if (gasiti.length !== 1) continue;
    const m = gasiti[0];
    // Pentru un membru rămâne programarea cea mai nouă.
    peMembru.set(m.id, { m, e });
    if (campuri && m.pagina?.url && !/^https?:\/\//.test(m.pagina.url)) {
      console.log(`  ! ${m.id}: linkul paginii e relativ (${m.pagina.url}); generați paginile cu pagina.mjs --baza, apoi completați`);
    } else if (campuri && m.pagina?.url) {
      const tip = m.pagina.tip || (m.audit ? "audit" : m.propunere ? "propunere" : "");
      try {
        await ghl("PUT", `/contacts/${e.contactId}`, { body: { customFields: [
          { id: campuri.pagina, field_value: m.pagina.url }, { id: campuri.tip, field_value: tip }, { id: campuri.id, field_value: m.id }] } });
        await ghl("POST", `/contacts/${e.contactId}/tags`, { body: { tags: [RADAR.tag, RADAR.taguriSursa.radar, ...(RADAR.taguriTip[tip] ? [RADAR.taguriTip[tip]] : [])] } });
        rand.completat = true;
      } catch (err) { console.log(`  ✗ ${m.id}: contactul nu s-a completat (${err.message})`); }
    }
  }
  for (const [id, { e }] of peMembru)
    writeFileSync(join(OUT, "db", `${id}.json`), JSON.stringify({ ghl: { programare: e.startTime, stare: e.appointmentStatus || "", contact: e.contactId, calendar: cal.id, actualizat: azi } }, null, 1));
  writeFileSync(join(OUT, "programari.json"), JSON.stringify({ generat: azi, calendar: cal.id, programari: rezultat }, null, 1));

  for (const r of rezultat) {
    const m = r.potrivit ? membri.find((x) => x.id === r.potrivit) : null;
    const cand = String(r.programare).replace("T", " ").slice(0, 16);
    console.log(`  ${m ? "✓" : "?"} ${cand} · ${r.stare || "-"} · ${m ? `${m.id} ${m.firma}` : `„${r.firma_din_ghl}”: ${r.variante.length ? `mai mulți membri posibili (${r.variante.join(", ")})` : "nu găsesc firma în bază"}`}${r.completat ? " · contact completat" : ""}`);
  }
  console.log(`\n${peMembru.size} membri potriviți. Fișierele pentru bază: ${join(OUT, "db")} (câmpul ghl, scris cu merge).`);
  const nepotrivite = rezultat.filter((r) => !r.potrivit).length;
  if (nepotrivite) console.log(`${nepotrivite} programări fără membru sigur: le potriviți de mână, după firmă (contactul e în GoHighLevel).`);
}

const comenzi = { verifica, pregateste, programari };
comenzi[COMANDA]().catch((e) => { console.error(e.message); process.exit(1); });
