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
- **Introduction to Algorithms**: toate cele 100 de lecții existente, cu teorie, exemplu și aplicație.

Folosește cuprinsul, butoanele Precedenta/Următoarea sau căutarea globală. Căutarea verifică textul integral din ambele cursuri și acceptă termeni fără diacritice. `Cmd+K` / `Ctrl+K` pune cursorul în căutare. `Escape` închide meniul pe telefon.

Butonul paletă schimbă între **Dashivo Red**, **Midnight Orange** și **Cream Pastel**. Tema și vizibilitatea meniului sunt memorate local dacă browserul permite; nu sunt sincronizate prin GitHub. Logo-urile și fișierele comune sunt originale, nu reinterpretate; vezi [`src/dashivo/README.md`](src/dashivo/README.md).

## Practică Pandas

Butonul **Descarcă notebook Pandas** salvează notebook-ul original `.ipynb`. Deschide-l în Jupyter sau VS Code și urmează instrucțiunile de instalare Python din curs. Platforma nu execută cod Python în browser și nu necesită conturi.

## Actualizarea materialelor

Sursele rămân în folderele originale:

- `01_Pandas_Data_Science/`: Markdown, notebook și CSV-uri de practică;
- `02_Introduction to Algorithms_Thomas H. Cormen/`: website-ul original, JSON și Markdown.

După modificarea surselor, regenerează pagina și verifică rezultatul:

```bash
npm ci
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Node.js 22+ și Python 3 sunt necesare numai pentru construire/testare sau serverul local opțional. Include `index.html` regenerat în commit. Modificările Markdown nu rescriu automat notebook-ul: dacă actualizezi conținutul Pandas, menține manual ambele surse în acord.

## GitHub și confidențialitate

Repository-ul ales este **privat**: `afilipv08/dashvio`. Nu este configurat hosting sau GitHub Pages. Un repository privat nu este un mecanism de protecție pentru copii ale fișierului HTML: oricine primește fișierul poate citi conținutul inclus.

Materialele sunt reutilizate din proiectul local, fără verificare editorială sau executarea exemplelor Python. Lecțiile Cormen sunt sintezele existente, nu manualul complet. Respectă drepturile asupra conținutului și logo-urilor dacă decizi ulterior să distribui sau să publici platforma.

Fonturile Inter și Montserrat sunt incluse sub licențele OFL din [`licenses/`](licenses/). Dependențele de construcție sunt fixate în `package-lock.json`; pagina finală nu accesează CDN-uri sau alte servicii.
