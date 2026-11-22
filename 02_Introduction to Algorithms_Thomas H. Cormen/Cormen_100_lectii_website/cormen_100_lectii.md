# Cormen — Fundamentele algoritmilor

**Sinteză originală în română, structurată în 100 de lecții**

Inspirată de temele tratate în *Introduction to Algorithms*, ediția a IV-a (Cormen, Leiserson, Rivest, Stein). Nu reprezintă traducerea cărții și nici reproducerea literală a răspunsurilor din conversație.

Material pregătit pentru website personal: fiecare lecție conține ideea centrală, un exemplu și relevanța practică.

---

# Fundamentele algoritmilor

## Pagina 1. Ce este un algoritm?

Un algoritm este o succesiune finită de instrucțiuni precise care transformă date de intrare într-un rezultat. Trebuie să fie neambiguu, să se termine și să rezolve problema specificată.

**Exemplu:** max([3500, 7200, 4100, 9500])

**Aplicație practică:** O analiză de date începe prin definirea exactă a intrărilor, a operațiilor și a rezultatului.

## Pagina 2. Algoritm versus program

Algoritmul reprezintă metoda logică, programul este implementarea într-un limbaj, iar structura de date determină organizarea informației. Aceeași metodă poate fi implementată în Python, Java sau C++.

**Exemplu:** Algoritm: găsește maximul; program: codul Python care îl calculează.

**Aplicație practică:** Nu confunda cunoașterea sintaxei Pandas cu înțelegerea problemei și a complexității ei.

## Pagina 3. Corectitudinea algoritmilor

Corectitudinea înseamnă obținerea rezultatului cerut pentru toate intrările valide. Specificația trebuie să precizeze cazuri-limită, cum ar fi lista goală. Testarea oferă dovezi empirice, demonstrația justifică generalitatea.

**Exemplu:** max([]) produce o eroare: ce rezultat ar trebui să fie definit pentru intrarea goală?

**Aplicație practică:** Validează ipotezele și tratează explicit datele lipsă, tipurile greșite și intrările goale.

## Pagina 4. Invariantele buclelor

O invariantă este o proprietate păstrată la fiecare iterație. Demonstrezi inițializarea, menținerea și consecința la terminare. La găsirea maximului, după k pași variabila maxim este maximul primelor k elemente.

**Exemplu:** Parcurge valorile și actualizează maxim numai dacă valoarea curentă este mai mare.

**Aplicație practică:** Invariantele sunt utile pentru a verifica transformări iterative și algoritmi de procesare.

## Pagina 5. De ce analizăm performanța?

Algoritmi corecți pot avea costuri foarte diferite. Comparațiile tuturor perechilor cresc pătratic, pe când o abordare cu set poate detecta duplicate în timp așteptat liniar.

**Exemplu:** Două bucle imbricate față de un set care înregistrează valori văzute.

**Aplicație practică:** Pentru milioane de rânduri, alegerea algoritmului contează adesea mai mult decât micro-optimizarea codului.

## Pagina 6. Complexitatea temporală

Timpul se descrie ca funcție de mărimea intrării n. O buclă simplă este adesea O(n); două bucle complete imbricate O(n²). Big O nu reprezintă secunde măsurate.

**Exemplu:** for x in date: ...  → O(n); for x in date: for y in date: ... → O(n²).

**Aplicație practică:** Estimează mai întâi numărul de operații dominante.

## Pagina 7. Notația Big O

O(g(n)) exprimă o limită superioară asimptotică: există constante c și n0 astfel încât f(n) ≤ c·g(n) pentru n≥n0. Pentru 3n²+5n+10, limita relevantă este O(n²).

**Exemplu:** 3*n*n + 5*n + 10 crește asimptotic ca n².

**Aplicație practică:** Folosim Big O pentru scalabilitate, fără a ignora constantele practice.

## Pagina 8. Big Omega și Big Theta

Ω(g(n)) este o limită inferioară asimptotică; Θ(g(n)) oferă ambele limite, inferioară și superioară. Aceste notații nu sunt sinonime universale pentru best case și worst case.

**Exemplu:** 5n+10 = Θ(n).

**Aplicație practică:** Precizează separat ce caz analizezi: favorabil, mediu, nefavorabil sau așteptat.

## Pagina 9. Ierarhia complexităților

Costurile uzuale includ O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ) și O(n!). Algoritmii exponențiali devin rapid impracticabili pentru intrări mari, dar constantele pot conta pe intrări mici.

**Exemplu:** Căutare binară: O(log n); parcurgere: O(n); perechi: O(n²).

**Aplicație practică:** Nu alege algoritmul numai după notație: măsoară și performanța reală.

## Pagina 10. Insertion Sort

Construiește un prefix sortat și introduce fiecare element nou în poziția corectă. Este stabil și folosește memorie auxiliară constantă. Favorabil Θ(n), nefavorabil Θ(n²).

