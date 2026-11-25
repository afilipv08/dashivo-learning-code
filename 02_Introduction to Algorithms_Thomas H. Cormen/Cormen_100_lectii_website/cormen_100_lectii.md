# Cormen — Fundamentele algoritmilor

Sinteză originală în română, nu traducere sau reproducere a manualului. Pentru cititori care cunosc Python de bază. Fiecare exemplu se execută separat în Python 3 și include verificări și rezultate așteptate.

# Fundamentele algoritmilor

## Pagina 1. Ce este un algoritm?

Ai o listă de încasări și vrei cea mai mare valoare. Înainte de Python, stabilești problema: intrarea este o listă nevidă de numere comparabile, iar ieșirea trebuie să fie unul dintre elemente, cel puțin egal cu toate celelalte. Algoritmul este metoda precisă care respectă acest contract. Păstrezi un candidat, inițial primul element, apoi verifici fiecare valoare rămasă. Dacă este mai mare, devine noul candidat. După fiecare pas, candidatul este maximul porțiunii deja examinate; la final, această porțiune este întreaga listă. Fiecare pas consumă un element, deci metoda se termină. Observă că inițializarea cu zero ar strica rezultatul pentru liste formate numai din numere negative. Instrucțiunile precise și ipotezele explicite fac metoda reproductibilă, nu doar intuitivă.

### Exemplu Python

```python
def maxim(valori):
    if not valori:
        raise ValueError('Lista trebuie să fie nevidă')
    candidat = valori[0]
    comparatii = 0
    for i in range(1, len(valori)):
        # Candidatul acoperă acum primele i elemente.
        comparatii += 1
        if valori[i] > candidat:
            candidat = valori[i]
    return candidat, comparatii

date = [3500, 7200, 4100, 9500]
rezultat, pasi = maxim(date)
assert rezultat == 9500 and pasi == 3
assert maxim([-8, -2, -5]) == (-2, 2)
assert maxim([7]) == (7, 0)
print(rezultat, pasi)
# Ieșire așteptată: 9500 3
```

### Aplicație și limite

Folosește această abordare când transformi o cerință vagă într-o procedură verificabilă. Presupune că valorile sunt comparabile și lista este nevidă; nu inventa implicit un rezultat pentru lista goală. Parcurgerea face n−1 comparații, deci are timp Θ(n) și memorie auxiliară Θ(1); acestea descriu creșterea costului, nu secundele măsurate.

## Pagina 2. Algoritm versus program

Cerința este să găsești prima poziție la care apare o valoare. Algoritmul poate fi descris fără sintaxă: examinează pozițiile de la stânga la dreapta, oprește-te la prima potrivire, iar dacă termini lista întoarce un semnal de absență. Programul concretizează această metodă prin variabile, indici, bucle și o convenție precum rezultatul −1. Două programe pot folosi for și while, dar pot implementa același algoritm de căutare liniară. Corectitudinea vine din ordinea examinării: când găsești ținta, toate pozițiile anterioare au fost deja respinse. Diferențele de sintaxă nu schimbă această justificare. Totuși, implementarea poate introduce erori proprii, de exemplu uitarea incrementării indicelui. Separarea metodei de cod te ajută să verifici întâi ideea, apoi detaliile limbajului.

### Exemplu Python

```python
def cauta_for(date, tinta):
    for i in range(len(date)):
        if date[i] == tinta:
            return i
    return -1

def cauta_while(date, tinta):
    i = 0
    while i < len(date):
        if date[i] == tinta:
            return i
        i += 1  # Fără acest pas, absența poate bloca programul.
    return -1

# Același contract, două programe care urmează aceeași metodă.
for date, tinta, asteptat in [([4, 7, 7], 7, 1), ([], 2, -1), ([4], 9, -1)]:
    assert cauta_for(date, tinta) == asteptat
    assert cauta_while(date, tinta) == asteptat
print(cauta_for([4, 7, 7], 7), cauta_while([4, 7, 7], 7))
# Ieșire așteptată: 1 1
```

### Aplicație și limite

Separă metoda de implementare când traduci cod între limbaje sau compari două soluții. Exemplul presupune acces indexat constant la o listă. Nu interpreta −1 ca poziție validă: în Python ar selecta ultimul element. Ambele programe au caz favorabil Θ(1), caz nefavorabil Θ(n) și spațiu auxiliar Θ(1), chiar dacă timpii măsurați diferă.

## Pagina 3. Corectitudinea algoritmilor

Pentru o funcție care întoarce poziția minimului, rezultatul corect nu este suficient de precis definit. Ce faci cu duplicatele sau cu lista goală? Fixăm contractul: pentru o listă nevidă de numere, întoarcem prima poziție a minimului; pentru lista goală, ridicăm ValueError. Pornim de la poziția zero și actualizăm candidatul numai la o valoare strict mai mică. Astfel, egalitățile păstrează prima apariție. După fiecare element examinat, candidatul indică primul minim al prefixului parcurs. La terminare, proprietatea acoperă întreaga intrare. Aceasta justifică rezultatul pentru orice listă validă, nu numai pentru exemplele testate. Terminarea este cealaltă obligație: bucla are un număr finit de pași. Testele verifică implementarea și cazurile-limită, dar singure nu demonstrează corectitudinea generală.

### Exemplu Python

```python
def pozitie_minim(date):
    if not date:
        raise ValueError('Nu există minim pentru lista goală')
    pozitie = 0
    for i in range(1, len(date)):
        # Strict mai mic: păstrăm prima apariție la egalitate.
        if date[i] < date[pozitie]:
            pozitie = i
    return pozitie

for date, asteptat in [([5, 2, 2, 8], 1), ([-4, -7], 1), ([9], 0)]:
    assert pozitie_minim(date) == asteptat

try:
    pozitie_minim([])
except ValueError:
    gol_respins = True
else:
    gol_respins = False
assert gol_respins
print(pozitie_minim([5, 2, 2, 8]), gol_respins)
# Ieșire așteptată: 1 True
```

### Aplicație și limite

Scrie contractul înainte de implementare când rezultatul depinde de egalități, absență sau intrări goale. Presupunem numere ordonabile, fără valori NaN. O greșeală frecventă este schimbarea lui < în <=, care mută rezultatul la ultima apariție. Verificarea tuturor elementelor costă Θ(n), indiferent unde apare minimul; testele nu înlocuiesc justificarea acestui comportament.

## Pagina 4. Invariantele buclelor

Vrei totalul încasărilor, dar și o explicație pentru motivul pentru care bucla îl calculează corect. Alege o proprietate care leagă variabilele programului de progresul prin date: înaintea iterației cu indicele i, total este suma primelor i valori. Inițial, i este zero și total este zero, suma prefixului gol. În corp adaugi valoarea de pe poziția i; astfel, total devine suma primelor i+1 valori, exact proprietatea necesară iterației următoare. Când i ajunge la lungimea listei, prefixul este lista întreagă și obții rezultatul cerut. Acești trei pași se numesc inițializare, menținere și folosire la terminare. Invarianta nu trebuie să fie doar o afirmație adevărată: trebuie să fie suficient de puternică pentru a explica rezultatul final.

### Exemplu Python

```python
def total_cu_invarianta(date):
    total = 0
    i = 0
    while i < len(date):
        # sum și felierea sunt doar instrumente de verificare.
        assert total == sum(date[:i])
        total += date[i]
        i += 1
        assert total == sum(date[:i])
    assert i == len(date)
    assert total == sum(date)
    return total

assert total_cu_invarianta([]) == 0
assert total_cu_invarianta([-5, 5]) == 0
print(total_cu_invarianta([12, -3, 8]))
# Ieșire așteptată: 17
```

### Aplicație și limite

Folosește invariante când o buclă mută indici, acumulează rezultate sau modifică o structură. Exemplul presupune numere întregi, pentru egalități exacte. Nu include verificările costisitoare în evaluarea algoritmului de bază: acumularea este Θ(n), cu spațiu Θ(1), dar assert-urile cu sume și felieri fac demonstrația executabilă de aici Θ(n²), cu spațiu temporar O(n).

## Pagina 5. De ce analizăm performanța?

Pentru a detecta duplicate, poți compara fiecare pereche de poziții. Metoda este corectă: orice două apariții egale vor forma una dintre perechile verificate. Totuși, pe o listă fără duplicate, verifici n(n−1)/2 perechi. O altă metodă memorează valorile întâlnite într-un set. Înainte de fiecare pas, setul conține exact valorile anterioare; dacă valoarea curentă este deja acolo, ai un duplicat, altfel o adaugi. Ambele metode rezolvă aceeași problemă, dar repetă cantități diferite de muncă. Analiza performanței face vizibilă această diferență înainte să lucrezi cu milioane de elemente. Câștigul nu este gratuit: setul consumă memorie suplimentară și cere valori hashabile. Compararea metodelor trebuie să țină cont atât de timp, cât și de resurse și ipoteze.

### Exemplu Python

```python
def duplicate_perechi(date):
    verificari = 0
    for i in range(len(date)):
        for j in range(i + 1, len(date)):
            verificari += 1
            if date[i] == date[j]:
                return True, verificari
    return False, verificari

def duplicate_set(date):
    vazute = set()
    verificari = 0
    for valoare in date:
        verificari += 1  # Numărăm căutări, nu operații interne de hash.
        if valoare in vazute:
            return True, verificari
        vazute.add(valoare)
    return False, verificari

date = list(range(8))
assert duplicate_perechi(date) == (False, 28)
assert duplicate_set(date) == (False, 8)
assert duplicate_set([3, 1, 3])[0]
print(duplicate_perechi(date)[1], duplicate_set(date)[1])
# Ieșire așteptată: 28 8
```

### Aplicație și limite

Analizează creșterea costului înainte de optimizări locale. Pentru întregi obișnuiți, setul permite timp așteptat Θ(n), folosind O(n) memorie; coliziunile patologice pot degrada timpul la O(n²). Nu confunda numărul de căutări în set cu numărul operațiilor interne. Metoda cu perechi are timp nefavorabil Θ(n²), dar spațiu auxiliar Θ(1).

## Pagina 6. Complexitatea temporală

Ca să estimezi cât va costa procesarea unei liste mai mari, alege mai întâi mărimea intrării și operația urmărită. Pentru n numere întregi de dimensiune limitată, putem număra adunările sau comparațiile. O parcurgere execută n pași; examinarea fiecărei perechi ordonate execută n² pași. Două bucle nu înseamnă automat cost pătratic: dacă sunt consecutive, costurile se adună, iar dacă bucla interioară are mereu trei pași, totalul este 3n. Complexitatea temporală descrie cum crește costul, nu timpul exact pe ceas. Modelul trebuie să includă munca ascunsă în operații: o căutare într-o listă sau o copiere nu devine constantă doar fiindcă ocupă o singură linie de cod. Numărarea explicită din exemplu separă aceste idei de viteza calculatorului.

### Exemplu Python

```python
def numara_operatii(n):
    liniar = 0
    for _ in range(n):
        liniar += 1

    patratic = 0
    for _ in range(n):
        for _ in range(n):
            patratic += 1

    doua_parcurgeri = 0
    for _ in range(n):
        doua_parcurgeri += 1
    for _ in range(n):
        doua_parcurgeri += 1
    return liniar, patratic, doua_parcurgeri

assert numara_operatii(4) == (4, 16, 8)
assert numara_operatii(8) == (8, 64, 16)
print(numara_operatii(8))
# Ieșire așteptată: (8, 64, 16)
```

### Aplicație și limite

Numără operațiile dominante când estimezi efectul dublării datelor: un cost liniar se dublează, unul pătratic se multiplică aproximativ cu patru. Presupunem operații aritmetice elementare de cost constant; întregii Python foarte mari cer alt model. Nu deduce complexitatea numai din indentare. Măsurătorile în secunde completează analiza, dar depind și de hardware și implementare.

## Pagina 7. Notația Big O

Dacă un algoritm consumă f(n)=3n²+5n+10 operații, vrem o limită simplă care rămâne valabilă pentru intrări mari. Spunem f(n) este O(n²) dacă există constante pozitive c și n0 astfel încât f(n) ≤ c·n² pentru orice n ≥ n0. Pentru n ≥ 1, termenii 5n și 10 sunt cel mult 5n² și 10n², deci c=18 și n0=1 sunt suficiente. Nu sunt necesare cele mai mici constante. Big O oferă o limită superioară, nu o egalitate: aceeași funcție este și O(n³), dar aceasta este o descriere mai puțin precisă. Notația nu spune singură dacă discutăm cazul favorabil sau nefavorabil; întâi alegem funcția de cost, apoi îi descriem creșterea. Nici constantele, nici timpul măsurat nu dispar din realitate.

### Exemplu Python

```python
def cost(n):
    return 3 * n * n + 5 * n + 10

def limite(n):
    return 18 * n * n, 18 * n * n * n

# Verificarea finită ilustrează limita; inegalitățile din teorie
# justifică afirmația pentru toate valorile n >= 1.
for n in range(1, 101):
    limita_patratica, limita_cubica = limite(n)
    assert cost(n) <= limita_patratica
    assert cost(n) <= limita_cubica

assert cost(10) == 360
print(cost(10), limite(10)[0])
# Ieșire așteptată: 360 1800
```

### Aplicație și limite

Folosește Big O pentru o garanție de scalabilitate a unui cost bine definit. Exemplul presupune n întreg pozitiv și numără operații abstracte, nu secunde. Greșeala obișnuită este să tratezi O(n²) ca timp exact sau ca dovadă că algoritmul nu poate fi liniar. Pentru o limită strânsă, caută și o limită inferioară.

## Pagina 8. Big Omega și Big Theta

O limită superioară poate supraestima mult un cost. Pentru f(n)=5n+10, notația Ω(n) afirmă că există o constantă pozitivă c astfel încât f(n) ≥ c·n pentru toate valorile suficient de mari. Aici c=5 funcționează. Pentru n ≥ 1 avem și f(n) ≤ 15n, deci funcția este prinsă între doi multipli ai lui n: f(n)=Θ(n). Theta spune că ordinul de creștere este strâns, nu că fiecare pas durează la fel. Omega nu înseamnă automat caz favorabil, iar O nu înseamnă automat caz nefavorabil. De exemplu, căutarea liniară are cost favorabil Θ(1) și cost nefavorabil Θ(n). Ambele funcții de cost pot primi separat limite superioare și inferioare. Distincția previne comparațiile între afirmații despre cazuri diferite.

### Exemplu Python

```python
def cautare(date, tinta):
    comparatii = 0
    for i, valoare in enumerate(date):
        comparatii += 1
        if valoare == tinta:
            return i, comparatii
    return -1, comparatii

for n in range(1, 101):
    f = 5 * n + 10
    assert 5 * n <= f <= 15 * n

date = [10, 20, 30, 40]
favorabil = cautare(date, 10)[1]
nefavorabil = cautare(date, 99)[1]
assert favorabil == 1
assert nefavorabil == len(date)
print(favorabil, nefavorabil)
# Ieșire așteptată: 1 4
```

### Aplicație și limite

Folosește Θ când ai justificat ambele limite pentru aceeași funcție de cost. Într-o căutare, presupune comparații constante și precizează dacă ținta este prezentă. Nu numi Ω(n) «cel mai bun caz» fără analiză. Costul mediu cere o distribuție explicită a intrărilor sau a poziției țintei; nu rezultă doar din limitele cazurilor extreme.

## Pagina 9. Ierarhia complexităților

Înainte să generezi toate combinațiile de alegeri, estimează câte vor fi. Pentru n obiecte cu două opțiuni fiecare există 2ⁿ combinații; pentru toate ordonările există n! posibilități. Aceste costuri cresc mult mai repede decât n² sau n log n. Ierarhia uzuală compară ordinele 1, log n, n, n log n, n², 2ⁿ și n!, pentru n suficient de mare. Dublarea intrării poate fi aproape inofensivă pentru un cost logaritmic, dar devastatoare pentru unul exponențial. Exemplul calculează numere de operații din modele, fără să execute miliarde de pași. Ierarhia nu este un clasament universal al programelor: constantele și dimensiunea reală contează, iar o limită O largă poate ascunde un cost mai mic. Compară algoritmi pentru aceeași problemă și aceleași condiții.

### Exemplu Python

```python
from math import factorial, log2

def modele(n):
    return [
        1,
        log2(n),
        n,
        n * log2(n),
        n * n,
        2 ** n,
        factorial(n),
    ]

# Calculăm costuri ipotetice, nu executăm acele operații.
for n in (8, 16):
    valori = modele(n)
    assert all(valori[i] < valori[i + 1] for i in range(6))
assert modele(16)[4] // modele(8)[4] == 4
assert modele(16)[5] // modele(8)[5] == 256
print(int(modele(16)[1]), modele(16)[4], modele(16)[5])
# Ieșire așteptată: 4 256 65536
```

### Aplicație și limite

Folosește ierarhia pentru a respinge explorări exhaustive imposibile înainte să le implementezi. Presupunem aici modele de cost comparabile, nu durate măsurate. Nu lansa efectiv n! operații ca experiment pentru n mare. O soluție exponențială poate fi rezonabilă pentru n mic; una asimptotic mai bună poate pierde practic din cauza constantelor sau memoriei.

## Pagina 10. Insertion Sort

Imaginează-ți că primești pe rând fișe și le introduci într-un teanc deja ordonat. Insertion Sort face același lucru într-o listă: înaintea pasului i, primele i elemente sunt sortate. Salvează elementul curent, deplasează spre dreapta elementele strict mai mari și pune valoarea salvată în locul eliberat. Deplasările nu pierd elemente, deoarece valoarea care ar fi suprascrisă este păstrată separat. Prefixul rămâne sortat și crește cu un element; la final acoperă lista. La egalitate nu deplasăm, deci elementele cu aceeași cheie își păstrează ordinea inițială: algoritmul este stabil. O listă deja sortată cere doar verificări succesive, însă o listă inversată obligă fiecare element să traverseze întregul prefix. Această diferență explică dependența costului de ordinea inițială.

### Exemplu Python

```python
def insertion_sort(elemente):
    mutari = 0
    for i in range(1, len(elemente)):
        curent = elemente[i]
        j = i - 1
        # Comparăm doar cheia numerică, nu eticheta.
        while j >= 0 and elemente[j][0] > curent[0]:
            elemente[j + 1] = elemente[j]
            j -= 1
            mutari += 1
        elemente[j + 1] = curent
    return mutari

date = [(3, 'a'), (1, 'x'), (3, 'b'), (2, 'y')]
mutari = insertion_sort(date)
assert date == [(1, 'x'), (2, 'y'), (3, 'a'), (3, 'b')]
assert mutari == 3
assert insertion_sort(date) == 0
print([cheie for cheie, eticheta in date], mutari)
# Ieșire așteptată: [1, 2, 3, 3] 3
```

### Aplicație și limite

Alege Insertion Sort pentru liste mici sau cu puține inversiuni. Presupune chei comparabile și permisiunea de a modifica lista. Nu înlocui comparația strictă cu >= dacă ai nevoie de stabilitate. Timpul este Θ(n) pe date sortate și Θ(n²) în cazul nefavorabil; pentru permutări uniforme ale cheilor distincte, media este Θ(n²). Spațiul auxiliar este Θ(1).

## Pagina 11. Divide and Conquer

Pentru a găsi simultan minimul și maximul, poți împărți lista în două segmente. Fiecare segment întoarce propriul minim și maxim; combinarea alege minimul dintre cele două minime și maximul dintre cele două maxime. Acesta este tiparul divide and conquer: împarte, rezolvă subproblemele și combină. Un segment cu un element se rezolvă direct. Corectitudinea rezultă din faptul că fiecare element aparține uneia dintre jumătăți: minimul global nu poate fi altundeva decât printre minimele lor, analog pentru maxim. Segmentele se micșorează, deci recursia ajunge la baza definită. Folosirea indicilor evită copierea listelor la fiecare împărțire. Strategia nu garantează automat o accelerare: aici timpul rămâne liniar, ca la o parcurgere, dar structura logică face subproblemele și combinarea foarte clare.

### Exemplu Python

```python
def extreme(date):
    if not date:
        raise ValueError('Lista trebuie să fie nevidă')

    def rezolva(stanga, dreapta):
        # Interval semi-deschis: stanga inclusă, dreapta exclusă.
        if dreapta - stanga == 1:
            return date[stanga], date[stanga]
        mijloc = (stanga + dreapta) // 2
        min_s, max_s = rezolva(stanga, mijloc)
        min_d, max_d = rezolva(mijloc, dreapta)
        minim = min_s if min_s <= min_d else min_d
        maxim = max_s if max_s >= max_d else max_d
        return minim, maxim

    return rezolva(0, len(date))

assert extreme([9]) == (9, 9)
assert extreme([4, 4, 4]) == (4, 4)
print(extreme([8, -3, 6, 12, 2]))
assert extreme([8, -3, 6, 12, 2]) == (-3, 12)
# Ieșire așteptată: (-3, 12)
```

### Aplicație și limite

Folosește strategia când poți rezolva independent părți mai mici și combina ieftin rezultatele. Exemplul presupune o listă nevidă cu acces indexat constant. Nu presupune că orice împărțire în jumătăți produce timp logaritmic: aici sunt procesate ambele jumătăți, rezultând Θ(n) timp și Θ(log n) stivă, fără copii ale segmentelor.

## Pagina 12. Merge Sort

Pentru o listă mare, introducerea fiecărui element într-un prefix poate necesita prea multe deplasări. Merge Sort împarte lista în jumătăți până la segmente cu cel mult un element, apoi interclasează rezultatele sortate. La interclasare compari primele elemente încă neconsumate și îl alegi pe cel mai mic. Acesta este cel mai mic element rămas din ambele liste, deoarece fiecare listă este deja sortată. Repetarea păstrează rezultatul ordonat și nu pierde elemente. Dacă una dintre liste se termină, restul celeilalte poate fi copiat direct. La egalitate alegem din stânga pentru a păstra stabilitatea. Fiecare nivel al împărțirii procesează în total proporțional cu n elemente, iar numărul nivelurilor este proporțional cu log n. De aici provine costul Θ(n log n), inclusiv pentru intrări inițial sortate în această variantă.

### Exemplu Python

```python
def merge_sort(date):
    if len(date) <= 1:
        return date[:]
    mijloc = len(date) // 2
    stanga = merge_sort(date[:mijloc])
    dreapta = merge_sort(date[mijloc:])
    rezultat = []
    i = j = 0
    while i < len(stanga) and j < len(dreapta):
        # Egalitățile vin din stânga: ordinea etichetelor se păstrează.
        if stanga[i][0] <= dreapta[j][0]:
            rezultat.append(stanga[i])
            i += 1
        else:
            rezultat.append(dreapta[j])
            j += 1
    rezultat.extend(stanga[i:])
    rezultat.extend(dreapta[j:])
    return rezultat

date = [(3, 'a'), (1, 'x'), (3, 'b'), (2, 'y')]
rezultat = merge_sort(date)
assert rezultat == [(1, 'x'), (2, 'y'), (3, 'a'), (3, 'b')]
assert date[0] == (3, 'a')  # Intrarea nu este modificată.
assert merge_sort([]) == []
print([cheie for cheie, eticheta in rezultat])
# Ieșire așteptată: [1, 2, 3, 3]
```

### Aplicație și limite

Alege Merge Sort când vrei stabilitate și timp Θ(n log n) în cazul nefavorabil, presupunând comparații constante. Nu lua din dreapta la egalitate dacă ordinea înregistrărilor contează. Varianta prezentată creează liste și are memorie suplimentară maximă O(n), plus stivă O(log n); volumul cumulat al alocărilor pe parcurs este O(n log n).

## Pagina 13. Recursivitatea

Factorialul lui n numără, printre altele, ordonările a n obiecte distincte. Pentru n pozitiv, alegerea primului obiect oferă n posibilități, iar restul pot fi ordonate în (n−1)! moduri. Așadar n!=n·(n−1)!, cu 0!=1. O funcție recursivă transformă această relație în apeluri către ea însăși. Fiecare apel suspendă înmulțirea până primește rezultatul problemei mai mici; apoi rezultatele se întorc în ordine inversă. Corectitudinea se justifică pornind de la cazul de bază și arătând că un răspuns corect pentru n−1 produce unul corect pentru n. Terminarea cere ca argumentul să scadă spre zero. Numerele negative trebuie respinse, altfel scăderea nu atinge baza. Recursia nu elimină munca sau memoria: apelurile suspendate ocupă stiva, iar Python limitează adâncimea acesteia.

### Exemplu Python

```python
def factorial_urmarit(n, jurnal):
    if not isinstance(n, int) or n < 0:
        raise ValueError('n trebuie să fie întreg nenegativ')
    jurnal.append(('intrare', n))
    if n == 0:
        rezultat = 1
    else:
        # Apelul curent așteaptă rezultatul problemei mai mici.
        rezultat = n * factorial_urmarit(n - 1, jurnal)
    jurnal.append(('iesire', n))
    return rezultat

jurnal = []
rezultat = factorial_urmarit(4, jurnal)
assert rezultat == 24
assert [n for sens, n in jurnal if sens == 'intrare'] == [4, 3, 2, 1, 0]
assert [n for sens, n in jurnal if sens == 'iesire'] == [0, 1, 2, 3, 4]
assert factorial_urmarit(0, []) == 1
print(rezultat, len(jurnal))
# Ieșire așteptată: 24 10
```

### Aplicație și limite

Folosește recursia pentru structuri recursive sau relații care reduc clar problema. Exemplul este pentru n mic, întreg nenegativ; nu rezolva limita stivei doar mărind-o arbitrar. Sunt Θ(n) apeluri și înmulțiri și Θ(n) cadre de stivă. Timpul real nu este riguros liniar pentru n nelimitat: întregii factorialului cresc, iar înmulțirile devin mai costisitoare.

## Pagina 14. Relațiile de recurență

O funcție recursivă ascunde o întrebare de cost: câtă muncă face apelul curent și câtă deleagă? Căutarea binară într-o listă sortată compară ținta cu mijlocul și continuă într-o singură jumătate. Dacă numeri nivelurile examinate în cazul nefavorabil, obții T(n)=T(aproximativ n/2)+Θ(1), cu T(0)=Θ(1). După k înjumătățiri, dimensiunea este aproximativ n/2ᵏ; ajunge constantă când k este proporțional cu log n. Astfel costul nefavorabil este Θ(log n), nu Θ(n). Relația trebuie dedusă din cod: dacă ai copia jumătatea prin feliere, munca locală nu ar mai fi constantă. Corectitudinea căutării se bazează pe sortare: comparația cu mijlocul exclude întreaga jumătate care nu poate conține ținta. Recurența explică performanța, nu înlocuiește această justificare logică.

### Exemplu Python

```python
def cautare_binara(date, tinta):
    def cauta(stanga, dreapta):
        if stanga > dreapta:
            return -1, 0
        mijloc = (stanga + dreapta) // 2
        if date[mijloc] == tinta:
            return mijloc, 1
        if tinta < date[mijloc]:
            pozitie, niveluri = cauta(stanga, mijloc - 1)
        else:
            pozitie, niveluri = cauta(mijloc + 1, dreapta)
        return pozitie, niveluri + 1
    return cauta(0, len(date) - 1)

# Lungimile 2^k - 1 produc arbori de căutare compleți.
costuri = []
for k in range(1, 6):
    n = 2 ** k - 1
    pozitie, niveluri = cautare_binara(list(range(n)), n + 10)
    assert pozitie == -1 and niveluri == k
    costuri.append(niveluri)
assert cautare_binara([2, 4, 6], 4) == (1, 1)
print(costuri)
# Ieșire așteptată: [1, 2, 3, 4, 5]
```

