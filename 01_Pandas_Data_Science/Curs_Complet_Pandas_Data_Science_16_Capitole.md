# Pandas — curs complet pentru Data Science Engineer

## 16 capitole: teorie + analogii + aplicații + exerciții rezolvate + proiect final

Cursul pornește de la Python de bază și explică Pandas prin întrebări despre date: ce reprezintă un rând, cum selectez informația, cum calculez un indicator și cum verific că rezultatul este corect? Exemplele folosesc aceeași producție industrială simulată, pentru a urmări o problemă de la tabelul brut la raport și pregătirea unui model.

**Cum lucrezi:** execută notebook-ul **de sus în jos**, în Jupyter sau VS Code. Unele celule reutilizează obiecte definite anterior; un capitol intermediar nu este automat un program independent. Nu sunt necesare date descărcate de pe internet: tabelele de lucru sunt construite în cod.

**Metodă:** înaintea fiecărei operații, prezice trei lucruri: tipul rezultatului (`Series`, `DataFrame` sau scalar), forma sa și semnificația indexului. După execuție, verifică predicția și explică de ce ai obținut acel rezultat. Memorează criteriul de alegere a operației, nu doar numele metodei.

**Exerciții:** încearcă soluția înainte să citești rezolvarea. Apoi compară logica, nu numai afișarea: două tabele care arată asemănător pot avea indexuri sau tipuri diferite. Exemplele mici suplimentare izolează câte un mecanism; proiectul final le combină într-un flux verificabil.

**Competențe finale:** manipulare de `Series` / `DataFrame`, import/validare, selecție, filtrare, transformări vectorizate, `groupby`, `merge`, pivot, serii temporale, performanță, feature engineering și un pipeline complet reproductibil.

**Versiuni:** Pandas 3.x folosește Copy-on-Write și poate afișa tipurile text diferit față de Pandas 2.2. Nu considera identică reprezentarea imprimată o condiție a corectitudinii: verifică valorile, forma și regulile explicate. Exemplele evită atribuirile în lanț; dependențele necesare verificării sunt enumerate în `requirements-learning.txt` din proiect.

## Instalare pe Mac + VS Code (Python 3.12)

În terminal, în directorul proiectului:

```bash
uv venv --python 3.12             # Creează mediul virtual folosind Python 3.12
source .venv/bin/activate        # Activează mediul virtual
uv pip install pandas numpy matplotlib scikit-learn openpyxl pyarrow ipykernel  # Instalează pachetele
python -m ipykernel install --user --name pandas-ds --display-name "Python 3.12 (Pandas DS)"  # Kernel Jupyter
```

În VS Code, deschide acest `.ipynb` și selectează kernelul `Python 3.12 (Pandas DS)`.

La fiecare exemplu poți rula `Shift + Enter`. Codul nu depinde de o conexiune la internet.

```python
import sys
import io
from pathlib import Path
import numpy as np
import pandas as pd

print("Python:", sys.version.split()[0])
print("Pandas:", pd.__version__)
print("NumPy:", np.__version__)
```

## Setul de date comun tuturor capitolelor

**Granularitate:** un rând reprezintă **un lot produs într-o anumită zi, pe o anumită linie și într-un anumit schimb**. Nu reprezintă o piesă individuală. Cele 10 zile × 3 linii × 2 schimburi produc 60 de rânduri. Dacă agregi după linie, schimbi granularitatea: un rând al rezultatului va reprezenta o linie, nu un lot.

**Cheia** este `lot`: identifică unic rândul în acest set. `data`, `linie`, `schimb` și `produs` descriu contextul; `produse` și `defecte` sunt cantități; `oprire_min`, `timp_planificat_min` și `ciclu_ideal_sec` au unități explicite. `operator` și `observatii` pot lipsi intenționat. O valoare lipsă nu înseamnă automat zero sau o categorie cunoscută.

**Indicatorul de calitate:** în acest model simplificat, `defecte` numără **unități defecte distincte**, nu mai multe defecte pe aceeași piesă. Pentru `produse > 0`, calculăm `FPY = (produse - defecte) / produse`. Dacă un lot are 100 de unități și 4 sunt defecte, 96 din 100 sunt conforme, deci FPY este `0.96`, afișabil ca `96%`. Dacă domeniul numără defecte tehnice sau reparații, trebuie redefinit indicatorul: formula nu repară o semnificație greșită a coloanelor.

```python
rows = []
zile = pd.date_range("2026-11-01", periods=10, freq="D")
for zi, data in enumerate(zile):
    for line_i, linie in enumerate(["L1", "L2", "L3"], start=1):
        for shift_i, schimb in enumerate(["A", "B"]):
            i = len(rows)
            produse = 168 + line_i * 15 + shift_i * 7 + (zi % 4) * 4
            defecte = 2 + ((i * 3 + line_i + shift_i) % 10)
            rows.append({
                "lot": f"LOT{i+1:03d}", "data": data, "linie": linie,
                "schimb": schimb, "produs": ["HUD-A", "HUD-B", "HUD-C"][line_i-1],
                "produse": produse, "defecte": defecte,
                "oprire_min": None if i % 17 == 0 else float(15 + (i * 7) % 33),
                "timp_planificat_min": 480,
                "ciclu_ideal_sec": 105,
                "operator": None if i % 19 == 0 else f"OP{(i % 5)+1}",
                "observatii": None if i % 11 == 0 else ("Alarma senzor" if i % 4 == 0 else "Normal")
            })
df = pd.DataFrame(rows)
assert df["lot"].is_unique
assert df["produse"].gt(df["defecte"]).all()
print("Forma:", df.shape)
df.head(6)
```

# Capitolul 01 — Cum funcționează Pandas în Python

**Obiectiv:** să citești o expresie Pandas ca pe o instrucțiune Python, nu ca pe o formulă de memorat.

### De la modul la obiect

Ai deja tabelul comun `df`: 60 de loturi și 12 coloane. Problema este să afli ce poți cere acestui obiect și cum formulezi cererea. `import pandas as pd` încarcă pachetul și leagă numele scurt `pd` de modul; nu construiește un tabel. Modulul expune clase și funcții. `pd.DataFrame` este clasa, iar `pd.DataFrame(date)` apelează constructorul pentru a crea o instanță. `df` este numele unei asemenea instanțe, nu numele clasei.

O funcție precum `pd.read_csv(...)` primește date și produce un obiect. O metodă precum `df.head(...)` este legată de obiectul pe care lucrează: știe deja ce tabel să examineze. Punctul accesează un membru; parantezele rotunde îl apelează dacă este apelabil. Un atribut precum `df.shape` oferă direct informație: tuplul `(60, 12)`. Nu îi adaugi `()`.

### Citește și verifică mecanismul

În blocul următor, `type` arată categoria fiecărei valori. `isinstance` verifică apartenența la o clasă, iar `callable` verifică posibilitatea unui apel. `head(2)` păstrează coloanele și indexul primelor două rânduri: rezultatul are forma `(2, 12)`, fără să reducă tabelul original.

```python
print("pd:", type(pd))
print("pd.DataFrame:", type(pd.DataFrame))
print("df:", type(df))
print("df.head:", type(df.head))
print("df.shape:", type(df.shape))
print("df.loc:", type(df.loc))
print("Este DataFrame?", isinstance(df, pd.DataFrame))
print("head este apelabil?", callable(df.head))
print("Dimensiuni:", df.shape)
print("Primele două rânduri:")
print(df.head(2))
```

### Accesori și selecție

Parantezele pătrate selectează, nu execută o metodă. `df.loc[...]` este un accesor pentru selecție după etichete, iar `df.iloc[...]` după poziții. Pentru o coloană text, `.str` expune operații pe șiruri; pentru una temporală, `.dt` expune componente de calendar. Accesorul nu este el însuși rezultatul final: continui cu selecția, o metodă ori un atribut potrivit.

Greșeala frecventă este `df.shape()`: încerci să apelezi un tuplu. Invers, `df.head` doar obține metoda; nu o execută. `dir(df)` enumeră membri, iar `help(df.head)` explică utilizarea fără să cheme metoda asupra datelor.

### Exercițiu — Recunoașterea elementelor

Afișează tipul lui `df["produse"]`, tipul lui `df[["produse"]]` și primele 3 rânduri din `df`.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** cheia simplă selectează un `Series` cu 60 de valori și indexul original. Lista cu un nume păstrează un `DataFrame` de forma `(60, 1)`. Coloana `produse` rămâne numerică întreagă în ambele cazuri; schimbarea formei nu schimbă dtype-ul. Ultimul apel întoarce un tabel `(3, 12)`.

```python
print(type(df["produse"]))
print(type(df[["produse"]]))
print(df.head(3))
```

### Exemplu minuscul independent

Construim două rânduri. `shape` descrie tabelul, selecția produce seria, iar `head(1)` păstrează doar primul rând. Verificările disting informația despre obiect de apelul unei metode.

```python
import pandas as pd

demo01 = pd.DataFrame({"bucati": [4, 7]})
assert isinstance(demo01, pd.DataFrame)
assert callable(demo01.head)
assert demo01.shape == (2, 1)
assert demo01["bucati"].tolist() == [4, 7]
assert demo01.head(1).shape == (1, 1)
print(demo01.shape)
print(type(demo01["bucati"]).__name__)
print(demo01.head(1)["bucati"].tolist())
```

Rezultat exact:

```text
(2, 1)
Series
[4]
```

# Capitolul 02 — Series, DataFrame, Index și axe

**Obiectiv:** să prezici forma și etichetele rezultatului înainte de calcul.

### Valori plus etichete

Problema practică nu este doar să aduni numere, ci să aduni observațiile care se referă la același lucru. Un `Series` are o singură axă: valori însoțite de index. Un `DataFrame` are două axe, indexul rândurilor și etichetele coloanelor; fiecare coloană are propriul dtype. Tabelul comun are forma `(60, 12)` și `size` egal cu 720 de celule, inclusiv cele lipsă.

Indexul inițial este un `RangeIndex` cu etichete de la 0 la 59. Acestea coincid acum cu pozițiile, dar nu reprezintă automat identitatea lotului. `lot` este încă o coloană. Un `Index` poate avea duplicate; unicitatea este o condiție pe care o verifici, nu o promisiune implicită.

### Ce axă reduci?

La o sumă, `axis=0` consumă direcția rândurilor și lasă câte un rezultat pentru fiecare coloană. `axis=1` consumă direcția coloanelor și lasă câte un rezultat pentru fiecare rând. Selectăm explicit două coloane numerice: suma lor pe rând este o demonstrație de mecanism, nu un indicator industrial nou.

```python
s = df["produse"]
print("Series.ndim:", s.ndim, "DataFrame.ndim:", df.ndim)
print("Index:", df.index[:5].tolist())
print("Coloane:", df.columns.tolist())
print("shape:", df.shape, "size:", df.size)
print("Suma coloanelor numerice (axis=0):")
print(df[["produse", "defecte"]].sum(axis=0))
print("Suma celor două valori în fiecare rând (axis=1):")
print(df[["produse", "defecte"]].sum(axis=1).head())
```

Prima sumă este un `Series` cu două etichete, `produse` și `defecte`. A doua are 60 de etichete de rând; `head()` afișează numai primele cinci. `ndim` descrie numărul axelor, nu numărul rândurilor.

### Alinierea precede aritmetica

```python
a = pd.Series([10, 20], index=["A", "B"])
b = pd.Series([100, 200], index=["B", "A"])
print("Aliniere după etichete:")
print(a + b)  # A: 10+200=210; B: 20+100=120
print("Adunare după poziție, explicit cu NumPy:", a.to_numpy() + b.to_numpy())
lot_index = df.set_index("lot", verify_integrity=True)
print(lot_index.loc["LOT001", "produse"])
```

