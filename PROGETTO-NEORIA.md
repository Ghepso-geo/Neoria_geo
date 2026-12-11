# Neoria · stato del progetto

Questo documento riassume tutto il progetto Neoria. Serve per riprendere il lavoro in una chat nuova senza perdere le decisioni prese. Va aggiornato ogni volta che cambia qualcosa di importante.

## In breve

Neoria è una serie gratuita di geocaching con un gioco originale di cattura e lotta tra creature chiamate Echi. Il gioco è una web app statica su GitHub Pages. L'autore e garante del gioco è Ghepso, nick di Geocaching Ghepso. La parola Pokémon non si usa mai, né nel gioco né nei listing.

- Repository GitHub `Ghepso-geo/Neoria_geo`
- App pubblicata `https://ghepso-geo.github.io/Neoria_geo/`
- Profilo Geocaching di Ghepso `https://www.geocaching.com/p/?guid=4bb11831-ebe7-46f3-af40-4f0d8afc661c&wid=571badba-ae7d-443b-b36c-d1a62cfb98b3&ds=2`
- Documento di progettazione completo "Progetto Geocaching Neoria" tra i documenti di Claude

Ghepso non programma. Claude scrive il codice, le immagini in pixel art, i testi, il logbook e i listing. Ogni modifica va provata nel browser prima del commit.

## Regole di scrittura dei testi

Le frasi non cominciano mai con "ma" o con "e". La frase ha di norma soggetto, verbo e complemento ed evita il soggetto sottinteso. Non si mette mai la virgola prima di "e" e "ma". I due punti e le parentesi si usano solo se strettamente necessari.

## La storia

La Trama collegava ogni città, ogni macchina e ogni persona del pianeta. Un giorno la Trama si spense e quel giorno si chiama il Grande Silenzio. I dati non scomparvero e diventarono creature vive, gli Echi. Il giocatore è un Sintonizzatore e il suo telefono è un Diapason. La ricercatrice Ilde Vanta guida il giocatore. In ogni Nodo un Custode protegge un Frammento di Chiave. Il Collettivo Statico vuole spegnere gli Echi. La Custode del Nodo 01 è Vera Lumen.

## Come funziona un Nodo

- Il giocatore apre l'app, scrive il codice del Nodo e gioca senza GPS e senza account.
- Ogni Nodo ha quattro tappe virtuali e un Santuario. Ogni tappa si apre con una domanda che si risolve solo sul posto.
- Le quattro risposte svelano le coordinate del Santuario, che ha una quinta domanda.
- Dopo la vittoria sulla Custode l'app mostra le coordinate del contenitore e gli indizi facoltativi, cioè un testo e una foto.
- Il contenitore contiene il Registro di Risonanza con la Parola di Risonanza. La Parola sblocca un Eco segreto e il sigillo del Nodo nel Profilo.
- Risposte, coordinate del Santuario, coordinate finali e Parola sono salvate solo in forma cifrata. Il file con le risposte in chiaro si chiama `strumenti/segreti-nodoNN.json`, resta fuori da GitHub e Ghepso ne conserva una copia sul suo computer.

## Regole di gioco decise

- Tre Echi iniziali, Vulpara Plasma, Testudra Bio e Meduna Idro. Plasma batte Bio, Bio batte Idro, Idro batte Plasma.
- Venti Echi in tutto per ora. Ogni Eco evolve al massimo una volta. Gli id degli Echi non cambiano mai e ogni nuovo Eco prende il primo numero libero.
- Ricalibra cura tutta la squadra una sola volta per Nodo e torna disponibile battendo la Custode.
- Una sconfitta costa il 25% dei crediti e riporta all'Avamposto con la squadra curata.
- La fuga dagli Echi selvatici può fallire.
- Dopo due sconfitte contro la Custode Ilde presta un Eco.
- Le risposte accettano molte varianti. Dopo due errori Ilde mostra un indizio.
- Ogni tappa sblocca una pagina del diario di Ilde.
- La Scansione è un minigioco con griglia 3 per 3. Le cianfrusaglie escono di rado.
- Il Simulatore mostra solo Bombyra, non dà esperienza e non segna Bombyra come visto.
- Il gioco chiede il nome del giocatore all'inizio. Il nome entra nei testi, nella Cartolina di Risonanza, nel Codice Sintonizzatore e nei Duelli.
- Il Codice Sintonizzatore porta squadra, crediti, oggetti, punti, sigilli, nome e l'elenco degli Echi catturati da un Nodo all'altro. Il codice non salva le tappe, perché ogni Nodo si finisce in giornata. Non salva nemmeno l'esperienza parziale, le mosse e gli Echi del deposito.
- Duelli di Risonanza tra giocatori in modalità libera o equa, senza esperienza. I punti danno i titoli Novizio, Sintonizzatore, Veterano e Maestro della Trama.
- Suoni 8 bit generati dall'app, disattivabili. Niente animazioni extra. Niente invito a installare l'app.
- Schermata Crediti con licenze e invito a contattare Ghepso.