### Aplicație și limite

Scrie o recurență când vrei să legi apelurile recursive de timpul total. Căutarea presupune lista deja sortată și acces indexat constant; costul sortării inițiale este separat. Nu scrie 2T(n/2) dacă programul explorează numai o jumătate. Varianta recursivă are Θ(log n) timp nefavorabil și O(log n) stivă; una iterativă poate folosi spațiu constant.

## Pagina 15. Teorema Master

Pentru T(n)=aT(n/b)+f(n), cu a ≥ 1 și b > 1 constante, teorema Master compară munca locală f(n) cu n la puterea p=log_b(a). În forma de bază, dacă f(n)=O(n^(p−ε)) pentru un ε pozitiv, rezultatul este Θ(n^p). Dacă f(n)=Θ(n^p), obții Θ(n^p log n). Dacă f(n)=Ω(n^(p+ε)) și există c<1 cu a·f(n/b) ≤ c·f(n) pentru n suficient de mare, rezultatul este Θ(f(n)). Condiția finală de regularitate nu trebuie omisă. Exemplul fixează a=b=2 și compară f(n)=1, n și n²: domină frunzele, toate nivelurile egal, respectiv rădăcina. Calculăm costuri abstracte, nu executăm algoritmii modelați. Teorema este o scurtătură pentru recurențe potrivite, nu o regulă pentru orice recursie.

### Exemplu Python

```python
def cost_arbore(n, tip):
    # Model restrâns: n putere a lui 2, a = b = 2, T(1) = 1.
    assert n >= 1 and n & (n - 1) == 0
    if n == 1:
        return 1
    local = {'constant': 1, 'liniar': n, 'patratic': n * n}[tip]
    # Subproblemele au același cost: îl calculăm o singură dată.
    return 2 * cost_arbore(n // 2, tip) + local

for k in range(0, 7):
    n = 2 ** k
    assert cost_arbore(n, 'constant') == 2 * n - 1
    assert cost_arbore(n, 'liniar') == n * (k + 1)
    assert cost_arbore(n, 'patratic') == 2 * n * n - n

print([cost_arbore(8, tip) for tip in ('constant', 'liniar', 'patratic')])
# Ieșire așteptată: [15, 32, 120]
```

### Aplicație și limite

Aplică teorema după ce ai identificat subprobleme de dimensiuni egale și un cost local valid. Nu o aplica direct lui T(n)=T(n−1)+n sau împărțirilor foarte inegale. Exemplul ilustrează cele trei cazuri, nu implementează un clasificator universal. Rezultatele sunt asimptotice pentru recurența modelată; viteza funcției care calculează numeric costul este o problemă diferită.

## Pagina 16. Algoritmi randomizați

Quicksort alege un pivot, separă valorile mai mici de cele egale și mai mari, apoi sortează recursiv cele două grupuri extreme. Dacă pivotul este mereu cel mai mic element, subproblema scade cu un singur element și timpul poate fi pătratic. Alegerea aleatoare a pivotului face improbabilă repetarea acestui dezechilibru, chiar pentru o intrare fixată nefavorabil. Pentru chei distincte și alegeri uniforme, timpul așteptat este Θ(n log n), dar o execuție individuală poate costa Θ(n²). Așteptarea este față de alegerile interne ale algoritmului, nu față de o presupusă distribuție a datelor. Corectitudinea nu depinde de noroc: orice pivot produce o partiționare validă, iar concatenarea grupurilor sortate dă răspunsul corect. Seed-ul fix permite reproducerea demonstrației, fără să ofere garanția unei partiționări echilibrate.

### Exemplu Python

```python
import random

def quicksort_random(date, generator):
    # Variantă didactică cu liste separate, nu partiționare in-place.
    if len(date) <= 1:
        return date[:]
    pivot = date[generator.randrange(len(date))]
    mici, egale, mari = [], [], []
    for valoare in date:
        if valoare < pivot:
            mici.append(valoare)
        elif valoare > pivot:
            mari.append(valoare)
        else:
            egale.append(valoare)
    return (quicksort_random(mici, generator) + egale
            + quicksort_random(mari, generator))

date = [8, 3, 6, 2, 8, 1, 5]
asteptat = [1, 2, 3, 5, 6, 8, 8]
for seed in (7, 19, 42):
    assert quicksort_random(date, random.Random(seed)) == asteptat
assert date == [8, 3, 6, 2, 8, 1, 5]
print(quicksort_random(date, random.Random(7)))
# Ieșire așteptată: [1, 2, 3, 5, 6, 8, 8]
```

### Aplicație și limite

Randomizarea este utilă când ordinea datelor ar putea sabota o alegere deterministă de pivot. Presupune un generator adecvat și chei comparabile; seed-ul nu este o probă statistică. Nu confunda timpul așteptat cu o garanție nefavorabilă. Varianta cu liste separate poate păstra O(n²) memorie în execuții foarte dezechilibrate, spre deosebire de implementările in-place.

# Sortare și selecție

## Pagina 17. Ce este un heap?

Dacă ai nevoie repetat de cea mai mare valoare, o listă complet sortată păstrează mai multă ordine decât este necesar. Un max-heap cere numai ca fiecare părinte să fie cel puțin egal cu fiecare copil. Arborele este complet pe toate nivelurile, cu ultimul completat de la stânga, astfel încât încape într-o listă fără goluri. Pentru indicele i, copiii sunt 2i+1 și 2i+2, iar părintele este (i−1)//2. Urmând părinții până la rădăcină, fiecare valoare este cel mult cea de deasupra; prin urmare rădăcina este maximul global. Frații nu trebuie să fie ordonați între ei. La inserare adăugăm la final, apoi urcăm valoarea cât timp depășește părintele. Numai muchiile de pe acest drum pot încălca proprietatea, deci repararea locală este suficientă.

### Exemplu Python

```python
def este_max_heap(heap):
    for copil in range(1, len(heap)):
        parinte = (copil - 1) // 2
        if heap[parinte] < heap[copil]:
            return False
    return True

def insereaza(heap, valoare):
    heap.append(valoare)
    i = len(heap) - 1
    while i > 0:
        parinte = (i - 1) // 2
        if heap[parinte] >= heap[i]:
            break
        heap[i], heap[parinte] = heap[parinte], heap[i]
        i = parinte

heap = [90, 70, 60, 30, 50, 20, 10]
assert este_max_heap(heap)
insereaza(heap, 100)
assert este_max_heap(heap) and heap[0] == 100
assert heap == [100, 90, 60, 70, 50, 20, 10, 30]
print(heap[0], este_max_heap(heap))
# Ieșire așteptată: 100 True
```

### Aplicație și limite

Folosește un heap pentru acces repetat la extrem, nu pentru căutări arbitrare rapide. Presupune valori comparabile și un heap valid înainte de inserare. Nu confunda lista internă cu o listă sortată. Rădăcina se citește în Θ(1), iar urcarea costă O(log n); în Python, append este amortizat O(1), dar o realocare izolată poate costa O(n).

## Pagina 18. Heapify

După înlocuirea rădăcinii unui max-heap, noua valoare poate fi prea mică. Heapify, în sensul de reparare în jos, presupune că subarborii copiilor sunt deja heap-uri. Compară nodul cu ambii copii existenți și îl schimbă cu cel mai mare dacă este necesar. La vechea poziție proprietatea devine corectă, iar singura posibilă încălcare se mută în jos, odată cu valoarea coborâtă. Când nu mai există copil mai mare, reparația s-a încheiat. Pentru construirea unui heap dintr-o listă oarecare, aplicăm operația de la ultimul părinte spre rădăcină; frunzele sunt deja heap-uri. Un apel poate coborî O(log n) niveluri, dar construcția totală este Θ(n): multe noduri sunt aproape de frunze și necesită foarte puțină muncă. Suma costurilor pe înălțimi, nu maximul lor repetat, explică această limită.

### Exemplu Python

```python
def coboara(heap, i, limita):
    while True:
        mare = i
        for copil in (2 * i + 1, 2 * i + 2):
            if copil < limita and heap[copil] > heap[mare]:
                mare = copil
        if mare == i:
            return
        heap[i], heap[mare] = heap[mare], heap[i]
        i = mare

def construieste_heap(heap):
    # Descendenții sunt reparați înaintea părinților.
    for i in range(len(heap) // 2 - 1, -1, -1):
        coboara(heap, i, len(heap))

heap = [4, 10, 3, 5, 1]
construieste_heap(heap)
assert heap == [10, 5, 3, 4, 1]
heap[0] = 0  # Numai rădăcina încalcă proprietatea.
coboara(heap, 0, len(heap))
assert heap == [5, 4, 3, 0, 1]
assert all(heap[(i - 1) // 2] >= heap[i] for i in range(1, len(heap)))
print(heap)
# Ieșire așteptată: [5, 4, 3, 0, 1]
```

### Aplicație și limite

Folosește coborârea după schimbarea rădăcinii sau construcția bottom-up pentru un lot inițial de valori. Nu apela o singură reparație la rădăcină peste subarbori invalizi. Un apel are cost nefavorabil Θ(log n), iar construcția Θ(n), fără argument amortizat. Operația heapq.heapify din bibliotecă numește construcția completă și produce un min-heap, nu max-heap-ul de aici.

## Pagina 19. Heap Sort

Heap Sort folosește un max-heap ca să aleagă repetat următorul element pentru finalul listei. Mai întâi construiește heap-ul. Apoi schimbă rădăcina, adică maximul, cu ultimul element al zonei active și micșorează această zonă. Elementul mutat la rădăcină poate încălca proprietatea, deci îl coboară printre copii. Invarianta este că prefixul activ rămâne heap, iar sufixul este sortat și conține cele mai mari valori în pozițiile lor finale. Un nou maxim pus înaintea sufixului nu strică ordinea acestuia. După ultima extragere, întreaga listă este sortată crescător. Construcția liniară este urmată de cel mult n−1 coborâri logaritmice. Algoritmul evită liste auxiliare, dar schimburile la distanță pot inversa ordinea înregistrărilor cu chei egale, astfel că varianta uzuală nu este stabilă.

### Exemplu Python

```python
def heap_sort(date):
    def coboara(i, limita):
        while 2 * i + 1 < limita:
            copil = 2 * i + 1
            if copil + 1 < limita and date[copil + 1] > date[copil]:
                copil += 1
            if date[i] >= date[copil]:
                return
            date[i], date[copil] = date[copil], date[i]
            i = copil

    n = len(date)
    for i in range(n // 2 - 1, -1, -1):
        coboara(i, n)
    for sfarsit in range(n - 1, 0, -1):
        date[0], date[sfarsit] = date[sfarsit], date[0]
        # Sufixul începând la sfarsit nu mai intră în heap.
        coboara(0, sfarsit)

for intrare in ([], [5], [3, 3, 1], [8, 3, 6, 2, 9]):
    rezultat = intrare[:]
    heap_sort(rezultat)
    assert rezultat == sorted(intrare)  # Doar verificare, nu implementare.
date = [8, 3, 6, 2, 9]
heap_sort(date)
print(date)
# Ieșire așteptată: [2, 3, 6, 8, 9]
```

### Aplicație și limite

Alege Heap Sort când vrei sortare in-place cu spațiu auxiliar Θ(1) și timp nefavorabil Θ(n log n), presupunând comparații constante. Nu include sufixul deja sortat în următoarea coborâre. Nu promite stabilitate sau timp Θ(n log n) pentru orice intrare: varianta poate termina mai repede pentru toate cheile egale, dar garantează limita superioară O(n log n).

## Pagina 20. Priority Queue

Într-un planificator, următoarea sarcină nu este neapărat cea sosită prima, ci cea mai urgentă. O coadă cu priorități oferă inserare și extragerea elementului cu prioritatea extremă; nu promite ordinea completă a tuturor elementelor. Exemplul implementează operațiile cu un min-heap: numărul mai mic înseamnă urgență mai mare. Inserarea urcă noul element, iar extragerea mută ultimul element la rădăcină și îl coboară. Proprietatea de heap garantează că rădăcina este întotdeauna următoarea alegere corectă. Pentru priorități egale adăugăm un număr de ordine crescător, astfel încât sarcinile să fie extrase în ordinea sosirii. Această regulă trebuie implementată explicit, nu presupusă. Structura este dinamică: după fiecare extragere pot apărea sarcini noi, fără să resortăm întreaga colecție. Exemplul acoperă inserarea și extragerea, nu modificarea priorităților deja introduse.

### Exemplu Python

```python
def adauga(heap, element):
    heap.append(element)
    i = len(heap) - 1
    while i > 0:
        parinte = (i - 1) // 2
        if heap[parinte] <= heap[i]:
            break
        heap[i], heap[parinte] = heap[parinte], heap[i]
        i = parinte

def extrage(heap):
    if not heap:
        raise IndexError('Coada este goală')
    primul = heap[0]
    ultimul = heap.pop()
    if heap:
        heap[0] = ultimul
        i = 0
        while 2 * i + 1 < len(heap):
            copil = 2 * i + 1
            if copil + 1 < len(heap) and heap[copil + 1] < heap[copil]:
                copil += 1
            if heap[i] <= heap[copil]:
                break
            heap[i], heap[copil] = heap[copil], heap[i]
            i = copil
    return primul

coada = []
for ordine, (prioritate, nume) in enumerate([(3, 'raport'), (1, 'alarma'), (1, 'apel')]):
    adauga(coada, (prioritate, ordine, nume))
rezultat = [extrage(coada)[2] for _ in range(3)]
assert rezultat == ['alarma', 'apel', 'raport']
assert coada == []
print(rezultat)
# Ieșire așteptată: ['alarma', 'apel', 'raport']
```

### Aplicație și limite

Folosește coada la planificare sau simulări cu evenimente care apar dinamic. Prioritățile trebuie să fie comparabile; numărul de ordine unic rezolvă egalitățile. Nu modifica direct cheia unui element din interior, fiindcă poți strica heap-ul. Accesul la extrem este Θ(1), reparațiile sunt O(log n); costurile listelor Python sunt amortizate, nu garanții pentru fiecare realocare izolată.

## Pagina 21. Quicksort

Quicksort ordonează o secvență împărțind repetat problema în jurul unei valori numite pivot. Nu începe prin a sorta jumătățile, ci prin a separa valorile mici de cele mari. În partiționarea din exemplu, pivotul este ultimul element. Înaintea fiecărei iterații, segmentul din stânga indicelui i conține numai valori cel mult egale cu pivotul; între i și j sunt valori mai mari, iar de la j înainte sunt valori încă neexaminate. Un schimb extinde regiunea potrivită. La final, pivotul ajunge la poziția sa definitivă. Sortăm recursiv doar segmentele din jurul lui. Corectitudinea rezultă din această separare și din faptul că segmentele de cel mult un element sunt deja sortate. Partițiile dezechilibrate măresc mult numărul comparațiilor; algoritmul nu este stabil.

### Exemplu Python

```python
def partition(a, lo, hi):
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        # [lo, i) <= pivot; [i, j) > pivot.
        if a[j] <= pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    return i

def quicksort(a, lo, hi):
    if lo >= hi:
        return
    p = partition(a, lo, hi)
    quicksort(a, lo, p - 1)
    quicksort(a, p + 1, hi)

values = [7, 2, 9, 4, 1, 4]
quicksort(values, 0, len(values) - 1)
assert values == [1, 2, 4, 4, 7, 9]
print(values)  # Așteptat: [1, 2, 4, 4, 7, 9]
empty = []
quicksort(empty, 0, -1)
assert empty == []
```

### Aplicație și limite

Folosește-l pentru ordonarea în memorie când poți modifica lista și nu trebuie păstrată ordinea elementelor cu chei egale. Cu pivot final, datele deja ordonate pot produce timp Θ(n²), nu o garanție Θ(n log n). Partițiile echilibrate dau Θ(n log n). Memoria auxiliară recursivă este O(log n) în cazul echilibrat și O(n) în cel mai rău caz.

## Pagina 22. Partiționarea

Partiționarea răspunde unei întrebări mai simple decât sortarea: unde trebuie să stea un pivot dacă toate valorile mici sunt aduse înaintea lui? Alegem pivotul de la capăt și parcurgem restul segmentului. Un indice i marchează prima poziție disponibilă pentru o valoare cel mult egală cu pivotul. Când întâlnim o asemenea valoare, o schimbăm cu elementul de la i și avansăm granița. Valorile deja examinate, dar mai mari decât pivotul, rămân între graniță și poziția curentă. Aceasta este invarianta care justifică fiecare pas. La final schimbăm pivotul cu primul element al regiunii mari. Pivotul este acum la rangul corect, dar cele două regiuni nu sunt neapărat sortate. Aceeași operație este reutilizată de quicksort și quickselect, cu strategii diferite după separare.

### Exemplu Python

```python
def partition(a, lo, hi):
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        # Elementele neexaminate încep la j.
        if a[j] <= pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    # Fixăm pivotul între cele două regiuni.
    a[i], a[hi] = a[hi], a[i]
    return i

a = [7, 2, 9, 4, 1, 5]
p = partition(a, 0, len(a) - 1)
assert p == 3 and a[p] == 5
assert all(x <= a[p] for x in a[:p])
assert all(x > a[p] for x in a[p + 1:])
assert sorted(a) == [1, 2, 4, 5, 7, 9]
print(a, p)  # Așteptat: [2, 4, 1, 5, 9, 7] 3
```

### Aplicație și limite

Partiționarea este utilă când vrei să separi scoruri în jurul unui prag sau să pregătești o selecție. Exemplul modifică lista, parcurge n elemente în Θ(n) timp și folosește O(1) memorie auxiliară. Nu confunda poziția corectă a pivotului cu sortarea completă și nu presupune că pivotul ales împarte lista în jumătăți egale.

## Pagina 23. Quicksort randomizat

Un pivot ales mereu la capăt poate transforma o intrare deja ordonată într-un șir de probleme aproape la fel de mari. Quicksort randomizat alege uniform o poziție din segmentul curent, mută elementul respectiv la capăt și aplică partiționarea obișnuită. Randomizarea nu schimbă condiția de corectitudine: după separare, pivotul este fixat, iar cele două regiuni pot fi sortate independent. Schimbă însă analiza performanței, deoarece ordinea inițială nu mai dictează singură șirul pivoturilor. Pentru chei distincte, timpul așteptat este Θ(n log n), calculat peste alegerile aleatoare pentru orice intrare fixată. O execuție poate totuși costa Θ(n²). Cu partiționare în două regiuni, multe valori egale pot produce același cost pătratic chiar dacă poziția pivotului este aleatoare; pentru ele ajută partiționarea în trei regiuni.

### Exemplu Python

```python
from random import Random

def quicksort(a, rng):
    def sort(lo, hi):
        if lo >= hi:
            return
        r = rng.randrange(lo, hi + 1)
        a[r], a[hi] = a[hi], a[r]
        pivot = a[hi]
        i = lo
        for j in range(lo, hi):
            if a[j] <= pivot:
                a[i], a[j] = a[j], a[i]
                i += 1
        a[i], a[hi] = a[hi], a[i]
        sort(lo, i - 1)
        sort(i + 1, hi)
    sort(0, len(a) - 1)

a = list(range(10, 0, -1))
quicksort(a, Random(42))  # Sămânță fixă: test reproductibil.
assert a == list(range(1, 11))
print(a)  # Așteptat: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
```

### Aplicație și limite

Randomizarea protejează sortarea unor chei distincte de tipare nefavorabile ale intrării, nu de orice execuție nefericită. Exemplul are timp așteptat Θ(n log n), cel mai rău Θ(n²), și stivă așteptată O(log n), maxim O(n). Sămânța fixă servește testării; nu dovedește performanța medie. Nu folosi această partiționare pentru a promite eficiență pe multe duplicate.

## Pagina 24. Limita sortării prin comparații

Putem construi o sortare generală care face întotdeauna mult mai puține comparații decât n log n? Pentru chei distincte, imaginează execuția ca pe un arbore de întrebări: comparația dintre două chei are două rezultate posibile. Fiecare frunză trebuie să identifice o ordine a intrării. Există n! permutări, deci arborele trebuie să aibă cel puțin n! frunze. Un arbore binar de înălțime h are cel mult 2 la puterea h frunze; rezultă h cel puțin log₂(n!), adică Ω(n log n). Exemplul enumeră toate permutările mici și numără comparațiile unei sortări prin inserție. El ilustrează modelul, nu demonstrează singur limita generală. Argumentul nu interzice algoritmi liniari care exploatează cifre, intervale restrânse sau alte informații decât comparațiile dintre chei.

### Exemplu Python

```python
from itertools import permutations
from math import factorial

def insertion_comparisons(values):
    a = list(values)
    count = 0
    for i in range(1, len(a)):
        value = a[i]
        j = i - 1
        while j >= 0:
            count += 1  # Numărăm doar comparații între chei.
            if a[j] <= value:
                break
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = value
    assert a == [1, 2, 3, 4]
    return count

n = 4
# Cel mai mic h întreg pentru care 2**h >= n!.
lower_bound = (factorial(n) - 1).bit_length()
worst = max(insertion_comparisons(p)
            for p in permutations(range(1, n + 1)))
assert lower_bound == 5 and worst == 6
print(lower_bound, worst)  # Așteptat: 5 6
```

### Aplicație și limite

Limita te ajută să nu cauți o sortare generală prin comparații cu timp garantat liniar. Pentru chei distincte și comparații cu cost constant, un caz necesită Ω(n log n) comparații. Verificarea exhaustivă din exemplu costă O(n! · n²) timp și O(n) spațiu auxiliar, deci este doar didactică. Counting sort evită limita schimbând modelul, nu contrazicând demonstrația.

## Pagina 25. Counting Sort

Dacă fiecare obiect are o cheie între 0 și k−1, putem ordona fără comparații între obiecte. Mai întâi numărăm aparițiile fiecărei chei. Transformăm apoi frecvențele în sume cumulative: pentru cheia c aflăm câte elemente au cheia cel mult c. Acest număr indică limita din dreapta a blocului rezervat cheii. Parcurgem obiectele inițiale de la dreapta la stânga, micșorăm limita corespunzătoare și așezăm obiectul acolo. Astfel fiecare obiect primește o poziție unică, iar blocurile sunt în ordinea cheilor. Parcurgerea inversă păstrează ordinea inițială a obiectelor cu aceeași cheie, deci sortarea este stabilă. Această proprietate contează când obiectele conțin și alte informații, nu doar numere. Domeniul trebuie cunoscut și suficient de mic pentru ca vectorul de numărători să fie practic.

### Exemplu Python

```python
def counting_sort(items, k):
    counts = [0] * k
    for key, label in items:
        if not 0 <= key < k:
            raise ValueError('Cheie în afara domeniului')
        counts[key] += 1
    for key in range(1, k):
        counts[key] += counts[key - 1]
    result = [None] * len(items)
    # Inversarea parcurgerii asigură stabilitatea.
    for item in reversed(items):
        key = item[0]
        counts[key] -= 1
        result[counts[key]] = item
    return result

data = [(2, 'Ana'), (1, 'Dan'), (2, 'Mara'), (1, 'Ion')]
result = counting_sort(data, 3)
expected = [(1, 'Dan'), (1, 'Ion'), (2, 'Ana'), (2, 'Mara')]
assert result == expected
assert counting_sort([], 3) == []
print(result)  # Așteptat: [(1, 'Dan'), (1, 'Ion'), (2, 'Ana'), (2, 'Mara')]
```

### Aplicație și limite

Poți ordona înscrieri după categorii numerotate sau rezultate la un test cu punctaj limitat. Presupunând chei întregi în [0, k), timpul este Θ(n+k), iar spațiul auxiliar Θ(n+k). Nu aloca un vector până la un ID enorm pentru câteva înregistrări. O simplă reconstrucție din frecvențe pierde identitatea obiectelor și nu demonstrează stabilitatea.

## Pagina 26. Radix Sort

Radix sort exploatează faptul că o cheie poate fi descompusă în cifre. Varianta LSD începe cu cifra unităților, continuă cu zecile și avansează către pozițiile mai semnificative. La fiecare trecere trebuie folosită o sortare stabilă: obiectele cu cifra curentă egală își păstrează ordinea obținută la trecerile precedente. După prima trecere, cheile sunt ordonate după ultima cifră; după a doua, după ultimele două cifre. Această invariantă explică de ce, după toate pozițiile, obținem ordinea completă. Exemplul folosește counting sort stabil pentru fiecare cifră zecimală și acceptă numai întregi nenegativi. Zerourile inițiale sunt implicite, astfel încât numerele cu mai puține cifre participă corect. Numerele negative și alte reprezentări cer reguli suplimentare; nu le rezolvăm doar aplicând aceeași formulă de extragere a cifrelor.

### Exemplu Python

```python
def radix_sort(values):
    if any(x < 0 for x in values):
        raise ValueError('Sunt necesari întregi nenegativi')
    a = list(values)
    maximum = max(a, default=0)
    place = 1
    while maximum // place > 0:
        counts = [0] * 10
        for x in a:
            counts[(x // place) % 10] += 1
        for digit in range(1, 10):
            counts[digit] += counts[digit - 1]
        out = [0] * len(a)
        # Stabil: păstrăm ordinea stabilită de cifrele mici.
        for x in reversed(a):
            digit = (x // place) % 10
            counts[digit] -= 1
            out[counts[digit]] = x
        a = out
        place *= 10
    return a

a = [170, 45, 75, 90, 802, 24, 2, 66, 45]
result = radix_sort(a)
assert result == [2, 24, 45, 45, 66, 75, 90, 170, 802]
assert radix_sort([]) == [] and radix_sort([0, 0]) == [0, 0]
print(result)  # Așteptat: [2, 24, 45, 45, 66, 75, 90, 170, 802]
```

### Aplicație și limite

Este potrivit pentru coduri numerice cu lungime controlată. Pentru n chei, d cifre și bază b, timpul este Θ(d(n+b)), iar memoria auxiliară Θ(n+b), presupunând operații pe cifre cu cost constant. Nu elimina stabilitatea sortării intermediare: ai distruge ordinea cifrelor deja procesate. Pentru întregi Python foarte mari, și costul aritmeticii depinde de lungimea lor.

## Pagina 27. Bucket Sort

Bucket sort încearcă să transforme o sortare mare în multe sortări mici. Pentru n valori din intervalul [0, 1), creăm n recipiente și trimitem valoarea x în recipientul cu indicele partea întreagă din n·x. Intervalele recipientelor sunt ordonate și nu se suprapun: orice valoare dintr-un recipient anterior este mai mică decât orice valoare dintr-un recipient ulterior. Rămâne să sortăm interiorul fiecărui recipient și să le concatenăm. Exemplul folosește explicit sortarea prin inserție în fiecare recipient. Corectitudinea nu cere distribuție uniformă, dar performanța bună o cere într-o formă precisă. Pentru valori independente și uniforme, încărcarea recipientelor produce timp total așteptat liniar. Dacă toate valorile se adună într-un singur recipient, am redus problema la o sortare prin inserție aproape la fel de mare ca intrarea.

### Exemplu Python

