// Dati del Nodo 01 · Il Nodo del Silenzio.
// VERSIONE DI PROVA. Coordinate, domande e risposte sono finte.
// Risposte di prova: varco, radura, laboratorio, arena.
// Le risposte vere si salvano solo come impronta (hash), mai in chiaro.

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
    frase: 'Vera Lumen: «Hai trovato le quattro chiavi, Sintonizzatore. Ora dimostrami che gli Echi si fidano di te.»',
    squadra: [{ id: 11, piu: 4 }, { id: 10, piu: 4 }, { id: 12, piu: 5 }],
    premio: { crediti: 200, oggetto: 'modulo' },
    premioRivincita: { crediti: 60 }
  },
  // Coordinate del contenitore cifrate con le quattro risposte. VERSIONE DI PROVA.
  finale: { iv: 'lMGz6wT1mhxkffcA', dati: 'HYZQcnirpKqGumaMsSxE1AIWCaAy9EWvWNKhzLhKMyQT7Q==' },
  // Parola di Risonanza scritta dentro il coperchio del contenitore, salvata come impronta.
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
      hash: 'c2108c134112a78cf7f58b769155791c6d9b0989deca564c1bdf0a656ff1262b',
      evento: 'Ilde Vanta ti aspetta accanto al Varco. «Il Collettivo Statico è già qui. Prendi questi Cristalli di Sintonia, ti serviranno per legarti ai nuovi Echi.»',
      premioSblocco: { cristallo: 5 },
      selvatici: [{ id: 7, peso: 1 }, { id: 8, peso: 1 }],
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
      hash: '0f6958eb6248d71a1a561d712be92661a0f69c21b33f203b48bac0bbf0da60e5',
      evento: "L'erba crepita di elettricità statica. Qualcosa ronza tra le siepi.",
      selvatici: [{ id: 7, peso: 3 }, { id: 8, peso: 2 }],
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
      hash: '2504a9eac9f9f3b30f28a13b3b87b34ba58502903120e8814560ea948ea00acc',
      evento: 'I monitor del vecchio laboratorio si accendono da soli per un istante. Sullo schermo compare il simbolo del Collettivo Statico.',
      selvatici: [{ id: 8, peso: 10 }, { id: 10, peso: 9 }, { id: 12, peso: 1 }],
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
      domanda: 'Domanda di prova. Scrivi la parola «arena».',
      hash: '60e038cf4459cb4bd2cd911eb65bbfec5c6d2bad07283d303e7c60739be7a49a',
      evento: "L'acqua scorre in una spirale perfetta. Due allenatori si stanno già sfidando.",
      selvatici: [{ id: 9, peso: 3 }, { id: 11, peso: 2 }],
      allenatore: { nome: "Allenatore dell'Arena", sprite: 'img/personaggi/allenatore.png', frase: '«L\'acqua scorre e io non mi fermo mai. In guardia!»',
        squadra: [{ id: 9, piu: 2 }, { id: 11, piu: 3 }], premio: { crediti: 120, oggetto: 'ricarica_totale' } },
      ricerca: { utili: ['ricarica_totale', 'ricarica'], luogo: "lungo i bordi dell'Arena" }
    }
  ],
  santuario: {
    nome: 'Il Santuario',
    sfondo: 'img/sfondi/il_santuario.png'
  }
};