**Exemplu:** [8,3,6,2] → [3,8,6,2] → [3,6,8,2] → [2,3,6,8].

**Aplicație practică:** Util pentru colecții mici ori aproape sortate.

## Pagina 11. Divide and Conquer

Strategia are trei pași: împarte problema, rezolvă subproblemele și combină rezultatele. Poate reduce radical numărul de operații atunci când subproblemele sunt echilibrate.

**Exemplu:** Merge Sort împarte lista în jumătăți și apoi interclasează rezultate sortate.

**Aplicație practică:** Caută structuri repetitive înainte de a construi o soluție monolitică.

## Pagina 12. Merge Sort

Împarte recursiv lista în două, sortează jumătățile și le interclasează. Recurența T(n)=2T(n/2)+Θ(n) conduce la Θ(n log n). O implementare standard folosește O(n) memorie auxiliară.

**Exemplu:** [8,3,6,2] → [3,8] + [2,6] → [2,3,6,8].

**Aplicație practică:** Este stabil dacă, la egalitate, selectezi mai întâi elementul din stânga.

## Pagina 13. Recursivitatea

O funcție rezolvă problema apelându-se pentru instanțe mai mici. Are nevoie de un caz de bază și de progres către acesta. În Python, adâncimea recursiei este limitată.

**Exemplu:** factorial(n) = 1 dacă n=0, altfel n·factorial(n-1).

**Aplicație practică:** Potrivită pentru arbori, divide-and-conquer și definiții inductive.

## Pagina 14. Relațiile de recurență

Costul unui algoritm recursiv poate fi exprimat prin costul subproblemelor. Pentru căutare binară T(n)=T(n/2)+Θ(1), deci Θ(log n). Pentru Merge Sort T(n)=2T(n/2)+Θ(n).

**Exemplu:** Înjumătățirea repetată a unei liste necesită aproximativ log₂(n) niveluri.

**Aplicație practică:** Recurența face legătura dintre structura codului și costul său.

## Pagina 15. Teorema Master

Pentru recurențe de forma T(n)=aT(n/b)+f(n), compară costul extern f(n) cu n^(log_b a). Aplicabilitatea depinde de ipotezele precise ale cazului utilizat.

**Exemplu:** Merge Sort: a=2, b=2, f(n)=n → Θ(n log n).

**Aplicație practică:** Nu aplica mecanic teorema unor recurențe care nu respectă forma ori condițiile cerute.

## Pagina 16. Algoritmi randomizați

Algoritmii pot folosi aleatoriu pentru a evita intrări nefavorabile și a îmbunătăți timpul așteptat. Randomized Quicksort are timp așteptat Θ(n log n), însă execuții individuale pot fi pătratice.

**Exemplu:** Alege pivotul printr-un generator aleatoriu.

**Aplicație practică:** Fixează seed-ul experimentelor reproductibile; distinge distribuția datelor de randomizarea internă.


# Sortare și selecție

## Pagina 17. Ce este un heap?

Un max-heap este un arbore binar aproape complet în care părintele are o valoare cel puțin egală cu a copiilor. Rădăcina conține maximul; restul nu este complet sortat.

**Exemplu:** Heap: [90,70,60,30,50,20,10].

**Aplicație practică:** Acces maxim O(1); inserare și extragere O(log n).

## Pagina 18. Heapify

Repară proprietatea de heap deplasând în jos un nod atunci când este mai mic decât un copil. Un apel costă O(log n), dar construirea bottom-up a întregului heap costă Θ(n).

**Exemplu:** Schimbă părintele cu copilul mai mare și repetă până când proprietatea este satisfăcută.

**Aplicație practică:** Costul total poate fi mai mic decât numărul de operații înmulțit cu costul lor maxim individual.

## Pagina 19. Heap Sort

Construiește un max-heap, mută maximul la final, micșorează heap-ul și reface proprietatea. Sortează in-place în Θ(n log n), dar nu este stabil în varianta uzuală.

**Exemplu:** După extragerea fiecărui maxim, suffixul tabloului devine sortat.

**Aplicație practică:** Folosește-l când ai nevoie de garanția n log n și puțină memorie auxiliară.

## Pagina 20. Priority Queue

O coadă cu priorități extrage elementul cu prioritatea cea mai ridicată (sau cea mai mică cheie). Un heap oferă o implementare eficientă.

**Exemplu:** import heapq; q=[]; heapq.heappush(q,(1,"urgent")); heapq.heappop(q).

**Aplicație practică:** Apare în scheduling, Dijkstra și simulări de evenimente.

## Pagina 21. Quicksort

Alege un pivot, partiționează valorile și sortează recursiv cele două regiuni. În varianta randomizată timpul așteptat este Θ(n log n); cazul nefavorabil poate fi Θ(n²).