```python
def bucket_sort(values):
    n = len(values)
    if n == 0:
        return []
    buckets = [[] for _ in range(n)]
    for x in values:
        if not 0 <= x < 1:
            raise ValueError('Valoare în afara intervalului [0, 1)')
        buckets[int(n * x)].append(x)
    result = []
    for bucket in buckets:
        # Sortăm local, nu apelăm sorted.
        for i in range(1, len(bucket)):
            x = bucket[i]
            j = i - 1
            while j >= 0 and bucket[j] > x:
                bucket[j + 1] = bucket[j]
                j -= 1
            bucket[j + 1] = x
        result.extend(bucket)
    return result

a = [0.78, 0.17, 0.39, 0.26, 0.72, 0.94, 0.21]
result = bucket_sort(a)
assert result == [0.17, 0.21, 0.26, 0.39, 0.72, 0.78, 0.94]
assert bucket_sort([]) == []
print(result)  # Așteptat: [0.17, 0.21, 0.26, 0.39, 0.72, 0.78, 0.94]
```

### Aplicație și limite

Poate accelera ordonarea unor măsurători normalizate, dacă distribuția lor este cunoscută. Cu n recipiente și valori independente uniforme în [0, 1), timpul așteptat este Θ(n), iar spațiul Θ(n). Pentru inserția locală, timpul cel mai rău este Θ(n²). Normalizarea în interval nu înseamnă uniformizare: datele concentrate pot rămâne într-un singur recipient.

## Pagina 28. Problema selecției

Selecția cere valoarea de la un anumit rang în ordinea crescătoare, nu întreaga ordine. În convenția folosită aici, rangul zero înseamnă minimul, iar rangul n−1 înseamnă maximul. Duplicatele ocupă poziții distincte: în [2, 2, 7], primele două ranguri au aceeași valoare. Pentru un rang mic putem păstra numai cele mai mici k+1 valori întâlnite, într-o listă ordonată de candidați. La fiecare element îl inserăm la locul potrivit și eliminăm cel mai mare candidat dacă depășim capacitatea. Invarianta este că lista conține cele mai mici k+1 valori din prefixul citit, sau tot prefixul când acesta este mai scurt. La final, ultimul candidat este exact valoarea cerută. Metoda este simplă, dar nu este optimă pentru ranguri apropiate de mijloc; lecțiile următoare reduc costul selecției generale.

### Exemplu Python

```python
def select_small_rank(values, k):
    if not 0 <= k < len(values):
        raise ValueError('Rang invalid')
    candidates = []
    for x in values:
        # Inserție ordonată în lista scurtă de candidați.
        candidates.append(x)
        i = len(candidates) - 1
        while i > 0 and candidates[i - 1] > x:
            candidates[i] = candidates[i - 1]
            i -= 1
        candidates[i] = x
        if len(candidates) > k + 1:
            candidates.pop()
    return candidates[-1]

data = [8, 3, 5, 3, 9, 1]
assert select_small_rank(data, 0) == 1
assert select_small_rank(data, 2) == 3
assert select_small_rank(data, 5) == 9
assert data == [8, 3, 5, 3, 9, 1]  # Intrarea rămâne intactă.
print(select_small_rank(data, 2))  # Așteptat: 3
```

### Aplicație și limite

Când vrei al treilea cel mai mic timp măsurat, nu ai nevoie de toate rezultatele sortate. Exemplul păstrează intrarea intactă și folosește O(n(k+1)) timp, O(k+1) spațiu auxiliar; pentru k fix, timpul este liniar. Nu interpreta k drept număr de valori distincte și precizează convenția medianei pentru colecții de lungime pară.

## Pagina 29. Quickselect

Quickselect găsește valoarea de rang k fără să sorteze toate elementele. Alegem un pivot și partiționăm segmentul activ în trei regiuni: valori mai mici, egale și mai mari. Dacă k cade în regiunea egală, răspunsul este pivotul. Altfel continuăm doar în regiunea care conține poziția k, ignorând definitiv cealaltă parte. Folosim ranguri absolute, de la zero, în lista modificată. În partiționarea din exemplu, i examinează următorul element necunoscut; când aducem o valoare din dreapta, nu avansăm i înainte să o verificăm. Separarea păstrează exact numărul elementelor din fiecare categorie, deci nu poate elimina răspunsul corect. Pivotul ales uniform oferă timp așteptat liniar, dar nu exclude un caz pătratic. Regiunea egală evită repetarea inutilă a lucrului când există multe duplicate.

### Exemplu Python

```python
from random import Random

def quickselect(a, k, rng):
    if not 0 <= k < len(a):
        raise ValueError('Rang invalid')
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        pivot = a[rng.randrange(lo, hi + 1)]
        lt, i, gt = lo, lo, hi
        while i <= gt:
            if a[i] < pivot:
                a[lt], a[i] = a[i], a[lt]
                lt += 1
                i += 1
            elif a[i] > pivot:
                a[i], a[gt] = a[gt], a[i]
                gt -= 1  # Elementul nou de la i este necunoscut.
            else:
                i += 1
        if k < lt:
            hi = lt - 1
        elif k > gt:
            lo = gt + 1
        else:
            return a[k]

data = [9, 1, 5, 3, 5, 7, 2]
answer = quickselect(data, 3, Random(7))
assert answer == 5
assert sorted(data) == [1, 2, 3, 5, 5, 7, 9]
assert quickselect([4, 4, 4], 1, Random(7)) == 4
print(answer)  # Așteptat: 5
```

### Aplicație și limite

Folosește-l pentru praguri și mediane când ordinea finală nu contează. Exemplul modifică lista și are timp așteptat Θ(n), cel mai rău Θ(n²), cu O(1) spațiu auxiliar pentru varianta iterativă. Copierea înainte de apel adaugă Θ(n) memorie. Nu presupune că lista devine sortată; pentru o mediană definită ca media celor două valori centrale pot fi necesare două selecții.

## Pagina 30. Mediana medianelor

Pentru o selecție cu timp garantat liniar, pivotul trebuie să elimine o fracțiune constantă din elemente. Împărțim intrarea în grupuri de câte cinci, sortăm fiecare grup mic și colectăm medianele. Selectăm recursiv mediana acestor mediane și o folosim drept pivot pentru intrarea inițială. Aproximativ jumătate dintre mediane sunt cel puțin pivotul, iar fiecare asemenea grup complet contribuie cu trei elemente cel puțin la fel de mari. Simetric, multe elemente sunt cel mult pivotul. Ținând cont de grupul incomplet și de rotunjiri, fiecare parte strictă are cel mult 7n/10 plus o constantă. Recurența combină selecția pe aproximativ n/5 mediane, selecția pe cel mult 7n/10 elemente și lucru liniar. Rezultă Θ(n) chiar în cazul nefavorabil. Partiționarea în trei liste tratează corect duplicatele fără a modifica intrarea.

### Exemplu Python

```python
def insertion_sort(values):
    a = list(values)
    for i in range(1, len(a)):
        x, j = a[i], i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
    return a

def select(a, k):
    if not 0 <= k < len(a):
        raise ValueError('Rang invalid')
    if len(a) <= 5:
        return insertion_sort(a)[k]
    medians = []
    for start in range(0, len(a), 5):
        group = insertion_sort(a[start:start + 5])
        medians.append(group[len(group) // 2])
    pivot = select(medians, len(medians) // 2)
    low = [x for x in a if x < pivot]
    equal = [x for x in a if x == pivot]
    high = [x for x in a if x > pivot]
    if k < len(low):
        return select(low, k)
    if k < len(low) + len(equal):
        return pivot
    return select(high, k - len(low) - len(equal))

data = [19, 4, 12, 8, 8, 1, 25, 6, 14, 3, 17, 9, 2]
assert [select(data, k) for k in range(len(data))] == sorted(data)
assert select([5] * 21, 10) == 5
print(select(data, 6))  # Așteptat: 8
```

### Aplicație și limite

Alege metoda când ai nevoie de o limită de timp independentă de norocul pivoturilor. Pentru comparații constante, selecția are Θ(n) timp în cel mai rău caz. Implementarea cu liste auxiliare folosește O(n) memorie maximă, incluzând recursia. Nu înlocui selecția medianei medianelor cu sortarea întregii liste de mediane: ai pierde demonstrația costului liniar. Constantele pot depăși quickselect în practică.

# Structuri de date

## Pagina 31. Importanța structurilor de date

Aceleași înregistrări pot fi păstrate în structuri care favorizează operații diferite. Dacă stocăm utilizatorii într-o listă nesortată, căutarea după ID verifică succesiv înregistrările până găsește răspunsul. Dacă vom repeta des căutarea, merită să construim un index: distribuim ID-urile în recipiente și verificăm numai recipientul asociat cheii cerute. Exemplul construiește manual un asemenea index hash, pentru a face vizibil mecanismul. Indexul este o structură suplimentară, nu informație gratuită: cere timp de construire, memorie și actualizare când datele se schimbă. Corectitudinea depinde de aceeași regulă de distribuire la inserare și la căutare și de compararea cheii complete în recipient. Alegerea bună pornește de la operațiile dominante, de la dimensiunea datelor și de la garanțiile cerute, nu doar de la numele unei structuri populare.

### Exemplu Python

```python
def linear_find(records, key):
    for user_id, name in records:
        if user_id == key:
            return name
    return None

def build_index(records, size):
    buckets = [[] for _ in range(size)]
    for user_id, name in records:
        buckets[user_id % size].append((user_id, name))
    return buckets

def indexed_find(buckets, key):
    # Hash-ul restrânge căutarea; cheia confirmă identitatea.
    for user_id, name in buckets[key % len(buckets)]:
        if user_id == key:
            return name
    return None

records = [(101, 'Ana'), (102, 'Mihai'), (106, 'Ioana')]
index = build_index(records, 5)
assert linear_find(records, 106) == indexed_find(index, 106) == 'Ioana'
assert indexed_find(index, 999) is None
print(indexed_find(index, 106))  # Așteptat: Ioana
```

### Aplicație și limite

Un catalog consultat repetat după ID justifică un index; pentru o singură căutare, construirea lui poate fi inutilă. Cu ID-uri unice și distribuție bună, căutarea hash costă așteptat O(1+n/m), pentru m recipiente, dar O(n) în cel mai rău caz. Lista cere O(n) la căutare. Indexul se construiește în Θ(n+m) timp și spațiu; nu uita sincronizarea actualizărilor.

## Pagina 32. Arrays și Linked Lists

Un array plasează elementele în poziții indexabile direct; lista Python este un array dinamic de referințe, nu o listă înlănțuită. Pentru a citi poziția i, array-ul calculează direct unde se află referința. O listă înlănțuită păstrează în fiecare nod o valoare și legătura către următorul nod. Ca să ajungem la poziția i trebuie să urmărim i legături. În schimb, dacă avem deja nodul potrivit, putem insera imediat după el schimbând două legături, fără să deplasăm restul elementelor. Exemplul arată atât accesul prin traversare, cât și inserarea după un nod cunoscut. Corectitudinea inserării cere salvarea legăturii vechi în nodul nou înainte de redirecționarea legăturii precedente. Altfel pierdem accesul la coada listei. Alegerea structurii depinde de accesul necesar, nu doar de existența inserărilor.

### Exemplu Python

```python
class Node:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node

def node_at(head, index):
    if index < 0:
        raise IndexError(index)
    current = head
    for _ in range(index):
        if current is None:
            raise IndexError(index)
        current = current.next
    if current is None:
        raise IndexError(index)
    return current

def insert_after(node, value):
    node.next = Node(value, node.next)

head = Node(10, Node(30))
known_node = head
insert_after(known_node, 20)
assert node_at(head, 2).value == 30
values = []
current = head
while current is not None:
    values.append(current.value)
    current = current.next
assert values == [10, 20, 30]
print(values)  # Așteptat: [10, 20, 30]
```

### Aplicație și limite

Folosește array-uri pentru acces numeric și parcurgeri compacte; legăturile sunt utile pentru modificări locale cu nodul deja cunoscut. Lista Python are indexare O(1), inserare la început O(n), append amortizat O(1), cu unele realocări O(n). Lista înlănțuită are acces indexat O(n), inserare după nod cunoscut O(1), spațiu total Θ(n). Ștergerea locală cere și predecesorul într-o listă simplu înlănțuită.

## Pagina 33. Stack și Queue

O stivă și o coadă pot conține aceleași valori, dar aleg diferit următorul element extras. Stiva este LIFO: ultimul adăugat iese primul. Coada este FIFO: primul adăugat iese primul. Pentru a vedea mecanismul, exemplul implementează stiva prin noduri legate la vârf și coada printr-un buffer circular. Coada reține poziția primului element și numărul celor prezente; următoarea inserare merge la indicele calculat modulo capacitate. Această regulă reutilizează celulele eliberate fără deplasarea elementelor. Stiva schimbă doar legătura vârfului la adăugare și extragere. Corectitudinea rezultă din păstrarea ordinii legăturilor, respectiv a ordinii circulare a pozițiilor ocupate. Ambele structuri trebuie să distingă cazul gol, iar coada cu capacitate fixă trebuie să detecteze umplerea înainte să suprascrie date neextrase.

### Exemplu Python

```python
class Stack:
    def __init__(self):
        self.top = None
    def push(self, value):
        self.top = (value, self.top)
    def pop(self):
        if self.top is None:
            raise IndexError('Stivă goală')
        value, self.top = self.top
        return value

class Queue:
    def __init__(self, capacity):
        self.data = [None] * capacity
        self.head = self.size = 0
    def put(self, value):
        if self.size == len(self.data):
            raise OverflowError('Coadă plină')
        tail = (self.head + self.size) % len(self.data)
        self.data[tail] = value
        self.size += 1
    def get(self):
        if self.size == 0:
            raise IndexError('Coadă goală')
        value = self.data[self.head]
        self.data[self.head] = None
        self.head = (self.head + 1) % len(self.data)
        self.size -= 1
        return value

s, q = Stack(), Queue(2)
for x in [1, 2]:
    s.push(x)
    q.put(x)
assert q.get() == 1
q.put(3)  # Refolosește circular prima celulă.
stack_order = [s.pop(), s.pop()]
queue_order = [q.get(), q.get()]
assert stack_order == [2, 1] and queue_order == [2, 3]
print(stack_order, queue_order)  # Așteptat: [2, 1] [2, 3]
```

### Aplicație și limite

Stiva modelează revenirea din operații imbricate; coada păstrează ordinea solicitărilor primite. În implementările de aici fiecare operație costă O(1), stiva ocupă Θ(n), iar coada Θ(c) pentru capacitatea fixă c. Inițializarea cozii costă Θ(c). Nu folosi repetat list.pop(0) presupunând O(1): deplasează elementele. În aplicații Python, collections.deque oferă operații eficiente la ambele capete.

## Pagina 34. Hash Tables

O tabelă hash asociază chei cu valori fără să păstreze toate cheile în ordine. Calculăm un hash al cheii și îl reducem la un indice dintr-un vector de recipiente. Căutarea repetă același calcul și verifică numai înregistrările din recipientul rezultat. Exemplul folosește chei întregi și înlănțuire separată, reprezentată prin liste de perechi. Dacă o cheie există deja, inserarea trebuie să înlocuiască valoarea, nu să creeze o a doua asociere contradictorie. Chei diferite pot ajunge în același recipient, deci egalitatea indicilor nu dovedește egalitatea cheilor. Corectitudinea cere ca cheile egale să aibă același hash și ca cheia să rămână stabilă cât timp este stocată. Performanța depinde de distribuția cheilor și de încărcare; accesul constant este o proprietate așteptată sub ipoteze, nu o garanție absolută pentru fiecare tabelă.

### Exemplu Python

```python
class HashTable:
    def __init__(self, size):
        self.buckets = [[] for _ in range(size)]
    def put(self, key, value):
        bucket = self.buckets[key % len(self.buckets)]
        for i, (old_key, _) in enumerate(bucket):
            if old_key == key:
                bucket[i] = (key, value)
                return
        bucket.append((key, value))
    def get(self, key):
        bucket = self.buckets[key % len(self.buckets)]
        for old_key, value in bucket:
            if old_key == key:
                return value
        raise KeyError(key)

table = HashTable(5)
table.put(101, 'Ana')
table.put(106, 'Mara')  # Coliziune, nu suprascriere.
table.put(101, 'Ana Maria')
assert table.get(101) == 'Ana Maria'
assert table.get(106) == 'Mara'
assert sum(map(len, table.buckets)) == 2
print(table.get(101))  # Așteptat: Ana Maria
```

### Aplicație și limite

Un index după ID sau un contor de apariții se potrivește unei tabele hash. Cu n chei și m recipiente, căutarea și actualizarea costă așteptat O(1+n/m) la distribuție bună, dar O(n) în cel mai rău caz. Spațiul este Θ(n+m). Exemplul nu redimensionează tabela: un m fix nu susține cost constant când n crește nelimitat.

## Pagina 35. Coliziuni hash

O coliziune apare când două chei diferite sunt trimise în aceeași poziție a tabelei. Nu înseamnă că funcția hash este incorectă: dacă există mai multe chei posibile decât poziții, coliziunile sunt inevitabile. Înlănțuirea separată păstrează toate înregistrările din aceeași poziție într-o colecție locală. La căutare calculăm poziția, apoi comparăm cheia cerută cu fiecare cheie din acea colecție. Exemplul arată explicit trei chei care au același rest la împărțirea cu cinci și numără comparațiile necesare. Răspunsul corect este păstrat deoarece niciun element nu este aruncat la coliziune, iar identitatea este verificată prin cheia completă. Factorul de încărcare n/m descrie lungimea medie a recipientelor, dar nu exclude un recipient foarte lung. O distribuție neuniformă poate transforma tabela într-o căutare liniară mascată.

### Exemplu Python

```python
def build_buckets(pairs, m):
    buckets = [[] for _ in range(m)]
    for key, value in pairs:
        buckets[key % m].append((key, value))
    return buckets

def find_with_count(buckets, key):
    comparisons = 0
    for stored_key, value in buckets[key % len(buckets)]:
        comparisons += 1
        if stored_key == key:
            return value, comparisons
    return None, comparisons

# Cheile sunt unice, dar toate au restul 2.
buckets = build_buckets([(12, 'A'), (22, 'B'), (32, 'C')], 5)
assert len(buckets[2]) == 3
assert find_with_count(buckets, 12) == ('A', 1)
assert find_with_count(buckets, 32) == ('C', 3)
assert find_with_count(buckets, 42) == (None, 3)
print(find_with_count(buckets, 32))  # Așteptat: ('C', 3)
```

### Aplicație și limite

Când un index devine lent, măsoară distribuția recipientelor, nu doar numărul total de chei. Pentru hashing bine distribuit, înlănțuirea are căutare așteptată O(1+n/m), cel mai rău O(n), spațiu Θ(n+m). Exemplul se construiește în Θ(n+m) pentru chei unice. Nu confunda un factor de încărcare mic cu absența coliziunilor și nu înlocui verificarea cheii cu verificarea hash-ului.

## Pagina 36. Open Addressing

În adresarea deschisă, toate înregistrările stau chiar în vectorul tabelei. Dacă poziția calculată este ocupată de altă cheie, urmăm o secvență de sondare; aici verificăm circular pozițiile următoare. Căutarea trebuie să urmeze aceeași secvență ca inserarea. O celulă niciodată folosită poate încheia căutarea, deoarece cheia nu ar fi putut fi inserată dincolo de ea. Ștergerea introduce însă o subtilitate: dacă transformăm o celulă ocupată în una complet goală, putem ascunde cheile mutate mai departe de coliziuni. Folosim de aceea un marcaj special, numit tombstone, peste care căutarea continuă. Exemplul reutilizează acest marcaj la inserare și limitează fiecare sondare la dimensiunea tabelei. Demonstrația se bazează pe păstrarea lanțului de sondare chiar după ștergeri; fără această invariantă, o cheie existentă poate părea absentă.

### Exemplu Python

```python
EMPTY, DELETED = object(), object()

class LinearTable:
    def __init__(self, capacity):
        self.slots = [EMPTY] * capacity
    def positions(self, key):
        for step in range(len(self.slots)):
            yield (key + step) % len(self.slots)
    def put(self, key):
        # Set de chei: verificăm mai întâi existența.
        if self.contains(key):
            return
        for i in self.positions(key):
            if self.slots[i] is EMPTY or self.slots[i] is DELETED:
                self.slots[i] = key
                return
        raise OverflowError('Tabelă plină')
    def contains(self, key):
        for i in self.positions(key):
            value = self.slots[i]
            if value is EMPTY:
                return False
            if value is not DELETED and value == key:
                return True
        return False
    def delete(self, key):
        for i in self.positions(key):
            value = self.slots[i]
            if value is EMPTY:
                return False
            if value is not DELETED and value == key:
                self.slots[i] = DELETED  # Nu întrerupem sondarea.
                return True
        return False

table = LinearTable(5)
for key in [1, 6, 11]:
    table.put(key)
assert table.delete(6)
assert table.contains(11) and not table.contains(6)
table.put(16)
assert table.contains(16)
print(table.contains(11))  # Așteptat: True
```

### Aplicație și limite

Adresarea deschisă este utilă pentru tabele compacte, cu încărcare controlată. Exemplul are spațiu Θ(m) și operații O(m) în cel mai rău caz. Costul așteptat poate fi O(1) cu hashing adecvat, încărcare ținută sub o constantă mai mică decât unu și gestionarea marcajelor. Nu promite asta pentru orice secvență de chei; aglomerările și multe tombstone-uri cer reconstruire sau redimensionare.

## Pagina 37. Hashing și probabilitate

Pentru un hash fix, anumite chei pot avea multe coliziuni. Hashing-ul universal mută aleatorul în alegerea funcției: alegem o funcție dintr-o familie înainte de a procesa cheile. O familie este universală dacă, pentru orice două chei distincte fixate, probabilitatea de coliziune este cel mult 1/m, unde m este numărul pozițiilor. Exemplul folosește formule de forma ((a·x+b) modulo p) modulo m, cu p prim, a nenul și chei între 0 și p−1. El enumeră întreaga familie mică și verifică limita pentru fiecare pereche, nu doar pentru câteva eșantioane norocoase. Această proprietate limitează numărul așteptat de alte chei din recipientul unei chei fixate și justifică analiza înlănțuirii. Nu garantează absența coliziunilor într-o funcție aleasă și nici protecție automată dacă intrarea este adaptată după aflarea funcției.

### Exemplu Python

```python
from random import Random

p, m = 7, 3  # p prim; universul cheilor este range(p).
family = [(a, b) for a in range(1, p) for b in range(p)]

def h(key, a, b):
    return ((a * key + b) % p) % m

max_hits = 0
for x in range(p):
    for y in range(x + 1, p):
        hits = sum(h(x, a, b) == h(y, a, b)
                   for a, b in family)
        # Comparăm exact fracții, fără erori de virgulă mobilă.
        assert hits * m <= len(family)
        max_hits = max(max_hits, hits)

rng = Random(11)
a, b = family[rng.randrange(len(family))]
slots = [h(key, a, b) for key in range(p)]
assert all(0 <= slot < m for slot in slots)
assert len(family) == 42 and max_hits == 10
print(len(family), max_hits)  # Așteptat: 42 10
```

### Aplicație și limite

Alege aleator funcția când vrei să analizezi costul pentru un set de chei fixat independent de alegere. Înlănțuirea are căutare așteptată O(1+n/m), dar caz nefavorabil O(n), spațiu Θ(n+m). Verificarea didactică are O(p⁴) timp și O(p²) memorie pentru familia enumerată. Nu confunda universalitatea cu hashing criptografic sau cu păstrarea ordinii numerice a cheilor.

## Pagina 38. Binary Search Tree

Un arbore binar de căutare, BST, stochează o cheie într-un nod și cel mult doi copii. Invarianta nu privește doar copiii direcți: toate cheile din subarborele stâng sunt mai mici decât cheia nodului, iar toate cele din subarborele drept sunt mai mari. La căutare comparăm cheia cu nodul curent. Dacă este mai mică, putem elimina întregul subarbore drept; dacă este mai mare, eliminăm întregul subarbore stâng. Inserarea urmează același drum și adaugă nodul în prima legătură liberă. Astfel păstrează toate restricțiile impuse de strămoși. Exemplul ignoră inserările duplicate, deci reprezintă o mulțime. Forma finală depinde de ordinea inserărilor: un arbore aproape echilibrat oferă drumuri scurte, dar un șir de chei crescătoare poate produce un lanț. Simplul nume BST nu implică echilibrare automată.

### Exemplu Python

```python
class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None

def insert(root, key):
    if root is None:
        return Node(key)
    if key < root.key:
        root.left = insert(root.left, key)
    elif key > root.key:
        root.right = insert(root.right, key)
    return root  # Duplicatele nu creează noduri noi.

def contains(root, key):
    while root is not None:
        if key == root.key:
            return True
        root = root.left if key < root.key else root.right
    return False

root = None
for key in [8, 3, 12, 1, 6, 10]:
    root = insert(root, key)
assert contains(root, 6)
assert not contains(root, 7)
assert root.left.right.key == 6
print(contains(root, 10), contains(root, 7))  # Așteptat: True False
```

### Aplicație și limite

BST-ul este util când vrei atât căutare, cât și navigare în ordine. Căutarea și inserarea costă O(h), cu h înălțimea: O(log n) dacă arborele este echilibrat, O(n) dacă este un lanț. Stocarea cere Θ(n); inserarea recursivă folosește O(h) stivă, căutarea iterativă O(1). Nu presupune echilibrare în acest exemplu; adâncimea mare poate atinge limita recursiei Python.

## Pagina 39. Traversarea arborilor

Traversarea vizitează sistematic toate nodurile unui arbore. Într-un arbore binar, momentul în care prelucrăm nodul curent definește trei ordini importante. Preorder îl vizitează înaintea subarborilor, inorder între subarborele stâng și cel drept, iar postorder după ambii subarbori. Exemplul calculează toate cele trei rezultate într-o singură explorare și adaugă cheia în liste în momente diferite. Fiecare apel tratează un nod și deleagă exact o dată fiecare subarbore, deci niciun nod nu este omis sau repetat într-un arbore valid. Pentru un BST cu chei distincte, inorder produce ordine strict crescătoare datorită proprietății stânga mai mică, dreapta mai mare. Pentru un arbore binar oarecare, această concluzie nu este valabilă. Ordinea de vizitare este un instrument pentru organizarea calculelor, nu doar un mod de afișare.

### Exemplu Python

```python
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def traversals(root):
    preorder, inorder, postorder = [], [], []
    def visit(node):
        if node is None:
            return
        preorder.append(node.key)  # Înainte de copii.
        visit(node.left)
        inorder.append(node.key)   # Între cei doi copii.
        visit(node.right)
        postorder.append(node.key) # După copii.
    visit(root)
    return preorder, inorder, postorder

root = Node(8, Node(3, Node(1), Node(6)), Node(12))
pre, ino, post = traversals(root)
assert pre == [8, 3, 1, 6, 12]
assert ino == [1, 3, 6, 8, 12]
assert post == [1, 6, 3, 12, 8]
assert traversals(None) == ([], [], [])
print(ino)  # Așteptat: [1, 3, 6, 8, 12]
```

### Aplicație și limite

Folosește inorder pentru enumerarea cheilor unui BST, preorder pentru procesarea părintelui înaintea descendenților și postorder pentru calcule dependente de copii. Pe un arbore cu n noduri, exemplul costă Θ(n) timp, O(h) stivă și Θ(n) spațiu pentru rezultate. Presupune o structură fără cicluri și fără noduri partajate; într-un graf general este necesară și urmărirea nodurilor vizitate.