Pandas potrivește `A` cu `A`, chiar dacă apare pe altă poziție: obții 210 și 120. Conversia explicită la NumPy elimină etichetele, deci produce 110 și 220 prin poziție. Aceasta schimbă semnificația operației. Dacă etichetele nu se suprapun complet, adunarea obișnuită poate introduce valori lipsă și poate schimba dtype-ul.

`set_index` produce aici un tabel nou; `df` rămâne neschimbat. `verify_integrity=True` respinge cheile duplicate. `reset_index()` readuce indexul într-o coloană; cu `drop=True` renunți la etichetele vechi. Greșeala frecventă este să pierzi identitatea rândurilor doar pentru a forța o potrivire pozițională.

### Exercițiu — Indexarea și alinierea

Construiește două `Series` cu etichetele `["X", "Y"]` și `["Y", "X"]`, apoi explică rezultatul adunării. Setează `lot` ca index.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** `X` primește `1 + 20 = 21`, iar `Y` primește `2 + 10 = 12`. Se păstrează etichetele și valorile rămân întregi. Mutarea coloanei `lot` în index lasă 11 coloane de date; `head(2)` arată două loturi fără să modifice `df`.

```python
x = pd.Series([1, 2], index=["X", "Y"])
y = pd.Series([10, 20], index=["Y", "X"])
print(x + y)  # X=21; Y=12
print(df.set_index("lot").head(2))
```

### Exemplu minuscul independent

Ordinea diferită nu schimbă identitatea. Exemplul verifică atât alinierea, cât și axa rămasă după fiecare agregare.

```python
import pandas as pd

demo02_a = pd.Series([2, 5], index=["L1", "L2"])
demo02_b = pd.Series([10, 20], index=["L2", "L1"])
demo02_sum = demo02_a + demo02_b
demo02 = pd.DataFrame({"a": [2, 5], "b": [20, 10]}, index=["L1", "L2"])
assert demo02_sum.to_dict() == {"L1": 22, "L2": 15}
assert demo02.sum(axis=0).to_dict() == {"a": 7, "b": 30}
assert demo02.sum(axis=1).equals(demo02_sum)
print(demo02_sum.to_dict())
print(demo02.sum(axis=0).to_dict())
print(demo02.sum(axis=1).to_dict())
```

Rezultat exact:

```text
{'L1': 22, 'L2': 15}
{'a': 7, 'b': 30}
{'L1': 22, 'L2': 15}
```

# Capitolul 03 — Citirea și salvarea datelor (CSV, Excel, Parquet)

**Obiectiv:** să transformi un fișier într-un tabel cu sens verificabil, nu doar într-un import fără excepții.

### Fișierul nu este schema

CSV conține text separat în câmpuri. Cititorul trebuie să identifice delimitatorul, zecimalele, tipurile și marcajele de lipsă. Dacă citești `0012` ca număr, pierzi zerourile unui cod; un identificator numeric în aparență nu este neapărat o cantitate. `dtype={"cod": "string"}` păstrează identitatea.

Excel adaugă foi și formatare; alegerea foii contează. Parquet este binar, orientat pe coloane și păstrează mai bine schema, cu compresie utilă în analiză. Necesită un motor precum `pyarrow`, iar Excel necesită un motor potrivit, precum `openpyxl`. În exemple folosim CSV în memorie, fără rețea și fără aceste motoare suplimentare.

### Separă deciziile de parsare

`sep=";"` delimitează câmpurile, iar `decimal=","` interpretează prețurile; sunt două reguli diferite. `parse_dates` cere conversie temporală când formatul este clar. `keep_default_na=False` păstrează atât textul `NA`, cât și câmpul gol ca șiruri, nu ca lipsuri. Folosește opțiunea numai dacă aceasta este semnificația dorită.

```python
csv_demo = """cod;pret;data;status
0012;10,50;2026-11-01;OK
0013;12,75;2026-11-02;NA
0014;9,90;2026-11-03;
"""
importat = pd.read_csv(
    io.StringIO(csv_demo), sep=";", decimal=",",
    dtype={"cod": "string"}, parse_dates=["data"],
    keep_default_na=False
)
print(importat)
print(importat.dtypes)
print("CSV exportat:")
print(importat.to_csv(index=False, sep=";"))
```

Rezultatul are trei rânduri, patru coloane și un index nou de la 0 la 2. Codul este text, prețul numeric, iar data este temporală pentru aceste intrări valide. Exportul cu `index=False` nu scrie indexul tehnic. Separatorul rămâne `;`, dar exportul nu cere `decimal=","`, deci prețurile vor folosi punctul. CSV nu garantează păstrarea dtype-urilor la recitire.

### Erori vizibile și pierderi silențioase

```python
# Un exemplu de import protejat împotriva valorilor incorecte.
input_demo = pd.read_csv(io.StringIO("valoare\n12\nnecunoscut\n18"))
input_demo["valoare_numerica"] = pd.to_numeric(input_demo["valoare"], errors="coerce")
print(input_demo)
print("Valori neconvertibile:", input_demo["valoare_numerica"].isna().sum())
```

`errors="coerce"` transformă textul neconvertibil în lipsă numerică: cele trei rânduri rămân, dar unul nu mai are valoare numerică. În acest caz, coloana rezultată este flotantă pentru a reprezenta și `NaN`. Nu ai reparat sursa; ai făcut problema măsurabilă. Similar, pentru date incerte, folosește `pd.to_datetime(..., errors="coerce")` și numără conversiile eșuate.

Un fișier inexistent sau o parsare incompatibilă poate produce excepții. Mai periculos, separatorul greșit poate produce un tabel cu o singură coloană fără eroare. Verifică `shape`, `dtypes`, lipsurile, unicitatea identificatorilor și limitele cantităților. `read_table()` folosește implicit TAB.

### Exercițiu — Import cu schemă explicită

Citește `"lot;defecte\n0001;2\n0002;5"`, păstrând `lot` ca text, și calculează suma defectelor.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** schema protejează codurile `0001` și `0002`; coloana `defecte` este inferată numeric. Tabelul are forma `(2, 2)`, iar suma este scalarul 7, nu concatenarea textelor `2` și `5`.

```python
t = pd.read_csv(io.StringIO("lot;defecte\n0001;2\n0002;5"), sep=";", dtype={"lot":"string"})
print(t, "\nTotal defecte:", t["defecte"].sum())
```

### Exemplu minuscul independent

Scriem numai într-un director temporar, șters automat. Recitirea primește din nou schema, deoarece CSV nu stochează tipul coloanei. Asigurăm atât forma, cât și păstrarea zerourilor.

```python
import pandas as pd
from pathlib import Path
from tempfile import TemporaryDirectory

demo03 = pd.DataFrame({"lot": ["0007", "0008"], "defecte": [2, 3]})
with TemporaryDirectory() as demo03_dir:
    demo03_path = Path(demo03_dir) / "loturi.csv"
    demo03.to_csv(demo03_path, sep=";", index=False)
    demo03_back = pd.read_csv(demo03_path, sep=";", dtype={"lot": "string"})
assert demo03_back.shape == (2, 2)
assert demo03_back["lot"].tolist() == ["0007", "0008"]
assert demo03_back["defecte"].sum() == 5
print(demo03_back.shape)
print(demo03_back["lot"].tolist())
print(int(demo03_back["defecte"].sum()))
```

Rezultat exact:

```text
(2, 2)
['0007', '0008']
5
```

# Capitolul 04 — Explorare, statistică descriptivă și dtypes

**Obiectiv:** să verifici ce măsoară tabelul și câte observații susțin fiecare statistică.

### Audit înainte de concluzii

Problema explorării este să descoperi datele lipsă, tipurile nepotrivite și distribuțiile surprinzătoare înainte să calculezi indicatori. `head(n)` și `tail(n)` arată exemple, nu validează întregul tabel. `shape` oferă numărul rândurilor și coloanelor; `size` numără toate celulele, inclusiv lipsurile. `empty` indică o axă de lungime zero, nu un tabel plin cu valori lipsă.

`info()` afișează dtypes și numărul valorilor prezente; întoarce `None`, deci nu este un tabel de salvat pentru analiză. `dtypes` este un `Series` indexat prin numele coloanelor. Tipurile determină operațiile posibile: textul `"10"` nu devine cantitate doar fiindcă arată ca un număr.

### Formă, tipuri și distribuții

Tipurile uzuale includ `int64`, `float64`, `bool`, `string`/`str`, `category`, `datetime64` și `timedelta64`. `Int64`, cu majusculă, permite întregi și valori lipsă. `object` poate ascunde date Python mixte, iar reprezentarea textelor diferă între Pandas 2.x și 3.x. `select_dtypes(include="number")` selectează după dtype, nu după sensul economic.

```python
print("Shape:", df.shape)
print("Dtypes:")
print(df.dtypes)
print("Lipsuri:")
print(df.isna().sum())
print("Statistici cantități:")
print(df[["produse", "defecte", "oprire_min"]].describe().round(2))
print("Loturi pe linie:")
print(df["linie"].value_counts(dropna=False))
print("Coloane numerice:", df.select_dtypes(include="number").columns.tolist())
```

`isna()` produce un tabel boolean de aceeași formă; suma implicită pe rânduri lasă câte un număr de lipsuri pe coloană. `value_counts(dropna=False)` păstrează și lipsurile în distribuție. `describe()` rezumă datele existente; `include="all"` extinde rezumatul la coloanele nenumerice, fără să le curețe.

### Numitorul statisticii contează

```python
teste = pd.Series(["10", "12", None, "invalid"])
numeric = pd.to_numeric(teste, errors="coerce").astype("Int64")
print(numeric)
print("mean (omite NA):", numeric.mean())
print("median:", numeric.median())
print("nunique:", numeric.nunique(dropna=True))
```

Conversia transformă atât `None`, cât și `invalid` în lipsuri. Seria rămâne de lungime patru, dar media este `(10 + 12) / 2 = 11`, nu împărțită la patru. Mediana este tot 11, iar `nunique(dropna=True)` numără două valori distincte. Dtype-ul nullable păstrează întregii și lipsurile; rezultatul mediei poate fi fracționar.

Media este sensibilă la extreme; mediana este valoarea centrală după ordonare. Niciuna nu explică de ce lipsesc observații. Greșeala frecventă este înlocuirea automată a lipsurilor cu zero: modifici distribuția și numitorul. `numeric_only=True`, unde este acceptat, limitează coloanele; `round(2)` rotunjește, nu validează. Media ponderată poate fi calculată cu `numpy.average` și ponderi, nu cu o metodă Pandas `average()`.

### Exercițiu — Audit rapid

Afișează numărul de valori lipsă pentru fiecare coloană, numărul de linii distincte și mediana opririlor.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** prima expresie produce 12 numărători etichetate. A doua întoarce 3, nu cele 60 de loturi. Mediana opririlor exclude cele patru lipsuri și folosește 56 de observații; este 30.5 minute. Indexul nu se schimbă și `df` nu este modificat.

```python
print(df.isna().sum())
print("Linii distincte:", df["linie"].nunique())
print("Mediană oprire:", df["oprire_min"].median())
```

### Exemplu minuscul independent

Două valori observate și o lipsă înseamnă trei rânduri, dar numai doi termeni în medie. Aserțiunile fac explicit numitorul, fără imputare.

