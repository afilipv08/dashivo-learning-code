import { readFile, writeFile } from 'node:fs/promises';

// Construiește data-engineer-roadmap.html: o singură pagină offline, cu designul Dashivo original,
// din sursa canonică content/roadmap/data-engineer.json (importată din Notion).
const root = new URL('../', import.meta.url);
const text = path => readFile(new URL(path, root), 'utf8');
const dataUri = async path => 'data:image/png;base64,' + (await readFile(new URL(path, root))).toString('base64');

const roadmap = JSON.parse(await text('content/roadmap/data-engineer.json'));
const phaseIds = new Set(roadmap.phases.map(p => p.id));
const ids = new Set();
for (const step of roadmap.steps) {
  if (!/^[a-z0-9-]+$/.test(step.id) || ids.has(step.id)) throw new Error(`ID de pas nevalid sau duplicat: ${step.id}`);
  ids.add(step.id);
  if (!phaseIds.has(step.phase)) throw new Error(`Fază necunoscută pentru ${step.id}`);
  if (!Array.isArray(step.skills) || !step.skills.length) throw new Error(`Pasul ${step.id} nu are sub-skill-uri`);
  if (!(step.weeks > 0)) throw new Error(`Pasul ${step.id} nu are durată`);
  for (const r of step.resources) if (!/^https?:\/\//.test(r.url)) throw new Error(`URL nevalid în ${step.id}: ${r.url}`);
}

const [red, white, mark] = await Promise.all(['logo.png', 'logo-white.png', 'mark.png'].map(f => dataUri(`src/dashivo/assets/${f}`)));
const fontRules = [];
for (const [family, weights] of [['inter', [400, 500, 600, 700, 800]], ['montserrat', [700, 800, 900]]]) {
  for (const weight of weights) {
    const folder = `node_modules/@fontsource/${family}/`;
    const rules = (await text(`${folder}${weight}.css`)).match(/@font-face\s*\{[^}]+\}/g) || [];
    for (const rule of rules.filter(rule => /-latin(?:-ext)?-\d/.test(rule))) {
      const file = /url\(\.\/([^)]*\.woff2)\)/.exec(rule)[1];
      const encoded = (await readFile(new URL(`${folder}${file}`, root))).toString('base64');
      fontRules.push(rule.replace(/src:[^;]+;/, `src: url(data:font/woff2;base64,${encoded}) format('woff2');`));
    }
  }
}
const css = fontRules.join('\n') + (await Promise.all(['src/dashivo/styles.css', 'src/dashivo/themes.css', 'src/dashivo/shell.css', 'src/app.css', 'src/roadmap/roadmap.css'].map(text))).join('\n');
const serialize = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const js = `(() => {\n'use strict';\nconst ROADMAP = ${serialize(roadmap)};\nconst LOGO_SRC = ${serialize(red)};\nconst LOGO_WHITE = ${serialize(white)};\n${await text('src/ui.js')}\n${await text('src/dashivo/themes.js')}\n${await text('src/roadmap/progress.js')}\n${await text('src/roadmap/app.js')}\nApp.boot();\n})();`.replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html>
<html lang="ro" data-theme="dashivo"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Data Engineering Roadmap (Data With Baraa) ca dashboard Dashivo, cu progres bifabil pe fiecare pas."><title>Data Engineer Roadmap · Dashivo</title><link rel="icon" href="${mark}"><style>${css}</style></head><body>
<a class="skip-link" href="#view">Sari la conținut</a>
<div class="app"><div class="back" id="back"></div><aside class="side" id="side" aria-label="Navigare principală"></aside><div class="main"><header class="top" id="top"></header><main class="page" id="view" tabindex="-1"></main></div></div>
<noscript>Activează JavaScript pentru dashboard. Datele roadmap-ului sunt în content/roadmap/data-engineer.json.</noscript>
<script>${js}</script></body></html>`;
await writeFile(new URL('data-engineer-roadmap.html', root), html);
const items = roadmap.steps.reduce((n, s) => n + s.skills.length, 0);
console.log(`Built data-engineer-roadmap.html: ${Math.round(Buffer.byteLength(html) / 1024)} KB; ${roadmap.phases.length} faze, ${roadmap.steps.length} pași, ${items} sub-skill-uri.`);