## Archivio degli Echi e traguardi

L'Archivio cresce con ogni Nodo. Il Codice Sintonizzatore versione 4 salva gli Echi catturati in una mappa di bit, quindi chi cambia telefono o gioca un nuovo Nodo ritrova l'Archivio.

- Il codice v4 ha una mappa di 64 Echi, una mappa di 32 Nodi e una di 32 sigilli. Il codice è lungo circa 90 caratteri. I codici v1, v2 e v3 si leggono ancora e in quel caso l'Archivio riparte dai soli Echi della squadra.
- Servirà una versione 5 per superare i 64 Echi o i 32 Nodi.
- Ogni Eco ha una categoria ricavata dai dati. Gli iniziali e le evoluzioni non hanno Nodo. Gli Echi selvatici hanno il campo `nodi` con i Nodi dove si incontrano. L'Eco segreto si ottiene con la Parola di Risonanza.
- Gli Echi di un Nodo si possono avere in più Nodi. Un Eco locale resta quindi un obiettivo per chi gioca quel Nodo.
- Toccando un Eco nell'Archivio il giocatore legge dove si trova, anche se non l'ha ancora incontrato. Il nome e la descrizione restano nascosti finché non lo vede.
- I traguardi si ricalcolano dagli Echi catturati e non danno premi salvati. Sono un traguardo per ogni Nodo ("Archivio di Villafranca Padovana"), uno ogni dieci Echi e l'Archivista per chi completa tutto. Quando arriva un nuovo Eco l'Archivista torna da conquistare.
- Idea rimandata. Una cache bonus con coordinate cifrate dalle Parole di Risonanza di tutti i Nodi, da proporre quando i Nodi saranno almeno tre o quattro e dopo aver chiesto al revisore le regole sulle cache bonus.
- Idea rimandata. Scambio di Echi tra giocatori con QR, con gli Echi ricevuti distinti da quelli catturati sul posto.

### Echi e Nodi (aggiornare a ogni nuovo Nodo)

| Nodo | Luogo | Echi selvatici |
| --- | --- | --- |
| 01 | Villafranca Padovana | Bombyra 7, Lampyra 8, Lacunix 9, Muscora 10, Nebulo 11, Ignarok 12, Radiola 14, Corvix 15, Ranuvox 16, Talpix 17 |

Echi iniziali: Vulpara 1, Testudra 2, Meduna 3. Evoluzioni: Vulparion 4, Testudrax 5, Medunova 6, Alveara 18, Lanternix 19, Tempestra 20. Eco segreto: Iridia 13. Il prossimo numero libero è il 21.

Dopo ogni modifica agli Echi o ai Nodi si lancia `python3 strumenti/verifica-archivio.py`. Il programma segnala numeri doppi, evoluzioni senza antenato, Echi selvatici che non compaiono in nessuna tabella di incontro e immagini mancanti. Con `--aggiorna` registra i nuovi Echi in `strumenti/registro-echi.json` dopo la pubblicazione. Il registro impedisce di cambiare o riusare un numero.

## Lingue

L'app è scritta in italiano e ha la traduzione inglese. Alla prima apertura la lingua segue quella del telefono. I telefoni in italiano vedono l'italiano e tutti gli altri l'inglese. Il pulsante English/Italiano della schermata iniziale e dell'Avamposto cambia lingua e la scelta resta salvata.

