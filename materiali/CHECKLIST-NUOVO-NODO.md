# Checklist per creare un nuovo Nodo

Questa lista è per Ghepso. Si segue dall'alto verso il basso e si spunta ogni voce. Ogni fase termina con un controllo da superare prima di passare alla successiva. In tutta la lista NN indica il numero del Nodo con due cifre, per esempio 02.

La regola che vale sempre è questa. Il Nodo 01 è online e qualcuno può starlo giocando. Nessun file del Nodo 01 si modifica e nessuna modifica va su `main` senza il controllo finale della fase 8 e senza il via libera di Ghepso.

## Fase 1. Accordo con il proprietario

- [ ] Il proprietario ha letto `materiali/GUIDA-PER-CHI-CREA-UN-NODO.md`.
- [ ] Il proprietario conferma di poter mantenere il contenitore per qualche anno.
- [ ] Il proprietario ha il permesso del gestore del luogo per il contenitore e per le tappe.
- [ ] Si decide chi crea la bozza del listing su Geocaching. Di norma la crea il proprietario, perché la cache resta sua.
- [ ] Il proprietario conosce la regola dei log senza spoiler e accetta di segnalare ogni problema del posto.

## Fase 2. Materiali ricevuti

Il proprietario manda in privato la scheda `materiali/SCHEDA-NUOVO-NODO.md` compilata. Non va mai caricata su GitHub, perché contiene le risposte.

- [ ] Quattro tappe e un Santuario, ciascuno con coordinate, domanda, risposta, varianti, indizio e foto.
- [ ] Coordinate del contenitore, dimensione, indizio scritto e permesso.
- [ ] Controllo di ogni domanda. Ha una sola risposta, visibile da un luogo pubblico e stabile nel tempo. Non obbliga a toccare nulla.
- [ ] Controllo delle coordinate sulla mappa. Le tappe stanno su suolo pubblico e raggiungibile a piedi. Il percorso non attraversa strade pericolose.
- [ ] Le risposte sono cinque in tutto, quattro delle tappe più quella del Santuario. Ciascuna è una parola o un numero breve.
- [ ] Tempo e lunghezza del percorso stimati per il listing.
- [ ] Il codice GC della cache, se la bozza esiste già. Serve per il codice del Nodo.

## Fase 3. Decisioni creative

Si decidono insieme al proprietario prima di scrivere i file.

- [ ] Nome del Custode o della Custode, con il suo sprite e la sua frase.
- [ ] Nome e aspetto dei due o tre agenti del Collettivo Statico e degli allenatori delle tappe.
- [ ] Nomi delle tappe. La prima ha un articolo minuscolo possibile, per esempio la Cascata.
- [ ] Da due a quattro Echi locali nuovi, con elemento, statistiche e luoghi dove compaiono.
- [ ] Un Eco segreto nuovo, di rarità Speciale e senza campo `nodi`.
- [ ] Parola di Risonanza scelta e tema del registro.
- [ ] Il primo numero libero degli Echi è il 21. Ogni nuovo Eco prende il primo numero libero e non si riusa mai un numero.

## Fase 4. Ramo di lavoro e segreti

- [ ] Ghepso crea un ramo nuovo, per esempio `nodo-NN`. Non si lavora mai direttamente su `main`.
- [ ] Si crea `strumenti/segreti-nodoNN.json` con le risposte in chiaro. Il file è escluso da GitHub dal `.gitignore`. Ghepso ne tiene una copia sul proprio computer.
- [ ] Si lancia `node strumenti/prepara-risposte.js strumenti/segreti-nodoNN.json`. Il programma stampa risposte, coordinate del Santuario, dati finali e Parola in forma cifrata.
- [ ] Se c'è una foto indizio si indica nel file dei segreti e il programma la cifra in `img/indizi/nodoNN.bin`.
- [ ] Si controlla che `git status` non mostri nessun file con risposte in chiaro.

## Fase 5. File del Nodo

- [ ] Si crea `js/nodoNN.js` copiando la struttura di `js/nodo01.js` senza toccare quest'ultimo.
- [ ] I campi sono `numero`, `nome`, `luogo`, `codici`, `sale`, `prova`, `custode`, `finale`, `parola`, `tappe` e `santuario`.
- [ ] Il campo `codici` contiene solo lettere maiuscole e cifre senza trattini, per esempio `NEONNGCCXXXX`.
- [ ] Il campo `sale` vale `neoria|NN|` e `prova` vale `false`.
- [ ] Il campo facoltativo `ecoSegreto` contiene il numero del nuovo Eco segreto.
- [ ] Si incollano i dati cifrati stampati dal programma.
- [ ] Si controllano le frasi del Custode, del diario di Ilde e degli eventi. Le regole di scrittura sono nel documento di progetto.

## Fase 6. Echi e immagini

- [ ] Si aggiungono gli Echi nuovi in `js/echi.js` con il primo numero libero. I selvatici hanno il campo `nodi` con il numero del Nodo. Il segreto ha rarità Speciale e nessun campo `nodi`.
- [ ] Si creano gli sprite degli Echi in `img/echi/`.
- [ ] Si creano gli sfondi in pixel art in `img/sfondi/`, uno per tappa e uno per il Santuario, partendo dalle foto del proprietario.
- [ ] Si creano gli sprite del Custode e degli allenatori in `img/personaggi/`.
- [ ] Si controlla che ogni immagine usi il formato PNG e abbia le dimensioni delle immagini già presenti.
- [ ] Si lancia `python3 strumenti/verifica-archivio.py`. Il programma segnala numeri doppi, immagini mancanti e Echi senza tabella di incontro.

