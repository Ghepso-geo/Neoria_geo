// Neoria · motore di battaglia e cattura.
// Contiene solo le regole. Le schermate sono in app.js.
(function () {
  'use strict';
  var N = window.NEORIA;

  var PROBABILITA_CATTURA = {
    'Comune':     [0.35, 0.60, 0.85],
    'Non comune': [0.20, 0.40, 0.65],
    'Raro':       [0.10, 0.25, 0.45],
    'Iniziale':   [0.20, 0.40, 0.65],
    'Evoluzione': [0.10, 0.25, 0.45],
    'Speciale':   [0.05, 0.15, 0.30]
  };

  function caso(min, max) { return min + Math.random() * (max - min); }
  function intero(min, max) { return Math.floor(caso(min, max + 1)); }

  // Livello base del Nodo. Vale 5 più 7 per Frammento.
  // Se la squadra è molto più forte, la base diventa il livello medio meno 5.
  N.livelloBase = function (stato) {
    var base = 5 + 7 * stato.frammenti;
    var sq = stato.squadra;
    if (sq.length) {
      var media = sq.reduce(function (a, m) { return a + m.livello; }, 0) / sq.length;
      if (media - 5 > base) base = Math.round(media - 5);
    }
    return Math.min(base, 50);
  };

  function combattente(id, livello, vita, membro) {
    var st = N.statistiche(id, livello);
    return {
      id: id,
      nome: N.eco(id).nome,
      elemento: N.eco(id).elemento,
      livello: livello,
      st: st,
      max: st.vita,
      vita: vita == null ? st.vita : Math.min(vita, st.vita),
      mosse: N.mosse(id, livello).filter(function (m) { return m.appresa; }).map(function (m) { return m.chiave; }),
      usate: {},
      potenziato: false,
      membro: membro || null
    };
  }

  function moltiplicatore(elMossa, elDifensore) {
    var a = N.ELEMENTI[elMossa], d = N.ELEMENTI[elDifensore];
    if (!a || !d || !a.forteContro) return 1;
    if (a.forteContro === elDifensore) return 1.5;
    if (d.forteContro === elMossa) return 0.75;
    return 1;
  }

  // Danno = (Potenza × Attacco / (10 × Difesa) + 2) × Elemento × Variazione.
  function calcolaDanno(att, dif, chiave) {
    var m = N.MOSSE[chiave];
    var attacco = att.st.attacco * (att.potenziato ? 1.3 : 1);
    var molt = moltiplicatore(m.elemento, dif.elemento);
    var danno = Math.round((m.potenza * attacco / (10 * dif.st.difesa) + 2) * molt * caso(0.9, 1.1));
    return { danno: Math.max(1, danno), molt: molt };
  }

  function usaMossa(b, att, dif, chiave, log, chiAttacca) {
    var m = N.MOSSE[chiave];
    var prefisso = chiAttacca === 'nemico' ? (b.tipo === 'selvatico' ? 'Il ' + att.nome + ' selvatico' : att.nome + ' avversario') : att.nome;
    if (m.elemento === 'Supporto') {
      att.usate[chiave] = true;
      b.suoni.push('supporto');
      if (chiave === 'autoriparo') {
        var cura = Math.round(att.max * 0.3);
        att.vita = Math.min(att.max, att.vita + cura);
        log.push(prefisso + ' usa Autoriparo e recupera ' + cura + ' punti vita.');
      } else {
        att.potenziato = true;
        log.push(prefisso + ' usa Sovraccarico. Il suo attacco aumenta.');
      }
      return;
    }
    var r = calcolaDanno(att, dif, chiave);
    dif.vita = Math.max(0, dif.vita - r.danno);
    b.colpito[chiAttacca === 'nemico' ? 'giocatore' : 'nemico'] = true;
    b.suoni.push(r.molt > 1 ? 'super' : 'colpo');
    var nota = r.molt > 1 ? ' È superefficace!' : r.molt < 1 ? ' Non è molto efficace.' : '';
    log.push(prefisso + ' usa ' + m.nome + '.' + nota);
  }

  function sceltaNemico(b) {
    var n = b.nemico, g = b.attivo();
    var disponibili = n.mosse.filter(function (k) { return !(N.MOSSE[k].elemento === 'Supporto' && n.usate[k]); });
    if (disponibili.indexOf('autoriparo') >= 0 && n.vita < n.max * 0.4 && Math.random() < 0.6) return 'autoriparo';
    if (disponibili.indexOf('sovraccarico') >= 0 && b.turno <= 2 && Math.random() < 0.35) return 'sovraccarico';
    var attacchi = disponibili.filter(function (k) { return N.MOSSE[k].potenza > 0; });
    if (Math.random() < 0.25) return attacchi[intero(0, attacchi.length - 1)];
    attacchi.sort(function (a, c) {
      return N.MOSSE[c].potenza * moltiplicatore(N.MOSSE[c].elemento, g.elemento) - N.MOSSE[a].potenza * moltiplicatore(N.MOSSE[a].elemento, g.elemento);
    });
    return attacchi[0];
  }

  // ---------- Esperienza ed evoluzione ----------

  function daiEsperienza(stato, membro, quanti, log) {
    if (membro.livello >= 50) return;
    membro.esp += quanti;
    while (membro.livello < 50 && membro.esp >= N.espPerLivello(membro.livello)) {
      membro.esp -= N.espPerLivello(membro.livello);
      var prima = N.statistiche(membro.id, membro.livello).vita;
      var mossePrima = N.mosse(membro.id, membro.livello).filter(function (m) { return m.appresa; }).length;
      membro.livello++;
      var dopo = N.statistiche(membro.id, membro.livello).vita;
      // Un Eco esausto resta esausto anche se sale di livello.
      if (membro.vita > 0) membro.vita = Math.min(dopo, membro.vita + (dopo - prima));
      log.push(N.eco(membro.id).nome + ' sale al livello ' + membro.livello + '!');
      var nuove = N.mosse(membro.id, membro.livello).filter(function (m) { return m.appresa; });
      if (nuove.length > mossePrima) log.push(N.eco(membro.id).nome + ' impara ' + nuove[nuove.length - 1].dati.nome + '!');
      var e = N.eco(membro.id);
      if (e.evolve && membro.livello >= e.evolve.livello) {
        var vecchio = e.nome;
        var maxPrima = N.statistiche(membro.id, membro.livello).vita;
        membro.id = e.evolve.in;
        var maxDopo = N.statistiche(membro.id, membro.livello).vita;
        if (membro.vita > 0) membro.vita = Math.min(maxDopo, membro.vita + (maxDopo - maxPrima));
        if (stato.visti.indexOf(membro.id) < 0) stato.visti.push(membro.id);
        if (stato.catturati.indexOf(membro.id) < 0) stato.catturati.push(membro.id);
        log.push('Il Nucleo di ' + vecchio + ' si accende di luce. ' + vecchio + ' evolve in ' + N.eco(membro.id).nome + '!');
      }
    }
  }

  N.daiEsperienza = daiEsperienza;

  // ---------- Creazione di una battaglia ----------

  // opzioni.tipo: 'selvatico', 'allenatore', 'simulatore', 'duello'
  // opzioni.nemici: [{ id, livello }]
  // opzioni.squadra: squadra del giocatore da usare al posto di stato.squadra (copia usata nei duelli)
  N.nuovaBattaglia = function (stato, opzioni) {
    var b = {
      tipo: opzioni.tipo,
      titolo: opzioni.titolo || '',
      sprite: opzioni.sprite || null,
      sfondo: opzioni.sfondo,
      ritorno: opzioni.ritorno,
      premio: opzioni.premio || null,
      tappa: opzioni.tappa || null,
      custode: !!opzioni.custode,
      fughe: 0,
      nemici: opzioni.nemici,
      indiceNemico: 0,
      squadra: (opzioni.squadra || stato.squadra).map(function (m) { return combattente(m.id, m.livello, m.vita, m); }),
      indiceAttivo: 0,
      tentativi: 0,
      turno: 0,
      log: [],
      colpito: {},
      suoni: [],
      fine: null,
      cambioObbligato: false,
      risultato: []
    };
    b.nemico = combattente(b.nemici[0].id, b.nemici[0].livello);
    b.attivo = function () { return b.squadra[b.indiceAttivo]; };
    // Il primo Eco in campo è il primo non esausto.
    var primo = b.squadra.findIndex(function (c) { return c.vita > 0; });
    b.indiceAttivo = primo < 0 ? 0 : primo;
    // Gli Echi del Simulatore non contano come visti nell'Archivio.
    if (b.tipo !== 'simulatore' && stato.visti.indexOf(b.nemico.id) < 0) stato.visti.push(b.nemico.id);
    if (b.tipo === 'selvatico') b.log = ['Un ' + b.nemico.nome + ' selvatico appare! Cosa farà ' + b.attivo().nome + '?'];
    else if (b.tipo === 'allenatore') b.log = [b.titolo + ' ti sfida! Manda in campo ' + b.nemico.nome + '.'];
    else if (b.tipo === 'duello') b.log = [b.titolo + ' accetta il Duello di Risonanza e manda in campo ' + b.nemico.nome + '.'];
    else b.log = ['Il Simulatore crea un ' + b.nemico.nome + ' di prova. Serve solo a capire come funzionano le lotte. Non dà esperienza né premi e non costa nulla.'];
    if (opzioni.custode) b.log = [opzioni.frase || (b.titolo + ' ti sfida!'), b.titolo + ' manda in campo ' + b.nemico.nome + '.'];
    return b;
  };

  function sincronizza(b) {
    b.squadra.forEach(function (c) { if (c.membro) c.membro.vita = c.vita; });
  }

  function nemicoKo(stato, b, log) {
    var n = b.nemico;
    sincronizza(b);
    b.suoni.push('ko');
    log.push((b.tipo === 'selvatico' ? 'Il ' + n.nome + ' selvatico' : n.nome) + ' è esausto.');
    var base = n.livello * 4;
    if (b.tipo === 'allenatore') base = Math.round(base * 1.5);
    var attivo = b.attivo();
    if (b.tipo === 'simulatore') {
      log.push('Nel Simulatore non si guadagna esperienza.');
    } else if (b.tipo === 'duello') {
      // Nei duelli non si guadagna esperienza.
    } else {
      daiEsperienza(stato, attivo.membro, base, b.risultato);
      log.push(attivo.nome + ' guadagna ' + base + ' punti esperienza.');
      stato.squadra.forEach(function (m) {
        if (m !== attivo.membro && m.vita > 0) daiEsperienza(stato, m, Math.round(base / 2), b.risultato);
      });
      ricostruisciSquadra(b);
    }
    if ((b.tipo === 'allenatore' || b.tipo === 'duello') && b.indiceNemico < b.nemici.length - 1) {
      b.indiceNemico++;
      var prossimo = b.nemici[b.indiceNemico];
      b.nemico = combattente(prossimo.id, prossimo.livello);
      if (stato.visti.indexOf(b.nemico.id) < 0) stato.visti.push(b.nemico.id);
      log.push(b.titolo + ' manda in campo ' + b.nemico.nome + '.');
      return;
    }
    b.fine = 'vittoria';
    if (b.tipo === 'allenatore' && b.premio) {
      stato.crediti += b.premio.crediti;
      b.risultato.unshift('Ricevi ' + b.premio.crediti + ' crediti.');
      if (b.premio.oggetto) {
        stato.zaino[b.premio.oggetto] = (stato.zaino[b.premio.oggetto] || 0) + 1;
        b.risultato.unshift('Ricevi ' + N.OGGETTI[b.premio.oggetto].nome + '.');
      }
    }
  }

  // Dopo un livello o un'evoluzione le statistiche cambiano.
  function ricostruisciSquadra(b) {
    b.squadra = b.squadra.map(function (c) {
      var nuovo = combattente(c.membro.id, c.membro.livello, c.membro.vita, c.membro);
      nuovo.usate = c.usate;
      nuovo.potenziato = c.potenziato;
      return nuovo;
    });
  }

  function giocatoreKo(b, log) {
    var a = b.attivo();
    b.suoni.push('ko');
    log.push(a.nome + ' è esausto.');
    var vivi = b.squadra.filter(function (c) { return c.vita > 0; });
    if (vivi.length) {
      b.cambioObbligato = true;
      log.push('Scegli un altro Eco da mandare in campo.');
    } else {
      b.fine = b.tipo === 'simulatore' ? 'fine-simulazione' : b.tipo === 'duello' ? 'sconfitta-duello' : 'sconfitta';
    }
  }

  // Probabilità di fuga. Dipende dalla velocità e dal livello dei due Echi.
  // Ogni tentativo fallito rende il successivo un po' più facile.
  N.probabilitaFuga = function (b) {
    if (b.tipo === 'simulatore' || b.tipo === 'duello') return 1;
    var g = b.attivo(), n = b.nemico;
    var p = 0.35 + 0.4 * (g.st.velocita / n.st.velocita);
    p -= Math.max(0, n.livello - g.livello) * 0.08;
    p += b.fughe * 0.15;
    return Math.max(0.15, Math.min(0.95, p));
  };

  // ---------- Il turno ----------

  // azione: { tipo: 'mossa', chiave } | { tipo: 'cambia', indice } | { tipo: 'oggetto', chiave, indice }
  //         | { tipo: 'cristallo' } | { tipo: 'fuga' }
  N.turno = function (stato, b, azione) {
    if (b.fine) return;
    var log = [];
    b.colpito = {};
    b.suoni = [];
    b.turno++;

    if (b.cambioObbligato) {
      if (azione.tipo !== 'cambia') return;
      b.indiceAttivo = azione.indice;
      b.cambioObbligato = false;
      b.log = ['Vai, ' + b.attivo().nome + '!'];
      sincronizza(b);
      return;
    }

    var nemicoAgisce = true;

    if (azione.tipo === 'fuga') {
      var esito = Math.random() < N.probabilitaFuga(b);
      if (esito) {
        log.push(b.tipo === 'simulatore' ? 'Spegni il Simulatore.' : b.tipo === 'duello' ? 'Ti arrendi e saluti il tuo avversario.' : 'Ti allontani senza voltarti.');
        b.fine = b.tipo === 'duello' ? 'resa' : 'fuga';
        b.suoni.push('fuga');
        b.log = log; sincronizza(b); return;
      }
      b.fughe++;
      log.push('Provi a fuggire ma ' + b.nemico.nome + ' ti taglia la strada!');
    }

    if (azione.tipo === 'cambia') {
      log.push(b.attivo().nome + ' rientra. Vai, ' + b.squadra[azione.indice].nome + '!');
      b.indiceAttivo = azione.indice;
    }

    if (azione.tipo === 'oggetto') {
      var bersaglio = b.squadra[azione.indice];
      stato.zaino[azione.chiave]--;
      if (azione.chiave === 'ricarica') {
        var c1 = Math.min(bersaglio.max - bersaglio.vita, Math.round(bersaglio.max / 2));
        bersaglio.vita += c1;
        log.push('Usi una Ricarica. ' + bersaglio.nome + ' recupera ' + c1 + ' punti vita.');
      } else if (azione.chiave === 'ricarica_totale') {
        log.push('Usi una Ricarica totale. ' + bersaglio.nome + ' torna in piena forma.');
        bersaglio.vita = bersaglio.max;
      } else if (azione.chiave === 'riavvio') {
        bersaglio.vita = Math.round(bersaglio.max / 2);
        log.push('Usi un Riavvio. ' + bersaglio.nome + ' torna in gioco.');
      }
    }

    if (azione.tipo === 'cristallo') {
      stato.zaino.cristallo--;
      b.tentativi++;
      var n = b.nemico;
      var tab = PROBABILITA_CATTURA[N.eco(n.id).rarita] || PROBABILITA_CATTURA['Comune'];
      var p = n.vita / n.max < 0.2 ? tab[2] : n.vita / n.max < 0.5 ? tab[1] : tab[0];
      log.push('Lanci un Cristallo di Sintonia...');
      b.suoni.push('cristallo');
      if (Math.random() < p) {
        log.push('Il Cristallo brilla. ' + n.nome + ' è in sintonia con te!');
        b.suoni.push('cattura');
        var membro = { id: n.id, livello: n.livello, esp: 0, vita: n.vita };
        if (stato.squadra.length < 4) { stato.squadra.push(membro); b.risultato.push(n.nome + ' entra nella tua squadra.'); }
        else { stato.archivio.push(membro); b.risultato.push('La squadra è piena. ' + n.nome + ' va nel deposito dell\'Archivio.'); }
        if (stato.catturati.indexOf(n.id) < 0) stato.catturati.push(n.id);
        b.fine = 'cattura';
        b.log = log; sincronizza(b); return;
      }
      if (b.tentativi >= 3) {
        log.push('Il Cristallo si spegne. ' + n.nome + ' si dissolve tra i pixel e fugge.');
        b.fine = 'fuggito';
        b.log = log; sincronizza(b); return;
      }
      log.push('Il Cristallo si spegne. Tentativo ' + b.tentativi + ' di 3.');
      b.suoni.push('errore');
    }

    var g = b.attivo();
    var n2 = b.nemico;
    var mossaNemico = sceltaNemico(b);

    if (azione.tipo === 'mossa') {
      var primoGiocatore = g.st.velocita >= n2.st.velocita;
      if (primoGiocatore) {
        usaMossa(b, g, n2, azione.chiave, log, 'giocatore');
        if (n2.vita <= 0) { nemicoKo(stato, b, log); nemicoAgisce = false; }
        else { usaMossa(b, n2, g, mossaNemico, log, 'nemico'); if (g.vita <= 0) giocatoreKo(b, log); }
      } else {
        usaMossa(b, n2, g, mossaNemico, log, 'nemico');
        if (g.vita <= 0) giocatoreKo(b, log);
        else { usaMossa(b, g, n2, azione.chiave, log, 'giocatore'); if (n2.vita <= 0) nemicoKo(stato, b, log); }
      }
    } else if (nemicoAgisce) {
      g = b.attivo();
      if (g.vita > 0) {
        usaMossa(b, n2, g, mossaNemico, log, 'nemico');
        if (g.vita <= 0) giocatoreKo(b, log);
      }
    }

    b.log = log;
    sincronizza(b);
  };
})();
