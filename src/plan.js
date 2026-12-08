// Milestone checklist and timeline: planned (start date + what was already known) vs forecast (real pace).
const PKEY = 'dashivo-plan-v1';
let plan = { checks: {}, start: {}, base: {}, hours: {}, rhythm: {}, doneOn: {}, skipped: {} };
try { const v = JSON.parse(localStorage.getItem(PKEY)); if (v && typeof v === 'object') plan = { ...plan, ...v }; } catch { storageFailed = true; }
const savePlan = () => { try { localStorage.setItem(PKEY, JSON.stringify(plan)); } catch { storageFailed = true; } };

const DAY = 864e5;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
const fmt = (ms) => new Date(ms).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const wk = (n) => { const v = Math.round(n * 10) / 10; return `${v.toLocaleString('ro-RO')} ${v === 1 ? 'săptămână' : 'săptămâni'}`; };

// Estimated hours per step as [learning, practice]. Editable in the page.
const HOURS = {
  'data-engineer': { Python: [60, 60], SQL: [40, 60], 'Spark & PySpark': [40, 40], 'Git & GitHub': [10, 15], 'Data Pipelines': [30, 40], 'Data Platform': [30, 30], 'Data Engineering Project': [10, 60], 'Create Your CV': [3, 5], 'Build LinkedIn Profile': [2, 3], 'Build GIT Portfolio': [3, 15], 'Apply for Jobs': [5, 35], 'Cloud Platform: Azure / AWS / GCP': [30, 30], 'CI/CD': [12, 18], 'Apache Kafka': [20, 25], 'Data Architectures': [12, 8], 'Data Processing': [10, 10], 'Data Modeling': [15, 15], 'Data Partitioning': [6, 8], 'Logging and Monitoring': [8, 10] },
  'data-analyst': { Statistics: [25, 20], SQL: [40, 60], Excel: [20, 25], 'Data Visualization': [35, 45], 'Dashboard Project': [8, 35], 'Exploratory Data Analysis (EDA) Project': [8, 30], 'Create Your CV': [3, 5], 'Build LinkedIn Profile': [2, 3], 'Build Portfolios': [3, 20], 'Apply for Jobs': [5, 35], 'Python & Libraries': [50, 60], 'Git & GitHub': [10, 15], 'AI Tools & Assistants': [15, 20], 'Business Domain Knowledge': [10, 15] },
  python: { 'What is Python': [1, 0], 'Setup Your Environment': [1, 1], Comments: [0.5, 0.5], Print: [1, 1], Variables: [2, 2], Input: [1, 1], Loops: [4, 6], Functions: [5, 8], Lists: [3, 4], 'OOP / Classes': [8, 12], 'Basic Testing': [4, 6], 'Calling API': [3, 6], 'Regular Expressions': [3, 5], 'Web Scraping': [4, 8] },
  'ai-engineer': { Python: [50, 60], 'Git & GitHub': [8, 12], 'Prompt Engineering': [10, 15], 'OpenAI API': [10, 20], 'Hugging Face': [15, 25], LangChain: [20, 30], RAG: [20, 30], 'AI Agents': [20, 35], MCP: [12, 18], LLMOps: [15, 25], 'Build AI Portfolio Projects': [5, 60], 'Build LinkedIn Profile': [2, 3], 'Get Certified': [30, 15] },
};
const hoursOf = (rid, s) => plan.hours[s.id] || HOURS[rid]?.[s.name] || [3, 4];
const totalHours = (rid, s) => hoursOf(rid, s)[0] + hoursOf(rid, s)[1];
// The learner's own schedule, per roadmap.
const rhythm = (rid) => ({ h: 1, d: 7, ...plan.rhythm[rid] });
const weekly = (rid) => rhythm(rid).h * rhythm(rid).d;
const weeksOf = (rid, s) => totalHours(rid, s) / weekly(rid);
const hrs = (n) => `${(Math.round(n * 10) / 10).toLocaleString('ro-RO')} h`;

const COURSE = ['YouTube', 'Plătit', 'Carte'];
const GROUPS = [['Cursuri (alege cel puțin unul)', (l) => COURSE.includes(l.type)], ['Practică și documentație', (l) => !COURSE.includes(l.type) && l.type !== 'Certificare'], ['Certificări', (l) => l.type === 'Certificare']];
const tKey = (s, t) => `${s.id}|t|${t}`;
const lKey = (s, l) => `${s.id}|l|${l.url}`;
// A milestone = every topic ticked + at least one course (any resource if the step has no course).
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
const fraction = (s) => {
  if (status(s) === 'done') return 1;
  const m = milestone(s);
  return m.need ? Math.min(m.got / m.need, 0.9) : 0;
};

