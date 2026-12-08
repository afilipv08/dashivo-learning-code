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
const stats = (steps) => {
  const done = steps.filter((s) => status(s) === 'done').length;
  return { done, total: steps.length, percent: Math.round((done * 100) / steps.length) };
};
const bar = (v, label) => h('div', { class: 'progress-summary' },
  h('div', { class: 'progress-caption' }, h('span', null, `${v.done} / ${v.total} pași`), h('strong', null, `${v.percent}%`)),
  h('div', { class: 'learning-progress-track', role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': v.total, 'aria-valuenow': v.done }, h('span', { style: { width: `${v.percent}%` } })));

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
      this.link(['Deschide', icon('right', 15)], r.id, { class: 'btn pri' }))));
  },
  step(s, child = false) {
    if (s.sub) return h('div', null, h('div', { class: 'step-group' }, s.name), s.sub.map((c) => this.step(c, true)));
    const st = status(s);
    const row = h('button', { class: `step ${st}${child ? ' child' : ''}`, 'data-id': s.id, 'aria-label': `${s.name}: ${LABEL[st]}`, onclick: () => this.cycle(s) },
      h('span', { class: 'dot' }, st === 'done' ? icon('check', 14) : null),
      h('span', { class: 'step-name' }, s.name, s.note ? h('small', null, s.note) : null),
      h('span', { class: 'badge-st' }, LABEL[st]));
    return s.learn || s.links ? [row, this.details(s)] : row;
  },
  open: new Set(),
  details(s) {
    return h('details', { class: 'info', open: this.open.has(s.id), ontoggle: (e) => { this.open[e.target.open ? 'add' : 'delete'](s.id); } },
      h('summary', null, s.links ? `Resurse (${s.links.length})` : 'De învățat'),
      s.learn ? [h('h4', null, 'De învățat'), h('ul', null, s.learn.map((t) => h('li', null, t)))] : null,
      s.links ? [h('h4', null, 'Resurse'), h('ul', null, s.links.map((l) => h('li', null, h('span', { class: 'tag' }, l.type), h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.title))))] : null);
  },
  cycle(s) {
    saved[s.id] = NEXT[status(s)];
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { storageFailed = true; }
    this.render();
    document.querySelector(`[data-id="${CSS.escape(s.id)}"]`)?.focus({ preventScroll: true });
  },
  roadmap(r) {
    return h('div', null,
      h('section', { class: 'card' }, h('p', { class: 'muted' }, r.summary), bar(stats(leaves(r)), r.title), h('p', { class: 'progress-note' }, 'Atinge un pas: De făcut → În lucru → Gata. Se salvează doar în acest browser; nu modifică Notion.')),
      r.phases.map((p) => h('section', { class: 'card mt' }, h('h3', { class: 'phase-title' }, p.name), bar(stats(leaves(r, [p])), p.name), p.steps.map((s) => this.step(s)))),
      h('section', { class: 'card mt' }, h('h3', { class: 'phase-title' }, 'Resurse'), h('ul', { class: 'res' }, r.links.map((l) => h('li', null, h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.title))))));
  },
};