**Exemplu:** [7,2,9,4,1], pivot 4 → [2,1] | 4 | [7,9].

**Aplicație practică:** Performanța practică este bună, dar depinde de strategia de partiționare.

## Pagina 22. Partiționarea

Mută elementele în raport cu pivotul fără a sorta complet fiecare parte. Partițiile echilibrate micșorează înălțimea recursiei; partițiile dezechilibrate pot degrada performanța.

**Exemplu:** Pivotul 5 separă valori ≤5 de valori >5, după convenția implementării.

**Aplicație practică:** Analizează cât de uniform se reduce dimensiunea subproblemelor.

## Pagina 23. Quicksort randomizat

Selectează pivotul aleatoriu pentru a elimina dependența rigidă de ordinea inițială. Oferă timp așteptat Θ(n log n), nu garanție pentru fiecare execuție.

**Exemplu:** Pivot ales aleator la fiecare apel de partiționare.

**Aplicație practică:** Randomizarea este utilă și în sampling și algoritmi stocastici.

## Pagina 24. Limita sortării prin comparații

Există n! permutări distincte, iar arborele de decizie bazat pe comparații trebuie să le distingă. De aici rezultă limita inferioară Ω(n log n) pentru sortarea prin comparații.

**Exemplu:** Înălțimea arborelui decizional este cel puțin log₂(n!).

**Aplicație practică:** Sortările neliniare exploatează informații suplimentare despre chei.

## Pagina 25. Counting Sort

Numără frecvențele cheilor întregi dintr-un domeniu limitat. O versiune stabilă folosește frecvențe cumulative și un array auxiliar. Cost Θ(n+k).

**Exemplu:** [3,1,2,1,3] → frecvențe 1:2, 2:1, 3:2.

**Aplicație practică:** Potrivit pentru domenii compacte de valori discrete.

## Pagina 26. Radix Sort

Sortează succesiv după pozițiile cifrelor sau caracterelor folosind o metodă stabilă. Costul poate fi Θ(d(n+k)) pentru d poziții și bază k.

**Exemplu:** Sortarea LSD: unități → zeci → sute.

**Aplicație practică:** Exploatează chei structurate și de lungime controlată.

## Pagina 27. Bucket Sort

Distribuie elementele în intervale, sortează fiecare bucket și concatenează rezultatele. Costul așteptat poate fi liniar pentru distribuții potrivite, dar depinde puternic de date.

**Exemplu:** Distribuie numere din [0,1) în 10 intervale.

**Aplicație practică:** Util dacă distribuția datelor permite distribuirea uniformă.

## Pagina 28. Problema selecției

Uneori trebuie găsit doar minimul, maximul, mediana sau al k-lea element, fără sortarea întregii colecții.

**Exemplu:** Mediana dintr-un milion de scoruri.

**Aplicație practică:** Evită calculul rezultatului complet când ai nevoie doar de un ordin statistic.

## Pagina 29. Quickselect

Partiționează după pivot și continuă numai în segmentul în care se află elementul de rang k. Varianta randomizată are timp așteptat Θ(n), cu caz nefavorabil Θ(n²).

**Exemplu:** Caută al 100-lea cel mai mic element fără sortarea completă.

**Aplicație practică:** Util pentru percentile și praguri.

## Pagina 30. Mediana medianelor

Alege determinist un pivot suficient de bun prin medianele unor grupuri, garantând o selecție în Θ(n) chiar în cazul nefavorabil.

**Exemplu:** Grupează elementele câte cinci și alege pivotul din medianele grupurilor.

**Aplicație practică:** Garanția teoretică poate veni cu costuri constante mai mari.


# Structuri de date

## Pagina 31. Importanța structurilor de date

Modul de stocare a informațiilor determină costul căutării, inserării, ștergerii și ordonării. O listă nesortată și un dicționar pot servi același scop cu performanțe diferite.

**Exemplu:** Căutarea unui utilizator după ID: parcurgere sau dict.

**Aplicație practică:** Alege structura după operațiile dominante.

## Pagina 32. Arrays și Linked Lists

Un array permite acces direct O(1); o listă înlănțuită necesită O(n) pentru acces pozițional, dar permite modificări locale eficiente când nodul este cunoscut. Listele Python sunt array-uri dinamice.

**Exemplu:** list Python ≠ linked list.

**Aplicație practică:** Localitatea în memorie și indexarea contează în procesarea numerică.

## Pagina 33. Stack și Queue

Stack: LIFO; Queue: FIFO. Stiva ajută la recursie și DFS, coada la BFS și procesare în ordinea sosirii.

**Exemplu:** from collections import deque; q=deque(); q.append(1); q.popleft().

**Aplicație practică:** Alegerea disciplinei de extragere schimbă algoritmul.

