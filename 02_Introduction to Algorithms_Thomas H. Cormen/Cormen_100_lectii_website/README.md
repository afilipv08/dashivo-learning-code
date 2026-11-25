# Introduction to Algorithms — 100 de lecții

Material didactic original în română, inspirat de temele din *Introduction to Algorithms*. Nu este traducerea sau reproducerea manualului.

## Cum înveți

Sunt suficiente variabilele, listele, buclele și funcțiile de bază din Python. Pentru fiecare lecție:

1. Identifică problema și condițiile în care metoda se aplică.
2. Urmărește mecanismul și motivul corectitudinii.
3. Prezice rezultatul exemplului, apoi execută codul într-un proces Python nou.
4. Compară rezultatul cu comentariile și verificările `assert`.
5. Reține costul, limita demonstrației și greșeala frecventă din aplicație.

Exemplele sunt independente și folosesc numai biblioteca standard Python 3. Pentru structuri complexe, un exemplu poate ilustra explicit numai o operație sau un invariant; nu reprezintă automat o bibliotecă completă. Exemplele criptografice sunt strict educaționale, nu soluții de securitate pentru producție.

## Fișiere și actualizare

- `cormen_100_lectii.json` — sursa canonică: id, parte, titlu, explicație, cod Python și aplicație/limite.
- `cormen_100_lectii.md` — export editabil pentru lectură, cu blocuri Python.
- `index.html` — export standalone cu căutare și mod întunecat.

Platforma principală Dashivo se deschide din `index.html` de la rădăcina repository-ului. Titlurile și ordinea celor 100 de lecții sunt păstrate.

După editarea JSON-ului, din rădăcina proiectului:

```bash
node scripts/sync-materials.mjs algorithms
python3 scripts/validate_examples.py --course algorithms
npm run build
npm test
```

Nu edita separat exporturile Markdown și HTML: sincronizarea le regenerează din JSON. Modificările editoriale trebuie făcute în sursa canonică pentru a nu se pierde.