```python
import pandas as pd

demo04 = pd.Series([10, None, 20], dtype="Int64")
assert demo04.shape == (3,)
assert demo04.count() == 2
assert demo04.isna().sum() == 1
assert demo04.mean() == 15.0
print(demo04.shape)
print(int(demo04.count()), int(demo04.isna().sum()))
print(float(demo04.mean()))
```

Rezultat exact:

```text
(3,)
2 1
15.0
```

# Capitolul 05 — Selecție, indexare: [], loc, iloc, at, iat

**Obiectiv:** alege rândurile și coloanele dorite, apoi identifică tipul și dimensiunea rezultatului. Exemplele originale folosesc `df` din introducere: 60 de loturi, 12 coloane, indexul 0–59. Selecția nu renumerotează automat indexul.

### Regula absolută

Gândește selecția ca două coordonate: înainte de virgulă alegi rânduri, după virgulă coloane. `:` înseamnă toate elementele acelei axe.

- `.loc` caută **etichete**. Pentru un index ordonat cu limite existente, intervalul include ambele capete: `0:2` selectează etichetele 0, 1, 2.
- `.iloc` caută **poziții**, numărate de la zero. Slice-ul `0:3` exclude poziția 3, exact ca într-o listă Python.
- `.at` și `.iat` citesc o celulă prin etichete, respectiv poziții; cu etichete unice obții un scalar.
- O coloană selectată prin nume produce `Series`, cu forma `(60,)`; o listă cu un singur nume păstrează `DataFrame`, cu forma `(60, 1)`.

Primul bloc afișează un tabel `(3, 3)` cu data, linia și schimbul, apoi unul `(3, 2)` cu linia și defectele 3, 7, 10. Ambele accesări scalare dau `LOT001`.

```python
print("Series:", type(df["defecte"]).__name__)
print("DataFrame:", type(df[["defecte"]]).__name__)
print("iloc 0:3, col 1:4 (3 rânduri, 3 coloane):")
print(df.iloc[0:3, 1:4])
print("loc rândurile 0..2 și două coloane:")
print(df.loc[0:2, ["linie", "defecte"]])
print("at scalar:", df.at[0, "lot"])
print("iat scalar:", df.iat[0, 0])
```

`set_index("lot")` construiește `cu_lot`, fără să schimbe `df`. Coloana `lot` devine index și nu mai ocupă o poziție între coloane. De aceea pozițiile `[1, 4]` înseamnă acum `linie`, `produse`. Cele două selecții următoare afișează același tabel `(2, 2)`: LOT001/L1/183 și LOT003/L2/198.

```python
cu_lot = df.set_index("lot")
print("Selecție după etichete lot:")
print(cu_lot.loc[["LOT001", "LOT003"], ["linie", "produse"]])
print("Selecție după poziție pe același obiect:")
print(cu_lot.iloc[[0, 2], [1, 4]])
```

### Greșeli frecvente

Numărul 2 din `.loc[2]` este o etichetă, nu promisiunea „al treilea rând”. `.iloc[2]` alege al treilea rând; `.iloc[:, 2]`, a treia coloană. Cu etichete duplicate, selecția poate întoarce mai multe valori; validează unicitatea când ai nevoie de o celulă precisă.

### Exercițiu — Selecție precisă

Selectează primele cinci rânduri și coloanele `linie`, `produse`, `defecte`, prin `.loc`, apoi `.iloc`. Prezice forma înainte de execuție. Încearcă singur.

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
print(df.loc[0:4, ["linie", "produse", "defecte"]])
print(df.iloc[0:5, [2, 5, 6]])
```

Ambele rezultate au forma `(5, 3)`: `.loc` include eticheta 4, iar `.iloc` se oprește înainte de poziția 5. Echivalența rândurilor depinde aici de indexul inițial; pozițiile coloanelor depind de ordinea lor.

### Exemplu autonom — demo05

```python
import pandas as pd

def demo05():
    tabel = pd.DataFrame({"bucati": [4, 6, 8]}, index=[10, 20, 30])
    etichete = tabel.loc[10:20, ["bucati"]]
    pozitii = tabel.iloc[0:1, [0]]
    print(etichete.shape, pozitii.shape)  # (2, 1) (1, 1)
    print(tabel.at[20, "bucati"], tabel.iat[1, 0])  # 6 6
    assert etichete["bucati"].tolist() == [4, 6]
    assert pozitii["bucati"].tolist() == [4]
    assert tabel["bucati"].shape == (3,)
    assert tabel[["bucati"]].shape == (3, 1)
    assert tabel.at[20, "bucati"] == tabel.iat[1, 0] == 6

demo05()
```

Eticheta 20 este inclusă, poziția 1 este exclusă din slice. Listele păstrează cele două axe; accesările scalare întorc valoarea 6, nu un tabel. Funcția își păstrează toate datele local.

# Capitolul 06 — Filtrare și măști booleene

**Obiectiv:** transformă reguli de selecție în măști și verifică explicit ce se întâmplă cu datele necunoscute. O mască este un `Series` cu o decizie pentru fiecare rând, nu un singur răspuns pentru întregul tabel.

### Principiul de funcționare

O comparație precum `df["defecte"] >= 8` păstrează indexul coloanei. `df.loc[masca, coloane]` reține rândurile marcate `True` și coloanele cerute; numărul de coloane nu depinde de numărul condițiilor.

Combină condițiile element cu element: `&` înseamnă ȘI, `|` SAU, `~` negare. Pune **fiecare comparație în paranteze**: precedența operatorilor poate schimba interpretarea expresiei. `and` și `or` din Python cer adevărul unui obiect întreg și nu combină două `Series`.

`isin` verifică apartenența; `between(5, 9)` include implicit limitele; `isna` detectează lipsurile. Pentru text, `str.contains(..., na=False)` stabilește explicit excluderea textelor lipsă.

Primul filtru cere simultan L1/L2 și 5–9 defecte. Rezultatul are 20 de rânduri și trei coloane, dar `head(10)` afișează numai zece. Suma măștii numără valorile adevărate. Tabelul observațiilor lipsă începe cu LOT001, LOT012, LOT023, LOT034 și LOT045.

```python
masca = (df["linie"].isin(["L1", "L2"])) & (df["defecte"].between(5, 9))
rezultat = df.loc[masca, ["lot", "linie", "defecte"]]
print(rezultat.head(10))
print("Număr loturi:", masca.sum())
print("Fără observații:")
print(df.loc[df["observatii"].isna(), ["lot", "observatii"]].head())
```

Următorul SAU acceptă minimum 9 defecte **sau** sub 190 produse: este suficientă o singură condiție. Excluderea schimbului B lasă forma `(30, 12)`. `query` folosește propria sintaxă, unde `and` este permis; expresia prezentată selectează L1 cu minimum 8 defecte, nu reproduce filtrul anterior cu SAU.

```python
print(df.loc[(df["defecte"] >= 9) | (df["produse"] < 190), ["lot", "produse", "defecte"]].head())
print("Excludem schimbul B:", df.loc[~df["schimb"].eq("B")].shape)
print("query echivalent:")
print(df.query('linie == "L1" and defecte >= 8')[["lot", "defecte"]].head())
```

### Capcană avansată: valorile lipsă în măști

O mască `Series` se aliniază după **etichetele indexului**, nu după ordinea aparentă a valorilor. O mască fără etichetele necesare poate produce eroare; nu reutiliza orbește masca altui tabel. Comparațiile pe tipuri nullable pot da `pd.NA`; la selecție, această valoare nu păstrează rândul. Excluderea nu dovedește că regula era falsă: necunoscutul trebuie uneori raportat separat.

### Exercițiu — Control calitate

Extrage loturile L1/L3 cu minimum 8 defecte și sortează descrescător după defecte. Construiește întâi condițiile, apoi sortează numai rândurile selectate. Încearcă singur.

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
selectate = df.loc[
    (df["linie"].isin(["L1", "L3"])) & (df["defecte"] >= 8)
].sort_values("defecte", ascending=False)
print(selectate[["lot", "linie", "defecte"]].head())
```

Soluția păstrează toate coloanele până la afișare. Primele cinci rânduri afișate au 11 defecte; ordinea între egalități nu este garantată de sortarea implicită. Filtrarea nu resetează indexul.

### Exemplu autonom — demo06

```python
import pandas as pd

def demo06():
    tabel = pd.DataFrame(
        {"defecte": pd.array([2, None, 8], dtype="Int64")},
        index=["a", "b", "c"],
    )
    masca = (tabel["defecte"] >= 5) & (tabel["defecte"] <= 9)
    inversata = masca.reindex(["c", "b", "a"])
    selectat = tabel.loc[inversata.fillna(False)]
    necunoscut = tabel.loc[masca.isna()]
    alternativa = (tabel["defecte"] < 3) | (tabel["defecte"] > 7)
    print(selectat.index.tolist(), selectat.shape)  # ['c'] (1, 1)
    print(necunoscut.index.tolist())  # ['b']
    print(tabel.loc[alternativa.fillna(False)].index.tolist())  # ['a', 'c']
    assert selectat.index.tolist() == ["c"]
    assert selectat.shape == (1, 1)
    assert necunoscut.index.tolist() == ["b"]
    assert tabel.loc[alternativa.fillna(False)].index.tolist() == ["a", "c"]

demo06()
```

Inversarea măștii nu schimbă asocierea etichetelor. `fillna(False)` exclude explicit necunoscutul, păstrat separat pentru verificare; nu completează valoarea numerică lipsă.

# Capitolul 07 — Transformări, vectorizare, map, apply, assign

**Obiectiv:** construiește indicatori fără bucle inutile și alege între calcul pe coloane, traducerea valorilor și apelarea unei funcții Python.

### Mentalitatea Pandas

Începe cu formula pe coloane întregi: scăderea a două `Series` produce un `Series` aliniat după index. Asta numim aici vectorizare. Este de obicei mai clară și mai rapidă decât prelucrarea fiecărui rând în Python, dar performanța reală se măsoară.

- `map(dicționar)` traduce fiecare valoare; o cheie absentă produce o valoare lipsă. În schimb, `replace` păstrează de regulă valorile care nu sunt în dicționar.
- `Series.apply(funcție)` apelează funcția pentru fiecare element în utilizarea de aici. `DataFrame.apply` lucrează implicit pe coloane; `axis=1` schimbă unitatea în rânduri.
- `assign` întoarce un tabel nou. Funcțiile `lambda t: ...` primesc tabelul în curs de construire; coloanele declarate ulterior pot folosi coloane create anterior.
- `np.where` alege între două rezultate, iar `np.select` între mai multe condiții, folosind prima condiție adevărată. Rezultatele NumPy sunt poziționale, fără index Pandas.

FPY este raportul dintre unitățile conforme și cele produse. Datele comune garantează numitor pozitiv și defecte mai puține decât produse; în alte date trebuie validate aceste condiții înaintea împărțirii. Pentru grupe folosește raportul sumelor, nu media simplă a ratelor.

```python
kpi = df.assign(
    conforme=lambda t: t["produse"] - t["defecte"],
    fpy=lambda t: (t["produse"] - t["defecte"]) / t["produse"],
    rata_defecte=lambda t: t["defecte"] / t["produse"]
)
kpi["zona"] = kpi["linie"].map({"L1": "Nord", "L2": "Centru", "L3": "Sud"})
kpi["alerta"] = np.where(kpi["rata_defecte"] > 0.04, "Verifică", "Normal")
print(kpi[["lot", "linie", "fpy", "rata_defecte", "zona", "alerta"]].head())
```

