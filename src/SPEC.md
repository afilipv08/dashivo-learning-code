---
id: dashvio-reader
type: module-design
status: draft
title: Cititorul web Dashivo
parent: dashvio-architecture
---

## Responsibility
Prezintă biblioteca, cuprinsurile și lecțiile în shell-ul Dashivo original. Căutarea acoperă titlul, secțiunea și textul integral al lecțiilor din ambele cursuri; ignoră majusculele și diacriticele, cere toate cuvintele introduse și afișează explicit lipsa rezultatelor.

## Boundary
Nu execută Python, nu trimite date prin rețea și nu necesită conturi. Numai HTML-ul sanitizat la construcție este introdus ca markup; termenii căutați sunt inserați ca text. Navigarea folosește stare internă și continuă să funcționeze dacă hash-ul sau history API sunt indisponibile. Rutele necunoscute oferă revenire la bibliotecă.

## Preferințe locale
Cele trei teme sunt gestionate de motorul Dashivo original. Se memorează doar tema și vizibilitatea meniului, nu progresul sau notițe. Stocarea blocată nu împiedică citirea cursurilor. Meniul este off-canvas pe telefon, cu overlay sub meniu și închidere prin Escape sau selectarea unui curs.
