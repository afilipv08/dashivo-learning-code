# Pandas — curs complet pentru Data Science Engineer

## 16 capitole: teorie + analogii + aplicații + exerciții rezolvate + proiect final

Acest notebook este conceput pentru a fi **executat cap-coadă** în Jupyter (VS Code pe Mac), fără a avea nevoie de fișiere descărcate de pe internet. Exemplele folosesc o bază de date simulată despre producția industrială (linii, schimburi, produse, defecte și opriri), astfel încât toate conceptele să aibă o aplicație concretă.

**Metodă:** 20% teorie / 80% practică. Nu memora metodele; învață să identifici forma obiectului, tipul rezultatului, indexul, comportamentul valorilor lipsă și riscul unor transformări incorecte.

**Parcurgere:** citește explicația → prezice ce va produce codul → execută → rezolvă exercițiul → compară cu soluția. Lecțiile sunt complete, nu trebuie să confirmi trecerea la capitolul următor.

**Competențe finale:** manipulare de `Series` / `DataFrame`, import/validare, selecție, filtrare, transformări vectorizate, `groupby`, `merge`, pivot, serii temporale, performanță, feature engineering și un pipeline complet reproductibil.

**Notă de versiune (noiembrie 2026):** Pandas 3.x are Copy-on-Write activ implicit și inferă un tip de date dedicat pentru șiruri; exemplele de mai jos evită atribuirile în lanț și sunt în general utilizabile și cu Pandas 2.2+. Consultă documentația oficială pentru diferențe între versiuni.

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

Unitatea unui rând: **un lot produs într-o anumită zi, pe o anumită linie și într-un anumit schimb**.

Cheia unică: `lot`. Variabilele sunt `data`, `linie`, `schimb`, `produs`, `produse`, `defecte`, `oprire_min`, `timp_planificat_min`, `ciclu_ideal_sec`, `operator`, `observatii`.

**Ipoteză importantă:** `defecte` înseamnă **număr de unități defecte**, nu număr de defecte tehnice multiple per piesă. Prin urmare, `FPY = (produse - defecte) / produse` poate fi interpretat corect doar în aceste condiții.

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

**Obiectiv:** să diferențiezi modulul, clasa, obiectul, constructorul, funcția, metoda, atributul și accesorul.

**Analogie:** Python este atelierul; Pandas este setul de unelte; clasa DataFrame este planul unei mașini; `df` este mașina construită.

### Principii

- **Modul/pachet:** conține funcții, clase și alte obiecte, de exemplu `pandas` (alias `pd`).
- **Clasă:** definește structura și comportamentul unui tip de obiect, de exemplu `pd.DataFrame`.
- **Obiect / instanță:** valoarea construită, de exemplu `df = pd.DataFrame(...)`.
- **Constructor / instanțiere:** `pd.DataFrame(date)` apelează clasa pentru a crea un obiect.
- **Funcție:** o operație apelabilă, de exemplu `pd.read_csv(...)`.
- **Metodă:** funcție asociată unui obiect sau unei clase, de exemplu `df.head()`.
- **Atribut/proprietate:** acces fără apel, de exemplu `df.shape`, `df.columns`, `df.dtypes`.
- **Accesor specializat:** `df.loc[...]`, `df.iloc[...]`, `df["text"].str...`, `df["data"].dt...`.

**Criteriu practic:** parantezele `()` înseamnă în mod obișnuit apel; `[]` înseamnă indexare/selecție; simplul `.` permite accesarea unui membru. Nu toate atributele sunt proprietăți simple și nici toate lucrurile apelabile nu sunt metode.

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

### Capcană de interviu

`df.head` **nu execută** metoda: este referința la metodă. `df.head()` o execută. `df.shape()` este incorect, fiindcă `shape` este o proprietate ce returnează un tuplu. Poți investiga programatic un obiect prin `type(x)`, `dir(x)`, `help(x)` și `isinstance(x, Clasa)`. `dir()` arată membrii disponibili, nu este un substitut pentru înțelegerea lor.

### Exercițiu — Recunoașterea elementelor

