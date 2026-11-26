# Cormen — Fundamentele algoritmilor

Sinteză originală în română, nu traducere sau reproducere a manualului. Pentru cititori care cunosc Python de bază. Fiecare exemplu se execută separat în Python 3 și include verificări și rezultate așteptate.

# Fundamentele algoritmilor

## Pagina 1. Ce este un algoritm?

Un algoritm este o succesiune finită și precisă de pași care transformă intrarea într-un rezultat conform cerinței. El precizează ce se face și în ce ordine, astfel încât să poată fi executat și verificat. Specificarea intrărilor și a rezultatului previne interpretările ambigue.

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

Algoritmul descrie metoda, iar programul este implementarea ei într-un limbaj precum Python. Mai multe programe pot realiza aceeași metodă, deși diferă prin sintaxă și detalii. Separarea lor ajută să verifici ideea înainte de a depana codul.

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

Un algoritm este corect dacă produce rezultatul cerut pentru orice intrare admisă și se termină. Contractul precizează intrările valide și rezultatul; demonstrația justifică toate cazurile, nu doar exemplele testate. Această rigoare descoperă erori pe care testele limitate le pot rata.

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

Invarianta unei bucle este o proprietate adevărată înaintea fiecărei iterații și explică progresul calculului. Se demonstrează că este adevărată la început, se păstrează după un pas și, la terminare, implică rezultatul dorit. Astfel, corectitudinea buclei devine un argument verificabil.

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

Analiza performanței estimează resursele consumate în funcție de mărimea intrării, nu de un singur calculator. De obicei măsurăm timpul și memoria și comparăm creșterea lor pentru intrări mari. Asta ajută să alegem o soluție care rămâne practică pe date reale.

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

Complexitatea temporală numără operațiile executate în funcție de dimensiunea n a intrării. Se poate analiza cazul cel mai rău, cel mai bun sau unul mediu, precizând care este folosit. Numărarea abstractă permite compararea algoritmilor independent de viteza mașinii.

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

Notația O(g(n)) exprimă o limită superioară asimptotică: timpul crește cel mult proporțional cu g(n), până la un factor constant, pentru n suficient de mare. Ea descrie ordinul de creștere și ignoră constantele și termenii mai mici. Nu înseamnă automat timpul exact sau cazul mediu.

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

Ω(g(n)) este o limită inferioară asimptotică, iar Θ(g(n)) afirmă că limita superioară și cea inferioară coincid până la constante. De exemplu, Θ(n) înseamnă creștere liniară. Distincția spune dacă avem doar o limită, sau ordinul de creștere exact.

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

Pentru n mare, funcțiile se ordonează după creștere: logaritmică, liniară, n log n, pătratică, exponențială și factorială. Factorii constanți contează la intrări mici, dar termenul dominant dictează comportamentul asimptotic. Ierarhia ajută să eviți metode care devin rapid impracticabile.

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

Insertion Sort construiește o secvență sortată, inserând fiecare element nou în poziția potrivită dintre cele deja procesate. La pasul i, prefixul anterior este sortat, iar deplasările fac loc elementului. Este simplu și eficient pentru date mici sau aproape sortate, dar are Θ(n²) în cazul nefavorabil.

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

Divide and Conquer împarte problema în subprobleme mai mici, le rezolvă recursiv și combină răspunsurile. Recursia se oprește la cazuri de bază suficient de simple. Metoda organizează soluții eficiente, dar costul împărțirii și combinării trebuie inclus.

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

Merge Sort împarte lista în jumătăți, le sortează recursiv și apoi le interclasează în timp liniar. Fiecare nivel al recursiei procesează n elemente, iar numărul nivelurilor este Θ(log n), deci timpul este Θ(n log n). Sortarea este stabilă, dar versiunea obișnuită folosește Θ(n) memorie auxiliară.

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

