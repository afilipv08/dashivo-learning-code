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
// Interactive plan: key numbers, rhythm sliders and a phase/step Gantt chart.
const openPhases = new Set();
const monthFmt = (ms) => new Date(ms).toLocaleDateString('ro-RO', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const span = (days) => (days >= 60 ? `${Math.round(days / 30.4)} luni` : days >= 14 ? `${Math.round(days / 7)} săptămâni` : `${days} ${days === 1 ? 'zi' : 'zile'}`);
// Dates for the work still left, in roadmap order, at the real pace once it is measured.
const schedule = (r) => {
  const t = timeline(r);
  const from = t ? Math.max(today(), t.start) : today();
  const pace = t ? t.pace : 1;
  const at = {};
  let end = from;
  for (const s of live(leaves(r))) {
    const begin = end;
    end += ((weeksOf(r.id, s) * (1 - fraction(s))) / pace) * 7 * DAY;
    at[s.id] = [begin, end];
  }
  return { t, from, end, at };
};
const hoursLeft = (r, steps) => steps.reduce((a, s) => a + totalHours(r.id, s) * (1 - fraction(s)), 0);

const planBody = (r, rerender, jump, redraw) => {
  const { t, from, end, at } = schedule(r);
  const all = live(leaves(r));
  if (!all.length) return h('p', { class: 'tl-deadline' }, 'Toți pașii sunt anulați.');
  const left = hoursLeft(r, all);
  const axis = Math.max(end - from, DAY);
  const x = (ms) => ((ms - from) / axis) * 100;
  const tile = (label, value, note, kind = '') => h('div', { class: `rm-kpi ${kind && `rm-${kind}`}` }, h('span', null, label), h('strong', null, value), note ? h('small', null, note) : null);

  const [first, names, second] = CHUNKS[r.id];
  const goals = [[first.replace('Până la ', ''), r.phases.filter((p) => names.includes(p.name))], [second.replace(/^.*la /, ''), r.phases.filter((p) => !names.includes(p.name))]]
    .map(([title, phases]) => ({ title: title[0].toUpperCase() + title.slice(1), steps: live(leaves(r, phases)) })).filter((g) => g.steps.length);
  const goalEnd = goals.length > 1 ? at[goals[0].steps.at(-1).id][1] : null;

  const status3 = !t || !t.left ? ['', ''] : !t.measured ? ['', t.elapsed >= 2 ? 'nimic bifat de la start' : 'ritm încă nemăsurat'] : t.delta > 7 ? ['late', `▲ ${span(t.delta)} întârziere`] : t.delta < -7 ? ['ahead', `▼ ${span(-t.delta)} avans`] : ['ahead', '✓ în grafic'];
  const kpis = h('div', { class: 'rm-kpis' },
    tile(t ? 'Deadline (plan)' : 'Gata dacă începi azi', !left ? 'Terminat' : fmt(t ? t.plannedEnd : end)),
    t ? tile('Estimat', !t.left ? 'Terminat' : fmt(t.forecastEnd), status3[1], status3[0]) : tile('Durată', span(Math.round((end - from) / DAY))),
    tile('Ore rămase', hrs(left)),
    tile('Progres', pctText(stats(all).percent)));

  const goalRow = h('div', { class: 'rm-goals' }, goals.map((g, i) => {
    const rest = hoursLeft(r, g.steps);
    const v = stats(g.steps);
    return h('div', { class: 'rm-goal' }, h('span', { class: 'rm-ring', style: { '--p': `${v.percent}%` } }, h('b', null, `${Math.floor(v.percent)}%`)),
      h('div', null, h('strong', null, `${i + 1}. ${g.title}`), h('small', null, rest ? `${fmt(at[g.steps.at(-1).id][1])} · ${hrs(rest)}` : '✓ atins')));
  }));

  const { h: perDay, d } = rhythm(r.id);
  const more = perDay + 0.5;
  const gain = Math.round((left / (perDay * d) - left / (more * d)) * 7);
  const boost = left && gain > 0 && more <= 16 ? h('button', { class: 'rm-boost', onclick: () => { plan.rhythm[r.id] = { ...rhythm(r.id), h: more }; savePlan(); rerender('#hours-day'); } }, `+30 min pe zi → termini cu ${span(gain)} mai devreme`) : null;

  const readout = h('div', { class: 'rm-readout', 'aria-live': 'polite' }, 'Atinge o etapă ca să-i vezi pașii.');
  const lane = (a, b, done, text) => {
    const show = () => { readout.textContent = text; };
    return h('span', { class: 'rm-lane', onmouseenter: show, onclick: show },
      goalEnd === null ? null : h('i', { class: 'rm-goal-line', style: { left: `${x(goalEnd)}%` } }),
      done ? h('em', null, '✓') : h('b', { style: { left: `min(${x(a)}%, calc(100% - 6px))`, width: `max(6px, ${x(b) - x(a)}%)` } }));
  };
  const months = Math.max(1, Math.ceil(axis / (30.4 * DAY)));
  const step = [1, 2, 3, 6, 12, 24].find((n) => months / n <= 4) || 24;
  const ticks = [];
  for (let m = 0; m * step * 30.4 * DAY <= axis * 0.85; m += 1) ticks.push(from + m * step * 30.4 * DAY);

  const rows = r.phases.map((p) => {
    const steps = live(leaves(r, [p]));
    if (!steps.length) return h('div', { class: 'rm-g-row off' }, h('div', { class: 'rm-g-head' }, h('span', null, p.name), h('small', null, 'anulată')));
    const v = stats(steps);
    const rest = hoursLeft(r, steps);
    const a = at[steps[0].id][0];
    const b = at[steps.at(-1).id][1];
    const key = `${r.id}/${p.name}`;
    const open = openPhases.has(key);
    const toggle = () => { openPhases[open ? 'delete' : 'add'](key); redraw(`[data-phase="${CSS.escape(p.name)}"]`); };
    return h('div', { class: 'rm-g-row' },
      h('button', { class: 'rm-g-btn', 'data-phase': p.name, 'aria-expanded': String(open), onclick: toggle },
        h('span', { class: 'rm-g-head' }, h('span', null, `${open ? '▾' : '▸'} ${p.name}`), h('small', null, `${v.done}/${v.total} · ${pctText(v.percent)} · ${rest ? monthFmt(b) : 'gata'}`)),
        lane(a, b, !rest, rest ? `${p.name}: ${fmt(a)} → ${fmt(b)} · ${hrs(rest)}` : `${p.name}: gata`),
        h('span', { class: 'rm-g-progress' }, h('span', { style: { width: `${v.percent}%` } }))),
      open ? steps.map((s) => {
        const [from1, to] = at[s.id];
        const need = totalHours(r.id, s) * (1 - fraction(s));
        return h('button', { class: 'rm-g-step', onclick: () => jump(s) },
          h('span', { class: 'rm-g-head' }, h('span', null, s.name), h('small', null, need ? `${hrs(need)} · ${fmt(to)} ›` : 'gata ›')),
          lane(from1, to, !need, need ? `${s.name}: ${fmt(from1)} → ${fmt(to)} · ${hrs(need)}` : `${s.name}: gata`));
      }) : null);
  });

  return h('div', null, kpis, boost, goalRow,
    t ? h('div', { class: 'rm-versus' }, track('Planificat până azi', t.expected, 'planned'), track('Realizat', t.actual, 'real')) : null,
    h('div', { class: 'rm-gantt' },
      h('div', { class: 'rm-g-axis', 'aria-hidden': 'true' }, ticks.map((ms) => h('span', { style: { left: `${x(ms)}%` } }, monthFmt(ms)))),
      rows),
    goalEnd === null ? null : h('div', { class: 'rm-g-legend' }, h('i'), `Linia punctată: ${goals[0].title}, ${fmt(goalEnd)}`),
    readout);
};

const planCard = (r, rerender, jump) => {
  const body = h('div');
  const redraw = (focus) => {
    body.replaceChildren(planBody(r, rerender, jump, redraw));
    if (focus) body.querySelector(focus)?.focus({ preventScroll: true });
  };
  const slider = (id, label, key, min, max, step, unit) => {
    const value = rhythm(r.id)[key];
    const out = h('strong', null, unit(value));
    return h('label', { class: 'rm-slider' }, h('span', null, label, out), h('input', { type: 'range', id, min, max: Math.max(max, value), step, value,
      oninput: (e) => { const v = Number(e.target.value); plan.rhythm[r.id] = { ...rhythm(r.id), [key]: v }; out.textContent = unit(v); savePlan(); redraw(); },
      onchange: () => rerender(`#${id}`) }));
  };
  const date = h('input', { type: 'date', id: 'start-date', value: plan.start[r.id] || '', onchange: (e) => { setStart(r, e.target.value); rerender('#start-date'); } });
  redraw();
  return h('section', { class: 'card mt rm-plan' }, h('h3', { class: 'phase-title' }, 'Planul tău'),
    h('div', { class: 'rm-sliders' }, slider('hours-day', 'Ore pe zi', 'h', 0.5, 8, 0.5, hrs), slider('days-week', 'Zile pe săptămână', 'd', 1, 7, 1, String)),
    h('div', { class: 'tl-start' }, h('label', { for: 'start-date' }, 'Start'), date,
      plan.start[r.id] ? null : h('button', { class: 'btn pri', onclick: () => { setStart(r, iso(today())); rerender('#start-date'); } }, 'Începe de azi')),
    body);
};
