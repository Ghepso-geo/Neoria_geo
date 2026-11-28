# Neoria

Neoria è una serie di geocaching con creature digitali chiamate Echi. Il giocatore apre l'app dal telefono, inserisce il codice della cache e sblocca le tappe rispondendo a domande che trovano risposta solo sul posto. L'app non usa il GPS e non richiede registrazione.

## Stato del lavoro

Il primo blocco è pronto e comprende queste parti.

- Schermata iniziale con il codice del Nodo.
- Introduzione con la lore e la scelta del primo Eco.
- Avamposto con le tappe e il salvataggio automatico nel telefono.
- Tappe con coordinate, link a Google Maps, domanda di sblocco e ricerca di oggetti.
- Squadra, Zaino e Archivio.

Battaglie, catture, Negozio, Santuario, Codice Sintonizzatore e Duelli arriveranno nei prossimi blocchi.

## Come provare la versione di prova

Il codice del Nodo di prova è `NEO-01-PROVA`. Le risposte di prova delle quattro tappe sono `varco`, `radura`, `laboratorio` e `arena`.

## Struttura dei file

- `index.html` è la pagina dell'app.
- `css/style.css` contiene la grafica.
- `js/echi.js` contiene il catalogo degli Echi. Il numero di un Eco non va mai cambiato.
- `js/nodo01.js` contiene tappe, domande e risposte del Nodo 01. Le risposte sono salvate come impronta e mai in chiaro.
- `js/app.js` contiene il motore di gioco.
- `img/` contiene i disegni in pixel art.