Afișează tipul lui `df["produse"]`, tipul lui `df[["produse"]]` și primele 3 rânduri din `df`.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
print(type(df["produse"]))
print(type(df[["produse"]]))
print(df.head(3))
```

# Capitolul 02 — Series, DataFrame, Index și axe

**Obiectiv:** să înțelegi ce reprezintă datele unidimensionale și bidimensionale, cum funcționează indexul și alinierea.

**Analogie:** Un Series este un registru cu o singură coloană de valori și etichete; DataFrame este un tabel complet; indexul este cheia folosită la potrivire.

### Modelul mental

- `Series`: obiect 1D cu **valori + index**. Fiecare element are o etichetă.
- `DataFrame`: obiect 2D cu **indexul rândurilor** și **indexul coloanelor**; fiecare coloană poate avea dtype diferit.
- `Index` este axa etichetelor, care poate avea valori repetate dacă nu o validezi explicit.
- `axis=0` înseamnă axa rândurilor: pentru agregare, calculezi **în josul rândurilor**, un rezultat pe coloană.
- `axis=1` înseamnă axa coloanelor: pentru agregare, calculezi **de-a lungul coloanelor**, un rezultat pe rând.
- `df["x"]` returnează de regulă `Series`, iar `df[["x"]]` păstrează `DataFrame`.

**Important:** Pandas aliniază de obicei **după etichete**, nu după poziții, când operează între două obiecte cu index.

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

```python
a = pd.Series([10, 20], index=["A", "B"])
b = pd.Series([100, 200], index=["B", "A"])
print("Aliniere după etichete:")
print(a + b)  # A: 10+200=210; B: 20+100=120
print("Adunare după poziție, explicit cu NumPy:", a.to_numpy() + b.to_numpy())
lot_index = df.set_index("lot", verify_integrity=True)
print(lot_index.loc["LOT001", "produse"])
```

### Greșeli de evitat

`reset_index()` transformă indexul într-o coloană (sau îl aruncă dacă `drop=True`). `set_index()` creează un nou obiect dacă nu salvezi rezultatul. Indexurile duplicate pot produce rezultate neașteptate la selecții și îmbinări; pentru chei de business validează `is_unique` sau `verify_integrity=True`.

### Exercițiu — Indexarea și alinierea

Construiește două `Series` cu etichetele `["X", "Y"]` și `["Y", "X"]`, apoi explică rezultatul adunării. Setează `lot` ca index.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
x = pd.Series([1, 2], index=["X", "Y"])
y = pd.Series([10, 20], index=["Y", "X"])
print(x + y)  # X=21; Y=12
print(df.set_index("lot").head(2))
```

# Capitolul 03 — Citirea și salvarea datelor (CSV, Excel, Parquet)

**Obiectiv:** să controlezi corect importul, schema, separatoarele, valorile lipsă și exportul.

**Analogie:** Importul este recepția mărfurilor într-un depozit: un produs greșit etichetat la recepție va crea probleme în întreg procesul.

### Decizii înainte de import

1. **Formatul:** CSV este text, Excel are foi și formatare, Parquet este binar și orientat pe coloane.
2. **Delimitatorul:** `sep=","` sau `sep=";"`; fișierele europene folosesc adesea `;`.
3. **Zecimale:** `decimal=","` pentru valori precum `12,50`.
4. **Tipurile:** `dtype={"cod": "string"}` protejează zerourile din față ale codurilor.
5. **Datele:** `parse_dates=["data"]` când formatul este clar; altfel `pd.to_datetime(..., errors="coerce")` și validare.
6. **Lipsa de date:** `keep_default_na=False` împiedică interpretarea unor texte precum `NA` ca valori lipsă; nu folosi această opțiune automat fără să știi semnificația coloanelor.
7. **Export:** `index=False` când indexul Pandas nu este identificator de business.

**Parquet** este preferabil adesea în pipeline-uri analitice mari: păstrează mai bine schema și comprimă eficient. Necesită un motor precum `pyarrow`.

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

```python
# Un exemplu de import protejat împotriva valorilor incorecte.
input_demo = pd.read_csv(io.StringIO("valoare\n12\nnecunoscut\n18"))
input_demo["valoare_numerica"] = pd.to_numeric(input_demo["valoare"], errors="coerce")
print(input_demo)
print("Valori neconvertibile:", input_demo["valoare_numerica"].isna().sum())
```

### Mini-checklist de inginerie

Nu presupune că datele sunt corecte pentru că `read_csv` nu produce eroare. Verifică imediat `shape`, `dtypes`, `isna().sum()`, unicitatea ID-urilor și limitele indicatorilor de business. `pd.read_table()` este similar cu `pd.read_csv()`, dar folosește implicit separator TAB.

### Exercițiu — Import cu schemă explicită