Primul bloc creează `kpi`, fără să adauge coloane în `df`. Pentru LOT001, conforme = 180, FPY ≈ 0,983607; pentru LOT003, rata defectelor ≈ 0,050505 declanșează „Verifică”. Tabelul afișat are cinci rânduri și șase coloane.

Funcția următoare clasifică întâi pragul 9, apoi 5; ordinea contează deoarece orice valoare peste 9 este și peste 5. Numărătoarea produce 24 „mediu”, 20 „ridicat”, 16 „redus”. Varianta vectorizată afișează primele opt categorii echivalente.

```python
def categorie_defecte(x):
    if x >= 9:
        return "ridicat"
    if x >= 5:
        return "mediu"
    return "redus"

kpi["severitate"] = kpi["defecte"].apply(categorie_defecte)
print(kpi["severitate"].value_counts())
print("Exemplu fără apply, vectorizat:")
print(np.select(
    [kpi["defecte"].ge(9), kpi["defecte"].ge(5)],
    ["ridicat", "mediu"], default="redus"
)[:8])
```

### Trei confuzii frecvente

Transmite funcția prin nume, `apply(categorie_defecte)`, nu rezultatul unui apel fără argument. Atribuirea `df["x"] = ...` modifică `df`; `assign` returnează alt obiect. O categorie necunoscută după `map` cere verificare, nu completare automată cu o categorie validă.

### Exercițiu — Indicator nou

Calculează `conforme`, `fpy_pct` pe scara 0–100 și statusul „Critic” strict sub 96%. Lucrează pe o copie și distinge procentul de fracția FPY. Încearcă singur.

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
r = df.copy()
r["conforme"] = r["produse"] - r["defecte"]
r["fpy_pct"] = 100 * r["conforme"] / r["produse"]
r["status"] = np.where(r["fpy_pct"] < 96, "Critic", "OK")
print(r[["lot", "conforme", "fpy_pct", "status"]].head())
```

Soluția scade defectele, împarte la produse și înmulțește cu 100. LOT003 are aproximativ 94,949495% și este „Critic”; celelalte patru loturi afișate sunt „OK”. Exact 96% nu este critic conform regulii.

### Exemplu autonom — demo07

```python
import pandas as pd

def demo07():
    tabel = pd.DataFrame({"linie": ["L1", "L9"], "produse": [10, 20], "defecte": [1, 4]})
    rezultat = tabel.assign(
        conforme=lambda t: t["produse"] - t["defecte"],
        fpy_pct=lambda t: 100 * t["conforme"] / t["produse"],
        zona=lambda t: t["linie"].map({"L1": "Nord"}),
    )
    prin_apply = tabel["defecte"].apply(lambda x: x * 2)
    vectorizat = tabel["defecte"] * 2
    print(rezultat["fpy_pct"].tolist())  # [90.0, 80.0]
    print(rezultat["zona"].isna().tolist())  # [False, True]
    print(rezultat.shape, tabel.shape)  # (2, 6) (2, 3)
    assert rezultat["conforme"].tolist() == [9, 16]
    assert rezultat["fpy_pct"].tolist() == [90.0, 80.0]
    assert rezultat["zona"].isna().tolist() == [False, True]
    assert prin_apply.equals(vectorizat)
    assert rezultat.shape == (2, 6) and tabel.shape == (2, 3)

demo07()
```

`assign` adaugă trei coloane; `fpy_pct` folosește imediat `conforme`. `map` nu inventează zona L9. Dublarea arată de ce o expresie simplă pe coloană poate înlocui `apply`, fără a modifica tabelul inițial.

# Capitolul 08 — Date lipsă, duplicate, curățare și validare

**Obiectiv:** separă lipsa informației de încălcarea unei reguli și păstrează rândurile excluse pentru investigație. Curățarea nu înseamnă să faci tabelul să pară complet cu orice preț.

### Tipuri și întrebări

`np.nan`, `pd.NA` și `NaT` reprezintă lipsuri în contexte diferite: numeric, tipuri nullable, respectiv date calendaristice. Detectează-le cu `isna()`/`notna()`, nu prin egalitate. Un șir gol nu este automat o valoare lipsă.

`dropna(subset=...)` elimină rânduri pe baza coloanelor indicate; `fillna` completează valori numai cu o justificare. Conversiile `to_numeric` și `to_datetime` cu `errors="coerce"` transformă intrările neconvertibile în lipsuri: numără și inspectează aceste cazuri, nu le ascunde.

Duplicatele se definesc prin cheia de business. `duplicated` identifică repetări; `drop_duplicates(subset="lot", keep="first")` păstrează prima apariție, dar nu dovedește că ea este corectă. Pentru înregistrări contradictorii, carantina tuturor aparițiilor poate fi mai sigură.

Primul bloc construiește `brut` separat de `df`, introduce erori și normalizează linia prin eliminarea spațiilor și transformare în majuscule. Afișează forma `(61, 12)`, un duplicat suplimentar, o cantitate lipsă și o valoare imposibilă.

```python
brut = pd.concat([df, df.iloc[[0]]], ignore_index=True)  # duplicatează LOT001
brut.loc[1, "linie"] = " l2 "                     # etichetă inconsistentă
brut.loc[2, "produse"] = np.nan                  # valoare critică lipsă
brut.loc[3, "defecte"] = 9999                    # imposibil logic
brut["linie"] = brut["linie"].astype("string").str.strip().str.upper()
print("Înainte:", brut.shape)
print("Loturi duplicate:", brut["lot"].duplicated().sum())
print("Lipsuri la produse:", brut["produse"].isna().sum())
print("Valori imposibile:", (brut["defecte"] > brut["produse"]).sum())
```

După deduplicare rămân 60 de loturi. Masca verifică ID prezent, cantitate pozitivă, defecte între zero și cantitate, linie cunoscută. Rezultatul: 58 valide, două respinse, LOT003 și LOT004. Cele patru opriri lipsă din loturile valide rămân necunoscute.

Aceasta este o validare limitată, nu o garanție completă: de exemplu, nu verifică integralitatea cantităților sau opririle negative. Regulile necesare depind de contractul datelor; păstrează și motivul excluderii.

```python
dedup = brut.drop_duplicates(subset="lot", keep="first").copy()
valid_mask = (
    dedup["lot"].notna()
    & dedup["produse"].notna()
    & dedup["produse"].gt(0)
    & dedup["defecte"].ge(0)
    & dedup["defecte"].le(dedup["produse"])
    & dedup["linie"].isin(["L1", "L2", "L3"])
)
valide = dedup.loc[valid_mask].copy()
respinse = dedup.loc[~valid_mask].copy()
print("Valide:", len(valide), "Respinse:", len(respinse))
print("ID-uri respinse:", respinse["lot"].tolist())
print("Opriri cu valoare lipsă — nu presupunem automat 0:", valide["oprire_min"].isna().sum())
```

### Când este corect `fillna(0)`?

Doar când zero este un fapt sau o convenție documentată. „Senzorul nu a transmis” nu înseamnă „nu a existat oprire”; înlocuirea ar falsifica indicatorii. Preferă atribuiri explicite pe obiecte separate, nu modificări în lanț ori `inplace=True` folosit automat.

### Exercițiu — Carantină pentru date invalide

Din `brut`, raportează loturile cu produse lipsă **sau** defecte peste produse, fără să le modifici. Nu reutiliza doar `valide`: ai pierde chiar rândurile căutate. Încearcă singur.

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
suspect = brut.loc[brut["produse"].isna() | brut["defecte"].gt(brut["produse"])]
print(suspect[["lot", "produse", "defecte"]])
```

Soluția afișează LOT003 cu produse lipsă și 10 defecte, respectiv LOT004 cu 205 produse și 9999 defecte. Condiția explicită `isna()` este esențială: comparația cu o cantitate lipsă nu confirmă singură invaliditatea.

### Exemplu autonom — demo08

```python
import pandas as pd

def demo08():
    brut_local = pd.DataFrame({"lot": ["A", "A", "B", "C"], "produse": [10, 10, None, 5]})
    audit = brut_local.assign(
        duplicat=lambda t: t["lot"].duplicated(keep=False),
        lipsa=lambda t: t["produse"].isna(),
    )
    respins = audit["duplicat"] | audit["lipsa"]
    valide_local = audit.loc[~respins].copy()
    carantina = audit.loc[respins].copy()
    print(valide_local["lot"].tolist(), valide_local.shape)  # ['C'] (1, 4)
    print(carantina["lot"].tolist(), carantina.shape)  # ['A', 'A', 'B'] (3, 4)
    print(carantina[["duplicat", "lipsa"]].values.tolist())
    # [[True, False], [True, False], [False, True]]
    assert valide_local["lot"].tolist() == ["C"]
    assert carantina["lot"].tolist() == ["A", "A", "B"]
    assert carantina[["duplicat", "lipsa"]].values.tolist() == [[True, False], [True, False], [False, True]]
    assert len(valide_local) + len(carantina) == len(brut_local)
    assert valide_local.shape == (1, 4) and carantina.shape == (3, 4)
    assert brut_local.shape == (4, 2)

demo08()
```

Aici politica conservatoare izolează ambele apariții A, nu alege arbitrar una. Cele două coloane booleene documentează motivele. Partiția păstrează toate rândurile, iar sursa locală rămâne nemodificată.

# Capitolul 09 — Sortare, agregare și GroupBy

**Obiectiv:** să alegi între un raport cu un rând per grup și o coloană calculată pentru fiecare lot. Datele comune au un rând per lot; gruparea schimbă nivelul la care răspunzi întrebării, nu datele sursă.

### Înțelege tipul rezultatului

`groupby` construiește grupuri, dar nu calculează încă raportul. În primul exemplu, cheia este perechea linie–schimb: cele 60 de loturi devin șase rânduri. `as_index=False` păstrează cheile drept coloane; implicit, cheile devin index, eventual MultiIndex. Sortarea după FPY schimbă ordinea rândurilor, nu valorile sau etichetele lor; `sort_index()` ar ordona etichetele.

În agregarea numită, `produse_total=("produse", "sum")` înseamnă: citește coloana `produse`, însumează în fiecare grup, numește rezultatul `produse_total`. `size` numără loturi chiar dacă unele câmpuri lipsesc; `count` numără numai valorile prezente din coloana selectată. Media opririlor ignoră lipsurile, deci nu le tratează ca opriri zero.

FPY presupune aici că `defecte` numără unități defecte. Raportul corect este unu minus suma defectelor împărțită la suma producției; verifică un numitor pozitiv. Media simplă a FPY-urilor dă aceeași greutate unui lot mic și unuia mare.

```python
g = df.groupby(["linie", "schimb"], as_index=False).agg(
    loturi=("lot", "size"),
    produse_total=("produse", "sum"),
    defecte_total=("defecte", "sum"),
    oprire_medie=("oprire_min", "mean"),
    defecte_max=("defecte", "max")
)
g["fpy_ponderat"] = 1 - g["defecte_total"] / g["produse_total"]
print(g.sort_values("fpy_ponderat", ascending=False).round(4))
```

Al doilea exemplu păstrează loturile: `transform("mean")` repetă media grupului la fiecare membru și returnează un Series cu aceeași lungime și același index ca `tmp`. De aceea atribuirea se aliniază corect. O agregare indexată după linie nu poate fi atribuită direct unei coloane indexate după lot fără mapare sau îmbinare. `filter`, în schimb, păstrează toate rândurile grupurilor acceptate, nu doar loturile cu multe defecte.

