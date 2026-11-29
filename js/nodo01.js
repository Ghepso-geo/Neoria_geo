// Dati del Nodo 01 · Il Nodo del Silenzio.
// VERSIONE DI PROVA. Coordinate, domande e risposte sono finte.
// Risposte di prova: varco, radura, laboratorio e 4 (oppure quattro) per l'Arena.
// Le risposte vere si salvano solo come impronta, mai in chiaro.
// I dati delle risposte, delle coordinate finali e della parola si creano con strumenti/prepara-risposte.js.
// Ogni voce di risposte è una variante accettata, con la risposta principale cifrata dalla variante stessa.

window.NEORIA = window.NEORIA || {};
NEORIA.NODI = NEORIA.NODI || {};

NEORIA.NODI['01'] = {
  numero: '01',
  nome: 'Il Nodo del Silenzio',
  codici: ['NEO01PROVA'],
  sale: 'neoria|01|',
  prova: true,
  custode: {
    nome: 'Vera Lumen', sprite: 'img/personaggi/vera.png',
    frase: 'Vera Lumen: «Hai trovato le quattro chiavi, {nome}. Ora dimostrami che gli Echi si fidano di te.»',
    squadra: [{ id: 11, piu: 4 }, { id: 10, piu: 4 }, { id: 12, piu: 5 }],
    premio: { crediti: 200, oggetto: 'modulo' },
    premioRivincita: { crediti: 60 },
    // Eco che Ilde presta dopo due sconfitte contro la Custode.
    prestito: { id: 6, piu: 5 },
    diario: { titolo: 'La Custode del Silenzio', testo: 'Vera Lumen è stata la prima Sintonizzatrice. Anni fa è stata lei a insegnarmi ad ascoltare gli Echi. Oggi Vera protegge il Nodo del Silenzio e mette alla prova chiunque cerchi il suo Frammento. Il tuo Frammento ora pulsa piano e indica una direzione lontana. Da qualche parte un altro Nodo ti sta aspettando. Io sarò con te anche là.' }
  },
  // Coordinate del contenitore, indizio scritto e foto indizio cifrati con le cinque risposte. VERSIONE DI PROVA.
  finale: { iv: 'ovx5BniwqWP9Gjoj', dati: '87dY1akfZ4NvAppSEIjkcarjfHXCjkHzdRzi7wxTdL9XQVFfT4X+8GJQ6oS0T3vLXsGAYlaDFD+0MvRAlqCrDqQMQLjRcvcCxgimGNpONEYnJCR1GhPD9AvpYQeKxuYJKGtgrrrtPtWmY0ueqMHCOIoqtGJ36R8TVjNnq0xKaoMobffnBIJlGCHB3gcpI3wd/vtNvOXYUG5SpCSSQoZrDCIEKg/+VrznujTu4AcEv/72eDgdQqFLymBbuMra/SPxCTqcIUXSrZo+IjJzaJ7n8gD4W7TyAnqR81/EuRTF9oc3NFFAaMNqaQ==' },
  // Parola di Risonanza scritta sul logbook del contenitore, salvata come impronta.
  // VERSIONE DI PROVA. La parola di prova è «prisma».
  parola: '9dbd0b4e6ca05822410f730e87d911b4899deb7d4c15a2f804a7957dc8290394',
  tappe: [
    {
      id: 'varco',
      numero: 1,
      nome: 'Il Varco',
      sfondo: 'img/sfondi/il_varco.png',
      lat: 45.40740, lon: 11.87310,
      domanda: 'Domanda di prova. Scrivi la parola «varco».',
      risposte: [
        { h: 'c2108c134112a78cf7f58b769155791c6d9b0989deca564c1bdf0a656ff1262b', iv: 'k82J2VUDoMlmdYDn', c: 'mPuhP6QmXTO7bRlr/QwMrxuPU737' },
        { h: '1b47c7490da82cade53195481ab013549c1398700edb12b2db07c5c16e1e9dd3', iv: 'fLvAed1atHOy5XDp', c: 'rHPyo5b+h7PdnPWjQ9NtGccKfG0c' },
        { h: '767711f0fe0c66e10363988d6b25d1853e92e07f229b32cfb73ce146975fb81a', iv: 'h6k+ZfYBfxPohNOG', c: 'a3WciViTbL3fIOVpOjLAoNKlPONG' }
      ],
      evento: 'Ilde Vanta ti aspetta accanto al Varco. «Il Collettivo Statico è già qui. Prendi questi Cristalli di Sintonia, ti serviranno per legarti ai nuovi Echi.»',
      premioSblocco: { cristallo: 5 },
      indizio: 'Ilde: «Guarda le colonne del Varco. La risposta è proprio il nome di questo luogo.»',
      diario: { titolo: 'Il primo giorno di silenzio', testo: 'Quella mattina io ero in laboratorio quando tutti gli schermi si spensero insieme. La città rimase muta per tre ore. Dopo il buio una luce azzurra uscì da un vecchio sensore del parco e prese la forma di una piccola creatura. Quella creatura mi guardava come se mi conoscesse. Quel giorno io ho capito che la Trama non era morta. I suoi dati avevano solo cambiato forma.' },
      selvatici: [{ id: 7, peso: 2 }, { id: 8, peso: 2 }, { id: 16, peso: 1 }],
      allenatore: { nome: 'Agente del Collettivo', sprite: 'img/personaggi/agente.png', frase: '«Gli Echi vanno spenti. Ordini del Collettivo.»',
        squadra: [{ id: 8, piu: 0 }], premio: { crediti: 60, oggetto: 'ricarica' } },
      ricerca: { utili: ['ricarica', 'cristallo'], luogo: 'tra le colonne del Varco' }
    },
    {
      id: 'radura',
      numero: 2,
      nome: 'La Radura Statica',
      sfondo: 'img/sfondi/la_radura_statica.png',
      lat: 45.39860, lon: 11.87620,
      domanda: 'Domanda di prova. Scrivi la parola «radura».',
      risposte: [
        { h: '0f6958eb6248d71a1a561d712be92661a0f69c21b33f203b48bac0bbf0da60e5', iv: 'uGlRcOx7MaHIGDTw', c: 'poMxbvvc2GpPceGdhO6XqmVMyf+mqw==' },
        { h: '94893a8ab979ca671e7e2fc3df237e5e5617f13dd715ca0296b56697b0f1f470', iv: 'ezgWc5h6TyWIntjh', c: 'Cgnu/RtJeXBzUw9NA+U79/OERKo/VQ==' },
        { h: 'fb37fe83979ba4040aa101f403a8aca02d382d3ddcf76e69a1c8b2d0502340a4', iv: 'TwTMeUp3dNaLPFTO', c: 'FT0LNaVNj8p9qUNqonCJnN0tMNHqwg==' }
      ],
      evento: "L'erba crepita di elettricità statica. Qualcosa ronza tra le siepi.",
      indizio: 'Ilde: «Ti trovi nella Radura Statica. Scrivi la prima parola del suo nome.»',
      diario: { titolo: 'Da dove nascono gli Echi', testo: 'Ogni Eco nasce dai dati che la Trama custodiva in un luogo. Bombyra viene dai sensori che misuravano l\'umidità delle siepi. Lampyra viene dai lampioni intelligenti che si accendevano al passaggio delle persone. Gli Echi ricordano ciò che erano. Un Eco nato da un lampione ha ancora paura del buio. Questa scoperta mi ha convinto che gli Echi sono vivi davvero.' },
      selvatici: [{ id: 7, peso: 3 }, { id: 8, peso: 2 }, { id: 14, peso: 2 }, { id: 17, peso: 1 }],
      allenatore: { nome: 'Allenatrice della Radura', sprite: 'img/personaggi/allenatore.png', frase: '«Ho allenato i miei Echi tra queste siepi. Vediamo i tuoi!»',
        squadra: [{ id: 7, piu: 1 }, { id: 8, piu: 2 }], premio: { crediti: 80, oggetto: 'cristallo' } },
      ricerca: { utili: ['cristallo', 'cristallo', 'ricarica'], luogo: 'tra le foglie della Radura' }
    },
    {
      id: 'laboratorio',
      numero: 3,
      nome: 'Il Laboratorio Spento',
      sfondo: 'img/sfondi/il_laboratorio_spento.png',
      lat: 45.40330, lon: 11.87980,
      domanda: 'Domanda di prova. Scrivi la parola «laboratorio».',
      risposte: [
        { h: '2504a9eac9f9f3b30f28a13b3b87b34ba58502903120e8814560ea948ea00acc', iv: 'FGFMFlzfVrrnpGRH', c: 'ln7XpPeacf6agqWQ8E0VWT5n75U7/EtqpZvN' },
        { h: 'f558731e520ee21f15bb861df094769bfb5918c2478de656aba2ecddc8b4aaae', iv: 'mTm6klPEk8b1ITw6', c: 'vD1TxTwZoXUBg+yFszr3rDDif3DeQTjbpCzN' },
        { h: 'a419efd516164914607fe5415f541409e5a01ee145513ce17c62c55b208bfca4', iv: 'ZUCnhDMAipBwpl8p', c: 'vvJ/UrsH4dSqZDoRLgr5Jsv62g2P0GDon9LF' },
        { h: '7377856e65235874aa8a444d9267b42536ec378b6fbffb982f778915ef29109a', iv: 'X+fh7kK/kS1m9LOD', c: 'ODincKX7eiAerhK/7YOXHOxpGRXtTEHcI/Z4' }
      ],
      evento: 'I monitor del vecchio laboratorio si accendono da soli per un istante. Sullo schermo compare il simbolo del Collettivo Statico.',
      indizio: 'Ilde: «Sei davanti al Laboratorio Spento. La risposta è la seconda parola del nome.»',
      diario: { titolo: 'Il Collettivo Statico', testo: 'Il laboratorio in cui lavoravo adesso è vuoto. Alcuni miei colleghi hanno fondato il Collettivo Statico. Loro credono che la Trama riaccesa potrebbe spegnersi di nuovo e travolgere tutti. Per questo vogliono spegnere gli Echi prima che sia troppo tardi. Io non sono d\'accordo con loro. La loro paura però non è stupida e a volte mi tiene sveglia la notte.' },
      selvatici: [{ id: 8, peso: 10 }, { id: 10, peso: 9 }, { id: 15, peso: 6 }, { id: 12, peso: 1 }],
      allenatore: { nome: 'Agente del Collettivo', sprite: 'img/personaggi/agente.png', frase: '«Questo laboratorio appartiene al Silenzio. Vattene!»',
        squadra: [{ id: 8, piu: 1 }, { id: 10, piu: 2 }], premio: { crediti: 100, oggetto: 'riavvio' } },
      ricerca: { utili: ['riavvio', 'ricarica'], luogo: 'tra i cassetti del Laboratorio' }
    },
    {
      id: 'arena',
      numero: 4,
      nome: "L'Arena del Flusso",
      sfondo: 'img/sfondi/larena_del_flusso.png',
      lat: 45.40980, lon: 11.88250,
      domanda: 'Domanda di prova. Quanti archi circondano l\'Arena? Scrivi 4 oppure quattro.',
      risposte: [
        { h: '6109b71432b9c53354b303d17af69d3ad414fa9809eca07fe7c542bf618e90ce', iv: 'Y0HnmKbp23konGU0', c: 'eXxbh7Fg3DWGQkFYPSx5/UA=' },
        { h: '8faeb58e4d6ca42f3b6f63d3d5e8ab4fae0824520e50a7d680b9b39d55f866c5', iv: 'P6+Re5IgzC35nvor', c: 'Eab4+BiypYn4BbvmAKUFBnE=' },
        { h: '522fee1dd93d9df7a14b053fbdcccf1b081e60a6103569de6b812c691f78468f', iv: 'juvJfE9w1Lv/mpsf', c: 'Ay07LgBQcGGxQ8DHwJkzsp0=' },
        { h: '398d0ebfd27698198452d72334f71138e1eb34fcffb024af7797fcbb97d194ed', iv: 'V2WrD2INAkhQDnr/', c: 'nIZrAxniLM8nXWpow8q8kZo=' }
      ],
      evento: "L'acqua scorre in una spirale perfetta. Due allenatori si stanno già sfidando.",
      indizio: 'Ilde: «Conta gli archi intorno all\'Arena. Puoi scrivere il numero in cifre oppure in lettere.»',
      diario: { titolo: 'I Nodi e i Frammenti', testo: 'Il Diapason è la mia invenzione più importante. Il Diapason permette a un Sintonizzatore di parlare con gli Echi. Ho scoperto che i fili della Trama si incrociano in luoghi speciali chiamati Nodi. Ogni Nodo ha un Custode che protegge un Frammento di Chiave. Un Sintonizzatore con tutti i Frammenti potrebbe riaccendere la Trama. Nessuno sa che cosa succederebbe dopo.' },
      selvatici: [{ id: 9, peso: 3 }, { id: 11, peso: 2 }, { id: 16, peso: 2 }],
      allenatore: { nome: "Allenatore dell'Arena", sprite: 'img/personaggi/allenatore.png', frase: '«L\'acqua scorre e io non mi fermo mai. In guardia!»',
        squadra: [{ id: 9, piu: 2 }, { id: 11, piu: 3 }], premio: { crediti: 120, oggetto: 'ricarica_totale' } },
      ricerca: { utili: ['ricarica_totale', 'ricarica'], luogo: "lungo i bordi dell'Arena" }
    }
  ],
  // Il Santuario è la quinta tappa, vicino al contenitore.
  // Le sue coordinate sono cifrate con le quattro risposte e si svelano dopo le quattro tappe.
  santuario: {
    nome: 'Il Santuario',
    sfondo: 'img/sfondi/il_santuario.png',
    coordinate: { iv: 'KwZOrfWzXHds5SLG', dati: 'IfxKzkxGkjA2hEZxRGbZ00GOKynAL83KypybnPBX+uZy6A==' },
    domanda: 'Domanda di prova. Scrivi la parola «cerchio».',
    risposte: [
      { h: 'f87fcf7474792ca60cea408f6892e33fb88cb65a08d8bc696725b0d414797542', iv: '0FtJFGOpZPjq5ppy', c: 'nCK1PID2lQ/9O3riKcW0Jvg2/iWkIMA=' },
      { h: '554feb1f6b2f710e554760d7d0724118a6e6da1f1fb53eaa903e5382ea06872b', iv: 'qXNlEfgIvccOl3e2', c: 'b2fRVoQXMIMFkAh0gtuMvKoxbpKjFC0=' },
      { h: '4fb8960d382713834ed1489dff02bea20adc6c6d6ed08de1cb64a02d8d35fe29', iv: 'mZ6eBgkpAUT78IhJ', c: 'oEO6iiSxqQKHWtE5b4eioUbXIv+Rst0=' }
    ],
    indizio: 'Ilde: «Il Santuario è un grande cerchio. Scrivi proprio questa parola.»',
    evento: 'Il pavimento del Santuario si illumina in un cerchio di luce. Al centro ti aspetta la Custode Vera Lumen.'
  }
};