const setStart = (r, value) => {
  if (!value) { delete plan.start[r.id]; delete plan.base[r.id]; } else {
    plan.start[r.id] = value;
    plan.base[r.id] = Object.fromEntries(leaves(r).map((s) => [s.id, fraction(s)]));
  }
  savePlan();
};

const timeline = (r) => {
  if (!plan.start[r.id]) return null;
  const start = Date.parse(plan.start[r.id]);
  const now = today();
  const base = plan.base[r.id] || {};
  const items = live(leaves(r)).map((s) => {
    const w = weeksOf(r.id, s);
    const b = base[s.id] || 0;
    return { s, total: w * (1 - b), earned: w * Math.max(0, fraction(s) - b), left: w * (1 - fraction(s)) };
  });
  const sum = (k) => items.reduce((a, x) => a + x[k], 0);
  const total = sum('total');
  const earned = Math.min(sum('earned'), total);
  const left = sum('left');
  const elapsed = Math.max(0, (now - start) / (7 * DAY));
  const measured = elapsed >= 2 && earned > 0;
  const pace = measured ? earned / elapsed : 1;
  const from = Math.max(now, start);
  const plannedEnd = start + total * 7 * DAY;
  const forecastEnd = left ? from + (left / pace) * 7 * DAY : now;
  const dates = {};
  let p = 0;
  let f = 0;
  for (const x of items) {
    p += x.total;
    f += x.left;
    dates[x.s.id] = { planned: x.total ? start + p * 7 * DAY : null, forecast: from + (f / pace) * 7 * DAY };
  }
  const pct = (v) => (total ? Math.round((v * 100) / total) : 100);
  return { start, plannedEnd, forecastEnd, left, elapsed, measured, pace, dates, expected: pct(Math.min(elapsed, total)), actual: pct(earned), delta: Math.round((forecastEnd - plannedEnd) / DAY) };
};

const track = (label, percent, kind) => h('div', { class: `tl-row ${kind}` },
  h('div', { class: 'progress-caption' }, h('span', null, label), h('strong', null, `${percent}%`)),
  h('div', { class: 'learning-progress-track' }, h('span', { style: { width: `${percent}%` } })));

// Two chunks per roadmap: [title, phase names]. The rest of the phases form the second one.
const CHUNKS = {
  'data-engineer': ['Până la CV și angajare', ['Core Skills', 'Get Hired'], 'De la angajare la expert'],
  'data-analyst': ['Până la CV și angajare', ['Core Skills', 'Analytic Projects', 'Get Hired'], 'De la angajare la expert'],
  'ai-engineer': ['Până la CV și angajare', ['Foundations', 'LLM Model Interaction', 'Build and Run AI Systems', 'Career'], 'De la angajare la expert'],
  python: ['Până la nivel intermediar', ['Beginner Level', 'Intermediate Level'], 'Până la expert'],
};
const chunksCard = (r) => {
  const [first, names, second] = CHUNKS[r.id];
  const parts = [[first, r.phases.filter((p) => names.includes(p.name))], [second, r.phases.filter((p) => !names.includes(p.name))]].filter(([, phases]) => phases.length);
  const t = timeline(r);
  let before = 0;
  return h('section', { class: 'card mt' }, h('h3', { class: 'phase-title' }, 'Obiective'), parts.map(([title, phases], i) => {
    const steps = live(leaves(r, phases));
    const left = steps.reduce((a, s) => a + totalHours(r.id, s) * (1 - fraction(s)), 0);
    before += left;
    const last = t?.dates[steps.at(-1)?.id];
    const when = !steps.length ? 'Toți pașii sunt anulați.' : !left ? 'Atins.' : t
      ? `Deadline ${last.planned ? fmt(last.planned) : '–'} · estimat ${fmt(last.forecast)}`
      : `Deadline ${fmt(today() + (before / weekly(r.id)) * 7 * DAY)} dacă începi azi`;
    return h('div', { class: 'section-row chunk' }, h('div', { class: 'section-name' }, `${i + 1}. ${title}`), h('p', { class: 'progress-note' }, phases.map((p) => p.name).join(' → ')), bar(stats(steps), title),
      h('div', { class: 'chunk-when' }, `${left ? `Rămase ${hrs(left)}. ` : ''}${when}`));
  }), parts.length === 1 ? h('p', { class: 'progress-note' }, 'Roadmap-ul acesta nu are în Notion o etapă separată după angajare.') : null);
};