Citește `"lot;defecte\n0001;2\n0002;5"`, păstrând `lot` ca text, și calculează suma defectelor.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
t = pd.read_csv(io.StringIO("lot;defecte\n0001;2\n0002;5"), sep=";", dtype={"lot":"string"})
print(t, "\nTotal defecte:", t["defecte"].sum())
```

# Capitolul 04 — Explorare, statistică descriptivă și dtypes

**Obiectiv:** să efectuezi un audit al datelor înaintea oricărei analize.

**Analogie:** Când preiei o linie de producție, verifici echipamentele, capacitatea, pierderile și defectele înainte să propui îmbunătățiri.

### Metode esențiale

| Expresie | Întrebare la care răspunde |
|---|---|
| `df.shape` | Câte rânduri și coloane sunt? |
| `df.info()` | Ce dtypes și câte valori non-null are fiecare coloană? |
| `df.dtypes` | Care este dtype-ul fiecărei coloane? |
| `df.head(n)` / `df.tail(n)` | Cum arată începutul/sfârșitul? |
| `df.describe()` | Care sunt statisticile numerice? |
| `df.describe(include="all")` | Ce rezumate există și pentru coloanele nenumerice? |
| `df.nunique()` | Câte valori distincte există? |
| `df["col"].value_counts(dropna=False)` | Care este distribuția frecvențelor? |
| `df.select_dtypes(include="number")` | Care coloane sunt numerice? |

**Dtypes de cunoscut:** `int64`, `float64`, `bool`, `str`/`string`, `category`, `datetime64`, `timedelta64`, `Int64` (întreg nullable). `object` poate apărea în Pandas 2.x și pentru date Python mixte; Pandas 3.x tratează diferit multe coloane text.

`describe()` nu face curățare; descrie ceea ce există. Media poate fi înșelătoare când distribuția este asimetrică sau conține outlieri.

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

```python
teste = pd.Series(["10", "12", None, "invalid"])
numeric = pd.to_numeric(teste, errors="coerce").astype("Int64")
print(numeric)
print("mean (omite NA):", numeric.mean())
print("median:", numeric.median())
print("nunique:", numeric.nunique(dropna=True))
```

### Distincții critice

- `df.shape` este un **tuplu** `(rânduri, coloane)`; nu este metodă.
- `df.size` este numărul total de celule; `df.empty` spune dacă există o axă de lungime zero.
- `mean()` = medie aritmetică; `average()` este nume întâlnit în NumPy și poate calcula o medie ponderată, dacă furnizezi `weights`.
- `numeric_only=True` limitează calculele la coloane numerice acolo unde metoda îl acceptă.
- `round(2)` rotunjește valori numerice pentru afișare sau rezultat; nu repară erorile sursei.

### Exercițiu — Audit rapid

Afișează numărul de valori lipsă pentru fiecare coloană, numărul de linii distincte și mediana opririlor.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
print(df.isna().sum())
print("Linii distincte:", df["linie"].nunique())
print("Mediană oprire:", df["oprire_min"].median())
```

# Capitolul 05 — Selecție, indexare: [], loc, iloc, at, iat

**Obiectiv:** să selectezi precis celule, rânduri și coloane și să prezici dacă primești scalar, Series sau DataFrame.

**Analogie:** Poți găsi o piesă fie după codul ei (etichetă), fie după poziția fizică pe raft (număr de poziție).

### Regula absolută

- `.loc[rânduri, coloane]` = **etichete**; capătul unui interval de etichete este de obicei **inclus** dacă este prezent și ordinea permite selecția.
- `.iloc[rânduri, coloane]` = **poziții întregi, numerotate de la 0**; capătul superior al unui slice **nu este inclus**.
- `.at[etichetă_rând, etichetă_coloană]` = o celulă prin etichetă.
- `.iat[număr_rând, număr_coloană]` = o celulă prin poziție.
- `df["coloana"]` → `Series`; `df[["coloana"]]` → `DataFrame`.
- Pentru fiecare selecție întreabă: **ce obiect obțin și ce index păstrez?**

Un index cu etichetele `2, 3, 4` nu înseamnă neapărat pozițiile `2, 3, 4`. Numerele din `.loc` sunt etichete, nu poziții.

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

```python
cu_lot = df.set_index("lot")
print("Selecție după etichete lot:")
print(cu_lot.loc[["LOT001", "LOT003"], ["linie", "produse"]])
print("Selecție după poziție pe același obiect:")
print(cu_lot.iloc[[0, 2], [1, 4]])
```

### Greșeli frecvente

`df.iloc[2]` este al **treilea rând**; `df.iloc[:, 2]` este a **treia coloană**. `df.loc["Texas"]` funcționează doar dacă `Texas` este etichetă de index. Nu confunda numele unei coloane cu eticheta indexului.

### Exercițiu — Selecție precisă

