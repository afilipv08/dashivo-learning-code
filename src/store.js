// Saved progress and every calculation. Progress is weighted by hours:
// a 120 h chapter moves the bar more than a 5 h one.
const KEY = 'dashivo-roadmaps-v1';
const PKEY = 'dashivo-plan-v1';
const LABEL = { todo: 'De făcut', progress: 'În lucru', done: 'Gata' };
const DAY = 864e5;
let storageFailed = false;
const load = (key, base) => {
  try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === 'object' ? { ...base, ...v } : base; } catch { storageFailed = true; return base; }
};
const saved = load(KEY, {});
const plan = load(PKEY, { checks: {}, start: {}, base: {}, hours: {}, rhythm: {}, doneOn: {}, skipped: {}, log: {}, last: null });
const persist = () => {
  try { localStorage.setItem(KEY, JSON.stringify(saved)); localStorage.setItem(PKEY, JSON.stringify(plan)); } catch { storageFailed = true; }
};

for (const r of ROADMAPS) {
  r.phases.forEach((p, i) => p.steps.forEach((s) => {
    s.id = `${r.id}/${i}/${s.name}`;
    (s.sub || []).forEach((c) => { c.id = `${s.id}/${c.name}`; c.group = s.name; });
  }));
  r.leaves = r.phases.flatMap((p) => p.steps.flatMap((s) => (s.sub || [s]).map((x) => Object.assign(x, { rid: r.id, phase: p }))));
  r.leaves.forEach((s, n) => { s.n = n; });
  r.job = CONTENT.jobs[r.id];
}
const leaves = (r, phases) => (phases ? r.leaves.filter((s) => phases.includes(s.phase)) : r.leaves);
const chapter = (s) => CONTENT.chapters[s.rid].steps[s.name] || {};
const topic = (t) => CONTENT.topics[t] || [];

