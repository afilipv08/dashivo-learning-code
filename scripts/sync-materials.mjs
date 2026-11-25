import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { PANDAS, CORMEN, escapeHtml } from './content.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const write = (path, content) => writeFile(new URL(path, root), content);
const mode = process.argv[2] || 'all';
if (!['all', 'algorithms', 'pandas'].includes(mode)) throw new Error('Expected all, algorithms or pandas');

if (mode !== 'pandas') {
  const data = JSON.parse(await read(`${CORMEN}/cormen_100_lectii.json`));
  if (data.lessons.length !== 100) throw new Error('Expected 100 lessons');
  let markdown = '# Cormen — Fundamentele algoritmilor\n\n';
  markdown += 'Sinteză originală în română, nu traducere sau reproducere a manualului. Pentru cititori care cunosc Python de bază. Fiecare exemplu se execută separat în Python 3 și include verificări și rezultate așteptate.\n\n';
  let previousPart = '';
  for (const lesson of data.lessons) {
    if (lesson.part !== previousPart) { markdown += `# ${lesson.part}\n\n`; previousPart = lesson.part; }
    markdown += `## Pagina ${lesson.id}. ${lesson.title}\n\n${lesson.theory}\n\n### Exemplu Python\n\n\`\`\`python\n${lesson.example.trim()}\n\`\`\`\n\n### Aplicație și limite\n\n${lesson.application}\n\n`;
  }
  await write(`${CORMEN}/cormen_100_lectii.md`, markdown.trimEnd() + '\n');
  let html = await read(`${CORMEN}/index.html`);
  let count = 0;
  html = html.replace(/<article id="p(\d+)">[\s\S]*?<\/article>/g, (_match, id) => {
    const lesson = data.lessons.find(lesson => String(lesson.id) === id);
    if (!lesson) throw new Error(`Missing lesson ${id}`);
    count++;
    return `<article id="p${lesson.id}"><div class="eyebrow">LECȚIA ${String(lesson.id).padStart(2, '0')} / 100 · ${escapeHtml(lesson.part)}</div><h2>${escapeHtml(lesson.title)}</h2><p>${escapeHtml(lesson.theory)}</p><div class="detail"><strong>Exemplu Python</strong><pre><code>${escapeHtml(lesson.example)}</code></pre></div><div class="detail"><strong>Aplicație și limite</strong><p>${escapeHtml(lesson.application)}</p></div></article>`;
  });
  if (count !== 100) throw new Error(`Expected 100 articles, replaced ${count}`);
  html = html.replace(/<style id="example-code">[\s\S]*?<\/style>/, '');
  html = html.replace('</head>', '<style id="example-code">.detail pre{overflow:auto;white-space:pre;line-height:1.7;font-size:13px}.detail code{font-family:ui-monospace,monospace}</style></head>');
  await write(`${CORMEN}/index.html`, html);
  console.log('Synchronized Cormen Markdown and standalone HTML from 100 JSON lessons.');
}

if (mode !== 'algorithms') {
  const markdown = await read(`${PANDAS}.md`);
  const previous = JSON.parse(await read(`${PANDAS}.ipynb`));
  const blocks = [...markdown.matchAll(/^```python\s*\n([\s\S]*?)^```[^\S\n]*(?:\n|$)/gm)];
  const cells = [];
  const addCell = (cell_type, source) => {
    if (!source.trim()) return;
    const id = createHash('sha256').update(`${cell_type}:${cells.length}:${source}`).digest('hex').slice(0, 12);
    const cell = { cell_type, id, metadata: {}, source: source.split(/(?<=\n)/) };
    if (cell_type === 'code') Object.assign(cell, { execution_count: null, outputs: [] });
    cells.push(cell);
  };
  let cursor = 0;
  for (const block of blocks) {
    addCell('markdown', markdown.slice(cursor, block.index));
    addCell('code', block[1].trimEnd());
    cursor = block.index + block[0].length;
  }
  addCell('markdown', markdown.slice(cursor));
  const notebook = { ...previous, cells, nbformat: 4, nbformat_minor: 5 };
  await write(`${PANDAS}.ipynb`, JSON.stringify(notebook, null, 1) + '\n');
  console.log(`Synchronized Pandas notebook: ${cells.length} cells, ${blocks.length} executable Python cells; outputs cleared.`);
}