## Pagina 34. Hash Tables

Asociază chei cu valori prin hashing; dicționarele și seturile Python folosesc hashing. Căutarea, inserarea și ștergerea sunt de regulă O(1) în medie.

**Exemplu:** angajati={101:"Ana",102:"Mihai"}; angajati[101].

**Aplicație practică:** Potrivite pentru deduplicare, grupare și maparea ID-urilor.

## Pagina 35. Coliziuni hash

Două chei diferite pot avea aceeași poziție hash. Tehnicile de rezolvare includ chaining și open addressing. Calitatea distribuției și factorul de încărcare influențează viteza.

**Exemplu:** h(x)=x%10: 12 și 22 au același hash.

**Aplicație practică:** Nu presupune că hashing-ul elimină toate comparațiile.

## Pagina 36. Open Addressing

La coliziune caută alt slot în tabelă: linear probing, quadratic probing sau double hashing. Performanța scade pe măsură ce tabela se umple.

**Exemplu:** Dacă poziția 4 este ocupată, încearcă următoarea conform secvenței de sondare.

**Aplicație practică:** Arată relația dintre memorie, cache și performanță.

## Pagina 37. Hashing și probabilitate

Universal hashing selectează o funcție dintr-o familie matematică pentru a controla probabilitatea coliziunilor. Un hash nu păstrează în mod natural ordinea cheilor.

**Exemplu:** Pentru interogări de tip „următoarea cheie”, preferă un arbore ordonat.

**Aplicație practică:** Gândește în termeni de cost așteptat și ipoteze.

## Pagina 38. Binary Search Tree

Într-un BST, cheile din stânga sunt mai mici, iar cele din dreapta mai mari. Costurile sunt O(h), unde h este înălțimea: O(log n) dacă e echilibrat, O(n) dacă degenerate.

**Exemplu:** Rădăcină 8, copil stâng 3, copil drept 12.

**Aplicație practică:** Oferă căutări și navigare ordonată.

## Pagina 39. Traversarea arborilor

Inorder vizitează stânga-nod-dreapta și produce ordine crescătoare în BST. Preorder: nod-stânga-dreapta. Postorder: stânga-dreapta-nod.

**Exemplu:** Pentru 8 cu copii 3 și 12: inorder = 3,8,12.

**Aplicație practică:** Folosește traversări pentru expresii, parsare și ierarhii.

## Pagina 40. Operațiile unui BST

Search, Insert și Delete operează de-a lungul unui drum de lungime O(h). Ștergerea unui nod cu doi copii poate utiliza succesorul inorder.

**Exemplu:** La ștergerea rădăcinii cu doi copii, reorganizează legăturile fără a pierde ordinea.

**Aplicație practică:** Înălțimea arborelui domină eficiența.

## Pagina 41. Arborii echilibrați

Arborii autoechilibrați mențin înălțimea O(log n), evitând degenerarea în lanț la inserări nefavorabile. Exemple: AVL și Red-Black.

**Exemplu:** Inserările 1,2,3,4,5 dezechilibrează un BST simplu.

**Aplicație practică:** Plătești un mic cost de reechilibrare pentru căutări garantate rapide.

## Pagina 42. Red-Black Trees

Folosesc culori și invariante structurale pentru a limita înălțimea la O(log n). Operațiile de căutare, inserare și ștergere sunt O(log n) în cazul nefavorabil.

**Exemplu:** Nu pot exista doi noduri roșii consecutive pe o relație părinte–copil.

**Aplicație practică:** Exemplu clasic de garanție obținută prin menținerea invariantelor.

## Pagina 43. Rotațiile arborilor

Rotațiile la stânga sau dreapta modifică local legăturile, păstrând ordinea inorder. O rotație are cost O(1).

**Exemplu:** Un copil poate fi promovat la poziția părintelui în urma unei rotații.

**Aplicație practică:** Sunt operații de bază pentru reechilibrare.

## Pagina 44. Structuri de date în Python

list: array dinamic; dict/set: hashing; deque: coadă eficientă; Counter: frecvențe; heapq: min-heap. NumPy și Pandas adaugă structuri pentru date numerice și tabelare.

**Exemplu:** from collections import Counter, deque; import heapq.

**Aplicație practică:** Înțelege costul operațiilor bibliotecii folosite.


# Tehnici avansate de proiectare

## Pagina 45. Dynamic Programming

Programarea dinamică reutilizează soluțiile subproblemelor care se suprapun. Se bazează adesea pe structură optimă și o relație de recurență.

**Exemplu:** Fibonacci recursiv repetă fib(4), fib(3) etc.; stocarea evită recalculele.

**Aplicație practică:** Esențială pentru optimizare și secvențe.

## Pagina 46. Optimal Substructure

