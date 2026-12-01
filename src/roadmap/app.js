Object.assign(ICONS, {
  dash: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14m6-12v14"/>',
  board: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  video: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/>',
  docs: '<path d="M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6"/>',
  course: '<path d="m2 9 10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
  cert: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
  repo: '<path d="M5 4a2 2 0 0 1 2-2h12v17H7a2 2 0 0 0-2 2zM5 21a2 2 0 0 1 2-2h12"/>',
  upload: '<path d="M12 21V9m-5 5 5-5 5 5M4 8V3h16v5"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',
  flag: '<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
});

const STATUS_LABEL = { todo: 'De făcut', progress: 'În lucru', done: 'Finalizat' };
const STATUS_COLOR = { todo: 'var(--muted)', progress: 'var(--info)', done: 'var(--good)' };
const RES_LABEL = { video: 'YouTube', docs: 'Documentație', course: 'Curs', book: 'Carte', cert: 'Certificare', repo: 'Repo Git' };
const RES_ICON = { video: 'video', docs: 'docs', course: 'course', book: 'book', cert: 'cert', repo: 'repo' };
const TAG_COLOR = { Coding: '#d6409f', Platform: '#c8000a', Concept: '#2f6fb8', Project: '#7b52b8', DevOps: '#b7791f', 'Version Control': '#8a6a4a', Career: '#2b8a4b', 'Big Data': '#1f9e7a' };
const PHASES = ROADMAP.phases;
const STEPS = ROADMAP.steps;
const Progress = createRoadmapProgress(ROADMAP);
const todayISO = () => new Date().toISOString().slice(0, 10);
const fmtDate = iso => iso ? new Date(iso + 'T00:00:00').toLocaleDateString('ro-RO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const months = weeks => weeks >= 4 ? `${(weeks / 4.33).toFixed(1).replace('.0', '')} luni` : `${Math.round(weeks * 10) / 10} săpt.`;

function ring(percent, size = 74, label = `${percent}%`) {
  const r = 32, c = 2 * Math.PI * r;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 74 74');
  svg.innerHTML = `<circle class="track" cx="37" cy="37" r="${r}"/><circle cx="37" cy="37" r="${r}" stroke="var(--accent)" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - percent / 100)}"/>`;
  return h('div', { class: 'ring', style: { width: size + 'px', height: size + 'px' }, role: 'img', 'aria-label': `Progres ${percent}%` }, svg, h('b', null, label));
}
const bar = (percent, cls = '') => h('div', { class: 'rm-bar ' + cls }, h('span', { style: { width: percent + '%' } }));
const statusBadge = st => h('span', { class: 'badge rm-status', style: { '--c': STATUS_COLOR[st] } }, h('i', { class: 'rm-dot' }), STATUS_LABEL[st]);
const tagBadge = t => h('span', { class: 'badge', style: { '--c': TAG_COLOR[t] || 'var(--muted)' } }, t);
const phaseOf = step => PHASES.find(p => p.id === step.phase);

const App = {
  route: { view: '', id: null }, query: '', themePop: null, resFilter: 'all', tagFilter: 'all',
  boot() {
    Theme.init();
    try { document.body.classList.toggle('side-hidden', localStorage.getItem('dashivo-side-hidden') === 'true'); } catch {}
    this.readHash(); this.shell(); this.render();
    window.addEventListener('hashchange', () => { this.readHash(); this.shell(); this.render(); });
    window.addEventListener('storage', e => { if (e.key === Progress.key || e.key === null) { Progress.load(); this.render(); } });
    document.addEventListener('click', e => { if (this.themePop && !e.target.closest('.theme-wrap')) this.themePop.classList.remove('on'); });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); document.getElementById('search').focus(); }
      if (e.key === 'Escape') { this.closeSide(); this.themePop?.classList.remove('on'); }
    });
    document.getElementById('back').addEventListener('click', () => this.closeSide());
  },
  readHash() {
    const m = /^#\/([a-z]+)(?:\/([a-z0-9-]+))?$/.exec(location.hash);
    this.route = { view: m?.[1] || '', id: m?.[2] || null };
  },
  href(view, id) { return view ? `#/${view}${id ? '/' + id : ''}` : '#/'; },
  go(view = '', id = null) {
    this.route = { view, id }; this.query = '';
    try { history.replaceState(null, '', this.href(view, id)); } catch {}
    this.closeSide(); this.shell(); this.render(); window.scrollTo(0, 0);
    document.getElementById('view').focus({ preventScroll: true });
  },
  link(label, view, id, attrs = {}) {
    return h('a', { href: this.href(view, id), ...attrs, onclick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); this.go(view, id); } }, label);
  },
  closeSide() {
    document.body.classList.remove('side-open');
    document.getElementById('side').classList.remove('on');
    document.getElementById('back').classList.remove('on');
  },
  toggleSide() {
    if (innerWidth <= 960) {
      const open = document.body.classList.toggle('side-open');
      document.getElementById('side').classList.toggle('on', open);
      document.getElementById('back').classList.toggle('on', open);
    } else {
      document.body.classList.toggle('side-hidden');
      try { localStorage.setItem('dashivo-side-hidden', String(document.body.classList.contains('side-hidden'))); } catch {}
    }
  },
  shell() {
    const r = this.route;
    const item = (label, ic, view, id, cnt, extra = '') => {
      const on = r.view === view && (r.id || null) === (id || null);
      return this.link([icon(ic), h('span', null, label), cnt != null ? h('span', { class: 'cnt' }, cnt) : null], view, id, { class: extra + (on ? ' on' : ''), ...(on ? { 'aria-current': 'page' } : {}) });
    };
    const nav = h('nav', { class: 'nav', 'aria-label': 'Roadmap' },
      h('div', { class: 'nav-g' }, 'ROADMAP'),
      item('Panou', 'dash', '', null),
      item('Traseu complet', 'map', 'roadmap', null, STEPS.length),
      item('Board', 'board', 'board', null),
      item('Plan & termene', 'calendar', 'plan', null),
      item('Resurse', 'link', 'resurse', null),
      h('div', { class: 'nav-g' }, 'FAZE'),
      PHASES.map(p => { const s = Progress.stats(x => x.phase === p.id); return item(`#${p.number} ${p.title}`, 'flag', 'faza', p.id, `${s.done}/${s.steps}`, 'path-child'); }),
      h('div', { class: 'nav-g' }, 'DASHIVO'),
      h('a', { href: 'index.html' }, icon('back'), h('span', null, 'Learning Code')),
      h('a', { href: 'index.html#/path/data-engineer' }, icon('book'), h('span', null, 'Ghid Path · Data Engineer')));
    document.getElementById('side').replaceChildren(
      h('button', { class: 'ico-btn side-close', 'aria-label': 'Închide meniul', onclick: () => this.closeSide() }, icon('close')),
      h('div', { class: 'brand' }, h('div', { class: 'brand-logo' }, brandImg()), h('div', { class: 'brand-app' }, 'DATA ENGINEER ROADMAP')),
      nav, h('div', { class: 'side-foot' }, 'DASHIVO', h('br'), 'DRIVE PROGRESS · ROADMAP v1.0'));
    const search = h('input', { id: 'search', type: 'search', placeholder: 'Caută pași, skill-uri, unelte…', autocomplete: 'off', maxlength: '120', value: this.query,
      oninput: e => { this.query = e.target.value; this.renderView(); } });
    this.themePop = h('div', { class: 'pop', id: 'theme-pop' });
    const titles = { '': 'Panou', roadmap: 'Traseu complet', board: 'Board', plan: 'Plan & termene', resurse: 'Resurse', faza: PHASES.find(p => p.id === r.id)?.title || 'Fază', pas: STEPS.find(s => s.id === r.id)?.title || 'Pas' };
    document.getElementById('top').replaceChildren(
      h('button', { class: 'ico-btn burger', id: 'side-toggle', 'aria-label': 'Arată sau ascunde meniul', 'aria-controls': 'side', onclick: () => this.toggleSide() }, icon('menu')),
      h('div', { class: 'ttl' }, h('h1', null, titles[r.view] ?? 'Roadmap'), h('p', null, 'Data Engineering Roadmap · Data With Baraa')),
      h('label', { class: 'search top-search' }, icon('search'), h('span', { class: 'search-label' }, 'Caută în roadmap'), search),
      h('div', { class: 'theme-wrap' }, h('button', { class: 'ico-btn theme-btn', title: 'Alege designul', 'aria-label': 'Alege designul', onclick: () => themeMenu(this.themePop) }, icon('palette')), this.themePop));
  },
  render() { this.shell(); this.renderView(); },
  renderView() {
    const view = document.getElementById('view'), r = this.route;
    const notice = this.notice();
    let body;
    if (this.query.trim()) body = this.searchView();
    else if (r.view === '') body = this.dashboard();
    else if (r.view === 'roadmap') body = this.roadmapView(null);
    else if (r.view === 'faza' && PHASES.some(p => p.id === r.id)) body = this.roadmapView(r.id);
    else if (r.view === 'pas' && STEPS.some(s => s.id === r.id)) body = this.stepView(STEPS.find(s => s.id === r.id));
    else if (r.view === 'board') body = this.boardView();
    else if (r.view === 'plan') body = this.planView();
    else if (r.view === 'resurse') body = this.resourcesView();
    else body = h('div', { class: 'card empty-state' }, h('h2', null, 'Pagina nu există'), h('p', null, 'Ruta nu corespunde niciunui pas.'), this.link('Înapoi la panou', '', null, { class: 'btn pri' }));
    document.title = `${document.querySelector('.ttl h1')?.textContent || 'Roadmap'} · Data Engineer Roadmap`;
    view.replaceChildren(...[notice, body].filter(Boolean));
  },
  notice() {
    const w = Progress.warning();
    if (!w) return null;
    return h('p', { class: 'progress-warning', role: 'alert' }, w === 'session' ? 'Browserul nu permite salvarea locală: bifele rămân doar până la reîncărcare. Folosește Export JSON pentru backup.' : 'Datele salvate erau nevalide și au fost înlocuite cu starea din Notion.');
  },
  /* ---------- Panou ---------- */
  dashboard() {
    const all = Progress.stats();
    const current = PHASES.find(p => Progress.stats(s => s.phase === p.id).done < Progress.stats(s => s.phase === p.id).steps) || PHASES[PHASES.length - 1];
    const sched = Progress.schedule(todayISO());
    const finish = sched[sched.length - 1].to;
    const kpis = h('div', { class: 'kpis rm-kpis' },
      h('div', { class: 'card kpi', 'data-kpi': 'total' }, h('div', { class: 'l' }, 'Progres total'), h('div', { class: 'v' }, `${all.percent}%`), h('div', { class: 's' }, `${all.itemsDone} / ${all.itemsTotal} sub-skill-uri`)),
      h('div', { class: 'card kpi', 'data-kpi': 'steps' }, h('div', { class: 'l' }, 'Pași finalizați'), h('div', { class: 'v' }, `${all.done}/${all.steps}`), h('div', { class: 's' }, `${all.progress} în lucru · ${all.todo} de făcut`)),
      h('div', { class: 'card kpi' }, h('div', { class: 'l' }, 'Faza curentă'), h('div', { class: 'v rm-v-sm' }, `#${current.number} ${current.title}`), h('div', { class: 's' }, current.motto)),
      h('div', { class: 'card kpi' }, h('div', { class: 'l' }, 'Timp rămas estimat'), h('div', { class: 'v' }, months(all.weeksLeft)), h('div', { class: 's' }, `finalizare ≈ ${fmtDate(finish)}`)));
    const phaseCards = h('div', { class: 'rm-phases' }, PHASES.map(p => {
      const s = Progress.stats(x => x.phase === p.id);
      return h('div', { class: 'card rm-phase', 'data-phase': p.id },
        h('div', { class: 'rm-phase-head' }, ring(s.percent), h('div', null, h('div', { class: 'up' }, `Faza ${p.number}`), h('h3', null, p.title), h('p', null, p.motto))),
        h('div', { class: 'rm-phase-meta' }, h('span', null, `${s.done}/${s.steps} pași`), h('span', null, `${s.itemsDone}/${s.itemsTotal} sub-skill-uri`), h('span', null, months(s.weeksTotal))),
        h('ol', { class: 'rm-mini-steps' }, STEPS.filter(x => x.phase === p.id).map(x => h('li', { class: 'st-' + Progress.get(x.id).status }, this.link([h('i', { class: 'rm-dot' }), x.title], 'pas', x.id)))),
        this.link(['Deschide faza', icon('right', 14)], 'faza', p.id, { class: 'btn' }));
    }));
    const active = STEPS.filter(s => Progress.get(s.id).status === 'progress');
    const next = STEPS.find(s => Progress.get(s.id).status === 'todo');
    const focus = h('div', { class: 'card rm-focus' },
      h('div', { class: 'card-h' }, h('div', null, h('h3', null, 'Continuă de aici'), h('p', null, 'Pașii în lucru și următorul sub-skill de bifat'))),
      active.length ? active.map(s => this.focusRow(s)) : h('p', { class: 'muted' }, 'Niciun pas în lucru.'),
      next ? h('div', { class: 'rm-next' }, h('span', { class: 'up' }, 'Următorul pas'), this.link(next.title, 'pas', next.id), h('button', { class: 'btn sm', onclick: () => { Progress.setStatus(next.id, 'progress'); this.render(); } }, 'Începe')) : null);
    const tags = [...new Set(STEPS.flatMap(s => s.tags))];
    const tagCard = h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, 'Progres pe categorii'), h('p', null, 'Sub-skill-uri bifate pe tag'))),
      h('div', { class: 'rm-tags' }, tags.map(t => { const s = Progress.stats(x => x.tags.includes(t)); return h('div', { class: 'rm-tagrow' }, h('span', { class: 'rm-tagname' }, tagBadge(t)), bar(s.percent), h('b', null, `${s.percent}%`)); })));
    const statusCard = h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, 'Distribuție status'), h('p', null, `${all.steps} pași în total`))),
      h('div', { class: 'rm-stack' }, ['done', 'progress', 'todo'].map(st => h('span', { style: { flex: String(all[st] || 0.0001), background: STATUS_COLOR[st] }, title: `${STATUS_LABEL[st]}: ${all[st]}` }))),
      h('div', { class: 'rm-legend' }, ['done', 'progress', 'todo'].map(st => h('span', null, h('i', { style: { background: STATUS_COLOR[st] } }), `${STATUS_LABEL[st]} · ${all[st]}`))));
    return h('div', { class: 'rm-wrap' }, this.hero(), kpis, h('h2', { class: 'section-title' }, 'Faze'), phaseCards,
      h('div', { class: 'rm-grid2' }, focus, h('div', { class: 'rm-col' }, statusCard, tagCard)), this.dataCard());
  },
  hero() {
    return h('div', { class: 'card rm-hero' },
      h('div', null, h('div', { class: 'up' }, 'Data With Baraa · importat din Notion'), h('h2', null, 'Your Data Engineering Journey'),
        h('p', null, `${PHASES.length} faze, ${STEPS.length} pași și ${STEPS.reduce((n, s) => n + s.skills.length, 0)} de sub-skill-uri. Bifează fiecare sub-skill pe măsură ce îl stăpânești; statusul pasului se actualizează automat, iar progresul rămâne salvat în browser.`)),
      h('div', { class: 'rm-hero-links' }, ROADMAP.source.links.map(l => h('a', { class: 'btn sm', href: l.url, target: '_blank', rel: 'noopener noreferrer' }, icon(/youtube|youtu|bit\.ly/.test(l.url) ? 'video' : 'link', 14), l.label))));
  },
  focusRow(s) {
    const cur = Progress.get(s.id), idx = cur.items.findIndex(x => !x), f = Math.round(Progress.fraction(s.id) * 100);
    return h('div', { class: 'rm-focus-row' },
      h('div', { class: 'rm-focus-top' }, this.link(s.title, 'pas', s.id, { class: 'rm-focus-title' }), h('span', { class: 'muted' }, `${f}%`)), bar(f),
      idx >= 0 ? h('label', { class: 'rm-check' }, h('input', { type: 'checkbox', onchange: e => { Progress.setItem(s.id, idx, e.target.checked); this.render(); } }), h('span', null, s.skills[idx])) : null);
  },
  dataCard() {
    const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async e => {
      const f = e.target.files[0]; if (!f) return;
      try { Progress.importJSON(await f.text()); this.toast('Progres importat.'); } catch { this.toast('Fișier nevalid — nimic nu a fost schimbat.'); }
      this.render();
    } });
    return h('div', { class: 'card rm-data' },
      h('div', { class: 'card-h' }, h('div', null, h('h3', null, 'Backup și GitHub'), h('p', null, `Progresul stă în acest browser${Progress.updated() ? ' · ultima modificare ' + new Date(Progress.updated()).toLocaleString('ro-RO') : ''}. Exportă-l ca JSON pentru alt dispozitiv sau pentru commit în repo (progress/data-engineer-progress.json).`))),
      h('div', { class: 'course-actions' },
        h('button', { class: 'btn pri', onclick: () => this.download() }, icon('download', 15), 'Export JSON'),
        h('button', { class: 'btn', onclick: () => file.click() }, icon('upload', 15), 'Import JSON'), file,
        h('button', { class: 'btn', onclick: () => this.copyJSON() }, icon('docs', 15), 'Copiază JSON'),
        h('button', { class: 'btn', 'data-reset': '', onclick: e => {
          const b = e.currentTarget;
          if (b.dataset.armed) { Progress.reset(); this.toast('Revenit la statusurile din Notion.'); this.render(); return; }
          b.dataset.armed = '1'; b.lastChild.textContent = 'Confirmă reset (bifele locale se pierd)';
          setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.lastChild.textContent = 'Reset la Notion'; } }, 5000);
        } }, icon('reset', 15), h('span', null, 'Reset la Notion'))));
  },
  async copyJSON() {
    try { await navigator.clipboard.writeText(Progress.exportJSON()); this.toast('JSON copiat — salvează-l într-un fișier sau lipește-l în repo.'); }
    catch { this.toast('Copierea a fost blocată de browser — folosește Export JSON.'); }
  },
  download() {
    const url = URL.createObjectURL(new Blob([Progress.exportJSON()], { type: 'application/json' }));
    const a = h('a', { href: url, download: 'data-engineer-progress.json' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  toast(msg) {
    const t = h('div', { class: 'rm-toast', role: 'status' }, msg);
    document.body.append(t); setTimeout(() => t.remove(), 2600);
  },
  /* ---------- Traseu / fază ---------- */
  stepCard(s, compact = false) {
    const cur = Progress.get(s.id), f = Math.round(Progress.fraction(s.id) * 100), done = cur.items.filter(Boolean).length;
    return h('article', { class: `card rm-step st-${cur.status}`, 'data-step': s.id },
      h('div', { class: 'rm-step-top' }, statusBadge(cur.status), h('span', { class: 'rm-dur' }, s.duration)),
      h('h3', null, this.link(s.title, 'pas', s.id)),
      compact ? null : h('p', { class: 'rm-step-what' }, s.what),
      h('div', { class: 'rm-step-tags' }, s.tags.map(tagBadge)),
      h('div', { class: 'rm-step-prog' }, bar(f), h('span', null, `${done}/${s.skills.length}`)));
  },
  roadmapView(phaseId) {
    const phases = phaseId ? PHASES.filter(p => p.id === phaseId) : PHASES;
    const tags = ['all', ...new Set(STEPS.flatMap(s => s.tags))];
    const chips = h('div', { class: 'rm-chips', role: 'group', 'aria-label': 'Filtru categorie' }, tags.map(t => h('button', { class: 'rm-chip' + (this.tagFilter === t ? ' on' : ''), 'aria-pressed': String(this.tagFilter === t), onclick: () => { this.tagFilter = t; this.renderView(); } }, t === 'all' ? 'Toate' : t)));
    return h('div', { class: 'rm-wrap' }, chips, phases.map(p => {
      const s = Progress.stats(x => x.phase === p.id);
      const list = STEPS.filter(x => x.phase === p.id && (this.tagFilter === 'all' || x.tags.includes(this.tagFilter)));
      return h('section', { class: 'rm-phase-sec' },
        h('div', { class: 'rm-phase-band' }, h('span', { class: 'rm-num' }, `#${p.number}`), h('div', { class: 'rm-band-copy' }, h('h2', null, p.title), h('p', null, p.summary)), ring(s.percent, 64)),
        list.length ? h('div', { class: 'rm-steps' }, list.map((x, i) => h('div', { class: 'rm-step-wrap' }, h('span', { class: 'rm-idx' }, String(STEPS.indexOf(x) + 1).padStart(2, '0')), this.stepCard(x)))) : h('p', { class: 'muted' }, 'Niciun pas cu această categorie în fază.'));
    }));
  },
  /* ---------- Pas ---------- */
  stepView(s) {
    const cur = Progress.get(s.id), p = phaseOf(s), f = Math.round(Progress.fraction(s.id) * 100);
    const i = STEPS.indexOf(s), prev = STEPS[i - 1], next = STEPS[i + 1];
    const seg = h('div', { class: 'rm-seg', role: 'radiogroup', 'aria-label': 'Status pas' }, Progress.STATUSES.map(st => h('button', { class: 'rm-seg-b' + (cur.status === st ? ' on' : ''), role: 'radio', 'aria-checked': String(cur.status === st), style: { '--c': STATUS_COLOR[st] }, onclick: () => { Progress.setStatus(s.id, st); this.render(); } }, STATUS_LABEL[st])));
    const checklist = h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, '🔥 Must-learn'), h('p', null, s.skillsAdded ? 'Checklist completat de Dashivo (lipsea sau era incomplet în Notion)' : 'Checklist din roadmap — bifează ce stăpânești')), h('span', { class: 'sp' }), h('b', { class: 'rm-count' }, `${cur.items.filter(Boolean).length}/${s.skills.length}`)),
      h('div', { class: 'rm-checklist' }, s.skills.map((label, idx) => h('label', { class: 'rm-check' + (cur.items[idx] ? ' on' : '') },
        h('input', { type: 'checkbox', checked: cur.items[idx], 'aria-label': `Bifat: ${label}`, onchange: e => { Progress.setItem(s.id, idx, e.target.checked); this.render(); } }), h('span', null, label)))));
    const groups = Object.keys(RES_LABEL).map(t => [t, s.resources.filter(r => r.type === t)]).filter(([, l]) => l.length);
    const resources = h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, '📚 Resurse'), h('p', null, `${s.resources.length} linkuri externe`))),
      groups.length ? groups.map(([t, l]) => h('div', { class: 'rm-resgroup' }, h('div', { class: 'up' }, RES_LABEL[t]), l.map(r => this.resLink(r)))) : h('p', { class: 'muted' }, 'Roadmap-ul nu are resurse pentru acest pas. Folosește checklist-ul ca ghid și notează-ți sursele mai jos.'));
    let timer;
    const notes = h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, '📝 Notițele mele'), h('p', null, 'Se salvează automat în browser și intră în exportul JSON'))),
      h('textarea', { class: 'rm-notes', rows: 5, placeholder: 'Ce am învățat, linkuri, întrebări, idei de proiect…', 'aria-label': 'Notițe', oninput: e => { clearTimeout(timer); timer = setTimeout(() => Progress.setNotes(s.id, e.target.value), 300); } }, cur.notes));
    return h('div', { class: 'rm-wrap' },
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, this.link('Panou', '', null), h('span', null, '›'), this.link(`#${p.number} ${p.title}`, 'faza', p.id), h('span', null, '›'), h('span', null, s.title)),
      h('div', { class: 'card rm-step-hero' },
        h('div', { class: 'rm-step-hero-copy' },
          h('div', { class: 'rm-step-tags' }, h('span', { class: 'badge' }, `Pas ${i + 1} / ${STEPS.length}`), s.tags.map(tagBadge), h('span', { class: 'badge', style: { '--c': 'var(--warn)' } }, `⏱ ${s.duration}`)),
          h('h2', null, s.title), h('p', null, s.what), h('p', { class: 'muted' }, s.why), seg,
          h('div', { class: 'rm-meta' }, h('span', null, `Status în Notion la import: ${STATUS_LABEL[s.notionStatus]}`), cur.startedAt ? h('span', null, `Început: ${fmtDate(cur.startedAt)}`) : null, cur.doneAt ? h('span', null, `Finalizat: ${fmtDate(cur.doneAt)}`) : null)),
        ring(f, 110)),
      h('div', { class: 'rm-grid2' },
        h('div', { class: 'rm-col' }, checklist, notes),
        h('div', { class: 'rm-col' },
          s.tools.length || s.recommendation ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, '🧰 Unelte'))),
            s.tools.length ? h('div', { class: 'rm-chips' }, s.tools.map(t => h('span', { class: 'rm-chip static' }, t))) : null,
            s.recommendation ? h('div', { class: 'rm-reco' }, h('b', null, '✅ Recomandare'), h('p', null, s.recommendation)) : null) : null,
          resources)),
      h('div', { class: 'reader-nav' }, prev ? this.link([icon('left', 14), prev.title], 'pas', prev.id, { class: 'btn' }) : h('span'), next ? this.link([next.title, icon('right', 14)], 'pas', next.id, { class: 'btn' }) : h('span')));
  },
  resLink(r) {
    return h('a', { class: 'rm-res', href: r.url, target: '_blank', rel: 'noopener noreferrer' }, h('span', { class: 'rm-res-ic' }, icon(RES_ICON[r.type] || 'link', 16)), h('span', { class: 'rm-res-l' }, r.label), icon('right', 14));
  },
  /* ---------- Board ---------- */
  boardView() {
    const cols = Progress.STATUSES.map(st => {
      const list = STEPS.filter(s => Progress.get(s.id).status === st);
      return h('section', { class: 'rm-col-board', 'data-col': st,
        ondragover: e => { e.preventDefault(); e.currentTarget.classList.add('over'); },
        ondragleave: e => e.currentTarget.classList.remove('over'),
        ondrop: e => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (id) { Progress.setStatus(id, st); this.render(); } } },
        h('div', { class: 'rm-col-h' }, statusBadge(st), h('b', null, list.length)),
        list.map(s => {
          const card = this.stepCard(s, true);
          card.setAttribute('draggable', 'true');
          card.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', s.id));
          card.append(h('select', { class: 'rm-move', 'aria-label': `Mută ${s.title}`, onchange: e => { Progress.setStatus(s.id, e.target.value); this.render(); } },
            Progress.STATUSES.map(o => h('option', { value: o, ...(o === st ? { selected: true } : {}) }, STATUS_LABEL[o]))));
          return card;
        }));
    });
    return h('div', { class: 'rm-wrap' }, h('p', { class: 'progress-note' }, 'Trage cardurile între coloane (sau folosește selectorul de pe card). „Finalizat” bifează automat toate sub-skill-urile pasului.'), h('div', { class: 'rm-board' }, cols));
  },
  /* ---------- Plan ---------- */
  planView() {
    const sched = Progress.schedule(todayISO());
    const first = sched[0].from, last = sched[sched.length - 1].to;
    const span = Math.max(1, (new Date(last) - new Date(first)) / 86400000);
    const pos = d => ((new Date(d) - new Date(first)) / 86400000) / span * 100;
    const input = h('input', { type: 'date', value: Progress.startDate() || todayISO(), 'aria-label': 'Data de început', onchange: e => { Progress.setStartDate(e.target.value || null); this.render(); } });
    return h('div', { class: 'rm-wrap' },
      h('div', { class: 'card rm-plan-head' },
        h('div', null, h('h3', null, 'Plan calculat din duratele roadmap-ului'), h('p', { class: 'muted' }, 'Pașii nefinalizați sunt așezați în ordine, cu durata rămasă proporțională cu sub-skill-urile nebifate. Duratele Fazei 2 și 3 sunt estimări Dashivo.')),
        h('label', { class: 'fld rm-date' }, h('span', { class: 'up' }, 'Încep de la'), input),
        h('div', { class: 'rm-plan-kpi' }, h('span', { class: 'up' }, 'Finalizare estimată'), h('b', null, fmtDate(last)))),
      h('div', { class: 'card rm-gantt' }, PHASES.map(p => [h('div', { class: 'rm-g-phase' }, `#${p.number} ${p.title}`),
        STEPS.filter(s => s.phase === p.id).map(s => {
          const it = sched.find(x => x.id === s.id), st = Progress.get(s.id).status;
          return h('div', { class: 'rm-g-row st-' + st },
            h('div', { class: 'rm-g-label' }, this.link(s.title, 'pas', s.id), h('small', null, st === 'done' ? `finalizat ${fmtDate(Progress.get(s.id).doneAt)}` : `${fmtDate(it.from)} → ${fmtDate(it.to)}`)),
            h('div', { class: 'rm-g-track' }, st === 'done' ? h('span', { class: 'rm-g-done' }, '✓') : h('span', { class: 'rm-g-bar', style: { left: pos(it.from) + '%', width: Math.max(1.5, pos(it.to) - pos(it.from)) + '%' }, title: `${it.weeksLeft} săpt. rămase` })));
        })])));
  },
  /* ---------- Resurse ---------- */
  resourcesView() {
    const all = [...STEPS.flatMap(s => s.resources.map(r => ({ ...r, step: s }))), ...ROADMAP.courses.map(r => ({ ...r, step: null }))];
    const seen = new Set(), unique = all.filter(r => !seen.has(r.url + (r.step?.id || '')) && seen.add(r.url + (r.step?.id || '')));
    const types = ['all', ...Object.keys(RES_LABEL).filter(t => unique.some(r => r.type === t))];
    const list = unique.filter(r => this.resFilter === 'all' || r.type === this.resFilter);
    return h('div', { class: 'rm-wrap' },
      h('div', { class: 'rm-chips' }, types.map(t => h('button', { class: 'rm-chip' + (this.resFilter === t ? ' on' : ''), 'aria-pressed': String(this.resFilter === t), onclick: () => { this.resFilter = t; this.renderView(); } }, t === 'all' ? `Toate · ${unique.length}` : `${RES_LABEL[t]} · ${unique.filter(r => r.type === t).length}`))),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, 'Cursuri recomandate (general)'), h('p', null, 'Lista de la începutul roadmap-ului; unele sunt linkuri afiliate sau cursuri plătite'))),
        list.filter(r => !r.step).map(r => this.resLink(r))),
      PHASES.map(p => h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, `#${p.number} ${p.title}`))),
        STEPS.filter(s => s.phase === p.id).map(s => { const l = list.filter(r => r.step === s); return l.length ? h('div', { class: 'rm-resgroup' }, h('div', { class: 'up' }, s.title), l.map(r => this.resLink(r))) : null; }))));
  },
  /* ---------- Căutare ---------- */
  searchView() {
    const words = normalize(this.query).split(/\s+/).filter(Boolean);
    const hits = STEPS.filter(s => { const t = normalize([s.title, s.what, s.why, s.tags.join(' '), s.tools.join(' '), s.skills.join(' '), s.recommendation].join(' ')); return words.every(w => t.includes(w)); });
    return h('div', { class: 'rm-wrap' }, h('p', { class: 'progress-note', role: 'status' }, `${hits.length} rezultate pentru „${this.query}”`),
      hits.length ? h('div', { class: 'rm-steps' }, hits.map(s => this.stepCard(s))) : h('div', { class: 'card empty-state' }, h('p', null, 'Niciun pas nu conține toate cuvintele căutate.')));
  },
};