Recursivitatea rezolvă o problemă apelând aceeași procedură pentru instanțe mai mici, până la un caz de bază. Fiecare apel trebuie să progreseze spre acel caz și apoi să combine rezultatele. Ea poate simplifica raționamentul, dar folosește stivă și poate repeta calcule.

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

O relație de recurență descrie costul recursiv prin costul apelurilor mai mici și munca din afara lor. Cazul de bază fixează valoarea la oprire. Rezolvarea relației dezvăluie creșterea timpului, cu condiția ca modelul să includă toate operațiile relevante.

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

Teorema Master oferă soluții asimptotice unor recurențe de forma T(n)=aT(n/b)+f(n). Se compară f(n) cu n^(log_b a), iar cazurile teoremei determină termenul dominant, sub ipotezele ei de regularitate. Nu se aplică oricărei recurențe; verificarea formei și condițiilor este esențială.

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

Un algoritm randomizat folosește aleatoriu pentru a ghida pașii, astfel încât performanța sau rezultatul să fie analizat probabilistic. În Quicksort randomizat, de pildă, pivotul este ales la întâmplare; timpul așteptat este Θ(n log n), deși cazul cel mai rău rămâne Θ(n²). Aleatoriul reduce riscul tiparelor nefavorabile, nu elimină orice caz rău.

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

Un heap binar este un arbore aproape complet reprezentat de obicei într-o listă, cu părintele și copiii calculați din indici. Proprietatea heap impune ca fiecare părinte să fie cel puțin la fel de mare ca fiii într-un max-heap, sau cel mult la fel într-un min-heap. Înălțimea Θ(log n) permite acces rapid la extremă și actualizări eficiente.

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

Heapify repară proprietatea heap într-un nod, presupunând că subarborii copiilor sunt deja heap-uri. Compară nodul cu fiii și îl coboară prin schimburi până ajunge în poziția potrivită. Costă O(log n), iar aplicarea bottom-up construiește heap-ul în Θ(n), nu Θ(n log n).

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

Heap Sort construiește un max-heap, apoi schimbă rădăcina cu ultimul element din zona activă și repară heap-ul rămas. Fiecare extragere costă O(log n), astfel timpul este Θ(n log n). Sortarea este in-place, dar nu stabilă.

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

Coada cu priorități păstrează elemente asociate cu priorități și permite accesul la prioritatea minimă sau maximă. Heap-ul oferă de regulă consultare O(1) și inserare ori extragere O(log n). Structura este utilă când următorul element trebuie ales după prioritate, nu după ordinea sosirii.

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

Quicksort alege un pivot, împarte elementele în jurul lui și sortează recursiv cele două părți. Partiționarea costă Θ(n); împărțiri echilibrate dau Θ(n log n), iar cele foarte dezechilibrate pot da Θ(n²). Algoritmul este adesea rapid în practică și poate sorta in-place.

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

Partiționarea rearanjează o secvență astfel încât elementele de o parte a pivotului respectă o relație, iar celelalte sunt de cealaltă parte. Ea finalizează poziția pivotului fără a sorta complet subsecvențele. Invariantele de indici și convenția privind egalitățile sunt cruciale pentru corectitudine.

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

Quicksort randomizat alege pivotul aleatoriu înainte de partiționare. Nicio alegere nu garantează echilibru, dar timpul așteptat este Θ(n log n), indiferent de ordinea inițială fixă a datelor. Cazul cel mai rău rămâne Θ(n²), deși alegerile sale repetate sunt improbabile.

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

Orice sortare bazată numai pe comparații are în cazul cel mai rău Ω(n log n) comparații. Există n! ordini posibile, iar fiecare comparație furnizează doar informație limitată; arborele de decizie trebuie să distingă toate ordonările. Sortările liniare evită limita folosind informații suplimentare despre chei.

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