## Pagina 40. Operațiile unui BST

Căutarea și inserarea într-un BST aleg la fiecare nod o singură direcție după comparația cheilor. Ștergerea cere și refacerea legăturilor. Un nod fără copii dispare, iar un nod cu un singur copil poate fi înlocuit direct de acel copil. Pentru doi copii alegem succesorul inorder, adică nodul cu cheia minimă din subarborele drept. Copiem cheia lui în nodul șters și eliminăm apoi succesorul din subarborele drept. Succesorul nu are copil stâng, deci eliminarea sa ajunge într-un caz simplu. Noua cheie rămâne mai mare decât toate cheile din stânga și mai mică decât cele rămase în dreapta, păstrând invarianta globală. Fiecare funcție care modifică arborele returnează rădăcina rezultată a subarborelui; apelantul trebuie să salveze acea referință, inclusiv când șterge rădăcina întregului arbore.

### Exemplu Python

```python
class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None

def insert(root, key):
    if root is None:
        return Node(key)
    if key < root.key:
        root.left = insert(root.left, key)
    elif key > root.key:
        root.right = insert(root.right, key)
    return root

def delete(root, key):
    if root is None:
        return None
    if key < root.key:
        root.left = delete(root.left, key)
    elif key > root.key:
        root.right = delete(root.right, key)
    else:
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        successor = root.right
        while successor.left is not None:
            successor = successor.left
        root.key = successor.key
        root.right = delete(root.right, successor.key)
    return root

def inorder(root):
    if root is None:
        return []
    return inorder(root.left) + [root.key] + inorder(root.right)

root = None
for key in [8, 3, 12, 1, 6, 10, 14]:
    root = insert(root, key)
root = delete(root, 8)   # Doi copii: succesorul este 10.
root = delete(root, 1)   # Frunză.
root = delete(root, 3)   # Un singur copil, 6.
root = delete(root, 99)  # Cheie absentă: arbore neschimbat.
assert root.key == 10
assert inorder(root) == [6, 10, 12, 14]
print(inorder(root))  # Așteptat: [6, 10, 12, 14]
```

### Aplicație și limite

Ștergerea este necesară într-un catalog ordonat cu actualizări. Căutarea, inserarea și ștergerea au O(h) timp; implementările recursive folosesc O(h) stivă, iar arborele ocupă Θ(n). Fără echilibrare, h poate fi n, nu log n. Traversarea cu concatenări din exemplu este doar pentru verificare: poate costa O(n²) timp pe un lanț. La înregistrări complete, copiază și valoarea asociată succesorului, nu doar cheia.

## Pagina 41. Arborii echilibrați

Un arbore binar de căutare păstrează cheile mai mici în stânga și pe cele mai mari în dreapta, dar această regulă nu garantează căutări rapide. Inserarea cheilor deja sortate poate produce un lanț: înălțimea devine n, iar căutarea costă O(n). Echilibrarea adaugă reguli care limitează înălțimea la O(log n), astfel încât fiecare comparație elimină o parte semnificativă din structură. Un AVL cere ca înălțimile celor doi subarbori ai fiecărui nod să difere cu cel mult unu. Un arbore Red-Black folosește culori și permite un echilibru mai relaxat. După actualizări, rotațiile și metadatele refac regulile fără să schimbe ordinea cheilor. Exemplul construiește un arbore echilibrat static din chei sortate; nu implementează inserări AVL. Alegerea medianei împarte repetat problema în două jumătăți, ceea ce justifică înălțimea logaritmică.

### Exemplu Python

```python
from dataclasses import dataclass

@dataclass
class Node:
    key: int
    left: object = None
    right: object = None

def build(keys, lo, hi):
    # Intervalul de indici este [lo, hi), fără copierea listelor.
    if lo >= hi:
        return None
    mid = (lo + hi) // 2
    return Node(keys[mid], build(keys, lo, mid),
                build(keys, mid + 1, hi))

def height(node):
    return 0 if node is None else 1 + max(height(node.left), height(node.right))

def inorder(node):
    return [] if node is None else inorder(node.left) + [node.key] + inorder(node.right)

keys = list(range(1, 16))  # Chei distincte, deja sortate.
root = build(keys, 0, len(keys))
assert inorder(root) == keys
assert height(root) == 4
print(height(root))  # 4; un lanț cu aceleași chei ar avea înălțimea 15.
```

### Aplicație și limite

Pentru un catalog încărcat o singură dată din chei distincte sortate, construcția prin mediane costă O(n) timp, O(n) memorie pentru noduri și O(log n) stivă. Căutările ulterioare costă O(log n). Nu presupune că inserările obișnuite păstrează echilibrul: pentru actualizări dinamice trebuie implementate regulile AVL sau Red-Black.

## Pagina 42. Red-Black Trees

Un arbore Red-Black este un arbore binar de căutare care atașează fiecărui nod o culoare. Rădăcina și frunzele absente, reprezentate conceptual prin santinele NIL, sunt negre. Un nod roșu nu poate avea un copil roșu, iar toate drumurile de la un nod către frunzele NIL descendente conțin același număr de noduri negre. Ultimele două reguli înseamnă că un drum nu poate fi arbitrar mai lung decât altul: înălțimea este cel mult 2 log₂(n+1). Față de AVL, echilibrul este mai relaxat, dar rămâne logaritmic. Inserarea și ștergerea trebuie să repare culorile și uneori structura prin rotații. Exemplul este doar un validator pentru arbori mici, nu o implementare dinamică. El verifică și ordinea cheilor, deoarece respectarea culorilor singură nu garantează căutarea corectă.

### Exemplu Python

```python
from dataclasses import dataclass

@dataclass
class Node:
    key: int
    color: str = "B"
    left: object = None
    right: object = None

def validate(root):
    def visit(node, low, high):
        if node is None:
            return 1  # Santinela NIL este neagră.
        assert low < node.key < high
        assert node.color in ("R", "B")
        if node.color == "R":
            assert all(c is None or c.color == "B" for c in (node.left, node.right))
        left = visit(node.left, low, node.key)
        right = visit(node.right, node.key, high)
        assert left == right, "Înălțimi negre diferite"
        return left + (node.color == "B")
    assert root is None or root.color == "B"
    return visit(root, float("-inf"), float("inf"))

root = Node(2, "B", Node(1, "R"), Node(3, "R"))
assert validate(root) == 2
root.left.left = Node(0, "R")  # Două noduri roșii consecutive.
try:
    validate(root)
except AssertionError:
    print("Invariant încălcat")  # Invariant încălcat
else:
    raise AssertionError("Validatorul trebuia să respingă arborele")
```

### Aplicație și limite

Într-un index ordonat modificat frecvent, un Red-Black complet oferă căutare, inserare și ștergere O(log n), cu O(n) spațiu. Validatorul prezentat costă O(n) timp și O(h) stivă, unde h este înălțimea structurii verificate. Nu confunda verificarea invariantelor cu repararea lor; colorarea arbitrară a unui BST nu îl echilibrează.

## Pagina 43. Rotațiile arborilor

O rotație schimbă local forma unui arbore binar fără să modifice succesiunea cheilor în parcurgerea inorder. La rotația la stânga în jurul lui x, copilul drept y urcă, x devine copilul stâng al lui y, iar fostul subarbore stâng al lui y devine copilul drept al lui x. Cheile acelui subarbore sunt între x și y, deci rămân corect plasate. Trebuie actualizate atât legăturile către copii, cât și cele către părinți, inclusiv legătura fostului părinte al lui x sau rădăcina arborelui. Rotația la dreapta este simetrică. O rotație singură nu demonstrează echilibrarea: un algoritm AVL sau Red-Black decide când și unde se aplică. Exemplul izolează rotația la stânga și verifică faptul că ordinea și legăturile de întoarcere se păstrează.

### Exemplu Python

```python
class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = self.parent = None

def rotate_left(root, x):
    y = x.right
    assert y is not None
    x.right = y.left
    if y.left is not None:
        y.left.parent = x
    y.parent = x.parent
    if x.parent is None:
        root = y
    elif x is x.parent.left:
        x.parent.left = y
    else:
        x.parent.right = y
    y.left = x
    x.parent = y
    return root

def inorder(n):
    return [] if n is None else inorder(n.left) + [n.key] + inorder(n.right)

x, y, middle = Node(10), Node(30), Node(20)
x.right, y.parent = y, x
y.left, middle.parent = middle, y
before = inorder(x)
root = rotate_left(x, x)
assert inorder(root) == before == [10, 20, 30]
assert root.parent is None and root.left is x
assert x.parent is root and x.right is middle and middle.parent is x
print(inorder(root))  # [10, 20, 30]
```

### Aplicație și limite

Folosește rotații când repari local un arbore de căutare dintr-un index dinamic. Operația structurală are O(1) timp și O(1) spațiu suplimentar, presupunând acces direct la noduri și părinți. Greșeala frecventă este uitarea subarborelui transferat sau a rădăcinii noi. Metadatele precum înălțimea ori dimensiunea trebuie de asemenea recalculate separat.

## Pagina 44. Structuri de date în Python

În Python, alegerea containerului stabilește costul operațiilor înainte să scrii algoritmul propriu-zis. O listă este un tablou dinamic: accesul prin indice costă O(1), adăugarea la final este amortizat O(1), dar eliminarea primului element mută restul și costă O(n). Pentru o coadă FIFO, deque oferă operații O(1) la ambele capete. Dicționarele și mulțimile folosesc hashing și au operații uzuale în medie O(1), nu o garanție pentru orice intrare. Counter exprimă frecvențe, iar heapq menține minimul în prima poziție, fără să sorteze întreaga listă. Exemplul combină deque cu set pentru explorarea în lățime a unui graf. Marcarea unui vârf când este pus în coadă împiedică duplicarea lui. FIFO procesează mai întâi toate vârfurile aflate la distanță mică, justificând distanțele minime în număr de muchii.

### Exemplu Python

```python
from collections import deque, Counter
import heapq

# Graf neponderat; listele de vecini fixează ordinea deterministă.
graph = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}
queue = deque(["A"])
seen = {"A"}
distance = {"A": 0}
order = []
while queue:
    node = queue.popleft()  # Nu folosim list.pop(0).
    order.append(node)
    for neighbor in graph[node]:
        if neighbor not in seen:
            seen.add(neighbor)
            distance[neighbor] = distance[node] + 1
            queue.append(neighbor)
assert order == ["A", "B", "C", "D"]
assert distance["D"] == 2
levels = Counter(distance.values())
heap = [(d, name) for name, d in distance.items()]
heapq.heapify(heap)
assert heapq.heappop(heap) == (0, "A")
print(sorted(levels.items()))  # [(0, 1), (1, 2), (2, 1)]
```

### Aplicație și limite

Pentru distanțe într-o rețea neponderată, explorarea prezentată are O(V+E) timp mediu, presupunând hashing eficient, și O(V) spațiu auxiliar. Demonstrația separată cu heap adaugă O(V) timp de construire. Nu folosi heapq ca listă complet sortată și nu înlocui coada cu o listă din care elimini repetat primul element.

# Tehnici avansate de proiectare

## Pagina 45. Dynamic Programming

Programarea dinamică rezolvă o problemă prin stări care descriu subprobleme, memorând rezultatul fiecăreia în loc să repete calculele. Primul pas nu este scrierea unui tabel, ci alegerea informației suficiente pentru deciziile viitoare. Pentru numărul de moduri de a urca n trepte făcând pași de una sau două trepte, starea ways[i] numără traseele până la treapta i. Există un singur traseu gol, deci ways[0]=1. Ultimul pas vine fie de la i−1, fie de la i−2; aceste două categorii sunt disjuncte și acoperă toate traseele. Astfel obținem tranziția prin adunare, fără să numărăm același traseu de două ori. Calculăm în ordine crescătoare deoarece dependențele sunt spre indici mai mici. Același principiu susține probleme de optimizare, unde adunarea posibilităților este înlocuită de alegerea unui minim sau maxim.

### Exemplu Python

```python
def count_paths(n):
    assert isinstance(n, int) and n >= 0
    ways = [0] * (n + 1)
    ways[0] = 1  # Traseul gol.
    for i in range(1, n + 1):
        ways[i] = ways[i - 1]
        if i >= 2:
            ways[i] += ways[i - 2]
    return ways[n]

def enumerate_paths(n):
    # Control independent, potrivit numai pentru intrări mici.
    if n == 0:
        return [()]
    paths = []
    for step in (1, 2):
        if step <= n:
            paths.extend((step,) + p for p in enumerate_paths(n - step))
    return paths

for n in range(8):
    assert count_paths(n) == len(enumerate_paths(n))
assert count_paths(5) == 8
print(count_paths(5))  # 8
```

### Aplicație și limite

Modelul se aplică numărării secvențelor de pași sau de operații cu mărimi permise fixe. Tabelul folosește O(n) adunări și O(n) celule; numerele mari pot crește costul aritmetic real. Exemplul de enumerare este exponențial și servește doar verificării. O eroare obișnuită este inițializarea ways[0] cu zero, anulând toate tranzițiile.

## Pagina 46. Optimal Substructure

Substructura optimă spune că părțile relevante ale unei soluții optime sunt optime pentru subproblemele definite corect. Pentru un drum minim, dacă segmentul până la un vârf intermediar ar putea fi înlocuit cu unul mai ieftin fără alte restricții, am îmbunătăți drumul întreg: contradicție. Această înlocuire trebuie justificată; de exemplu, restricții asupra vârfurilor deja vizitate pot cere o stare mai bogată. Exemplul folosește un graf orientat aciclic, cu vârfuri deja în ordine topologică. Starea dist[v] este costul minim de la sursă la v, baza este zero la sursă și infinit în rest. Tranziția compară dist[u]+cost(u,v) cu valoarea curentă. Când procesăm u, toți predecesorii lui sunt deja rezolvați. Inducția pe această ordine arată că fiecare distanță finală este optimă, inclusiv când există muchii negative.

### Exemplu Python

```python
# Numerele vârfurilor constituie o ordine topologică.
graph = {
    0: [(1, 2), (2, 5)],
    1: [(2, -1), (3, 6)],
    2: [(3, 2)],
    3: [],
}
n = len(graph)
dist = [float("inf")] * n
parent = [None] * n
dist[0] = 0
for u in range(n):
    for v, weight in graph[u]:
        assert u < v  # Verifică ipoteza ordinii topologice.
        candidate = dist[u] + weight
        if candidate < dist[v]:
            dist[v] = candidate
            parent[v] = u

path = []
v = 3
while v is not None:
    path.append(v)
    v = parent[v]
path.reverse()
assert dist[3] == 3 and path == [0, 1, 2, 3]
print(dist[3], path)  # 3 [0, 1, 2, 3]
```

### Aplicație și limite

Folosește această recurență pentru costuri într-un flux de producție fără cicluri. Cu ordinea topologică disponibilă, calculul cere O(V+E) timp și O(V) spațiu auxiliar. Nu procesa arbitrar vârfurile: o singură trecere nu este corectă pe un graf general. Substructura optimă nu înseamnă automat că o alegere greedy este sigură.

## Pagina 47. Overlapping Subproblems

Subproblemele se suprapun când aceeași întrebare reapare în ramuri diferite ale unei descompuneri recursive. În Fibonacci, calculul lui F(n−1) cere F(n−2), pe care apelul inițial îl cere din nou separat. Arborele apelurilor este mare, dar întrebările distincte sunt doar F(0), ..., F(n). Putem privi recursia ca pe un graf al dependențelor: mai multe muchii duc spre același nod, iar memorarea îl evaluează o singură dată. Bazele sunt F(0)=0 și F(1)=1; pentru n mai mare, tranziția adună cele două valori precedente. Exemplul numără apelurile efective pentru a face repetarea vizibilă. Suprapunerea explică avantajul reutilizării, dar nu este același lucru cu substructura optimă. Într-o împărțire precum sortarea prin interclasare, subproblemele sunt în principal distincte, deci un cache al rezultatelor nu elimină același tip de muncă redundantă.

### Exemplu Python

```python
from functools import lru_cache

plain_calls = 0
cached_calls = 0

def plain(n):
    global plain_calls
    plain_calls += 1
    if n < 2:
        return n
    return plain(n - 1) + plain(n - 2)

@lru_cache(maxsize=None)
def cached(n):
    global cached_calls
    cached_calls += 1  # Corpul rulează numai la un rezultat absent.
    if n < 2:
        return n
    return cached(n - 1) + cached(n - 2)

assert plain(10) == cached(10) == 55
assert plain_calls == 177
assert cached_calls == 11
assert cached.cache_info().currsize == 11
print(plain_calls, cached_calls)  # 177 11
```

### Aplicație și limite

Numără stările distincte când estimezi un algoritm recursiv de numărare sau optimizare. Aici memorarea reduce numărul de adunări de la exponențial la O(n), cu O(n) rezultate și O(n) stivă. Aceste costuri tratează aritmetica drept constantă. Nu deduce eficiența doar din numărul stărilor: și tranzițiile din fiecare stare pot fi costisitoare.

## Pagina 48. Memoization

Memoizarea este implementarea de sus în jos a reutilizării subproblemelor: scrii o funcție recursivă, iar un cache reține rezultatul pentru fiecare combinație de argumente. La o cerere repetată, rezultatul se întoarce fără recalculare. Starea trebuie să includă tot ce influențează răspunsul, iar rezultatul nu trebuie să depindă de date globale care se schimbă. Exemplul numără drumuri într-o grilă, cu deplasări numai în jos sau la dreapta și câteva celule blocate. Starea este poziția (r,c); în afara grilei ori pe obstacol întoarcem zero, iar destinația contribuie cu un drum. Tranziția adună continuările celor două mutări. Coordonatele cresc strict, deci recursia se termină. Cache-ul evită reexplorarea aceleiași poziții atinse prin trasee diferite. Obstacolele sunt înghețate într-o închidere locală, astfel încât fiecare apel exterior are un cache independent și coerent.

### Exemplu Python

```python
from functools import lru_cache

def count_grid(rows, cols, obstacles):
    assert rows > 0 and cols > 0
    blocked = frozenset(obstacles)

    @lru_cache(maxsize=None)
    def paths(r, c):
        if r >= rows or c >= cols or (r, c) in blocked:
            return 0
        if (r, c) == (rows - 1, cols - 1):
            return 1
        # Dependențele avansează; nu există cicluri recursive.
        return paths(r + 1, c) + paths(r, c + 1)

    return paths(0, 0)

assert count_grid(3, 3, {(1, 1)}) == 2
assert count_grid(3, 3, set()) == 6
assert count_grid(1, 1, set()) == 1
assert count_grid(1, 1, {(0, 0)}) == 0
print(count_grid(3, 3, {(1, 1)}))  # 2
```

### Aplicație și limite

Memoizarea este potrivită când obstacolele fac multe stări inaccesibile. Pentru R linii și C coloane, limita este O(RC) adunări și O(RC) cache, plus O(R+C) stivă și spațiul obstacolelor; numerele mari pot costa suplimentar. Grilele foarte lungi pot depăși limita recursiei Python. Nu modifica obstacolele fără invalidarea cache-ului.

## Pagina 49. Tabulation

Tabularea calculează explicit stările în ordinea dependențelor, fără apeluri recursive. Pentru drumuri într-o grilă, dp[r][c] numără traseele de la colțul inițial până la celula curentă, folosind doar mutări în jos și la dreapta. O celulă liberă primește suma valorilor de sus și din stânga; un obstacol primește zero. Baza atribuie un singur drum celulei inițiale dacă este liberă. Parcurgerea liniilor de sus în jos și a coloanelor de la stânga la dreapta garantează că ambele dependențe sunt gata. Putem comprima tabelul într-un singur rând: înaintea actualizării, dp[c] este valoarea de sus, iar dp[c−1] a devenit deja valoarea din stânga. Acest invariant explică de ce actualizarea în loc este corectă. Economisirea memoriei pierde însă informația necesară reconstruirii directe a unui traseu complet.

### Exemplu Python

```python
def grid_paths(rows, cols, blocked):
    assert rows > 0 and cols > 0
    dp = [0] * cols
    dp[0] = 1
    for r in range(rows):
        for c in range(cols):
            if (r, c) in blocked:
                dp[c] = 0  # Nu lăsa valoarea veche să traverseze obstacolul.
            elif c > 0:
                dp[c] += dp[c - 1]
            # La c == 0, rămâne numai contribuția de sus.
    return dp[-1]

assert grid_paths(3, 3, {(1, 1)}) == 2
assert grid_paths(3, 3, set()) == 6
assert grid_paths(2, 2, {(0, 0)}) == 0
assert grid_paths(1, 4, {(0, 2)}) == 0
assert grid_paths(1, 1, set()) == 1
print(grid_paths(3, 3, set()))  # 6
```

### Aplicație și limite

Pentru o grilă dreptunghiulară procesată integral, varianta iterativă evită limita recursiei și folosește O(RC) adunări, O(C) memorie auxiliară, separat de mulțimea obstacolelor. Aritmetica pe întregi mari poate crește costul real. O greșeală tipică este inversarea parcurgerii coloanelor fără schimbarea recurenței: atunci dp[c−1] nu mai reprezintă vecinul curent din stânga.

## Pagina 50. Rod Cutting

În problema tăierii unei bare, cunoști prețul unei bucăți pentru fiecare lungime între 1 și n și vrei venitul maxim folosind întreaga bară. Presupunem lungimi întregi, bucăți repetabile și tăieri fără cost sau pierdere de material. Starea revenue[j] este cel mai bun venit pentru lungimea j, cu baza revenue[0]=0. Dacă prima bucată are lungimea i, rămâne o problemă identică de lungime j−i; candidatul este price[i]+revenue[j−i]. Comparăm toate lungimile i posibile, inclusiv j, care înseamnă să nu mai tăiem. Calculăm j crescător și memorăm alegerea câștigătoare pentru reconstrucție. Corectitudinea rezultă din enumerarea primei bucăți a oricărei soluții și din înlocuirea restului cu soluția sa optimă. Alegerea celui mai mare preț pe unitate nu este garantată: restul disponibil poate face acea decizie neavantajoasă.

### Exemplu Python

```python
def cut_rod(prices, n):
    assert 0 <= n < len(prices)
    revenue = [0] * (n + 1)
    first = [0] * (n + 1)
    for length in range(1, n + 1):
        best = float("-inf")
        for piece in range(1, length + 1):
            candidate = prices[piece] + revenue[length - piece]
            if candidate > best:
                best = candidate
                first[length] = piece
        revenue[length] = best
    pieces = []
    remaining = n
    while remaining:
        piece = first[remaining]
        pieces.append(piece)
        remaining -= piece
    return revenue[n], pieces

prices = [0, 1, 5, 8, 9]
value, pieces = cut_rod(prices, 4)
assert value == 10 and pieces == [2, 2]
assert sum(pieces) == 4
assert sum(prices[p] for p in pieces) == value
print(value, pieces)  # 10 [2, 2]
```

### Aplicație și limite

Modelul ajută la împărțirea materialelor în lungimi vandabile când nu există pierderi la tăiere. Algoritmul cere O(n²) timp și O(n) spațiu, inclusiv reconstrucția. Dacă fiecare tăiere costă sau consumă material, recurența trebuie schimbată. Nu inițializa optimul fiecărei lungimi cu zero dacă prețurile negative sunt permise și bara trebuie folosită integral.

## Pagina 51. Longest Common Subsequence

O subsecvență păstrează ordinea elementelor, dar permite eliminări între ele; nu trebuie confundată cu un subșir contiguu. LCS caută lungimea maximă a unei subsecvențe comune a două secvențe. Starea dp[i][j] descrie prefixele de lungimi i și j. Dacă unul este gol, răspunsul este zero. Când ultimele caractere coincid, putem extinde o soluție pentru prefixele fără ele: dp[i−1][j−1]+1. Altfel, cel puțin unul dintre ultimele caractere nu participă la o soluție comună, deci alegem maximul dintre dp[i−1][j] și dp[i][j−1]. Parcurgerea crescătoare a indicilor satisface dependențele. Pentru reconstrucție pornim din colțul final și urmărim deciziile înapoi. Pot exista mai multe soluții optime; alegerea consecventă între egalități produce una dintre ele, nu neapărat singura sau prima lexicografic.

### Exemplu Python

```python
def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    result = []
    i, j = m, n
    while i and j:
        if a[i - 1] == b[j - 1]:
            result.append(a[i - 1])
            i, j = i - 1, j - 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return dp[m][n], "".join(reversed(result))

length, sequence = lcs("ABCBDAB", "BDCABA")
assert (length, sequence) == (4, "BCBA")
assert lcs("", "ABC") == (0, "")
print(length, sequence)  # 4 BCBA
```

### Aplicație și limite

LCS poate identifica elemente păstrate între versiuni de text sau secvențe biologice, fără a modela toate regulile unui instrument diff. Pentru lungimi m și n, tabelul cere O(mn) timp și spațiu; reconstrucția adaugă O(m+n) timp. Dacă vrei numai lungimea, poți reduce memoria la două rânduri. Nu impune contiguitate subsecvenței.

## Pagina 52. Matrix Chain Multiplication

Înmulțirea matricilor este asociativă, dar costul intermediar depinde de parantezare. Pentru matrici compatibile cu dimensiuni p₀×p₁, p₁×p₂ și așa mai departe, înmulțirea unei matrici a×b cu una b×c cere abc înmulțiri scalare în algoritmul clasic. Starea cost[i][j] este costul minim pentru produsul matricilor de la i la j, fără schimbarea ordinii lor. O singură matrice are cost zero. Alegând ultima separare după k, combinăm două subproduse optime și adăugăm p[i]·p[k+1]·p[j+1]. Încercăm fiecare k și păstrăm minimul. Calculăm intervalele în ordine crescătoare a lungimii, fiindcă fiecare candidat folosește intervale mai scurte. Orice parantezare are o ultimă înmulțire, deci enumerarea separărilor acoperă toate posibilitățile. Exemplul găsește doar planul, fără să construiască sau să înmulțească efectiv matricile.

### Exemplu Python

```python
def matrix_chain(p):
    assert len(p) >= 2 and all(d > 0 for d in p)
    n = len(p) - 1
    cost = [[0] * n for _ in range(n)]
    split = [[None] * n for _ in range(n)]
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            cost[i][j] = float("inf")
            for k in range(i, j):
                candidate = (cost[i][k] + cost[k + 1][j]
                             + p[i] * p[k + 1] * p[j + 1])
                if candidate < cost[i][j]:
                    cost[i][j], split[i][j] = candidate, k
    def plan(i, j):
        if i == j:
            return f"A{i + 1}"
        k = split[i][j]
        return f"({plan(i, k)}{plan(k + 1, j)})"
    return cost[0][-1], plan(0, n - 1)

answer = matrix_chain([10, 100, 5, 50])
assert answer == (7500, "((A1A2)A3)")
assert matrix_chain([3, 7]) == (0, "A1")
print(answer)  # (7500, '((A1A2)A3)')
```

### Aplicație și limite

Folosește planificarea înaintea unui lanț de produse matriciale dense când costul clasic abc este un model potrivit. Pentru n matrici, optimizarea cere O(n³) timp și O(n²) spațiu; calculul numeric ulterior este separat. Nu reordona matricile: asociativitatea permite mutarea parantezelor, nu comutarea factorilor. Memoria intermediară nu este optimizată de această recurență.

## Pagina 53. Greedy Algorithms