```python
tmp = df.copy()
tmp["fpy_lot"] = 1 - tmp["defecte"] / tmp["produse"]
tmp["fpy_medie_linie"] = tmp.groupby("linie")["fpy_lot"].transform("mean")
print(tmp[["lot", "linie", "fpy_lot", "fpy_medie_linie"]].head())
print("Agregări multiple:")
print(df.groupby("linie")["defecte"].agg(["mean", "min", "max", "std"]).round(2))
print("Grupuri cu total defecte >= 120:")
print(df.groupby("linie").filter(lambda x: x["defecte"].sum() >= 120)["linie"].unique())
```

### Cum se traduce `.agg()`?

`agg` reduce fiecare grup la statistici; lista `["mean", "min", "max", "std"]` produce câte o coloană pentru fiecare statistică. Pentru chei lipsă, `groupby` exclude implicit grupul respectiv; folosește `dropna=False` dacă vrei să-l auditezi. Alege explicit coloanele numerice, nu agrega accidental identificatori.

**Exemplu independent — forma și ponderarea:**

```python
import pandas as pd

demo09 = pd.DataFrame({"linie": ["A", "A", "B"], "produse": [10, 90, 20],
                       "defecte": [2, 0, 1]}, index=[7, 2, 9])
demo09_agg = demo09.groupby("linie")["produse"].sum()
demo09_trans = demo09.groupby("linie")["produse"].transform("sum")
demo09_fpy = 1 - demo09.loc[[7, 2], "defecte"].sum() / demo09.loc[[7, 2], "produse"].sum()
print(demo09_agg.to_dict())
print(demo09_trans.tolist())
print(f"FPY A: {demo09_fpy:.2f}; media simplă: {(0.8 + 1) / 2:.2f}")
assert demo09_agg.to_dict() == {"A": 100, "B": 20}
assert demo09_trans.index.equals(demo09.index)
assert demo09_trans.tolist() == [100, 100, 20]
assert abs(demo09_fpy - 0.98) < 1e-12
```

**Rezultat exact:**

```text
{'A': 100, 'B': 20}
[100, 100, 20]
FPY A: 0.98; media simplă: 0.90
```

Agregarea are două etichete de linie; transformarea păstrează indexul nesortat `[7, 2, 9]`. Lotul mare fără defecte domină FPY-ul ponderat, nu media simplă.

### Exercițiu — Raport FPY pe linii

Calculează totalul produselor, totalul defectelor și FPY ponderat pe fiecare linie; ordonează după cel mai slab FPY.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** întâi reducem loturile la trei linii, apoi calculăm raportul din totaluri compatibile. Indexul rezultatului conține liniile, nu loturile. Sortarea ascendentă aduce prima linia cu randamentul minim; nu sortăm după numărul brut de defecte, dependent de volum.

```python
rep = df.groupby("linie").agg(total=("produse", "sum"), defecte=("defecte", "sum"))
rep["FPY"] = 1 - rep["defecte"] / rep["total"]
print(rep.sort_values("FPY"))
```

# Capitolul 10 — Îmbinarea tabelelor: merge, join, concat

**Obiectiv:** să adaugi atribute fără să schimbi accidental numărul de loturi sau totalul producției. O cheie comună nu garantează o asociere unică: trebuie cunoscută cardinalitatea.

### Cele trei operații

`merge` caută perechi de rânduri cu chei egale. `join` este convenabil pentru asocieri prin index; implicit unește după index, deci nu este o alipire pozițională. `concat(axis=0)` stivuiește rânduri și aliniază coloanele după nume; `axis=1` aliniază rândurile după index. Niciuna dintre aceste alipiri nu caută automat cheia de business.

Un `left merge` păstrează loturile fără corespondent și pune valori lipsă în atributele noi. `inner` le elimină, `right` păstrează dreapta, iar `outer` păstrează ambele părți. În exemplu, nomenclatorul are o singură intrare per linie: mai multe loturi pot primi aceeași zonă, fără multiplicare.

`validate="many_to_one"` verifică unicitatea cheii din dreapta și oprește execuția dacă aceasta este încălcată. Nu garantează însă că toate cheile din stânga au corespondent; pentru asta inspectăm `_merge`. Cheile nule se pot potrivi între ele în Pandas, spre deosebire de JOIN-ul SQL obișnuit. Respinge sau separă lipsurile înainte de asociere dacă nu reprezintă o categorie legitimă.

```python
linii = pd.DataFrame({
    "linie": ["L1", "L2", "L3"],
    "zona": ["Nord", "Centru", "Sud"],
    "responsabil": ["Ana", "Mihai", "Radu"]
})
legat = df.merge(linii, on="linie", how="left", validate="many_to_one", indicator=True)
print("Rânduri înainte/după:", len(df), len(legat))
print(legat[["lot", "linie", "zona", "_merge"]].head())
print(legat["_merge"].value_counts())
```

Comparația lungimilor este un control util, nu o demonstrație completă a corectitudinii. Verifică și unicitatea loturilor, lipsurile din atribute și totalurile cantitative. `ignore_index=True` în exemplul următor creează etichete consecutive, dar nu elimină duplicate de lot. Comentariul arată cum un nomenclator duplicat ar fi respins înainte să dubleze producția.

```python
parte1 = df.iloc[:10].copy()
parte2 = df.iloc[10:20].copy()
reunite = pd.concat([parte1, parte2], axis=0, ignore_index=True)
print("Concat vertical:", reunite.shape)
print("Chei unice în nomenclator:", linii["linie"].is_unique)
print("Loturi unice în fapte:", df["lot"].is_unique)
# Exemplu ce ar eșua util: df.merge(pd.concat([linii,linii]), on="linie", validate="many_to_one")
```

**Exemplu independent — multiplicare și chei lipsă:** două apariții ale aceleiași chei în stânga și trei în dreapta produc șase combinații, nu două sau trei. `many_to_many` ar permite acest produs cartezian pe cheie, fără să-l limiteze; de aceea nu este o protecție.

```python
import pandas as pd

demo10_st = pd.DataFrame({"cheie": ["A", "A", None]})
demo10_dr = pd.DataFrame({"cheie": ["A", "A", "A", None]})
demo10_rez = demo10_st.merge(demo10_dr, on="cheie")
print("Rânduri:", len(demo10_rez))
print("Potriviri null:", int(demo10_rez["cheie"].isna().sum()))
try:
    demo10_st.merge(demo10_dr, on="cheie", validate="many_to_one")
except pd.errors.MergeError:
    demo10_respins = True
else:
    demo10_respins = False
print("Validare respinsă:", demo10_respins)
assert len(demo10_rez) == 7
assert demo10_rez["cheie"].isna().sum() == 1
assert demo10_respins
```

**Rezultat exact:**

```text
Rânduri: 7
Potriviri null: 1
Validare respinsă: True
```

Cele șase combinații pentru A și potrivirea null dau șapte rânduri. Validarea respinge nomenclatorul neunic înainte de a folosi un rezultat multiplicat.

### Exercițiu — Asociere cu prețuri

Adaugă prețul unitar al fiecărui `produs` și calculează valoarea estimată a cantității conforme.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** nomenclatorul trebuie să aibă un preț per produs, de aceea validăm `many_to_one`. Îmbinarea la stânga păstrează toate loturile. Scădem unitățile defecte înainte de înmulțirea cu prețul unitar. Pentru date noi, verifică suplimentar `pret_eur.isna()`: un produs necunoscut produce valoare lipsă, nu valoare zero, iar `validate` nu detectează această lipsă de acoperire.

```python
preturi = pd.DataFrame({"produs":["HUD-A","HUD-B","HUD-C"], "pret_eur":[125,135,145]})
r = df.merge(preturi, on="produs", how="left", validate="many_to_one")
r["valoare_buna_eur"] = (r["produse"] - r["defecte"]) * r["pret_eur"]
print(r[["lot", "produs", "valoare_buna_eur"]].head())
```

# Capitolul 11 — Restructurare: pivot, pivot_table, melt, crosstab

**Obiectiv:** să schimbi aranjarea tabelului fără să confunzi reorganizarea cu pierderea de detaliu prin agregare. Înainte de orice pivot, spune ce reprezintă o celulă a rezultatului.

### Cele două forme de date

În forma long, categoria schimbului este o valoare într-o coloană; în forma wide, schimburile A și B devin coloane distincte. Forma wide facilitează comparația vizuală, iar long permite filtrarea și gruparea după aceleași nume de variabile, fără coloane noi pentru fiecare categorie.

`pivot(index=..., columns=..., values=...)` cere o singură valoare pentru fiecare pereche rând–coloană. Nu alege automat prima valoare și nu însumează duplicatele: ridică o eroare. Loturile comune repetă perechea linie–schimb în zile diferite, deci avem nevoie de agregare.

`pivot_table` rezolvă această multiplicitate prin `aggfunc`. Aici `sum` produce totalul defectelor pe linie și schimb; implicit ar fi media, un indicator diferit. `fill_value=0` completează celulele lipsă ale rezultatului, dar interpretarea drept zero este corectă numai dacă absența înseamnă lipsă de activitate, nu măsurătoare necunoscută.

```python
matrice = df.pivot_table(
    index="linie", columns="schimb", values="defecte",
    aggfunc="sum", fill_value=0
)
print("Wide:")
print(matrice)
long_format = matrice.reset_index().melt(
    id_vars="linie", value_vars=["A", "B"],
    var_name="schimb", value_name="defecte_total"
)
print("Înapoi long:")
print(long_format)
```

`matrice` are liniile în index și schimburile în coloane. `reset_index()` readuce linia într-o coloană, pe care `melt` o păstrează prin `id_vars`. `value_vars` precizează coloanele desfăcute; `var_name` numește categoria, iar `value_name` numește măsura. Obținem șase rânduri agregate, nu recuperăm cele 60 de loturi: totalurile nu mai conțin distribuția lor individuală.

```python
daily_line = df.groupby(["data", "linie"], as_index=False)["defecte"].sum()
print("Pivot fără duplicate la nivel data+linie:")
print(daily_line.pivot(index="data", columns="linie", values="defecte").head())
print("Crosstab linii și schimburi:")
print(pd.crosstab(df["linie"], df["schimb"]))
```

În al doilea exemplu, `groupby` construiește întâi câte un total pentru fiecare zi și linie; această cheie este acum unică, deci `pivot` poate reorganiza fără ambiguitate. `crosstab` numără loturile pentru fiecare combinație, nu defectele și nici unitățile produse. `stack` mută coloane în niveluri ale indexului, iar `unstack` face invers: sunt alternative utile când lucrezi deja cu un MultiIndex.

**Exemplu independent — duplicatul devine total:**

```python
import pandas as pd

demo11 = pd.DataFrame({"linie": ["L1", "L1", "L1"],
                       "schimb": ["A", "A", "B"], "bucati": [2, 3, 4]})
try:
    demo11.pivot(index="linie", columns="schimb", values="bucati")
except ValueError:
    demo11_respins = True
else:
    demo11_respins = False
demo11_wide = demo11.pivot_table(index="linie", columns="schimb",
                                values="bucati", aggfunc="sum")
demo11_long = demo11_wide.reset_index().melt(
    id_vars="linie", value_vars=["A", "B"], var_name="schimb", value_name="total")
print("Pivot respins:", demo11_respins)
print(demo11_long.to_dict("records"))
assert demo11_respins
assert demo11_long["total"].tolist() == [5, 4]
assert demo11_long["total"].sum() == demo11["bucati"].sum()
```

**Rezultat exact:**

```text
Pivot respins: True
[{'linie': 'L1', 'schimb': 'A', 'total': 5}, {'linie': 'L1', 'schimb': 'B', 'total': 4}]
```