Counting Sort numără de câte ori apare fiecare cheie dintr-un domeniu întreg limitat, apoi calculează pozițiile de ieșire. Timpul este Θ(n+k), pentru n elemente și domeniu de mărime k, și poate fi stabil dacă poziționarea este făcută corect. Este util când k nu este mult mai mare decât n, dar nu este sortare prin comparații.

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

Radix Sort sortează cheile cifră cu cifră, folosind o metodă stabilă pentru fiecare poziție. Stabilitatea păstrează ordinea stabilită de cifrele procesate anterior. Pentru d cifre și sortare liniară pe fiecare cifră, timpul este Θ(d(n+k)); eficiența depinde de reprezentare și domeniu.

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

Bucket Sort distribuie valorile în găleți, sortează fiecare găleată și concatenează rezultatele. Pentru valori distribuite aproximativ uniform într-un interval, timpul așteptat poate fi Θ(n). În cazul unei distribuții concentrate, o găleată poate conține aproape toate valorile, deci performanța depinde de ipoteza distribuției.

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

Selecția caută elementul de rang i, de exemplu mediana, fără a sorta întreaga secvență. Rangul definește câte valori sunt mai mici sau egale, conform convenției stabilite. Evitarea ordonării complete poate reduce munca atunci când este necesar doar un element.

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

Quickselect partiționează în jurul unui pivot și continuă numai în partea care conține rangul cerut. Timpul așteptat este Θ(n), dar cazul cel mai rău Θ(n²) apare la pivoturi sistematic dezechilibrate. El găsește rangul dorit fără a sorta restul elementelor.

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

Mediana medianelor împarte datele în grupuri mici, găsește medianele lor și alege recursiv pivot din aceste mediane. Pivotul astfel obținut garantează că o fracțiune constantă a elementelor este eliminată în fiecare pas. Selecția deterministă are timp O(n) în cel mai rău caz, cu un cost constant practic mai mare decât Quickselect.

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

O structură de date organizează informația pentru a face anumite operații eficiente. Alegerea ei implică compromisuri între căutare, inserare, ștergere, memorie și păstrarea ordinii. Potrivirea cu operațiile dominante contează mai mult decât alegerea unei structuri populare.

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

Un array păstrează elementele contiguu și permite acces indexat O(1), dar inserarea în mijloc poate necesita deplasări Θ(n). O listă înlănțuită leagă noduri prin referințe și permite inserare locală O(1) dacă nodul este cunoscut, însă accesul la poziția i costă Θ(n). Structura potrivită depinde de tiparul accesărilor.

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

Un stack respectă LIFO: ultimul element introdus este primul eliminat; o queue respectă FIFO: primul intrat este primul ieșit. Ambele susțin inserarea și eliminarea la capătul potrivit în O(1) cu implementare adecvată. Stack-ul modelează apelurile recursive, iar coada procesarea în ordinea sosirii.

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

Un hash table transformă o cheie într-un indice printr-o funcție hash și stochează valoarea în acel loc sau într-un grup asociat. Operațiile sunt O(1) în medie când distribuția este bună și factorul de încărcare controlat, dar O(n) în cazul cel mai rău. Nu păstrează automat ordinea cheilor.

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

Coliziunea apare când chei diferite obțin același indice hash. Lanțurile stochează mai multe elemente într-o poziție, iar adresarea deschisă caută altă poziție liberă. Orice tabel hash trebuie să trateze coliziunile corect; calitatea funcției influențează performanța, nu corectitudinea mecanismului.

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

În adresarea deschisă toate elementele sunt stocate în tabel, iar la coliziune se sondează o secvență de poziții. Căutarea trebuie să urmeze exact aceeași secvență ca inserarea, iar ștergerea necesită marcaj special pentru a nu întrerupe căutările. Performanța scade când tabelul se umple.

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

Hashing-ul aleatorizat alege o funcție hash dintr-o familie pentru a limita coliziunile nefavorabile. Sub ipotezele familiei, numărul așteptat de coliziuni rămâne controlat chiar pentru chei alese adversarial. Probabilitatea este o garanție de performanță, nu promisiunea absenței coliziunilor.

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

