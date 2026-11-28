# Neoria

Neoria è una serie di geocaching con creature digitali chiamate Echi. Il giocatore apre l'app dal telefono, inserisce il codice della cache e sblocca le tappe rispondendo a domande che trovano risposta solo sul posto. L'app non usa il GPS e non richiede registrazione.

## Stato del lavoro

Il primo e il secondo blocco sono pronti e comprendono queste parti.

- Schermata iniziale con il codice del Nodo.
- Introduzione con la lore e la scelta del primo Eco.
- Avamposto con le tappe e il salvataggio automatico nel telefono.
- Tappe con coordinate, link a Google Maps, domanda di sblocco e ricerca di oggetti.
- Squadra con deposito dell'Archivio, Zaino e Archivio.
- Battaglie con gli Echi selvatici, cattura con i Cristalli di Sintonia, sfide con gli allenatori e Simulatore.
- Esperienza, livelli, nuove mosse ed evoluzioni.
- Scansione del Diapason per cercare oggetti, una volta per tappa.
- Negozio per comprare oggetti e vendere cianfrusaglie.
- Ricalibra, che cura tutta la squadra una sola volta per Nodo.
- Sconfitta con perdita del 25% dei crediti e squadra curata.

Il Santuario con la Custode, le coordinate cifrate, il Codice Sintonizzatore e i Duelli arriveranno nei prossimi blocchi.

## Come provare la versione di prova

Il codice del Nodo di prova è `NEO-01-PROVA`. Le risposte di prova delle quattro tappe sono `varco`, `radura`, `laboratorio` e `arena`.

## Struttura dei file

- `index.html` è la pagina dell'app.
- `css/style.css` contiene la grafica.
- `js/echi.js` contiene il catalogo degli Echi. Il numero di un Eco non va mai cambiato.
- `js/nodo01.js` contiene tappe, domande e risposte del Nodo 01. Le risposte sono salvate come impronta e mai in chiaro.
- `js/battaglia.js` contiene le regole di battaglia, cattura ed esperienza.
- `js/app.js` contiene le schermate e il salvataggio.
- `fonts/` contiene i caratteri pixel con la loro licenza libera.
- `img/` contiene i disegni in pixel art.
