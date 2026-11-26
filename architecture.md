---
id: dashvio-architecture
type: architecture-design
status: draft
title: Arhitectura materialelor de studiu
parent: dashvio-goals
---

## Topologie
Un constructor Node citește Markdown-ul Pandas, JSON-ul Cormen și notebook-ul original și produce `index.html`, autonom. Interfața rulează integral în browser, inclusiv prin `file://`; nu există API sau backend. Generarea separată nu rescrie sursele educaționale și permite studiu offline, fără instalare. Reviziile editoriale se fac în sursele canonice, nu în HTML-ul platformei.

## Dependențe și limite
Modulul `dashvio-content` produce lecții cu `id`, `title`, `part`, `html` sanitizat, `text` pentru căutare și marcaj explicit pentru unitățile măsurabile. Modulul `dashvio-reader` consumă numai aceste date incluse la generare, fără acces runtime la fișierele sursă sau servicii externe. Starea de progres este modelată separat de randare și persistată local, în date versionate, prin `localStorage`; nu există sincronizare între origini sau dispozitive. Notebook-ul este inclus byte-identic pentru descărcare, nu execuție.

Pandas are o introducere și 16 capitole. Fișa de recapitulare rămâne în ultimul capitol, cu titlu secundar. Cele 100 de lecții Cormen păstrează teoria, exemplul și aplicația din JSON. Generarea platformei nu elimină exemple sau exerciții. Reviziile editoriale păstrează titlurile și ordinea, dar pot înlocui explicațiile și exemplele cu variante mai clare și corecte.

## Trasee de carieră
Manifestul și cele două documente Markdown din `content/paths/` sunt sursele canonice Path. Constructorul le sanitizează și le include în HTML ca `PATHS`, separat de `COURSES`: două trasee nu devin artificial un al treilea curs și nu schimbă numărul lecțiilor existente.

Rutele `#/learning`, `#/pandas`, `#/algoritmi`, `#/path`, `#/path/data-science-engineer` și `#/path/data-engineer` folosesc același router intern. Căutarea include ambele seturi de conținut. Linkurile Markdown către cursuri sunt preluate de router pentru a păstra navigarea și când history/hash sunt restricționate. Linkurile externe către surse necesită internet numai la accesarea lor; pagina nu descarcă automat surse sau date.

## Sincronizare editorială
JSON-ul Cormen este canonic pentru cele 100 de lecții; Markdown-ul și website-ul standalone se exportă din el. Markdown-ul Pandas este canonic pentru explicații și cod; notebook-ul este regenerat cu aceleași texte și celule Python, fără rezultate de execuție persistate. `scripts/sync-materials.mjs` actualizează exporturile separat de constructorul platformei.

Exemplele Cormen se verifică în procese Python independente, iar celulele Pandas în ordine, într-un director temporar, cu dependențele din `requirements-learning.txt`. Aceasta verifică exemplele concrete, nu înlocuiește justificările de corectitudine sau complexitate.

## Design original
CSS-ul comun, motorul de teme și logo-urile sunt copiate nemodificate din `Reusable_Skill_Dashboards/reference-app`, utilizat și de dashboardurile Data Science Learning și SP500. Proveniența este în `src/dashivo/README.md`. Adaptările cursurilor sunt separate. Fonturile Inter și Montserrat, inclusiv diacriticele românești, sunt incluse local pentru a păstra tipografia offline; licențele OFL sunt în `licenses/`.

Nu se importă modelul TaskFlow, conturi sau funcționalități financiare. Interfața și cursurile rămân în română.

## Publicare
Repository-ul GitHub este privat. Nu se configurează hosting, GitHub Pages sau conexiuni către serviciile celorlalte proiecte.
