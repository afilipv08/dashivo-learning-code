# Data Science Engineer

## Ce face

Un Data Science Engineer transformă o întrebare practică în analiză, experiment sau model predictiv, apoi explică ce decizie justifică rezultatele. Aici folosim titlul pentru **Data Science aplicat**: programare, statistică, înțelegerea domeniului și machine learning. Această combinație este descrisă și în [roadmap.sh pentru AI and Data Scientist](https://roadmap.sh/ai-data-scientist).

Denumirea variază între companii: uneori accentul cade pe analiză, alteori pe modele și integrarea lor. Nu desemnează o certificare standardizată și nu garantează aceleași atribuții peste tot. Citește responsabilitățile postului, nu doar titlul.

De exemplu, într-o fabrică, întrebarea poate fi: „Putem identifica loturile cu risc de defect înainte de inspecția finală?”. Responsabilitățile includ:

- definirea rezultatului urmărit, a momentului predicției și a costului greșelilor;
- verificarea provenienței datelor, curățarea și documentarea limitelor lor;
- explorarea variațiilor dintre linii, produse și perioade;
- construirea unei soluții de referință și evaluarea modelelor pe date separate;
- comunicarea incertitudinii și recomandarea unui experiment sau a unei decizii.

Livrabile concrete: un set de date documentat, un raport exploratoriu, un protocol de validare, cod reproductibil, un tabel de metrici și o recomandare pentru beneficiar. Uneori concluzia corectă este că datele disponibile nu susțin încă automatizarea.

## Ce trebuie să știe

Pornești de la Python de bază, apoi înveți să legi codul de o întrebare verificabilă. SQL ajută la extragerea datelor; Pandas, la curățare și analiză; statistica, la interpretarea variației. Algebra liniară oferă intuiție pentru reprezentarea datelor și modelele simple. Nu trebuie să termini toată matematica înainte de prima analiză, dar trebuie să poți explica ipotezele metodelor folosite.

Competența centrală nu este colecționarea bibliotecilor, ci alegerea unei evaluări corecte: ce date vei avea la predicție, ce înseamnă o eroare și cât de credibilă este comparația. Contează și confidențialitatea, diferențele de performanță între grupuri și limitele utilizării modelului; [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course) include generalizare, metrici și fairness.

Ai nevoie și de baze de producție: salvarea modelului, validarea intrărilor, expunerea unei predicții și urmărirea erorilor. Acest traseu nu înlocuiește o specializare completă de ML Engineering.

## Cum colaborează

Cu beneficiarul sau expertul de domeniu stabilești problema, costurile și criteriul de succes. Cu un **Data Engineer** clarifici sursele, cheile, istoricul și calitatea datelor: acesta se concentrează în principal pe infrastructura și fluxurile care fac datele disponibile și fiabile, nu pe demonstrarea utilității unui model.

Cu un **ML Engineer** pregătești integrarea, cerințele de funcționare și monitorizarea. Rolul descris de [Google Cloud pentru Machine Learning Engineer](https://cloud.google.com/learn/certification/machine-learning-engineer) include construirea, evaluarea, operaționalizarea, optimizarea și monitorizarea soluțiilor ML într-un context cloud specific. Este un reper pentru delimitare, nu o certificare cerută aici. În echipe mici, atribuțiile se pot suprapune; responsabilitățile și predarea livrabilelor trebuie convenite explicit.

## Career Path

Cele șapte etape sunt **ordinea noastră editorială**, adaptată unui începător care știe Python de bază, nu programa oficială a uneia dintre surse. Revino la etapele anterioare când proiectul o cere. Criteriile măsoară rezultate demonstrabile, nu timpul petrecut.

### Etapa 1 — Python, Git și SQL

**Ce și de ce:** consolidează funcțiile, colecțiile, fișierele și tratarea erorilor. Folosește Git pentru istoricul modificărilor și SQL pentru filtrare, agregare și îmbinarea tabelelor. Aceste baze îți permit să urmărești cum ai obținut un rezultat, în spiritul fundamentelor din [roadmap.sh](https://roadmap.sh/ai-data-scientist).

**Exercițiu:** folosește două tabele mici, cu loturi și inspecții. Calculează rata defectelor pe linie în SQL și verifică rezultatul printr-un script Python. Păstrează interogările și explicațiile într-un repository Git.

**Treci mai departe când:** poți recrea rezultatul din fișierele inițiale, explici efectul unui `JOIN` asupra numărului de rânduri și ai minimum trei modificări documentate în Git, fără parole sau date confidențiale.

### Etapa 2 — Pandas, explorare și calitatea datelor

**Ce și de ce:** învață tipuri, valori lipsă, duplicate, agregări și vizualizări orientate spre întrebări. Începe cu [cursul industrial Pandas](#/pandas). Explorarea verifică dacă datele pot răspunde problemei, înainte de modelare; leagă această practică de etapa de analiză din [roadmap.sh](https://roadmap.sh/ai-data-scientist).

**Exercițiu:** alege un set din curs, descrie unitatea unui rând și construiește un raport cu distribuții, lipsuri și diferențe între perioade. Păstrează separat datele originale și transformările.

**Treci mai departe când:** ai un dicționar de coloane, cel puțin cinci verificări de calitate și trei observații susținute de tabele sau grafice. Pentru fiecare transformare importantă, explici ce informație păstrează sau pierde.

### Etapa 3 — Probabilități, statistică, algebră liniară și experimente

**Ce și de ce:** studiază distribuții, medie și dispersie, eșantionare, intervale de încredere și testarea ipotezelor. Leagă vectorii, matricile și produsul scalar de un tabel de caracteristici. Fundamentele matematice apar în [roadmap.sh](https://roadmap.sh/ai-data-scientist); aplicarea lor cere atenție la context.

**Exercițiu:** compară rata defectelor pentru două reglaje. Estimează diferența și incertitudinea, apoi propune un experiment cu alocare aleatoare, rezultat principal și regulă de oprire definite înaintea analizei.

**Treci mai departe când:** explici diferența dintre semnificație statistică și importanță practică, identifici doi factori de confuzie și calculezi o combinație liniară simplă de caracteristici. Nu prezinți corelația drept cauzalitate: o comparație observațională nu dovedește efectul reglajului.

### Etapa 4 — Machine learning clasic și evaluare corectă

**Ce și de ce:** începe cu o regulă simplă sau o predicție constantă, apoi regresie, clasificare și arbori. Studiază separarea antrenare/validare/test, validarea încrucișată și dezechilibrul claselor. Urmează modulele relevante din [Google ML Crash Course](https://developers.google.com/machine-learning/crash-course), inclusiv metrici și generalizare.

**Exercițiu:** prezice riscul de defect folosind doar informații disponibile înaintea inspecției. Compară baseline-ul cu două modele; dacă utilizarea privește loturi viitoare, justifică o separare temporală. Învață transformările exclusiv pe datele de antrenare.

**Treci mai departe când:** prezinți un tabel comparativ, justifici metrica prin costul erorilor și identifici trei posibile scurgeri de informație (*data leakage*). Alegi modelul fără consultarea repetată a testului final și raportezi inclusiv rezultatele nefavorabile.

### Etapa 5 — Reproductibilitate și testare

**Ce și de ce:** separă explorarea de pașii reutilizabili, fixează dependențele și documentează configurația, datele și aleatorietatea. Testele trebuie să prindă transformări greșite, nu doar erori de sintaxă. [Machine Learning Zoomcamp](https://github.com/DataTalksClub/machine-learning-zoomcamp) oferă un reper practic pentru dezvoltarea modelelor; verificările de mai jos sunt selecția noastră editorială.

**Exercițiu:** transformă proiectul într-un flux de pregătire, antrenare și evaluare. Adaugă teste pentru valori lipsă, categorii necunoscute și ordinea coloanelor, plus instrucțiuni de rulare.

**Treci mai departe când:** o instalare într-un mediu curat reproduce metrica în toleranța declarată, cele trei teste trec și poți asocia rezultatul cu versiunea codului și a datelor folosite.

### Etapa 6 — Implementare și monitorizare de bază

**Ce și de ce:** salvează modelul împreună cu preprocesarea și oferă predicții printr-un proces batch sau un serviciu local simplu. Înregistrează erori, latență și schimbări ale intrărilor. Pentru practică, consultă partea de deployment din [Machine Learning Zoomcamp](https://github.com/DataTalksClub/machine-learning-zoomcamp), fără a transforma această etapă într-un proiect de infrastructură complexă.

**Exercițiu:** expune modelul local, respinge intrările invalide și simulează o schimbare de distribuție. Definește o alertă și cine ar verifica-o. Performanța reală poate fi măsurată numai când devin disponibile etichetele.

**Treci mai departe când:** demonstrezi o predicție validă, respingerea uneia invalide și detectarea schimbării simulate. Documentezi o procedură de revenire la versiunea anterioară și explici de ce schimbarea distribuției nu dovedește singură degradarea modelului.

### Etapa 7 — Portofoliu și pregătire pentru rol

**Ce și de ce:** arată deciziile, nu doar notebook-uri sau scoruri. [roadmap.sh](https://roadmap.sh/ai-data-scientist) susține progresia către practică și portofoliu; selecția proiectelor de aici este recomandarea noastră.

**Exercițiu:** construiește un proiect industrial pornind din [Pandas](#/pandas): raport de calitate, analiză, baseline, evaluare și demonstrație locală. Adaugă un studiu mic din [Algoritmi](#/algoritmi), comparând două abordări după corectitudine și complexitate. Explică legătura cu prelucrarea datelor, fără a forța ML unde nu ajută.

**Treci mai departe când:** ambele proiecte au instrucțiuni verificabile, iar proiectul industrial explică problema, datele, limitele și recomandarea într-un rezumat de o pagină. Poți prezenta o eroare investigată și compara cerințele a trei anunțuri cu dovezile concrete din portofoliul tău. Acesta nu garantează angajarea.

## Surse și limite

Surse consultate la **2026-11-25**; textul este o sinteză originală, nu o reproducere a materialelor:

- [roadmap.sh — AI and Data Scientist](https://roadmap.sh/ai-data-scientist): susține combinația programare–statistică–ML–domeniu și progresia fundamente, practică, portofoliu; nu standardizează titlul ales.
- [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course): susține regresia, clasificarea, metricile, generalizarea, datele categoriale, producția și fairness. Modulele sunt autonome; pentru nou-veniți este recomandată ordinea cursului, distinctă de etapele acestei pagini.
- [DataTalksClub — Machine Learning Zoomcamp](https://github.com/DataTalksClub/machine-learning-zoomcamp): material practic gratuit despre dezvoltare și deployment. README-ul cere experiență de programare de cel puțin un an; nu este recomandat aici drept prim curs fără cod.
- [Google Cloud — Machine Learning Engineer](https://cloud.google.com/learn/certification/machine-learning-engineer): reper cloud-specific pentru delimitarea responsabilităților de producție, nu condiție de acces și nici recomandare obligatorie de certificare.

Materialele de curs indicate sunt gratuite; laboratoarele externe, serviciile cloud și examenele de certificare pot costa. Verifică termenii actuali înainte de înscriere sau activarea serviciilor. Nu există aici durate fixe, cerință de certificare sau promisiuni privind salariul ori obținerea unui post.
