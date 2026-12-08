// Générateur des visuels de la gazette, au design system Guy Hoquet Villepreux.
// Règles appliquées : fond bleu nuit #0f0a30, texte blanc, UN seul accent bleu vif #006fff (la date,
// ou le « ? » des images FAQ), titres en Montserrat Bold capitales (Guy Hoquet Sans indisponible),
// textes en Montserrat, signature de l'agence en haut à droite, petite. Aucune autre couleur.
// Usage : node visuels.mjs <specs.json> <dossier_sortie>
// specs.json = [{ "slug": "...", "ville": "Villepreux", "titre_court": "Téléthon", "sous_titre": "Gymnase Alain-Mimoun",
//                 "date_label": "4 – 6 décembre 2026",
//                 "theme": "noel|concert|spectacle|solidarite|train|sport|brocante|marche|nature|maison|expo" }]
// Logo officiel (facultatif) : fichier logo-blanc.png (ou .svg, fond transparent) posé à côté de ce script,
// ou variable d'environnement VISUEL_LOGO = chemin du fichier.
// Sans logo, la signature « GUY HOQUET VILLEPREUX » est écrite en texte.
// Sortie par article : <slug>__visuel-desktop_1440x745.jpg, <slug>__visuel-mobile_750x1000.jpg,
//                      <slug>__vignette_390x252.jpg, <slug>__image-faq-desktop_1440x745.jpg
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ICI = dirname(fileURLToPath(import.meta.url));
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

export const FORMATS = {
  "visuel-desktop": { w: 1440, h: 745, mode: "paysage" },
  "visuel-mobile": { w: 750, h: 1000, mode: "portrait" },
  "vignette": { w: 390, h: 252, mode: "vignette" },
  "image-faq-desktop": { w: 1440, h: 745, mode: "faq" },
};

const NUIT = "#0f0a30", VIF = "#006fff", BLANC = "#ffffff";

// Pictogrammes au trait blanc (viewBox 0 0 400 400), jamais en couleur.
const ICONS = {
  noel: `<path d="M200 46 L122 160 H160 L92 268 H148 L72 352 H328 L252 268 H308 L240 160 H278 Z"/><path d="M182 352 V392 H218 V352"/><path d="M200 8 L209 30 L232 31 L214 45 L220 68 L200 55 L180 68 L186 45 L168 31 L191 30 Z"/>`,
  concert: `<circle cx="128" cy="306" r="42"/><circle cx="292" cy="276" r="42"/><path d="M170 306 V92 L334 62 V276"/><path d="M170 132 L334 102"/>`,
  spectacle: `<rect x="40" y="60" width="320" height="290" rx="6"/><path d="M40 60 Q132 120 62 350"/><path d="M360 60 Q268 120 338 350"/><path d="M40 60 Q120 118 200 60 Q280 118 360 60"/><path d="M150 350 Q200 318 250 350"/>`,
  solidarite: `<path d="M200 346 C64 252 34 168 84 112 C132 60 184 82 200 128 C216 82 268 60 316 112 C366 168 336 252 200 346 Z"/><path d="M130 200 H270 M200 130 V270" opacity=".0"/>`,
  train: `<rect x="100" y="54" width="200" height="252" rx="42"/><rect x="130" y="96" width="140" height="84" rx="12"/><circle cx="148" cy="246" r="14"/><circle cx="252" cy="246" r="14"/><path d="M130 306 L74 390 M270 306 L326 390 M96 358 H304"/>`,
  sport: `<path d="M120 58 H280 V140 C280 208 244 240 200 240 C156 240 120 208 120 140 Z"/><path d="M120 88 H78 C78 150 104 174 128 176 M280 88 H322 C322 150 296 174 272 176"/><path d="M200 240 V302 M140 302 H260 V344 H140 Z"/>`,
  brocante: `<path d="M56 146 L102 62 H298 L344 146 Z"/><path d="M56 146 Q79 176 102 146 Q125 176 148 146 Q171 176 194 146 Q217 176 240 146 Q263 176 286 146 Q309 176 332 146"/><path d="M84 236 H316 M104 236 V360 M296 236 V360"/><circle cx="150" cy="208" r="26"/><rect x="214" y="180" width="62" height="56" rx="4"/>`,
  marche: `<path d="M74 176 H326 L294 336 H106 Z"/><path d="M130 176 C130 80 270 80 270 176"/><path d="M150 216 L160 300 M200 216 V300 M250 216 L240 300"/>`,
  nature: `<circle cx="200" cy="148" r="102"/><path d="M200 250 V356 M200 296 L156 262 M200 280 L240 248 M76 356 H324"/>`,
  maison: `<path d="M74 206 L200 94 L326 206"/><path d="M104 182 V346 H296 V182"/><rect x="172" y="262" width="56" height="84" rx="4"/><rect x="122" y="214" width="44" height="40" rx="4"/><rect x="234" y="214" width="44" height="40" rx="4"/><path d="M154 70 Q166 52 154 34 Q142 16 154 -2 M200 46 Q212 28 200 10 M246 70 Q258 52 246 34 Q234 16 246 -2" opacity=".75"/>`,
  expo: `<rect x="66" y="56" width="268" height="214" rx="6"/><path d="M98 240 L170 162 L218 212 L256 176 L304 240 Z"/><circle cx="262" cy="114" r="22"/><path d="M128 270 L96 374 M272 270 L304 374 M200 270 V350"/>`,
};
const ALIAS = { "noel-chateau": "noel", "noel-feu": "noel", culture: "expo", exposition: "expo", habitat: "maison", energie: "maison", fete: "marche" };
const icon = (theme) => ICONS[ALIAS[theme] || theme] || ICONS[(theme || "").split("-")[0]] || ICONS.maison;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const FONTS = /*FONTS*/{};
const fontFaces = Object.entries(FONTS).map(([w, b64]) =>
  `@font-face{font-family:"Montserrat";font-weight:${w};font-style:normal;src:url(data:font/woff2;base64,${b64}) format("woff2")}`).join("");