Un arbore binar de căutare păstrează pentru fiecare nod cheile mai mici în subarborele stâng și cele mai mari în cel drept, conform regulii pentru duplicate. Căutarea urmează o singură ramură și costă O(h), unde h este înălțimea. Dacă arborele se dezechilibrează, h poate ajunge n.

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

Parcurgerile vizitează nodurile arborelui în ordini diferite: in-order, pre-order și post-order. Într-un BST, in-order produce cheile în ordine sortată. Alegerea ordinii potrivite permite procesare sistematică în timp Θ(n).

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

Căutarea, inserarea și ștergerea într-un BST urmează comparațiile de chei și depind de înălțimea h, având cost O(h). La ștergere, un nod cu doi copii este înlocuit de succesorul sau predecesorul său, păstrând ordinea. Fără echilibrare, înălțimea poate fi liniară.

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

Un arbore echilibrat menține înălțimea proporțională cu log n prin reguli și reechilibrări după actualizări. Astfel, căutarea și modificările rămân de regulă O(log n), în loc să ajungă O(n). Costul suplimentar al echilibrării cumpără performanță previzibilă.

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

Un Red-Black Tree este un arbore de căutare binar ale cărui noduri au culori și respectă reguli care limitează dezechilibrul. Aceste reguli garantează înălțime O(log n), deci căutare și actualizări logaritmice. Recolorările și rotațiile păstrează invariantul după inserări și ștergeri.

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

O rotație schimbă local legăturile dintre un nod, copilul său și subarborii lor, păstrând ordinea de căutare. Ea modifică forma și înălțimea fără a reordona cheile. Rotațiile sunt operații de bază pentru reechilibrarea arborilor.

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

Python oferă structuri cu comportamente diferite: listă dinamică, dicționar hash și set, între altele. Dicționarele și seturile au operații medii O(1), iar listele oferă acces indexat O(1) și inserări la început costisitoare. Cunoașterea acestor compromisuri ajută la implementări simple și eficiente.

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

Programarea dinamică rezolvă o problemă prin combinarea răspunsurilor la subprobleme și memorarea rezultatelor reutilizabile. Ea este potrivită când există substructură optimă și subprobleme suprapuse. Definirea stărilor și a relației de recurență transformă căutarea repetitivă într-un calcul controlat.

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

Substructura optimă înseamnă că o soluție optimă conține soluții optime pentru subproblemele relevante. Această proprietate justifică descompunerea unei probleme și combinarea răspunsurilor locale. Fără ea, o recurență bazată pe subsoluții optime poate rata soluția globală.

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

Subproblemele sunt suprapuse când aceeași instanță mai mică apare în mai multe ramuri ale recursiei. Calcularea repetată poate duce la timp exponențial, chiar dacă numărul subproblemelor distincte este mic. Memorarea fiecărui rezultat permite reutilizarea lui.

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

Memoizarea este o strategie top-down: funcția recursivă salvează rezultatul fiecărei stări și îl reutilizează la apelurile ulterioare. Se calculează numai stările accesate, dar recursia consumă stivă. Timpul depinde de numărul stărilor distincte și de costul tranzițiilor.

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

Tabularea este abordarea bottom-up: se completează un tabel în ordinea în care dependențele sunt deja calculate. Evită stiva recursivă și face explicită ordinea de procesare, dar poate calcula stări care nu sunt necesare. Ordinea corectă respectă dependențele recurenței.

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

La problema tăierii unei bare, se caută împărțirea care maximizează venitul total pentru lungimea dată. Recurența încearcă fiecare prim segment și adaugă venitul optim pentru rest; memorarea evită repetarea acelorași lungimi. Soluția arată cum o alegere locală nu trebuie confundată cu una optimă global.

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