O soluție optimă se poate construi din soluții optime ale subproblemelor. Această proprietate trebuie demonstrată, nu doar presupusă.

**Exemplu:** Un subdrum al unui drum minim potrivit trebuie să fie minim între capetele sale.

**Aplicație practică:** Definește cu grijă starea DP.

## Pagina 47. Overlapping Subproblems

Aceleași subprobleme apar repetat. Reutilizarea rezultatelor reduce munca redundantă.

**Exemplu:** F(n)=F(n−1)+F(n−2), iar F(n−2) reapare în mai multe ramuri.

**Aplicație practică:** Identifică subproblemele distincte înainte să estimezi complexitatea.

## Pagina 48. Memoization

Abordarea top-down stochează rezultatele apelurilor recursive. În Python, functools.lru_cache oferă cache de funcții.

**Exemplu:** @lru_cache(maxsize=None) înainte de fib(n).

**Aplicație practică:** Preferabilă dacă se explorează doar o parte din spațiul de stări.

## Pagina 49. Tabulation

Abordarea bottom-up rezolvă mai întâi stările mici, apoi pe cele mari. Poate elimina recursia și reduce memoria când contează doar câteva valori anterioare.

**Exemplu:** Fibonacci iterativ ține doar a și b.

**Aplicație practică:** Controlezi ordinea evaluării și memoria.

## Pagina 50. Rod Cutting

Maximizezi venitul tăind o bară în bucăți cu prețuri diferite. Recurența: r(n)=max_{1≤i≤n}(p_i+r(n−i)), r(0)=0.

**Exemplu:** Compară toate opțiunile pentru prima tăietură.

**Aplicație practică:** Model de optimizare prin decizii secvențiale.

## Pagina 51. Longest Common Subsequence

LCS găsește cea mai lungă subsecvență comună, păstrând ordinea dar nu și contiguitatea. DP standard are O(mn) timp.

**Exemplu:** ABCBDAB și BDCABA au o subsecvență comună BCBA.

**Aplicație practică:** Folosit la diff, bioinformatică și potrivire de secvențe.

## Pagina 52. Matrix Chain Multiplication

Asociativitatea înmulțirii permite ordini diferite ale calculului, cu costuri foarte diferite. DP găsește ordinea optimă a parantezelor.

**Exemplu:** Matrici 10×100,100×5,5×50: (AB)C costă 7500, A(BC) costă 75000 înmulțiri scalare.

**Aplicație practică:** Optimizarea ordinii operațiilor este relevantă în numeric computing.

## Pagina 53. Greedy Algorithms

Aleg la fiecare pas o decizie locală. Optimalitatea globală necesită o demonstrație (alegere greedy și substructură optimă).

**Exemplu:** Selectarea activității care se termină cel mai devreme.

**Aplicație practică:** Nu aplica greedy numai pentru că pare intuitiv.

## Pagina 54. Activity Selection

Maximizează numărul activităților compatibile selectând repetat activitatea cu terminarea cea mai timpurie. După sortare O(n log n), selecția propriu-zisă O(n).

**Exemplu:** Programează întâlniri care nu se suprapun.

**Aplicație practică:** Exemplu simplu de alegere greedy demonstrabil optimă.

## Pagina 55. Huffman Coding

Construiește coduri prefix de lungime variabilă, acordând coduri mai scurte simbolurilor frecvente. Un min-heap combină repetat cele mai mici două frecvențe.

**Exemplu:** Simbol frecvent → cod scurt; simbol rar → cod lung.

**Aplicație practică:** Aplicație de compresie fără pierderi și greedy.

## Pagina 56. Când Greedy nu funcționează

Alegerea locală cea mai mare nu produce mereu soluția optimă. Pentru monedele 1,3,4 și suma 6, greedy oferă 4+1+1, dar optimul este 3+3.

**Exemplu:** 3 monede versus 2 monede.

**Aplicație practică:** Folosește DP când alegerile locale pot bloca soluția globală.

## Pagina 57. Amortized Analysis

Analizează o secvență de operații. Redimensionarea unui array dinamic poate costa O(n), dar inserarea este amortizat O(1) dacă se dublează capacitatea.

**Exemplu:** Copierile succesive însumează O(n) pe n inserări.

**Aplicație practică:** Explică performanța listelor dinamice și a altor structuri adaptive.


# Structuri de date avansate

## Pagina 58. Augmenting Data Structures

Adaugă metadate unei structuri existente, menținându-le eficient la modificări.

**Exemplu:** Un arbore poate stoca numărul de noduri din fiecare subarbore.

**Aplicație practică:** O augmentare inteligentă poate susține noi interogări cu același ordin de complexitate.

## Pagina 59. Order-Statistic Trees

Arbori echilibrați augmentați cu dimensiunile subarborilor. Select(k) și Rank(x) rulează în O(log n).

