// Neoria · motore di gioco, primo blocco.
// Schermate: inizio, introduzione, Avamposto, tappe, Santuario, squadra, zaino, Archivio.
(function () {
  'use strict';

  var N = window.NEORIA;
  var CHIAVE_SALVATAGGIO = 'neoria.salvataggio.v1';
  var app = document.getElementById('app');

  var OGGETTI = {
    cristallo:       { nome: 'Cristallo di Sintonia', icona: 'img/icone/cristallo.png',       testo: 'Tenta la cattura di un Eco selvatico.', prezzo: 20 },
    ricarica:        { nome: 'Ricarica',              icona: 'img/icone/ricarica.png',        testo: 'Recupera metà dei punti vita di un Eco.', prezzo: 15 },
    ricarica_totale: { nome: 'Ricarica totale',       icona: 'img/icone/ricarica_totale.png', testo: 'Recupera tutti i punti vita di un Eco.', prezzo: null },
    riavvio:         { nome: 'Riavvio',               icona: 'img/icone/riavvio.png',         testo: 'Rimette in gioco un Eco esausto con metà dei punti vita.', prezzo: 40 },
    modulo:          { nome: 'Modulo di potenza',     icona: 'img/icone/modulo.png',          testo: 'Fa salire subito di un livello un Eco.', prezzo: null }
  };

  // ---------- Salvataggio ----------

  var stato = carica();

  function nuovoStato(nodo) {
    return {
      v: 1,
      nodo: nodo,
      crediti: 120,
      frammenti: 0,
      squadra: [],
      archivio: [],
      visti: [],
      catturati: [],
      zaino: { cristallo: 0, ricarica: 2, ricarica_totale: 0, riavvio: 0, modulo: 0 },
      tappe: {},
      introFatta: false
    };
  }

  function carica() {
    try {
      var testo = localStorage.getItem(CHIAVE_SALVATAGGIO);
      return testo ? JSON.parse(testo) : null;
    } catch (e) { return null; }
  }

  function salva() {
    try { localStorage.setItem(CHIAVE_SALVATAGGIO, JSON.stringify(stato)); } catch (e) { /* memoria non disponibile */ }
  }

  function nodo() { return N.NODI[stato ? stato.nodo : '01']; }
  function infoTappa(id) { return stato.tappe[id] || (stato.tappe[id] = { aperta: false, cercato: false, allenatore: false }); }
  function tappeAperte() { return nodo().tappe.filter(function (t) { return infoTappa(t.id).aperta; }).length; }

  // ---------- Utilità ----------

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function normalizza(testo) {
    return testo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function sha256(testo) {
    var dati = new TextEncoder().encode(testo);
    return crypto.subtle.digest('SHA-256', dati).then(function (buf) {
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }

  var timerAvviso;
  function avviso(testo) {
    var el = document.getElementById('avviso');
    el.textContent = testo;
    el.classList.add('visibile');
    clearTimeout(timerAvviso);
    timerAvviso = setTimeout(function () { el.classList.remove('visibile'); }, 2800);
  }

  function finestra(html) {
    chiudiFinestra();
    var velo = document.createElement('div');
    velo.className = 'velo';
    velo.id = 'velo';
    velo.innerHTML = '<div class="finestra">' + html + '</div>';
    document.body.appendChild(velo);
  }
  function chiudiFinestra() {
    var v = document.getElementById('velo');
    if (v) v.remove();
  }

  function copia(testo) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(testo).then(function () { avviso('Coordinate copiate.'); }, function () { avviso(testo); });
    } else {
      var t = document.createElement('textarea');
      t.value = testo; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); avviso('Coordinate copiate.'); } catch (e) { avviso(testo); }
      t.remove();
    }
  }

  function vai(percorso) {
    if (location.hash === '#/' + percorso) mostra();
    else location.hash = '#/' + percorso;
  }

  function barra(percentuale, colore) {
    return '<span class="barra"><span style="width:' + Math.max(0, Math.min(100, percentuale)) + '%;background:' + colore + '"></span></span>';
  }
  function coloreVita(p) { return p > 50 ? 'var(--verde)' : p > 20 ? 'var(--giallo)' : 'var(--arancio)'; }

  function aggiungiEco(id, livello) {
    var st = N.statistiche(id, livello);
    var membro = { id: id, livello: livello, esp: 0, vita: st.vita };
    if (stato.squadra.length < 4) stato.squadra.push(membro); else stato.archivio.push(membro);
    if (stato.visti.indexOf(id) < 0) stato.visti.push(id);
    if (stato.catturati.indexOf(id) < 0) stato.catturati.push(id);
  }

  // ---------- Schermata iniziale ----------

  function schermataInizio() {
    var haPartita = !!(stato && stato.introFatta);
    return '' +
      '<div class="colonna centro" style="align-items:center;gap:18px;padding-top:36px">' +
        '<img src="img/icone/nodo01.png" alt="" width="96" height="96">' +
        '<img src="img/icone/logo.png" alt="Neoria" width="288" height="80">' +
        '<p class="tenue" style="font-size:24px">La Trama si è spenta.<br>Gli Echi no.</p>' +
      '</div>' +
      '<div class="colonna">' +
        '<label for="codice" class="etichetta">CODICE DEL NODO</label>' +
        '<input id="codice" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="NEO-01-XXXX">' +
        '<span id="msg-codice" class="errore" style="min-height:22px"></span>' +
      '</div>' +
      '<div class="colonna" style="gap:12px">' +
        '<button class="primario" data-azione="nuova">Nuova partita</button>' +
        (haPartita ? '<button class="contorno pixel" style="font-size:11px" data-azione="continua">Continua</button>' : '') +
        '<div class="griglia-2">' +
          '<button style="min-height:60px" data-azione="presto" data-testo="Il Codice Sintonizzatore arriverà con il Santuario.">Carica codice Sintonizzatore</button>' +
          '<button style="min-height:60px" data-azione="presto" data-testo="I Duelli di Risonanza arriveranno in un prossimo aggiornamento.">Duelli di Risonanza</button>' +
        '</div>' +
      '</div>' +
      '<div class="spazio"></div>' +
      '<div class="riga" style="justify-content:center;gap:18px;align-items:flex-end">' +
        [1, 2, 3].map(function (id) { return '<img src="' + N.sprite(id) + '" alt="' + N.eco(id).nome + '" width="80" height="80">'; }).join('') +
      '</div>' +
      '<p class="tenue centro" style="font-size:18px">Nessun GPS · Nessuna registrazione · Gratis</p>';
  }

  function trovaNodo(codice) {
    var c = normalizza(codice).toUpperCase();
    for (var k in N.NODI) {
      if (N.NODI[k].codici.indexOf(c) >= 0) return k;
    }
    return null;
  }

  function nuovaPartita() {
    var input = document.getElementById('codice');
    var msg = document.getElementById('msg-codice');
    var k = trovaNodo(input.value);
    if (!k) { msg.textContent = 'Codice non valido. Lo trovi nella pagina della cache.'; return; }
    if (stato && stato.introFatta) {
      finestra(
        '<span class="titolo" style="color:var(--arancio)">Attenzione</span>' +
        '<p>Una nuova partita cancella la squadra e le tappe già aperte su questo telefono.</p>' +
        '<button class="primario" data-azione="conferma-nuova" data-nodo="' + k + '">Ricomincia da capo</button>' +
        '<button class="contorno" data-azione="chiudi">Annulla</button>');
      return;
    }
    avviaPartita(k);
  }

  function avviaPartita(k) {
    stato = nuovoStato(k);
    salva();
    passoIntro = 0;
    sceltaIniziale = 0;
    vai('intro');
  }

  // ---------- Introduzione ----------

  var passoIntro = 0;
  var sceltaIniziale = 0;

  var LORE = [
    { titolo: 'Anno 2187', testo: 'La Trama collegava ogni città, ogni macchina e ogni persona del pianeta.',
      img: ['<img src="img/icone/nodo01.png" alt="" width="152" height="152">'] },
    { titolo: 'Il Grande Silenzio', testo: 'Un giorno la Trama si spense. I suoi dati non scomparvero. Presero forma e diventarono creature vive, gli Echi.',
      img: [1, 2, 3].map(function (id) { return '<img class="sagoma" src="' + N.sprite(id) + '" alt="" width="88" height="88">'; }) },
    { titolo: 'Il Diapason', testo: 'Ilde: «Sono Ilde Vanta e studio gli Echi. Tu sei un Sintonizzatore. Il tuo telefono è un Diapason e ti permette di parlare con loro.»',
      img: ['<img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="152" height="152">'] },
    { titolo: 'I Nodi', testo: 'In ogni Nodo un Custode protegge un Frammento di Chiave. Il Collettivo Statico vuole spegnere gli Echi prima di te.',
      img: ['<img src="img/personaggi/agente.png" alt="" width="112" height="112">', '<img src="img/icone/frammento.png" alt="" width="64" height="64">', '<img src="img/personaggi/vera.png" alt="" width="112" height="112">'] }
  ];

  function puntiIntro() {
    var h = '<div class="punti">';
    for (var i = 0; i < 7; i++) h += '<span class="' + (i === passoIntro ? 'ora' : i < passoIntro ? 'fatto' : '') + '"></span>';
    return h + '</div>';
  }

  function schermataIntro() {
    var testa = '<div class="riga" style="min-height:44px">' + puntiIntro() + '<span class="spazio"></span>' +
      (passoIntro < 4 ? '<button class="link" data-azione="intro-salta">Salta l\'introduzione</button>' : '') + '</div>';

    if (passoIntro < 4) {
      var l = LORE[passoIntro];
      return testa +
        '<div class="colonna centro spazio" style="align-items:center;justify-content:center;gap:22px">' +
          '<div class="riga" style="justify-content:center;align-items:flex-end;min-height:160px">' + l.img.join('') + '</div>' +
          '<span class="titolo" style="color:var(--ciano)">' + l.titolo + '</span>' +
          '<p style="font-size:25px">' + esc(l.testo) + '</p>' +
        '</div>' +
        '<button class="primario" data-azione="intro-avanti">Avanti</button>';
    }

    var e = N.eco(sceltaIniziale + 1);
    var el = N.ELEMENTI[e.elemento];
    var evo = N.eco(e.evolve.in);

    if (passoIntro === 4) {
      return testa +
        '<div class="colonna" style="gap:6px"><span class="titolo" style="font-size:13px">Scegli il tuo primo Eco</span>' +
        '<span class="tenue">Ilde: «Tre Echi rispondono al tuo Diapason. Solo uno si legherà a te.»</span></div>' +
        '<div class="griglia-3">' + [1, 2, 3].map(function (id, i) {
          var x = N.eco(id);
          return '<button class="scheda-eco' + (i === sceltaIniziale ? ' scelta' : '') + '" data-azione="intro-scegli" data-i="' + i + '" aria-label="' + x.nome + '">' +
            '<img src="' + N.sprite(id) + '" alt="" width="80" height="80"><span style="font-size:20px">' + x.nome + '</span>' +
            '<img src="' + N.ELEMENTI[x.elemento].icona + '" alt="' + x.elemento + '" width="16" height="16"></button>';
        }).join('') + '</div>' +
        '<div class="box colonna spazio" style="gap:10px">' +
          '<div class="riga"><img src="' + N.sprite(e.id) + '" alt="" width="104" height="104">' +
          '<div class="colonna" style="gap:4px"><span class="pixel" style="font-size:13px">' + e.nome + '</span>' +
          '<span style="color:' + el.colore + '">' + e.elemento + ' · ' + e.profilo + '</span>' +
          '<span class="tenue" style="font-size:18px">Forte contro ' + el.forteContro + '</span></div></div>' +
          '<p>' + esc(e.descrizione) + '</p>' +
          '<p class="tenue" style="font-size:19px">Al livello ' + e.evolve.livello + ' evolve in ' + evo.nome + '.</p>' +
        '</div>' +
        '<button class="primario" data-azione="intro-conferma">Scegli ' + e.nome + '</button>';
    }

    if (passoIntro === 5) {
      return testa +
        '<div class="colonna centro spazio" style="align-items:center;justify-content:center;gap:20px">' +
          '<img src="' + N.sprite(e.id) + '" alt="' + e.nome + '" width="176" height="176">' +
          '<span class="titolo" style="color:var(--verde)">' + e.nome + ' è in sintonia con te!</span>' +
          '<p style="font-size:24px">Il Nucleo di ' + e.nome + ' brilla più forte. Da oggi siete una squadra.</p>' +
        '</div>' +
        '<button class="primario" data-azione="intro-avanti">Avanti</button>';
    }

    return testa + schermataGuida(true);
  }

  function schermataGuida(daIntro) {
    var passi = [
      'Raggiungi le tappe del Nodo. Ogni tappa ha le coordinate e un link a Google Maps.',
      'Sul posto rispondi alla domanda. La risposta si trova solo guardandosi intorno e apre la tappa per sempre.',
      'Nelle tappe aperte cattura Echi, sfida gli allenatori e trova oggetti. Puoi farlo anche da casa.',
      'Con quattro tappe aperte entra nel Santuario. Batti la Custode e ricevi le coordinate del contenitore.'
    ];
    return '' +
      (daIntro ? '' : '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button></div>') +
      '<span class="titolo" style="font-size:13px">Come si gioca</span>' +
      '<div class="colonna" style="gap:10px">' +
        passi.map(function (p, i) {
          return '<div class="box riga" style="align-items:flex-start;padding:10px 12px"><span class="pixel" style="font-size:12px;color:var(--ciano);padding-top:2px">' + (i + 1) + '</span><span>' + p + '</span></div>';
        }).join('') +
        '<div class="riga" style="align-items:flex-start;border:2px solid var(--verde);border-radius:6px;padding:10px 12px"><img src="img/icone/frammento.png" alt="" width="28" height="28"><span>Alla fine ricevi il Codice Sintonizzatore. Conservalo per portare la squadra in ogni altro Nodo.</span></div>' +
      '</div>' +
      '<span class="tenue" style="font-size:19px">Attento alle sconfitte. Ogni sconfitta ti costa il 10% dei crediti e ti riporta all\'Avamposto. Rileggi queste istruzioni quando vuoi dal pulsante Guida dell\'Avamposto.</span>' +
      '<div class="spazio"></div>' +
      '<button class="primario" data-azione="vai" data-dove="avamposto">Vai all\'Avamposto</button>';
  }

  // ---------- Avamposto ----------

  function messaggioIlde() {
    var n = tappeAperte();
    if (n === 0) return 'Raggiungi il Varco e rispondi alla prima domanda. Gli Echi ti stanno aspettando.';
    if (n < 4) return 'Ottimo lavoro. Ti mancano ' + (4 - n) + ' tappe per aprire il Santuario.';
    return 'Le quattro chiavi risuonano. Il Santuario ti aspetta.';
  }

  function schermataAvamposto() {
    var nd = nodo();
    var aperte = tappeAperte();
    var primo = stato.squadra[0];
    var stPrimo = N.statistiche(primo.id, primo.livello);
    var pVita = Math.round(primo.vita / stPrimo.vita * 100);

    var tappe = nd.tappe.map(function (t) {
      var info = infoTappa(t.id);
      var stato_ = info.aperta ? 'Aperta' + (info.allenatore ? ' · allenatore battuto' : '') : 'Bloccata · domanda sul posto';
      return '<button class="tappa' + (info.aperta ? ' aperta' : '') + '" data-azione="vai" data-dove="tappa/' + t.id + '">' +
        '<span class="num">' + t.numero + '</span>' +
        '<span class="testi"><span class="nome">' + esc(t.nome) + '</span><span class="stato">' + stato_ + '</span></span>' +
        (info.aperta ? '<span style="font-size:26px;color:var(--ciano)">›</span>' :
          '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="#b8f6ff" stroke-width="2"><rect x="4" y="9" width="12" height="9" rx="1"></rect><path d="M7 9V6a3 3 0 0 1 6 0v3"></path></svg>') +
        '</button>';
    }).join('');

    var pronto = aperte === nd.tappe.length;
    tappe += '<button class="tappa ' + (pronto ? 'santuario-pronto' : 'chiusa-santuario') + '" data-azione="' + (pronto ? 'vai' : 'santuario-chiuso') + '" data-dove="santuario">' +
      '<span class="num" style="color:' + (pronto ? 'var(--magenta)' : 'inherit') + '">5</span>' +
      '<span class="testi"><span class="nome">' + nd.santuario.nome + '</span><span class="stato">' + (pronto ? 'Le quattro chiavi lo hanno aperto' : 'Si apre con quattro chiavi') + '</span></span></button>';

    return '' +
      '<div class="riga" style="justify-content:space-between">' +
        '<div class="colonna" style="gap:6px"><span class="etichetta">NODO ' + nd.numero + (nd.prova ? ' · PROVA' : '') + '</span><span class="pixel" style="font-size:13px">' + esc(nd.nome) + '</span></div>' +
        '<div class="colonna" style="align-items:flex-end;gap:2px;font-size:20px">' +
          '<span class="riga" style="gap:4px;white-space:nowrap"><img src="img/icone/frammento.png" alt="" width="24" height="24">' + stato.frammenti + ' Frammenti</span>' +
          '<span style="color:var(--giallo)">' + stato.crediti + ' crediti</span>' +
        '</div>' +
      '</div>' +
      '<div class="box riga" style="padding:10px 12px">' +
        '<img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="56" height="56" style="flex-shrink:0">' +
        '<p style="font-size:20px;flex-grow:1">Ilde: «' + messaggioIlde() + '»</p>' +
        '<button class="contorno" style="min-height:44px;font-size:20px;flex-shrink:0" data-azione="vai" data-dove="guida">Guida</button>' +
      '</div>' +
      '<span class="etichetta">LE TAPPE · ' + aperte + ' SU ' + nd.tappe.length + ' APERTE</span>' +
      '<div class="colonna" style="gap:10px">' + tappe + '</div>' +
      '<div class="spazio"></div>' +
      '<div class="box riga" style="padding:8px 12px;gap:10px">' +
        '<img src="' + N.sprite(primo.id) + '" alt="" width="48" height="48">' +
        '<span class="colonna" style="flex-grow:1;gap:4px"><span style="font-size:22px">' + N.eco(primo.id).nome + ' · Lv ' + primo.livello + '</span>' + barra(pVita, coloreVita(pVita)) + '</span>' +
        '<span class="tenue" style="font-size:18px">' + stato.squadra.length + '/4 in squadra</span>' +
      '</div>' +
      '<div class="griglia-3">' +
        '<button data-azione="vai" data-dove="squadra">Squadra</button>' +
        '<button data-azione="vai" data-dove="zaino">Zaino</button>' +
        '<button data-azione="vai" data-dove="archivio">Archivio</button>' +
        '<button data-azione="ricalibra">Ricalibra</button>' +
        '<button class="oro" data-azione="presto" data-testo="Il Negozio aprirà nel prossimo aggiornamento.">Negozio</button>' +
        '<button class="contorno" data-azione="presto" data-testo="Il Simulatore arriverà con le battaglie, nel prossimo aggiornamento.">Simulatore</button>' +
      '</div>';
  }

  function ricalibra() {
    stato.squadra.forEach(function (m) { m.vita = N.statistiche(m.id, m.livello).vita; });
    salva();
    mostra();
    avviso('La squadra è ricalibrata. Tutti gli Echi hanno i punti vita al massimo.');
  }

  // ---------- Tappa ----------

  function schermataTappa(id) {
    var t = nodo().tappe.find(function (x) { return x.id === id; });
    if (!t) { vai('avamposto'); return ''; }
    var info = infoTappa(id);
    var coord = t.lat.toFixed(5) + ', ' + t.lon.toFixed(5);
    var maps = 'https://www.google.com/maps/search/?api=1&query=' + t.lat + ',' + t.lon;

    var corpo;
    if (!info.aperta) {
      corpo = '' +
        '<div class="box colonna" style="gap:10px;border:2px solid var(--viola)">' +
          '<span class="etichetta">DOMANDA SUL POSTO</span>' +
          '<p style="font-size:23px">' + esc(t.domanda) + '</p>' +
          '<input id="risposta" type="text" autocomplete="off" spellcheck="false" placeholder="La tua risposta">' +
          '<span id="msg-risposta" class="errore" style="min-height:22px"></span>' +
          '<button class="primario" data-azione="sblocca" data-tappa="' + t.id + '">Sblocca</button>' +
        '</div>';
    } else {
      corpo = '' +
        '<div class="box"><p>' + esc(t.evento) + '</p></div>' +
        '<div class="colonna" style="gap:10px">' +
          '<button class="contorno" style="min-height:56px" data-azione="presto" data-testo="Gli incontri con gli Echi selvatici arriveranno nel prossimo aggiornamento.">Esplora · incontra un Eco selvatico</button>' +
          '<button style="min-height:56px;border-color:var(--rosso)" data-azione="presto" data-testo="Le sfide con gli allenatori arriveranno nel prossimo aggiornamento.">Sfida · ' + esc(t.allenatore.nome) + '</button>' +
          '<button style="min-height:56px" data-azione="cerca" data-tappa="' + t.id + '"' + (info.cercato ? ' disabled' : '') + '>' + (info.cercato ? 'Cerca · già esplorata' : 'Cerca · trova un oggetto') + '</button>' +
        '</div>';
    }

    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="etichetta">TAPPA ' + t.numero + '</span></div>' +
      '<div class="banner" style="background-image:url(\'' + t.sfondo + '\')"><div class="nome-tappa pixel" style="font-size:13px">' + esc(t.nome) + '</div></div>' +
      '<div class="box colonna" style="gap:8px">' +
        '<span class="etichetta">COORDINATE' + (nodo().prova ? ' DI PROVA' : '') + '</span>' +
        '<span style="font-size:26px;letter-spacing:1px">' + coord + '</span>' +
        '<a class="bottone" style="background:var(--ciano);color:var(--nero);border:0" href="' + maps + '" target="_blank" rel="noopener">Apri in Google Maps</a>' +
        '<button class="contorno" data-azione="copia" data-testo="' + coord + '">Copia le coordinate</button>' +
      '</div>' +
      corpo;
  }

  function sblocca(id) {
    var t = nodo().tappe.find(function (x) { return x.id === id; });
    var input = document.getElementById('risposta');
    var msg = document.getElementById('msg-risposta');
    var r = normalizza(input.value);
    if (!r) { msg.textContent = 'Scrivi una risposta.'; return; }
    if (!(window.crypto && crypto.subtle)) { msg.textContent = 'Il browser non riesce a verificare la risposta. Apri il gioco dal link ufficiale.'; return; }
    sha256(nodo().sale + r).then(function (h) {
      if (h !== t.hash) {
        msg.textContent = 'Il Diapason non risuona. Osserva meglio il luogo e riprova.';
        input.select();
        return;
      }
      var info = infoTappa(id);
      info.aperta = true;
      info.risposta = r;
      var premio = '';
      if (t.premioSblocco) {
        for (var k in t.premioSblocco) {
          stato.zaino[k] = (stato.zaino[k] || 0) + t.premioSblocco[k];
          premio += '<p class="successo">Ricevi ' + t.premioSblocco[k] + ' × ' + OGGETTI[k].nome + '.</p>';
        }
      }
      salva();
      mostra();
      finestra(
        '<img src="img/icone/frammento.png" alt="" width="64" height="64">' +
        '<span class="titolo" style="color:var(--verde)">Tappa sbloccata!</span>' +
        '<p>' + esc(t.evento) + '</p>' + premio +
        '<button class="primario" data-azione="chiudi">Continua</button>');
    });
  }

  function cerca(id) {
    var t = nodo().tappe.find(function (x) { return x.id === id; });
    var info = infoTappa(id);
    if (info.cercato) return;
    info.cercato = true;
    stato.zaino[t.ricerca.oggetto] = (stato.zaino[t.ricerca.oggetto] || 0) + t.ricerca.quantita;
    salva();
    mostra();
    var o = OGGETTI[t.ricerca.oggetto];
    finestra(
      '<img src="' + o.icona + '" alt="" width="64" height="64">' +
      '<span class="titolo" style="color:var(--verde)">Oggetto trovato!</span>' +
      '<p>' + esc(t.ricerca.testo) + '</p>' +
      '<button class="primario" data-azione="chiudi">Metti nello zaino</button>');
  }

  // ---------- Santuario ----------

  function schermataSantuario() {
    var nd = nodo();
    if (tappeAperte() < nd.tappe.length) { vai('avamposto'); return ''; }
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="etichetta">TAPPA 5</span></div>' +
      '<div class="banner" style="background-image:url(\'' + nd.santuario.sfondo + '\')"><div class="nome-tappa pixel" style="font-size:13px;border-color:var(--magenta)">' + nd.santuario.nome + '</div></div>' +
      '<div class="box riga" style="align-items:flex-start">' +
        '<img src="' + nd.custode.sprite + '" alt="' + nd.custode.nome + '" width="96" height="96">' +
        '<p>' + nd.custode.nome + ': «Hai trovato le quattro chiavi, Sintonizzatore. Dimostrami che gli Echi si fidano di te.»</p>' +
      '</div>' +
      '<button class="primario" style="background:var(--magenta)" data-azione="presto" data-testo="La battaglia con la Custode arriverà in un prossimo aggiornamento.">Sfida ' + nd.custode.nome + '</button>' +
      '<p class="tenue">La battaglia con la Custode e le coordinate del contenitore arriveranno in un prossimo aggiornamento dell\'app.</p>';
  }

  // ---------- Squadra ----------

  var selSquadra = 0;

  function schermataSquadra() {
    if (selSquadra >= stato.squadra.length) selSquadra = 0;
    var m = stato.squadra[selSquadra];
    var e = N.eco(m.id);
    var el = N.ELEMENTI[e.elemento];
    var st = N.statistiche(m.id, m.livello);
    var espMax = N.espPerLivello(m.livello);
    var nota = e.evolve ? 'Evolve al livello ' + e.evolve.livello : e.rarita;

    var celle = stato.squadra.map(function (x, i) {
      return '<button class="scheda-eco' + (i === selSquadra ? ' scelta' : '') + '" style="min-height:92px" data-azione="squadra-sel" data-i="' + i + '">' +
        '<img src="' + N.sprite(x.id) + '" alt="" width="56" height="56"><span style="font-size:17px">' + N.eco(x.id).nome + '</span></button>';
    });
    while (celle.length < 4) celle.push('<div class="centro tenue" style="display:flex;align-items:center;justify-content:center;min-height:92px;border:2px dashed var(--viola-scuro);border-radius:6px;font-size:17px">Posto libero</div>');

    var righe = [['Vita', st.vita], ['Attacco', st.attacco], ['Difesa', st.difesa], ['Velocità', st.velocita]].map(function (r) {
      return '<div class="riga" style="gap:10px"><span class="tenue" style="width:82px;font-size:20px">' + r[0] + '</span>' +
        '<span style="flex-grow:1">' + barra(r[1] / 60 * 100, 'var(--ciano)') + '</span><span style="width:32px;text-align:right">' + r[1] + '</span></div>';
    }).join('');

    var mosse = N.mosse(m.id, m.livello).map(function (mv) {
      var info = mv.dati.elemento === 'Supporto' ? 'Supporto' : mv.dati.elemento + ' · ' + mv.dati.potenza;
      return '<div class="mossa' + (mv.appresa ? '' : ' futura') + '"><span>' + mv.dati.nome + '</span><small>' + (mv.appresa ? info : 'al livello ' + mv.livello) + '</small></div>';
    }).join('');

    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="titolo">Squadra</span><span class="spazio"></span><span class="tenue">' + stato.squadra.length + ' di 4</span></div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">' + celle.join('') + '</div>' +
      '<div class="box colonna" style="gap:12px">' +
        '<div class="riga" style="gap:14px"><img src="' + N.sprite(m.id) + '" alt="' + e.nome + '" width="112" height="112">' +
          '<div class="colonna" style="gap:4px"><span class="pixel" style="font-size:13px">' + e.nome + '</span><span>Livello ' + m.livello + '</span>' +
          '<span class="riga" style="gap:6px;color:' + el.colore + '">' + (el.icona ? '<img src="' + el.icona + '" alt="" width="18" height="18">' : '') + e.elemento + '</span>' +
          '<span class="tenue" style="font-size:18px">' + nota + '</span></div></div>' +
        '<div class="colonna" style="gap:6px">' + righe + '</div>' +
        '<div class="colonna" style="gap:4px"><span class="tenue" style="font-size:20px">Punti vita ' + m.vita + ' su ' + st.vita + '</span>' + barra(m.vita / st.vita * 100, coloreVita(m.vita / st.vita * 100)) + '</div>' +
        '<div class="colonna" style="gap:4px"><span class="tenue" style="font-size:20px">Esperienza ' + m.esp + ' su ' + espMax + '</span>' + barra(m.esp / espMax * 100, 'var(--giallo)') + '</div>' +
      '</div>' +
      '<div class="griglia-2">' + mosse + '</div>';
  }

  // ---------- Zaino ----------

  function schermataZaino() {
    var voci = Object.keys(OGGETTI).map(function (k) {
      var o = OGGETTI[k];
      var q = stato.zaino[k] || 0;
      return '<div class="box riga" style="opacity:' + (q ? 1 : 0.5) + '"><img src="' + o.icona + '" alt="" width="40" height="40">' +
        '<div class="colonna" style="gap:2px;flex-grow:1"><span style="font-size:22px">' + o.nome + '</span><span class="tenue" style="font-size:18px">' + o.testo + '</span></div>' +
        '<span class="pixel" style="font-size:12px">×' + q + '</span></div>';
    }).join('');
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="titolo">Zaino</span><span class="spazio"></span><span style="color:var(--giallo)">' + stato.crediti + ' crediti</span></div>' +
      '<div class="colonna" style="gap:10px">' + voci + '</div>' +
      '<p class="tenue">Gli oggetti si usano durante le battaglie. Il Negozio aprirà nel prossimo aggiornamento.</p>';
  }

  // ---------- Archivio ----------

  function schermataArchivio() {
    var voci = N.ECHI.map(function (e) {
      var visto = stato.visti.indexOf(e.id) >= 0;
      var preso = stato.catturati.indexOf(e.id) >= 0;
      return '<div class="voce"><span class="n">' + String(e.id).padStart(3, '0') + '</span>' +
        (preso ? '<span class="preso">●</span>' : '') +
        '<img ' + (visto ? '' : 'class="sagoma" ') + 'src="' + N.sprite(e.id) + '" alt="" width="64" height="64" style="' + (visto ? '' : 'filter:brightness(0) opacity(0.6)') + '">' +
        '<span>' + (visto ? e.nome : '???') + '</span></div>';
    }).join('');
    var inArchivio = stato.archivio.length ? '<p class="tenue">Echi nel deposito dell\'Archivio ' + stato.archivio.length + '.</p>' : '';
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="titolo">Archivio</span><span class="spazio"></span><span class="tenue">' + stato.catturati.length + ' di ' + N.ECHI.length + '</span></div>' +
      '<div class="archivio">' + voci + '</div>' + inArchivio;
  }

  // ---------- Navigazione ----------

  function mostra() {
    chiudiFinestra();
    var percorso = location.hash.replace(/^#\/?/, '') || 'inizio';
    var parti = percorso.split('/');
    var dove = parti[0];

    if (dove !== 'inizio' && !stato) { location.replace('#/inizio'); return; }
    if (dove !== 'inizio' && dove !== 'intro' && !stato.introFatta) { location.replace('#/intro'); return; }

    var html;
    switch (dove) {
      case 'intro': html = schermataIntro(); break;
      case 'avamposto': html = schermataAvamposto(); break;
      case 'guida': html = schermataGuida(false); break;
      case 'tappa': html = schermataTappa(parti[1]); break;
      case 'santuario': html = schermataSantuario(); break;
      case 'squadra': html = schermataSquadra(); break;
      case 'zaino': html = schermataZaino(); break;
      case 'archivio': html = schermataArchivio(); break;
      default: html = schermataInizio();
    }
    if (html === '') return;
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-azione]');
    if (!b) return;
    var d = b.dataset;
    switch (d.azione) {
      case 'vai': vai(d.dove); break;
      case 'chiudi': chiudiFinestra(); break;
      case 'presto': avviso(d.testo); break;
      case 'nuova': nuovaPartita(); break;
      case 'conferma-nuova': avviaPartita(d.nodo); break;
      case 'continua': vai('avamposto'); break;
      case 'intro-avanti':
        if (passoIntro === 6) break;
        passoIntro++;
        if (passoIntro === 6) { stato.introFatta = true; salva(); }
        mostra(); break;
      case 'intro-salta': passoIntro = 4; mostra(); break;
      case 'intro-scegli': sceltaIniziale = Number(d.i); mostra(); break;
      case 'intro-conferma':
        stato.squadra = [];
        aggiungiEco(sceltaIniziale + 1, 5);
        [1, 2, 3].forEach(function (id) { if (stato.visti.indexOf(id) < 0) stato.visti.push(id); });
        salva();
        passoIntro = 5; mostra(); break;
      case 'ricalibra': ricalibra(); break;
      case 'santuario-chiuso': avviso('Il Santuario si apre quando hai sbloccato tutte e quattro le tappe.'); break;
      case 'sblocca': sblocca(d.tappa); break;
      case 'cerca': cerca(d.tappa); break;
      case 'copia': copia(d.testo); break;
      case 'squadra-sel': selSquadra = Number(d.i); mostra(); break;
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter') return;
    if (ev.target.id === 'risposta') { var b = document.querySelector('[data-azione="sblocca"]'); if (b) b.click(); }
    if (ev.target.id === 'codice') { var n = document.querySelector('[data-azione="nuova"]'); if (n) n.click(); }
  });

  window.addEventListener('hashchange', mostra);
  mostra();
})();
