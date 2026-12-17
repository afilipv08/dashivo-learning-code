# Dashivo Learning Code

Roadmap-urile [Data With Baraa](https://www.youtube.com/@DataWithBaraa) (Data Engineering, Data Analyst, Python, AI Engineering), cu progres pe fiecare pas.

- Structura roadmap-urilor îi aparține lui Baraa; descrierile în română sunt scurte rezumate.
- Date: `content/roadmaps.json` (pași, subiecte, resurse; statusurile inițiale vin din Notion), `content/chapters.json` (ce este fiecare capitol, când ești gata, unde îl folosești la job), `content/topics.json` (explicații pe subiecte), `content/jobs.json` (descrierea jobului). Textele din ultimele trei sunt generale, nu din Notion.
- Progresul se salvează în browser (nu se sincronizează între dispozitive și nu modifică Notion).

Construire: `npm ci && npm run build` (regenerează `index.html` și `assets/fonts/`). Codul: `src/store.js` (date și calcule), `src/charts.js` (grafice SVG), `src/app.js` (pagini).

## Cum se folosește

- **Parcurs**: etapele și capitolele, cu căutare și filtre după stare. Fiecare capitol are pagina lui, cu înainte/înapoi.
- **Capitol**: ce este, unde îl folosești la job, când ești gata; bife pe subiecte și resurse; ore editabile; anulare.
- **Progres**: progres în timp (plan, realizat, estimare), ore pe etapă, ore bifate pe săptămână.
- **Plan**: ore pe zi, zile pe săptămână, data de start și calendarul pe etape.
- **Jobul**: descrierea jobului și cât din competențele cerute ai acoperit.
- **Resurse**: toate resursele, filtrate după tip.

Procentul de progres ține cont de ore: un capitol de 120 h cântărește mai mult decât unul de 5 h.

## Milestone-uri și cronologie

Fiecare pas are bife pe subiecte și resurse; devine „Gata” când toate subiectele și cel puțin un curs sunt bifate. După alegerea datei de start, pagina arată planul și estimarea după ritmul real. Fiecare pas are ore estimate de învățare și practică (editabile); deadline-ul rezultă din orele pe zi pe care le planifici. Un pas poate fi anulat (și readus): nu mai intră în progres, ore și termene. Totul se salvează doar în browser.

## v3.1 (2026-12-17)

Standard vizual Dashivo: logo fin în meniu, meniu îngust, iconițe mici, fără texte tăiate, favicon propriu și doar numele aplicației în tab (`standard.css`).
