---
id: dashvio-architecture
type: architecture-design
status: draft
title: Arhitectura materialelor de studiu
parent: dashvio-goals
---

## Topologie
Un constructor Node citește Markdown-ul Pandas, JSON-ul Cormen și notebook-ul original și produce `index.html`, autonom. Interfața rulează integral în browser, inclusiv prin `file://`; nu există API sau backend. Generarea separată păstrează sursele educaționale nemodificate și permite studiu offline, fără instalare.

## Dependențe și limite
Modulul `dashvio-content` produce lecții cu `id`, `title`, `part`, `html` sanitizat și `text` pentru căutare. Modulul `dashvio-reader` consumă numai aceste date incluse la generare, fără acces runtime la fișierele sursă sau servicii externe. Notebook-ul este inclus byte-identic pentru descărcare, nu execuție.

Pandas are o introducere și 16 capitole. Fișa de recapitulare rămâne în ultimul capitol, cu titlu secundar. Cele 100 de lecții Cormen păstrează teoria, exemplul și aplicația din JSON. Niciun exemplu sau exercițiu nu este eliminat.

## Design original
CSS-ul comun, motorul de teme și logo-urile sunt copiate nemodificate din `Reusable_Skill_Dashboards/reference-app`, utilizat și de dashboardurile Data Science Learning și SP500. Proveniența este în `src/dashivo/README.md`. Adaptările cursurilor sunt separate. Fonturile Inter și Montserrat, inclusiv diacriticele românești, sunt incluse local pentru a păstra tipografia offline; licențele OFL sunt în `licenses/`.

Nu se importă modelul TaskFlow, conturi sau funcționalități financiare. Interfața și cursurile rămân în română.

## Publicare
Repository-ul GitHub este privat. Nu se configurează hosting, GitHub Pages sau conexiuni către serviciile celorlalte proiecte.