Alege primele 5 rânduri și coloanele `linie`, `produse`, `defecte` folosind (a) `.loc` și (b) `.iloc`.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
print(df.loc[0:4, ["linie", "produse", "defecte"]])
print(df.iloc[0:5, [2, 5, 6]])
```

# Capitolul 06 — Filtrare și măști booleene

**Obiectiv:** să compui condiții corect, fără erori de precedență a operatorilor.

**Analogie:** Fiecare condiție este o poartă de control: numai loturile care trec regula intră în raport.

### Principiul de funcționare

Comparația `df["defecte"] > 5` nu întoarce un singur `True` sau `False`, ci un **Series boolean cu câte o valoare pe rând**. Folosești masca pentru a păstra rândurile care au `True`.

Operatori Pandas pentru combinații element-cu-element:

- `&` = ȘI; `|` = SAU; `~` = NU.
- `isin([...])` = apartenență la o mulțime.
- `between(a, b)` = interval (implicit inclusiv).
- `isna()` / `notna()` = lipsă/prezent.
- `.str.contains()` / `.str.startswith()` = filtrare de text.
- `query()` = exprimare alternativă a filtrului.

**Regulă obligatorie:** `(condiție_1) & (condiție_2)` — fiecare comparație în paranteze. `and` și `or` nu operează element cu element pe un Series.

```python
masca = (df["linie"].isin(["L1", "L2"])) & (df["defecte"].between(5, 9))
rezultat = df.loc[masca, ["lot", "linie", "defecte"]]
print(rezultat.head(10))
print("Număr loturi:", masca.sum())
print("Fără observații:")
print(df.loc[df["observatii"].isna(), ["lot", "observatii"]].head())
```

```python
print(df.loc[(df["defecte"] >= 9) | (df["produse"] < 190), ["lot", "produse", "defecte"]].head())
print("Excludem schimbul B:", df.loc[~df["schimb"].eq("B")].shape)
print("query echivalent:")
print(df.query('linie == "L1" and defecte >= 8')[["lot", "defecte"]].head())
```

### Capcană avansată: valorile lipsă în măști

Operațiile pe `boolean` nullable pot produce `pd.NA`; selectarea cu o mască îl tratează de regulă ca ne-selectat. Nu presupune automat că `NA` înseamnă `False`: verifică dacă are sens să excluzi, să completezi sau să raportezi separat observațiile cu date lipsă.

### Exercițiu — Control calitate

Extrage loturile din liniile L1/L3 cu minimum 8 unități defecte, ordonate descrescător după defecte.

**Încearcă singur înainte de a consulta soluția.**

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

# Capitolul 07 — Transformări, vectorizare, map, apply, assign

**Obiectiv:** să construiești coloane noi eficient și să deosebești operațiile vectorizate de funcțiile aplicate rând cu rând.

**Analogie:** În loc să modifici fiecare piesă manual, configurezi o operație care se aplică întregului flux.

### Mentalitatea Pandas

Preferă operații pe **coloane întregi**, nu bucle `for` pe rânduri. Expresiile vectorizate rulează frecvent mai rapid și sunt mai concise. Nu toate operațiile scrise pe coloane sunt implementate integral în cod nativ; important este să verifici performanța reală.

- `df["nou"] = expresie` = adaugă/înlocuiește o coloană.
- `df.assign(nou=...)` = întoarce un **nou DataFrame** cu o transformare.
- `.map(dicționar)` = traduce valori după o regulă simplă; cheile lipsă dau `NaN`.
- `.replace()` = substituie valori cunoscute.
- `.apply(funcție)` = aplică funcția (pe Series, element cu element sau pe DataFrame, coloane/rânduri, în funcție de context). Nu o folosi ca primă opțiune când există o operație vectorizată.
- `np.where(cond, da, nu)` / `np.select()` = ramificație vectorizată.

**FPY:** `unități bune / unități produse = (produse - defecte) / produse`. Pentru rezultate pe grupe calculează raportul **sumelor**, nu media neponderată a ratelor individuale.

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

`apply` este **metodă**, iar `categorie_defecte` este **funcția transmisă ca argument**; nu scriem `apply(categorie_defecte())`, pentru că asta ar încerca să execute funcția imediat, fără elementul curent. `df["x"] = ...` modifică obiectul `df`; `.assign(...)` returnează un obiect nou. `map` cu dicționar trebuie folosit atent când există categorii neprevăzute.

### Exercițiu — Indicator nou

Calculează `conforme`, `fpy_pct` (procent între 0 și 100) și eticheta `Critic` pentru FPY sub 96%.

**Încearcă singur înainte de a consulta soluția.**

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

# Capitolul 08 — Date lipsă, duplicate, curățare și validare

**Obiectiv:** să distingi datele inexistente de datele invalide și să construiești reguli reproducibile de curățare.

**Analogie:** Inspectorul de calitate nu înlocuiește automat toate piesele necunoscute cu piese conforme; mai întâi verifică ce știe și ce nu știe.

### Tipuri și întrebări

- `np.nan`: lipsă numerică uzuală; `pd.NA`: valoare lipsă folosită de dtypes nullable; `NaT`: lipsă temporală.
- `isna()`, `notna()`: detectare.
- `dropna(subset=[...])`: elimină rânduri cu valori lipsă din coloanele critice.
- `fillna(...)`: imputare — numai dacă ipoteza de business este justificată.
- `drop_duplicates(subset=[...])`: deduplicare după cheia de business; două rânduri aparent identice pot reprezenta evenimente diferite.
- `pd.to_numeric(..., errors="coerce")` / `pd.to_datetime(..., errors="coerce")`: conversie controlată a valorilor imposibile.
- **Validare de business:** `0 <= defecte <= produse`, produse > 0, oprire >= 0, ID unic, linie în nomenclator.

**Recomandare profesională:** separă datele **valide**, **nevalide** și **neclare**; păstrează dovada motivului excluderii. Nu „repara” valorile imposibile fără trasabilitate.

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

Doar când **0 este un fapt sau o convenție verificată** (de exemplu, sistemul documentează că o valoare lipsă pentru un anumit câmp înseamnă explicit „nu s-a produs niciun eveniment”). Dacă lipsa înseamnă „senzorul nu a transmis”, zero falsifică OEE.

`inplace=True` nu trebuie să fie soluția implicită; preferă expresii clare de atribuire. În Pandas 3.x, Copy-on-Write schimbă fundamental comportamentul modificărilor în lanț.

### Exercițiu — Carantină pentru date invalide

Raportează loturile cu defecte peste produse sau cu cantitate produsă lipsă, fără a le modifica.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
suspect = brut.loc[brut["produse"].isna() | brut["defecte"].gt(brut["produse"])]
print(suspect[["lot", "produse", "defecte"]])
```

