# Neoria

Neoria è una serie di geocaching con creature digitali chiamate Echi. Il giocatore apre l'app dal telefono, inserisce il codice della cache e sblocca le tappe rispondendo a domande che trovano risposta solo sul posto. L'app non usa il GPS e non richiede registrazione.

## Stato del lavoro

I primi cinque blocchi sono pronti e comprendono queste parti.

- Schermata iniziale con il codice del Nodo.
- Introduzione con la lore e la scelta del primo Eco.
- Avamposto con le tappe e il salvataggio automatico nel telefono.
- Tappe con coordinate, link a Google Maps, domanda di sblocco e ricerca di oggetti.
- Squadra con deposito dell'Archivio, Zaino e Archivio.
- Venti Echi in tutto, con tre iniziali e sei evoluzioni. Ogni Eco evolve al massimo una volta.
- Battaglie con gli Echi selvatici, cattura con i Cristalli di Sintonia, sfide con gli allenatori e Simulatore.
- Esperienza, livelli, nuove mosse ed evoluzioni.
- Scansione del Diapason per cercare oggetti, una volta per tappa.
- Negozio per comprare oggetti e vendere cianfrusaglie.
- Ricalibra, che cura tutta la squadra una sola volta per Nodo.
- Sconfitta con perdita del 25% dei crediti e squadra curata.
- Fuga dagli Echi selvatici che può fallire, con probabilità legata a velocità e livello.
- Simulatore senza esperienza, solo per capire come funzionano le lotte.
- Scelta dell'Eco che va in campo per primo.
- Nome del giocatore chiesto all'inizio, usato nei testi, nella cartolina, nel codice e nei Duelli.
- Santuario come quinta tappa vicino al contenitore, con coordinate svelate dopo le quattro tappe e una domanda sul posto.
- Battaglia contro la Custode con rivincita ed Eco in prestito da Ilde dopo due sconfitte.
- Varianti delle risposte e indizio di Ilde dopo due errori.
- Indizio scritto e foto indizio cifrati, da aprire solo se il giocatore lo desidera.
- Diario di Ilde con una pagina per tappa.
- Cartolina di Risonanza da salvare e allegare al log.
- Suoni a 8 bit generati dal codice, con pulsante per spegnerli, e schermata Crediti.
- Coordinate del contenitore cifrate con le cinque risposte.
- Codice Sintonizzatore con QR, codice di riserva e caricamento su un altro telefono. Il codice porta anche l'elenco degli Echi catturati.
- Italiano e inglese con scelta automatica dalla lingua del telefono e pulsante per cambiare.
- Archivio con scheda per ogni Eco, indicazione di dove si trova e traguardi per Nodo e per numero di Echi.
- Duelli di Risonanza contro il codice di un amico, in modalità libera o equa al livello 30.
- Lettura del codice QR con la fotocamera del telefono.
- Profilo con Punti Risonanza, titoli, Frammenti e sigilli.
- Parola di Risonanza che sblocca l'Eco speciale Iridia e il sigillo del Nodo.
- Installazione sulla schermata Home e gioco senza rete dopo la prima apertura.

## Il Nodo 01

Il Nodo 01 si trova a Villafranca Padovana. Il codice del Nodo è scritto nella pagina della cache su Geocaching. Le risposte, le coordinate del Santuario, le coordinate del contenitore e la Parola di Risonanza sono salvate solo in forma cifrata. Il file con le risposte in chiaro resta fuori da GitHub.

## Struttura dei file

- `index.html` è la pagina dell'app.
- `css/style.css` contiene la grafica.
- `js/echi.js` contiene il catalogo degli Echi. Il numero di un Eco non va mai cambiato.
- `js/nodo01.js` contiene tappe, domande e risposte del Nodo 01. Le risposte sono salvate come impronta e mai in chiaro.
- `js/battaglia.js` contiene le regole di battaglia, cattura ed esperienza.
- `js/codice.js` crea e legge il Codice Sintonizzatore. Legge anche i codici delle versioni 1, 2 e 3.
- `js/vendor/qrcode.js` disegna i codici QR ed è una libreria libera con licenza MIT.
- `js/vendor/jsqr.js` legge i codici QR dalla fotocamera ed è una libreria libera con licenza Apache 2.0.
- `sw.js` salva una copia dell'app nel telefono per giocare senza rete. Quando si aggiungono file conviene aggiornare la sua lista e il numero della versione.
- `manifest.webmanifest` permette di installare l'app sulla schermata Home.
- `js/app.js` contiene le schermate e il salvataggio.
- `js/i18n.js` e `js/lingue/` contengono il motore e i dizionari di traduzione. `strumenti/verifica-traduzioni.js` elenca i testi mancanti.
- `strumenti/verifica-archivio.py` controlla il catalogo degli Echi e dei Nodi. `strumenti/registro-echi.json` ricorda i numeri già assegnati.
- `strumenti/prepara-risposte.js` trasforma risposte, varianti, coordinate, indizi e parola in dati cifrati. Il file dei segreti con le risposte in chiaro non va mai caricato su GitHub.
- `img/indizi/` contiene le foto indizio cifrate.
- `js/suoni.js` genera i suoni.
- `fonts/` contiene i caratteri pixel con la loro licenza libera.
- `img/` contiene i disegni in pixel art.
