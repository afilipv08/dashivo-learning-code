// Views and navigation: home, roadmap tabs, one page per chapter.
Object.assign(ICONS, {
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a4 4 0 000-8H8a4 4 0 010-8h8"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 13h18"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
});
const TABS = [['parcurs', 'Parcurs', 'route'], ['progres', 'Progres', 'chart'], ['plan', 'Plan', 'calendar'], ['job', 'Jobul', 'briefcase'], ['resurse', 'Resurse', 'link']];
const chapterPath = (s) => `${s.rid}/c/${s.n}`;
const hid = (k) => `c${[...k].reduce((a, ch) => (a * 31 + ch.codePointAt(0)) | 0, 7).toString(36).replace('-', 'm')}`;
const state = (s) => (skipped(s) ? 'skipped' : status(s));
const dot = (st) => h('span', { class: `lc-dot ${st}`, 'aria-hidden': 'true' }, st === 'done' ? icon('check', 12) : null);
const track = (p, cls = '') => h('span', { class: `lc-track ${cls}`, 'aria-hidden': 'true' }, h('span', { style: { width: `${Math.max(0, Math.min(100, p))}%` } }));
const bar = (v, extra = '') => h('div', { class: 'lc-bar' },
  h('div', { class: 'lc-bar-cap' }, h('span', null, `${v.done}/${v.total} capitole · ${hrs(v.left)} rămase${extra}`), h('strong', null, pct(v.percent))),
  h('div', { class: 'lc-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.floor(v.percent) }, h('span', { style: { width: `${v.percent}%` } })));
const note = (text) => h('p', { class: 'lc-note' }, text);
const kpi = (label, value, sub, cls = '') => h('div', { class: `lc-kpi ${cls}` }, h('span', null, label), h('strong', null, value), sub ? h('small', null, sub) : null);
const card = (title, ...kids) => h('section', { class: 'card mt' }, title ? h('h3', { class: 'lc-h3' }, title) : null, kids);

const App = {
  themePop: null,
  filter: { q: '', st: 'all' },
  res: { type: 'all', open: false },
  openPhases: new Set(),
  boot() {
    Theme.init();
    const top = document.getElementById('top');
    new ResizeObserver(() => document.documentElement.style.setProperty('--top-h', `${top.offsetHeight}px`)).observe(top);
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
  link(label, path, attrs = {}) {
    return h('a', { href: `#/${path}`, ...attrs, onclick: () => this.menu(false) }, label);
  },
  route() {
    const [rid, a, b] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    const r = ROADMAPS.find((x) => x.id === rid);
    if (!r) return { view: 'home' };
    if (a === 'c' && r.leaves[Number(b)]) return { view: 'chapter', r, s: r.leaves[Number(b)] };
    return { view: 'roadmap', r, tab: TABS.some(([id]) => id === a) ? a : 'parcurs' };
  },
  shell(r) {
    const item = (label, id, ic) => this.link([icon(ic), h('span', null, label)], id, (r?.id || '') === id ? { class: 'on', 'aria-current': 'page' } : {});
    document.getElementById('side').replaceChildren(
      h('button', { class: 'ico-btn side-close', 'aria-label': 'Închide meniul', onclick: () => this.menu(false) }, icon('close')),
      h('div', { class: 'brand' }, h('div', { class: 'brand-logo' }, brandImg()), h('div', { class: 'brand-app' }, 'LEARNING CODE')),
      h('nav', { class: 'nav', 'aria-label': 'Roadmap-uri' }, item('Toate', '', 'library'), h('div', { class: 'nav-g' }, 'ROADMAP-URI'), ROADMAPS.map((x) => item(x.title, x.id, 'code'))),
      h('div', { class: 'side-foot' }, 'DASHIVO', h('br'), 'DRIVE PROGRESS · v3.0'));
    this.themePop = h('div', { class: 'pop' });
    document.getElementById('top').replaceChildren(
      h('button', { class: 'ico-btn burger', id: 'side-toggle', 'aria-label': 'Meniu', onclick: () => (innerWidth <= 960 ? this.menu(!document.body.classList.contains('side-open')) : document.body.classList.toggle('side-hidden')) }, icon('menu')),
      h('div', { class: 'ttl' }, h('h1', null, r?.title || 'Roadmap-uri'), h('p', null, 'După Data With Baraa')),
      h('div', { class: 'theme-wrap' }, h('button', { class: 'ico-btn theme-btn', 'aria-label': 'Alege designul', onclick: () => themeMenu(this.themePop) }, icon('palette')), this.themePop));
  },
  render() {
    const rt = this.route();
    document.title = rt.s ? `${rt.s.name} · ${rt.r.title}` : rt.r ? `${rt.r.title} · Dashivo` : 'Dashivo Learning Code';
    this.shell(rt.r);
    if (rt.r) logProgress(rt.r);
    const view = rt.view === 'home' ? this.home() : rt.view === 'chapter' ? this.chapter(rt.r, rt.s) : this.roadmap(rt.r, rt.tab);
    document.getElementById('view').replaceChildren(storageFailed ? h('p', { class: 'lc-warn', role: 'alert' }, 'Browserul nu permite salvarea: progresul se pierde la reîncărcare.') : '', view);
  },
  // Redraw after a change, keeping the scroll position and the focused control.
  rerender(selector) {
    const y = window.scrollY;
    this.render();
    if (selector) document.querySelector(selector)?.focus({ preventScroll: true });
    window.scrollTo(0, y);
  },

  home() {
    const last = plan.last && ROADMAPS.find((r) => r.id === plan.last.rid);
    const cont = last && nextStep(last);
    return h('div', null,
      h('section', { class: 'card lc-hero' }, h('h2', null, 'Învață pas cu pas și vezi cât mai ai'),
        h('p', null, 'Fiecare capitol îți spune ce este, când ești gata și unde îl folosești la job. Fiecare bifă mută progresul și termenele.')),
      cont ? h('a', { class: 'card mt lc-continue', href: `#/${chapterPath(cont)}` },
        h('span', { class: 'lc-eyebrow' }, `Continuă · ${last.title}`), h('strong', null, cont.name),
        h('span', { class: 'lc-muted' }, chapter(cont).what || ''), h('span', { class: 'btn pri' }, 'Continuă', icon('right', 15))) : null,
      h('div', { class: 'grid mt' }, ROADMAPS.map((r) => {
        const v = stats(r.leaves);
        const t = timeline(r);
        const nx = nextStep(r);
        return h('a', { class: 'card c6 lc-rcard', href: `#/${r.id}` },
          h('div', { class: 'lc-rcard-top' }, ring(v.percent, 64), h('div', null, h('h2', null, r.title), h('p', { class: 'lc-muted' }, r.job.summary.split('. ')[0] + '.'))),
          h('div', { class: 'lc-rcard-stats' }, kpi('Capitole', `${v.done}/${v.total}`), kpi('Ore rămase', hrs(v.left)), kpi(t.started ? 'Gata estimat' : 'Gata dacă începi azi', v.left ? fmt(t.forecastEnd) : '✓')),
          nx ? h('p', { class: 'lc-next' }, 'Următorul: ', h('b', null, nx.name)) : h('p', { class: 'lc-next' }, 'Terminat ✓'));
      })));
  },

  roadmap(r, tab) {
    const v = stats(r.leaves);
    const t = timeline(r);
    const nx = nextStep(r);
    const out = r.leaves.filter(skipped);
    const freed = out.reduce((a, s) => a + totalHours(s) * (1 - fraction(s)), 0);
    const head = h('section', { class: 'card lc-head' },
      ring(v.percent, 84),
      h('div', { class: 'lc-head-main' },
        h('div', { class: 'lc-head-stats' },
          kpi('Capitole gata', `${v.done}/${v.total}`), kpi('Ore rămase', hrs(v.left)),
          kpi(t.started ? 'Gata estimat' : 'Gata dacă începi azi', v.left ? fmt(t.forecastEnd) : '✓', `la ${num(t.perWeek)} h/săpt.`)),
        out.length ? note(`${out.length} ${out.length === 1 ? 'capitol anulat' : 'capitole anulate'}: ${hrs(freed)} mai puțin de lucrat.`) : null,
        nx ? this.link([h('span', null, `Continuă: ${nx.name}`), icon('right', 15)], chapterPath(nx), { class: 'btn pri lc-cta' }) : h('p', { class: 'lc-next' }, 'Roadmap terminat ✓')));
    const tabs = h('nav', { class: 'lc-tabs', 'aria-label': 'Secțiuni' }, TABS.map(([id, label, ic]) =>
      this.link([icon(ic, 16), h('span', null, id === 'job' && r.id === 'python' ? 'La job' : label)], `${r.id}/${id}`, id === tab ? { class: 'on', 'aria-current': 'page' } : {})));
    const body = { parcurs: () => this.path(r, t), progres: () => this.progress(r, t), plan: () => this.planTab(r), job: () => this.jobTab(r), resurse: () => this.resources(r) }[tab]();
    return h('div', null, head, tabs, body);
  },

  row(s) {
    const st = state(s);
    const m = milestone(s);
    const c = chapter(s);
    const meta = st === 'skipped' ? 'Anulat' : [m.need ? `${points(s).got}/${m.need} puncte` : '', st === 'done' ? 'gata' : `${hrs(totalHours(s) * (1 - fraction(s)))} rămase`].filter(Boolean).join(' · ');
    return h('a', { class: `lc-row ${st}`, href: `#/${chapterPath(s)}`, 'data-q': normalize([s.name, s.group || '', ...(s.learn || []), c.what || ''].join(' ')), 'data-st': st },
      dot(st),
      h('span', { class: 'lc-row-main' }, h('span', { class: 'lc-row-name' }, s.name), c.what ? h('span', { class: 'lc-row-what' }, c.what) : null,
        h('span', { class: 'lc-row-meta' }, meta), st !== 'skipped' && st !== 'done' && fraction(s) > 0 ? track(fraction(s) * 100, 'thin') : null),
      icon('right', 16));
  },
  path(r, t) {
    const gs = goals(r);
    const list = h('div');
    const empty = h('p', { class: 'lc-note', hidden: true }, 'Nimic găsit. Încearcă alt cuvânt sau alt filtru.');
    const apply = () => {
      const q = normalize(this.filter.q);
      let shown = 0;
      list.querySelectorAll('.lc-phase').forEach((sec) => {
        let n = 0;
        sec.querySelectorAll('.lc-row').forEach((row) => {
          const ok = (!q || row.dataset.q.includes(q)) && (this.filter.st === 'all' || row.dataset.st === this.filter.st);
          row.hidden = !ok;
          n += ok;
        });
        sec.querySelectorAll('.lc-group').forEach((g) => { g.hidden = ![...sec.querySelectorAll(`.lc-row[data-group="${CSS.escape(g.dataset.group)}"]`)].some((x) => !x.hidden); });
        sec.hidden = !n;
        shown += n;
      });
      empty.hidden = shown > 0;
    };
    const counts = { all: r.leaves.length };
    r.leaves.forEach((s) => { counts[state(s)] = (counts[state(s)] || 0) + 1; });
    const chips = h('div', { class: 'lc-chips', role: 'group', 'aria-label': 'Filtru după stare' },
      [['all', 'Toate'], ['todo', 'De făcut'], ['progress', 'În lucru'], ['done', 'Gata'], ['skipped', 'Anulate']].filter(([k]) => counts[k]).map(([k, label]) =>
        h('button', { class: `chip${this.filter.st === k ? ' on' : ''}`, 'aria-pressed': String(this.filter.st === k), onclick: (e) => {
          this.filter.st = k;
          e.currentTarget.parentNode.querySelectorAll('.chip').forEach((c) => { c.classList.toggle('on', c === e.currentTarget); c.setAttribute('aria-pressed', String(c === e.currentTarget)); });
          apply();
        } }, `${label} · ${counts[k]}`)));
    const search = h('input', { type: 'search', class: 'lc-search', placeholder: 'Caută un capitol sau un subiect', 'aria-label': 'Caută', value: this.filter.q, oninput: (e) => { this.filter.q = e.target.value; apply(); } });
    for (const p of r.phases) {
      const steps = leaves(r, [p]);
      const v = stats(steps);
      const last = live(steps).at(-1);
      list.append(h('section', { class: 'card mt lc-phase' },
        h('h3', { class: 'lc-h3' }, p.name), h('p', { class: 'lc-muted' }, CONTENT.chapters[r.id].phases[p.name]),
        bar(v, v.left && last ? ` · ${fmt(t.at[last.id].fc[1])}` : ''),
        p.steps.map((s) => (s.sub ? [h('div', { class: 'lc-group', 'data-group': s.name }, s.name), s.sub.map((c) => { const row = this.row(c); row.dataset.group = s.name; return row; })] : this.row(s)))));
    }
    apply();
    return h('div', null,
      card('Obiective', h('div', { class: 'lc-goals' }, gs.map((g, i) => {
        const v = stats(g.steps);
        return h('div', { class: 'lc-goal' }, ring(v.percent, 56), h('div', null, h('strong', null, `${i + 1}. ${g.title}`),
          h('small', null, v.left ? `${hrs(v.left)} rămase · ${fmt(t.at[g.steps.at(-1).id].fc[1])}` : 'Atins ✓')));
      })), gs.length === 1 ? note('Roadmap-ul acesta nu are în Notion o etapă după angajare.') : null),
      h('div', { class: 'lc-filter' }, search, chips), list, empty);
  },

  chapter(r, s) {
    plan.last = { rid: r.id, n: s.n };
    persist();
    const c = chapter(s);
    const m = milestone(s);
    const st = status(s);
    const off = skipped(s);
    const t = timeline(r);
    const d = t.at[s.id];
    const when = st === 'done' ? (plan.doneOn[s.id] ? `Gata pe ${fmt(Date.parse(plan.doneOn[s.id]))}` : 'Gata') : d ? (t.started ? `Plan ${fmt(d.plan[1])} · estimat ${fmt(d.fc[1])}` : `Gata pe ${fmt(d.fc[1])} dacă începi azi`) : '';
    const fact = (ic, text) => h('span', { class: 'lc-fact' }, icon(ic, 15), text);
    const seg = h('div', { class: 'seg lc-seg', role: 'group', 'aria-label': 'Starea capitolului' }, Object.entries(LABEL).map(([k, label]) =>
      h('button', { id: `st-${k}`, class: st === k ? 'on' : '', 'aria-pressed': String(st === k), onclick: () => { setStatus(s, k); persist(); this.rerender(`#st-${k}`); } }, label)));
    const box = (key, content, label) => {
      const id = hid(key);
      return h('li', null, h('input', { type: 'checkbox', id, checked: !!plan.checks[key], 'aria-label': label, onchange: (e) => { check(s, key, e.target.checked); this.rerender(`#${id}`); } }), content(id));
    };
    const groupHead = (title, keys, hint) => {
      const done = keys.filter((k) => plan.checks[k]).length;
      return h('div', { class: 'lc-ghead' }, h('div', { class: 'lc-bar-cap' }, h('h3', { class: 'lc-h3' }, title, hint ? h('small', null, ` · ${hint}`) : null), h('strong', null, `${done}/${keys.length}`)), track((done * 100) / keys.length, 'thin'));
    };
    const links = s.links || [];
    const job = r.id === 'python' ? 'La job' : `La job, ca ${r.job.title}`;
    const prev = r.leaves[s.n - 1];
    const next = r.leaves[s.n + 1];
    return h('div', { class: 'lc-chapter' },
      h('nav', { class: 'lc-crumbs', 'aria-label': 'Unde ești' }, this.link([icon('left', 15), r.title], `${r.id}/parcurs`), h('span', null, ` · ${s.phase.name}${s.group ? ` · ${s.group}` : ''}`)),
      h('section', { class: 'card lc-chap-head' },
        h('div', { class: 'lc-chap-title' }, ring(off ? 0 : fraction(s) * 100, 64), h('div', null, h('span', { class: 'lc-eyebrow' }, `Capitolul ${s.n + 1} din ${r.leaves.length}`), h('h2', null, s.name))),
        off ? h('p', { class: 'lc-banner' }, 'Capitol anulat: nu intră în progres, ore și termene.') : seg,
        h('div', { class: 'lc-facts' }, fact('clock', `${hrs(totalHours(s))}: ${hrs(hoursOf(s)[0])} învățare + ${hrs(hoursOf(s)[1])} practică`),
          when && !off ? fact('calendar', when) : null, m.need ? fact('target', `${points(s).got}/${m.need} puncte`) : null)),
      h('section', { class: 'card mt lc-brief' },
        c.what ? h('div', null, h('h3', { class: 'lc-h3' }, 'Ce este'), h('p', null, c.what), c.contains ? h('p', { class: 'lc-muted' }, `Conține: ${c.contains}`) : null) : null,
        c.job ? h('div', null, h('h3', { class: 'lc-h3' }, icon('briefcase', 16), job), h('p', null, c.job)) : null,
        c.ready?.length ? h('div', null, h('h3', { class: 'lc-h3' }, icon('target', 16), 'Ești gata când poți'), h('ul', { class: 'lc-ready' }, c.ready.map((x) => h('li', null, x)))) : null),
      s.learn && !off ? h('section', { class: 'card mt' }, groupHead('De învățat', s.learn.map((x) => tKey(s, x))),
        h('ul', { class: 'lc-checks' }, s.learn.map((x) => {
          const [what, contains, use] = topic(x);
          return box(tKey(s, x), (id) => h('div', { class: 'lc-topic' }, h('label', { for: id }, x), what ? h('p', null, what) : null,
            contains ? h('p', { class: 'lc-muted' }, h('b', null, 'Conține: '), contains) : null, use ? h('p', { class: 'lc-use' }, h('b', null, 'La job: '), use) : null), x);
        }))) : null,
      links.length && !off ? h('section', { class: 'card mt' }, GROUPS.map(([title, hint, test]) => {
        const list = links.filter(test);
        return list.length ? [groupHead(title, list.map((l) => lKey(s, l)), m.courses ? hint : ''), h('ul', { class: 'lc-checks' }, list.map((l) => box(lKey(s, l), () =>
          h('div', { class: 'lc-res' }, h('span', { class: 'lc-tag' }, l.type), h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.title)), `Bifează: ${l.title}`)))] : null;
      })) : null,
      off ? null : note(m.need ? `Capitolul devine „Gata” când bifezi toate subiectele${links.length ? (m.courses ? ' și cel puțin un curs' : ' și cel puțin o resursă') : ''}.` : 'Capitolul nu are subiecte de bifat: alege „Gata” când ai terminat.'),
      h('section', { class: 'card mt' }, h('h3', { class: 'lc-h3' }, 'Timp și opțiuni'),
        h('div', { class: 'lc-hours' }, ['Ore învățare', 'Ore practică'].map((label, i) => h('label', { class: 'lc-field' }, label, h('input', { type: 'number', min: '0', step: '0.5', inputmode: 'decimal', id: `hours-${i}`, value: hoursOf(s)[i], onchange: (e) => {
          const nextH = [...hoursOf(s)];
          const v = Number(e.target.value);
          if (e.target.value !== '' && v >= 0) nextH[i] = v;
          plan.hours[s.id] = nextH;
          persist();
          this.rerender(`#hours-${i}`);
        } })))),
        note('Orele sunt estimări; schimbă-le după cum îți merge. Mută termenele imediat.'),
        h('button', { class: 'btn lc-skip', id: 'skip', onclick: () => { if (off) delete plan.skipped[s.id]; else plan.skipped[s.id] = 1; persist(); this.rerender('#skip'); } },
          off ? 'Readu capitolul' : 'Anulează capitolul (nu-l iau în calcul)')),
      h('nav', { class: 'lc-pager', 'aria-label': 'Capitole' },
        prev ? this.link([icon('left', 15), h('span', null, h('small', null, 'Înapoi'), prev.name)], chapterPath(prev), { class: 'lc-pg' }) : h('span'),
        next ? this.link([h('span', null, h('small', null, 'Următorul'), next.name), icon('right', 15)], chapterPath(next), { class: 'lc-pg next' }) : h('span')));
  },

  progress(r, t) {
    const v = stats(r.leaves);
    const log = Object.entries(plan.log[r.id] || {}).sort(([a], [b]) => (a < b ? -1 : 1)).map(([d, x]) => [Date.parse(d), x]);
    const baseH = live(r.leaves).reduce((a, s) => a + totalHours(s) * (t.base[s.id] || 0), 0);
    const x0 = t.started ? t.start : Math.min(t.now, log[0]?.[0] ?? t.now);
    const x1 = Math.max(t.plannedEnd, t.forecastEnd, t.now + 30 * DAY);
    let real = log.filter(([d]) => d >= x0 && d <= t.now);
    if (t.started && (!real.length || real[0][0] > t.start)) real = [[t.start, baseH], ...real];
    if (!real.length || real.at(-1)[0] < t.now) real.push([t.now, v.doneH]);
    const series = [
      { name: t.started ? 'Plan' : 'Plan dacă începi azi', cls: 'plan', pts: t.started ? [[t.start, baseH], [t.plannedEnd, v.hours]] : [[t.now, v.doneH], [t.plannedEnd, v.hours]] },
      { name: 'Realizat', cls: 'real', pts: real, dots: true },
      t.started && v.left ? { name: 'Estimare', cls: 'fc', pts: [[t.now, v.doneH], [t.forecastEnd, v.hours]] } : null,
    ].filter(Boolean);
    const verdict = !v.left ? 'Roadmap terminat.' : !t.started ? 'Impact: fără dată de start nu poți vedea dacă ești în urmă. Alege una în tab-ul Plan.'
      : !t.measured ? `Impact: ritmul real se calculează după 2 săptămâni de la start și primele bife. Până atunci, estimarea e chiar planul (${fmt(t.plannedEnd)}).`
        : t.delta > 7 ? `Impact: ești în urmă cu ${span(t.delta)}. La ritmul tău termini pe ${fmt(t.forecastEnd)}, nu pe ${fmt(t.plannedEnd)}.`
          : t.delta < -7 ? `Impact: ești înainte cu ${span(-t.delta)}. Termini pe ${fmt(t.forecastEnd)}.` : `Impact: ești în grafic; termini în jur de ${fmt(t.forecastEnd)}.`;
    const legend = h('div', { class: 'lc-legend' }, series.map((s) => h('span', null, h('i', { class: `lc-key lc-key-${s.cls}` }), s.name)));

    const phases = r.phases.map((p) => ({ p, v: stats(leaves(r, [p])) })).filter((x) => x.v.total);
    const heavy = phases.filter((x) => x.v.left).sort((a, b) => b.v.left - a.v.left)[0];
    const maxH = Math.max(...phases.map((x) => x.v.hours), 1);

    const weekStart = (ms) => { const d = new Date(ms); return ms - ((d.getUTCDay() + 6) % 7) * DAY; };
    const weeks = new Map();
    for (let i = 11; i >= 0; i -= 1) weeks.set(weekStart(t.now) - i * 7 * DAY, 0);
    for (let i = 1; i < log.length; i += 1) {
      const w = weekStart(log[i][0]);
      if (weeks.has(w)) weeks.set(w, weeks.get(w) + Math.max(0, log[i][1] - log[i - 1][1]));
    }
    const wbars = [...weeks].map(([w, value]) => ({ value, tick: new Date(w).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short', timeZone: 'UTC' }), label: `Săptămâna din ${fmt(w)}` }));
    const recent = wbars.slice(-4).reduce((a, b) => a + b.value, 0) / 4;
    const active = wbars.some((b) => b.value > 0);

    return h('div', null,
      h('div', { class: 'lc-kpis mt' },
        kpi('Din drum', pct(v.percent), 'ponderat cu orele capitolelor'),
        kpi('Ore realizate', hrs(v.doneH), `din ${hrs(v.hours)}`),
        kpi('Puncte bifate', `${v.got}/${v.need}`, `${v.done}/${v.total} capitole gata`),
        kpi('Ritm', `${num(t.pace)} h/săpt.`, t.measured ? `planificat ${num(t.perWeek)} h/săpt.` : 'din plan până ai date reale', t.measured && t.pace < t.perWeek * 0.8 ? 'warn' : '')),
      card('Progres în timp', legend,
        lineChart({ series, x0, x1, now: t.now, total: v.hours, label: `Progres în timp: ${pct(v.percent)} realizat` }),
        note(verdict),
        h('details', { class: 'lc-table' }, h('summary', null, 'Vezi ca tabel'), h('table', null, h('thead', null, h('tr', null, h('th', null, 'Zi'), h('th', null, 'Ore realizate'), h('th', null, '%'))),
          h('tbody', null, real.map(([d, x]) => h('tr', null, h('td', null, fmt(d)), h('td', null, hrs(x)), h('td', null, pct(v.hours ? (x * 100) / v.hours : 0)))))))),
      card('Ore pe etapă', h('div', { class: 'lc-hbars' }, phases.map(({ p, v: pv }) => h('div', { class: 'lc-hbar', title: `${p.name}: ${hrs(pv.doneH)} din ${hrs(pv.hours)}` },
        h('div', { class: 'lc-bar-cap' }, h('span', null, p.name), h('strong', null, `${hrs(pv.doneH)} / ${hrs(pv.hours)}`)),
        h('span', { class: 'lc-hbar-track', style: { width: `${(pv.hours * 100) / maxH}%` } }, pv.doneH > 0 ? h('span', { class: 'done', style: { flexGrow: pv.doneH } }) : null, pv.left > 0 ? h('span', { class: 'left', style: { flexGrow: pv.left } }) : null)))),
        h('div', { class: 'lc-legend' }, h('span', null, h('i', { class: 'lc-key lc-key-sq' }), 'Realizat'), h('span', null, h('i', { class: 'lc-key lc-key-sq left' }), 'Rămas')),
        heavy ? note(`Impact: cel mai mult timp îl cere ${heavy.p.name}: ${hrs(heavy.v.left)}, adică ${Math.round((heavy.v.left * 100) / v.left)}% din ce mai ai.`) : null),
      card('Ore bifate pe săptămână',
        active ? columnChart({ bars: wbars, ref: t.perWeek, refLabel: `plan ${num(t.perWeek)} h`, label: 'Ore bifate în ultimele 12 săptămâni' }) : h('p', { class: 'lc-empty' }, 'Graficul se umple pe măsură ce bifezi. Fiecare zi în care deschizi pagina se salvează.'),
        active ? note(`Impact: media ultimelor 4 săptămâni e ${hrs(recent)} pe săptămână, față de ${hrs(t.perWeek)} planificate.${recent > 0 && v.left ? ` În ritmul ăsta termini pe ${fmt(t.now + (v.left / recent) * 7 * DAY)}.` : ''}`) : null));
  },

  planTab(r) {
    const body = h('div');
    const redraw = (focus) => { body.replaceChildren(this.planBody(r, redraw)); if (focus) body.querySelector(focus)?.focus({ preventScroll: true }); };
    const slider = (id, label, key, min, max, step, unit) => {
      const value = rhythm(r.id)[key];
      const out = h('strong', null, unit(value));
      return h('label', { class: 'lc-slider' }, h('span', null, label, out), h('input', { type: 'range', id, min, max: Math.max(max, value), step, value,
        oninput: (e) => { plan.rhythm[r.id] = { ...rhythm(r.id), [key]: Number(e.target.value) }; out.textContent = unit(Number(e.target.value)); persist(); redraw(); },
        onchange: () => this.rerender(`#${id}`) }));
    };
    const date = h('input', { type: 'date', id: 'start-date', value: plan.start[r.id] || '', onchange: (e) => { setStart(r, e.target.value); this.rerender('#start-date'); } });
    redraw();
    return h('section', { class: 'card mt' }, h('h3', { class: 'lc-h3' }, 'Ritmul tău'),
      h('div', { class: 'lc-sliders' }, slider('hours-day', 'Ore pe zi', 'h', 0.5, 8, 0.5, hrs), slider('days-week', 'Zile pe săptămână', 'd', 1, 7, 1, String)),
      h('div', { class: 'lc-start' }, h('label', { for: 'start-date' }, 'Data de start'), date,
        plan.start[r.id] ? null : h('button', { class: 'btn pri', onclick: () => { setStart(r, iso(today())); this.rerender('#start-date'); } }, 'Începe de azi')),
      body);
  },
  planBody(r, redraw) {
    const t = timeline(r);
    const all = live(r.leaves);
    if (!all.length) return note('Toate capitolele sunt anulate.');
    const v = stats(r.leaves);
    const status3 = !t.started || !v.left ? null : !t.measured ? ['', 'ritm real încă nemăsurat'] : t.delta > 7 ? ['warn', `▲ ${span(t.delta)} întârziere`] : t.delta < -7 ? ['', `▼ ${span(-t.delta)} avans`] : ['', '✓ în grafic'];
    const { h: perDay, d } = rhythm(r.id);
    const more = perDay + 0.5;
    const gain = Math.round(((v.left / (perDay * d)) - (v.left / (more * d))) * 7);
    const gs = goals(r);
    const goalEnd = gs.length > 1 ? t.at[gs[0].steps.at(-1).id].fc[1] : null;
    const x0 = t.from;
    const axis = Math.max(t.forecastEnd - x0, DAY);
    const X = (ms) => Math.max(0, Math.min(100, ((ms - x0) / axis) * 100));
    const readout = h('div', { class: 'lc-readout', 'aria-live': 'polite' }, 'Atinge o etapă ca să-i vezi capitolele.');
    const lane = (a, b, done, text) => {
      const say = () => { readout.textContent = text; };
      return h('span', { class: 'lc-lane', onmouseenter: say },
        goalEnd === null ? null : h('i', { class: 'lc-goal-line', style: { left: `${X(goalEnd)}%` } }),
        done ? h('em', null, '✓') : h('b', { style: { left: `min(${X(a)}%, calc(100% - 6px))`, width: `max(6px, ${X(b) - X(a)}%)` } }));
    };
    const ticks = monthTicks(x0, x0 + axis, 4).map((ms) => h('span', { style: { left: `${X(ms)}%` } }, monthFmt(ms)));
    const rows = r.phases.map((p) => {
      const steps = live(leaves(r, [p]));
      if (!steps.length) return h('div', { class: 'lc-g-row off' }, h('div', { class: 'lc-g-head' }, h('span', null, p.name), h('small', null, 'anulată')));
      const pv = stats(steps);
      const a = t.at[steps[0].id].fc[0];
      const b = t.at[steps.at(-1).id].fc[1];
      const key = `${r.id}/${p.name}`;
      const open = this.openPhases.has(key);
      return h('div', { class: 'lc-g-row' },
        h('button', { class: 'lc-g-btn', 'data-phase': p.name, 'aria-expanded': String(open), onclick: () => { readout.textContent = pv.left ? `${p.name}: ${fmt(a)} → ${fmt(b)} · ${hrs(pv.left)}` : `${p.name}: gata`; this.openPhases[open ? 'delete' : 'add'](key); redraw(`[data-phase="${CSS.escape(p.name)}"]`); } },
          h('span', { class: 'lc-g-head' }, h('span', null, `${open ? '▾' : '▸'} ${p.name}`), h('small', null, `${pct(pv.percent)} · ${pv.left ? monthFmt(b) : 'gata'}`)),
          lane(a, b, !pv.left, pv.left ? `${p.name}: ${fmt(a)} → ${fmt(b)} · ${hrs(pv.left)}` : `${p.name}: gata`)),
        open ? steps.map((s) => {
          const [f0, f1] = t.at[s.id].fc;
          const left = t.at[s.id].left;
          return this.link([h('span', { class: 'lc-g-head' }, h('span', null, s.name), h('small', null, left ? `${hrs(left)} · ${fmt(f1)} ›` : 'gata ›')), lane(f0, f1, !left, `${s.name}: ${fmt(f0)} → ${fmt(f1)}`)], chapterPath(s), { class: 'lc-g-step' });
        }) : null);
    });
    return h('div', null,
      h('div', { class: 'lc-kpis' },
        kpi(t.started ? 'Deadline (plan)' : 'Gata dacă începi azi', v.left ? fmt(t.plannedEnd) : 'Terminat'),
        t.started ? kpi('Estimat', v.left ? fmt(t.forecastEnd) : 'Terminat', status3?.[1], status3?.[0]) : kpi('Durată', span(Math.round((t.forecastEnd - t.now) / DAY))),
        kpi('Ore rămase', hrs(v.left)), kpi('Pe săptămână', hrs(t.perWeek))),
      v.left && gain > 0 && more <= 16 ? h('button', { class: 'lc-boost', onclick: () => { plan.rhythm[r.id] = { ...rhythm(r.id), h: more }; persist(); this.rerender('#hours-day'); } }, `+30 min pe zi → termini cu ${span(gain)} mai devreme`) : null,
      t.started ? h('div', { class: 'lc-versus' },
        h('div', { class: 'lc-bar' }, h('div', { class: 'lc-bar-cap' }, h('span', null, 'Planificat până azi'), h('strong', null, pct(t.expected * 100))), track(t.expected * 100, 'muted')),
        h('div', { class: 'lc-bar' }, h('div', { class: 'lc-bar-cap' }, h('span', null, 'Realizat de la start'), h('strong', null, pct(t.actual * 100))), track(t.actual * 100))) : null,
      h('h3', { class: 'lc-h3 mt' }, 'Calendar pe etape'),
      h('div', { class: 'lc-gantt' }, h('div', { class: 'lc-g-axis', 'aria-hidden': 'true' }, ticks), rows),
      goalEnd === null ? null : h('div', { class: 'lc-legend' }, h('span', null, h('i', { class: 'lc-key lc-key-goal' }), `${gs[0].title}: ${fmt(goalEnd)}`)),
      readout,
      note('Deadline-ul vine din ritmul planificat; „Estimat” din ritmul real al bifelor. Orele se schimbă pe pagina fiecărui capitol.'));
  },

  jobTab(r) {
    const j = r.job;
    const find = (n) => r.leaves.find((s) => s.name === n);
    const skills = j.skills.map(([name, chs, why]) => ({ name, why, steps: chs.map(find) }));
    const all = [...new Set(skills.flatMap((x) => x.steps))];
    const cover = stats(all);
    const weakest = skills.map((x) => ({ ...x, v: stats(x.steps) })).filter((x) => x.v.total && x.v.left).sort((a, b) => a.v.percent - b.v.percent)[0];
    const list = (items, cls = 'lc-list') => h('ul', { class: cls }, items.map((x) => h('li', null, x)));
    return h('div', null,
      h('section', { class: 'card mt lc-job' }, h('span', { class: 'lc-eyebrow' }, 'Descrierea jobului'), h('h2', null, j.title), h('p', null, j.summary),
        j.fit ? [h('h3', { class: 'lc-h3' }, 'Ți se potrivește dacă'), list(j.fit)] : null),
      j.roles ? card('Unde se folosește', h('div', { class: 'lc-roles' }, j.roles.map(([n, d]) => h('div', null, h('strong', null, n), h('span', { class: 'lc-muted' }, d))))) : null,
      card(r.id === 'python' ? 'Ce faci cu el' : 'Ce face', list(j.tasks)),
      card('O zi obișnuită', h('ol', { class: 'lc-day' }, j.day.map((x) => h('li', null, x)))),
      card('Ce cere jobul și cât ai acoperit',
        h('div', { class: 'lc-cover' }, ring(cover.percent, 64), h('div', null, h('strong', null, `Ai acoperit ${pct(cover.percent)} din competențele cerute`),
          weakest ? h('p', { class: 'lc-muted' }, `Impact: cel mai mult îți lipsește la „${weakest.name}”. Începe cu ${weakest.steps.find((s) => status(s) !== 'done' && !skipped(s))?.name || weakest.steps[0].name}.`) : null)),
        skills.map((x) => {
          const v = stats(x.steps);
          return h('div', { class: 'lc-skill' }, h('div', { class: 'lc-bar-cap' }, h('strong', null, x.name), h('span', null, pct(v.percent))), h('p', { class: 'lc-muted' }, x.why), track(v.percent, 'thin'),
            h('div', { class: 'lc-chips' }, x.steps.map((s) => this.link([dot(state(s)), s.name], chapterPath(s), { class: 'chip lc-chip' }))));
        })),
      card('Unelte folosite', h('div', { class: 'lc-chips' }, j.tools.map((x) => h('span', { class: 'chip lc-static' }, x)))),
      j.team ? card('Cu cine lucrezi', list(j.team)) : null,
      card('Traseu de carieră', h('ol', { class: 'lc-career' }, j.career.map(([lvl, d]) => h('li', null, h('strong', null, lvl), h('span', null, d))))),
      card('Cuvinte-cheie din anunțuri', h('div', { class: 'lc-chips' }, j.keywords.map((x) => h('span', { class: 'chip lc-static' }, x))), note('Impact: pune-le în CV și pe LinkedIn, acolo unde chiar le stăpânești, ca să treci de filtrele automate.')),
      card('Cum arată interviul', list(j.interview)),
      note('Descriere generală, nu din Notion. Variază după firmă și țară.'));
  },

  resources(r) {
    const items = r.leaves.filter((s) => !skipped(s)).flatMap((s) => (s.links || []).map((l) => ({ s, l, key: lKey(s, l) })));
    const types = [...new Set(items.map((x) => x.l.type))];
    const shown = items.filter((x) => (this.res.type === 'all' || x.l.type === this.res.type) && (!this.res.open || !plan.checks[x.key]));
    const done = items.filter((x) => plan.checks[x.key]).length;
    const chip = (label, on, fn, id) => h('button', { class: `chip${on ? ' on' : ''}`, id, 'aria-pressed': String(on), onclick: () => { fn(); this.rerender(`#${id}`); } }, label);
    return h('div', null,
      card('Resurse din capitole',
        h('div', { class: 'lc-bar' }, h('div', { class: 'lc-bar-cap' }, h('span', null, `${done}/${items.length} bifate`), h('strong', null, pct(items.length ? (done * 100) / items.length : 0))), track(items.length ? (done * 100) / items.length : 0)),
        h('div', { class: 'lc-chips mt-s' }, chip('Toate', this.res.type === 'all', () => { this.res.type = 'all'; }, 'rt-all'),
          types.map((ty, i) => chip(`${ty} · ${items.filter((x) => x.l.type === ty).length}`, this.res.type === ty, () => { this.res.type = ty; }, `rt-${i}`)),
          chip('Doar nebifate', this.res.open, () => { this.res.open = !this.res.open; }, 'rt-open')),
        shown.length ? h('ul', { class: 'lc-checks' }, shown.map(({ s, l, key }) => {
          const id = hid(key);
          return h('li', null, h('input', { type: 'checkbox', id, checked: !!plan.checks[key], 'aria-label': `Bifează: ${l.title}`, onchange: (e) => { check(s, key, e.target.checked); this.rerender(`#${id}`); } }),
            h('div', { class: 'lc-res' }, h('span', { class: 'lc-tag' }, l.type), h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.title), this.link(`în ${s.name}`, chapterPath(s), { class: 'lc-in' })));
        })) : h('p', { class: 'lc-empty' }, items.length ? 'Nicio resursă pentru filtrul ales.' : 'Roadmap-ul acesta nu are încă resurse pe capitole în Notion.'),
        note('Bifa de aici e aceeași cu cea din capitol: mută progresul capitolului.')),
      card('Resurse generale', h('ul', { class: 'lc-list' }, r.links.map((l) => h('li', null, h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.title))))));
  },
};