**Exemplu:** Află rapid jucătorul clasat pe poziția 100.

**Aplicație practică:** Utile pentru ranguri actualizate dinamic.

## Pagina 60. Interval Trees

Stochează intervale și maxime de capăt drept în subarbori pentru detectarea suprapunerilor. Un interval suprapus poate fi găsit în O(log n) pe un arbore echilibrat.

**Exemplu:** Rezervarea [10,13] se suprapune cu [9,11].

**Aplicație practică:** Aplicabile în rezervări și scheduling.

## Pagina 61. B-Trees

Arbori echilibrați cu multe chei per nod, proiectați pentru acces eficient în blocuri. Variantele B+ sunt frecvente în indici de baze de date.

**Exemplu:** Un nod poate organiza sute de chei într-un bloc.

**Aplicație practică:** Costul I/O este critic pentru baze de date mari.

## Pagina 62. Costul accesului la memorie

Cache, RAM și stocarea persistentă au costuri foarte diferite. Un acces secvențial poate fi mai eficient decât accesul aleator.

**Exemplu:** Doi algoritmi cu același Big O pot avea timp real diferit.

**Aplicație practică:** Explică avantajul vectorizării și al datelor contigue.

## Pagina 63. Disjoint Sets

Union-Find menține mulțimi disjuncte. Find găsește reprezentantul; Union unește componente.

**Exemplu:** Verifică dacă două calculatoare aparțin aceleiași componente conectate.

**Aplicație practică:** Fundamental pentru Kruskal și conectivitate dinamică.

## Pagina 64. Path Compression și Union by Rank

Scurtarea drumurilor și alipirea după rang sau mărime oferă un timp amortizat O(α(n)), foarte apropiat de constant pentru intrări practice.

**Exemplu:** La Find, nodurile din drum devin copii direcți ai rădăcinii.

**Aplicație practică:** O optimizare locală poate accelera întregul sistem.

## Pagina 65. Alegerea structurii potrivite

Array pentru index, hash pentru chei, heap pentru priorități, arbore echilibrat pentru ordine, Union-Find pentru conectivitate.

**Exemplu:** Cerința operațională decide structura.

**Aplicație practică:** Măsoară costurile cele mai frecvente, nu doar conveniența sintaxei.


# Algoritmi pe grafuri

## Pagina 66. Ce este un graf?

Un graf G=(V,E) reprezintă noduri și legături. Poate fi orientat, neorientat, ponderat sau neponderat.

**Exemplu:** Orașe=noduri, drumuri=muchii.

**Aplicație practică:** Modelează rețele sociale, dependențe și transport.

## Pagina 67. Breadth-First Search

BFS explorează în lățime cu o coadă. Găsește distanțe minime în număr de muchii într-un graf neponderat. O(V+E) cu liste de adiacență.

**Exemplu:** Din A vizitează mai întâi vecinii imediați.

**Aplicație practică:** Folosit pentru distanțe în rețele și explorare.

## Pagina 68. Depth-First Search

DFS explorează în adâncime cu recursie sau stivă explicită. Timp O(V+E) cu liste de adiacență.

**Exemplu:** Merge pe un drum până nu mai poate, apoi revine.

**Aplicație practică:** Bază pentru detectarea ciclurilor și componente.

## Pagina 69. Proprietățile DFS

Muchiile pot fi clasificate ca tree, back, forward, cross. Timpii de descoperire și finalizare ajută la analiza grafului.

**Exemplu:** O back edge în DFS al unui graf orientat implică un ciclu.

**Aplicație practică:** Metadatele traversării sunt utile dincolo de ordinea vizitării.

## Pagina 70. Topological Sort

Ordonează nodurile unui graf orientat aciclic astfel încât toate dependențele să fie respectate. O(V+E).

**Exemplu:** Colectare → Curățare → Modelare → Evaluare.

**Aplicație practică:** Fundamentală pentru pipeline-uri ETL și workflow-uri.

## Pagina 71. Strongly Connected Components

Într-o componentă tare conexă, fiecare nod poate ajunge la orice alt nod din componentă. Algoritmi precum Kosaraju/Tarjan au O(V+E).

**Exemplu:** A→B→C→A formează o componentă tare conexă.

**Aplicație practică:** Identifică dependențe circulare.

## Pagina 72. Minimum Spanning Tree

MST conectează toate nodurile unui graf neorientat conex cu cost total minim; are V−1 muchii.

**Exemplu:** Conectează clădiri cu minimul de cablu.

**Aplicație practică:** Nu este același lucru cu toate drumurile minime.

## Pagina 73. Proprietatea tăieturii

O muchie minimă care traversează o tăietură adecvată poate fi selectată în siguranță pentru un MST.

**Exemplu:** Împarte nodurile în două seturi și compară muchiile între ele.

