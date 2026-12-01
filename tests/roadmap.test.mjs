import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Script, createContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const roadmap = JSON.parse(await readFile(new URL('content/roadmap/data-engineer.json', root), 'utf8'));
const source = await readFile(new URL('src/roadmap/progress.js', root), 'utf8');

function fresh() {
  const store = new Map();
  const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const ctx = createContext({ JSON, Date, Math, Object, Array, Number, String, Set, Map, console });
  new Script(source + '\nthis.createRoadmapProgress = createRoadmapProgress;').runInContext(ctx);
  return ctx.createRoadmapProgress(roadmap, () => storage);
}

test('roadmap data matches the Notion structure', () => {
  assert.equal(roadmap.phases.length, 3);
  assert.equal(roadmap.steps.length, 19);
  assert.equal(new Set(roadmap.steps.map(s => s.id)).size, 19);
  assert.equal(roadmap.steps.reduce((n, s) => n + s.skills.length, 0), 79);
  for (const s of roadmap.steps) assert.ok(roadmap.phases.some(p => p.id === s.phase), s.id);
});

test('progress starts from Notion statuses and updates automatically', () => {
  const p = fresh();
  let st = p.stats();
  assert.equal(st.done, 3);
  assert.equal(st.progress, 4);
  const linkedin = roadmap.steps.find(s => s.id === 'linkedin');
  p.setItem('linkedin', 0, true);
  assert.equal(p.get('linkedin').status, 'progress');
  linkedin.skills.forEach((_, i) => p.setItem('linkedin', i, true));
  assert.equal(p.get('linkedin').status, 'done');
  p.setItem('linkedin', 0, false);
  assert.equal(p.get('linkedin').status, 'progress');
});

test('export and import round-trip, reset restores Notion state', () => {
  const p = fresh();
  p.setStatus('kafka', 'done');
  const json = p.exportJSON();
  const q = fresh();
  q.importJSON(json);
  assert.equal(q.get('kafka').status, 'done');
  q.reset();
  assert.equal(q.get('kafka').status, 'todo');
  assert.throws(() => q.importJSON('{"version":99}'));
});
