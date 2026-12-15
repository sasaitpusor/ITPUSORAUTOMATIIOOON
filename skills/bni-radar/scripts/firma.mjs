#!/usr/bin/env node
// Radar BNI: datele firmei din bilanțul depus la ANAF (API public, fără cont și fără cheie).
// Dă, pentru fiecare CUI, ultimul an disponibil: denumirea, CAEN, cifra de afaceri, profitul (negativ
// la pierdere) și numărul mediu de angajați, gata de pus în `date_firma` (vezi references/audit.md).
// Doar date despre firmă: API-ul nu are date despre asociați, iar noi nu le căutăm.
//
//   node skills/bni-radar/scripts/firma.mjs 33688888 [35831053 ...]
//
// CUI-ul îl găsești de obicei în subsolul site-ului, în politica de confidențialitate sau în termeni.

import { spawnSync } from "node:child_process";

// fetch-ul din Node citește HTTPS_PROXY doar cu NODE_USE_ENV_PROXY=1: în spatele unui proxy ne repornim o dată.
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ["--no-warnings", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}

const cuis = process.argv.slice(2).map((c) => c.replace(/^RO/i, "").trim()).filter((c) => /^\d{2,10}$/.test(c));
if (!cuis.length) { console.error("Folosire: node scripts/firma.mjs <CUI> [<CUI> ...]"); process.exit(1); }

const AZI = new Date();
const ani = [AZI.getFullYear() - 1, AZI.getFullYear() - 2, AZI.getFullYear() - 3];
const val = (r, re) => (r.i.find((x) => re.test(x.val_den_indicator)) || {}).val_indicator;

for (const cui of cuis) {
  let gasit = null;
  for (const an of ani) {
    try {
      const r = await fetch(`https://webservicesp.anaf.ro/bilant?an=${an}&cui=${cui}`).then((x) => x.json());
      if (r && Array.isArray(r.i) && r.i.length) { gasit = { an, r }; break; }
    } catch (e) { console.error(`${cui} ${an}: ${e.cause?.code || e.message}`); }
  }
  if (!gasit) { console.log(JSON.stringify({ cui, eroare: "fără bilanț în ultimii 3 ani sau ANAF nu răspunde" })); continue; }
  const { an, r } = gasit;
  const profit = val(r, /^Profit net/i) || 0, pierdere = val(r, /^Pierdere\s+net/i) || 0;
  console.log(JSON.stringify({
    firma: r.deni,
    date_firma: {
      cui: String(cui), an_infiintare: null, caen: `${r.caen} ${r.den_caen}`.trim(),
      cifra_afaceri: val(r, /Cifra de afaceri/i) ?? null, profit: pierdere ? -pierdere : profit,
      angajati: val(r, /salariati/i) ?? null, an_date: an, firme_legate: null,
      sursa: `ANAF, bilanț ${an} (webservicesp.anaf.ro)`, la: AZI.toISOString().slice(0, 10),
    },
  }));
}
