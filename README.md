# Neoria

Neoria è una serie di geocaching con creature digitali chiamate Echi. Il giocatore apre l'app dal telefono, inserisce il codice della cache e sblocca le tappe rispondendo a domande che trovano risposta solo sul posto. L'app non usa il GPS e non richiede registrazione.

## Stato del lavoro

I primi quattro blocchi sono pronti e comprendono queste parti.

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
- Fuga dagli Echi selvatici che può fallire, con probabilità legata a velocità e livello.
- Simulatore senza esperienza, solo per capire come funzionano le lotte.
- Scelta dell'Eco che va in campo per primo.
- Santuario con la battaglia contro la Custode e rivincita.
- Coordinate del contenitore cifrate con le quattro risposte.
- Codice Sintonizzatore con QR, codice di riserva e caricamento su un altro telefono.
- Duelli di Risonanza contro il codice di un amico, in modalità libera o equa al livello 30.
- Lettura del codice QR con la fotocamera del telefono.
- Profilo con Punti Risonanza, titoli, Frammenti e sigilli.
- Parola di Risonanza che sblocca l'Eco speciale Iridia e il sigillo del Nodo.
- Installazione sulla schermata Home e gioco senza rete dopo la prima apertura.

## Come provare la versione di prova

Il codice del Nodo di prova è `NEO-01-PROVA`. Le risposte di prova delle quattro tappe sono `varco`, `radura`, `laboratorio` e `4` oppure `quattro` per l'Arena. Ogni tappa accetta anche alcune varianti, per esempio `il varco` o `varchi`. La Parola di Risonanza di prova è `prisma`. Le coordinate finali di prova sono finte.

## Struttura dei file

- `index.html` è la pagina dell'app.
- `css/style.css` contiene la grafica.
- `js/echi.js` contiene il catalogo degli Echi. Il numero di un Eco non va mai cambiato.
- `js/nodo01.js` contiene tappe, domande e risposte del Nodo 01. Le risposte sono salvate come impronta e mai in chiaro.
- `js/battaglia.js` contiene le regole di battaglia, cattura ed esperienza.
- `js/codice.js` crea e legge il Codice Sintonizzatore.
- `js/vendor/qrcode.js` disegna i codici QR ed è una libreria libera con licenza MIT.
- `js/vendor/jsqr.js` legge i codici QR dalla fotocamera ed è una libreria libera con licenza Apache 2.0.
- `sw.js` salva una copia dell'app nel telefono per giocare senza rete. Quando si aggiungono file conviene aggiornare la sua lista e il numero della versione.
- `manifest.webmanifest` permette di installare l'app sulla schermata Home.
- `js/app.js` contiene le schermate e il salvataggio.
- `fonts/` contiene i caratteri pixel con la loro licenza libera.
- `img/` contiene i disegni in pixel art.
