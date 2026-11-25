# Data Engineer

## Ce face

Un Data Engineer construiește traseul prin care datele ajung din aplicații, fișiere sau API-uri la utilizatori și sisteme. Face **ingestie** (preluare), **transformare** (curățare și structurare), **stocare** și **servire**: tabele, seturi de date sau interfețe utilizabile pentru analiză și produse. Nu este suficient ca un script să ruleze o dată; datele trebuie să rămână corecte, disponibile și explicabile.

Livrabilele concrete includ pipeline-uri reproductibile, scheme versionate, tabele documentate, teste și instrucțiuni de recuperare după erori. Un contract de date stabilește câmpurile, tipurile, semnificația, proprietarul și regulile de schimbare. De exemplu, echipa poate conveni că raportul zilnic conține comenzile până la o anumită oră, fără identificatori dublați, iar întârzierile sunt semnalate. Calitatea și prospețimea datelor (*freshness*) devin astfel verificabile, nu impresii.

Inginerul urmărește și accesul la date sensibile, retenția, costul stocării și al procesării. Descrierea [Google Cloud Professional Data Engineer](https://cloud.google.com/learn/certification/data-engineer) susține această perspectivă: colectare, transformare, stocare, livrare, infrastructură robustă, performanță, securitate și cerințe de business sau reglementare. Este însă descrierea unui furnizor cloud, nu definiția obligatorie a tuturor posturilor.

## Ce trebuie să știe

Pentru cine învață Python, prioritățile sunt SQL, modelarea datelor și programarea clară, apoi automatizarea și operarea sistemelor. Trebuie să poți explica granularitatea unui tabel — ce reprezintă un rând — înainte să alegi un motor distribuit. Git, terminalul Linux, testarea și documentarea fac munca repetabilă și verificabilă de colegi.

Poți reutiliza proiectul industrial din [cursul Pandas](#/pandas): păstrează întrebarea de business și transformările, apoi adaugă istoric, contracte, încărcări repetate și monitorizare. **Pandas nu echivalează cu data engineering în producție**: un notebook reușit nu rezolvă singur concurența, recuperarea după incidente, permisiunile sau limitele de memorie. [Cursul de algoritmi](#/algoritmi) ajută la raționamentul despre complexitate, structuri de date și consumul de resurse.

## Cum colaborează

Cu dezvoltatorii aplicațiilor stabilește cum se extrag datele fără a afecta sistemul sursă și cum se anunță schimbările de schemă. Cu analiștii și oamenii de business clarifică definițiile indicatorilor și termenul de disponibilitate; cu securitatea și echipa de platformă stabilește accesul, retenția și bugetele.

Un Data Scientist pune accent pe întrebări, statistică, experimente și modele; un ML Engineer se concentrează frecvent pe implementarea și operarea modelelor. Data Engineer asigură datele de care aceștia depind. Un Analytics Engineer lucrează adesea la transformări SQL, modele analitice, teste și documentație, inclusiv cu dbt. Acestea sunt orientări practice, nu granițe rigide: într-o echipă mică aceeași persoană poate acoperi mai multe zone. Citește responsabilitățile postului, nu doar titlul.

## Career Path

Cele șapte etape de mai jos sunt **sinteza noastră editorială**, nu o ordine oficială prescrisă de surse. Învață conceptele înaintea instrumentelor; nu există un stack universal și nu trebuie să înveți toate platformele cloud. Revino la o etapă când proiectul arată o lacună.

### 1. Python, Linux, Git și SQL

**Ce și de ce:** consolidează funcțiile, excepțiile, fișierele, mediile Python, comenzile de terminal și istoricul Git. În SQL exersează filtrarea, agregarea, JOIN și valorile NULL: acestea explică transformările, indiferent de platformă.

**Exercițiu:** extrage din proiectul industrial o prelucrare într-un script configurabil. Încarcă un eșantion într-o bază locală și scrie interogări pentru trei întrebări de business. Versionează codul, nu secretele.

**Treci mai departe când:** pornești proiectul dintr-un mediu curat urmând README-ul, obții aceleași trei rezultate și explici un JOIN fără multiplicări accidentale. [Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp) presupune programare de bază și familiaritate cu SQL; nu îl trata drept primul curs de programare.

### 2. Baze relaționale, modelare, indexuri și planuri de execuție

**Ce și de ce:** înțelege cheile primare și străine, constrângerile, tranzacțiile și normalizarea. Un index poate accelera citirea, dar ocupă spațiu și îngreunează scrierile; planul de execuție arată cum caută baza datele.

**Exercițiu:** modelează în PostgreSQL utilaje, măsurători și intervenții. Încarcă date sintetice, respinge referințele invalide și compară planul și durata aceleiași interogări înainte și după un index.

**Treci mai departe când:** demonstrezi două constrângeri funcționale, explici granularitatea fiecărui tabel și documentezi măsurătorile, inclusiv un caz în care indexul nu ajută. Pentru practica PostgreSQL și Docker, folosește [Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp).

### 3. Ingestie, ETL/ELT și încărcare incrementală

**Ce și de ce:** ETL transformă înainte de încărcarea în destinația analitică; ELT încarcă înainte de transformare. Alegerea depinde de date, securitate și capacitatea sistemelor. Idempotența înseamnă că repetarea aceleiași încărcări nu produce efecte suplimentare nedorite. Incremental înseamnă prelucrarea schimbărilor, nu recitirea întregului istoric.

**Exercițiu:** primește fișiere zilnice cu măsurători, păstrează originalele și încarcă doar modificările folosind o cheie și un reper de progres. Introdu duplicate, o corecție întârziată și un fișier cu schemă greșită.

**Treci mai departe când:** două rulări identice păstrează același rezultat, corecția apare o singură dată, iar fișierul invalid este izolat și raportat. [Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp) oferă practică de ingestie și încărcare incrementală.

### 4. Warehouse, lake, modele analitice și dbt

**Ce și de ce:** un warehouse organizează date pentru analiză; un lake păstrează fișiere în formate variate. Pot coexista. Învață tabele de fapte și dimensiuni, apoi dbt pentru transformări SQL, dependențe, teste și documentație. Parquet stochează pe coloane și poate reduce citirea pentru analize selective; partiționarea ajută dacă filtrele o folosesc, dar prea multe fișiere mici adaugă cost și complexitate.

**Exercițiu:** construiește un model cu măsurători și dimensiunea utilajelor. Compară CSV cu Parquet și date nepartiționate cu partiții lunare, folosind aceeași interogare filtrată.

**Treci mai departe când:** un raport are totaluri reconciliate cu sursa, testele dbt verifică unicitatea și referințele, iar comparația consemnează spațiul și timpul măsurate. [Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp) acoperă warehousing, partiționare și analytics engineering cu dbt.

### 5. Orchestrare, testare, observabilitate și backfill

**Ce și de ce:** orchestrarea gestionează ordinea sarcinilor, programarea și reîncercările. Observabilitatea înseamnă să vezi starea prin loguri și indicatori: volum, erori, durată, prospețime. Un backfill reprocesează controlat un interval istoric; nu trebuie să corupă datele curente.

**Exercițiu:** orchestrează fluxul anterior, de exemplu cu Kestra, adaugă teste de schemă și calitate, apoi simulează o sursă indisponibilă. Definește un prag de prospețime și reprocesează trei zile.

**Treci mai departe când:** dependența eșuată blochează publicarea, alerta identifică problema, reluarea nu dublează datele și backfill-ul produce totalurile așteptate. [Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp) include orchestrare cu Kestra; instrumentul este un exemplu, nu o obligație profesională.

### 6. Procesare distribuită, batch/stream și cloud responsabil

**Ce și de ce:** începe cu batch, adică procesare în loturi. Studiază distribuirea muncii când volumul sau durata o justifică; transferurile între noduri pot anula avantajul paralelismului. Streaming-ul merită aprofundat numai dacă există o nevoie reală de latență redusă, nu fiindcă apare într-o diagramă.

**Exercițiu:** compară un lot local cu o variantă distribuită, de exemplu Spark, pe volume crescătoare. Pentru un singur cloud ales, proiectează accesul IAM cu privilegii minime, estimarea costurilor și ștergerea resurselor; poți documenta proiectarea fără să plătești implementarea.

**Treci mai departe când:** prezinți măsurători, justifici batch versus streaming și arăți cine poate citi sau scrie, ce costuri pot apărea și cum oprești resursele. [Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp) include batch și streaming; [Google Cloud](https://cloud.google.com/learn/certification/data-engineer) evidențiază performanța și securitatea.

### 7. Portofoliu end-to-end și pregătire pentru angajare

**Ce și de ce:** integrează competențele într-un sistem explicabil, nu într-o colecție de tehnologii. Leagă cerința de business de arhitectură, contracte, teste și operare.

**Exercițiu:** finalizează proiectul industrial cu surse publice sau sintetice, ingestie incrementală, model analitic și raport. Include diagramă, dicționar de date, instrucțiuni de rulare, rezultate măsurate și procedură de incident. Exersează SQL și discutarea compromisurilor pentru posturile vizate.

**Treci mai departe când:** altcineva poate reproduce rezultatele din README, testele detectează o eroare introdusă intenționat și poți justifica trei decizii tehnice prin alternative și costuri. Nu publica date confidențiale, parole sau chei. Proiectul final din [Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp) este un reper practic, nu o garanție de angajare.

## Surse și limite

Surse primare consultate la **2026-11-25**:

- [roadmap.sh — Data Engineer](https://roadmap.sh/data-engineer): hartă comunitară pentru orientare și explorarea competențelor, nu standard impus de angajatori.
- [DataTalksClub — Data Engineering Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp): curs practic gratuit, disponibil și în ritm propriu, cu prerechizite de programare de bază și SQL. Susține exercițiile: Docker, Terraform, PostgreSQL, Kestra, warehousing, dbt, batch, streaming și proiect final. Versiunile și instrumentele cursului evoluează.
- [Google Cloud — Professional Data Engineer](https://cloud.google.com/learn/certification/data-engineer): susține descrierea responsabilităților de proiectare, ingestie, stocare, pregătire, mentenanță și automatizare; perspectiva este specifică furnizorului, nu o cerință universală de certificare.

Exercițiile și pragurile de progres sunt propuneri editoriale. Materialele GitHub gratuite nu înseamnă infrastructură gratuită: cloud-ul, unele laboratoare și certificările pot costa. Verifică tarifele, bugetele și resursele rămase active. Nu presupunem durate fixe, certificări obligatorii sau rezultate garantate pe piața muncii.
