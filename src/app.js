const Progress = createLearningProgress(COURSES);
const App = {
  route: { course: null, lesson: null }, query: '', themePop: null,
  boot() {
    Theme.init();
    try { document.body.classList.toggle('side-hidden', localStorage.getItem('dashivo-side-hidden') === 'true'); } catch {}
    this.readHash();
    this.shell();
    this.render();
    window.addEventListener('hashchange', () => { this.query = ''; this.readHash(); this.shell(); this.render(); });
    window.addEventListener('storage', e => {
      if (e.key === Progress.key || e.key === null) { Progress.load(); this.renderView(); }
    });
    document.addEventListener('click', e => {
      if (this.themePop && !e.target.closest('.theme-wrap')) this.themePop.classList.remove('on');
    });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); document.getElementById('search').focus(); }
      if (e.key === 'Escape') { this.closeSide(); this.themePop?.classList.remove('on'); }
    });
    document.getElementById('back').addEventListener('click', () => this.closeSide());
    document.getElementById('view').addEventListener('click', e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = e.target.closest('a');
      const route = anchor && /^#\/([^/]+)(?:\/([^/]+))?$/.exec(anchor.getAttribute('href') || '');
      if (route) { e.preventDefault(); this.go(route[1], route[2] || null); }
    });
  },
  readHash() {
    const match = /^#\/([^/]+)(?:\/([^/]+))?$/.exec(location.hash);
    this.route = { course: match?.[1] || null, lesson: match?.[2] || null };
  },
  go(course = null, lesson = null) {
    this.route = { course, lesson }; this.query = '';
    const hash = course ? `#/${course}${lesson ? '/' + lesson : ''}` : '#/';
    try { history.replaceState(null, '', hash); } catch {}
    this.closeSide(); this.shell(); this.render(); window.scrollTo(0, 0);
    document.getElementById('view').focus({ preventScroll: true });
  },
  link(label, course, lesson, attrs = {}) {
    return h('a', { href: course ? `#/${course}${lesson ? '/' + lesson : ''}` : '#/', ...attrs,
      onclick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); this.go(course, lesson); } }, label);
  },
  closeSide() {
    document.body.classList.remove('side-open');
    document.getElementById('side').classList.remove('on');
    document.getElementById('back').classList.remove('on');
    document.getElementById('side-toggle')?.setAttribute('aria-expanded', String(innerWidth > 960 && !document.body.classList.contains('side-hidden')));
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
    document.getElementById('side-toggle').setAttribute('aria-expanded', String(innerWidth <= 960 ? document.body.classList.contains('side-open') : !document.body.classList.contains('side-hidden')));
  },
  shell() {
    const nav = h('nav', { class: 'nav', 'aria-label': 'Studiu și carieră' }, h('div', { class: 'nav-g' }, 'ÎNVĂȚARE'));
    const home = this.link([icon('library'), 'Bibliotecă'], null, null, { class: !this.route.course ? 'on' : '' });
    if (!this.route.course) home.setAttribute('aria-current', 'page');
    nav.append(home);
    nav.append(this.link([icon('book'), 'Learning'], 'learning', null, { class: this.route.course === 'learning' ? 'on' : '', ...(this.route.course === 'learning' ? { 'aria-current': 'page' } : {}) }));
    COURSES.forEach(course => {
      const active = this.route.course === course.id;
      nav.append(this.link([icon(course.id === 'pandas' ? 'book' : 'code'), h('span', null, course.title), h('span', { class: 'cnt' }, course.count)], course.id, null,
        { class: 'learning-child' + (active ? ' on' : ''), ...(active ? { 'aria-current': 'page' } : {}) }));
    });
    nav.append(h('div', { class: 'nav-g' }, 'CARIERĂ'), this.link([icon('library'), 'Path'], 'path', null, { class: this.route.course === 'path' && !this.route.lesson ? 'on' : '', ...(this.route.course === 'path' && !this.route.lesson ? { 'aria-current': 'page' } : {}) }));
    PATHS.forEach(path => {
      const active = this.route.course === 'path' && this.route.lesson === path.id;
      nav.append(this.link(path.title, 'path', path.id, { class: 'path-child' + (active ? ' on' : ''), ...(active ? { 'aria-current': 'page' } : {}) }));
    });
    nav.append(h('a', { href: 'data-engineer-roadmap.html', class: 'path-child', 'data-roadmap-link': '' }, 'Roadmap Data Engineer ↗'));
    document.getElementById('side').replaceChildren(
      h('button', { class: 'ico-btn side-close', 'aria-label': 'Închide meniul', onclick: () => this.closeSide() }, icon('close')),
      h('div', { class: 'brand' }, h('div', { class: 'brand-logo' }, brandImg()), h('div', { class: 'brand-app' }, 'LEARNING CODE')),
      nav, h('div', { class: 'side-foot' }, 'DASHIVO', h('br'), 'DRIVE PROGRESS · v1.0'));
    const search = h('input', { id: 'search', type: 'search', placeholder: 'Caută în lecții și Path…', autocomplete: 'off', maxlength: '250', value: this.query,
      oninput: e => { this.query = e.target.value; this.renderView(); } });
    const course = COURSES.find(c => c.id === this.route.course);
    const sectionTitle = this.route.course === 'path' ? PATHS.find(p => p.id === this.route.lesson)?.title || 'Path' : this.route.course === 'learning' ? 'Learning' : null;
    this.themePop = h('div', { class: 'pop', id: 'theme-pop' });
    const themeButton = h('button', { class: 'ico-btn theme-btn', title: 'Alege designul', 'aria-label': 'Alege designul', onclick: () => {
      themeMenu(this.themePop);
      this.themePop.querySelectorAll('.ti').forEach(el => {
        el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
      });
    } }, icon('palette'));
    document.getElementById('top').replaceChildren(
      h('button', { class: 'ico-btn burger', id: 'side-toggle', 'aria-label': 'Arată sau ascunde meniul', 'aria-controls': 'side', 'aria-expanded': String(innerWidth > 960 && !document.body.classList.contains('side-hidden')), onclick: () => this.toggleSide() }, icon('menu')),
      h('div', { class: 'ttl' }, h('h1', null, sectionTitle || course?.title || 'Bibliotecă'), h('p', null, this.route.course === 'path' ? 'Roluri, competențe și Career Path' : 'Learning · Pandas și Introduction to Algorithms')),
      h('label', { class: 'search top-search' }, icon('search'), h('span', { class: 'search-label' }, 'Caută în lecții și Path'), search),
      h('div', { class: 'theme-wrap' }, themeButton, this.themePop));
  },
  render() { this.renderView(); },
  renderView() {
    const view = document.getElementById('view');
    if (this.query.trim()) { view.replaceChildren(this.searchView()); return; }
    if (!this.route.course) { document.title = 'Dashivo Learning Code'; view.replaceChildren(this.homeView()); return; }
    if (this.route.course === 'learning') {
      document.title = 'Learning · Dashivo';
      view.replaceChildren(this.route.lesson ? this.notFound() : this.learningView());
      return;
    }
    if (this.route.course === 'path') {
      const path = PATHS.find(p => p.id === this.route.lesson);
      document.title = `${path?.title || 'Path'} · Dashivo`;
      view.replaceChildren(this.route.lesson && !path ? this.notFound() : path ? this.pathView(path) : this.pathOverview());
      return;
    }
    const course = COURSES.find(c => c.id === this.route.course);
    if (!course) { view.replaceChildren(this.notFound()); return; }
    const lesson = this.route.lesson ? course.lessons.find(l => l.id === this.route.lesson) : null;
    if (this.route.lesson && !lesson) { view.replaceChildren(this.notFound()); return; }
    document.title = `${lesson?.title || course.title} · Dashivo`;
    view.replaceChildren(lesson ? this.lessonView(course, lesson) : this.courseView(course));
  },
  downloadButton() {
    return h('button', { class: 'btn', onclick: () => {
      const bytes = Uint8Array.from(atob(NOTEBOOK_BASE64), c => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/x-ipynb+json' }));
      const a = h('a', { href: url, download: 'Curs_Complet_Pandas_Data_Science_16_Capitole.ipynb' });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } }, icon('download', 15), 'Descarcă notebook Pandas');
  },
  progressNotice() {
    const messages = {
      session: 'Progresul nu poate fi salvat în acest browser. Bifele rămân doar până la reîncărcarea paginii.',
      invalid: 'Datele de progres nevalide au fost ignorate. Verifică bifele afișate.',
      incompatible: 'Progresul salvat folosește o versiune incompatibilă și nu va fi suprascris. Modificările rămân doar în sesiunea curentă.',
    };
    return Progress.warning() ? h('p', { class: 'progress-warning', role: 'alert' }, messages[Progress.warning()]) : null;
  },
  progressOverview() {
    const all = Progress.stats();
    const stats = [['Progres Learning', all, 'capitole / lecții'], ...COURSES.map(c => [c.title, Progress.stats(c.id), c.unit])];
    return h('section', { 'aria-label': 'Progres Learning' }, this.progressNotice(),
      h('div', { class: 'kpis learning-kpis' }, stats.map(([label, value, unit], i) => h('div', { class: 'card kpi', ...(i === 0 ? { 'data-learning-total': true } : {}) }, h('div', { class: 'l' }, label), h('div', { class: 'v' }, `${value.percent}%`), h('div', { class: 's' }, `${value.completed} / ${value.total} ${unit} finalizate`)))),
      h('p', { class: 'progress-note' }, 'Bifează după studiu. Progresul se păstrează în acest browser, nu în GitHub. Deschiderea paginii nu finalizează capitolul.'));
  },
  courseProgress(course) {
    const value = Progress.stats(course.id);
    return h('div', { class: 'progress-summary', 'data-course-progress': course.id },
      h('div', { class: 'progress-caption' }, h('span', null, `${value.completed} / ${value.total} ${course.unit} finalizate`), h('strong', null, `${value.percent}%`)),
      h('div', { class: 'learning-progress-track', role: 'progressbar', 'aria-label': `Progres ${course.title}`, 'aria-valuemin': 0, 'aria-valuemax': value.total, 'aria-valuenow': value.completed, 'aria-valuetext': `${value.completed} din ${value.total}, ${value.percent}%` }, h('span', { style: { width: `${value.percent}%` } })));
  },
  completionControl(course, lesson) {
    if (!Progress.isTracked(course.id, lesson.id)) return h('span', { class: 'progress-note' }, 'Pregătire · nu intră în progres');
    return h('label', { class: 'completion-control' },
      h('input', { type: 'checkbox', checked: Progress.isComplete(course.id, lesson.id), 'aria-label': `Finalizat: ${lesson.title}`, 'data-completion-key': `${course.id}/${lesson.id}`,
        onchange: e => {
          Progress.setCompleted(course.id, lesson.id, e.target.checked);
          this.renderView();
          document.querySelector(`[data-completion-key="${course.id}/${lesson.id}"]`)?.focus({ preventScroll: true });
        } }), h('span', null, 'Finalizat'));
  },
  courseCards() {
    return h('div', { class: 'grid' }, COURSES.map(c => h('section', { class: 'card c6 course-card' },
      h('div', { class: 'course-icon' }, icon(c.id === 'pandas' ? 'book' : 'code', 24)),
      h('div', { class: 'course-copy' }, h('h2', null, c.title), h('span', { class: 'muted' }, c.subtitle), h('p', null, c.description)),
      h('div', { class: 'up' }, `${c.count} ${c.unit} · În română`), this.courseProgress(c),
      h('div', { class: 'course-actions' }, this.link(['Deschide cursul', icon('right', 15)], c.id, null, { class: 'btn pri' })))));
  },
  learningView() {
    return h('section', null,
      h('nav', { class: 'crumbs', 'aria-label': 'Localizare' }, this.link('Bibliotecă'), '/', h('span', null, 'Learning')),
      h('div', { class: 'course-head' }, h('div', null, h('h2', null, 'Learning'), h('p', null, 'Pandas și Introduction to Algorithms · progres confirmat de tine'))),
      this.progressOverview(), this.courseCards(), h('p', { class: 'progress-note' }, 'Total: 16 capitole Pandas și 100 de lecții de algoritmi. Introducerea Pandas este pregătire și nu intră în procent. Bifele măsoară studiul declarat, nu competența evaluată automat.'));
  },
  homeView() {
    return h('div', null, this.progressOverview(),
      h('div', { class: 'section-heading' }, h('h2', { class: 'section-title' }, 'Cursurile tale · Learning'), this.link(['Deschide Learning', icon('right', 15)], 'learning', null, { class: 'btn sm' })), this.courseCards(),
      h('section', { class: 'card mt' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, 'Path — direcții de carieră'), h('p', null, 'Înțelege rolurile și alege un traseu de învățare cu practică și surse.'))), this.link(['Explorează Path', icon('right', 15)], 'path', null, { class: 'btn' })),
      h('section', { class: 'card mt' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, 'Materiale pentru practică'), h('p', null, 'Notebook-ul cursului se execută local în Jupyter sau VS Code.'))), this.downloadButton()));
  },
  breadcrumbs(course, lesson) {
    return h('nav', { class: 'crumbs', 'aria-label': 'Localizare' }, this.link('Bibliotecă'), '/', this.link('Learning', 'learning'), '/', this.link(course.title, course.id), lesson ? ['/', h('span', null, lesson.title)] : null);
  },
  lessonRows(course, lessons = course.lessons) {
    return h('div', { class: 'card' }, lessons.map((l, i) => h('div', { class: 'lesson-row' }, h('span', { class: 'lesson-number' }, String(i + 1).padStart(2, '0')), this.link([l.title, h('small', null, l.part)], course.id, l.id), course.id === 'path' ? null : this.completionControl(course, l), icon('right', 14))));
  },
  courseView(course) {
    return h('div', null, this.breadcrumbs(course), this.progressNotice(), this.courseProgress(course), h('div', { class: 'course-head' }, h('div', null, h('h2', null, course.title), h('p', null, `${course.count} ${course.unit} · ${course.subtitle}`)), course.id === 'pandas' ? this.downloadButton() : null), this.lessonRows(course));
  },
  lessonView(course, lesson) {
    const index = course.lessons.indexOf(lesson);
    const article = h('article', { class: 'card prose', 'aria-label': lesson.title });
    article.innerHTML = lesson.html;
    const toc = h('nav', { class: 'card lesson-toc', 'aria-label': 'Cuprinsul cursului' }, h('div', { class: 'up' }, 'Cuprins'), course.lessons.map(l => this.link(l.title, course.id, l.id, l.id === lesson.id ? { 'aria-current': 'page' } : {})));
    const previous = course.lessons[index - 1], next = course.lessons[index + 1];
    const controls = h('nav', { class: 'reader-nav', 'aria-label': 'Lecții adiacente' }, previous ? this.link([icon('left', 15), 'Precedenta'], course.id, previous.id, { class: 'btn' }) : this.link('Cuprins', course.id, null, { class: 'btn' }), next ? this.link(['Următoarea', icon('right', 15)], course.id, next.id, { class: 'btn pri' }) : this.link('Înapoi la curs', course.id, null, { class: 'btn pri' }));
    return h('div', null, this.breadcrumbs(course, lesson), this.progressNotice(), h('div', { class: 'reader-layout' }, toc, h('div', { class: 'reading' }, this.courseProgress(course), h('div', { class: 'lesson-completion' }, this.completionControl(course, lesson), h('span', { class: 'progress-note' }, 'Bifează după studiu; poți retrage bifa.')), article, controls)));
  },
  pathOverview() {
    const root = h('section', null, h('nav', { class: 'crumbs', 'aria-label': 'Localizare' }, this.link('Bibliotecă'), '/', h('span', null, 'Path')),
      h('div', { class: 'course-head' }, h('div', null, h('h2', null, 'Alege direcția. Înțelege pașii.'), h('p', null, 'Roluri, competențe și trasee de învățare, cu surse explicite.'))));
    root.append(h('section', { class: 'card' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, 'Ce diferă între cele două roluri?'), h('p', null, 'Ambele folosesc Python și SQL, dar livrează rezultate diferite.'))), PATHS.map(path => h('p', null, h('strong', null, path.title + ': '), path.focus))));
    root.append(h('div', { class: 'grid mt' }, PATHS.map(path => h('section', { class: 'card c6 course-card' },
      h('div', { class: 'course-copy' }, h('h2', null, path.title), h('div', { class: 'muted' }, path.subtitle), h('p', null, path.summary), h('p', null, h('strong', null, 'Livrabil: '), path.deliverable)),
      this.link(['Explorează rolul și traseul', icon('right', 15)], 'path', path.id, { class: 'btn pri' })))));
    root.append(h('section', { class: 'card mt' }, h('div', { class: 'card-h' }, h('div', null, h('h3', null, 'Surse, nu promisiuni'), h('p', null, 'roadmap.sh · Google ML Crash Course · DataTalksClub · Google Cloud'))), h('p', { class: 'muted' }, 'Traseele sunt o sinteză în română, cu practică și criterii de progres. Nu există o ordine universală sau o garanție de angajare. Sursele sunt atribuite în fiecare pagină; conținutul rămâne disponibil offline, iar linkurile externe cer internet.')));
    return root;
  },
  pathView(path) {
    const article = h('article', { class: 'card prose', 'aria-label': path.title });
    article.innerHTML = path.html;
    const nav = h('nav', { class: 'card lesson-toc', 'aria-label': 'Trasee de carieră' }, h('div', { class: 'up' }, 'Path'), PATHS.map(p => this.link(p.title, 'path', p.id, p.id === path.id ? { 'aria-current': 'page' } : {})), this.link('Compară rolurile', 'path'));
    return h('div', null,
      h('nav', { class: 'crumbs', 'aria-label': 'Localizare' }, this.link('Bibliotecă'), '/', this.link('Path', 'path'), '/', h('span', null, path.title)),
      h('div', { class: 'reader-layout' }, nav, h('div', { class: 'reading' }, article,
        h('nav', { class: 'reader-nav', 'aria-label': 'Navigare Path' }, this.link([icon('left', 15), 'Înapoi la Path'], 'path', null, { class: 'btn' })))));
  },
  searchView() {
    const words = normalize(this.query).split(/\s+/).filter(Boolean);
    const groups = [...COURSES, { id: 'path', title: 'Path', lessons: PATHS }].map(course => ({ course, lessons: course.lessons.filter(lesson => words.every(word => normalize(`${course.title} ${lesson.title} ${lesson.part} ${lesson.text}`).includes(word))) }));
    const count = groups.reduce((n, g) => n + g.lessons.length, 0);
    const root = h('section', null, h('div', { class: 'course-head' }, h('div', null, h('h2', null, 'Rezultatele căutării'), h('p', { role: 'status', 'aria-live': 'polite' }, `${count} rezultate pentru „${this.query}”`)), h('button', { class: 'btn', onclick: () => { this.query = ''; document.getElementById('search').value = ''; this.renderView(); document.getElementById('search').focus(); } }, 'Șterge căutarea')));
    const notice = this.progressNotice();
    if (notice) root.append(notice);
    if (!count) root.append(h('div', { class: 'card empty-state' }, icon('search', 32), h('h3', null, 'Nu am găsit lecții sau trasee'), h('p', null, 'Încearcă alt termen. Căutarea funcționează și fără diacritice.')));
    groups.filter(g => g.lessons.length).forEach(g => root.append(h('h3', { class: 'section-title' }, `${g.course.title} (${g.lessons.length})`), this.lessonRows(g.course, g.lessons)));
    return root;
  },
  notFound() {
    return h('section', { class: 'card empty-state' }, h('h2', null, 'Pagina nu a fost găsită'), h('p', null, 'Revino la bibliotecă și alege un curs sau un traseu Path.'), this.link('Deschide biblioteca', null, null, { class: 'btn pri' }));
  },
};