Un algoritm greedy ia o decizie locală și nu o mai revizuiește. Avantajul este simplitatea, dar corectitudinea cere o proprietate de schimb: o soluție optimă poate fi transformată astfel încât să înceapă cu alegerea propusă, fără pierderea calității. Exemplul folosește rucsacul fracționar. Fiecare obiect are valoare și greutate pozitive, iar orice fracție poate fi luată proporțional. Sortăm după valoare pe unitatea de greutate și umplem capacitatea în această ordine. Dacă o soluție folosește material cu densitate mică în timp ce material mai valoros rămâne disponibil, schimbarea unei greutăți egale nu scade valoarea. Repetarea schimbului justifică strategia. Argumentul depinde esențial de fracționare. La rucsacul 0/1, unde un obiect este luat integral sau deloc, schimbul poate încălca fezabilitatea și aceeași regulă poate eșua.

### Exemplu Python

```python
from fractions import Fraction

def fractional_knapsack(items, capacity):
    assert capacity >= 0
    assert all(weight > 0 and value > 0 for _, value, weight in items)
    ordered = sorted(items, key=lambda x: Fraction(x[1], x[2]), reverse=True)
    total = Fraction(0)
    chosen = []
    for name, value, weight in ordered:
        if capacity == 0:
            break
        taken_weight = min(capacity, weight)
        fraction = Fraction(taken_weight, weight)
        chosen.append((name, fraction))
        total += value * fraction
        capacity -= taken_weight
    return total, chosen

items = [("A", 60, 10), ("B", 100, 20), ("C", 120, 30)]
value, chosen = fractional_knapsack(items, 50)
assert value == 240
assert chosen[-1] == ("C", Fraction(2, 3))
# Pentru varianta 0/1, A+B dă 160, dar B+C dă 220.
assert 60 + 100 < 100 + 120
print(value)  # 240
```

### Aplicație și limite

Strategia este utilă pentru alocarea unei resurse perfect divizibile, cu valoare liniară și fără costuri fixe. Sortarea a n obiecte cere O(n log n) comparații, iar listele rezultate O(n) spațiu; aritmetica exactă pe fracții are cost suplimentar dependent de biți. Nu transfera demonstrația la obiecte indivizibile sau la valori neliniare.

## Pagina 54. Activity Selection

Selecția activităților cere cel mai mare număr de intervale care nu se suprapun pe aceeași resursă. Presupunem intervale de durată pozitivă, fără ponderi, cu convenția [start, finish): o activitate poate începe exact când alta se termină. Sortăm după terminare și alegem prima activitate compatibilă cu ultima selectată. De ce nu după început sau durată? Activitatea care se termină cel mai devreme lasă cel puțin la fel de mult loc pentru viitor ca prima activitate din orice soluție optimă. O putem înlocui pe aceasta fără să stricăm compatibilitatea celor rămase. După alegere, problema rămasă are aceeași formă, deci repetăm argumentul. Exemplul compară răspunsul greedy cu o enumerare exhaustivă mică. Această verificare oferă un control practic, dar demonstrația prin schimb este cea care justifică algoritmul pentru orice intrare admisă.

### Exemplu Python

```python
from itertools import combinations

def select_activities(activities):
    result = []
    last_finish = float("-inf")
    for start, finish in sorted(activities, key=lambda x: (x[1], x[0])):
        assert start < finish
        if start >= last_finish:
            result.append((start, finish))
            last_finish = finish
    return result

def compatible(group):
    ordered = sorted(group)
    return all(a[1] <= b[0] for a, b in zip(ordered, ordered[1:]))

activities = [(0, 6), (1, 2), (2, 4), (4, 7), (6, 8), (7, 9)]
chosen = select_activities(activities)
best = max(len(group)
           for size in range(len(activities) + 1)
           for group in combinations(activities, size)
           if compatible(group))
assert len(chosen) == best == 4
assert chosen == [(1, 2), (2, 4), (4, 7), (7, 9)]
print(chosen)  # [(1, 2), (2, 4), (4, 7), (7, 9)]
```

### Aplicație și limite

Pentru programarea cât mai multor întâlniri într-o sală, selecția cere O(n log n) timp și O(n) spațiu în implementarea cu sortare; parcurgerea singură este O(n). Verificarea exhaustivă din exemplu este exponențială și destinată doar datelor mici. Dacă întâlnirile au profituri diferite, maximizarea numărului nu maximizează profitul; ai nevoie de alt model.

## Pagina 55. Huffman Coding

Codarea Huffman atribuie simbolurilor coduri binare de lungimi diferite, minimizând suma frecvență × lungime dintre codurile prefix binare pentru frecvențele date. Un cod prefix nu este începutul altui cod, deci un flux poate fi decodat fără separatori între simboluri. Modelul este un arbore: simbolurile sunt frunze, iar muchiile spre stânga și dreapta adaugă biții 0 și 1. Construim arborele de jos în sus, unind repetat cele două frecvențe minime și reinserând suma într-un min-heap. Există un arbore optim în care două simboluri cu frecvențe minime sunt frunze surori la adâncime maximă; contractarea lor reduce problema și justifică alegerea greedy. Exemplul folosește un contor pentru departajarea frecvențelor egale și tratează separat alfabetul cu un singur simbol. Codurile exacte pot varia la egalități, fără să se schimbe costul optim.

### Exemplu Python

```python
from collections import Counter
from itertools import count
import heapq

def huffman(text):
    assert text
    serial = count()
    heap = [(freq, next(serial), char) for char, freq in sorted(Counter(text).items())]
    heapq.heapify(heap)
    while len(heap) > 1:
        fa, _, a = heapq.heappop(heap)
        fb, _, b = heapq.heappop(heap)
        heapq.heappush(heap, (fa + fb, next(serial), (a, b)))
    codes = {}
    def visit(node, prefix):
        if isinstance(node, str):
            codes[node] = prefix or "0"
        else:
            visit(node[0], prefix + "0")
            visit(node[1], prefix + "1")
    visit(heap[0][2], "")
    return codes

text = "aaaaabbc"
codes = huffman(text)
assert all(not b.startswith(a) for x, a in codes.items()
           for y, b in codes.items() if x != y)
bits = "".join(codes[c] for c in text)
inverse = {v: k for k, v in codes.items()}
decoded, prefix = [], ""
for bit in bits:
    prefix += bit
    if prefix in inverse:
        decoded.append(inverse[prefix])
        prefix = ""
assert "".join(decoded) == text and prefix == ""
assert len(bits) == 11 and huffman("aaa") == {"a": "0"}
print(len(bits))  # 11; codul fix cu 2 biți ar folosi 16 biți.
```

### Aplicație și limite

Huffman este util când simbolurile au frecvențe inegale și distribui și dicționarul de decodare. Pentru N caractere și k simboluri, frecvențele și heap-ul cer O(N+k log k) timp. Exemplul mai materializează coduri cu lungime totală L, necesitând O(L) timp și spațiu suplimentar; arborele are O(k) noduri. Nu ignora antetul: mesajele scurte pot crește după compresie.

## Pagina 56. Când Greedy nu funcționează

O strategie greedy poate părea convingătoare și totuși să rateze optimul. Pentru monede cu valori 1, 3 și 4, alegerea repetată a celei mai mari monede admise produce 4+1+1 pentru suma 6. Soluția 3+3 folosește mai puține monede. Contraexemplul arată că optimizarea deciziei imediate nu garantează un rest convenabil. Programarea dinamică păstrează toate alternativele relevante: dp[s] este numărul minim de monede pentru suma s. Baza este dp[0]=0, iar o sumă încă imposibilă are valoarea infinit. Pentru fiecare monedă c≤s comparăm 1+dp[s−c]. Calculăm s crescător, deoarece valorile monedelor sunt strict pozitive. Orice soluție are o ultimă monedă; enumerarea acesteia și optimalitatea restului justifică recurența. Exemplul reconstruiește și monedele, presupunând disponibilitate nelimitată pentru fiecare valoare.

### Exemplu Python

```python
def greedy(coins, amount):
    result = []
    for coin in sorted(coins, reverse=True):
        while amount >= coin:
            amount -= coin
            result.append(coin)
    return result if amount == 0 else None

def minimum_coins(coins, amount):
    assert amount >= 0 and all(c > 0 for c in coins)
    dp = [0] + [float("inf")] * amount
    last = [None] * (amount + 1)
    for s in range(1, amount + 1):
        for coin in coins:
            if coin <= s and dp[s - coin] + 1 < dp[s]:
                dp[s], last[s] = dp[s - coin] + 1, coin
    if dp[amount] == float("inf"):
        return None
    result = []
    while amount:
        coin = last[amount]
        result.append(coin)
        amount -= coin
    return result

assert greedy([1, 3, 4], 6) == [4, 1, 1]
assert minimum_coins([1, 3, 4], 6) == [3, 3]
assert minimum_coins([3, 4], 2) is None
print(minimum_coins([1, 3, 4], 6))  # [3, 3]
```

### Aplicație și limite

Pentru puncte de recompensă sau monede nenormate, DP găsește minimul în O(Sk) timp și O(S) spațiu, unde S este suma și k numărul valorilor. Costul este pseudo-polinomial: depinde de valoarea sumei, nu doar de numărul biților săi. Nu generaliza succesul greedy pe câteva sume; disponibilitatea limitată cere o stare diferită.

## Pagina 57. Amortized Analysis

Analiza amortizată măsoară costul total al unei secvențe de operații și îl distribuie între ele. Nu este o medie probabilistică: garanția trebuie să țină pentru orice secvență admisă. Într-un tablou dinamic, o inserare obișnuită scrie un element, dar când capacitatea se umple trebuie alocat un tablou mai mare și copiate elementele existente. Dacă dublăm capacitatea, costurile copierilor sunt 1, 2, 4, 8 și așa mai departe. Suma lor pentru n inserări este mai mică decât 2n, deci împreună cu scrierile obținem O(n) cost total și O(1) cost amortizat pe inserare. O inserare individuală rămâne O(n). Exemplul simulează explicit capacitatea și numără mutările; nu pretinde că reproduce politica exactă a listelor Python. Creșterea capacității cu o singură poziție ar genera în schimb un total pătratic de copieri.

### Exemplu Python

```python
class DoublingArray:
    def __init__(self):
        self.storage = [None]
        self.size = 0
        self.moves = 0
        self.costs = []

    def append(self, value):
        cost = 1  # Scrierea elementului nou.
        if self.size == len(self.storage):
            larger = [None] * (2 * len(self.storage))
            for i in range(self.size):
                larger[i] = self.storage[i]
            cost += self.size
            self.storage = larger
        self.storage[self.size] = value
        self.size += 1
        self.moves += cost
        self.costs.append(cost)

array = DoublingArray()
for i in range(17):
    array.append(i)
assert array.storage[:array.size] == list(range(17))
assert array.moves == 48  # 17 scrieri + 1+2+4+8+16 copieri.
assert array.moves < 3 * array.size
assert array.costs[-1] == 17
print(array.moves, max(array.costs))  # 48 17
```

### Aplicație și limite

Analiza explică de ce adăugările la final sunt eficiente în loturi, dar nu garantează latență constantă fiecărei inserări. Modelul are O(n) timp total pentru n adăugări și O(n) spațiu, inclusiv memoria temporară a redimensionării; și inițializarea tabloului nou se însumează liniar. Nu numi acest cost „așteptat”: nu există ipoteză aleatoare.

# Structuri de date avansate

## Pagina 58. Augmenting Data Structures

Augmentarea adaugă informație unei structuri existente pentru a susține interogări noi, fără să schimbe regulile de bază. Într-un arbore de căutare, putem stoca size[x], numărul nodurilor din subarborele cu rădăcina x. Pentru un nod absent dimensiunea este zero, iar pentru un nod real este 1+size[left]+size[right]. Această formulă locală permite actualizarea după inserări, ștergeri și rotații. La o rotație, vechiul părinte trebuie recalculat înaintea noului părinte, deoarece al doilea depinde de primul. Celelalte subarbori nu își schimbă conținutul, iar subarborele rotit păstrează aceeași dimensiune totală. Exemplul prezintă doar rotația unei rădăcini augmentate, fără legături către părinți sau algoritm complet de echilibrare. Corectitudinea metadatelor este verificată independent prin numărarea reală a nodurilor, nu prin citirea dimensiunilor deja stocate.

### Exemplu Python

```python
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right
        self.size = 1 + size(left) + size(right)

def size(node):
    return 0 if node is None else node.size

def refresh(node):
    node.size = 1 + size(node.left) + size(node.right)

def rotate_left(x):
    # Numai rotația rădăcinii unui subarbore; apelantul îl reatașează.
    y = x.right
    assert y is not None
    x.right = y.left
    y.left = x
    refresh(x)  # Ordinea contează!
    refresh(y)
    return y

def check(node, low=float("-inf"), high=float("inf")):
    if node is None:
        return 0
    assert low < node.key < high
    actual = 1 + check(node.left, low, node.key) + check(node.right, node.key, high)
    assert node.size == actual
    return actual

root = Node(10, Node(5), Node(30, Node(20), Node(40)))
root = rotate_left(root)
assert check(root) == 5
assert root.key == 30 and root.left.size == 3
print(root.size, root.left.size)  # 5 3
```

### Aplicație și limite

Dimensiunile susțin ulterior selectarea după rang într-un clasament. Rotația și repararea locală costă O(1) timp și spațiu; validatorul costă O(n) timp și O(h) stivă. Într-un arbore echilibrat complet, propagarea metadatelor pe un drum costă O(log n). Nu păstra dimensiuni vechi după rotații și nu considera exemplul un arbore autoechilibrat.

## Pagina 59. Order-Statistic Trees

Un arbore de statistici de ordine răspunde la două întrebări: ce cheie ocupă poziția k în ordinea sortată și câte chei preced o cheie dată? Stocăm în fiecare nod dimensiunea subarborelui său. Folosim ranguri de la unu și chei distincte. Dacă subarborele stâng are l noduri, rădăcina are poziția l+1. Pentru select(k), coborâm la stânga când k≤l, returnăm rădăcina când k=l+1, iar la dreapta căutăm poziția k−l−1. Pentru rang, adunăm dimensiunea stângă și rădăcina ori de câte ori coborâm la dreapta. Invariantul este că eliminăm doar chei despre care știm sigur că preced sau urmează ținta. Exemplul construiește static un arbore echilibrat și implementează interogările; nu oferă actualizări dinamice. Garanția logaritmică la actualizări necesită separat echilibrare și întreținerea dimensiunilor.

### Exemplu Python

```python
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right
        self.size = 1 + size(left) + size(right)

def size(node):
    return 0 if node is None else node.size

def build(keys, lo, hi):
    if lo >= hi:
        return None
    mid = (lo + hi) // 2
    return Node(keys[mid], build(keys, lo, mid), build(keys, mid + 1, hi))

def select(node, k):
    assert 1 <= k <= size(node)
    while node:
        position = size(node.left) + 1
        if k == position:
            return node.key
        if k < position:
            node = node.left
        else:
            k -= position
            node = node.right

def rank(node, key):
    before = 0
    while node:
        if key == node.key:
            return before + size(node.left) + 1
        if key < node.key:
            node = node.left
        else:
            before += size(node.left) + 1
            node = node.right
    raise KeyError(key)

keys = [10, 20, 30, 40, 50, 60, 70]
root = build(keys, 0, len(keys))
assert [select(root, k) for k in range(1, 8)] == keys
assert all(rank(root, key) == k for k, key in enumerate(keys, 1))
print(select(root, 4), rank(root, 60))  # 40 6
```

### Aplicație și limite

Pentru un clasament static, construirea exemplului din n chei sortate costă O(n) timp și O(n) spațiu. Selectarea și rangul cer O(log n) timp și O(1) spațiu auxiliar. La clasamente dinamice, menține echilibrul și metadatele după fiecare schimbare. Duplicatele necesită o convenție explicită, de exemplu multiplicități; altfel rangul devine ambiguu.

## Pagina 60. Interval Trees

Un arbore de intervale caută rapid un interval care se suprapune cu o interogare. Folosim intervale închise [low, high], deci atingerea într-un capăt contează ca suprapunere: a.low≤b.high și b.low≤a.high. Nodurile respectă ordinea după capătul stâng și stochează max_high, cel mai mare capăt drept din întregul subarbore. Dacă intervalul curent nu se suprapune și subarborele stâng are max_high mai mic decât începutul interogării, îl putem exclude complet. Altfel coborâm la stânga. Dacă acolo nu există suprapunere, un interval care justifică maximul începe după finalul interogării; ordinea cheilor exclude atunci și ramura dreaptă. Astfel căutarea poate urmări un singur drum. Exemplul construiește static o structură echilibrată și verifică rezultatele prin scanare. Pentru actualizări dinamice sunt necesare echilibrare și recalcularea maximelor, inclusiv după rotații.

### Exemplu Python

```python
class Node:
    def __init__(self, interval, left=None, right=None):
        self.interval, self.left, self.right = interval, left, right
        self.max_high = max(interval[1],
                            left.max_high if left else float("-inf"),
                            right.max_high if right else float("-inf"))

def build(intervals, lo, hi):
    if lo >= hi:
        return None
    mid = (lo + hi) // 2
    return Node(intervals[mid], build(intervals, lo, mid),
                build(intervals, mid + 1, hi))

def overlaps(a, b):
    return a[0] <= b[1] and b[0] <= a[1]

def find_overlap(node, query):
    assert query[0] <= query[1]
    while node:
        if overlaps(node.interval, query):
            return node.interval
        if node.left and node.left.max_high >= query[0]:
            node = node.left
        else:
            node = node.right
    return None

intervals = sorted([(5, 8), (9, 11), (10, 13), (16, 21), (25, 30)])
root = build(intervals, 0, len(intervals))
for low in range(33):
    for high in range(low, 33):
        query = (low, high)
        found = find_overlap(root, query)
        assert (found is not None) == any(overlaps(x, query) for x in intervals)
        assert found is None or overlaps(found, query)
assert find_overlap(root, (13, 13)) == (10, 13)
assert find_overlap(root, (22, 24)) is None
print(find_overlap(root, (13, 13)))  # (10, 13)
```

### Aplicație și limite

Pentru detectarea unui conflict între rezervări, construirea statică după sortare cere O(n log n) timp și O(n) spațiu, iar o căutare O(log n) timp și O(1) spațiu auxiliar. Exemplul nu raportează toate conflictele. Dacă rezervările sunt semiînchise, schimbă atât testul suprapunerii, cât și comparația de pruning: egalitatea capetelor nu mai indică un conflict.

## Pagina 61. B-Trees

Când un index nu încape în memoria rapidă, problema nu mai este doar câte comparații facem, ci câte blocuri trebuie citite. Un B-tree grupează mai multe chei sortate într-un nod, asemenea unui indicator cu mai multe direcții. Între două chei consecutive se află un interval de valori, iar copilul corespunzător conține numai acel interval. Căutarea compară cheia dorită cu separatorii nodului: dacă o găsește, se oprește; altfel coboară în singurul copil posibil. Invarianta intervalelor garantează că niciun alt copil nu poate conține rezultatul. Toate frunzele au aceeași adâncime, iar nodurile au limite de ocupare, deci arborele rămâne scund. Pentru grad minim t, un nod ne-rădăcină are între t−1 și 2t−1 chei. Exemplul construiește un arbore valid cu t=2 și ilustrează exclusiv căutarea multi-cale; inserarea cu divizarea nodurilor nu este implementată.

### Exemplu Python

```python
from bisect import bisect_left

# Fiecare nod este (chei sortate, copii); frunzele nu au copii.
root = ([20, 40], [([5, 10], []), ([25, 30], []), ([50, 60], [])])

def search(node, target):
    keys, children = node
    # Prima cheie >= target delimitează și copilul potrivit.
    i = bisect_left(keys, target)
    if i < len(keys) and keys[i] == target:
        return True
    if not children:
        return False
    return search(children[i], target)

# Rădăcina are trei copii; fiecare frunză respectă intervalul său.
assert len(root[1]) == len(root[0]) + 1
assert all(1 <= len(child[0]) <= 3 for child in root[1])
assert all(not child[1] for child in root[1])
assert search(root, 30)
assert search(root, 20)
assert not search(root, 35)
print([search(root, x) for x in (30, 35, 60)])
# Ieșire așteptată: [True, False, True]
```

### Aplicație și limite

Folosește ideea pentru a înțelege indexurile bazelor de date, presupunând chei ordonabile și noduri stocate în blocuri. Nu confunda căutarea demonstrată cu o implementare completă de B-tree. Cu grad t și n chei, căutarea necesită O(1+log_t n) citiri de noduri; comparațiile binare totalizează O(log n). Recursia ocupă O(1+log_t n) spațiu auxiliar, iar arborele O(n).

## Pagina 62. Costul accesului la memorie

Două programe cu același număr de operații pot avea durate diferite dacă unul accesează repetat date apropiate, iar celălalt sare între regiuni îndepărtate. Memoria se transferă pe blocuri, nu neapărat câte un element. Modelul mental este o masă mică de lucru: când aduci o cutie, merită să folosești mai multe obiecte din ea înainte să o înlocuiești. Localitatea spațială înseamnă acces la vecini; localitatea temporală înseamnă reutilizare rapidă. Exemplul simulează explicit un cache cu un singur bloc pentru o matrice liniarizată pe rânduri. Parcurgerea pe coloane produce aceleași valori și aceeași sumă, dar schimbă mai des blocul activ. Numărarea este corectă deoarece fiecare acces compară indicele blocului cerut cu cel rezident și taxează exact înlocuirile. Este un model pedagogic determinist, nu o măsurătoare a cache-ului procesorului sau a organizării interne a listelor Python.

### Exemplu Python

```python
rows, cols, block_size = 4, 4, 4
values = list(range(rows * cols))

def simulate(order):
    resident = None
    misses = 0
    total = 0
    for index in order:
        block = index // block_size
        # Un bloc nou îl înlocuiește pe cel rezident.
        if block != resident:
            misses += 1
            resident = block
        total += values[index]
    return total, misses

by_row = [r * cols + c for r in range(rows) for c in range(cols)]
by_col = [r * cols + c for c in range(cols) for r in range(rows)]
a, b = simulate(by_row), simulate(by_col)
assert a == (120, 4)
assert b == (120, 16)
print(a, b)
# Ieșire așteptată: (120, 4) (120, 16)
```

### Aplicație și limite

Localitatea contează la prelucrarea imaginilor și a tabelelor mari. Presupunem aici stocare liniară pe rânduri și un singur bloc în cache; hardware-ul real este mai complex. Greșeala obișnuită este deducerea timpului real doar din această simulare. Pentru R×C elemente, ambele parcurgeri au timp O(RC); exemplul materializează ordinele în spațiu O(RC), iar simulatorul folosește O(1) spațiu auxiliar.

## Pagina 63. Disjoint Sets

Să presupunem că primim succesiv legături între persoane și vrem să știm dacă două persoane aparțin deja aceluiași grup. Nu avem nevoie de lista tuturor drumurilor, ci de o partiționare în mulțimi disjuncte. Fiecare element primește inițial propria mulțime. O pădure de arbori reprezintă grupurile: rădăcina este reprezentantul, iar fiecare nod indică un părinte. Operația find urcă până la un nod care este propriul părinte. Operația union leagă două rădăcini diferite și unește grupurile. Corectitudinea vine din invariantă: două elemente au aceeași rădăcină exact când aparțin aceleiași componente construite din legăturile procesate. Legarea rădăcinilor păstrează fiecare grup vechi întreg și adaugă numai conexiunea cerută. Exemplul folosește intenționat varianta simplă, fără echilibrare sau comprimare, pentru a face vizibil mecanismul. Reprezentantul este o etichetă internă, nu neapărat cel mai mic element al grupului.

### Exemplu Python

```python
class DisjointSets:
    def __init__(self, n):
        self.parent = list(range(n))

    def find(self, x):
        # Urmărim părinții până la reprezentant.
        while self.parent[x] != x:
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False  # Grupurile erau deja unite.
        self.parent[rb] = ra
        return True

groups = DisjointSets(5)
assert groups.union(0, 1)
assert groups.union(2, 3)
assert groups.find(0) != groups.find(2)
assert groups.union(1, 3)
assert not groups.union(0, 2)
assert groups.find(4) != groups.find(0)
print(groups.find(0) == groups.find(3))
# Ieșire așteptată: True
```

### Aplicație și limite

Aplică structura la conectivitate incrementală în rețele neorientate, când adaugi legături și întrebi dacă două noduri sunt conectate. Nu o folosi direct pentru ștergeri de muchii sau accesibilitate orientată. În varianta simplă, un arbore poate deveni lanț: find și union au timp O(n) în cazul defavorabil, inițializarea O(n), iar memoria părinților O(n).

## Pagina 64. Path Compression și Union by Rank

Varianta simplă a mulțimilor disjuncte poate forma lanțuri lungi. Două reguli locale reduc costul operațiilor repetate. Union by rank atașează rădăcina cu rang mai mic sub cea cu rang mai mare; la egalitate alege una și îi crește rangul cu unu. Rangul este o limită pentru înălțime, nu dimensiunea mulțimii. Path compression scurtează traseul după find: toate nodurile vizitate ajung să indice direct rădăcina găsită. Modelul mental este refacerea indicatoarelor după prima călătorie lungă. Comprimarea nu mută elemente între mulțimi, fiindcă noul părinte era deja strămoșul lor; unirea continuă să lege numai rădăcini. De aceea ambele optimizări păstrează reprezentarea corectă a partiției. După comprimare, rangul nu se recalculează ca înălțime exactă. Combinația oferă un cost amortizat extrem de mic, exprimat prin inversa funcției Ackermann, fără să promită timp constant pentru fiecare apel izolat.

### Exemplu Python

```python
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x):
        root = x
        while self.parent[root] != root:
            root = self.parent[root]
        # A doua trecere comprimă toate legăturile traseului.
        while self.parent[x] != x:
            old_parent = self.parent[x]
            self.parent[x] = root
            x = old_parent
        return root

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.rank[a] < self.rank[b]:
            a, b = b, a
        self.parent[b] = a
        if self.rank[a] == self.rank[b]:
            self.rank[a] += 1
        return True

dsu = DSU(4)
for a, b in [(0, 1), (2, 3), (0, 2)]:
    assert dsu.union(a, b)
assert dsu.find(3) == dsu.find(0)
assert dsu.parent[3] == dsu.find(0)
assert not dsu.union(1, 3)
print(dsu.rank[dsu.find(0)])
# Ieșire așteptată: 2
```

### Aplicație și limite

Folosește aceste optimizări în Kruskal sau pentru multe întrebări de conectivitate după uniri. Presupunem elemente numerotate de la 0 la n−1 și numai operații de unire, nu separare. Nu incrementa rangul la fiecare union. După inițializare O(n), m operații costă O(m α(n)) amortizat; memoria este O(n), iar find iterativ folosește O(1) spațiu auxiliar.

## Pagina 65. Alegerea structurii potrivite

Alegerea structurii începe cu operațiile cerute, nu cu numele celei mai sofisticate structuri cunoscute. Dacă procesăm cereri în ordinea sosirii și vrem să respingem duplicatele încă în așteptare, avem două întrebări diferite: care cerere urmează și dacă un identificator este deja prezent? O coadă răspunde primei întrebări, iar o mulțime răspunde celei de-a doua. Modelul mental este un ghișeu cu un registru al persoanelor aflate la rând. Menținem invarianta că mulțimea conține exact identificatorii din coadă. La sosire adăugăm identificatorul în ambele structuri numai dacă lipsește; la procesare îl eliminăm din ambele. Această sincronizare garantează ordinea FIFO și absența duplicatelor simultane. După procesare, același identificator poate intra din nou, conform cerinței. O singură listă ar fi mai simplă aparent, dar verificarea apartenenței și eliminarea din față ar necesita deplasări sau scanări repetate.