# Capitolul 09 — Sortare, agregare și GroupBy

**Obiectiv:** să stăpânești modelul split–apply–combine și să calculezi KPI corect la nivel de grup.

**Analogie:** Împarți loturile pe linii și schimburi, calculezi indicatori pentru fiecare grup și reunești rezultatele într-un raport.

### Înțelege tipul rezultatului

`df.groupby("linie")` nu este încă un tabel agregat: este un obiect de grupare, care cunoaște cum se împart rândurile. Apoi:

- `.agg(...)` produce statistici agregate per grup.
- `.transform(...)` produce un rezultat **aliniat la rândurile originale**.
- `.filter(...)` păstrează **grupuri întregi** care îndeplinesc o condiție.
- `.size()` numără rânduri; `.count()` numără doar valorile non-null ale coloanei selectate.
- `sort_values(..., ascending=False)` sortează **după valori**, `sort_index()` după **etichete**.

**Capcană statistică:** o medie simplă a FPY-urilor individuale nu este în general FPY total. Dacă loturile au volume diferite, FPY-ul total este suma unităților conforme / suma producției.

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

`agg` = **aggregate**. `drinks.groupby("continent")["wine_servings"].agg(["mean","min","max"])` înseamnă: împarte observațiile după continent, selectează coloana de interes, apoi calculează cele trei statistici separat pentru fiecare grup. `groupby(...).mean(numeric_only=True)` agregă doar coloanele numerice, acolo unde parametrul este suportat.

### Exercițiu — Raport FPY pe linii

Calculează totalul produselor, totalul defectelor și FPY ponderat pe fiecare linie; ordonează după cel mai slab FPY.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
rep = df.groupby("linie").agg(total=("produse", "sum"), defecte=("defecte", "sum"))
rep["FPY"] = 1 - rep["defecte"] / rep["total"]
print(rep.sort_values("FPY"))
```

# Capitolul 10 — Îmbinarea tabelelor: merge, join, concat

**Obiectiv:** să legi informații din surse multiple fără să dublezi accidental rânduri.

**Analogie:** Codul unei linii este cheia care asociază fiecare lot cu zona fabricii, exact ca un JOIN SQL.

### Cele trei operații

- `merge`: corelează tabele după chei (similar `JOIN` SQL).
- `join`: comod pentru îmbinări după index sau chei, cu reguli specifice parametrilor.
- `concat`: lipește tabele **vertical** (`axis=0`) sau **orizontal** (`axis=1`); la alipire orizontală se aliniază după index.

Tipuri `merge`: `inner` = doar potriviri; `left` = toate rândurile din stânga; `right` = toate din dreapta; `outer` = reuniune. Folosește `indicator=True` pentru a identifica rândurile fără corespondență.

**Cardinalitate:** `one_to_one`, `one_to_many`, `many_to_one`, `many_to_many`. Într-o îmbinare cu dubluri pe ambele chei, numărul de rânduri poate crește exploziv. `validate="many_to_one"` te protejează la dimensiuni de nomenclator.

**Atenție:** în Pandas, cheile `null` din ambele tabele se pot potrivi în `merge`, spre deosebire de comportamentul obișnuit al unui JOIN SQL. Validează lipsurile din chei înainte de unire.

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

```python
parte1 = df.iloc[:10].copy()
parte2 = df.iloc[10:20].copy()
reunite = pd.concat([parte1, parte2], axis=0, ignore_index=True)
print("Concat vertical:", reunite.shape)
print("Chei unice în nomenclator:", linii["linie"].is_unique)
print("Loturi unice în fapte:", df["lot"].is_unique)
# Exemplu ce ar eșua util: df.merge(pd.concat([linii,linii]), on="linie", validate="many_to_one")
```

### Exercițiu — Asociere cu prețuri

Adaugă prețul unitar al fiecărui `produs` și calculează valoarea estimată a cantității conforme.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
preturi = pd.DataFrame({"produs":["HUD-A","HUD-B","HUD-C"], "pret_eur":[125,135,145]})
r = df.merge(preturi, on="produs", how="left", validate="many_to_one")
r["valoare_buna_eur"] = (r["produse"] - r["defecte"]) * r["pret_eur"]
print(r[["lot", "produs", "valoare_buna_eur"]].head())
```

