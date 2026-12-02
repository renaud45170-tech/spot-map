// Générateur des visuels de la gazette (illustrations, pas de photos).
// Usage : node visuels.mjs <specs.json> <dossier_sortie>
// specs.json = [{ "slug": "...", "ville": "Villepreux", "titre_court": "Téléthon", "sous_titre": "Gymnase Alain-Mimoun",
//                 "date_label": "4 – 6 décembre 2026", "theme": "noel|solidarite|train|concert|spectacle|sport|brocante|nature" }]
// Sortie par article : <slug>__visuel-desktop_1440x745.jpg, <slug>__visuel-mobile_750x1000.jpg,
//                      <slug>__vignette_390x252.jpg, <slug>__image-faq-desktop_1440x745.jpg
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

export const FORMATS = {
  "visuel-desktop": { w: 1440, h: 745, mode: "paysage" },
  "visuel-mobile": { w: 750, h: 1000, mode: "portrait" },
  "vignette": { w: 390, h: 252, mode: "vignette" },
  "image-faq-desktop": { w: 1440, h: 745, mode: "faq" },
};

const THEMES = {
  noel:       { sky: ["#14223d", "#2f4a78"], hills: ["#dfe8f0", "#c9d6e3", "#aebfd1"], ink: "#ffffff", accent: "#e8b04b", stars: true },
  solidarite: { sky: ["#f6d7b8", "#ee9f7a"], hills: ["#7fa37f", "#5f8a63", "#46704c"], ink: "#2a1a14", accent: "#c4324a", stars: false },
  train:      { sky: ["#bfe0f2", "#8cc3e3"], hills: ["#9cc28c", "#79a86d", "#5b8c55"], ink: "#11283a", accent: "#d2462f", stars: false },
  concert:    { sky: ["#2a1f45", "#5b3f7d"], hills: ["#3e5a4a", "#2f4a3b", "#22382c"], ink: "#ffffff", accent: "#f0c35a", stars: true },
  spectacle:  { sky: ["#3b1830", "#8a3a52"], hills: ["#4d3a48", "#3c2c39", "#2c1f2a"], ink: "#ffffff", accent: "#f3b65b", stars: true },
  sport:      { sky: ["#cfe9e2", "#95d1c3"], hills: ["#8fc27a", "#6fa75f", "#548b47"], ink: "#0f2b26", accent: "#e0612e", stars: false },
  brocante:   { sky: ["#f8e6c4", "#f1c98c"], hills: ["#a9bf78", "#8aa65c", "#6d8a45"], ink: "#2c2312", accent: "#b5532b", stars: false },
  nature:     { sky: ["#dcecc9", "#b5d79a"], hills: ["#86b46d", "#679955", "#4e7d40"], ink: "#18301a", accent: "#c27a1f", stars: false },
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function stars(n, seed) {
  let x = seed || 7, out = "";
  const r = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  for (let i = 0; i < n; i++) out += `<circle cx="${(r() * 1440).toFixed(0)}" cy="${(r() * 380).toFixed(0)}" r="${(r() * 2.2 + 0.8).toFixed(1)}" fill="#fff" opacity="${(r() * 0.6 + 0.3).toFixed(2)}"/>`;
  return out;
}

// Élément d'illustration posé sur la colline, centré en (cx, base)
function motif(theme, t) {
  const a = t.accent;
  const sapin = (x, y, s, c) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-8" y="-20" width="16" height="22" fill="#5a3b24"/><polygon points="0,-190 -70,-60 -40,-60 -90,-20 90,-20 40,-60 70,-60" fill="${c}"/><polygon points="0,-205 6,-192 20,-192 9,-184 13,-170 0,-178 -13,-170 -9,-184 -20,-192 -6,-192" fill="${a}"/></g>`;
  const chalet = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-80" y="-110" width="160" height="110" fill="#8b5a36"/><polygon points="-100,-105 0,-185 100,-105" fill="#f4f1ea"/><rect x="-55" y="-80" width="40" height="40" fill="${a}"/><rect x="15" y="-80" width="40" height="80" fill="#5a3b24"/><line x1="-80" y1="-60" x2="80" y2="-60" stroke="#6e4528" stroke-width="3"/></g>`;
  switch (theme) {
    case "noel-chateau":
      return `<g transform="translate(1120,612)"><rect x="-200" y="-150" width="400" height="150" fill="#efe9dc"/>${[-160,-90,-20,50,120].map((x)=>`<rect x="${x}" y="-110" width="34" height="50" fill="${a}"/>`).join("")}<polygon points="-215,-148 0,-215 215,-148" fill="#4f5d73"/><rect x="-260" y="-210" width="70" height="210" fill="#e6dfcf"/><polygon points="-272,-208 -225,-285 -178,-208" fill="#4f5d73"/><rect x="190" y="-210" width="70" height="210" fill="#e6dfcf"/><polygon points="178,-208 225,-285 272,-208" fill="#4f5d73"/></g>` + sapin(860, 622, 0.75, "#2e6b4f") + sapin(1390, 620, 0.7, "#25583f");
    case "noel-feu": {
      const burst = (x, y, r, c) => `<g transform="translate(${x},${y})" stroke="${c}" stroke-width="5" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const an = i * Math.PI / 6; return `<line x1="${(Math.cos(an) * r * 0.35).toFixed(1)}" y1="${(Math.sin(an) * r * 0.35).toFixed(1)}" x2="${(Math.cos(an) * r).toFixed(1)}" y2="${(Math.sin(an) * r).toFixed(1)}"/>`; }).join("")}</g>`;
      return burst(1000, 230, 90, a) + burst(1230, 160, 70, "#ff8fa3") + burst(1350, 300, 60, "#9fd3ff") + chalet(980, 612, 0.85) + chalet(1180, 612, 0.85) + sapin(1340, 616, 0.8, "#25583f");
    }
    case "noel":
      return sapin(1010, 600, 1.15, "#2e6b4f") + chalet(1180, 612, 1) + sapin(1330, 616, 0.85, "#25583f") + sapin(900, 622, 0.7, "#3a7a5c");
    case "solidarite":
      return `<g transform="translate(1150,600)"><path d="M0,-40 C-30,-120 -170,-120 -170,-10 C-170,70 -60,120 0,180 C60,120 170,70 170,-10 C170,-120 30,-120 0,-40 Z" transform="translate(0,-230) scale(1)" fill="${a}"/><path d="M-120,-150 L120,-150" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".0"/></g>
        <g transform="translate(980,612)"><rect x="-45" y="-80" width="90" height="80" fill="#f4efe6"/><polygon points="-60,-78 0,-130 60,-78" fill="#b9573c"/><rect x="-12" y="-45" width="24" height="45" fill="#6b4a33"/></g>
        <g transform="translate(1330,620)"><rect x="-40" y="-70" width="80" height="70" fill="#f4efe6"/><polygon points="-54,-68 0,-112 54,-68" fill="#b9573c"/><rect x="-10" y="-38" width="20" height="38" fill="#6b4a33"/></g>`;
    case "train":
      return `<g transform="translate(0,604)"><rect x="560" y="0" width="880" height="8" fill="#4a4a4a"/>${Array.from({ length: 22 }, (_, i) => `<rect x="${570 + i * 40}" y="8" width="18" height="6" fill="#6b5a48"/>`).join("")}
        <g transform="translate(760,-2)"><rect x="0" y="-96" width="250" height="92" rx="18" fill="#f4f6f8"/><rect x="0" y="-52" width="250" height="14" fill="${a}"/>${[20, 80, 140, 200].map((x) => `<rect x="${x}" y="-84" width="38" height="26" rx="4" fill="#2c4a63"/>`).join("")}<circle cx="45" cy="-2" r="12" fill="#333"/><circle cx="205" cy="-2" r="12" fill="#333"/>
          <rect x="262" y="-96" width="250" height="92" rx="18" fill="#f4f6f8"/><rect x="262" y="-52" width="250" height="14" fill="${a}"/>${[282, 342, 402, 462].map((x) => `<rect x="${x}" y="-84" width="38" height="26" rx="4" fill="#2c4a63"/>`).join("")}<circle cx="307" cy="-2" r="12" fill="#333"/><circle cx="467" cy="-2" r="12" fill="#333"/></g>
        <g transform="translate(620,0)"><rect x="-10" y="-150" width="8" height="150" fill="#3b3b3b"/><rect x="-40" y="-170" width="68" height="34" rx="6" fill="#1f5b8a"/><circle cx="-6" cy="-153" r="10" fill="#fff"/></g></g>`;
    case "concert":
      return `<g transform="translate(1120,612)"><rect x="-90" y="-170" width="180" height="170" fill="#d9cdb8"/><polygon points="-110,-165 0,-250 110,-165" fill="#7a5a48"/><rect x="-26" y="-360" width="52" height="120" fill="#d9cdb8"/><polygon points="-36,-355 0,-430 36,-355" fill="#7a5a48"/><path d="M-30,0 L-30,-70 A30,30 0 0 1 30,-70 L30,0 Z" fill="#4a3428"/><circle cx="0" cy="-300" r="14" fill="${a}"/></g>
        <g fill="${a}"><g transform="translate(900,330) rotate(-12)"><ellipse cx="0" cy="0" rx="22" ry="16"/><rect x="18" y="-90" width="6" height="90"/></g><g transform="translate(1330,280) rotate(10)"><ellipse cx="0" cy="0" rx="20" ry="14"/><ellipse cx="60" cy="-14" rx="20" ry="14"/><rect x="16" y="-90" width="6" height="90"/><rect x="76" y="-104" width="6" height="90"/><rect x="16" y="-104" width="66" height="14"/></g></g>`;
    case "spectacle":
      return `<g transform="translate(1130,610)"><rect x="-230" y="-260" width="460" height="260" fill="#5a1f2e"/><path d="M-230,-260 Q-150,-120 -230,0 Z" fill="#9b2f45"/><path d="M230,-260 Q150,-120 230,0 Z" fill="#9b2f45"/><ellipse cx="0" cy="0" rx="200" ry="18" fill="#2a0f17"/><circle cx="0" cy="-120" r="48" fill="${a}" opacity=".9"/></g>`;
    case "sport":
      return `<g transform="translate(1130,600)" stroke="#fff" stroke-width="10" fill="none"><circle cx="0" cy="-150" r="120" fill="${a}" stroke="none"/><path d="M-60,-150 L60,-150 M0,-210 L0,-90" /></g>`;
    case "brocante":
      return `<g transform="translate(1120,612)"><rect x="-200" y="-120" width="400" height="16" fill="#7a4a2a"/><rect x="-190" y="-104" width="10" height="104" fill="#7a4a2a"/><rect x="180" y="-104" width="10" height="104" fill="#7a4a2a"/><polygon points="-220,-260 220,-260 200,-180 -200,-180" fill="${a}"/><rect x="-150" y="-180" width="90" height="60" fill="#e9d3a8"/><circle cx="20" cy="-150" r="30" fill="#4f7a8a"/><rect x="80" y="-200" width="60" height="80" fill="#c99b52"/></g>`;
    default:
      return `<g transform="translate(1140,612)"><rect x="-90" y="-120" width="180" height="120" fill="#f4efe6"/><polygon points="-110,-118 0,-200 110,-118" fill="${a}"/><rect x="-20" y="-70" width="40" height="70" fill="#6b4a33"/></g>`;
  }
}

const base = (theme) => (theme || "").split("-")[0];
function scene(theme, portrait, faq) {
  const t = THEMES[base(theme)] || THEMES.nature;
  return `<svg class="scene" viewBox="0 0 1440 745" preserveAspectRatio="${portrait ? "xMaxYMax" : "xMidYMax"} slice" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset="1" stop-color="${t.sky[1]}"/></linearGradient></defs>
    ${portrait ? "" : `<rect width="1440" height="745" fill="url(#sky)"/>`}${t.stars ? stars(70, theme.length * 13) : `<circle cx="1260" cy="130" r="70" fill="#fff" opacity=".35"/>`}
    <path d="M0,520 C240,450 480,470 760,520 C1020,566 1220,500 1440,470 L1440,745 L0,745 Z" fill="${t.hills[2]}"/>
    <path d="M0,590 C300,540 560,560 860,600 C1100,630 1280,590 1440,570 L1440,745 L0,745 Z" fill="${t.hills[1]}"/>
    ${faq ? "" : motif(theme, t)}
    <path d="M0,650 C320,610 640,630 900,660 C1160,690 1300,660 1440,645 L1440,745 L0,745 Z" fill="${t.hills[0]}"/>
  </svg>`;
}

function page(spec, fmt) {
  const t = THEMES[base(spec.theme)] || THEMES.nature;
  const { w, h, mode } = fmt;
  const dark = ["noel", "concert", "spectacle"].includes(base(spec.theme));
  const panel = dark ? "rgba(10,16,30,.0)" : "rgba(255,255,255,.0)";
  const titre = mode === "faq" ? "Questions fréquentes" : spec.titre_court;
  const eyebrow = mode === "faq" ? spec.titre_court : mode === "vignette" ? String(spec.ville).split(" · ")[0] : spec.ville;
  const sizes = {
    paysage: { pad: 72, eb: 26, t: 76, st: 30, d: 28, maxw: 760 },
    faq: { pad: 72, eb: 26, t: 76, st: 30, d: 28, maxw: 760 },
    portrait: { pad: 56, eb: 26, t: 72, st: 28, d: 26, maxw: 640 },
    vignette: { pad: 18, eb: 13, t: 24, st: 0, d: 12, maxw: 230 },
  }[mode];
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{margin:0;box-sizing:border-box}
    html,body{width:${w}px;height:${h}px;overflow:hidden;font-family:"Inter","DejaVu Sans",sans-serif;color:${t.ink}}
    .scene{position:absolute;left:0;bottom:0;width:100%;height:${mode === "portrait" ? "62%" : "100%"}}
    .bg{position:absolute;inset:0;background:linear-gradient(${t.sky[0]},${t.sky[1]})}
    .txt{position:absolute;left:${sizes.pad}px;top:${mode === "vignette" ? sizes.pad : mode === "portrait" ? 80 : 84}px;max-width:${sizes.maxw}px;display:flex;flex-direction:column;gap:${mode === "vignette" ? 6 : 18}px;background:${panel}}
    .eb{font:600 ${sizes.eb}px "Inter","DejaVu Sans",sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
    h1{font:800 ${sizes.t}px/1.02 "Inter Display","Inter","DejaVu Sans",sans-serif;letter-spacing:-.02em}
    .st{font:500 ${sizes.st}px/1.25 "Inter","DejaVu Sans",sans-serif;opacity:.9}
    .date{align-self:flex-start;font:700 ${sizes.d}px "Inter","DejaVu Sans",sans-serif;background:${t.accent};color:${dark ? "#1b1b1b" : "#fff"};padding:${mode === "vignette" ? "3px 8px" : "10px 20px"};border-radius:${mode === "vignette" ? 6 : 12}px}
    .q{position:absolute;right:170px;top:70px;font:800 420px/1 "Inter Display","Inter",sans-serif;color:${t.accent};opacity:.95}
    .shade{position:absolute;inset:0;background:${dark ? "linear-gradient(90deg,rgba(0,0,0,.25),rgba(0,0,0,0) 60%)" : "linear-gradient(90deg,rgba(255,255,255,.35),rgba(255,255,255,0) 60%)"}}
  </style></head><body>
    <div class="bg"></div>${scene(spec.theme, mode === "portrait", mode === "faq")}<div class="shade"></div>
    ${mode === "faq" ? `<div class="q">?</div>` : ""}
    <div class="txt">
      <div class="eb">${esc(eyebrow)}</div>
      <h1>${esc(titre)}</h1>
      ${mode !== "vignette" && mode !== "faq" && spec.sous_titre ? `<div class="st">${esc(spec.sous_titre)}</div>` : ""}
      ${mode === "faq" ? `<div class="st">Dates, lieux, accès : l'essentiel en quelques réponses</div>` : ""}
      ${spec.date_label && mode !== "faq" ? `<div class="date">${esc(spec.date_label)}</div>` : ""}
    </div></body></html>`;
}

export async function generer(specs, outDir) {
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const out = [];
  for (const spec of specs) {
    for (const [nom, fmt] of Object.entries(FORMATS)) {
      const ctx = await browser.newContext({ viewport: { width: fmt.w, height: fmt.h }, deviceScaleFactor: 1 });
      const p = await ctx.newPage();
      await p.setContent(page(spec, fmt), { waitUntil: "load" });
      const file = join(outDir, `${spec.slug}__${nom}_${fmt.w}x${fmt.h}.jpg`);
      await p.screenshot({ path: file, type: "jpeg", quality: 88 });
      await ctx.close();
      out.push({ slug: spec.slug, usage: nom, file, w: fmt.w, h: fmt.h });
    }
  }
  await browser.close();
  return out;
}

if (process.argv[2]) {
  const specs = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const res = await generer(specs, process.argv[3] || "visuels");
  console.log(JSON.stringify(res, null, 1));
}