Cea mai lungă subsecvență comună găsește cea mai lungă secvență păstrată în aceeași ordine în două șiruri, fără a cere poziții consecutive. Tabelul compară prefixe: la caractere egale extinde soluția diagonală, iar altfel păstrează maximul celor două variante. Pentru lungimi m și n, timpul este O(mn).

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

Înmulțirea înlănțuită a matricilor caută plasarea parantezelor cu cel mai mic număr de operații scalare, fără a schimba ordinea matricilor. Recurența încearcă fiecare punct de separare și combină costurile optime ale intervalelor. Programarea dinamică reduce o căutare exponențială la Θ(n³) timp și Θ(n²) memorie.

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

Un algoritm greedy face la fiecare pas alegerea locală care pare cea mai bună și nu o revizuiește. El este corect numai când structura problemei justifică faptul că o alegere optimă local poate conduce la o soluție globală optimă. Demonstrația proprietății greedy este esențială, nu intuiția singură.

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

Problema selectării activităților cere alegerea unui număr maxim de intervale fără suprapunere. Alegând repetat activitatea compatibilă care se termină cel mai devreme, rămâne cât mai mult timp pentru celelalte. Pentru această problemă, argumentul de schimb demonstrează că strategia greedy este optimă.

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

Codarea Huffman construiește coduri de lungimi variabile, prefix-free, astfel încât caracterele frecvente primesc coduri mai scurte. Algoritmul unește repetat cele două frecvențe minime într-un arbore. Rezultă un cod cu lungime totală minimă pentru frecvențele date, util la comprimare fără pierderi.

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

O alegere greedy nu este întotdeauna optimă, deoarece cea mai bună decizie imediată poate bloca o combinație globală mai bună. De exemplu, un sistem de monede arbitrar poate necesita mai multe monede decât o combinație care începe cu o valoare mai mică. Trebuie demonstrată proprietatea greedy sau folosită o metodă precum programarea dinamică.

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

Analiza amortizată estimează costul mediu pe operație pentru orice secvență, fără ipoteze probabilistice. O operație rară și scumpă poate fi compensată de multe operații ieftine; metodele agregată, contabilă și potențială formalizează acest lucru. Rezultatul oferă o limită per operație pe termen lung.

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

O structură augmentată păstrează în fiecare nod informații suplimentare pentru a răspunde eficient la întrebări noi. Informația trebuie actualizată corect la inserări, ștergeri și reechilibrări, de obicei din datele copiilor. Augmentarea accelerează interogările, dar mărește costul și complexitatea actualizărilor.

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

Un arbore de statistici de ordine augmentă un arbore echilibrat cu mărimea fiecărui subarbore. Aceste mărimi permit găsirea elementului de rang i sau a rangului unei chei în O(log n). Actualizarea informației la rotații păstrează eficiența operațiilor.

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

Un arbore de intervale stochează intervale într-un arbore de căutare augmentat cu limita maximă din fiecare subarbore. Această valoare permite eliminarea rapidă a subarborilor care nu pot intersecta intervalul căutat. Interogarea găsește un interval care se suprapune în O(log n) pentru structurarea standard.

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

Un B-tree este un arbore de căutare cu mulți copii per nod, proiectat să reducă numărul de accesări la disc. Nodurile sunt menținute suficient de pline, iar toate frunzele au aceeași adâncime. Înălțimea mică face B-tree-urile potrivite pentru baze de date și fișiere mari.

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

Accesarea memoriei nu are același cost la toate nivelurile: cache-ul este rapid și mic, iar memoria principală și stocarea sunt mai lente. Algoritmii care accesează date apropiate și secvențial profită de localitatea cache-ului și reduc transferurile costisitoare. De aceea, numărul operațiilor abstracte nu descrie întotdeauna viteza reală.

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

