# Dashivo Learning Code

Platformă locală de studiu cu designul original **Dashivo · Drive Progress**.

## Deschidere

Deschide **[`index.html`](index.html)** în browser, prin dublu-click. Nu trebuie instalat nimic și nu este necesar internetul: cursurile, logo-urile, fonturile și notebook-ul sunt incluse în fișier.

Pe macOS, din directorul proiectului:

```bash
open index.html
```

Opțional, pentru acces printr-un server local:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Apoi deschide `http://127.0.0.1:4173`. Oprește serverul cu `Ctrl+C`. Serverul ascultă numai pe calculatorul local.

## Cursuri

- **Pandas**: introducere/configurarea mediului și toate cele 16 capitole, inclusiv exemple, exerciții rezolvate, proiect final și fișa de recapitulare.
- **Introduction to Algorithms**: 100 de lecții rescrise pentru nivel Python de bază, cu mecanismul explicat, exemplu Python independent, verificări, aplicații și limite.

Folosește cuprinsul, butoanele Precedenta/Următoarea sau căutarea globală. Căutarea verifică textul integral din ambele cursuri și acceptă termeni fără diacritice. `Cmd+K` / `Ctrl+K` pune cursorul în căutare. `Escape` închide meniul pe telefon.

Butonul paletă schimbă între **Dashivo Red**, **Midnight Orange** și **Cream Pastel**. Tema și vizibilitatea meniului sunt memorate local dacă browserul permite; nu sunt sincronizate prin GitHub. Logo-urile și fișierele comune sunt originale, nu reinterpretate; vezi [`src/dashivo/README.md`](src/dashivo/README.md).

## Path — roluri și Career Path

Secțiunea **Path** din meniu este separată de cele două cursuri și conține:

- **Data Science Engineer**: Data Science aplicat — analiză, statistică, experimente și ML, plus baze de producție.
- **Data Engineer**: pipeline-uri, modelarea datelor, stocare, orchestrare și fiabilitate.

Fiecare pagină explică rolul, competențele și colaborarea, apoi oferă șapte etape de învățare cu exerciții și criterii concrete de progres. Conținutul este inclus în căutarea globală și funcționează offline. Linkurile către Pandas și Algoritmi rămân în platformă.

Sursele atribuite includ roadmap.sh, Google Machine Learning Crash Course, programele DataTalksClub Zoomcamp și descrierile rolurilor Google Cloud. Deschiderea surselor externe necesită internet. Ordinea propusă este o sinteză, nu un traseu universal sau o garanție de angajare; certificările sunt opționale, iar unele servicii externe pot costa.

## Roadmap Data Engineer

`data-engineer-roadmap.html` este dashboard-ul interactiv al roadmap-ului *Data Engineering* (Data With Baraa), importat din Notion: 3 faze, 19 pași, 79 de sub-skill-uri bifabile. Se deschide direct în browser (dublu-click), funcționează offline și are link și din meniul platformei (**CARIERĂ → Roadmap Data Engineer**).

- **Panou** — progres total, faza curentă, timp rămas, „Continuă de aici”.
- **Traseu complet / Faze / Pas** — descriere, checklist, unelte, resurse, notițe proprii.
- **Board** — Kanban (De făcut / În lucru / Finalizat) cu drag & drop.
- **Plan & termene** — Gantt calculat din duratele roadmap-ului și data de start.
- **Resurse** — toate video-urile, documentațiile, cursurile și certificările.

Progresul se salvează în browser (`localStorage`). Pentru backup sau mutare pe alt dispozitiv: **Panou → Export JSON**, apoi **Import JSON** pe celălalt dispozitiv. Opțional poți păstra exportul în repo, de ex. `progress/data-engineer-progress.json`.

Conținutul se editează în `content/roadmap/data-engineer.json`; rulează `npm run build` (sau `node scripts/build-roadmap.mjs`) pentru a regenera pagina. Duratele Fazei 2 și 3 nu există în Notion și sunt estimări marcate „estimat”.

## Practică Pandas

Butonul **Descarcă notebook Pandas** salvează notebook-ul original `.ipynb`. Deschide-l în Jupyter sau VS Code și urmează instrucțiunile de instalare Python din curs. Platforma nu execută cod Python în browser și nu necesită conturi.

## Actualizarea materialelor

Sursele rămân în folderele originale:

- `01_Pandas_Data_Science/`: Markdown, notebook și CSV-uri de practică;
- `02_Introduction to Algorithms_Thomas H. Cormen/`: website-ul standalone, JSON canonic și Markdown exportat;
- `content/paths/`: manifestul celor două roluri și ghidurile Markdown canonice. Pentru Path, `npm run build` citește direct aceste fișiere; nu este necesar un export separat.

După modificarea surselor, regenerează pagina și verifică rezultatul:

```bash
npm ci
npm run sync:materials
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Node.js 22+ și Python 3 sunt necesare numai pentru construire/testare sau serverul local opțional. Include `index.html` regenerat în commit. `sync:materials` exportă lecțiile Cormen din JSON în Markdown și website-ul standalone, apoi reconstruiește notebook-ul din Markdown-ul Pandas. Nu edita independent exporturile: modifică sursa canonică și rulează sincronizarea. Notebook-ul generat nu păstrează rezultate de execuție vechi.

### Verificarea exemplelor Python

Pentru algoritmi este suficientă biblioteca standard. Pentru Pandas, creează un mediu dedicat și instalează dependențele cursului:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-learning.txt
python scripts/validate_examples.py --course all
```

Validatorul execută fiecare exemplu de algoritmi într-un proces separat. Pentru Pandas, verifică egalitatea textului și codului din Markdown/notebook și execută celulele în ordine, într-un director temporar; exporturile de verificare nu suprascriu CSV-urile proiectului. Verificările `assert` controlează exemple concrete, nu demonstrează corectitudinea pentru orice intrare.

## GitHub și confidențialitate

Repository-ul ales este **privat**: `afilipv08/dashivo-learning-code`. Nu este configurat hosting sau GitHub Pages. Un repository privat nu este un mecanism de protecție pentru copii ale fișierului HTML: oricine primește fișierul poate citi conținutul inclus.

Materialele pornesc din proiectul local și sunt revizuite conform standardului pedagogic din `goal-and-requirements.md`. Exemplele sunt verificabile cu validatorul de mai sus; trecerea lor nu garantează lipsa oricărei erori editoriale. Lecțiile Cormen sunt sinteze originale, nu manualul complet. Respectă drepturile asupra conținutului și logo-urilor dacă decizi ulterior să distribui sau să publici platforma.

Fonturile Inter și Montserrat sunt incluse sub licențele OFL din [`licenses/`](licenses/). Dependențele de construcție sunt fixate în `package-lock.json`; pagina finală nu accesează CDN-uri sau alte servicii.
