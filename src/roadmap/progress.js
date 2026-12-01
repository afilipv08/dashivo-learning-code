/* Progresul roadmap-ului Data Engineer: status per pas + bifă per sub-skill + notițe.
   Stare locală (localStorage), versionată, cu export/import JSON pentru backup sau commit în GitHub. */
function createRoadmapProgress(roadmap, getStorage = () => window.localStorage) {
  const key = 'dashivo-de-roadmap-v1';
  const STATUSES = ['todo', 'progress', 'done'];
  const steps = roadmap.steps;
  const byId = new Map(steps.map(s => [s.id, s]));
  let state = seed();
  let warning = null;

  function today() { return new Date().toISOString().slice(0, 10); }
  function seed() {
    const out = { version: 1, startDate: null, updated: null, steps: {} };
    for (const s of steps) {
      const done = s.notionStatus === 'done';
      out.steps[s.id] = { status: STATUSES.includes(s.notionStatus) ? s.notionStatus : 'todo', items: s.skills.map(() => done), notes: '', startedAt: null, doneAt: null };
    }
    return out;
  }
  function sanitize(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data) || data.version !== 1 || typeof data.steps !== 'object' || !data.steps) throw new Error('Format nevalid');
    const next = seed();
    if (typeof data.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.startDate)) next.startDate = data.startDate;
    if (typeof data.updated === 'string') next.updated = data.updated;
    for (const [id, saved] of Object.entries(data.steps)) {
      const step = byId.get(id);
      if (!step || !saved || typeof saved !== 'object') continue;
      const cur = next.steps[id];
      if (STATUSES.includes(saved.status)) cur.status = saved.status;
      if (Array.isArray(saved.items)) cur.items = step.skills.map((_, i) => saved.items[i] === true);
      if (typeof saved.notes === 'string') cur.notes = saved.notes.slice(0, 5000);
      for (const k of ['startedAt', 'doneAt']) if (typeof saved[k] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved[k])) cur[k] = saved[k];
    }
    return next;
  }
  function load() {
    let raw;
    try { raw = getStorage().getItem(key); } catch { warning = 'session'; return; }
    if (raw === null) { state = seed(); warning = null; return; }
    try { state = sanitize(JSON.parse(raw)); warning = null; }
    catch { state = seed(); warning = 'invalid'; }
  }
  function save() {
    state.updated = new Date().toISOString();
    try { getStorage().setItem(key, JSON.stringify(state)); warning = null; } catch { warning = 'session'; }
  }
  function get(id) { return state.steps[id]; }
  function touch(cur, status) {
    if (status !== 'todo' && !cur.startedAt) cur.startedAt = today();
    if (status === 'done') cur.doneAt = cur.doneAt || today(); else cur.doneAt = null;
  }
  function setStatus(id, status) {
    const cur = get(id);
    if (!cur || !STATUSES.includes(status)) return false;
    cur.status = status;
    if (status === 'done') cur.items = cur.items.map(() => true);
    touch(cur, status); save(); return true;
  }
  function setItem(id, index, value) {
    const cur = get(id);
    if (!cur || typeof value !== 'boolean' || index < 0 || index >= cur.items.length) return false;
    cur.items[index] = value;
    const all = cur.items.every(Boolean), any = cur.items.some(Boolean);
    if (all && cur.items.length) cur.status = 'done';
    else if (cur.status === 'done' || (any && cur.status === 'todo')) cur.status = 'progress';
    touch(cur, cur.status); save(); return true;
  }
  function setNotes(id, text) { const cur = get(id); if (!cur) return false; cur.notes = String(text).slice(0, 5000); save(); return true; }
  function setStartDate(value) {
    if (value !== null && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    state.startDate = value; save(); return true;
  }
  function fraction(id) {
    const cur = get(id);
    if (cur.status === 'done') return 1;
    return cur.items.length ? cur.items.filter(Boolean).length / cur.items.length : 0;
  }
  function stats(filter = () => true) {
    const list = steps.filter(filter);
    const count = st => list.filter(s => get(s.id).status === st).length;
    const itemsTotal = list.reduce((n, s) => n + s.skills.length, 0);
    const itemsDone = list.reduce((n, s) => n + get(s.id).items.filter(Boolean).length, 0);
    const weeksTotal = list.reduce((n, s) => n + s.weeks, 0);
    const weeksLeft = list.reduce((n, s) => n + s.weeks * (1 - fraction(s.id)), 0);
    return { steps: list.length, done: count('done'), progress: count('progress'), todo: count('todo'), itemsDone, itemsTotal,
      percent: itemsTotal ? Math.round(itemsDone * 100 / itemsTotal) : 0, weeksTotal, weeksLeft: Math.round(weeksLeft * 10) / 10 };
  }
  function schedule(fromDate) {
    const start = new Date((state.startDate && state.startDate > fromDate ? state.startDate : fromDate) + 'T00:00:00');
    let cursor = start.getTime();
    const day = 86400000;
    return steps.map(s => {
      const left = get(s.id).status === 'done' ? 0 : Math.max(s.weeks * (1 - fraction(s.id)), get(s.id).status === 'progress' ? 0.5 : 0);
      const from = cursor; cursor += Math.round(left * 7) * day;
      return { id: s.id, weeksLeft: Math.round(left * 10) / 10, from: new Date(from).toISOString().slice(0, 10), to: new Date(cursor).toISOString().slice(0, 10) };
    });
  }
  function exportJSON() { return JSON.stringify({ roadmap: roadmap.id, exported: new Date().toISOString(), ...state }, null, 2); }
  function importJSON(text) { state = sanitize(JSON.parse(text)); save(); return true; }
  function reset() { state = seed(); save(); }

  load();
  return { key, STATUSES, load, get, setStatus, setItem, setNotes, setStartDate, fraction, stats, schedule, exportJSON, importJSON, reset,
    startDate: () => state.startDate, updated: () => state.updated, warning: () => warning };
}