### Exemplu Python

```python
from collections import deque

queue = deque()
pending = set()

def submit(job):
    if job in pending:
        return False
    queue.append(job)
    pending.add(job)
    return True

def process():
    if not queue:
        return None
    job = queue.popleft()  # FIFO fără mutarea tuturor elementelor.
    pending.remove(job)   # Menținem registrul sincronizat.
    return job

assert submit("raport")
assert submit("factura")
assert not submit("raport")
first = process()
assert first == "raport"
assert submit("raport")  # Acum nu mai era în așteptare.
assert list(queue) == ["factura", "raport"]
assert set(queue) == pending
print(first, list(queue))
# Ieșire așteptată: raport ['factura', 'raport']
```

### Aplicație și limite

Combinația este utilă într-o coadă locală de sarcini cu identificatori hashabili și acces secvențial. Nu presupune că oferă automat siguranță între fire de execuție. Greșeala frecventă este uitarea eliminării din mulțime la procesare. Operațiile au timp mediu O(1) cu hashing și spațiu total O(k) pentru k cereri; coliziunile nefavorabile pot degrada operațiile mulțimii la O(k).

# Algoritmi pe grafuri

## Pagina 66. Ce este un graf?

Un graf descrie obiecte și relațiile dintre ele. Vârfurile pot fi stații, iar muchiile legături directe. Prima decizie este dacă relația are direcție: un drum cu sens unic devine arc orientat, pe când o legătură neorientată poate fi parcursă în ambele sensuri. A doua decizie este dacă muchiile au costuri. Fără ponderi, numărăm pașii; cu ponderi, însumăm costurile, care pot exprima timp sau distanță. Lista de adiacență stochează vecinii fiecărui vârf și este naturală când există puține legături. Matricea de adiacență rezervă o celulă pentru fiecare pereche și permite verificarea directă a unei relații. Exemplul construiește un graf simplu neorientat și include un vârf izolat. Adăugarea ambelor sensuri este mecanismul care reprezintă aceeași muchie la fiecare capăt. Astfel, suma gradelor este de două ori numărul muchiilor, deoarece fiecare legătură este numărată exact la cele două extremități.

### Exemplu Python

```python
vertices = ["A", "B", "C", "D", "E"]
edges = [("A", "B"), ("A", "C"), ("B", "D")]
adj = {v: [] for v in vertices}  # Păstrăm și vârfurile izolate.
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)  # Obligatoriu pentru o muchie neorientată.

# Aceleași relații reprezentate printr-o matrice booleană.
index = {v: i for i, v in enumerate(vertices)}
matrix = [[False] * len(vertices) for _ in vertices]
for u in vertices:
    for v in adj[u]:
        matrix[index[u]][index[v]] = True

assert adj["E"] == []
assert sum(map(len, adj.values())) == 2 * len(edges)
assert matrix[index["B"]][index["A"]]
assert not matrix[index["A"]][index["D"]]
print([len(adj[v]) for v in vertices])
# Ieșire așteptată: [2, 2, 1, 1, 0]
```

### Aplicație și limite

Modelează astfel hărți sau relații între entități, precizând dinainte orientarea, ponderile și dacă accepți muchii multiple. Nu confunda absența unei muchii cu o pondere zero. Pentru V vârfuri și E muchii, listele ocupă O(V+E) spațiu și se construiesc în O(V+E); matricea din exemplu cere O(V²+E) timp de construire și O(V²) spațiu.

## Pagina 67. Breadth-First Search

Cum găsim numărul minim de legături dintre un punct de plecare și celelalte vârfuri? Breadth-First Search explorează graful în straturi: întâi sursa, apoi vecinii aflați la un pas, apoi cei aflați la doi pași. O coadă FIFO păstrează această ordine. Când descoperim un vecin nou, îi atribuim distanța vârfului curent plus unu, îi memorăm părintele și îl introducem în coadă. Marcarea se face atunci, nu la extragere, pentru a evita introduceri repetate. Corectitudinea se bazează pe faptul că toate vârfurile de la distanța d sunt extrase înaintea celor de la distanța d+1. Dacă ar exista un drum mai scurt spre vecin, predecesorul său de pe acel drum ar fi fost procesat deja. Părinții permit reconstruirea unui drum minim, nu neapărat a singurului. BFS minimizează numărul de muchii în grafuri neponderate; costuri diferite pe muchii cer alt algoritm.

### Exemplu Python

```python
from collections import deque

graph = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"],
         "D": ["F"], "E": ["F"], "F": [], "X": []}
source = "A"
distance = {source: 0}
parent = {source: None}
queue = deque([source])
while queue:
    u = queue.popleft()
    for v in graph[u]:
        if v not in distance:  # Marcăm chiar la descoperire.
            distance[v] = distance[u] + 1
            parent[v] = u
            queue.append(v)

path = []
current = "F"
while current is not None:
    path.append(current)
    current = parent[current]
path.reverse()
assert path == ["A", "B", "D", "F"]
assert distance["F"] == 3
assert "X" not in distance  # Inaccesibil, nu la distanța zero.
print(path, distance["F"])
# Ieșire așteptată: ['A', 'B', 'D', 'F'] 3
```

### Aplicație și limite

BFS este potrivit pentru numărul minim de transferuri sau mutări când fiecare pas are același cost. Presupunem liste de adiacență și o sursă existentă. Greșeala clasică este folosirea lui pe muchii cu costuri diferite. Parcurgerea are timp O(V+E) și spațiu auxiliar O(V); vârfurile inaccesibile rămân nemarcate, iar alegerea vecinilor poate schimba drumul returnat, nu distanța.

## Pagina 68. Depth-First Search

Depth-First Search răspunde unei alte nevoi: explorarea sistematică a tuturor posibilităților accesibile, continuând cât mai adânc înainte de întoarcere. Modelul mental este un explorator care urmează un coridor până la capăt și apoi revine la ultima intersecție neterminată. La intrarea într-un vârf îl marcăm, iar pentru fiecare vecin încă nevizitat lansăm aceeași procedură. Marcajul împiedică buclele infinite și vizitările repetate. Corectitudinea explorării rezultă din faptul că fiecare muchie care pleacă dintr-un vârf vizitat este examinată; un vârf accesibil rămas nevizitat ar avea pe un drum către el o primă muchie spre un nod nevizitat, contradicție. Pentru întregul graf, pornim o nouă căutare din fiecare nod încă nevizitat. Exemplul este orientat și arată atât ordinea intrării, cât și ordinea terminării. DFS nu garantează drumuri minime. În grafuri neorientate, interpretarea unei muchii către părinte cere atenție suplimentară, mai ales la detectarea ciclurilor.

### Exemplu Python

```python
graph = {"A": ["B", "C"], "B": ["D"], "C": ["D"],
         "D": [], "E": ["F"], "F": []}
seen = set()
entry, finish = [], []
parent = {}

def dfs(u):
    seen.add(u)  # Marcarea precedă orice apel către vecini.
    entry.append(u)
    for v in graph[u]:
        if v not in seen:
            parent[v] = u
            dfs(v)
    finish.append(u)  # Toți descendenții sunt acum terminați.

for root in graph:
    if root not in seen:
        parent[root] = None
        dfs(root)

assert seen == set(graph)
assert parent["D"] == "B"
assert entry == ["A", "B", "D", "C", "E", "F"]
assert finish == ["D", "B", "C", "A", "F", "E"]
print(finish)
# Ieșire așteptată: ['D', 'B', 'C', 'A', 'F', 'E']
```

### Aplicație și limite

Folosește DFS pentru explorarea dependențelor, componente și algoritmi bazați pe ordinea terminării. Presupunem că toate destinațiile apar ca chei în graf. Nu interpreta arborele DFS drept arbore al drumurilor minime. Cu liste de adiacență, timpul este O(V+E), spațiul auxiliar O(V). Exemplul recursiv este pentru grafuri mici; lanțurile lungi pot depăși limita de recursie Python și cer o stivă explicită.

## Pagina 69. Proprietățile DFS

DFS produce mai mult decât o ordine de vizitare: momentele intrării și ieșirii descriu relațiile de ascendență. La intrarea într-un vârf îl colorăm gri; la terminare devine negru. Un nod alb nu a fost descoperit. Intervalele dintre intrare și ieșire sunt fie disjuncte, fie incluse unul în altul, deoarece apelurile recursive se închid în ordine inversă deschiderii lor. Un descendent se află astfel în interiorul intervalului strămoșului. Într-un graf orientat, o muchie către un nod gri revine la un strămoș încă activ și dovedește un ciclu: drumul din arbore până la nodul curent, urmat de acea muchie, închide circuitul. O muchie către un nod negru nu dovedește singură un ciclu. Exemplul verifică timpii și identifică o muchie de întoarcere. Pentru grafuri neorientate simple trebuie ignorată muchia inversă spre părinte; la muchii paralele este necesară identificarea muchiei, nu doar a părintelui.

### Exemplu Python

```python
graph = {"A": ["B"], "B": ["C"], "C": ["A"], "D": []}
color = {u: "white" for u in graph}
start, end, back_edges = {}, {}, []
clock = 0

def visit(u):
    global clock
    color[u] = "gray"
    clock += 1
    start[u] = clock
    for v in graph[u]:
        if color[v] == "white":
            visit(v)
        elif color[v] == "gray":
            back_edges.append((u, v))  # Strămoș încă activ.
    color[u] = "black"
    clock += 1
    end[u] = clock

for u in graph:
    if color[u] == "white":
        visit(u)
assert start["A"] < start["B"] < end["B"] < end["A"]
assert end["A"] < start["D"]  # Arbori separați, intervale disjuncte.
assert back_edges == [("C", "A")]
print(back_edges)
# Ieșire așteptată: [('C', 'A')]
```

### Aplicație și limite

Timpii DFS ajută la verificarea ascendenței, detectarea ciclurilor și pregătirea sortării topologice. Presupunem aici un graf orientat finit. Nu declara ciclu pentru orice vecin deja vizitat: culoarea gri este esențială. Calculul tuturor timpilor și clasificarea de mai sus au timp O(V+E), spațiu auxiliar O(V); lista muchiilor de întoarcere poate adăuga O(E) spațiu. Recursia este limitată practic de Python.

## Pagina 70. Topological Sort

Cum ordonăm sarcini când o sarcină trebuie terminată înaintea alteia? Reprezentăm cerința „u înainte de v” prin arcul u→v. O ordine topologică pune fiecare sursă înaintea destinației sale. Algoritmul lui Kahn numără gradele de intrare și pornește cu toate nodurile fără predecesori. Extrage un asemenea nod, îl adaugă rezultatului și elimină conceptual arcele sale, micșorând gradele vecinilor. Invarianta este că gradul curent numără exact predecesorii neprocesați. Prin urmare, orice nod introdus în rezultat are deja toate condițiile satisfăcute. Într-un graf orientat aciclic există întotdeauna un nod cu grad de intrare zero în partea rămasă; altfel urmărirea predecesorilor ar produce un ciclu. Dacă procesăm mai puține noduri decât există în graf, un ciclu împiedică ordonarea completă. Ordinea nu este neapărat unică: sarcinile independente pot fi permutate. Exemplul testează atât un plan valid, cât și refuzul explicit al unui ciclu.

### Exemplu Python

```python
from collections import deque

def topological(graph):
    degree = {u: 0 for u in graph}
    for u in graph:
        for v in graph[u]:
            degree[v] += 1
    ready = deque(u for u in graph if degree[u] == 0)
    order = []
    while ready:
        u = ready.popleft()
        order.append(u)
        for v in graph[u]:
            degree[v] -= 1  # Eliminăm conceptual arcul u -> v.
            if degree[v] == 0:
                ready.append(v)
    if len(order) != len(graph):
        raise ValueError("Ciclu: nu există ordine topologică")
    return order

graph = {"citire": ["calcul"], "calcul": ["raport"], "raport": []}
order = topological(graph)
assert order == ["citire", "calcul", "raport"]
try:
    topological({"A": ["B"], "B": ["A"]})
except ValueError:
    pass
else:
    raise AssertionError("Ciclul trebuia detectat")
print(order)
# Ieșire așteptată: ['citire', 'calcul', 'raport']
```

### Aplicație și limite

Aplică sortarea topologică la etape de construire sau cursuri cu prerechizite. Presupunem arce orientate de la condiție la sarcina dependentă și toate nodurile declarate. Nu accepta drept rezultat complet prefixul produs înainte de blocarea într-un ciclu. Cu liste de adiacență, timpul este O(V+E), iar gradele, coada și rezultatul ocupă O(V) spațiu auxiliar; ponderile nu influențează această ordine.

## Pagina 71. Strongly Connected Components

Într-un graf orientat, accesibilitatea într-un singur sens nu înseamnă că două noduri aparțin aceleiași componente tare conexe. Cerința este reciprocă: din fiecare se poate ajunge în celălalt prin drumuri orientate. Kosaraju găsește aceste grupuri prin două parcurgeri DFS. Prima reține nodurile în ordinea terminării. Apoi inversăm fiecare arc și pornim noi explorări în ordinea inversă a terminărilor. Modelul mental este separarea unor regiuni cu circulație internă completă, legate între ele numai într-un sens la nivelul grupurilor. Graful obținut prin contractarea componentelor este aciclic. Ordinea primei treceri selectează în a doua trecere o componentă care nu poate scăpa spre componente încă neatribuite în graful transpus. În interior, inversarea arcelor păstrează accesibilitatea reciprocă, deci explorarea cuprinde întreaga componentă și numai pe ea. Exemplul verifică suplimentar definiția directă, calculând accesibilitatea pentru fiecare nod, nu doar comparând niște etichete arbitrare.

### Exemplu Python

```python
graph = {0: [1], 1: [2], 2: [0, 3], 3: [4], 4: [3], 5: []}
reverse = {u: [] for u in graph}
for u in graph:
    for v in graph[u]:
        reverse[v].append(u)

def dfs(g, u, seen, order):
    seen.add(u)
    for v in g[u]:
        if v not in seen:
            dfs(g, v, seen, order)
    order.append(u)  # Ordine de terminare.

seen, finish = set(), []
for u in graph:
    if u not in seen:
        dfs(graph, u, seen, finish)
seen, components = set(), []
for u in reversed(finish):
    if u not in seen:
        group = []
        dfs(reverse, u, seen, group)
        components.append(set(group))

# Oracol mic: accesibilitate reală în graful original.
reach = {}
for u in graph:
    visited = set()
    dfs(graph, u, visited, [])
    reach[u] = visited
component_id = {u: i for i, group in enumerate(components) for u in group}
for u in graph:
    for v in graph:
        same = component_id[u] == component_id[v]
        assert same == (v in reach[u] and u in reach[v])
assert {frozenset(c) for c in components} == {frozenset({0, 1, 2}), frozenset({3, 4}), frozenset({5})}
print(sorted(sorted(c) for c in components))
# Ieșire așteptată: [[0, 1, 2], [3, 4], [5]]
```

### Aplicație și limite

Componentele tare conexe identifică dependențe circulare și regiuni cu deplasare dus-întors. Presupunem un graf orientat; conectivitatea neorientată nu este suficientă. Kosaraju are timp O(V+E) și spațiu O(V+E), inclusiv transpusul. Verificarea suplimentară din exemplu costă O(V(V+E)) timp și O(V²) spațiu, fiind doar pentru teste mici. Recursia poate necesita înlocuire cu o stivă explicită pe grafuri mari.

## Pagina 72. Minimum Spanning Tree

Vrem să conectăm toate localitățile cu cabluri, plătind cât mai puțin, fără să cerem ca traseele dintre anumite perechi să fie cele mai scurte. Un arbore de acoperire folosește toate vârfurile, este conex și nu are cicluri; pentru V vârfuri are V−1 muchii. Minimum Spanning Tree minimizează suma ponderilor între acești arbori. Nu trebuie confundat cu un arbore de drumuri minime pornit dintr-o sursă. Ideea algoritmilor eficienți este să adauge muchii sigure: o muchie de cost minim care traversează o tăietură ce nu separă nicio muchie deja aleasă poate extinde o soluție optimă parțială. Argumentul de schimb înlocuiește într-un arbore optim o muchie cel puțin la fel de scumpă. Egalitățile de cost pot produce mai mulți arbori optimi. Exemplul mic enumeră toate combinațiile posibile ca să arate exact ce se minimizează și cum se respinge un ciclu, fără să pretindă că enumerarea este eficientă.

### Exemplu Python

```python
from itertools import combinations

n = 4
edges = [(0, 1, 1), (1, 2, 2), (2, 3, 1), (0, 3, 5), (0, 2, 4)]

def is_tree(chosen):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x
    for u, v, weight in chosen:
        a, b = find(u), find(v)
        if a == b:
            return False  # Adăugarea ar închide un ciclu.
        parent[b] = a
    # Cu n-1 muchii fără cicluri, verificăm și conectivitatea explicit.
    return len({find(v) for v in range(n)}) == 1

best_cost, best_tree = float("inf"), None
for chosen in combinations(edges, n - 1):
    if is_tree(chosen):
        cost = sum(w for _, _, w in chosen)
        if cost < best_cost:
            best_cost, best_tree = cost, chosen
assert best_cost == 4
assert is_tree(best_tree)
print(best_cost)
# Ieșire așteptată: 4
```

### Aplicație și limite

MST modelează infrastructură comună într-un graf neorientat, conex, cu costuri aditive; ponderile negative sunt permise. Într-un graf deconectat obții o pădure, nu un arbore global. Greșeala este optimizarea distanței de la o sursă în locul costului total. Exemplul verifică C(E,V−1) combinații, fiecare în O(V²), folosind O(V) spațiu auxiliar; algoritmii practici Kruskal și Prim evită această enumerare.

## Pagina 73. Proprietatea tăieturii

O tăietură împarte vârfurile în două mulțimi nevide, S și complementul său. O muchie traversează tăietura dacă are câte un capăt de fiecare parte. Presupunem că muchiile deja alese pot fi incluse într-un arbore optim și că niciuna nu traversează această tăietură. Atunci o muchie de pondere minimă dintre cele care o traversează este sigură: există un arbore optim care conține și selecția anterioară, și această muchie. De ce? Dacă un arbore optim nu o conține, adăugarea ei creează un ciclu. Pe drumul alternativ există o altă muchie care traversează tăietura. Eliminarea aceleia reface un arbore, fără cost mai mare. Muchia eliminată nu era deja aleasă, deoarece tăietura respectă selecția. La egalitate de ponderi putem alege oricare muchie minimă; nu rezultă că toate apar în fiecare arbore optim. Exemplul expune concret schimbul dintre doi arbori optimi diferiți.

### Exemplu Python

```python
vertices = {0, 1, 2, 3}
edges = [(0, 1, 1), (0, 2, 1), (1, 2, 1), (1, 3, 3), (2, 3, 3)]
side = {0}

def crosses(edge):
    u, v, _ = edge
    return (u in side) != (v in side)

crossing = [e for e in edges if crosses(e)]
minimum = min(w for _, _, w in crossing)
light = [e for e in crossing if e[2] == minimum]
assert light == [(0, 1, 1), (0, 2, 1)]

# Un arbore optim care încă nu conține muchia sigură (0, 1).
old_tree = [(0, 2, 1), (1, 2, 1), (2, 3, 3)]
safe = light[0]
# Ciclul adăugării este 0-1-2-0; scoatem altă muchie a tăieturii.
removed = (0, 2, 1)
new_tree = [e for e in old_tree if e != removed] + [safe]
def reachable(tree):
    seen = {0}
    changed = True
    while changed:
        before = len(seen)
        for u, v, _ in tree:
            if u in seen or v in seen:
                seen.update((u, v))
        changed = len(seen) != before
    return seen
assert reachable(old_tree) == reachable(new_tree) == vertices
assert len(new_tree) == len(vertices) - 1
assert sum(e[2] for e in old_tree) == sum(e[2] for e in new_tree) == 5
print(minimum, len(light))
# Ieșire așteptată: 1 2
```

### Aplicație și limite

Proprietatea justifică pașii lacomi din Prim și Kruskal, nu alegerea oricărei muchii ieftine. Presupunem graf neorientat conex și o tăietură care respectă selecția sigură anterioară. Greșeala este afirmarea unicității la ponderi egale. Scanarea muchiilor pentru minimul unei tăieturi costă O(E) timp și O(E) spațiu în exemplu; verificatorul repetitiv de conectivitate costă O(VE), nu este parte din demonstrația eficientă.

## Pagina 74. Algoritmul Kruskal

Kruskal construiește o rețea minimă pornind de la componente separate și examinând muchiile în ordine crescătoare a costului. Dacă extremitățile unei muchii sunt deja conectate prin selecția curentă, adăugarea ar crea un ciclu și o respingem. Altfel o acceptăm și unim componentele. Mulțimile disjuncte răspund rapid la această întrebare fără să reconstruim drumuri. Pentru corectitudine, privim tăietura care separă una dintre componentele curente de restul vârfurilor. Muchia acceptată este una dintre cele mai ieftine care o traversează: toate muchiile mai ieftine au fost deja examinate și nu mai pot conecta componente distincte. Proprietatea tăieturii o face sigură, deci fiecare acceptare păstrează posibilitatea completării la o soluție optimă. La costuri egale pot exista alegeri diferite, toate corecte. După V−1 acceptări într-un graf conex avem arborele minim. Dacă nu putem ajunge la acest număr, rezultatul este o pădure minimă de acoperire.

### Exemplu Python

```python
# Muchii (cost, u, v), într-un graf neorientat.
n = 5
edges = [(4, 0, 1), (1, 0, 2), (2, 1, 2), (1, 1, 3),
         (3, 2, 3), (2, 3, 4), (5, 2, 4)]
parent, rank = list(range(n)), [0] * n

def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])  # Comprimăm drumul.
    return parent[x]

def union(a, b):
    a, b = find(a), find(b)
    if a == b:
        return False
    if rank[a] < rank[b]:
        a, b = b, a
    parent[b] = a
    if rank[a] == rank[b]:
        rank[a] += 1
    return True

tree, total = [], 0
for weight, u, v in sorted(edges):
    if union(u, v):  # Acceptăm numai între componente distincte.
        tree.append((u, v, weight))
        total += weight
assert len(tree) == n - 1
assert total == 6
assert len({find(v) for v in range(n)}) == 1
print(total)
# Ieșire așteptată: 6
```

### Aplicație și limite

Kruskal este convenabil când ai deja o listă de legături candidate, mai ales într-un graf rar. Presupunem muchii neorientate și ponderi comparabile; ponderile negative sunt acceptate. Nu verifica doar dacă vârfurile au apărut anterior: contează componentele. Timpul este O(V+E log E+E α(V)), incluzând inițializarea și sortarea; spațiul suplimentar este O(V+E) în această implementare care sortează o copie.

## Pagina 75. Algoritmul Prim

Prim crește un singur arbore, în loc să unească permanent componente împrăștiate. Pornim dintr-un vârf și păstrăm muchiile care leagă arborele curent de exterior. Alegem mereu cea mai ieftină legătură disponibilă către un nod nou, apoi adăugăm muchiile acelui nod. O coadă de priorități implementează eficient alegerea minimului. În varianta leneșă din exemplu, heap-ul poate conține și muchii devenite inutile: dacă destinația este deja în arbore, le ignorăm la extragere. Corectitudinea vine direct din proprietatea tăieturii, cu S egal mulțimii vârfurilor deja incluse. Minimul valid extras traversează această tăietură și este sigur pentru un arbore minim. Ponderile egale nu strică argumentul, dar pot schimba arborele final. Prim nu acumulează distanțe de la sursă, spre deosebire de Dijkstra; prioritatea este costul unei singure muchii de conectare. Dacă graful este deconectat, o singură pornire acoperă numai componenta sursei.

### Exemplu Python

```python
from heapq import heappush, heappop

graph = {0: [(1, 4), (2, 1)],
         1: [(0, 4), (2, 2), (3, 1)],
         2: [(0, 1), (1, 2), (3, 3)],
         3: [(1, 1), (2, 3)]}
start = 0
seen = {start}
heap = []
for v, weight in graph[start]:
    heappush(heap, (weight, start, v))
tree, total = [], 0
while heap:
    weight, u, v = heappop(heap)
    if v in seen:
        continue  # Intrare învechită: nu mai traversează tăietura.
    seen.add(v)
    tree.append((u, v, weight))
    total += weight
    for nxt, cost in graph[v]:
        if nxt not in seen:
            heappush(heap, (cost, v, nxt))
if len(seen) != len(graph):
    raise ValueError("Graful nu este conex")
assert total == 4
assert len(tree) == len(graph) - 1
print(total, tree)
# Ieșire așteptată: 4 [(0, 2, 1), (2, 1, 2), (1, 3, 1)]
```

### Aplicație și limite

Prim este potrivit când rețeaua este disponibilă prin liste de vecini și vrem conectare globală ieftină. Presupunem graf neorientat conex; costurile pot fi negative. Nu folosi suma distanței până la u cu costul muchiei ca prioritate: aceea este altă problemă. Varianta cu heap leneș are timp O(V+E log(E+1)) și spațiu auxiliar O(V+E), deoarece păstrează până la O(E) muchii candidate.

## Pagina 76. Shortest Path Problems

Problema unui drum minim cere un traseu al cărui cost total este suma ponderilor muchiilor și este cât mai mic. Sursa, destinația și sensul arcelor contează: un drum bun într-un sens poate să nu existe invers. Distanța de la sursă la ea însăși este inițial zero, iar spre nodurile încă inaccesibile folosim infinit. Operația fundamentală este relaxarea: pentru arcul u→v comparăm estimarea lui v cu estimarea lui u plus costul arcului. Dacă traseul prin u este mai ieftin, actualizăm distanța și părintele lui v. Fiecare valoare finită astfel obținută corespunde unui traseu real, deci nu inventăm costuri imposibile. În absența ciclurilor negative accesibile, algoritmii potriviți repetă sau ordonează relaxările până când obțin minimul. Exemplul arată pe un graf mic de ce un drum cu mai multe muchii poate fi mai ieftin. Ordinea aleasă aici este validă pentru acest DAG, nu pentru orice graf.

### Exemplu Python

```python
from math import inf

# Ordinea A, B, C, D este topologică pentru aceste arce.
edges = [("A", "B", 8), ("A", "C", 2),
         ("B", "D", 1), ("C", "D", 2)]
distance = {v: inf for v in ["A", "B", "C", "D", "X"]}
parent = {"A": None}
distance["A"] = 0
for u, v, weight in edges:
    # Doar o distanță accesibilă poate produce un traseu candidat.
    if distance[u] != inf and distance[u] + weight < distance[v]:
        distance[v] = distance[u] + weight
        parent[v] = u

path, v = [], "D"
while v is not None:
    path.append(v)
    v = parent[v]
path.reverse()
assert path == ["A", "C", "D"]
assert distance["D"] == 4
assert distance["X"] == inf
print(path, distance["D"])
# Ieșire așteptată: ['A', 'C', 'D'] 4
```

### Aplicație și limite