# Capitolul 11 — Restructurare: pivot, pivot_table, melt, crosstab

**Obiectiv:** să treci între formatul „lung” și „lat” pentru analize, rapoarte și modele.

**Analogie:** Ai aceeași producție, dar schimbi modul de aranjare a fișelor: pe rânduri pentru procesare și pe coloane pentru management.

### Cele două forme de date

- **Long/tidy:** un rând per observație, o coloană per variabilă; preferat frecvent pentru prelucrare și vizualizare.
- **Wide:** categorii diferite ca nume de coloană; util în rapoarte și unele modele.

- `pivot()` doar reorganizează; cere combinații unice de `index` și `columns`.
- `pivot_table()` **agregă** dacă există combinații duplicate (`aggfunc=...`).
- `melt()` transformă wide → long.
- `stack()` mută coloane în niveluri de index; `unstack()` face invers.
- `crosstab()` creează tabele de frecvență.

**Atenție la semnificație:** dacă datele conțin multiple loturi per linie/schimb, `pivot` va eșua fără agregare prealabilă; `pivot_table` poate calcula suma, media etc., în funcție de ce vrei să măsori.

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

```python
daily_line = df.groupby(["data", "linie"], as_index=False)["defecte"].sum()
print("Pivot fără duplicate la nivel data+linie:")
print(daily_line.pivot(index="data", columns="linie", values="defecte").head())
print("Crosstab linii și schimburi:")
print(pd.crosstab(df["linie"], df["schimb"]))
```

### Exercițiu — Raport wide

Calculează totalul produs pe fiecare linie (rânduri) și fiecare schimb (coloane) folosind `pivot_table`.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
raport_wide = df.pivot_table(
    index="linie", columns="schimb", values="produse", aggfunc="sum"
)
print(raport_wide)
```

# Capitolul 12 — Date, timp și serii temporale

**Obiectiv:** să interpretezi corect timp, re-eșantionare, lag-uri și medii mobile.

**Analogie:** La o linie de producție nu e suficient să știi câte defecte au existat; contează cum evoluează în timp și ce se întâmplă înaintea lor.

### Fundamente

- `pd.to_datetime()` convertește reprezentări text în tipuri temporale.
- `.dt.year`, `.dt.month`, `.dt.dayofweek` extrag componente dintr-un Series de date.
- `resample("D")`, `resample("W")`, `resample("MS")` regrupează un index temporal în zile, săptămâni, început de lună etc.
- `rolling(3).mean()` este media mobilă pe **3 observații** (nu neapărat 3 zile dacă indexul are goluri).
- `rolling("3D")` înseamnă o fereastră de **3 zile** pentru un index temporal adecvat.
- `shift(1)` mută valori cu o observație, util pentru laguri și comparații cu trecutul.
- `diff()` calculează diferențe față de observația anterioară.
- `tz_localize()` atribuie un fus orar unor ore locale naive; `tz_convert()` convertește între fusuri pentru date timezone-aware.

**Regulă pentru analiză temporală:** sortează cronologic înainte de `shift`, `rolling` și rapoarte dependente de ordine.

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

```python
print("Agregare săptămânală:")
print(zilnic[["produse", "defecte"]].resample("W").sum())
print("Opriri medii pe linie, față de lotul anterior:")
ordonat = df.sort_values(["linie", "data", "schimb"]).copy()
ordonat["oprire_anterioara"] = ordonat.groupby("linie")["oprire_min"].shift(1)
print(ordonat[["lot", "linie", "oprire_min", "oprire_anterioara"]].head())
```

### Important pentru Machine Learning

Un `rolling` care include observația curentă poate produce **data leakage** dacă acea observație nu este cunoscută în momentul predicției. Pentru o predicție viitoare, construiește adesea `shift(1).rolling(...)` și validează împărțirea cronologică train/test.

### Exercițiu — Trend pe 5 observații

Construiește un raport zilnic cu volumul produs, defecte și media mobilă pe 5 zile a raportului defecte / produse.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
z = df.groupby("data").agg(produse=("produse", "sum"), defecte=("defecte", "sum"))
z["rata"] = z["defecte"] / z["produse"]
z["media_5"] = z["rata"].rolling(window=5, min_periods=1).mean()
print(z.head(7))
```

# Capitolul 13 — Text, categorii, intervale și MultiIndex

**Obiectiv:** să normalizezi coduri, să extragi informații din text și să manipulezi indexuri multi-nivel.

**Analogie:** Un catalog industrial folosește denumiri consistente și clasificări: „l1”, „ L1 ” și „L1” trebuie să fie aceeași linie.

### Text și categorii

- `.str.strip()` elimină spațiile din margini; `.str.upper()` normalizează majuscule.
- `.str.contains(pat, regex=False, na=False)` caută un text literal și definește clar ce faci cu lipsurile.
- `.str.startswith("ABC")` verifică un prefix.
- `.str.extract(r"(...)" )` extrage grupuri din expresii regulate.
- `.astype("category")` poate economisi memorie pentru categorii repetate; dicționarele de categorii nu înlocuiesc nomenclatoarele valide.
- `pd.cut()` = clasezi un număr pe intervale; `pd.qcut()` = intervale bazate pe cuantile.
- `explode()` = extinde elementele dintr-o listă, unul per rând.

