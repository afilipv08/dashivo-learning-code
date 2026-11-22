import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { algorithmsLessons, loadCourses, PANDAS, CORMEN, renderMarkdown, splitPandas } from '../scripts/content.mjs';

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
});
