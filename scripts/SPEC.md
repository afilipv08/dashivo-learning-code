---
id: dashvio-content
type: module-design
status: draft
title: Generarea conținutului educațional
parent: dashvio-architecture
---

## Responsibility
Transformă materialele originale în lecții de citit, nu în cod executabil. Markdown-ul este randat cu `marked` și sanitizat cu `sanitize-html`; câmpurile Cormen sunt escapate. Numărul capitolelor și lecțiilor este verificat la generare; sursele incomplete sau ID-urile Cormen duplicate opresc construcția. Traseele Path sunt citite din manifestul local și Markdown, sanitizate identic; ID-urile și documentele celor două roluri sunt validate înaintea includerii.

## Boundary
Constructorul are acces la sursele educaționale, activele vizuale și dependențele de construcție; nu rescrie sursele în timpul generării platformei. Include CSS, JS, logo-uri, fonturi și notebook în ieșire, pentru rulare offline. Serializarea JSON protejează închiderea accidentală a tagului script. Contractul cu cititorul și sursele canonice sunt descrise în `dashvio-architecture`.

## Revizii editoriale
Teoria Cormen este câmpul `theory` din JSON, iar teoria Pandas este proza explicativă din subsecțiunile capitolelor Markdown. Explicațiile teoretice rămân scurte (2–4 propoziții), păstrând principiul tehnic și legătura cu exemplele; exercițiile, codul și aplicațiile nu sunt rescrise ca parte a teoriei. Sincronizatorul actualizează numai exporturile din sursele canonice. Notebook-ul păstrează explicațiile în celule Markdown și codul Python în celule executabile; blocurile bash rămân instrucțiuni Markdown. Rezultatele anterioare sunt eliminate pentru a nu prezenta ieșiri care nu mai corespund codului.

Validatorul Python separă exemplele de algoritmi între procese și verifică Pandas ca flux secvențial, cu ieșirile de fișiere într-un director temporar. Nu este un sandbox pentru cod ostil: se execută doar exemplele educaționale controlate din repository.
