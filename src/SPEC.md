---
id: dashvio-reader
type: module-design
status: draft
title: Cititorul web Dashivo
parent: dashvio-architecture
---

## Responsibility
Prezintă biblioteca, cuprinsurile, lecțiile și Path în shell-ul Dashivo original. Path are o pagină de comparație și două subpagini de rol; biblioteca păstrează cele două cursuri distincte. Căutarea acoperă titlul, secțiunea și textul integral din cursuri și Path; ignoră majusculele și diacriticele, cere toate cuvintele introduse și afișează explicit lipsa rezultatelor.

## Boundary
Nu execută Python, nu face cereri de rețea automate și nu necesită conturi. Sursele externe sunt linkuri accesate numai la cererea utilizatorului. Numai HTML-ul sanitizat la construcție este introdus ca markup; termenii căutați sunt inserați ca text. Navigarea folosește stare internă și continuă să funcționeze dacă hash-ul sau history API sunt indisponibile. Rutele necunoscute oferă revenire la bibliotecă, inclusiv pentru un rol Path inexistent. Linkurile interne din Markdown către cursuri sunt interceptate de router; navigarea cu modificatori de tastatură păstrează comportamentul standard al browserului.

## Preferințe locale
Cele trei teme sunt gestionate de motorul Dashivo original. Se memorează doar tema și vizibilitatea meniului, nu progresul sau notițe. Stocarea blocată nu împiedică citirea cursurilor. Meniul este off-canvas pe telefon, cu overlay sub meniu și închidere prin Escape sau selectarea unui curs.
