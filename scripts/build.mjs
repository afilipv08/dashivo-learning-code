import { readFile, writeFile } from 'node:fs/promises';
import { loadCourses, loadPaths, PANDAS } from './content.mjs';

const root = new URL('../', import.meta.url);
const text = path => readFile(new URL(path, root), 'utf8');
const dataUri = async path => 'data:image/png;base64,' + (await readFile(new URL(path, root))).toString('base64');
const [courses, paths, red, white, mark, notebook] = await Promise.all([
  loadCourses(root), loadPaths(root), dataUri('src/dashivo/assets/logo.png'), dataUri('src/dashivo/assets/logo-white.png'),
  dataUri('src/dashivo/assets/mark.png'), readFile(new URL(`${PANDAS}.ipynb`, root)),
]);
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
const css = fontRules.join('\n') + (await Promise.all(['src/dashivo/styles.css', 'src/dashivo/themes.css', 'src/dashivo/shell.css', 'src/app.css'].map(text))).join('\n');
const serialize = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const js = `(() => {\n'use strict';\nconst COURSES = ${serialize(courses)};\nconst PATHS = ${serialize(paths)};\nconst LOGO_SRC = ${serialize(red)};\nconst LOGO_WHITE = ${serialize(white)};\nconst NOTEBOOK_BASE64 = ${serialize(notebook.toString('base64'))};\n${await text('src/ui.js')}\n${await text('src/dashivo/themes.js')}\n${await text('src/progress.js')}\n${await text('src/app.js')}\nApp.boot();\n})();`.replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html>
<html lang="ro" data-theme="dashivo"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Dashivo Learning Code: Pandas și Introduction to Algorithms. Cursuri și trasee de carieră în limba română."><title>Dashivo Learning Code</title><link rel="icon" href="${mark}"><style>${css}</style></head><body>
<a class="skip-link" href="#view">Sari la conținut</a>
<div class="app"><div class="back" id="back"></div><aside class="side" id="side" aria-label="Navigare principală"></aside><div class="main"><header class="top" id="top"></header><main class="page" id="view" tabindex="-1"></main></div></div>
<noscript>Activează JavaScript pentru navigarea prin cursurile Dashivo. Materialele originale sunt disponibile în folderele proiectului.</noscript>
<script>${js}</script></body></html>`;
await writeFile(new URL('index.html', root), html);
console.log(`Built index.html: ${Math.round(Buffer.byteLength(html) / 1024)} KB; 16 chapters + introduction, 100 lessons, ${paths.length} career paths.`);
