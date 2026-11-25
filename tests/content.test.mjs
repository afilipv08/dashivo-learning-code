import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import { algorithmsLessons, escapeHtml, loadCourses, loadPaths, PANDAS, CORMEN, renderMarkdown, splitPandas } from '../scripts/content.mjs';

const root = new URL('../', import.meta.url);

test('Pandas preserves the complete Markdown, in order, without omissions', async () => {
  const markdown = await readFile(new URL(`${PANDAS}.md`, root), 'utf8');
  const lessons = splitPandas(markdown);
  assert.equal(lessons.length, 17);
  assert.equal(lessons.map(l => l.source).join(''), markdown);
  assert.equal(new Set(lessons.map(l => l.id)).size, 17);
  for (const [i, lesson] of lessons.slice(1).entries()) assert.equal(lesson.id, `capitol-${String(i + 1).padStart(2, '0')}`);
});

test('Cormen preserves all source fields for each of the 100 lessons', async () => {
  const data = JSON.parse(await readFile(new URL(`${CORMEN}/cormen_100_lectii.json`, root), 'utf8'));
  const lessons = algorithmsLessons(data);
  assert.equal(lessons.length, 100);
  data.lessons.forEach((source, i) => {
    assert.equal(lessons[i].id, `lectia-${source.id}`);
    for (const key of ['title', 'theory', 'example', 'application']) {
      const expected = String(source[key]).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      assert.ok(lessons[i].html.includes(expected), `${key} missing for lesson ${source.id}`);
    }
  });
});

test('Markdown sanitization blocks scripts, handlers and unsafe links', () => {
  const html = renderMarkdown('<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">\n\n[unsafe](javascript:alert)\n\n**safe**\n\n```python\nprint("ok")\n```');
  assert.doesNotMatch(html, /<script|onerror=|javascript:/i);
  assert.match(html, /<strong>safe<\/strong>/);
  assert.match(html, /language-python/);
});

test('bad source counts and duplicate IDs fail the build', () => {
  assert.throws(() => splitPandas('# Incomplete'), /expected 16/);
  assert.throws(() => algorithmsLessons({ lessons: [] }), /expected 100/);
  assert.throws(() => algorithmsLessons({ lessons: Array(100).fill({ id: 1 }) }), /duplicate/);
});

test('the two courses have stable, unique routes and searchable content', async () => {
  const courses = await loadCourses(root);
  assert.deepEqual(courses.map(c => c.id), ['pandas', 'algoritmi']);
  for (const course of courses) for (const lesson of course.lessons) {
    assert.ok(lesson.title && lesson.text && lesson.html && lesson.part);
    assert.match(lesson.id, /^[a-z0-9-]+$/);
  }
});

test('portable output embeds the exact original notebook and has no runtime dependencies', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  const notebook = await readFile(new URL(`${PANDAS}.ipynb`, root));
  assert.ok(html.includes(notebook.toString('base64')));
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href="https?:/);
  assert.ok(html.startsWith('<!doctype html>'));
  const script = /<script>([\s\S]*)<\/script>/.exec(html)?.[1];
  assert.ok(script);
  assert.doesNotThrow(() => new Script(script));
  assert.match(html, /data:font\/woff2;base64,/);
});

test('algorithm exports include every explanation and runnable example from JSON', async () => {
  const data = JSON.parse(await readFile(new URL(`${CORMEN}/cormen_100_lectii.json`, root), 'utf8'));
  const markdown = await readFile(new URL(`${CORMEN}/cormen_100_lectii.md`, root), 'utf8');
  const html = await readFile(new URL(`${CORMEN}/index.html`, root), 'utf8');
  let previousPart = '';
  for (const lesson of data.lessons) {
    assert.match(lesson.example, /(^|\n)\s*assert\b/);
    const part = lesson.part !== previousPart ? `# ${lesson.part}\n\n` : '';
    const expected = `${part}## Pagina ${lesson.id}. ${lesson.title}\n\n${lesson.theory}\n\n### Exemplu Python\n\n\`\`\`python\n${lesson.example.trim()}\n\`\`\`\n\n### Aplicație și limite\n\n${lesson.application}\n\n`;
    assert.ok(markdown.includes(expected.trimEnd()), `Markdown explanation or example differs in lesson ${lesson.id}`);
    previousPart = lesson.part;
    const article = html.match(new RegExp(`<article id="p${lesson.id}">([\\s\\S]*?)<\\/article>`))?.[1];
    assert.ok(article, `standalone article ${lesson.id} missing`);
    for (const key of ['title', 'theory', 'example', 'application']) assert.ok(article.includes(escapeHtml(lesson[key])), `${key} differs in lesson ${lesson.id}`);
  }
});