const timelineCard = (r, rerender) => {
  const t = timeline(r);
  const all = live(leaves(r));
  const sum = (f) => all.reduce((a, s) => a + f(s), 0);
  const learn = sum((s) => hoursOf(r.id, s)[0]);
  const practice = sum((s) => hoursOf(r.id, s)[1]);
  const left = sum((s) => totalHours(r.id, s) * (1 - fraction(s)));
  const field = (id, label, key, max, step) => h('label', { class: 'tl-field' }, label, h('input', { type: 'number', id, min: step, max, step, inputmode: 'decimal', value: rhythm(r.id)[key], onchange: (e) => {
    const v = Number(e.target.value);
    if (v > 0 && v <= max) plan.rhythm[r.id] = { ...rhythm(r.id), [key]: v };
    savePlan();
    rerender(`#${id}`);
  } }));
  const input = h('input', { type: 'date', id: 'start-date', value: plan.start[r.id] || '', onchange: (e) => { setStart(r, e.target.value); rerender('#start-date'); } });
  const head = [h('h3', { class: 'phase-title' }, 'Cronologie și ore'),
    h('div', { class: 'tl-start' }, field('hours-day', 'Ore pe zi', 'h', 16, 0.5), field('days-week', 'Zile pe săptămână', 'd', 7, 1)),
    h('div', { class: 'tl-start' }, h('label', { for: 'start-date' }, 'Data de start'), input,
      t ? null : h('button', { class: 'btn pri', onclick: () => { setStart(r, iso(today())); rerender('#start-date'); } }, 'Începe de azi')),
    h('p', { class: 'tl-left' }, `Total ${hrs(learn + practice)}: ${hrs(learn)} învățare + ${hrs(practice)} practică. Rămase: ${hrs(left)}.`),
    h('p', { class: 'tl-deadline' }, !all.length ? 'Toți pașii sunt anulați.' : !left ? 'Roadmap terminat.' : `Deadline: ${fmt(t ? t.plannedEnd : today() + (left / weekly(r.id)) * 7 * DAY)}`, t || !left ? '' : ' dacă începi azi')];
  if (!t) return h('section', { class: 'card mt' }, head, h('p', { class: 'progress-note' }, 'Orele sunt estimări, le poți schimba la fiecare pas. Cu o dată de start apar planul și ritmul real.'));
  const verdict = !all.length ? '' : !t.left ? 'Roadmap terminat.' : !t.measured ? 'Estimarea folosește ritmul din plan până ai cel puțin 2 săptămâni și ceva progres.' : t.delta > 7 ? `Ești în urmă: cu ${t.delta} zile peste plan.` : t.delta < -7 ? `Ești înaintea planului cu ${-t.delta} zile.` : 'Ești în grafic.';
  const phases = r.phases.map((p) => {
    const steps = live(leaves(r, [p]));
    if (!steps.length) return h('tr', null, h('td', null, p.name), h('td', null, '–'), h('td', null, 'Anulată'));
    const last = steps.at(-1);
    const done = steps.every((s) => status(s) === 'done');
    return h('tr', null, h('td', null, p.name), h('td', null, t.dates[last.id].planned ? fmt(t.dates[last.id].planned) : '–'), h('td', null, done ? 'Gata' : fmt(t.dates[last.id].forecast)));
  });
  return h('section', { class: 'card mt' }, head,
    track(`Planificat până azi · final ${fmt(t.plannedEnd)}`, t.expected, 'planned'),
    track(`Realizat · final estimat ${fmt(t.forecastEnd)}`, t.actual, 'real'),
    h('p', { class: 'tl-left' }, t.left ? `Mai sunt ${wk(t.left / t.pace)}${wk(t.left / t.pace) === wk(t.left) ? '' : ` (${wk(t.left)} de conținut)`}.` : '', ' ', verdict),
    h('table', { class: 'tl-table' }, h('thead', null, h('tr', null, h('th', null, 'Etapă'), h('th', null, 'Plan'), h('th', null, 'Estimat'))), h('tbody', null, phases)),
    h('p', { class: 'progress-note' }, 'Deadline-ul vine din orele planificate; „final estimat” din ritmul bifelor. Procentele se raportează la ce mai era de învățat la start. Orele sunt estimări, le poți schimba la fiecare pas.'));
};