**Aplicație practică:** Fundamentul corectitudinii strategiilor greedy pentru MST.

## Pagina 74. Algoritmul Kruskal

Sortează muchiile crescător și adaugă doar muchii care nu creează cicluri; Union-Find detectează componentele. Complexitate O(E log E).

**Exemplu:** Selectează muchiile ieftine între componente diferite.

**Aplicație practică:** Îmbină greedy, sortare și Union-Find.

## Pagina 75. Algoritmul Prim

Extinde un arbore conectat prin cea mai ieftină muchie către un nod neexplorat. Cu heap binar O(E log V) în formularea uzuală.

**Exemplu:** Începe dintr-un nod și adaugă vecini ieftini.

**Aplicație practică:** Alternativă MST utilă pentru anumite reprezentări.

## Pagina 76. Shortest Path Problems

Drum minim de la o sursă, între două noduri sau între toate perechile. Proprietățile ponderilor decid algoritmul.

**Exemplu:** BFS pentru neponderate; Dijkstra pentru ponderi nenegative.

**Aplicație practică:** Costul poate reprezenta timp, distanță sau bani.

## Pagina 77. Algoritmul Dijkstra

Alege repetat nodul cu distanța provizorie minimă și relaxează muchiile. Necesită ponderi nenegative. Cu heap O((V+E)log V).

**Exemplu:** d[v] = min(d[v], d[u]+w(u,v)).

**Aplicație practică:** Esențial pentru rutare și optimizarea traseelor.

## Pagina 78. Algoritmul Bellman-Ford

Relaxează muchiile de până la V−1 ori și detectează cicluri negative accesibile. Complexitate O(VE).

**Exemplu:** Suportă muchii cu cost negativ.

**Aplicație practică:** Util atunci când Dijkstra nu se poate aplica.

## Pagina 79. Drumuri minime în DAG

Sortează topologic un graf aciclic orientat și relaxează muchiile în acea ordine. O(V+E), inclusiv cu ponderi negative.

**Exemplu:** Procesarea etapelor unui flux fără cicluri.

**Aplicație practică:** Foarte eficient pentru grafuri de dependență.

## Pagina 80. Floyd-Warshall

DP pentru toate perechile: d[i][j] = min(d[i][j], d[i][k]+d[k][j]). Timp Θ(V³), memorie Θ(V²).

**Exemplu:** Îmbunătățește distanța i→j prin nodul intermediar k.

**Aplicație practică:** Potrivit pentru grafuri mici/medii și toate perechile.

## Pagina 81. Maximum Flow

Trimite flux maxim de la sursă la destinație respectând capacitățile și conservarea. Teorema max-flow min-cut leagă fluxul maxim de tăietura minimă.

**Exemplu:** Conducte, rețele, distribuție.

**Aplicație practică:** Model matematic de alocare a capacităților.

## Pagina 82. Bipartite Matching

Maximizează perechile fără noduri comune între două mulțimi. Poate fi redus la o problemă de flux maxim.

**Exemplu:** Asociază angajați cu proiecte compatibile.

**Aplicație practică:** Util în alocare și recomandări.


# Subiecte avansate

## Pagina 83. Parallel Algorithms

Distribuie operațiile între procesoare, ținând cont de sincronizare, comunicare și dependențe.

**Exemplu:** Calculează sume parțiale pe mai multe nuclee și combină-le.

**Aplicație practică:** Relevant pentru procesarea datelor și antrenarea ML.

## Pagina 84. Work, Span și Speedup

Work este volumul total de lucru, span este drumul critic. Pe P procesoare, T_P ≥ max(T_1/P,T_∞).

**Exemplu:** O etapă strict secvențială limitează accelerarea.

**Aplicație practică:** Paralelizarea nu produce scalare nelimitată.

## Pagina 85. Online Algorithms

Primesc date treptat și decid fără să cunoască viitorul complet.

**Exemplu:** Acceptă sau respinge cereri de rezervare pe măsură ce sosesc.

**Aplicație practică:** Relevant pentru streaming și decizii în timp real.

## Pagina 86. Competitive Analysis

Compară costul unui algoritm online cu optimul offline, care cunoaște întreaga secvență.

**Exemplu:** Ski rental: închiriere zilnică sau cumpărare, fără să știi durata.

**Aplicație practică:** Oferă garanții pentru decizii sub incertitudine.

## Pagina 87. Operații pe matrice

Matricele sunt esențiale pentru calcule numerice. Înmulțirea matricială standard pătratică în dimensiunea fiecărei axe are cost cubic pentru două matrici n×n.

**Exemplu:** NumPy: C = A @ B, spre deosebire de A * B element-wise.

**Aplicație practică:** Fundament matematic pentru regresie și rețele neuronale.

## Pagina 88. Algoritmul Strassen

