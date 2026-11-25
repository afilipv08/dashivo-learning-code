---
id: dashvio-goals
type: goal-and-requirements
status: draft
title: Dashvio — platformă de studiu
---

# Dashvio — platformă de studiu

## Overview
Dashvio reunește materialele locale în două secțiuni: **Pandas** și **Introduction to Algorithms**, cu interfață și conținut în română.

## Problem
Cursurile sunt separate între documentul/notebook-ul Pandas și website-ul de algoritmi. Este necesar un singur punct de acces pentru studiu.

## Capabilities
- Citirea celor 16 capitole Pandas existente, cu exemple și exerciții.
- Citirea celor 100 de lecții de algoritmi existente.
- Căutare și navigare prin lecții.
- Descărcarea notebook-ului Pandas pentru rulare locală.
- Repository GitHub privat `afilipv08/dashvio`, conform alegerii utilizatorului.

## Standardul explicațiilor
Ambele cursuri se adresează unui cititor care cunoaște Python de bază (variabile, liste, bucle și funcții), dar învață conceptele cursului de la zero. Titlurile și ordinea capitolelor se păstrează. Explicațiile trebuie să lege problema, mecanismul și rezultatul, nu să enumere definiții sau analogii fără utilitate.

Fiecare lecție de algoritmi are un exemplu Python executabil, cu rezultat așteptat și verificări; precizează ipotezele, complexitatea relevantă și o greșeală frecventă. Exemplele simplificate sunt etichetate ca atare. În Pandas, explicațiile și rezolvările justifică forma rezultatului, selecția, alinierea și validarea, după tema capitolului. Markdown-ul și notebook-ul trebuie sincronizate.

## Design și acces
Utilizatorul cere designul original **Dashivo**, nu o identitate vizuală nouă. Logo-urile oficiale și cele trei teme existente sunt reutilizate din sistemul comun al dashboardurilor. Platforma rulează local; repository-ul GitHub rămâne privat.

## Non-goals
Fără conturi de utilizator, executare Python în browser sau găzduire online.