Alege BFS pentru costuri egale, Dijkstra pentru ponderi nenegative, Bellman-Ford pentru ponderi negative și relaxare topologică pentru DAG-uri. Un ciclu negativ accesibil poate face unele distanțe nemărginite inferior; nu raporta atunci un minim finit. Exemplul presupune arce deja ordonate topologic: inițializarea și o trecere costă O(V+E), cu O(V) spațiu auxiliar. O singură trecere arbitrară nu este un algoritm general corect.

## Pagina 77. Algoritmul Dijkstra

Dijkstra găsește drumuri minime dintr-o sursă când toate ponderile sunt nenegative. Păstrăm distanțe provizorii și extragem dintr-un heap nodul cu cea mai mică estimare. Relaxăm apoi arcele sale. Modelul mental este o frontieră care înaintează în ordinea costului deja parcurs, nu în ordinea numărului de pași. De ce putem fixa minimul extras? Dacă un drum mai bun ar trece printr-un nod încă nefixat, prima sa ieșire din regiunea fixată ar fi oferit deja o estimare cel mult egală cu acel drum. Nenegativitatea împiedică restul drumului să reducă ulterior costul, contrazicând alegerea minimului. În implementarea fără operație de micșorare a cheii introducem o intrare nouă la fiecare îmbunătățire. Intrările vechi rămân în heap, dar sunt ignorate când costul extras diferă de distanța curentă. Exemplul creează intenționat o asemenea intrare învechită. O muchie negativă invalidează justificarea, chiar dacă unele teste par să funcționeze.

### Exemplu Python

```python
from heapq import heappush, heappop
from math import inf

graph = {"S": [("A", 10), ("B", 1)],
         "A": [("T", 2)], "B": [("A", 2), ("T", 8)],
         "T": [], "X": []}
assert all(w >= 0 for arcs in graph.values() for _, w in arcs)
distance = {u: inf for u in graph}
parent = {"S": None}
distance["S"] = 0
heap, stale = [(0, "S")], 0
while heap:
    cost, u = heappop(heap)
    if cost != distance[u]:
        stale += 1  # O estimare mai bună a fost deja introdusă.
        continue
    for v, weight in graph[u]:
        candidate = cost + weight
        if candidate < distance[v]:
            distance[v] = candidate
            parent[v] = u
            heappush(heap, (candidate, v))
path, u = [], "T"
while u is not None:
    path.append(u)
    u = parent[u]
path.reverse()
assert path == ["S", "B", "A", "T"]
assert distance["T"] == 5 and distance["X"] == inf
assert stale == 2
print(path, distance["T"])
# Ieșire așteptată: ['S', 'B', 'A', 'T'] 5
```

### Aplicație și limite

Dijkstra modelează rute cu timp sau distanță nenegativă, inclusiv cost zero. Presupunem toate destinațiile declarate și identificatori comparabili în heap la egalitate. Nu marca un nod definitiv când îl introduci prima dată: estimarea se poate îmbunătăți. Varianta leneșă are timp O(V+E log(E+1)) și spațiu auxiliar O(V+E), incluzând intrările învechite; nodurile inaccesibile păstrează distanța infinit.

## Pagina 78. Algoritmul Bellman-Ford

Bellman-Ford permite muchii negative, dar trebuie să distingă un traseu ieftin de un cost care poate scădea fără limită. Inițializăm sursa cu zero și celelalte noduri cu infinit, apoi relaxăm toate muchiile de cel mult V−1 ori. După r treceri sunt acoperite cel puțin toate drumurile cu cel mult r muchii; actualizările pe loc pot propaga chiar mai departe. Fără cicluri negative accesibile, un drum minim poate fi ales simplu și are cel mult V−1 muchii. Prin urmare, după aceste treceri toate distanțele relevante sunt corecte. O îmbunătățire posibilă într-o trecere suplimentară dovedește un ciclu negativ accesibil din sursă. Testul trebuie să pornească numai dintr-un nod cu distanță finită: un ciclu negativ aflat într-o componentă inaccesibilă nu afectează sursa. Dacă o trecere nu schimbă nimic, putem opri anticipat. Exemplul testează separat un ciclu negativ inaccesibil și același ciclu devenit accesibil.

### Exemplu Python

```python
from math import inf

def bellman_ford(n, edges, source):
    dist = [inf] * n
    dist[source] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, weight in edges:
            if dist[u] != inf and dist[u] + weight < dist[v]:
                dist[v] = dist[u] + weight
                changed = True
        if not changed:
            break
    # Nu semnalăm cicluri negative din componente inaccesibile.
    negative_reachable = any(
        dist[u] != inf and dist[u] + weight < dist[v]
        for u, v, weight in edges
    )
    return dist, negative_reachable

edges = [(0, 1, 4), (0, 2, 5), (1, 2, -2),
         (3, 4, -3), (4, 3, 1)]
dist, negative = bellman_ford(5, edges, 0)
assert dist == [0, 4, 2, inf, inf]
assert not negative  # Ciclul 3 -> 4 -> 3 nu este accesibil.
_, negative_after_link = bellman_ford(5, edges + [(2, 3, 0)], 0)
assert negative_after_link
print(dist[:3], negative, negative_after_link)
# Ieșire așteptată: [0, 4, 2] False True
```

### Aplicație și limite

Folosește Bellman-Ford pentru costuri cu reduceri sau penalizări negative într-un graf orientat. Nu interpreta distanțele returnate ca minime valide dacă indicatorul de ciclu este adevărat: nodurile accesibile după acel ciclu nu au minim finit. Presupunem ponderi finite. Timpul defavorabil este O(VE+V), spațiul auxiliar O(V). Exemplul detectează existența unui ciclu negativ accesibil, fără să enumere toate nodurile afectate.

## Pagina 79. Drumuri minime în DAG

Într-un graf orientat aciclic, drumurile minime sunt mai simple decât într-un graf general, chiar dacă unele muchii au ponderi negative. Sortarea topologică oferă ordinea în care toate arcele merg de la noduri anterioare către noduri ulterioare. Inițializăm sursa cu zero, restul cu infinit și relaxăm arcele fiecărui nod în această ordine. Când ajungem la un nod, toți predecesorii săi au fost deja procesați, deci nu poate apărea ulterior o îmbunătățire printr-un predecesor nou. Prin inducție de-a lungul ordinii, fiecare distanță este definitivă înainte de propagarea către succesori. Ponderile negative sunt permise deoarece nu există cicluri care să repete reducerile la nesfârșit. Nodurile inaccesibile se ignoră, păstrând infinitul. Exemplul calculează întâi ordinea prin grade de intrare și refuză graful dacă descoperă un ciclu; nu presupune că numerotarea nodurilor este deja topologică. Rezultatul arată cum o muchie negativă poate îmbunătăți un drum fără să provoace ambiguități.

### Exemplu Python

```python
from collections import deque
from math import inf

graph = {"S": [("A", 3), ("B", 6)], "A": [("B", -4), ("T", 7)],
         "B": [("T", 2)], "T": [], "X": [("T", -100)]}
degree = {u: 0 for u in graph}
for arcs in graph.values():
    for v, _ in arcs:
        degree[v] += 1
ready = deque(u for u in graph if degree[u] == 0)
order = []
while ready:
    u = ready.popleft()
    order.append(u)
    for v, _ in graph[u]:
        degree[v] -= 1
        if degree[v] == 0:
            ready.append(v)
if len(order) != len(graph):
    raise ValueError("Este necesar un DAG")

distance = {u: inf for u in graph}
distance["S"] = 0
for u in order:
    if distance[u] == inf:
        continue  # Un nod inaccesibil nu oferă drumuri candidate.
    for v, weight in graph[u]:
        distance[v] = min(distance[v], distance[u] + weight)
assert distance["B"] == -1
assert distance["T"] == 1
assert distance["X"] == inf
print(distance["B"], distance["T"])
# Ieșire așteptată: -1 1
```

### Aplicație și limite

Metoda este utilă în planificări etapizate și optimizări în care tranzițiile merg numai înainte. Presupunem un DAG orientat cu ponderi finite; costurile negative sunt valide. Nu înlocui ordinea topologică prin ordinea arbitrară a dicționarului. Calcularea ordinii și relaxările au împreună timp O(V+E), iar gradele, coada, ordinea și distanțele folosesc O(V) spațiu auxiliar, separat de graf.

## Pagina 80. Floyd-Warshall

Floyd-Warshall calculează distanțele minime între toate perechile de noduri, folosind programare dinamică. Inițial, matricea conține zero pe diagonală, costul muchiilor directe și infinit acolo unde nu există legătură. La etapa k permitem nodul k ca intermediar suplimentar. Un drum optim de la i la j fie nu îl folosește, fie se descompune în i→k și k→j. De aici rezultă actualizarea cu minimul dintre distanța veche și suma celor două subdrumuri. Bucla pentru k trebuie să fie exterioară: numai astfel valorile folosite respectă aceeași mulțime de intermediari deja admiși. Fără cicluri negative, recurența acoperă inductiv toate drumurile relevante și produce distanțele corecte, inclusiv când există arce negative. Păstrăm infinitul pentru perechile inaccesibile și verificăm înainte de adunare. După algoritm, o valoare negativă pe diagonală semnalează un ciclu negativ; perechile care pot trece prin acesta nu mai au minim finit. Exemplul verifică un drum îmbunătățit prin doi intermediari.

### Exemplu Python

```python
from math import inf

n = 4
edges = [(0, 1, 4), (1, 2, -2), (2, 3, 3), (0, 3, 10)]
dist = [[inf] * n for _ in range(n)]
for i in range(n):
    dist[i][i] = 0
for u, v, weight in edges:
    dist[u][v] = min(dist[u][v], weight)  # Acceptă arce paralele.

for k in range(n):  # Intermediarii admiși se extind numai aici.
    for i in range(n):
        if dist[i][k] == inf:
            continue
        for j in range(n):
            if dist[k][j] == inf:
                continue
            dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])

negative_cycle = any(dist[v][v] < 0 for v in range(n))
assert not negative_cycle
assert dist[0][2] == 2
assert dist[0][3] == 5
assert dist[3][0] == inf
assert all(dist[i][i] == 0 for i in range(n))
print(dist[0])
# Ieșire așteptată: [0, 4, 2, 5]
```

### Aplicație și limite

Alege Floyd-Warshall când ai nevoie de multe întrebări între perechi și numărul de vârfuri permite o matrice. Presupunem ponderi finite; arcele negative sunt acceptate, ciclurile negative cer tratare separată. Nu inversa bucla exterioară k cu i sau j și nu înlocui infinitul cu zero. Timpul este O(V³+E), incluzând inițializarea muchiilor, iar matricea ocupă O(V²) spațiu; nu reconstruim traseele aici.

## Pagina 81. Maximum Flow

Cum transportăm cât mai mult dintr-o sursă spre o destinație, dacă fiecare arc are o capacitate? Un flux atribuie cantități arcelor, fără să depășească acele capacități și fără să creeze marfă în nodurile intermediare. Modelul mental util este rețeaua reziduală: ea arată nu doar cât mai putem trimite, ci și cât putem anula din alegerile anterioare. Pentru fiecare arc folosim un arc invers cu capacitate reziduală inițial zero. Căutăm un drum rezidual și trimitem minimul capacităților de pe el; scădem pe sensul ales și adăugăm pe sensul invers. Astfel păstrăm conservarea fluxului. Exemplul implementează Edmonds–Karp, cu căutare în lățime. Când destinația nu mai este accesibilă, mulțimea accesibilă definește o tăietură saturată: fluxul atinge capacitatea ei, deci niciun flux mai mare nu există.

### Exemplu Python

```python
from collections import deque

def maximum_flow(capacity, source, sink):
    n = len(capacity)
    residual = [row[:] for row in capacity]
    total = 0
    while True:
        parent = [-1] * n
        parent[source] = source
        queue = deque([source])
        while queue and parent[sink] == -1:
            u = queue.popleft()
            for v in range(n):
                if residual[u][v] > 0 and parent[v] == -1:
                    parent[v] = u
                    queue.append(v)
        if parent[sink] == -1:
            return total
        amount = float("inf")
        v = sink
        while v != source:
            u = parent[v]
            amount = min(amount, residual[u][v])
            v = u
        v = sink
        while v != source:
            u = parent[v]
            residual[u][v] -= amount
            residual[v][u] += amount  # Permite anularea unei alegeri.
            v = u
        total += amount

capacity = [[0, 3, 2, 0], [0, 0, 1, 2],
            [0, 0, 0, 3], [0, 0, 0, 0]]
result = maximum_flow(capacity, 0, 3)
assert result == 5
print(result)  # Așteptat: 5
```

### Aplicație și limite

Fluxul maxim modelează transportul sau distribuția de sarcini cu limite pe conexiuni. Presupunem capacități nenegative și sursă diferită de destinație. Edmonds–Karp cu liste are timp O(VE²); varianta demonstrativă cu matrice scanează V poziții per nod, având limita O(V³E) și spațiu O(V²). Omiterea arcelor inverse poate bloca soluția optimă.

## Pagina 82. Bipartite Matching

Cum asociem persoane cu sarcini acceptabile, fără să folosim aceeași persoană sau sarcină de două ori? Un graf bipartit separă cele două categorii, iar muchiile exprimă compatibilitatea. O potrivire este o selecție de muchii fără capete comune. Alegerea primei sarcini libere nu este suficientă: uneori trebuie mutată o asociere veche. Un drum augmentant alternează muchii nefolosite și folosite, pornind și terminând în vârfuri libere. Inversând selecția de pe drum obținem exact o asociere în plus. Codul caută recursiv asemenea rearanjări și marchează sarcinile vizitate pentru a evita ciclurile în aceeași căutare. Dacă nu mai există drum augmentant, potrivirea este maximă: diferența față de orice potrivire mai mare ar conține tocmai un asemenea drum. Aceasta explică de ce reatribuirea este esențială, nu un simplu artificiu de implementare.

### Exemplu Python

```python
# Ana poate face două sarcini; Bogdan doar prima.
adjacency = {"Ana": ["X", "Y"], "Bogdan": ["X"], "Cora": ["Z"]}
owner = {}

def augment(person, visited):
    for task in adjacency[person]:
        if task in visited:
            continue
        visited.add(task)
        # Mutăm proprietarul existent, dacă există o alternativă.
        if task not in owner or augment(owner[task], visited):
            owner[task] = person
            return True
    return False

sizes = []
for person in adjacency:
    augment(person, set())  # Vizitarea se reinițializează la fiecare căutare.
    sizes.append(len(owner))

assert sizes == [1, 2, 3]
assert owner == {"X": "Bogdan", "Y": "Ana", "Z": "Cora"}
assert len(set(owner.values())) == len(owner)
print(sorted(owner.items()))
# Așteptat: [('X', 'Bogdan'), ('Y', 'Ana'), ('Z', 'Cora')]
```

### Aplicație și limite

Folosește potrivirea pentru repartizarea voluntarilor sau a joburilor compatibile. Modelul presupune două grupuri distincte și cel mult o asociere pentru fiecare membru; preferințele ponderate cer alt algoritm. Căutarea repetată are timp O(L(E + 1)) și spațiu auxiliar O(L + R), în afara grafului. Recursia Python poate limita instanțele mari.

# Subiecte avansate

## Pagina 83. Parallel Algorithms

Dacă mai multe operații nu depind una de alta, le putem programa în paralel. Dificultatea nu este doar împărțirea datelor, ci identificarea dependențelor: adunarea rezultatelor trebuie să aștepte calcularea lor. Un algoritm paralel poate fi imaginat ca un graf orientat aciclic de operații. Nodurile fără dependențe restante sunt gata de executare. Reducerea unei liste printr-un arbore de adunări ilustrează ideea: fiecare nivel combină perechi independente, apoi nivelul următor combină rezultatele. Invarianta este că fiecare valoare intermediară reprezintă suma unui grup disjunct de elemente inițiale; ultimul grup acoperă tot tabloul. Exemplul simulează nivelurile secvențial pentru a face dependențele vizibile, nu pentru a măsura accelerarea. În Python obișnuit cu GIL, firele de execuție nu garantează accelerarea codului CPU; procesele sau implementările native au alte costuri.

### Exemplu Python

```python
def reduction_levels(values):
    current = list(values)
    assert current  # Pentru acest exemplu cerem o listă nevidă.
    levels = [current[:]]
    while len(current) > 1:
        following = []
        for i in range(0, len(current), 2):
            if i + 1 < len(current):
                following.append(current[i] + current[i + 1])
            else:
                following.append(current[i])
        current = following
        levels.append(current[:])
    return levels

levels = reduction_levels([1, 2, 3, 4, 5])
assert levels == [[1, 2, 3, 4, 5], [3, 7, 5], [10, 5], [15]]
assert levels[-1][0] == 15
print(levels)
# Așteptat: [[1, 2, 3, 4, 5], [3, 7, 5], [10, 5], [15]]
```

### Aplicație și limite

Reducerile apar la agregarea valorilor și în calcule științifice. Pentru adunări exacte, arborele păstrează suma; numerele în virgulă mobilă pot produce alte rotunjiri când schimbăm ordinea. Reducerea are lucru O(n) și adâncime teoretică O(log n). Simularea este secvențială, O(n) timp și spațiu total, fără promisiuni de accelerare reală.

## Pagina 84. Work, Span și Speedup

De ce un algoritm cu multe operații independente nu devine arbitrar de rapid dacă adăugăm procesoare? Lucrul W numără toate operațiile, iar spanul S măsoară lungimea celui mai lung lanț de dependențe. Acest lanț nu poate fi scurtat doar prin distribuirea operațiilor către mai multe procesoare. Cu P procesoare ideale, timpul este cel puțin maximul dintre W/P și S. Accelerarea față de execuția cu un procesor nu poate depăși nici P, nici W/S. Exemplul calculează aceste mărimi pentru o reducere echilibrată a opt valori: sunt șapte adunări, grupate în trei niveluri. Fiecare nivel trebuie să aștepte nivelul anterior, ceea ce justifică spanul. Limitele sunt teoretice, nu rezultate de cronometrare. Transferul datelor, sincronizarea și GIL din Python pot micșora accelerarea efectivă, chiar dacă modelul de dependențe pare favorabil.

### Exemplu Python

```python
def reduction_cost(n):
    assert n >= 1 and n & (n - 1) == 0
    work = 0
    span = 0
    width = n
    while width > 1:
        work += width // 2
        span += 1
        width //= 2
    return work, span

work, span = reduction_cost(8)
assert (work, span) == (7, 3)
for processors in [1, 2, 4, 8]:
    lower_time = max(work / processors, span)
    speedup_bound = work / lower_time
    assert speedup_bound <= processors
    assert speedup_bound <= work / span
    print(processors, round(speedup_bound, 3))
# Așteptat, pe linii: 1 1.0; 2 2.0; 4 2.333; 8 2.333
```

### Aplicație și limite

Analiza work/span ajută înainte de implementarea unei versiuni paralele: arată dacă există suficient paralelism util. Presupune operații unitare și procesoare ideale, deci nu prezice singură durata pe calculator. Calculul din exemplu are O(log n) timp și O(1) spațiu. Nu confunda limita superioară a accelerării cu o accelerare garantată în Python.

## Pagina 85. Online Algorithms

Cum luăm decizii când nu cunoaștem cererile viitoare? Un algoritm online primește date treptat și decide folosind doar trecutul și prezentul. Un algoritm offline primește întreaga secvență înainte să decidă. Diferența este de informație disponibilă, nu de conexiunea la internet. Într-un cache plin, o cerere nouă impune evacuarea unui element. Politica LRU elimină elementul accesat cel mai demult, folosind istoricul drept indiciu. Exemplul păstrează explicit ordinea acceselor și numără ratările. Invarianta este că lista conține numai elementele din cache, fără duplicate, ordonate de la cel mai vechi la cel mai recent acces. Actualizarea după fiecare cerere păstrează această proprietate, deci evacuarea respectă definiția LRU. Aceasta dovedește implementarea politicii, nu optimalitatea ei: un algoritm offline poate folosi viitorul pentru a lua decizii mai bune.

### Exemplu Python

```python
def lru_trace(requests, capacity):
    assert capacity > 0
    cache = []
    misses = 0
    trace = []
    for item in requests:
        hit = item in cache
        if hit:
            cache.remove(item)
        else:
            misses += 1
            if len(cache) == capacity:
                cache.pop(0)  # Evacuăm cel mai vechi acces.
        cache.append(item)
        assert len(cache) <= capacity
        assert len(cache) == len(set(cache))
        trace.append((item, hit, tuple(cache)))
    return misses, trace

misses, trace = lru_trace([1, 2, 1, 3, 1, 2], 2)
assert misses == 4
assert [hit for _, hit, _ in trace] == [False, False, True, False, True, False]
assert trace[-1][2] == (1, 2)
print(misses, trace[-1][2])  # Așteptat: 4 (1, 2)
```

### Aplicație și limite

LRU este util când accesările recente tind să se repete, de exemplu la memorarea rezultatelor costisitoare. Nu este optim pentru orice secvență și nu folosește informații viitoare. Implementarea cu listă costă O(mk) timp pentru m cereri și capacitate k; urma salvată ocupă O(mk) spațiu. Fără urmă, memoria cache ocupă O(k).

## Pagina 86. Competitive Analysis

Pentru un algoritm online nu este suficient să testăm câteva secvențe favorabile. Analiza competitivă compară costul său cu optimul offline, care cunoaște viitorul, pe aceeași intrare. La închirierea schiurilor plătim o unitate pe zi sau cumpărăm cu B unități, fără să știm câte zile vom schia. O strategie deterministă închiriază primele B−1 zile și cumpără la începutul zilei B, dacă ajunge acolo. Pentru mai puțin de B zile, costul ei este chiar optimul. Pentru cel puțin B zile, plătește 2B−1, în timp ce optimul plătește B. Raportul este deci cel mult 2−1/B, sub doi, în acest model discret cu B întreg. Exemplul verifică valori concrete; demonstrația pe cele două cazuri, nu testarea finită, susține garanția pentru orice durată.

### Exemplu Python

```python
def online_cost(days, buy_price):
    # Ziua B: cumpărăm înainte de a plăti altă chirie.
    if days < buy_price:
        return days
    return buy_price - 1 + buy_price

def offline_cost(days, buy_price):
    return min(days, buy_price)

price = 5
costs = []
for days in range(1, 21):
    online = online_cost(days, price)
    optimum = offline_cost(days, price)
    # Comparație între întregi, fără eroare de rotunjire.
    assert online * price <= (2 * price - 1) * optimum
    costs.append(online / optimum)
assert online_cost(4, price) == 4
assert online_cost(5, price) == 9
assert max(costs) == 1.8
print(max(costs))  # Așteptat: 1.8
```

### Aplicație și limite

Modelul ajută la decizii de tip abonament versus plată la utilizare. Garanția presupune chirie constantă, preț de cumpărare întreg și lipsa valorii de revânzare; alte costuri schimbă pragul. Calculul costului unei durate folosește O(1) timp și spațiu. Un raport observat pe date istorice nu este automat o garanție competitivă universală.

## Pagina 87. Operații pe matrice

Cum compunem două transformări liniare sau agregăm relații numerice între două colecții? Înmulțirea matricelor combină rândurile primei matrice cu coloanele celei de-a doua. Dacă A are m rânduri și k coloane, iar B are k rânduri și n coloane, rezultatul are m rânduri și n coloane. Elementul de pe poziția i, j este suma produselor A[i][t] cu B[t][j], pentru toate valorile lui t. Dimensiunea comună k reprezintă interfața dintre cele două operații. Codul folosește trei bucle și verifică formele, presupunând matrice nevide. După fiecare pas al buclei interioare, acumulatorul conține suma produselor pentru indicii deja parcurși. La final, aceasta este exact definiția elementului rezultat. Ordinea contează: în general AB nu este egal cu BA, iar uneori produsul invers nici nu este definit.

### Exemplu Python

```python
def multiply(a, b):
    assert a and b and a[0] and b[0]
    m, k, n = len(a), len(a[0]), len(b[0])
    assert all(len(row) == k for row in a)
    assert len(b) == k
    assert all(len(row) == n for row in b)
    result = [[0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            subtotal = 0
            for t in range(k):
                subtotal += a[i][t] * b[t][j]
            result[i][j] = subtotal
    return result

a = [[1, 2, 3], [4, 5, 6]]
b = [[1, 2], [0, 1], [2, 0]]
product = multiply(a, b)
assert product == [[7, 4], [16, 13]]
assert a == [[1, 2, 3], [4, 5, 6]]  # Intrările nu se modifică.
print(product)  # Așteptat: [[7, 4], [16, 13]]
```

### Aplicație și limite

Produsele matriciale apar în grafică, sisteme liniare și modele statistice. Verifică dimensiunile înainte de calcul și nu crea rândurile rezultatului prin repetarea aceleiași liste mutabile. Algoritmul direct folosește O(mkn) operații aritmetice și O(mn) spațiu pentru rezultat. Pentru valori în virgulă mobilă, ordinea acumulării poate influența precizia numerică.

## Pagina 88. Algoritmul Strassen

Putem înmulți matrice pătratice cu mai puține înmulțiri decât metoda clasică? Strassen împarte fiecare matrice în patru blocuri și înlocuiește cele opt produse de blocuri obișnuite cu șapte produse atent alese, plus adunări și scăderi. Exemplul arată identitatea completă pentru matrice de dimensiune doi: fiecare bloc este atunci un singur număr. Dezvoltând expresiile celor șapte produse, termenii suplimentari se anulează și rămân exact cele patru sume din produsul standard. Această identitate algebrică justifică pasul recursiv pentru blocuri mai mari; ordinea factorilor se păstrează. Aplicată recursiv, metoda satisface T(n)=7T(n/2)+O(n²), deci are complexitatea O(n^log₂7), aproximativ O(n^2,807). Exemplul nu implementează recursia generală. Dimensiunile nepotrivite pot fi completate cu zerouri, iar pentru blocuri mici se preferă adesea metoda clasică din cauza costurilor suplimentare.

### Exemplu Python

```python
def strassen_2x2(a_matrix, b_matrix):
    (a, b), (c, d) = a_matrix
    (e, f), (g, h) = b_matrix
    # Cele șapte produse din identitatea Strassen.
    p1 = (a + d) * (e + h)
    p2 = (c + d) * e
    p3 = a * (f - h)
    p4 = d * (g - e)
    p5 = (a + b) * h
    p6 = (c - a) * (e + f)
    p7 = (b - d) * (g + h)
    return [[p1 + p4 - p5 + p7, p3 + p5],
            [p2 + p4, p1 - p2 + p3 + p6]]

a = [[1, 2], [3, 4]]
b = [[5, 6], [7, 8]]
result = strassen_2x2(a, b)
reference = [[sum(a[i][k] * b[k][j] for k in range(2))
              for j in range(2)] for i in range(2)]
assert result == reference == [[19, 22], [43, 50]]
print(result)  # Așteptat: [[19, 22], [43, 50]]
```

### Aplicație și limite

Strassen poate ajuta la matrice dense foarte mari, nu neapărat la matrice mici sau rare. Codul fix 2×2 are timp și spațiu O(1); avantajul asimptotic apare numai în generalizarea recursivă. O implementare recursivă uzuală poate folosi O(n²) memorie auxiliară cu reutilizarea temporarelor. Scăderile suplimentare pot amplifica erorile numerice.

## Pagina 89. Linear Programming