Împarte matricele și folosește 7 înmulțiri recursive în loc de 8. Recurența T(n)=7T(n/2)+O(n²), deci aproximativ O(n^2.807).

**Exemplu:** Reformulează produse de blocuri pentru mai puține înmulțiri.

**Aplicație practică:** Arată cum o identitate algebrică schimbă complexitatea.

## Pagina 89. Linear Programming

Optimizează o funcție liniară respectând constrângeri liniare; simplex și metode interior-point sunt exemple de abordări.

**Exemplu:** Maximizează 40x+30y sub limite de resurse.

**Aplicație practică:** Aplicabilă în planificarea producției și logistică.

## Pagina 90. Fast Fourier Transform

FFT calculează eficient transformata Fourier discretă, cu O(n log n) în variante uzuale, față de O(n²) direct.

**Exemplu:** Analizează frecvențele unui semnal.

**Aplicație practică:** Utilă în semnale, imagini și calcul polinomial.

## Pagina 91. Algoritmi din teoria numerelor

Aritmetica modulară, Euclid și exponentierea modulară oferă operații eficiente pe numere întregi.

**Exemplu:** gcd(a,b)=gcd(b,a mod b).

**Aplicație practică:** Bază pentru hashing și criptografie.

## Pagina 92. Numere prime și criptografie

RSA și alte construcții folosesc teoria numerelor și calcule modulare rapide. Implementările reale cer biblioteci auditate și scheme sigure.

**Exemplu:** a^b mod m se calculează fără a construi numărul uriaș a^b.

**Aplicație practică:** Înțelege matematica, dar nu inventa criptografie pentru producție.

## Pagina 93. String Matching

Caută aparițiile unui șablon în text. Varianta naivă poate necesita O((n−m+1)m) comparații.

**Exemplu:** Caută ABC în ABABCABABC.

**Aplicație practică:** Aplicabil în loguri, documente și text mining.

## Pagina 94. Knuth-Morris-Pratt

KMP folosește prefixe/sufixe pentru a evita comparații repetate; complexitate O(n+m).

**Exemplu:** La o nepotrivire, refolosește cea mai lungă potrivire parțială posibilă.

**Aplicație practică:** Principiu de reutilizare a informației deja calculate.

## Pagina 95. Rabin-Karp și Suffix Arrays

Rabin-Karp folosește hash-uri ale ferestrelor; coliziunile pot necesita verificare. Suffix arrays ordonează pozițiile sufixelor pentru interogări eficiente.

**Exemplu:** Compară hash-ul unui șablon cu hash-urile ferestrelor.

**Aplicație practică:** Indexare și căutare text la scară mare.

## Pagina 96. Machine Learning Algorithms

Modelele învață funcții parametrizate din exemple. Se urmărește minimizarea unei pierderi și generalizarea pe date noi.

**Exemplu:** ŷ=f(X;θ), unde θ sunt parametrii antrenați.

**Aplicație practică:** Leagă teoria algoritmilor de procesul de modelare ML.

## Pagina 97. Optimizarea modelelor

Gradient Descent actualizează parametrii în direcția opusă gradientului: θ_nou=θ_vechi−η∇L(θ).

**Exemplu:** MSE=(1/n)∑(y_i−ŷ_i)².

**Aplicație practică:** Rata de învățare afectează convergența.

## Pagina 98. Clasele P și NP

P: probleme decizionale rezolvabile în timp polinomial. NP: soluții afirmative verificabile în timp polinomial. Nu se știe dacă P=NP.

**Exemplu:** Verificarea unei soluții poate fi mai simplă decât găsirea ei.

**Aplicație practică:** Înțelege limitele teoretice ale eficienței.

## Pagina 99. NP-Completeness

O problemă este NP-completă dacă este în NP și toate problemele din NP se reduc polinomial la ea. Exemple: SAT, Vertex Cover decizional.

**Exemplu:** Arată apartenența la NP și o reducere dintr-o problemă NP-completă.

**Aplicație practică:** Recunoaște problemele pentru care pot fi necesare euristici.

## Pagina 100. Approximation Algorithms

Oferă soluții apropiate de optim cu garanții demonstrabile. Pentru Minimum Vertex Cover există un algoritm de aproximare cu factor 2.

**Exemplu:** Soluția poate avea cel mult de două ori costul optim.

**Aplicație practică:** Compromis practic între timp și calitatea soluției.

---

## Concluzie

Cinci întrebări-cheie: (1) Ce problemă rezolv? (2) De ce este corect algoritmul? (3) Care sunt costurile de timp și memorie? (4) Ce structură de date și strategie se potrivesc? (5) Ce limite teoretice există?

**Ordine recomandată pentru Data Science:** Big O → liste/dicționare/seturi → sortare și selecție → recursivitate → programare dinamică → grafuri → optimizare și ML.