Cele două intrări A devin totalul 5; B rămâne 4. `melt` păstrează suma 9, dar nu poate reconstrui valorile inițiale 2 și 3.

### Exercițiu — Raport wide

Calculează totalul produs pe fiecare linie (rânduri) și fiecare schimb (coloane) folosind `pivot_table`.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** alegem linia ca index, schimbul ca antet și `produse` ca măsură. `aggfunc="sum"` combină loturile din zile diferite în aceeași celulă. Rezultatul are trei rânduri și două coloane pe datele comune; suma tuturor celulelor trebuie să egaleze producția inițială. Pe alte date pot apărea combinații absente: nu le înlocui automat cu zero fără o regulă de business.

```python
raport_wide = df.pivot_table(
    index="linie", columns="schimb", values="produse", aggfunc="sum"
)
print(raport_wide)
```

# Capitolul 12 — Date, timp și serii temporale

**Obiectiv:** să separi ordinea observațiilor de distanța dintre momente și să construiești indicatori cu o interpretare temporală precisă.

### Fundamente

`pd.to_datetime` transformă textul în valori temporale; pentru un format cunoscut, specifică `format`. Implicit, textul invalid produce eroare. `errors="coerce"` îl transformă în `NaT`, care trebuie numărat și investigat, nu ascuns prin eliminare automată. Accesorul `.dt` extrage componente dintr-o coloană temporală; pentru operații pe intervale folosim de regulă un `DatetimeIndex` sortat.

Primul exemplu agregă loturile la nivel de zi înainte de calculul FPY. `rolling(3)` ia ultimele trei rânduri, inclusiv pe cel curent. `min_periods=1` permite medii parțiale la început; nu înseamnă că există deja trei zile de istoric. `shift(1)` aduce valoarea rândului anterior, iar `diff()` o scade din valoarea curentă. Prima comparație nu are predecesor și rămâne lipsă.

```python
timp = df.copy()
timp["zi_saptamana"] = timp["data"].dt.dayofweek
timp["luna"] = timp["data"].dt.month
zilnic = timp.groupby("data")[["produse", "defecte"]].sum().sort_index()
zilnic["fpy"] = 1 - zilnic["defecte"] / zilnic["produse"]
zilnic["fpy_medie_mobila_3_obs"] = zilnic["fpy"].rolling(3, min_periods=1).mean()
zilnic["defecte_zi_anterioara"] = zilnic["defecte"].shift(1)
zilnic["variatie_defecte"] = zilnic["defecte"].diff()
print(zilnic.head(6).round(4))
```

`resample("W").sum()` grupează zilele în săptămâni calendaristice, implicit încheiate duminica; `"MS"` folosește începuturile de lună. Se însumează producția și defectele, nu procentele FPY; un FPY săptămânal s-ar recalcula din aceste totaluri. În intervalele goale, suma poate deveni zero: folosește `min_count=1` dacă vrei să păstrezi lipsa datelor.

Pentru opriri sortăm după linie, dată și schimb, apoi aplicăm `shift` separat în fiecare linie. Astfel, ultimul lot dintr-o linie nu devine predecesorul primei observații din alta. „Anterior” înseamnă lotul anterior în această ordine, nu neapărat ziua precedentă.

```python
print("Agregare săptămânală:")
print(zilnic[["produse", "defecte"]].resample("W").sum())
print("Opriri medii pe linie, față de lotul anterior:")
ordonat = df.sort_values(["linie", "data", "schimb"]).copy()
ordonat["oprire_anterioara"] = ordonat.groupby("linie")["oprire_min"].shift(1)
print(ordonat[["lot", "linie", "oprire_min", "oprire_anterioara"]].head())
```

**Exemplu independent — observații versus durată:** pe un calendar cu goluri, `rolling(2)` include două valori, dar `rolling("2D")` include doar momentele din ultimele două zile, cu limita stângă exclusă implicit. Ferestrele pe durată cer un index temporal monoton. Pentru fusuri orare, `tz_localize` atribuie sens orei naive, iar `tz_convert` păstrează momentul și schimbă reprezentarea. La schimbarea orei de vară, tratează explicit orele ambigue sau inexistente; UTC simplifică stocarea.

```python
import pandas as pd

demo12_date = pd.to_datetime(["2026-01-01", "invalid", "2026-01-04"], errors="coerce")
demo12 = pd.Series([10.0, 30.0], index=demo12_date[[0, 2]])
demo12_obs = demo12.rolling(2, min_periods=1).mean()
demo12_dur = demo12.rolling("2D").mean()
demo12_utc = pd.Timestamp("2026-01-01 12:00").tz_localize("UTC")
print("Date invalide:", int(demo12_date.isna().sum()))
print("2 observații:", demo12_obs.tolist())
print("2 zile:", demo12_dur.tolist())
print("București:", demo12_utc.tz_convert("Europe/Bucharest").isoformat())
assert demo12_date.isna().sum() == 1
assert demo12_obs.tolist() == [10.0, 20.0]
assert demo12_dur.tolist() == [10.0, 30.0]
assert demo12_utc == demo12_utc.tz_convert("Europe/Bucharest")
```

**Rezultat exact:**

```text
Date invalide: 1
2 observații: [10.0, 20.0]
2 zile: [10.0, 30.0]
București: 2026-01-01T14:00:00+02:00
```

La 4 ianuarie, prima valoare este prea veche pentru fereastra de două zile, dar rămâne în ultimele două observații. Ora 14 din București reprezintă același moment ca ora 12 UTC.

### Important pentru Machine Learning

Fereastra include prezentul: dacă ținta nu este cunoscută încă, folosește de regulă `shift(1).rolling(...)` și separare cronologică train/test, altfel introduci informație din viitor.

### Exercițiu — Trend pe 5 observații

Construiește un raport zilnic cu volumul produs, defecte și media mobilă pe 5 zile a raportului defecte / produse. Pe calendarul comun, fără goluri, cinci observații zilnice sunt cinci zile consecutive.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** agregăm întâi numărătorul și numitorul, calculăm rata zilnică, apoi netezim cinci rate. Aceasta este media ratelor, nu rata ponderată a întregii ferestre. `groupby` sortează implicit datele; cu zile lipsă, `window=5` ar însemna tot cinci observații, nu cinci zile calendaristice.

```python
z = df.groupby("data").agg(produse=("produse", "sum"), defecte=("defecte", "sum"))
z["rata"] = z["defecte"] / z["produse"]
z["media_5"] = z["rata"].rolling(window=5, min_periods=1).mean()
print(z.head(7))
```

# Capitolul 13 — Text, categorii, intervale și MultiIndex

### Normalizarea păstrează rândurile, nu completează lipsurile

Codurile „hud-a” și „ HUD-A ” trebuie comparate după aceeași regulă. Conversia la `string` păstrează lipsa ca `pd.NA`, nu ca textul „None”. Accesorul `.str` aplică operația fiecărei valori: `strip` elimină doar spațiile marginale, apoi `upper` schimbă literele. Rezultatul rămâne o Series cu același index, deci atribuirea se aliniază rândurilor inițiale. Lipsa rămâne necunoscută; nu devine un cod valid.

`contains(..., regex=False)` caută literal, iar `na=False` decide explicit că mesajul absent nu este alarmă. Fără această decizie, masca poate conține valori lipsă. `startswith` verifică prefixe; `extract` folosește grupuri regex. Cu `expand=False` și un singur grup obținem o Series; un cod fără potrivire primește lipsă, nu eroare.

```python
text_df = pd.DataFrame({"cod": [" hud-a ", "HUD-B", None, "hud-c"],
                        "mesaj": ["Alarma senzor", "Normal", None, "Alarma motor"]})
text_df["cod_standard"] = text_df["cod"].astype("string").str.strip().str.upper()
text_df["este_alarma"] = text_df["mesaj"].astype("string").str.contains("Alarma", regex=False, na=False)
text_df["familie"] = text_df["cod_standard"].str.extract(r"^(HUD)", expand=False)
print(text_df)
print("Memorie categorică:")
print(text_df["cod_standard"].astype("category").dtype)
```

### Categorii, limite și etichete ierarhice

`category` stochează coduri și un dicționar de valori distincte. Ajută când aceleași etichete se repetă mult, nu garantează economie pentru patru valori aproape distincte. Afișarea dtype-ului nu măsoară memoria și nici nu validează nomenclatorul; verifică separat valorile permise.

`cut` folosește praguri stabilite de tine; implicit intervalele sunt deschise la stânga și închise la dreapta. Aici 0.02 este „bun”, iar 0.04 este „mediu”; valorile în afara limitelor devin lipsă. `qcut` alege praguri din cuantile, deci aceleași valori pot primi clase diferite pe alt eșantion. `explode` transformă listele în rânduri, repetând celelalte câmpuri: schimbă granularitatea.

`set_index` mută `linie` și `schimb` din coloane în două niveluri ale indexului. Perechea nu este unică: selecția L1/A întoarce mai multe loturi, iar `head` afișează doar primele cinci. Sortarea facilitează selecțiile ierarhice; `reset_index` readuce nivelurile în coloane.

```python
categ = df.copy()
categ["rata_defecte"] = categ["defecte"] / categ["produse"]
categ["clasa"] = pd.cut(
    categ["rata_defecte"], bins=[-0.001, 0.02, 0.04, 1],
    labels=["bun", "mediu", "critic"]
)
print(categ["clasa"].value_counts(dropna=False))
multi = df.set_index(["linie", "schimb"]).sort_index()
print("MultiIndex, perechea L1/A:")
print(multi.loc[("L1", "A"), ["lot", "produse"]].head())
```

### Exercițiu — Normalizare și clasificare

Normalizează o listă de coduri `" l1 ", "L2", "l3 "` și clasifică defectele loturilor în `[0,4]`, `[5,8]`, `[9,+∞)`. Scrie întâi propria variantă.

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** prima expresie produce trei coduri standardizate. Pentru numere întregi nenegative, intervalele `(-1,4]`, `(4,8]`, `(8,+∞]` corespund cerinței. Pragul -1 include zero, dar nu validează singur domeniul. `value_counts` numără loturile, nu defectele; folosește `dropna=False` când verifici și valorile neclasificate.

```python
coduri = pd.Series([" l1 ", "L2", "l3 "]).str.strip().str.upper()
clasificare = pd.cut(df["defecte"], bins=[-1, 4, 8, np.inf], labels=["redus", "mediu", "ridicat"])
print(coduri.tolist())
print(clasificare.value_counts())
```

### Demonstrație independentă — demo13

```python
import pandas as pd

def demo13():
    cod = pd.Series([" l1 ", None], dtype="string").str.strip().str.upper()
    clase = pd.cut(pd.Series([0, 4, 5, 9]), [-1, 4, 8, float("inf")],
                   labels=["redus", "mediu", "ridicat"])
    assert cod.iloc[0] == "L1" and pd.isna(cod.iloc[1])
    assert clase.tolist() == ["redus", "redus", "mediu", "ridicat"]
    print(cod.fillna("lipsa").tolist())
    print(clase.tolist())

demo13()
```

Rezultat exact:

```text
['L1', 'lipsa']
['redus', 'redus', 'mediu', 'ridicat']
```

Lipsa este înlocuită numai pentru afișare; pragul 4 rămâne în clasa inferioară.

# Capitolul 14 — Performanță, memorie, Copy-on-Write

### Aceeași regulă, alt cost de execuție