Cum maximizăm un beneficiu când resursele și cerințele sunt exprimate prin relații liniare? Programarea liniară folosește variabile reale, o funcție obiectiv liniară și egalități sau inegalități liniare. În două dimensiuni, fiecare inegalitate descrie un semiplan, iar soluțiile admisibile formează intersecția lor, un poligon convex în exemplul nostru. Dacă acest poligon este nevid și mărginit, o funcție liniară își atinge maximul într-un vârf, eventual și de-a lungul unei laturi. Exemplul enumeră explicit intersecțiile perechilor de frontiere, elimină punctele neadmisibile și compară valorile obiectivului. Este o enumerare de vârfuri pentru această problemă bidimensională, nu un solver general. Justificarea vine din convexitate: orice punct din poligon este o combinație convexă de vârfuri, iar valoarea sa nu poate depăși cea mai bună valoare dintre acestea.

### Exemplu Python

```python
from itertools import combinations
from fractions import Fraction

# Maximizăm 3x + 2y: x>=0, y>=0, x+y<=4, x<=2, y<=3.
constraints = [(-1, 0, 0), (0, -1, 0), (1, 1, 4),
               (1, 0, 2), (0, 1, 3)]  # ax + by <= c
vertices = set()
for first, second in combinations(constraints, 2):
    a, b, c = first
    d, e, f = second
    determinant = a * e - b * d
    if determinant == 0:
        continue  # Frontiere paralele.
    x = Fraction(c * e - b * f, determinant)
    y = Fraction(a * f - c * d, determinant)
    if all(p * x + q * y <= r for p, q, r in constraints):
        vertices.add((x, y))

assert vertices  # Instanța aleasă este fezabilă și mărginită.
best = max(vertices, key=lambda point: 3 * point[0] + 2 * point[1])
value = 3 * best[0] + 2 * best[1]
assert best == (2, 2) and value == 10
print(tuple(map(int, best)), int(value))  # Așteptat: (2, 2) 10
```

### Aplicație și limite

Programarea liniară alocă resurse divizibile, precum ore sau cantități de material. Dacă variabilele trebuie să fie întregi, simpla rotunjire poate încălca restricțiile. Pentru m restricții, enumerarea prezentată face O(m³) operații aritmetice și păstrează O(m²) candidați. Nu diagnostichează general lipsa soluțiilor sau obiective nemărginite; fracțiile exacte au și costuri dependente de mărimea numerelor.

## Pagina 90. Fast Fourier Transform

Cum calculăm valorile unui polinom în multe puncte speciale fără să repetăm integral aceeași muncă? Transformata Fourier discretă evaluează coeficienții în rădăcini complexe ale unității. FFT accelerează acest calcul separând coeficienții de pe poziții pare de cei de pe poziții impare. Evaluările celor două subpolinoame se combină prin factori de rotație complecși, numiți uneori twiddle factors. Pentru rădăcini aflate la jumătate de cerc distanță, factorul își schimbă semnul; aceeași pereche de subrezultate produce astfel două rezultate. Această simetrie justifică operația fluture din cod și elimină calculele repetate. Exemplul implementează recursiv FFT pentru lungimi puteri ale lui doi, folosind convenția cu exponent negativ, și o compară cu formula directă. Numerele complexe sunt aproximative, deci verificarea folosește o toleranță, nu egalitatea exactă între valori calculate diferit.

### Exemplu Python

```python
import cmath
import math

def fft(values):
    n = len(values)
    assert n > 0 and n & (n - 1) == 0
    if n == 1:
        return [complex(values[0])]
    even = fft(values[::2])
    odd = fft(values[1::2])
    result = [0j] * n
    for k in range(n // 2):
        rotated = cmath.exp(-2j * math.pi * k / n) * odd[k]
        result[k] = even[k] + rotated
        result[k + n // 2] = even[k] - rotated
    return result

values = [1, 2, 3, 4]
transformed = fft(values)
direct = [sum(x * cmath.exp(-2j * math.pi * k * j / len(values))
              for j, x in enumerate(values)) for k in range(len(values))]
assert all(abs(a - b) < 1e-9 for a, b in zip(transformed, direct))
rounded = [(round(z.real), round(z.imag)) for z in transformed]
assert rounded == [(10, 0), (-2, 2), (-2, 0), (-2, -2)]
print(rounded)  # Așteptat: [(10, 0), (-2, 2), (-2, 0), (-2, -2)]
```

### Aplicație și limite

FFT este utilă la analiza frecvențelor și la convoluții; pentru convoluție liniară trebuie adăugate suficiente zerouri, altfel apare suprapunere circulară. Implementarea are O(n log n) operații și O(n) memorie auxiliară maximă, incluzând copiile recursive active. Acceptă numai lungimi puteri ale lui doi și acumulează erori de rotunjire, spre deosebire de aritmetica exactă.

## Pagina 91. Algoritmi din teoria numerelor

Cum găsim rapid cel mai mare divizor comun și, uneori, inversul unui număr într-o aritmetică modulară? Algoritmul lui Euclid înlocuiește perechea a, b cu b și restul împărțirii lui a la b. Divizorii comuni rămân aceiași, deoarece un număr divide a și b exact când divide b și a−qb. Varianta extinsă urmărește și coeficienți întregi x, y astfel încât ax+by să fie egal cu restul curent. La terminare obținem identitatea lui Bézout: ax+by=gcd(a,b). Dacă acest divizor este unu, reducerea identității modulo b arată că x este inversul lui a. Exemplul păstrează coeficienții alături de resturi și verifică atât identitatea, cât și inversul. Dacă divizorul nu este unu, inversul modular nu există, indiferent cât de mult am căuta.

### Exemplu Python

```python
def extended_gcd(a, b):
    old_r, r = a, b
    old_x, x = 1, 0
    old_y, y = 0, 1
    while r != 0:
        quotient = old_r // r
        old_r, r = r, old_r - quotient * r
        old_x, x = x, old_x - quotient * x
        old_y, y = y, old_y - quotient * y
    return old_r, old_x, old_y

a, modulus = 17, 43
gcd, x, y = extended_gcd(a, modulus)
assert a * x + modulus * y == gcd == 1
inverse = x % modulus
assert inverse == 38
assert a * inverse % modulus == 1
other_gcd, _, _ = extended_gcd(6, 15)
assert other_gcd == 3  # Pentru 6 modulo 15 nu există invers.
print(gcd, inverse)  # Așteptat: 1 38
```

### Aplicație și limite

Euclid extins apare în congruențe, coduri și construcții criptografice. Codul presupune întregi pozitivi și nu tratează toate convențiile pentru semne. Sunt O(log min(a,b)) împărțiri, cu un număr constant de variabile întregi; costul în biți nu este constant, deoarece numerele pot fi mari. Nu folosi rezultatul ca invers fără verificarea divizorului comun.

## Pagina 92. Numere prime și criptografie

De ce apar numere prime în criptografie? În schema RSA, două prime distincte p și q definesc modulul n=pq. Pentru exemplul didactic, calculăm φ(n)=(p−1)(q−1), alegem exponentul public e coprim cu φ(n), apoi exponentul privat d, inversul lui e modulo φ(n). Criptarea ridică mesajul la puterea e modulo n, iar decriptarea ridică rezultatul la puterea d. Deoarece ed este congruent cu unu modulo φ(n), teoremele aritmeticii modulare recuperează mesajul; pentru mesajele care nu sunt coprime cu n, argumentul se aplică separat modulo p și q și se reunește prin teorema resturilor chineze. Codul folosește prime minuscule pentru a face relațiile verificabile. Nu reprezintă criptografie sigură: RSA brut este determinist, iar sistemele reale cer chei mari, padding standardizat și implementări auditate.

### Exemplu Python

```python
def is_prime(n):
    if n < 2:
        return False
    divisor = 2
    while divisor * divisor <= n:
        if n % divisor == 0:
            return False
        divisor += 1
    return True

p, q = 61, 53  # Numere intenționat mici: demonstrație, nu securitate.
assert p != q and is_prime(p) and is_prime(q)
n = p * q
phi = (p - 1) * (q - 1)
e = 17
d = pow(e, -1, phi)
assert (e * d) % phi == 1
message = 65
ciphertext = pow(message, e, n)
recovered = pow(ciphertext, d, n)
assert (n, d, ciphertext, recovered) == (3233, 2753, 2790, 65)
assert all(pow(pow(m, e, n), d, n) == m for m in [0, p, q, n - 1])
print(ciphertext, recovered)  # Așteptat: 2790 65
```

### Aplicație și limite

Exemplul clarifică rolul primelor și al inversului modular, nu oferă protecție pentru date. Verificarea primalității prin împărțiri costă O(√n) încercări, fiind nepotrivită pentru chei mari. Exponentierea modulară utilizează O(log e) înmulțiri modulare pentru criptare; costul fiecăreia depinde de biți. Pentru aplicații reale folosește biblioteci criptografice consacrate, nu acest cod.

## Pagina 93. String Matching

Cum găsim toate aparițiile unui șablon într-un text, inclusiv pe cele care se suprapun? Modelul de bază aliniază începutul șablonului cu fiecare poziție posibilă din text. La o aliniere comparăm caracterele în ordine până găsim o nepotrivire sau epuizăm șablonul. Dacă toate caracterele coincid, poziția este un rezultat. Corectitudinea vine din examinarea fiecărui început valid: o apariție nu poate începe în afara acestor poziții și nu este acceptată fără verificarea tuturor caracterelor sale. Exemplul folosește bucle explicite, nu o funcție de căutare ascunsă, pentru a expune munca repetată. După o potrivire avansăm cu o singură poziție, nu cu lungimea șablonului, astfel încât nu pierdem suprapunerile. Pentru șablonul gol alegem explicit convenția că există o apariție la fiecare graniță dintre caractere, inclusiv la capetele textului.

### Exemplu Python

```python
def naive_matches(text, pattern):
    n, m = len(text), len(pattern)
    if m == 0:
        return list(range(n + 1))
    positions = []
    for start in range(n - m + 1):
        matched = True
        for j in range(m):
            if text[start + j] != pattern[j]:
                matched = False
                break
        if matched:
            positions.append(start)
    return positions

positions = naive_matches("ababa", "aba")
assert positions == [0, 2]  # Aparițiile se suprapun.
assert naive_matches("abc", "abcd") == []
assert naive_matches("abc", "") == [0, 1, 2, 3]
assert naive_matches("aaaa", "aa") == [0, 1, 2]
print(positions)  # Așteptat: [0, 2]
```

### Aplicație și limite

Căutarea directă este utilă pentru texte mici și ca referință de testare pentru algoritmi mai sofisticați. În cazul nefavorabil consumă O(nm) timp, pentru text de lungime n și șablon de lungime m, cu O(1) spațiu auxiliar fără rezultate. Comparațiile sunt sensibile la majuscule și la reprezentarea Unicode; normalizarea textului este o problemă separată.

## Pagina 94. Knuth-Morris-Pratt

Căutarea directă recompară adesea caractere deja cunoscute. Knuth–Morris–Pratt evită această risipă memorând structura repetitivă a șablonului. Pentru fiecare prefix, tabela pi păstrează lungimea celui mai lung prefix propriu care este și sufix. Dacă avem j caractere potrivite și apare o nepotrivire, singurele continuări posibile sunt marginile prefixului deja recunoscut; următoarea încercare folosește pi[j−1]. Nu mutăm înapoi indicele textului. Invarianta căutării spune că j este lungimea unui prefix al șablonului egal cu sufixul textului parcurs. Tabela menține exact alternativele compatibile cu această proprietate, deci salturile nu pot omite o apariție. După o potrivire completă folosim aceeași regulă pentru a păstra suprapunerile. Deși există bucle interioare, fiecare creștere a lui j poate susține doar un număr limitat de scăderi, ceea ce explică timpul liniar.

### Exemplu Python

```python
def kmp(text, pattern):
    if not pattern:
        return list(range(len(text) + 1)), []
    pi = [0] * len(pattern)
    j = 0
    for i in range(1, len(pattern)):
        while j and pattern[i] != pattern[j]:
            j = pi[j - 1]
        if pattern[i] == pattern[j]:
            j += 1
        pi[i] = j
    found = []
    j = 0
    for i, char in enumerate(text):
        while j and char != pattern[j]:
            j = pi[j - 1]
        if char == pattern[j]:
            j += 1
        if j == len(pattern):
            found.append(i - len(pattern) + 1)
            j = pi[j - 1]  # Păstrăm posibilitatea suprapunerii.
    return found, pi

positions, pi = kmp("abababacaba", "ababa")
assert pi == [0, 0, 1, 2, 3]
assert positions == [0, 2]
assert kmp("aaaa", "aa")[0] == [0, 1, 2]
assert kmp("abc", "") == ([0, 1, 2, 3], [])
print(positions, pi)  # Așteptat: [0, 2] [0, 0, 1, 2, 3]
```

### Aplicație și limite

KMP este potrivit când dorim o limită deterministă pentru căutarea unui șablon fix, inclusiv în texte repetitive. Construirea tabelei și scanarea costă O(m+n), cu O(m) spațiu auxiliar, fără lista rezultatelor. Nu reseta j la zero după fiecare nepotrivire sau potrivire completă: ai pierde avantajul reutilizării și, în unele variante, suprapunerile.

## Pagina 95. Rabin-Karp și Suffix Arrays

Pentru căutări în text putem filtra pozițiile prin amprente sau putem prelucra anticipat toate sufixele. Rabin–Karp calculează un hash polinomial pentru șablon și pentru fiecare fereastră de aceeași lungime. Hashul ferestrei următoare se actualizează eliminând primul caracter și adăugând ultimul. Hashuri diferite exclud egalitatea, dar hashuri egale nu o dovedesc: coliziunile impun verificarea caracterelor. Prima parte a exemplului folosește intenționat un modul mic pentru a expune acest risc. Un suffix array păstrează indicii tuturor sufixelor, ordonați lexicografic; aparițiile unui șablon formează un interval în această ordine, căutabil prin comparații. A doua parte construiește doar acest index prin sortare directă, nu un algoritm eficient de construcție. Ordinea este corectă fiindcă cheia fiecărui indice este chiar sufixul său. Cele două metode schimbă diferit costul pregătirii datelor și al căutării.

### Exemplu Python

```python
def rabin_karp(text, pattern, base=5, modulus=13):
    n, m = len(text), len(pattern)
    assert 0 < m <= n
    def hash_value(fragment):
        value = 0
        for char in fragment:
            value = (base * value + ord(char)) % modulus
        return value
    target = hash_value(pattern)
    window = hash_value(text[:m])
    highest = pow(base, m - 1, modulus)
    found, collisions = [], 0
    for start in range(n - m + 1):
        if window == target:
            if text[start:start + m] == pattern:  # Verificare obligatorie.
                found.append(start)
            else:
                collisions += 1
        if start + m < n:
            window = ((window - ord(text[start]) * highest) * base
                      + ord(text[start + m])) % modulus
    return found, collisions

positions, collisions = rabin_karp("nabana", "a")  # 'n' și 'a' au același hash.
assert positions == [1, 3, 5] and collisions == 2
text = "banana"
suffix_array = sorted(range(len(text)), key=lambda i: text[i:])
assert suffix_array == [5, 3, 1, 0, 4, 2]
assert [text[i:] for i in suffix_array] == sorted(text[i:] for i in range(6))
print(positions, collisions, suffix_array)
# Așteptat: [1, 3, 5] 2 [5, 3, 1, 0, 4, 2]
```

### Aplicație și limite

Rabin–Karp ajută la filtrarea ferestrelor, iar un suffix array poate servi multe interogări pe același text. Verificările de coliziune pot duce la O(nm) timp, deși hashurile se actualizează în O(n); codul folosește O(m) spațiu temporar, fără rezultate. Sortarea cu sufixe copiate ocupă O(n²) spațiu și are limita O(n² log n) timp, nu costul construcțiilor specializate.

## Pagina 96. Machine Learning Algorithms

Cum construim o regulă de predicție din exemple, fără să scriem manual fiecare caz? Învățarea automată folosește date de antrenare pentru a defini sau ajusta un model, apoi îl evaluează pe date separate. Algoritmul celui mai apropiat vecin memorează exemplele etichetate și atribuie unui punct nou eticheta exemplului cel mai apropiat. Distanța euclidiană oferă o noțiune simplă de asemănare, iar compararea pătratelor distanțelor evită rădăcina pătrată. Exemplul separă explicit antrenarea de testare și rezolvă egalitățile prin ordinea datelor. Corectitudinea implementării înseamnă că alegem minimul distanțelor conform regulii, nu că prezicem sigur realitatea. Dacă normalizăm caracteristicile sau alegem parametri folosind testul, informația se scurge în antrenare și evaluarea devine optimistă. Chiar și un scor perfect pe câteva puncte nu dovedește generalizarea pe o populație nouă.

### Exemplu Python

```python
def squared_distance(a, b):
    assert len(a) == len(b)
    return sum((x - y) ** 2 for x, y in zip(a, b))

def predict(training, point):
    assert training
    best_index = 0
    best_distance = squared_distance(training[0][0], point)
    for i in range(1, len(training)):
        distance = squared_distance(training[i][0], point)
        if distance < best_distance:  # Egalitățile păstrează primul exemplu.
            best_index, best_distance = i, distance
    return training[best_index][1]

training = [((0, 0), "A"), ((0, 2), "A"),
            ((8, 8), "B"), ((8, 10), "B")]
# Testul nu este folosit pentru alegerea regulii sau transformarea datelor.
test = [((1, 1), "A"), ((9, 9), "B")]
predictions = [predict(training, point) for point, _ in test]
correct = sum(label == expected for label, (_, expected) in zip(predictions, test))
assert predictions == ["A", "B"]
assert correct == 2
print(predictions, correct)  # Așteptat: ['A', 'B'] 2
```

### Aplicație și limite

Cel mai apropiat vecin oferă o bază simplă pentru clasificare, dacă distanța reflectă asemănarea relevantă. Scări foarte diferite ale caracteristicilor pot domina rezultatul; orice scalare trebuie estimată numai pe antrenare. Pentru N exemple cu d caracteristici, o predicție costă O(Nd), iar stocarea O(Nd). Setul minuscul din exemplu ilustrează procedura, nu o estimare robustă a performanței.

## Pagina 97. Optimizarea modelelor

Cum ajustăm parametrii unui model pentru a micșora eroarea? Definim o funcție de pierdere, apoi deplasăm parametrii în sens opus gradientului, care indică direcția celei mai rapide creșteri locale. În exemplu modelul prezice w ori x, fără termen liber, iar pierderea este media pătratelor diferențelor față de ținte. Derivata față de w este media valorilor 2x(wx−y), deci putem calcula exact pasul de actualizare. Pentru datele alese, pierderea este o parabolă convexă cu minim unic la w=2. Gradient descent se apropie de acest minim dacă rata de învățare este suficient de mică; pentru această parabolă condiția este 0<rata<1/media(x²). O rată prea mare poate oscila sau diverge. Exemplul verifică scăderea pierderii pe datele de antrenare și păstrează un punct separat pentru evaluare, fără să garanteze aceeași evoluție pentru modele generale neconvexe.

### Exemplu Python

```python
training = [(1.0, 2.0), (2.0, 4.0), (3.0, 6.0)]
test = [(4.0, 8.0)]

def loss(weight, data):
    return sum((weight * x - y) ** 2 for x, y in data) / len(data)

def gradient(weight, data):
    return sum(2 * x * (weight * x - y) for x, y in data) / len(data)

rate = 0.1
mean_square_x = sum(x * x for x, _ in training) / len(training)
assert 0 < rate < 1 / mean_square_x  # Condiție pentru această parabolă.
weight = 0.0
history = [loss(weight, training)]
for _ in range(20):
    weight -= rate * gradient(weight, training)
    history.append(loss(weight, training))
assert all(after <= before for before, after in zip(history, history[1:]))
assert abs(weight - 2) < 1e-9
assert loss(weight, test) < 1e-15
print(round(weight, 6), round(loss(weight, test), 6))  # Așteptat: 2.0 0.0
```

### Aplicație și limite

Gradient descent antrenează regresii și modele diferențiabile mai complexe. Alegerea ratei, scalarea datelor și criteriul de oprire contează; scăderea erorii de antrenare nu exclude supraînvățarea. Codul face T pași pe N exemple, cu O(TN) timp și O(T) spațiu pentru istoric. În probleme neconvexe nu garantează atingerea optimului global, iar testul nu trebuie folosit pentru reglarea repetată a ratei.

## Pagina 98. Clasele P și NP

Ce înseamnă că o problemă este ușor de rezolvat sau ușor de verificat? Clasele P și NP se definesc pentru probleme de decizie, cu răspuns da sau nu, în funcție de lungimea codificării intrării. P conține probleme rezolvabile determinist în timp polinomial. NP conține probleme pentru care un răspuns afirmativ are un certificat de lungime polinomială, verificabil în timp polinomial. Pentru existența unei clici de mărime k, certificatul este lista celor k vârfuri: verificăm că sunt distincte și că toate perechile sunt muchii. Codul arată separat verificatorul și căutarea exhaustivă a unui certificat. Verificatorul justifică apartenența la NP, dar nu dovedește dificultatea problemei și nici inexistența unui algoritm mai bun. Știm că P este inclusă în NP; dacă cele două clase sunt egale rămâne o întrebare deschisă. NP nu înseamnă „nepolinomial”.

### Exemplu Python

```python
from itertools import combinations

vertices = set(range(5))
edges = {frozenset(pair) for pair in [(0, 1), (0, 2), (1, 2), (2, 3), (3, 4)]}

def verify_clique(certificate, k):
    if len(certificate) != k or len(set(certificate)) != k:
        return False
    if not set(certificate) <= vertices:
        return False
    return all(frozenset(pair) in edges for pair in combinations(certificate, 2))

def exhaustive_search(k):
    for candidate in combinations(sorted(vertices), k):
        if verify_clique(candidate, k):
            return candidate
    return None

assert verify_clique([0, 1, 2], 3)
assert not verify_clique([0, 0, 1], 3)
assert not verify_clique([1, 2, 3], 3)
certificate = exhaustive_search(3)
assert certificate == (0, 1, 2)
assert exhaustive_search(4) is None
print(certificate)  # Așteptat: (0, 1, 2)
```

### Aplicație și limite

Distincția dintre căutare și verificare ajută la evaluarea planificării și a problemelor combinatorii. Pentru k vârfuri, verificatorul face O(k²) teste de muchii, presupunând acces mediu constant în set. Căutarea prezentată examinează până la C(n,k) candidați și poate fi exponențială când k variază. Această limită descrie algoritmul, nu demonstrează o separare între P și NP.

## Pagina 99. NP-Completeness

Cum demonstrăm că o problemă este cel puțin la fel de dificilă ca una deja cunoscută? Folosim o reducere polinomială care transformă fiecare intrare a problemei cunoscute într-o intrare a problemei țintă și păstrează răspunsul. Direcția este esențială: pentru a demonstra dificultatea țintei, reducem din problema dificilă spre țintă. Exemplul transformă CLIQUE în VERTEX COVER. În complementul unui graf, o clică de k vârfuri devine o mulțime independentă de k vârfuri; celelalte n−k vârfuri acoperă toate muchiile. Reciproc, complementul unei acoperiri de cel mult n−k vârfuri conține o mulțime independentă de cel puțin k vârfuri, deci o clică în graful inițial. Construcția complementului este polinomială. Împreună cu NP-completitudinea cunoscută a CLIQUE și verificarea polinomială a unei acoperiri, aceasta justifică NP-completitudinea VERTEX COVER, fără să rezolve întrebarea P=NP.

### Exemplu Python

```python
from itertools import combinations

vertices = set(range(4))
all_pairs = {frozenset(pair) for pair in combinations(sorted(vertices), 2)}
graph = {frozenset(pair) for pair in [(0, 1), (0, 2), (1, 2), (2, 3)]}
complement = all_pairs - graph  # Reducerea: CLIQUE(G,k) -> COVER(complement,n-k).

def is_clique(chosen):
    return all(frozenset(pair) in graph for pair in combinations(chosen, 2))

def is_cover(chosen):
    chosen = set(chosen)
    return all(edge & chosen for edge in complement)

# Verificare exhaustivă numai pentru acest graf mic, nu solver eficient.
for k in range(len(vertices) + 1):
    has_clique = any(is_clique(c) for c in combinations(sorted(vertices), k))
    has_cover = any(is_cover(c) for c in combinations(sorted(vertices), len(vertices) - k))
    assert has_clique == has_cover
clique = {0, 1, 2}
cover = vertices - clique
assert is_clique(sorted(clique)) and is_cover(cover)
assert cover == {3}
print(sorted(cover))  # Așteptat: [3]
```

### Aplicație și limite

Reducerile permit transferul limitărilor teoretice între probleme de decizie. Construcția complementului costă O(n²) timp și spațiu; verificarea exhaustivă din exemplu este exponențială și servește doar ilustrației. NP-complet înseamnă apartenență la NP și dificultate cel puțin egală cu toate problemele din NP. Nu înseamnă că fiecare instanță concretă este imposibil de rezolvat eficient.

## Pagina 100. Approximation Algorithms

Ce putem garanta când optimizarea exactă este prea costisitoare? Un algoritm de aproximare întoarce o soluție admisibilă și dovedește o limită față de optim, nu doar un rezultat care pare bun. Pentru acoperirea minimă neponderată a vârfurilor, alegem o muchie rămasă, includem ambele capete și eliminăm toate muchiile incidente lor. Repetăm până nu mai rămâne nicio muchie. Muchiile alese nu au capete comune, deci formează o potrivire. Orice acoperire, inclusiv cea optimă, trebuie să conțină cel puțin un capăt pentru fiecare muchie din această potrivire; rezultă o limită inferioară egală cu numărul muchiilor alese. Algoritmul include exact de două ori atâtea vârfuri, deci obține o 2-aproximare. Soluția este admisibilă deoarece fiecare muchie eliminată atinge un vârf selectat. Garanția este pentru această problemă neponderată, nu pentru orice procedură greedy sau orice variantă ponderată.

### Exemplu Python

```python
from itertools import combinations

vertices = set(range(5))
edges = [(0, 1), (1, 2), (2, 3), (3, 4)]
remaining = edges[:]
cover = set()
matching = []
while remaining:
    u, v = remaining[0]  # Ordine fixă pentru rezultat determinist.
    matching.append((u, v))
    cover.update([u, v])
    remaining = [(a, b) for a, b in remaining
                 if a not in (u, v) and b not in (u, v)]

def covers(chosen):
    return all(u in chosen or v in chosen for u, v in edges)

# Optim exact numai pentru verificarea acestei instanțe minuscule.
optimum = next(size for size in range(len(vertices) + 1)
               if any(covers(set(candidate))
                      for candidate in combinations(sorted(vertices), size)))
assert covers(cover)
assert len({v for edge in matching for v in edge}) == 2 * len(matching)
assert len(matching) <= optimum
assert len(cover) <= 2 * optimum
assert sorted(cover) == [0, 1, 2, 3] and optimum == 2
print(sorted(cover), optimum)  # Așteptat: [0, 1, 2, 3] 2
```

### Aplicație și limite

Această 2-aproximare este utilă când dorim rapid o acoperire neponderată cu garanție demonstrabilă. Nu garantează optimul și nu se transferă automat la costuri diferite pe vârfuri. Filtrările repetate din cod costă O(E²), cu O(V+E) spațiu; algoritmul poate fi implementat și liniar. Calculul exact adăugat pentru comparație este exponențial și nu face parte din aproximare.
