// Milestone checklist and timeline: planned (start date + what was already known) vs forecast (real pace).
const PKEY = 'dashivo-plan-v1';
let plan = { checks: {}, start: {}, base: {}, weeks: {}, doneOn: {} };
try { const v = JSON.parse(localStorage.getItem(PKEY)); if (v && typeof v === 'object') plan = { ...plan, ...v }; } catch { storageFailed = true; }
const savePlan = () => { try { localStorage.setItem(PKEY, JSON.stringify(plan)); } catch { storageFailed = true; } };

const DAY = 864e5;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
const fmt = (ms) => new Date(ms).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const wk = (n) => { const v = Math.round(n * 10) / 10; return `${v.toLocaleString('ro-RO')} ${v === 1 ? 'săptămână' : 'săptămâni'}`; };

// Estimates in weeks for steps that have no duration in Notion. Editable in the page.
const EST = {
  'data-engineer': { 'Create Your CV': 1, 'Build LinkedIn Profile': 1, 'Build GIT Portfolio': 2, 'Apply for Jobs': 8, 'Cloud Platform: Azure / AWS / GCP': 4, 'CI/CD': 2, 'Apache Kafka': 3 },
  'data-analyst': { Statistics: 3, SQL: 8, Excel: 3, 'Data Visualization': 6, 'Dashboard Project': 3, 'Exploratory Data Analysis (EDA) Project': 3, 'Create Your CV': 1, 'Build LinkedIn Profile': 1, 'Build Portfolios': 2, 'Apply for Jobs': 8, 'Python & Libraries': 8 },
  'ai-engineer': { Python: 8, 'Prompt Engineering': 2, RAG: 3, 'AI Agents': 3, 'Build AI Portfolio Projects': 4, 'Build LinkedIn Profile': 1, 'Get Certified': 4 },
};
const defaultWeeks = (rid, s) => {
  const months = /^(\d+)\s+lun/.exec(s.note || '');
  if (months) return Math.round((months[1] * 52) / 12);
  return EST[rid]?.[s.name] || (rid === 'python' ? 1 : 2);
};
const weeksOf = (rid, s) => (plan.weeks[s.id] > 0 ? plan.weeks[s.id] : defaultWeeks(rid, s));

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
  const items = leaves(r).map((s) => {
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

const timelineCard = (r, rerender) => {
  const t = timeline(r);
  const input = h('input', { type: 'date', id: 'start-date', value: plan.start[r.id] || '', onchange: (e) => { setStart(r, e.target.value); rerender('#start-date'); } });
  const head = [h('h3', { class: 'phase-title' }, 'Cronologie'),
    h('div', { class: 'tl-start' }, h('label', { for: 'start-date' }, 'Data de start'), input,
      t ? null : h('button', { class: 'btn pri', onclick: () => { setStart(r, iso(today())); rerender('#start-date'); } }, 'Începe de azi'))];
  if (!t) return h('section', { class: 'card mt' }, head, h('p', { class: 'progress-note' }, 'Alege data de start. Planul pleacă de la ce ai deja bifat sau „Gata” în acel moment.'));
  const verdict = !t.left ? 'Roadmap terminat.' : !t.measured ? 'Estimarea folosește ritmul din plan până ai cel puțin 2 săptămâni și ceva progres.' : t.delta > 7 ? `Ești în urmă: cu ${t.delta} zile peste plan.` : t.delta < -7 ? `Ești înaintea planului cu ${-t.delta} zile.` : 'Ești în grafic.';
  const phases = r.phases.map((p) => {
    const last = leaves(r, [p]).at(-1);
    const done = leaves(r, [p]).every((s) => status(s) === 'done');
    return h('tr', null, h('td', null, p.name), h('td', null, t.dates[last.id].planned ? fmt(t.dates[last.id].planned) : '–'), h('td', null, done ? 'Gata' : fmt(t.dates[last.id].forecast)));
  });
  return h('section', { class: 'card mt' }, head,
    track(`Planificat până azi · final ${fmt(t.plannedEnd)}`, t.expected, 'planned'),
    track(`Realizat · final estimat ${fmt(t.forecastEnd)}`, t.actual, 'real'),
    h('p', { class: 'tl-left' }, t.left ? `Mai sunt ${wk(t.left / t.pace)}${wk(t.left / t.pace) === wk(t.left) ? '' : ` (${wk(t.left)} de conținut)`}.` : '', ' ', verdict),
    h('table', { class: 'tl-table' }, h('thead', null, h('tr', null, h('th', null, 'Etapă'), h('th', null, 'Plan'), h('th', null, 'Estimat'))), h('tbody', null, phases)),
    h('p', { class: 'progress-note' }, 'Procentele se raportează la ce mai era de învățat la data de start. Duratele sunt din Notion unde există, altfel estimări pe care le poți schimba la fiecare pas.'));
};