### Index ierarhic

`MultiIndex` înseamnă mai multe niveluri de etichete pentru aceeași axă, de exemplu `(linie, schimb)`. Este util pentru agregări complexe, dar poate crea confuzii dacă uiți ce nivel devine index și ce rămâne coloană.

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

Normalizează o listă de coduri `" l1 ", "L2", "l3 "` și clasifică defectele loturilor în `[0,4]`, `[5,8]`, `[9,+∞)`.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
coduri = pd.Series([" l1 ", "L2", "l3 "]).str.strip().str.upper()
clasificare = pd.cut(df["defecte"], bins=[-1, 4, 8, np.inf], labels=["redus", "mediu", "ridicat"])
print(coduri.tolist())
print(clasificare.value_counts())
```

# Capitolul 14 — Performanță, memorie, Copy-on-Write

**Obiectiv:** să alegi soluții eficiente și să eviți modificările nesigure.

**Analogie:** Optimizezi o linie de producție eliminând operațiile individuale inutile, reduci depozitarea și previi efectele secundare.

### Reguli de performanță

1. **Măsoară înainte de a optimiza:** `time.perf_counter`, `%timeit` în Jupyter.
2. Preferă **vectorizarea / `groupby().agg()`** față de `iterrows()` sau `apply(axis=1)` pentru calcule simple.
3. Inspectează `df.memory_usage(deep=True)`; `category` și dtypes adecvate pot reduce memoria.
4. Folosește `usecols` și `dtype` la citire când schema este cunoscută.
5. Pentru date mari, Parquet și procesarea în bucăți (`chunksize`) sunt utile; pentru date care nu încap în RAM, gândește unelte precum Polars, DuckDB, Dask sau Spark în funcție de sarcină.
6. Evită folosirea indiscriminată a `object` pentru numere și date.

### Copy-on-Write (Pandas 3.x)

Când extragi o substructură, Pandas poate **partaja memoria temporar**; dacă o modifici, realizează o copie când este nevoie pentru a evita modificarea neașteptată a altui obiect. Atribuirea în lanț de tipul `df["col"][masca] = valoare` nu este modul corect de actualizare în Pandas 3.x; folosește **o singură atribuire cu `.loc`**.

**Greșit:** `df["defecte"][df["defecte"] < 0] = 0`.

**Corect:** `df.loc[df["defecte"] < 0, "defecte"] = 0`.

`inplace=True` nu înseamnă automat zero copii sau performanță mai bună. Testează pe seturi reprezentative.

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

```python
sigur = df.copy()
masca_negative = sigur["defecte"].lt(0)
sigur.loc[masca_negative, "defecte"] = 0  # atribuire directă, fără chaining
print("Număr modificări necesare:", masca_negative.sum())
print("df original nu a fost modificat:", (df["defecte"] >= 0).all())
```

### Mică listă de „code smells”

`iterrows()` pe sute de mii de rânduri, `df.append()` în buclă (metodă eliminată din Pandas modern), transformarea întregului DataFrame în string, `fillna(0)` peste orice coloană și `merge` fără verificarea cardinalității sunt semnale că pipeline-ul merită revizuit.

### Exercițiu — Optimizează o regulă

Calculează numărul de produse conforme din `mare` fără `apply(axis=1)`; apoi compară consumul de memorie pentru `linie` ca text și ca `category`.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
mare["conforme"] = mare["produse"] - mare["defecte"]
print(mare["conforme"].head())
print("Text:", mare["linie"].memory_usage(deep=True))
print("Category:", mare["linie"].astype("category").memory_usage(deep=True))
```

# Capitolul 15 — Pandas pentru Machine Learning: features, leakage, pipeline

**Obiectiv:** să transformi un DataFrame într-o intrare corectă pentru un model, cu validare temporală și fără scurgeri de informații.

**Analogie:** Datele din producție devin senzori ai deciziei: înainte să prezici un defect trebuie să știi ce informație era disponibilă efectiv la acel moment.

### Fluxul corect

**Date brute → validare → definirea țintei → selectarea caracteristicilor disponibile la predicție → train/test → transformări învățate doar pe train → model → evaluare.**

- **X (features):** variabilele explicative; **y (target):** ce vrei să prezici.
- **Target leakage:** introduci în X informații derivate din rezultatul pe care vrei să-l prezici; de exemplu `FPY` sau `defecte` pentru o țintă bazată pe numărul de defecte.
- **Preprocessing leakage:** calculezi imputarea, standardizarea sau categoriile pe tot setul înainte de split. Folosește `Pipeline` și `ColumnTransformer`.
- **Temporal split:** antrenezi pe trecut, testezi pe viitor pentru situații cronologice.
- **Categorice:** `OneHotEncoder(handle_unknown="ignore")` poate procesa etichete noi la test.
- **Metrice:** pentru clasificare, examinează `precision`, `recall`, `F1`, matrice de confuzie și rata de bază.

