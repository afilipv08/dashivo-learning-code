---
id: dashvio-content
type: module-design
status: draft
title: Generarea conținutului educațional
parent: dashvio-architecture
---

## Responsibility
Transformă materialele originale în lecții de citit, nu în cod executabil. Markdown-ul este randat cu `marked` și sanitizat cu `sanitize-html`; câmpurile Cormen sunt escapate. Numărul capitolelor și lecțiilor este verificat la generare; sursele incomplete sau ID-urile Cormen duplicate opresc construcția.

## Boundary
Are acces la sursele educaționale, activele vizuale și dependențele de construcție. Nu modifică fișierele originale. Include CSS, JS, logo-uri, fonturi și notebook în ieșire, pentru rulare offline. Serializarea JSON protejează închiderea accidentală a tagului script. Contractul cu cititorul este descris în `dashvio-architecture`.
