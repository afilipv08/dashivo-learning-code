---
id: dashvio-goals
type: goal-and-requirements
status: draft
title: Dashvio — platformă de studiu
---

# Dashvio — platformă de studiu

## Overview
Dashvio reunește cursurile locale **Pandas** și **Introduction to Algorithms**, plus secțiunea de orientare **Path**, cu interfață și conținut în română.

## Problem
Cursurile sunt separate între documentul/notebook-ul Pandas și website-ul de algoritmi. Este necesar un singur punct de acces pentru studiu.

## Capabilities
- Citirea celor 16 capitole Pandas existente, cu exemple și exerciții.
- Citirea celor 100 de lecții de algoritmi existente.
- Learning grupează cele două cursuri și păstrează progresul de studiu declarat manual, local în browser.
- Căutare și navigare prin lecții și trasee de carieră.
- Path cu subsecțiunile Data Science Engineer (Data Science aplicat) și Data Engineer: descriere, responsabilități, competențe și Career Path pe etape, cu practică, criterii de progres și surse atribuite.
- Descărcarea notebook-ului Pandas pentru rulare locală.
- Repository GitHub privat `afilipv08/dashivo-learning-code`, conform alegerii utilizatorului.

## Standardul explicațiilor
Ambele cursuri se adresează unui cititor care cunoaște Python de bază (variabile, liste, bucle și funcții), dar învață conceptele cursului de la zero. Titlurile și ordinea capitolelor se păstrează. Fiecare explicație teoretică este un paragraf simplu de 2–4 propoziții, care leagă principiul, mecanismul și relevanța; analogiile apar numai când clarifică ideea. Evită proza lungă și definițiile enumerate fără context.

Fiecare lecție de algoritmi are un exemplu Python executabil, cu rezultat așteptat și verificări; precizează ipotezele, complexitatea relevantă și o greșeală frecventă. Exemplele simplificate sunt etichetate ca atare. În Pandas, explicațiile și rezolvările justifică forma rezultatului, selecția, alinierea și validarea, după tema capitolului. Markdown-ul și notebook-ul trebuie sincronizate.

## Orientare profesională
Path păstrează numele rolurilor cerute, dar explică faptul că denumirile și responsabilitățile variază între companii. Ordinea etapelor este o sinteză editorială a surselor consultate, nu un standard obligatoriu. Nu promite angajare, salarii, durate fixe sau certificări necesare. Materialele gratuite sunt distincte de servicii cloud, laboratoare ori examene care pot costa. Fiecare traseu include linkuri și data consultării surselor.

## Progresul de studiu
Progresul este o evidență manuală și reversibilă, nu o evaluare a competenței. Se contorizează cele 16 capitole Pandas și cele 100 de lecții de algoritmi; introducerea Pandas și Path sunt excluse. Totalul combinat este ponderat după numărul de unități. Datele rămân în stocarea locală a browserului și nu se sincronizează cu GitHub sau cu alte dispozitive; dacă stocarea nu este disponibilă, lectura continuă cu avertisment.

## Design și acces
Utilizatorul cere designul original **Dashivo**, nu o identitate vizuală nouă. Logo-urile oficiale și cele trei teme existente sunt reutilizate din sistemul comun al dashboardurilor. Platforma rulează local; repository-ul GitHub rămâne privat.

## Non-goals
Fără conturi de utilizator, executare Python în browser sau găzduire online.
