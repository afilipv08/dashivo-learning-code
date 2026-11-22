---
id: dashvio-architecture
type: architecture-design
status: draft
title: Arhitectura materialelor de studiu
parent: dashvio-goals
---

## Structura existentă
Materialele Pandas există în Markdown și notebook Jupyter. Cursul de algoritmi este un website static autonom, cu surse JSON și Markdown. Cele două cursuri nu au dependențe între ele.

## Limite
Fișierele educaționale originale rămân sursele de conținut. Transformarea pentru web nu trebuie să elimine exemple sau exerciții și nu trebuie să execute Python.

## Publicare
Repository-ul privat este distinct de găzduirea unui site accesibil pe internet; conectarea GitHub nu implică automat publicarea web.
