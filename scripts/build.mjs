import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

// Builds index.html. Fonts and logos stay separate files so the browser caches them;
// only the subsets a page needs are downloaded (unicode-range).
const root = new URL('../', import.meta.url);
const text = (path) => readFile(new URL(path, root), 'utf8');
const json = async (path) => JSON.parse(await text(path));
const [roadmaps, topics, chapters, jobs] = await Promise.all(['roadmaps', 'topics', 'chapters', 'jobs'].map((n) => json(`content/${n}.json`)));

const fonts = new URL('assets/fonts/', root);
await rm(fonts, { recursive: true, force: true });
await mkdir(fonts, { recursive: true });
const fontRules = [];
for (const [family, weights] of [['inter', [400, 500, 600, 700, 800]], ['montserrat', [800]]]) {
  for (const weight of weights) {
    const folder = `node_modules/@fontsource/${family}/`;
    const rules = (await text(`${folder}${weight}.css`)).match(/@font-face\s*\{[^}]+\}/g) || [];
    for (const rule of rules.filter((r) => /-latin(?:-ext)?-\d/.test(r))) {
      const file = /url\(\.\/files\/([^)]*\.woff2)\)/.exec(rule)[1];
      await copyFile(new URL(`${folder}files/${file}`, root), new URL(file, fonts));
      fontRules.push(rule.replace(/src:[^;]+;/, `src: url(assets/fonts/${file}) format('woff2');`).replace(/font-display:[^;]+;/, 'font-display: swap;'));
    }
  }
}

// Every job skill and chapter must point to a real chapter.
for (const r of roadmaps) {
  const names = new Set(r.phases.flatMap((p) => p.steps.flatMap((s) => (s.sub || [s]).map((x) => x.name))));
  for (const n of names) if (!chapters[r.id]?.steps[n]) throw new Error(`No chapter text: ${r.id} / ${n}`);
  for (const [, list] of jobs[r.id].skills) for (const n of list) if (!names.has(n)) throw new Error(`Unknown chapter in job skills: ${r.id} / ${n}`);
}

const css = fontRules.join('\n') + (await Promise.all(['src/dashivo/styles.css', 'src/dashivo/themes.css', 'src/dashivo/shell.css', 'src/app.css', 'src/dashivo/standard.css'].map(text))).join('\n');
const serialize = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const code = await Promise.all(['src/ui.js', 'src/dashivo/themes.js', 'src/store.js', 'src/charts.js', 'src/app.js'].map(text));
const js = `(() => {\n'use strict';\nconst ROADMAPS = ${serialize(roadmaps)};\nconst CONTENT = ${serialize({ topics, chapters, jobs })};\nconst LOGO_SRC = 'src/dashivo/assets/logo.png';\nconst LOGO_WHITE = 'src/dashivo/assets/logo-white.png';\n${code.join('\n')}\nApp.boot();\n})();`.replace(/<\/script/gi, '<\\/script');
const preload = ['inter-latin-400-normal.woff2', 'inter-latin-600-normal.woff2'].map((f) => `<link rel="preload" href="assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`).join('');
const html = `<!doctype html>
<html lang="ro" data-theme="dashivo"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0f0f12"><meta name="description" content="Dashivo Learning Code: roadmap-urile Data With Baraa, cu progres, plan și descrierea jobului."><title>Learning Code</title><link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTUiIGZpbGw9IiNjODAwMGEiLz48ZyBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iNC41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAyMUwxMSAzMmwxMSAxMU00MiAyMWwxMSAxMS0xMSAxMU0zNiAxNmwtOCAzMiIvPjwvZz48L3N2Zz4=">${preload}<style>${css}</style></head><body>
<a class="skip-link" href="#view">Sari la conținut</a>
<div class="app"><div class="back" id="back"></div><aside class="side" id="side" aria-label="Navigare principală"></aside><div class="main"><header class="top" id="top"></header><main class="page" id="view" tabindex="-1"></main></div></div>
<noscript>Activează JavaScript pentru a vedea roadmap-urile.</noscript>
<script>${js}</script></body></html>`;
await writeFile(new URL('index.html', root), html);
console.log(`Built index.html: ${Math.round(Buffer.byteLength(html) / 1024)} KB; ${roadmaps.length} roadmaps; ${fontRules.length} font files.`);
