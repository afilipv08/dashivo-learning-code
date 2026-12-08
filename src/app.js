const KEY = 'dashivo-roadmaps-v1';
const NEXT = { todo: 'progress', progress: 'done', done: 'todo' };
const LABEL = { todo: 'De făcut', progress: 'În lucru', done: 'Gata' };
const leaves = (roadmap, phases = roadmap.phases) => phases.flatMap((p) => p.steps.flatMap((s) => s.sub || [s]));
for (const r of ROADMAPS) r.phases.forEach((p, i) => p.steps.forEach((s, j) => {
  s.id = `${r.id}/${i}/${s.name}`;
  (s.sub || []).forEach((c) => { c.id = `${s.id}/${c.name}`; });
}));
let saved = {};
let storageFailed = false;
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') saved = v; } catch { storageFailed = true; }
const status = (step) => (LABEL[saved[step.id]] ? saved[step.id] : step.status);
// Progress counts every ticked milestone point, not only finished steps.
const points = (s) => {
  const need = milestone(s).need || 1;
  return { need, got: status(s) === 'done' ? need : milestone(s).got };
};
const pctText = (v) => `${(Math.floor(v * 10) / 10).toLocaleString('ro-RO')}%`;
// Steps cancelled by the learner stay on the page but count nowhere.
const skipped = (s) => !!plan.skipped[s.id];
const live = (steps) => steps.filter((s) => !skipped(s));
const stats = (all) => {
  const steps = live(all);
  const done = steps.filter((s) => status(s) === 'done').length;
  const percent = (steps.reduce((a, s) => a + fraction(s), 0) * 100) / (steps.length || 1);
  const sum = (k) => steps.reduce((a, s) => a + points(s)[k], 0);
  return { done, total: steps.length, percent, got: sum('got'), need: sum('need') };
};
const bar = (v, label) => h('div', { class: 'progress-summary' },
  h('div', { class: 'progress-caption' }, h('span', null, `${v.done} / ${v.total} pași · ${v.got} / ${v.need} puncte`), h('strong', null, pctText(v.percent))),
  h('div', { class: 'learning-progress-track', role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.floor(v.percent) }, h('span', { style: { width: `${v.percent}%` } })));