- Il file `js/i18n.js` traduce ogni testo prima che compaia sullo schermo. La logica dell'app non cambia e resta tutta in italiano.
- Il dizionario ha come chiave il testo italiano. Le parti variabili si scrivono `{}` e quelle numeriche `{#}`. Nella traduzione `{2}` e `{3}` cambiano l'ordine delle parti.
- `js/lingue/en.js` contiene interfaccia, battaglie, Echi, mosse e oggetti. Ogni Nodo ha un file `js/lingue/en-nodoNN.js` con tappe, domande, personaggi e diario.
- Gli indizi di un Nodo che stanno nei dati cifrati hanno la traduzione dentro i dati cifrati. Nel file dei segreti il campo `indizioEn` si aggiunge a `indizio`. Così nessun indizio appare in chiaro nel codice.
- Le risposte accettano anche le forme inglesi, per esempio "May 14th 1949" o "two and thirty". Le varianti inglesi si aggiungono nel file dei segreti e si rigenerano con `prepara-risposte.js`.
- Un testo senza traduzione resta in italiano. Prima di pubblicare un Nodo si lancia `node strumenti/verifica-traduzioni.js`. Il programma elenca i testi mancanti. Serve `npm install --no-save acorn acorn-walk`.
- Per aggiungere un'altra lingua si crea `js/lingue/xx.js`, si aggiunge il codice lingua in `i18n.js` e nel pulsante e si carica il file in `index.html` e `sw.js`.

## Nodo 01

- Luogo Villafranca Padovana
- Codice del Nodo `NEO-01-GCC1045`
- Codice della cache GCC1045
- Tappe Il Varco, La Radura Statica, Il Laboratorio Spento, L'Arena del Flusso, Il Santuario
- Eco segreto Iridia
- Materiali pronti in `materiali/nodo01/`, cioè listing HTML, immagini del listing e schermate. Il logbook in PDF si crea con `strumenti/crea-logbook.py` e finisce in `materiali/privato/`, fuori da GitHub, perché contiene la Parola.

## Strumenti nel repository

- `strumenti/prepara-risposte.js` cifra risposte, varianti, coordinate, indizi e Parola partendo dal file segreti.
- `strumenti/crea-logbook.py` crea il Registro di Risonanza da stampare in A4, ripiegato a fisarmonica fino a 54 per 50 mm.
- `strumenti/crea-schermate.py` scatta le schermate dell'app per il listing.
- `strumenti/crea-immagini-listing.py` crea le immagini da caricare su Geocaching.
- `strumenti/verifica-traduzioni.js` elenca i testi senza traduzione inglese.
- `strumenti/verifica-archivio.py` controlla Echi, evoluzioni e Nodi. Va lanciato prima di ogni commit che tocca `js/echi.js` o i file dei Nodi.

## Proposta da approvare · Nodi giocabili in qualsiasi ordine

Ogni giocatore comincia dal Nodo più vicino a casa. Il numero di un Nodo indica solo l'ordine di creazione e non l'ordine di gioco.

1. **Ogni Nodo è completo da solo.** Un giocatore nuovo vede l'introduzione e sceglie lo starter nel primo Nodo che gioca, qualunque sia. Chi ha già giocato carica il Codice Sintonizzatore e salta l'introduzione.
2. **Livelli adattivi.** Ogni Nodo ha livelli di base pensati per un giocatore nuovo. Se la squadra arriva più forte, Echi selvatici, allenatori e Custode salgono al livello medio della squadra. La sfida resta giusta in qualsiasi ordine.
3. **Storia a episodi.** Ogni Nodo racconta un episodio chiuso con il suo Custode. I Frammenti di Chiave si raccolgono in qualsiasi ordine. Ilde cambia le sue frasi in base a quanti Frammenti possiede il giocatore.
4. **Echi locali.** Ogni Nodo aggiunge da due a quattro Echi nuovi e un suo Eco segreto. Il registro `strumenti/registro-echi.json` impedisce doppioni e cambi di numero.
5. **Un finale per chi ne fa tanti.** Quando la serie sarà abbastanza grande, chi raccoglie un certo numero di Frammenti potrà accedere a un Nodo Centrale bonus.

## Come nasce un nuovo Nodo

Il proprietario della nuova cache cura il territorio. Sceglie i luoghi, prende le coordinate, scrive le domande con le risposte, scatta le foto, posiziona il contenitore e lo sostituisce se sparisce. Ghepso cura gioco, storia e app. Il proprietario compila la scheda `materiali/SCHEDA-NUOVO-NODO.md` e la manda in privato a Ghepso. Con la scheda Claude prepara il file del Nodo, il logbook, il listing e le immagini.

## Come riprendere in una chat nuova

1. Apri una chat nuova dentro il progetto Neoria.
2. Scrivi per esempio "Leggi PROGETTO-NEORIA.md, collega il repository Ghepso-geo/Neoria_geo e lavoriamo al Nodo 02".
3. Allega il file `segreti-nodoNN.json` solo quando serve modificare risposte o coordinate.
