import { readFile } from 'node:fs/promises';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

export const PANDAS = '01_Pandas_Data_Science/Curs_Complet_Pandas_Data_Science_16_Capitole';
export const CORMEN = '02_Introduction to Algorithms_Thomas H. Cormen/Cormen_100_lectii_website';
export const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const renderMarkdown = text => sanitizeHtml(marked.parse(text), {
  allowedTags: [...sanitizeHtml.defaults.allowedTags, 'h1', 'h2', 'details', 'summary'],
  allowedAttributes: { a: ['href', 'title'], code: ['class'], th: ['align'], td: ['align'] },
  allowedSchemes: ['https', 'http', 'mailto'],
});
export function searchable(html) {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} });
}
export function splitPandas(markdown) {
  const starts = [...markdown.matchAll(/^# Capitolul (\d{2}) — (.+)$/gm)];
  if (starts.length !== 16) throw new Error(`Pandas: expected 16 chapters, found ${starts.length}`);
  const make = (id, title, source, part) => {
    let headingCount = 0;
    const html = renderMarkdown(source).replace(/<h1>([\s\S]*?)<\/h1>/g, (heading, content) => ++headingCount === 1 ? heading : `<h2>${content}</h2>`);
    return { id, title, part, html, text: searchable(html), source, countsForProgress: id !== 'introducere' };
  };
  return [make('introducere', 'Introducere și pregătirea mediului', markdown.slice(0, starts[0].index), 'Pregătire'),
    ...starts.map((match, i) => make(`capitol-${match[1]}`, `${match[1]} — ${match[2]}`,
      markdown.slice(match.index, starts[i + 1]?.index ?? markdown.length), 'Curs complet'))];
}
export function algorithmsLessons(data) {
  if (data.lessons?.length !== 100) throw new Error('Cormen: expected 100 lessons');
  if (new Set(data.lessons.map(l => l.id)).size !== 100) throw new Error('Cormen: duplicate lesson IDs');
  return data.lessons.map(l => {
    for (const key of ['id', 'title', 'part', 'theory', 'example', 'application']) {
      if (l[key] === undefined) throw new Error(`Cormen: missing ${key}`);
    }
    const html = `<h1>${escapeHtml(l.title)}</h1><h2>Teorie</h2><p>${escapeHtml(l.theory)}</p><h2>Exemplu</h2><pre><code>${escapeHtml(l.example)}</code></pre><h2>Aplicație</h2><p>${escapeHtml(l.application)}</p>`;
    return { id: `lectia-${l.id}`, title: `${String(l.id).padStart(2, '0')} — ${l.title}`, part: l.part, html, text: searchable(html), countsForProgress: true };
  });
}
export async function loadPaths(root) {
  const manifest = JSON.parse(await readFile(new URL('content/paths/manifest.json', root), 'utf8'));
  const expected = ['data-science-engineer', 'data-engineer'];
  if (JSON.stringify(manifest.items.map(item => item.id)) !== JSON.stringify(expected)) throw new Error('Expected the two named career paths');
  return Promise.all(manifest.items.map(async item => {
    if (item.document !== `${item.id}.md`) throw new Error('Invalid path document');
    const markdown = await readFile(new URL(`content/paths/${item.document}`, root), 'utf8');
    const html = renderMarkdown(markdown);
    return { ...item, reviewed: manifest.reviewed, part: 'Path · Roluri și carieră', html, text: searchable(html) };
  }));
}

export async function loadCourses(root) {
  const markdown = await readFile(new URL(`${PANDAS}.md`, root), 'utf8');
  const cormen = JSON.parse(await readFile(new URL(`${CORMEN}/cormen_100_lectii.json`, root), 'utf8'));
  return [
    { id: 'pandas', title: 'Pandas', count: 16, unit: 'capitole', subtitle: 'Data Science · Python', description: 'Teorie, analogii, aplicații, exerciții rezolvate și un proiect final reproductibil.', lessons: splitPandas(markdown).map(({ source, ...lesson }) => lesson) },
    { id: 'algoritmi', title: 'Introduction to Algorithms', count: 100, unit: 'lecții', subtitle: 'Thomas H. Cormen · Algoritmi și structuri de date', description: 'Fundamente, complexitate, sortare, grafuri și programare dinamică, în 100 de lecții.', lessons: algorithmsLessons(cormen) },
  ];
}