function logoHtml(size) {
  const p = [process.env.VISUEL_LOGO, join(ICI, "logo-blanc.png"), join(ICI, "logo-blanc.svg")].find((f) => f && existsSync(f));
  if (p) {
    const type = extname(p).toLowerCase() === ".svg" ? "image/svg+xml" : "image/png";
    return `<img class="logo" style="height:${size * 4.4}px" src="data:${type};base64,${readFileSync(p).toString("base64")}" alt="">`;
  }
  return `<div class="sig" style="font-size:${size}px"><b>GUY HOQUET</b> VILLEPREUX</div>`;
}

function page(spec, fmt) {
  const { w, h, mode } = fmt;
  const faq = mode === "faq";
  const S = {
    paysage:  { pad: 80, top: 0, eb: 24, t: 74, st: 30, d: 28, maxw: 700, lines: 3, ic: 430, icR: 130, sig: 20 },
    faq:      { pad: 80, top: 0, eb: 24, t: 74, st: 30, d: 28, maxw: 700, lines: 3, ic: 430, icR: 130, sig: 20 },
    portrait: { pad: 64, top: 128, eb: 24, t: 68, st: 28, d: 26, maxw: 622, lines: 4, ic: 360, icR: 64, sig: 18 },
    vignette: { pad: 20, top: 22, eb: 11, t: 23, st: 0, d: 12, maxw: 250, lines: 3, ic: 118, icR: 16, sig: 0 },
  }[mode];
  const titre = faq ? "Questions fréquentes" : spec.titre_court;
  const eyebrow = faq ? spec.titre_court : String(spec.ville || "").split(" · ")[0];
  const icStyle = mode === "portrait"
    ? `right:${S.icR}px;bottom:${S.icR}px`
    : mode === "vignette" ? `right:${S.icR}px;bottom:${S.icR}px;opacity:.55`
    : `right:${S.icR}px;top:${(h - S.ic) / 2 + 20}px`;
  const halo = mode === "vignette" ? "" : `<div class="halo" style="width:${S.ic * 1.55}px;height:${S.ic * 1.55}px;${mode === "portrait" ? `right:${S.icR - S.ic * .27}px;bottom:${S.icR - S.ic * .27}px` : `right:${S.icR - S.ic * .27}px;top:${(h - S.ic * 1.55) / 2 + 20}px`}"></div>`;
  const visuel = faq
    ? `<div class="q" style="right:${S.icR + 40}px">?</div>`
    : `<svg class="ic" style="width:${S.ic}px;height:${S.ic}px;${icStyle}" viewBox="-10 -20 420 430" fill="none" stroke="${BLANC}" stroke-width="${mode === "vignette" ? 16 : 9}" stroke-linecap="round" stroke-linejoin="round">${icon(spec.theme)}</svg>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${fontFaces}
    *{margin:0;box-sizing:border-box}
    html,body{width:${w}px;height:${h}px;overflow:hidden;background:${NUIT};color:${BLANC};font-family:"Montserrat",sans-serif}
    .halo{position:absolute;border-radius:50%;background:rgba(255,255,255,.045)}
    .ic{position:absolute}
    .q{position:absolute;top:50%;transform:translateY(-46%);font:700 440px/1 "Montserrat",sans-serif;color:${VIF}}
    .sig{position:absolute;top:${mode === "portrait" ? 52 : 44}px;right:${S.pad}px;letter-spacing:.16em;font-weight:400;opacity:.92}
    .sig b{font-weight:700}
    .logo{position:absolute;top:${mode === "portrait" ? 44 : 36}px;right:${S.pad}px}
    .txt{position:absolute;left:${S.pad}px;${S.top ? `top:${S.top}px` : `top:50%;transform:translateY(-44%)`};width:${S.maxw}px;display:flex;flex-direction:column;gap:${mode === "vignette" ? 7 : 22}px}
    .eb{font-weight:600;font-size:${S.eb}px;letter-spacing:.18em;text-transform:uppercase;opacity:.72}
    h1{font-weight:700;font-size:${S.t}px;line-height:1.06;text-transform:uppercase;letter-spacing:.005em}
    .st{font-weight:400;font-size:${S.st}px;line-height:1.3;opacity:.88}
    .date{align-self:flex-start;font-weight:700;font-size:${S.d}px;background:${VIF};color:${BLANC};padding:${mode === "vignette" ? "4px 9px" : "12px 22px"};border-radius:${mode === "vignette" ? 4 : 6}px}
  </style></head><body>
    ${halo}${visuel}
    ${S.sig ? logoHtml(S.sig) : ""}
    <div class="txt">
      <div class="eb">${esc(eyebrow)}</div>
      <h1 data-lines="${S.lines}">${esc(titre)}</h1>
      ${mode !== "vignette" && !faq && spec.sous_titre ? `<div class="st">${esc(spec.sous_titre)}</div>` : ""}
      ${faq ? `<div class="st">Dates, lieux, accès : l'essentiel en quelques réponses</div>` : ""}
      ${spec.date_label && !faq ? `<div class="date">${esc(spec.date_label)}</div>` : ""}
    </div>
    <script>
      document.fonts.ready.then(() => {
        const h = document.querySelector("h1"), box = document.querySelector(".txt");
        const lines = +h.dataset.lines, limit = ${h} - ${mode === "vignette" ? 14 : 56};
        let s = parseFloat(getComputedStyle(h).fontSize);
        const tooBig = () => h.getBoundingClientRect().height > lines * s * 1.06 + 2 || h.scrollWidth > h.clientWidth + 1 || box.getBoundingClientRect().bottom > limit;
        while (tooBig() && s > 10) { s -= 1; h.style.fontSize = s + "px"; }
        document.body.dataset.ready = "1";
      });
    </script></body></html>`;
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
      await p.waitForSelector("body[data-ready]", { timeout: 10000 });
      const file = join(outDir, `${spec.slug}__${nom}_${fmt.w}x${fmt.h}.jpg`);
      await p.screenshot({ path: file, type: "jpeg", quality: 90 });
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