Scăderea a două coloane operează pe tablouri întregi și păstrează indexul. `apply(axis=1)` construiește o vedere logică de rând și apelează funcția Python pentru fiecare lot. Pentru aritmetică simplă, apelurile repetate costă inutil; vectorizarea exprimă direct calculul. `apply` rămâne util când regula chiar nu are o operație Pandas potrivită, nu ca alegere automată. Pentru rezumate pe grupuri preferă `groupby().agg()`.

Cronometrăm separat cele două calcule și verificăm întâi echivalența cu `allclose`. Ambele rezultate sunt Series cu 100.000 de valori FPY; timpul afișat depinde de calculator, versiune și încărcare. O singură măsurare nu este un benchmark concludent: repetă pe date reprezentative, folosind `perf_counter` sau `%timeit` în notebook.

`memory_usage(deep=True)` estimează inclusiv conținutul valorilor text, iar suma include indexul. Coloana `linie` are doar două etichete repetate: `category` poate economisi mult. Dacă aproape fiecare text este unic, dicționarul poate costa mai mult decât economisește. Nu micșora dtype-urile numerice fără verificarea intervalelor și preciziei.

```python
from time import perf_counter
n = 100_000
mare = pd.DataFrame({
    "produse": np.full(n, 200),
    "defecte": np.arange(n) % 12,
    "linie": np.where(np.arange(n) % 3 == 0, "L1", "L2")
})
t0 = perf_counter()
v = (mare["produse"] - mare["defecte"]) / mare["produse"]
t_vector = perf_counter() - t0
t0 = perf_counter()
a = mare.apply(lambda r: (r["produse"] - r["defecte"]) / r["produse"], axis=1)
t_apply = perf_counter() - t0
assert np.allclose(v.to_numpy(), a.to_numpy())
print(f"Vectorizat: {t_vector:.4f}s | apply(axis=1): {t_apply:.4f}s")
print("Memorie inițială (bytes):", mare.memory_usage(deep=True).sum())
opt = mare.copy()
opt["linie"] = opt["linie"].astype("category")
print("După category (bytes):", opt.memory_usage(deep=True).sum())
```

### Actualizarea sigură identifică obiectul destinație

În Pandas 3.x, Copy-on-Write permite partajarea temporară a memoriei între obiecte, dar o modificare a obiectului derivat nu actualizează părintele. În Pandas 2.2 comportamentul depinde de activarea opțiunii. Nu te baza pe atribuirea în lanț `df["defecte"][masca] = 0`: selectează destinația într-un singur apel `.loc[masca, "defecte"] = 0`.

Exemplul lucrează pe `sigur`, o copie explicită. Masca are indexul acestuia; în datele comune nu există defecte negative, deci numărul modificărilor este zero. `inplace=True` nu garantează lipsa copiilor sau viteză superioară.

```python
sigur = df.copy()
masca_negative = sigur["defecte"].lt(0)
sigur.loc[masca_negative, "defecte"] = 0  # atribuire directă, fără chaining
print("Număr modificări necesare:", masca_negative.sum())
print("df original nu a fost modificat:", (df["defecte"] >= 0).all())
```

### Reducerea volumului înainte de optimizarea calculelor

La import, `usecols` și `dtype` evită date inutile. Parquet și `chunksize` pot ajuta, dar agregarea pe bucăți cere combinarea corectă a rezultatelor. Pentru volume peste RAM evaluează un motor adecvat sarcinii. Bucle `iterrows`, `concat` repetat, conversia tuturor coloanelor la text și `fillna(0)` generalizat sunt semnale de revizuire; vechiul `DataFrame.append` nici nu mai există în Pandas modern.

### Exercițiu — Optimizează o regulă

Calculează numărul de produse conforme din `mare` fără `apply(axis=1)`; apoi compară consumul de memorie pentru `linie` ca text și ca `category`. Încearcă înainte de soluție.

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** scăderea produce câte un număr pe lot, nu un total. Comparația de memorie include același index în ambele cazuri; conversia temporară nu schimbă dtype-ul din `mare`.

```python
mare["conforme"] = mare["produse"] - mare["defecte"]
print(mare["conforme"].head())
print("Text:", mare["linie"].memory_usage(deep=True))
print("Category:", mare["linie"].astype("category").memory_usage(deep=True))
```

### Demonstrație independentă — demo14

```python
import pandas as pd

def demo14():
    sursa = pd.DataFrame({"produse": [10, 20], "defecte": [-1, 2]})
    lucru = sursa.copy()
    lucru.loc[lucru["defecte"].lt(0), "defecte"] = 0
    conforme = lucru["produse"] - lucru["defecte"]
    assert conforme.tolist() == [10, 18]
    assert sursa["defecte"].tolist() == [-1, 2]
    print(conforme.tolist())
    print(sursa["defecte"].tolist())

demo14()
```

Rezultat exact:

```text
[10, 18]
[-1, 2]
```

Corecția demonstrativă afectează numai copia; în producție, o valoare imposibilă cere o regulă justificată, nu corectare automată.

# Capitolul 15 — Pandas pentru Machine Learning: features, leakage, pipeline

### Momentul predicției stabilește coloanele permise

Vrem să anticipăm, înaintea lotului, dacă numărul unităților defecte va fi cel puțin șapte. `y` conține această etichetă, calculată retrospectiv pentru învățare. `X` trebuie să conțină numai informații disponibile efectiv la predicție: linia, schimbul și produsul planificate, plus ziua săptămânii. Disponibilitatea unei coloane în fișier nu dovedește disponibilitatea ei la momentul deciziei.

`defecte`, rata defectelor și FPY descriu rezultatul viitor; introducerea lor în X ar produce **target leakage**, adică răspunsul ascuns printre intrări. Cantitatea real produsă nu este nici ea cunoscută înaintea lotului. Cantitatea planificată ar fi o variabilă diferită, permisă doar dacă este înregistrată înaintea predicției.

### Separarea precedă învățarea transformărilor

Masca temporală pune datele anterioare lui 8 noiembrie în train și restul în test. Rezultă 42 de rânduri pentru învățare și 18 pentru evaluare, fiecare cu patru coloane explicative. Aceeași mască selectează y, păstrând corespondența loturilor. Împărțirea pe zile evită amestecarea loturilor aceleiași zile între trecut și viitor.

`ColumnTransformer` tratează separat coloanele categorice și numerice. `OneHotEncoder` creează indicatori pentru categoriile învățate; `handle_unknown="ignore"` acceptă o etichetă nouă la test, fără a o transforma într-o categorie învățată. `SimpleImputer` învață mediana doar din train, chiar dacă aici ziua săptămânii nu are lipsuri. Codificarea poate mări numărul coloanelor, nu numărul rândurilor.

`Pipeline.fit` învață preprocesarea și modelul exclusiv din train. La `predict`, aceleași transformări deja învățate se aplică testului. Calcularea medianei, scalării sau categoriilor pe toate datele înainte de split ar fi **preprocessing leakage**.

```python
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, confusion_matrix

ml = df.copy()
ml["zi_saptamana"] = ml["data"].dt.dayofweek
ml["risc_ridicat"] = (ml["defecte"] >= 7).astype(int)
# Facem predicție înainte de producerea lotului: folosim doar informații cunoscute în planificare.
features = ["linie", "schimb", "produs", "zi_saptamana"]
train_mask = ml["data"] < pd.Timestamp("2026-11-08")
X_train, X_test = ml.loc[train_mask, features], ml.loc[~train_mask, features]
y_train, y_test = ml.loc[train_mask, "risc_ridicat"], ml.loc[~train_mask, "risc_ridicat"]
preprocess = ColumnTransformer([
    ("categorice", OneHotEncoder(handle_unknown="ignore"), ["linie", "schimb", "produs"]),
    ("numerice", SimpleImputer(strategy="median"), ["zi_saptamana"])
])
model = Pipeline([
    ("pregatire", preprocess),
    ("model", LogisticRegression(max_iter=1000))
])
model.fit(X_train, y_train)
pred = model.predict(X_test)
print("Train/Test:", len(X_train), len(X_test))
print("Accuracy:", round(accuracy_score(y_test, pred), 3))
print("F1:", round(f1_score(y_test, pred, zero_division=0), 3))
print("Matrice confuzie:\n", confusion_matrix(y_test, pred))
```

### Citește erorile, nu doar scorul

Accuracy măsoară proporția predicțiilor corecte; F1 combină precision și recall pentru clasa pozitivă. Matricea are clase reale pe rânduri și prezise pe coloane. Compară scorurile cu rata de bază, examinează dezechilibrul claselor și costul alarmelor ratate. Setul sintetic mic explică mecanismul, nu demonstrează utilitate industrială. Mai multe ferestre temporale oferă o verificare mai realistă; păstrează testul final în afara alegerilor de model.

### Exercițiu — Detectează data leakage

Decide dacă `rata_defecte`, `fpy`, `linie`, `schimb`, `produse_reale` pot fi features pentru o predicție făcută **înainte să înceapă lotul**. Justifică prin momentul disponibilității, nu prin corelație.

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** linia și schimbul sunt admise condiționat de planificare; celelalte trei valori descriu viitorul. Dicționarul consemnează verdictul pentru fiecare candidat, fără să antreneze un model.

```python
rezolvare_leakage = {
    "rata_defecte": "NU: derivată din defectele viitoare",
    "fpy": "NU: derivat din rezultatul viitor",
    "linie": "DA: dacă linia este planificată",
    "schimb": "DA: dacă schimbul este planificat",
    "produse_reale": "NU: cantitatea reală nu este încă cunoscută"
}
for feature, verdict in rezolvare_leakage.items():
    print(feature, "->", verdict)
```

### Demonstrație independentă — demo15

```python
import pandas as pd

def demo15():
    t = pd.DataFrame({"data": pd.to_datetime(["2026-11-01", "2026-11-02", "2026-11-03"]),
                      "x_planificat": [2.0, 4.0, 100.0]})
    train = t["data"] < pd.Timestamp("2026-11-03")
    mediana_train = t.loc[train, "x_planificat"].median()
    assert t.loc[train, "data"].max() < t.loc[~train, "data"].min()
    assert mediana_train == 3.0 and t["x_planificat"].median() == 4.0
    print(int(train.sum()), int((~train).sum()))
    print(float(mediana_train))

demo15()
```

Rezultat exact:

```text
2 1
3.0
```

Valoarea viitoare 100 nu participă la mediana de antrenare; exemplul ilustrează granița de învățare, nu construiește un model.

# Capitolul 16 — Proiect final end-to-end: Quality & FPY Analytics

### De la loturi brute la raport verificabil

Raportul trebuie să numere loturile valide, unitățile produse și defecte, să compare linie/schimb, să urmărească trendul și să exporte inclusiv carantina. Un rând reprezintă un lot, identificat prin `lot`; `defecte` numără unități defecte, nu defecte multiple pe piesă. Dependențele sunt `brut` din capitolul 8 și nomenclatorul `linii` din capitolul 10, plus importurile inițiale.

Funcția verifică schema înainte de calcule și lucrează pe copie. Conversiile cu `errors="coerce"` transformă intrările neinterpretabile în lipsuri, apoi masca cere dată validă, linie/schimb admise și `0 <= defecte <= produse`, cu producție pozitivă. `fillna(False)` respinge verdictul necunoscut. Ieșirile sunt două tabele: loturi acceptate și carantină; suma lungimilor trebuie să refacă intrarea.

Deduplicarea păstrează prima apariție după ordinea sursei, chiar dacă aceasta este invalidă; nu caută automat cea mai bună versiune. Carantina păstrează marcajul de duplicat, dar nu toate motivele respingerii. Reguli pentru cantități întregi, coduri goale și motive detaliate ar trebui adăugate într-un sistem real.