Disjoint-set menține o colecție de mulțimi disjuncte și oferă Find pentru identificarea reprezentantului și Union pentru combinare. Reprezentarea prin pădure de arbori permite gruparea elementelor fără a lista repetat membrii. Este folosită, de exemplu, pentru a detecta componentele unui graf.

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

Union by rank atașează arborele mai puțin înalt sub cel mai înalt, iar path compression leagă nodurile vizitate direct de rădăcină. Împreună, aceste optimizări fac operațiile aproape constante amortizat, cu factorul invers Ackermann α(n). Ele accelerează mult secvențe mari de Find și Union.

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

Alegerea structurii de date pornește de la operațiile și garanțiile necesare, nu doar de la familiaritate. Hash table, arbore, listă și heap favorizează tipare diferite de căutare, ordine și actualizare. Evaluarea timpului, memoriei și constrângerilor conduce la o alegere potrivită.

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

Un graf modelează obiecte ca vârfuri și relațiile dintre ele ca muchii. Poate fi orientat sau neorientat, ponderat sau neponderat, iar reprezentarea prin liste de adiacență ori matrice schimbă costurile operațiilor. Grafurile descriu rețele, dependențe și multe alte probleme.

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

BFS explorează graful în straturi, folosind o coadă pentru a procesa întâi vârfurile descoperite mai devreme. În graf neponderat, găsește distanțele minime în număr de muchii de la sursă și costă O(V+E) cu liste de adiacență. Marcarea la descoperire previne procesarea repetată.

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

DFS explorează cât mai adânc o ramură înainte de a reveni, folosind recursie sau o stivă. Marcajele de vizitare împiedică buclele infinite în grafuri cu cicluri. Timpul este O(V+E), iar arborele de căutare dezvăluie structura conexiunilor.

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

În DFS, muchiile și nodurile se clasifică după momentele de descoperire și finalizare. În graf orientat, muchiile înapoi indică existența unui ciclu, iar timpii de finalizare susțin sortarea topologică. Proprietățile depind de definițiile temporale și de tipul grafului.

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

Sortarea topologică ordonează vârfurile unui DAG astfel încât fiecare muchie să meargă de la un element anterior la unul ulterior. Se poate obține prin ordinea inversă a finalizării în DFS sau prin eliminarea repetată a vârfurilor cu grad de intrare zero. Dacă există ciclu, o asemenea ordine nu există.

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

Componentele tare conexe grupează vârfurile unui graf orientat care se pot ajunge reciproc. Algoritmii precum Kosaraju folosesc DFS, timpii de finalizare și graful transpus pentru a identifica aceste grupuri în O(V+E). Comprimarea fiecărei componente produce un DAG.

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

Un arbore parțial de cost minim conectează toate vârfurile unui graf neorientat ponderat cu suma greutăților minimă și fără cicluri. Proprietățile de tăietură și ciclu justifică alegeri sigure ale muchiilor. Problema modelează, de exemplu, conectarea unei rețele la cost redus.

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

O tăietură împarte vârfurile în două grupuri, iar muchiile care o traversează leagă grupurile. Muchia minimă care traversează o tăietură respectată de muchiile deja alese este sigură pentru un arbore parțial minim. Proprietatea oferă baza corectitudinii algoritmilor Kruskal și Prim.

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

Kruskal sortează muchiile crescător și adaugă o muchie dacă unește două componente diferite. Structura disjoint-set detectează eficient ciclurile, iar proprietatea tăieturii justifică fiecare alegere. Timpul este O(E log E), dominat de sortarea muchiilor.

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

Prim crește un singur arbore, adăugând mereu muchia cea mai ieftină care îl conectează la un vârf din afară. O coadă cu priorități gestionează costurile minime, iar proprietatea tăieturii justifică alegerea. Timpul depinde de reprezentare și implementarea cozii.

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

Problema drumurilor minime caută costul minim al unei căi între vârfuri, cu sau fără sursă fixă. Muchiile pot avea ponderi negative, însă un ciclu negativ accesibil face distanța nedefinită pentru vârfurile atinse. Alegerea algoritmului depinde de semnul ponderilor și de structura grafului.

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