**Limitare:** setul nostru este sintetic și mic; metrica nu reprezintă performanță operațională. Scopul este mecanismul, nu performanța modelului.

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

### Interpretare responsabilă

Acuratețea mare pe 18 loturi poate fi întâmplătoare. Nu optimiza după un singur split. Pentru proiecte reale: folosește mai multe ferestre temporale, analizează *class imbalance*, cere date suplimentare și evită orice identificator care codifică indirect ținta. `Pandas` pregătește datele; `scikit-learn` antrenează și evaluează modelul.

### Exercițiu — Detectează data leakage

Decide dacă `rata_defecte`, `fpy`, `linie`, `schimb`, `produse_reale` pot fi features pentru o predicție făcută **înainte să înceapă lotul**.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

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

# Capitolul 16 — Proiect final end-to-end: Quality & FPY Analytics

**Obiectiv:** să construiești un pipeline complet: ingestie, curățare, carantină, validare, îmbinare, KPI, trenduri, export și verificări.

**Analogie:** Gândește acest proiect ca o mică fabrică de date: recepție → verificare → prelucrare → KPI → raport → control final.

### Cerința de business

Directorul fabricii dorește un raport cu:

1. Numărul total de loturi valide, unitățile produse, unitățile defecte și FPY ponderat.
2. FPY pe fiecare linie și schimb, cu ierarhizarea performanței.
3. Evoluția zilnică a FPY și media mobilă pe 3 zile.
4. Asocierea liniilor cu zonele din nomenclator, cu verificarea cheilor.
5. Separarea și raportarea loturilor invalide, fără distrugerea sursei.
6. Exportul într-un CSV și posibilitatea de verificare automată.

**Definiția rezultatului:** `FPY_pond = 1 - Σdefecte / Σproduse`, pentru loturile valide. Fișierul de intrare poate conține valori lipsă și erori; nu inventăm date pentru a le elimina.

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

```python
# PASUL 3 — trend temporal.
raport_zi = loturi_complete.groupby("data").agg(
    produse=("produse", "sum"), defecte=("defecte", "sum")
).sort_index()
raport_zi["fpy"] = 1 - raport_zi["defecte"] / raport_zi["produse"]
raport_zi["fpy_3_zile"] = raport_zi["fpy"].rolling(3, min_periods=1).mean()
print(raport_zi.round(4))
```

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

### Ce ai rezolvat în proiect

- Definirea corectă a **granularității** (un rând = un lot).
- Identificator unic și reguli de validare.
- Protejarea sursei prin `.copy()` și crearea unei **carantine**.
- Îmbinare cu o dimensiune validată `many_to_one`.
- Agregare cu KPI ponderat corect.
- Analiză temporală și grafic.
- Verificări prin `assert` și export.

**Ce lipsește pentru un sistem industrial real:** citire din API/bază de date, documentarea semnificației fiecărui câmp, orchestrare, logging, teste unitare separate, monitorizarea prospețimii datelor, versionare schemă, permisiuni și tratarea valorilor aflate în afara toleranțelor convenite.

### Exercițiu — Extensie de proiect

Calculează TOP 3 combinații linie/schimb după rata de defecte și generează o coloană `rata_defecte_pct`.

**Încearcă singur înainte de a consulta soluția.**

```python
# Scrie soluția ta aici. Poți verifica rezolvarea în celula următoare.
```

**Rezolvare explicată:**

```python
top_risc = raport_linii.assign(
    rata_defecte_pct=lambda t: 100 * t["defecte"] / t["produse"]
).sort_values("rata_defecte_pct", ascending=False).head(3)
print(top_risc[["linie", "schimb", "rata_defecte_pct"]].round(2))
```

# Fișă de recapitulare — sintaxa Pandas esențială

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

## Ce urmează după curs

1. Repetă fără soluții capitolele 5–12.
2. Adaptează proiectul final la propriul CSV cu date reale de producție.
3. Versionează codul și adaugă `pytest` pentru regulile de validare.
4. Construiește un pipeline PostgreSQL → Pandas → Parquet → dashboard și unul Pandas → scikit-learn.

**Referințe oficiale:**
- https://pandas.pydata.org/docs/user_guide/
- https://pandas.pydata.org/docs/user_guide/10min.html
- https://pandas.pydata.org/docs/user_guide/groupby.html
- https://pandas.pydata.org/docs/user_guide/copy_on_write.html
- https://pandas.pydata.org/docs/whatsnew/v3.0.0.html

**Criteriul de finalizare:** poți explica structurile și indexarea, construi singur un flux cap-coadă, demonstra corectitudinea KPI, detecta erori și evita scurgerile de informații într-un set pentru Machine Learning.