```python
# PASUL 1 — funcție reutilizabilă de pregătire + carantină.
def curata_loturi(sursa: pd.DataFrame):
    necesare = {"lot", "data", "linie", "schimb", "produs", "produse", "defecte"}
    lipsa_coloane = necesare - set(sursa.columns)
    if lipsa_coloane:
        raise ValueError(f"Lipsesc coloanele: {sorted(lipsa_coloane)}")
    t = sursa.copy()
    t["linie"] = t["linie"].astype("string").str.strip().str.upper()
    t["data"] = pd.to_datetime(t["data"], errors="coerce")
    for col in ["produse", "defecte"]:
        t[col] = pd.to_numeric(t[col], errors="coerce")
    t["este_duplicat"] = t["lot"].duplicated(keep="first")
    valid = (
        ~t["este_duplicat"] & t["lot"].notna()
        & t["data"].notna() & t["linie"].isin(["L1", "L2", "L3"])
        & t["schimb"].isin(["A", "B"]) & t["produs"].notna()
        & t["produse"].gt(0) & t["defecte"].ge(0)
        & t["defecte"].le(t["produse"])
    ).fillna(False)
    good = t.loc[valid].drop(columns="este_duplicat").copy()
    bad = t.loc[~valid].copy()
    return good, bad

loturi_curate, loturi_respinse = curata_loturi(brut)
print("Loturi brute:", len(brut), "| valide:", len(loturi_curate), "| carantină:", len(loturi_respinse))
assert len(loturi_curate) + len(loturi_respinse) == len(brut)
assert loturi_curate["lot"].is_unique
```

### Cardinalitatea protejează totalurile

`many_to_one` cere o singură intrare de nomenclator pentru fiecare linie. Un `left merge` păstrează loturile; verificarea `zona.notna()` detectează lipsa corespondenței. Agregarea produce un rând pe linie/schimb/zonă. FPY ponderat este `1 - Σdefecte / Σproduse`, nu media procentelor pe lot: loturile au volume diferite. Sortarea crescătoare pune performanța slabă prima.

```python
# PASUL 2 — îmbinare verificată și KPI agregate (fără medie simplă a procentelor).
loturi_complete = loturi_curate.merge(linii, on="linie", how="left", validate="many_to_one")
assert loturi_complete["zona"].notna().all()
raport_linii = loturi_complete.groupby(["linie", "schimb", "zona"], as_index=False).agg(
    loturi=("lot", "size"),
    produse=("produse", "sum"),
    defecte=("defecte", "sum")
)
raport_linii["fpy"] = 1 - raport_linii["defecte"] / raport_linii["produse"]
raport_linii = raport_linii.sort_values("fpy").reset_index(drop=True)
print(raport_linii.round(4))
print("FPY general ponderat:", round(1 - loturi_complete["defecte"].sum() / loturi_complete["produse"].sum(), 4))
```

### Trendul are o unitate temporală explicită

Agregarea zilnică produce un index de date sortat. **`rolling(3)` înseamnă trei observații, nu trei zile calendaristice.** Aici coincid doar fiindcă fiecare zi are date. Numele `fpy_3_zile` și legenda graficului presupun această continuitate; cu goluri, pentru o fereastră calendaristică folosește `rolling("3D")` pe index temporal. Media mobilă este media FPY-urilor zilnice, nu FPY ponderat al ferestrei; pentru acesta trebuie însumate separat volumele și defectele.

```python
# PASUL 3 — trend temporal.
raport_zi = loturi_complete.groupby("data").agg(
    produse=("produse", "sum"), defecte=("defecte", "sum")
).sort_index()
raport_zi["fpy"] = 1 - raport_zi["defecte"] / raport_zi["produse"]
raport_zi["fpy_3_zile"] = raport_zi["fpy"].rolling(3, min_periods=1).mean()
print(raport_zi.round(4))
```

Graficul convertește fracțiile în procente numai la afișare; tabelul păstrează valori între zero și unu.

```python
# PASUL 4 — grafic reproducibil; nu este necesar Seaborn.
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(9, 4))
ax.plot(raport_zi.index, raport_zi["fpy"] * 100, marker="o", label="FPY zilnic")
ax.plot(raport_zi.index, raport_zi["fpy_3_zile"] * 100, label="Media mobilă 3 zile")
ax.set_title("Performanță FPY pe zile")
ax.set_xlabel("Data")
ax.set_ylabel("FPY (%)")
ax.legend()
ax.grid(alpha=0.2)
fig.autofmt_xdate()
plt.show()
```

Exportul păstrează data-index în raportul zilnic, dar evită indexul artificial în celelalte CSV-uri. Assert-urile verifică totaluri și intervalul KPI. Pentru reproducibilitate păstrează sursa, ordinea deduplicării, regulile, versiunile bibliotecilor și o destinație de export controlată. API-uri, orchestrare, logging, permisiuni și monitorizarea prospețimii rămân responsabilități suplimentare, nu sunt implementate aici.

```python
# PASUL 5 — export și controale automate.
out_dir = Path("pandas_curs_output")
out_dir.mkdir(exist_ok=True)
raport_linii.to_csv(out_dir / "raport_linii.csv", index=False)
raport_zi.to_csv(out_dir / "raport_zilnic.csv", index=True)
loturi_respinse.to_csv(out_dir / "loturi_carantina.csv", index=False)
assert raport_linii["produse"].sum() == loturi_complete["produse"].sum()
assert raport_linii["defecte"].sum() == loturi_complete["defecte"].sum()
assert raport_linii["fpy"].between(0, 1).all()
print("Exporturi disponibile în", out_dir.resolve())
print("Fișiere:", sorted(p.name for p in out_dir.iterdir()))
```

### Exercițiu — Extensie de proiect

Calculează TOP 3 combinații linie/schimb după rata de defecte și generează o coloană `rata_defecte_pct`. Încearcă înainte de soluție.

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:** `assign` adaugă procentul fără modificarea raportului inițial; sortarea descrescătoare selectează cele mai riscante trei combinații. Rotunjirea afectează doar afișarea.

```python
top_risc = raport_linii.assign(
    rata_defecte_pct=lambda t: 100 * t["defecte"] / t["produse"]
).sort_values("rata_defecte_pct", ascending=False).head(3)
print(top_risc[["linie", "schimb", "rata_defecte_pct"]].round(2))
```

### Demonstrație independentă — demo16

```python
import pandas as pd

def demo16():
    t = pd.DataFrame({"produse": [10, 90], "defecte": [2, 0]})
    fpy_ponderat = 1 - t["defecte"].sum() / t["produse"].sum()
    medie_loturi = (1 - t["defecte"] / t["produse"]).mean()
    assert abs(fpy_ponderat - 0.98) < 1e-12
    assert abs(medie_loturi - 0.90) < 1e-12
    print(f"ponderat={fpy_ponderat:.2f}; medie_loturi={medie_loturi:.2f}")

demo16()
```

Rezultat exact:

```text
ponderat=0.98; medie_loturi=0.90
```

Două defecte din 100 de unități dau FPY 98%; media simplă supra-ponderează lotul mic.

# Fișă de recapitulare — sintaxa Pandas esențială

Începe fiecare transformare cu trei întrebări: ce reprezintă un rând, unde sunt etichetele și ce formă trebuie să aibă rezultatul? O Series are o axă, un DataFrame două; parantezele duble păstrează tabelul chiar și pentru o singură coloană. Operațiile între Series se aliniază după index, nu după poziția vizibilă. Verifică forma și lipsurile după pașii care schimbă schema.

| Întrebare | Sintaxă | Răspuns |
|---|---|---|
| Tipul obiectului? | `type(df)` | `DataFrame` |
| Câte rânduri/coloane? | `df.shape` | tuplu |
| Primele rânduri? | `df.head()` | `DataFrame` |
| O coloană? | `df["col"]` | `Series` |
| O coloană păstrând 2D? | `df[["col"]]` | `DataFrame` |
| Selectare după etichete? | `df.loc[...]` | obiect indexat |
| Selectare după poziții? | `df.iloc[...]` | obiect indexat |
| Filtrare? | `df.loc[masca]` | rândurile True |
| Date lipsă? | `df.isna().sum()` | număr pe coloană |
| Schimbare dtype? | `df["x"].astype("Int64")` | Series convertit |
| Grupuri? | `df.groupby("g")["x"].agg(...)` | tabel agregat |
| Agregări multiple? | `.agg(["mean","min","max"])` | statistici |
| Indicator la nivel de grup pentru fiecare rând? | `.groupby("g")["x"].transform("mean")` | Series aliniat |
| Îmbinare după cheie? | `df.merge(dim, on="id", validate="many_to_one")` | DataFrame asociat |
| Tabel tip pivot? | `df.pivot_table(...)` | DataFrame wide |
| Date calendaristice? | `pd.to_datetime(...)` | serie temporală |
| Medie mobilă? | `s.rolling(3).mean()` | medie 3 observații |
| Lag? | `s.shift(1)` | valoare anterioară |
| Salvează CSV? | `df.to_csv("x.csv", index=False)` | fișier |

## Erori frecvente și cum le recunoști

| Eroare | Cauza probabilă | Remediu |
|---|---|---|
| `KeyError: 'x'` | coloană sau etichetă inexistentă | `df.columns`, `df.index` |
| `IndexError: positional indexers...` | `.iloc` în afara limitelor | `df.shape` |
| `ValueError: truth value of a Series is ambiguous` | folosirea `and` / `or` pe Series | `&` / `|` + paranteze |
| `TypeError` la calcule | dtype nepotrivit | `df.dtypes`, `to_numeric` |
| `MergeError` la `validate` | cardinalitate neașteptată | verifică dublurile din chei |
| `ChainedAssignmentError` | atribuire în lanț în Pandas 3.x | o singură atribuire cu `.loc` |
| FPY greșit | media simplă a ratelor cu volume diferite | `sum(conforme) / sum(produse)` |
| Valori `NaN` după operații | etichete de index nepotrivite sau date lipsă | verifică `index`, `isna()` |

Folosește mesajele de eroare ca indicii despre contractul încălcat, nu ca motive să elimini verificările. O îmbinare care eșuează la cardinalitate te protejează de totaluri umflate. Un rezultat cu lipsuri poate semnala atât intrări necunoscute, cât și indexuri nealiniate. După reparare, verifică din nou cheia, numărul rândurilor și totalurile relevante.

## Ce urmează după curs

1. Reia selecțiile, curățarea, agregările și timpul fără soluții; prezice întâi forma și indexul rezultatului.
2. Aplică proiectul unui CSV local: documentează unitățile, cheia și motivele carantinei înainte să calculezi KPI.
3. Versionează codul și testează separat lipsuri, duplicate, chei necunoscute și volume diferite; folosește `pytest` când extinzi proiectul.
4. Extinde fluxul spre PostgreSQL, Parquet și dashboard sau spre scikit-learn, păstrând verificările. Pentru ML, fixează momentul predicției și învață transformările numai pe train.

**Referințe oficiale:**
- https://pandas.pydata.org/docs/user_guide/
- https://pandas.pydata.org/docs/user_guide/10min.html
- https://pandas.pydata.org/docs/user_guide/groupby.html
- https://pandas.pydata.org/docs/user_guide/copy_on_write.html
- https://pandas.pydata.org/docs/whatsnew/v3.0.0.html

**Verificarea finală:** poți reconstrui fluxul din sursă până la export, explica fiecare modificare de formă, demonstra ponderarea KPI și arăta de ce nicio informație viitoare nu intră în antrenare. Un raport plauzibil nu înlocuiește aceste verificări.