Dijkstra menține distanțe estimate și finalizează repetat vârful cu estimarea minimă, relaxând muchiile sale. Este corect când ponderile muchiilor sunt nenegative; ponderi negative pot invalida o distanță deja finalizată. Cu o coadă cu priorități, complexitatea uzuală este O((V+E) log V).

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

Bellman-Ford relaxează toate muchiile de până la V−1 ori, permițând căilor să se extindă treptat. Funcționează și cu ponderi negative, iar o iterație suplimentară detectează cicluri negative accesibile. Timpul O(VE) îl face mai lent decât Dijkstra în multe grafuri.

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

Într-un DAG, drumurile minime se calculează procesând vârfurile în ordine topologică și relaxând muchiile o singură dată. Ordinea garantează că toate distanțele predecesorilor sunt gata înaintea unui vârf. Timpul O(V+E) permite și ponderi negative, deoarece graful nu are cicluri.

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

Floyd-Warshall calculează distanțele minime între toate perechile de vârfuri prin introducerea treptată a fiecărui vârf ca intermediar permis. Recurența compară distanța existentă cu ruta prin vârful k; timpul este Θ(V³), iar memoria Θ(V²). Un ciclu negativ se poate detecta prin distanță diagonală negativă.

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

Fluxul maxim trimite cât mai multă cantitate de la sursă la destinație, respectând capacitățile muchiilor și conservarea fluxului în celelalte vârfuri. Algoritmii caută drumuri reziduale și măresc fluxul până când nu mai există o cale de augmentare. Teorema flux maxim–tăietură minimă leagă rezultatul de capacitatea unei tăieturi.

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

Potrivirea bipartită alege muchii între două grupuri astfel încât niciun vârf să nu fie folosit de două ori. Problema se poate transforma în flux maxim, cu capacitate unu pe muchii și legături de la sursă și la destinație. Transformarea reutilizează algoritmi generali și oferă o interpretare clară a potrivirii.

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

Algoritmii paraleli împart calculul între procesoare care lucrează simultan. Paralelizarea este utilă numai dacă munca poate fi împărțită și costul comunicării și sincronizării nu domină. Analiza trebuie să considere atât numărul de operații, cât și dependențele.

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

Work este numărul total de operații, iar span este lungimea celui mai lung lanț de dependențe secvențiale. Cu P procesoare, timpul este cel puțin max(Work/P, Span), iar speedup-ul compară timpul secvențial cu cel paralel. Span-ul limitează accelerarea posibilă indiferent de numărul de procesoare.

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

Un algoritm online ia decizii pe măsură ce datele sosesc, fără să cunoască viitorul. El trebuie să funcționeze pentru fiecare prefix al intrării, spre deosebire de un algoritm offline care vede totul dinainte. Această restricție apare în planificare, cache-uri și servicii în timp real.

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

Analiza competitivă compară costul unui algoritm online cu cel al unei soluții offline optime pentru aceeași secvență. Raportul competitiv este limita cea mai nefavorabilă, uneori cu un termen aditiv pentru inițializare. El măsoară calitatea deciziilor fără a presupune o distribuție probabilistică a cererilor.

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

Operațiile pe matrici includ adunarea, înmulțirea și transpunerea, iar costul depinde de dimensiuni și de ordinea accesului la memorie. Înmulțirea standard a două matrici n×n folosește Θ(n³) operații scalare. Reprezentarea și localitatea datelor influențează și timpul măsurat.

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

Algoritmul Strassen împarte matricile în blocuri și folosește șapte înmulțiri recursive în loc de opt, compensând cu adunări. Recurența conduce la timpul Θ(n^(log₂7)), aproximativ O(n^2.81). Pentru matrici mici, constantele și aranjarea datelor pot face metoda standard mai rapidă.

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