## Fase 7. Collegamenti e traduzione

- [ ] In `index.html` si carica `js/nodoNN.js` dopo `js/nodo01.js` e `js/lingue/en-nodoNN.js` dopo `js/lingue/en-nodo01.js`.
- [ ] In `sw.js` si aggiungono i due file, le nuove immagini e i nuovi sprite all'elenco `FILE`.
- [ ] In `sw.js` si aumenta il numero di `VERSIONE`. Chi apre l'app con la rete riceve così i file nuovi.
- [ ] Si crea `js/lingue/en-nodoNN.js` con tappe, domande, personaggi, diario e indizi. Dentro c'è anche il nome della prima tappa con articolo minuscolo, per esempio `"la Cascata": "the Waterfall"`.
- [ ] Si aggiungono le varianti inglesi delle risposte nel file dei segreti e si rigenera con `prepara-risposte.js`.
- [ ] Gli indizi in inglese stanno nel campo `indizioEn` del file dei segreti.

## Fase 8. Controlli prima di unire a main

Si lanciano tutti i controlli. Ognuno deve passare senza errori.

- [ ] `node strumenti/verifica-nodi.js` controlla struttura, codici, immagini, Echi, collegamenti e traduzione del Nodo.
- [ ] `python3 strumenti/verifica-archivio.py` controlla Echi, evoluzioni e immagini.
- [ ] `node strumenti/verifica-traduzioni.js` controlla che non restino testi italiani nella versione inglese. Serve `npm install --no-save acorn acorn-walk`.
- [ ] `node --check` su ogni file `js/*.js` e `js/lingue/*.js`.
- [ ] `node strumenti/confronta-con-main.js` dà il Nodo 01 identico a `main`.
- [ ] Prova completa del Nodo nuovo in un browser. Si parte da una partita nuova senza aver mai giocato il Nodo 01. Si risponde alle quattro tappe, si trova il Santuario, si batte il Custode e si inserisce la Parola.
- [ ] Prova in inglese di tutto il percorso. Non deve comparire nessuna parola italiana.
- [ ] Prova del Codice Sintonizzatore. Si crea il codice nel Nodo nuovo e lo si carica con il codice del Nodo 01.
- [ ] Prova della risposta giusta, della risposta sbagliata due volte con indizio e delle varianti.
- [ ] Prova sul telefono vero, con rete e poi senza rete.

## Fase 9. Pubblicazione dell'app

L'app va pubblicata prima del listing, in modo che il codice funzioni dal primo giorno.

- [ ] Ghepso dà il via libera esplicito.
- [ ] Si unisce il ramo a `main`. Il punto di ritorno è il commit precedente di `main`.
- [ ] Dopo uno o due minuti si apre il sito dal telefono. Si controlla il Nodo 01 con il suo codice e il Nodo nuovo con il suo.
- [ ] Si lancia `python3 strumenti/verifica-archivio.py --aggiorna` per registrare i nuovi Echi in `strumenti/registro-echi.json`. Si salva il registro su `main`.

## Fase 10. Materiali per il listing

- [ ] Si creano le schermate con `strumenti/crea-schermate.py`, adattando codice e risposta della prima tappa.
- [ ] Si creano le immagini con `strumenti/crea-immagini-listing.py`.
- [ ] Si crea il logbook con `strumenti/crea-logbook.py`, cambiando le costanti in alto. Il PDF finisce in `materiali/privato/`, fuori da GitHub, perché contiene la Parola.
- [ ] Si prepara il listing partendo da `materiali/nodo01/listing_GCC1045.html`, con codice, luogo, tempi, storia e coordinate della prima tappa.
- [ ] Il listing contiene il riassunto in inglese e l'invito a non scrivere spoiler nei log.
- [ ] Il proprietario stampa il logbook, lo piega e lo mette nel contenitore con la penna.

## Fase 11. Dopo la pubblicazione

- [ ] Il proprietario sottopone la cache al revisore. Se il revisore chiede modifiche si adatta il listing e non l'app, salvo problemi veri.
- [ ] Si aggiorna `PROGETTO-NEORIA.md` con la tabella Echi e Nodi, il nuovo prossimo numero libero e un paragrafo sul Nodo nuovo.
- [ ] Si salva il documento aggiornato anche nel progetto Neoria.
- [ ] Ghepso conserva una copia di `segreti-nodoNN.json` e del logbook in PDF.
- [ ] Nei primi giorni si leggono i log per scoprire errori di domanda, risposte non accettate o testi poco chiari.

## Limiti da tenere d'occhio

- Il Codice Sintonizzatore versione 4 regge 64 Echi e 32 Nodi. Con circa quattro Echi nuovi per Nodo il limite arriva intorno al Nodo 12. Prima di allora serve la versione 5.
- Un giocatore con molti Frammenti e una squadra debole incontra avversari forti. Va riconsiderato dopo il Nodo 3.
- L'ultima pagina dell'introduzione mostra ancora Vera, la Custode del Nodo 01.

## Come tornare indietro

Se dopo la pubblicazione qualcosa non va, si ripristina il commit precedente di `main`. Il Nodo 01 non dipende dai Nodi nuovi, quindi resta giocabile anche con un Nodo nuovo da correggere. Un file di Nodo incompleto viene saltato dall'app e non blocca gli altri.