const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
const fmt = (ms) => new Date(ms).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const monthFmt = (ms) => new Date(ms).toLocaleDateString('ro-RO', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const num = (n) => (Math.round(n * 10) / 10).toLocaleString('ro-RO');
const hrs = (n) => `${num(n)} h`;
const pct = (v) => `${(Math.floor(v * 10) / 10).toLocaleString('ro-RO')}%`;
const span = (days) => (days >= 60 ? `${Math.round(days / 30.4)} luni` : days >= 14 ? `${Math.round(days / 7)} săptămâni` : `${days} ${days === 1 ? 'zi' : 'zile'}`);

const status = (s) => (LABEL[saved[s.id]] ? saved[s.id] : LABEL[s.status] ? s.status : 'todo');
const skipped = (s) => !!plan.skipped[s.id];
const live = (steps) => steps.filter((s) => !skipped(s));

// Estimated hours per chapter as [learning, practice]; editable on each chapter page.
const HOURS = {
  'data-engineer': { Python: [60, 60], SQL: [40, 60], 'Spark & PySpark': [40, 40], 'Git & GitHub': [10, 15], 'Data Pipelines': [30, 40], 'Data Platform': [30, 30], 'Data Engineering Project': [10, 60], 'Create Your CV': [3, 5], 'Build LinkedIn Profile': [2, 3], 'Build GIT Portfolio': [3, 15], 'Apply for Jobs': [5, 35], 'Cloud Platform: Azure / AWS / GCP': [30, 30], 'CI/CD': [12, 18], 'Apache Kafka': [20, 25], 'Data Architectures': [12, 8], 'Data Processing': [10, 10], 'Data Modeling': [15, 15], 'Data Partitioning': [6, 8], 'Logging and Monitoring': [8, 10] },
  'data-analyst': { Statistics: [25, 20], SQL: [40, 60], Excel: [20, 25], 'Data Visualization': [35, 45], 'Dashboard Project': [8, 35], 'Exploratory Data Analysis (EDA) Project': [8, 30], 'Create Your CV': [3, 5], 'Build LinkedIn Profile': [2, 3], 'Build Portfolios': [3, 20], 'Apply for Jobs': [5, 35], 'Python & Libraries': [50, 60], 'Git & GitHub': [10, 15], 'AI Tools & Assistants': [15, 20], 'Business Domain Knowledge': [10, 15] },
  python: { 'What is Python': [1, 0], 'Setup Your Environment': [1, 1], Comments: [0.5, 0.5], Print: [1, 1], Variables: [2, 2], Input: [1, 1], Loops: [4, 6], Functions: [5, 8], Lists: [3, 4], 'OOP / Classes': [8, 12], 'Basic Testing': [4, 6], 'Calling API': [3, 6], 'Regular Expressions': [3, 5], 'Web Scraping': [4, 8] },
  'ai-engineer': { Python: [50, 60], 'Git & GitHub': [8, 12], 'Prompt Engineering': [10, 15], 'OpenAI API': [10, 20], 'Hugging Face': [15, 25], LangChain: [20, 30], RAG: [20, 30], 'AI Agents': [20, 35], MCP: [12, 18], LLMOps: [15, 25], 'Build AI Portfolio Projects': [5, 60], 'Build LinkedIn Profile': [2, 3], 'Get Certified': [30, 15] },
};
const hoursOf = (s) => plan.hours[s.id] || HOURS[s.rid]?.[s.name] || [3, 4];
const totalHours = (s) => hoursOf(s)[0] + hoursOf(s)[1];
const rhythm = (rid) => ({ h: 1, d: 7, ...plan.rhythm[rid] });
const weekly = (rid) => rhythm(rid).h * rhythm(rid).d;

// A chapter is done when every topic is ticked plus at least one course (any resource if it has no course).
const COURSE = ['YouTube', 'Plătit', 'Carte'];
const GROUPS = [['Cursuri', 'alege cel puțin unul', (l) => COURSE.includes(l.type)], ['Practică și documentație', '', (l) => !COURSE.includes(l.type) && l.type !== 'Certificare'], ['Certificări', '', (l) => l.type === 'Certificare']];
const tKey = (s, t) => `${s.id}|t|${t}`;
const lKey = (s, l) => `${s.id}|l|${l.url}`;
const milestone = (s) => {
  const topics = s.learn || [];
  const links = s.links || [];
  const courses = links.filter((l) => COURSE.includes(l.type));
  const pool = courses.length ? courses : links;
  const need = topics.length ? topics.length + (pool.length ? 1 : 0) : 0;
  const got = topics.filter((t) => plan.checks[tKey(s, t)]).length + (topics.length && pool.some((l) => plan.checks[lKey(s, l)]) ? 1 : 0);
  const any = topics.some((t) => plan.checks[tKey(s, t)]) || links.some((l) => plan.checks[lKey(s, l)]);
  return { need, got, any, complete: need > 0 && got === need, courses: courses.length };
};
const points = (s) => { const m = milestone(s); return { need: m.need, got: status(s) === 'done' ? m.need : m.got }; };
const fraction = (s) => {
  if (status(s) === 'done') return 1;
  const m = milestone(s);
  return m.need ? Math.min(m.got / m.need, 0.9) : status(s) === 'progress' ? 0.1 : 0;
};
const stats = (steps) => {
  const list = live(steps);
  const hours = list.reduce((a, s) => a + totalHours(s), 0);
  const doneH = list.reduce((a, s) => a + totalHours(s) * fraction(s), 0);
  const p = list.map(points);
  return { total: list.length, done: list.filter((s) => status(s) === 'done').length, hours, doneH, left: hours - doneH, percent: hours ? (doneH * 100) / hours : 0, got: p.reduce((a, x) => a + x.got, 0), need: p.reduce((a, x) => a + x.need, 0) };
};
const nextStep = (r) => { const list = live(r.leaves); return list.find((s) => status(s) === 'progress') || list.find((s) => status(s) !== 'done') || null; };

// Two goals per roadmap: [title, phase names, title of the rest].
const CHUNKS = {
  'data-engineer': ['CV și angajare', ['Core Skills', 'Get Hired'], 'Expert'],
  'data-analyst': ['CV și angajare', ['Core Skills', 'Analytic Projects', 'Get Hired'], 'Expert'],
  'ai-engineer': ['CV și angajare', ['Foundations', 'LLM Model Interaction', 'Build and Run AI Systems', 'Career'], 'Expert'],
  python: ['Nivel intermediar', ['Beginner Level', 'Intermediate Level'], 'Expert'],
};
const goals = (r) => {
  const [first, names, second] = CHUNKS[r.id];
  return [[first, r.phases.filter((p) => names.includes(p.name))], [second, r.phases.filter((p) => !names.includes(p.name))]]
    .map(([title, phases]) => ({ title, phases, steps: live(leaves(r, phases)) })).filter((g) => g.steps.length);
};

// Plan (start date + what was known then) vs forecast (real pace once there are 2 weeks of data).
const timeline = (r) => {
  const all = live(r.leaves);
  const now = today();
  const perWeek = weekly(r.id);
  const startIso = plan.start[r.id];
  const start = startIso ? Date.parse(startIso) : now;
  const base = startIso ? plan.base[r.id] || {} : Object.fromEntries(all.map((s) => [s.id, fraction(s)]));
  const planH = all.reduce((a, s) => a + totalHours(s) * (1 - (base[s.id] || 0)), 0);
  const earned = Math.min(all.reduce((a, s) => a + totalHours(s) * Math.max(0, fraction(s) - (base[s.id] || 0)), 0), planH);
  const left = all.reduce((a, s) => a + totalHours(s) * (1 - fraction(s)), 0);
  const elapsed = Math.max(0, (now - start) / (7 * DAY));
  const measured = elapsed >= 2 && earned > 0;
  const pace = measured ? earned / elapsed : perWeek;
  const from = Math.max(now, start);
  const at = {};
  let p = start;
  let f = from;
  for (const s of all) {
    const p0 = p;
    const f0 = f;
    const rest = totalHours(s) * (1 - fraction(s));
    p += ((totalHours(s) * (1 - (base[s.id] || 0))) / perWeek) * 7 * DAY;
    f += (rest / pace) * 7 * DAY;
    at[s.id] = { plan: [p0, p], fc: [f0, f], left: rest };
  }
  const plannedEnd = start + (planH / perWeek) * 7 * DAY;
  const forecastEnd = left ? from + (left / pace) * 7 * DAY : now;
  return { started: !!startIso, start, from, now, base, planH, earned, left, elapsed, measured, pace, perWeek, at, plannedEnd, forecastEnd,
    delta: Math.round((forecastEnd - plannedEnd) / DAY), expected: planH ? Math.min(elapsed * perWeek, planH) / planH : 1, actual: planH ? earned / planH : 1 };
};

const setStart = (r, value) => {
  if (!value) { delete plan.start[r.id]; delete plan.base[r.id]; } else {
    plan.start[r.id] = value;
    plan.base[r.id] = Object.fromEntries(r.leaves.map((s) => [s.id, fraction(s)]));
  }
  persist();
};
const setStatus = (s, value) => {
  saved[s.id] = value;
  if (value === 'done') plan.doneOn[s.id] = plan.doneOn[s.id] || iso(today()); else delete plan.doneOn[s.id];
};
const check = (s, key, on) => {
  const was = milestone(s).complete;
  if (on) plan.checks[key] = 1; else delete plan.checks[key];
  const m = milestone(s);
  if (m.complete) setStatus(s, 'done');
  else if (was) setStatus(s, m.any ? 'progress' : 'todo');
  else if (on && status(s) === 'todo') setStatus(s, 'progress');
  persist();
};
// One snapshot of finished hours per day: feeds the "progress over time" and weekly charts.
const logProgress = (r) => {
  const log = plan.log[r.id] || (plan.log[r.id] = {});
  const day = iso(today());
  const v = Math.round(stats(r.leaves).doneH * 10) / 10;
  if (log[day] === v) return;
  log[day] = v;
  const keys = Object.keys(log).sort();
  keys.slice(0, Math.max(0, keys.length - 400)).forEach((k) => delete log[k]);
  persist();
};