Programarea liniară optimizează o funcție liniară supusă unor constrângeri liniare asupra variabilelor. Regiunea fezabilă este un poliedru, iar pentru probleme bounded un optim există într-un vârf. Modelarea corectă este crucială; algoritmii practici rezolvă eficient multe instanțe, deși forma generală are subtilități de complexitate.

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

Transformata Fourier rapidă calculează coeficienții polinomiali în reprezentarea frecvențelor prin împărțirea problemei în părți pare și impare. Recurența reduce timpul de la Θ(n²) al evaluării directe la Θ(n log n). FFT accelerează înmulțirea polinoamelor și aplicații precum procesarea semnalelor.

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

Algoritmii din teoria numerelor operează cu întregi, divizibilitate, resturi și congruențe. Algoritmul lui Euclid găsește cel mai mare divizor comun eficient, iar aritmetica modulară permite calcule pe numere foarte mari fără a le păstra integral. Aceste idei susțin criptografia și verificarea numerică.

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

Numerele prime au exact doi divizori pozitivi, iar factorizarea lor este centrală în aritmetica modulară. Criptografia RSA se bazează pe dificultatea practică a factorizării produsului a două prime mari, deși înmulțirea și exponențierea modulară sunt eficiente. Siguranța depinde de dimensiunea cheilor și de amenințările algoritmice.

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

Potrivirea de șiruri caută aparițiile unui model într-un text. Căutarea directă poate necesita O(nm), iar algoritmi mai avansați folosesc informația din model pentru a evita comparații repetate. Aplicațiile includ căutare textuală și analiză de secvențe.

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

KMP preprocesează modelul într-un tabel de prefixe care indică cât din potrivire poate fi păstrat după o nepotrivire. Textul nu este parcurs înapoi, astfel că potrivirea costă O(n+m). Tabelul exploatează prefixele care sunt și sufixe pentru a evita comparațiile inutile.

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

Rabin-Karp compară hash-uri ale ferestrelor textului cu hash-ul modelului și actualizează hash-ul eficient la deplasare. Coliziunile impun verificarea caracterelor, iar timpul așteptat este O(n+m), cu un caz nefavorabil mai lent. Suffix array-ul ordonează sufixele textului și permite căutări prin căutare binară, după o preprocesare potrivită.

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

Algoritmii de învățare automată ajustează un model din exemple pentru a prezice sau clasifica date noi. Datele de antrenare determină parametrii, iar evaluarea pe date separate estimează generalizarea. Modelul poate învăța tipare utile, dar și zgomot sau părtiniri din date.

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

Optimizarea modelelor alege parametrii care reduc o funcție de pierdere, adesea folosind gradientul și pași repetati de actualizare. Rata de învățare controlează mărimea pașilor, iar regularizarea limitează complexitatea pentru a reduce supraînvățarea. Minimizarea pierderii de antrenare nu garantează performanță bună pe date noi.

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

Clasa P cuprinde probleme de decizie rezolvabile în timp polinomial, iar NP cuprinde probleme ale căror soluții pot fi verificate în timp polinomial. P este inclusă în NP, dar nu se știe dacă P=NP. Distincția oferă un limbaj pentru a discuta dificultatea computațională.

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

O problemă este NP-completă dacă aparține NP și orice problemă din NP se reduce la ea în timp polinomial. O astfel de problemă este cel puțin la fel de grea ca toate problemele din NP; un algoritm polinomial pentru una ar implica P=NP. Reducerile permit transferul dovezilor de dificultate între probleme.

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

Un algoritm de aproximare produce în timp practic o soluție aproape optimă și oferă o limită matematică asupra erorii. Raportul de aproximare compară valoarea soluției cu optimul, cu definiția ajustată pentru minimizare sau maximizare. Astfel, pentru probleme grele se obțin garanții controlate când optimul exact este prea costisitor.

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