test('Pandas notebook code and explanations match the Markdown source', async () => {
  const markdown = await readFile(new URL(`${PANDAS}.md`, root), 'utf8');
  const notebook = JSON.parse(await readFile(new URL(`${PANDAS}.ipynb`, root), 'utf8'));
  const pattern = /^```python\s*\n([\s\S]*?)^```[^\S\n]*(?:\n|$)/gm;
  const blocks = [...markdown.matchAll(pattern)].map(match => match[1].trimEnd());
  assert.deepEqual(notebook.cells.filter(c => c.cell_type === 'code').map(c => c.source.join('').trimEnd()), blocks);
  const prose = markdown.replace(pattern, '').split(/\s+/).filter(Boolean);
  const notebookProse = notebook.cells.filter(c => c.cell_type === 'markdown').map(c => c.source.join('')).join('').split(/\s+/).filter(Boolean);
  assert.deepEqual(notebookProse, prose);
  assert.ok(notebook.cells.filter(c => c.cell_type === 'code').every(c => c.execution_count === null && c.outputs.length === 0));
});

test('Path contains exactly two complete, attributed career guides', async () => {
  const paths = await loadPaths(root);
  assert.deepEqual(paths.map(p => [p.id, p.title]), [['data-science-engineer', 'Data Science Engineer'], ['data-engineer', 'Data Engineer']]);
  for (const path of paths) {
    const markdown = await readFile(new URL(`content/paths/${path.document}`, root), 'utf8');
    assert.ok(markdown.startsWith(`# ${path.title}\n`));
    for (const section of ['Ce face', 'Ce trebuie să știe', 'Cum colaborează', 'Career Path', 'Surse și limite']) assert.ok(markdown.includes(`## ${section}\n`));
    assert.equal([...markdown.matchAll(/^### /gm)].length, 7);
    assert.equal([...markdown.matchAll(/\*\*Treci mai departe când:/g)].length, 7);
    assert.ok(markdown.includes(path.reviewed));
    assert.ok(path.html.includes('<h2>Career Path</h2>'));
    assert.ok(path.text.includes('Python'));
    for (const source of ['https://roadmap.sh/', 'https://github.com/DataTalksClub/', 'https://cloud.google.com/']) assert.ok(path.html.includes(source));
    const links = [...path.html.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
    assert.ok(links.length >= 5);
    assert.ok(links.every(url => url.startsWith('https://') || ['#/pandas', '#/algoritmi'].includes(url)));
    assert.doesNotMatch(path.html, /<script|javascript:/i);
  }
});

test('shared Dashivo design files remain byte-identical to the original reference', async () => {
  const expected = {
    'styles.css': 'ec5bde3bb7b62fab374086b77d3c7b13c1a58524132c01371a25ab45a4702899',
    'themes.css': '20f3de947b1ab395091d78abd867af77d99fe74a90581fe7f92cb0ce0194adf2',
    'themes.js': '866471fa2ea4ae01a6decaa93ca39e83d7b7dff7dfb48afe34f14f06b40a9c8c',
    'shell.css': 'abcbcf50a940670af5478891e9dc696d51330475a243cd0228cc250eb7f6ebc3',
  };
  for (const [file, hash] of Object.entries(expected)) {
    const bytes = await readFile(new URL(`src/dashivo/${file}`, root));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, file);
  }
});