const App = {
  current: null,
  themePop: null,
  boot() {
    Theme.init();
    window.addEventListener('hashchange', () => { this.render(); window.scrollTo(0, 0); });
    matchMedia('(min-width:961px)').addEventListener('change', () => this.menu(false));
    document.getElementById('back').addEventListener('click', () => this.menu(false));
    document.addEventListener('click', (e) => { if (!e.target.closest('.theme-wrap')) this.themePop.classList.remove('on'); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { this.menu(false); this.themePop.classList.remove('on'); } });
    document.querySelector('.skip-link').addEventListener('click', (e) => { e.preventDefault(); document.getElementById('view').focus(); });
    this.render();
  },
  menu(open) {
    for (const id of ['side', 'back']) document.getElementById(id).classList.toggle('on', open);
    document.body.classList.toggle('side-open', open);
  },
  link(label, id, attrs = {}) {
    return h('a', { href: `#/${id}`, ...attrs, onclick: () => this.menu(false) }, label);
  },
  shell() {
    const item = (label, id, ic) => this.link([icon(ic), h('span', null, label)], id,
      (this.current?.id || '') === id ? { class: 'on', 'aria-current': 'page' } : {});
    document.getElementById('side').replaceChildren(
      h('button', { class: 'ico-btn side-close', 'aria-label': 'Închide meniul', onclick: () => this.menu(false) }, icon('close')),
      h('div', { class: 'brand' }, h('div', { class: 'brand-logo' }, brandImg()), h('div', { class: 'brand-app' }, 'LEARNING CODE')),
      h('nav', { class: 'nav', 'aria-label': 'Roadmap-uri' }, item('Toate', '', 'library'), h('div', { class: 'nav-g' }, 'ROADMAP-URI'), ROADMAPS.map((r) => item(r.title, r.id, 'code'))),
      h('div', { class: 'side-foot' }, 'DASHIVO', h('br'), 'DRIVE PROGRESS · v2.0'));
    this.themePop = h('div', { class: 'pop' });
    document.getElementById('top').replaceChildren(
      h('button', { class: 'ico-btn burger', id: 'side-toggle', 'aria-label': 'Meniu', onclick: () => (innerWidth <= 960 ? this.menu(!document.body.classList.contains('side-open')) : document.body.classList.toggle('side-hidden')) }, icon('menu')),
      h('div', { class: 'ttl' }, h('h1', null, this.current?.title || 'Roadmap-uri'), h('p', null, 'După Data With Baraa')),
      h('div', { class: 'theme-wrap' }, h('button', { class: 'ico-btn theme-btn', 'aria-label': 'Alege designul', onclick: () => themeMenu(this.themePop) }, icon('palette')), this.themePop));
  },
  render() {
    const id = location.hash.replace(/^#\/?/, '');
    this.current = ROADMAPS.find((r) => r.id === id) || null;
    document.title = this.current ? `${this.current.title} · Dashivo` : 'Dashivo Learning Code';
    this.shell();
    document.getElementById('view').replaceChildren(
      storageFailed ? h('p', { class: 'progress-warning', role: 'alert' }, 'Browserul nu permite salvarea: progresul se pierde la reîncărcare.') : '',
      this.current ? this.roadmap(this.current) : this.home());
  },
  home() {
    return h('div', { class: 'grid' }, ROADMAPS.map((r) => h('section', { class: 'card c6 course-card' },
      h('div', { class: 'course-copy' }, h('h2', null, r.title), h('p', null, r.summary)),
      bar(stats(leaves(r)), r.title),
      timeline(r) ? h('p', { class: 'progress-note' }, `Deadline ${fmt(timeline(r).plannedEnd)} · estimat ${fmt(timeline(r).forecastEnd)}`) : null,
      this.link(['Deschide', icon('right', 15)], r.id, { class: 'btn pri' }))));
  },
  skip(s) {
    if (skipped(s)) delete plan.skipped[s.id]; else plan.skipped[s.id] = 1;
    savePlan();
    this.rerender(`[data-skip="${CSS.escape(s.id)}"]`);
  },
  step(s, child = false, r = this.current, t = null) {
    if (s.sub) return h('div', null, h('div', { class: 'step-group' }, s.name), s.sub.map((c) => this.step(c, true, r, t)));
    const st = status(s);
    const off = skipped(s);
    const m = milestone(s);
    const d = t?.dates[s.id];
    const when = st === 'done' ? (plan.doneOn[s.id] ? `Gata pe ${fmt(Date.parse(plan.doneOn[s.id]))}` : '') : d ? `Plan ${d.planned ? fmt(d.planned) : '–'} · Estimat ${fmt(d.forecast)}` : '';
    const ticked = (s.links || []).filter((l) => plan.checks[lKey(s, l)]).length;
    const row = h('button', { class: `step ${off ? 'skipped' : st}${child ? ' child' : ''}`, disabled: off, 'data-id': s.id, 'aria-label': `${s.name}: ${off ? 'Anulat' : LABEL[st]}`, onclick: () => this.cycle(s) },
      h('span', { class: 'dot' }, st === 'done' && !off ? icon('check', 14) : null),
      h('span', { class: 'step-name' }, s.name, h('small', null, off ? `Anulat: ${hrs(totalHours(r.id, s))} scoase din total, progres și termene` : [`${hrs(totalHours(r.id, s))} (${hrs(hoursOf(r.id, s)[0])} învățare + ${hrs(hoursOf(r.id, s)[1])} practică)`, m.need ? `${points(s).got}/${m.need} puncte` : '', ticked ? `${ticked}/${s.links.length} resurse` : '', when].filter(Boolean).join(' · ')),
        m.need && !off ? h('span', { class: 'mini', 'aria-hidden': 'true' }, h('span', { style: { width: `${fraction(s) * 100}%` } })) : null),
      h('span', { class: 'badge-st' }, off ? 'Anulat' : LABEL[st]));
    const toggle = h('button', { class: 'skip-btn', 'data-skip': s.id, 'aria-label': `${off ? 'Readu' : 'Anulează'} pasul ${s.name}`, onclick: () => this.skip(s) }, off ? 'Readu pasul' : 'Anulează pasul');
    return [row, toggle, off ? null : this.details(s, r, m)];
  },
  open: new Set(),
  explain(entry) {
    if (!entry) return null;
    return h('span', { class: 'why', tabindex: '0', title: `Conține: ${entry[1]}` }, entry[0], h('span', { class: 'tip', role: 'tooltip' }, `Conține: ${entry[1]}`));
  },
  group(title, keys) {
    const done = keys.filter((k) => plan.checks[k]).length;
    const percent = Math.round((done * 100) / keys.length);
    return h('div', { class: 'group-head' }, h('div', { class: 'progress-caption' }, h('h4', null, title), h('strong', null, `${done}/${keys.length} · ${percent}%`)), h('span', { class: 'mini' }, h('span', { style: { width: `${percent}%` } })));
  },
  details(s, r, m) {
    const own = r.id === 'python' ? EXPLAIN.steps[s.name] : null;
    const box = (key, label, extra, note) => {
      const id = `c-${key}`;
      return h('li', null, h('input', { type: 'checkbox', id, checked: !!plan.checks[key], onchange: (e) => this.check(s, key, e.target.checked, id) }), extra || h('div', null, h('label', { for: id }, label), note), extra ? h('label', { for: id, class: 'sr' }, `Bifează: ${label}`) : null);
    };
    const links = s.links || [];
    return h('details', { class: 'info', open: this.open.has(s.id), ontoggle: (e) => { this.open[e.target.open ? 'add' : 'delete'](s.id); } },
      h('summary', null, links.length ? `Milestone și resurse (${links.length})` : s.learn ? 'Milestone' : 'Detalii'),
      own ? h('p', null, this.explain(own)) : null,
      s.learn ? [this.group('De învățat', s.learn.map((x) => tKey(s, x))), h('ul', { class: 'checks' }, s.learn.map((x) => box(tKey(s, x), x, null, this.explain(EXPLAIN.topics[x]))))] : null,
      GROUPS.map(([title, test]) => {
        const list = links.filter(test);
        return list.length ? [this.group(m.courses ? title : title.replace(' (alege cel puțin unul)', ''), list.map((l) => lKey(s, l))), h('ul', { class: 'checks' }, list.map((l) => box(lKey(s, l), l.title, h('span', null, h('span', { class: 'tag' }, l.type), h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.title)))))] : null;
      }),
      m.need ? h('p', { class: 'progress-note' }, `Pasul devine „Gata” când bifezi toate subiectele${links.length ? (m.courses ? ' și cel puțin un curs' : ' și cel puțin o resursă') : ''}.`) : h('p', { class: 'progress-note' }, 'Pasul se marchează manual: atinge rândul lui.'),
      h('div', { class: 'tl-start weeks' }, ['Ore învățare', 'Ore practică'].map((label, i) => h('label', { class: 'tl-field' }, label, h('input', { type: 'number', min: '0', step: '0.5', inputmode: 'decimal', id: `h${i}-${s.id}`, value: hoursOf(r.id, s)[i], onchange: (e) => {
        const next = [...hoursOf(r.id, s)];
        const v = Number(e.target.value);
        if (e.target.value !== '' && v >= 0) next[i] = v;
        plan.hours[s.id] = next;
        savePlan();
        this.rerender(`#${CSS.escape(`h${i}-${s.id}`)}`);
      } })))));
  },
  setStatus(s, value) {
    if (status(s) === value) return;
    saved[s.id] = value;
    if (value === 'done') plan.doneOn[s.id] = iso(today()); else delete plan.doneOn[s.id];
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { storageFailed = true; }
  },
  rerender(selector) {
    const y = window.scrollY;
    this.render();
    document.querySelector(selector)?.focus({ preventScroll: true });
    window.scrollTo(0, y);
  },
  check(s, key, on, id) {
    const was = milestone(s).complete;
    if (on) plan.checks[key] = 1; else delete plan.checks[key];
    const m = milestone(s);
    if (m.complete) this.setStatus(s, 'done');
    else if (was) this.setStatus(s, m.any ? 'progress' : 'todo');
    else if (on && status(s) === 'todo') this.setStatus(s, 'progress');
    savePlan();
    this.rerender(`#${CSS.escape(id)}`);
  },
  cycle(s) {
    this.setStatus(s, NEXT[status(s)]);
    savePlan();
    this.rerender(`[data-id="${CSS.escape(s.id)}"]`);
  },
  skipNote(r) {
    const out = leaves(r).filter(skipped);
    if (!out.length) return null;
    const saved = out.reduce((a, s) => a + totalHours(r.id, s) * (1 - fraction(s)), 0);
    return h('p', { class: 'skip-note' }, `Pași anulați: ${out.length}. Impact: ${hrs(saved)} mai puțin de lucrat, adică ${wk(saved / weekly(r.id))} în ritmul tău.`);
  },
  roadmap(r) {
    const t = timeline(r);
    return h('div', null,
      h('section', { class: 'card' }, h('p', { class: 'muted' }, r.summary), bar(stats(leaves(r)), r.title), this.skipNote(r), h('p', { class: 'progress-note' }, 'Atinge un pas: De făcut → În lucru → Gata. Se salvează doar în acest browser; nu modifică Notion.')),
      chunksCard(r),
      h('section', { class: 'card mt' }, h('h3', { class: 'phase-title' }, 'Progres pe secțiuni'), r.phases.map((p) => h('div', { class: 'section-row' }, h('div', { class: 'section-name' }, p.name), bar(stats(leaves(r, [p])), p.name)))),
      timelineCard(r, (sel) => this.rerender(sel)),
      r.phases.map((p) => h('section', { class: 'card mt' }, h('h3', { class: 'phase-title' }, p.name), bar(stats(leaves(r, [p])), p.name), p.steps.map((s) => this.step(s, false, r, t)))),
      h('section', { class: 'card mt' }, h('h3', { class: 'phase-title' }, 'Resurse'), h('ul', { class: 'res' }, r.links.map((l) => h('li', null, h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.title))))));
  },
};
