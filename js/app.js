// Neoria · motore di gioco.
// Schermate: inizio, introduzione, Avamposto, tappe, battaglie, Scansione, Negozio, Santuario, squadra, zaino, Archivio,
// Duelli di Risonanza e Profilo.
(function () {
  'use strict';

  var N = window.NEORIA;
  var CHIAVE_SALVATAGGIO = 'neoria.salvataggio.v1';
  var app = document.getElementById('app');

  var OGGETTI = N.OGGETTI;

  // ---------- Salvataggio ----------

  var stato = completaStato(carica());

  // I salvataggi delle versioni precedenti non hanno tutti i campi.
  function completaStato(s) {
    if (!s) return s;
    if (s.punti == null) s.punti = 0;
    if (!s.sigilli) s.sigilli = [];
    if (!s.duelli) s.duelli = { vinti: 0, persi: 0 };
    if (!s.battuti) s.battuti = [];
    if (!s.nodiCompletati) s.nodiCompletati = [];
    if (!s.sconfitteCustode) s.sconfitteCustode = 0;
    return s;
  }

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
      introFatta: false,
      ricalibraUsata: false,
      nodiCompletati: [],
      punti: 0,
      sigilli: [],
      duelli: { vinti: 0, persi: 0 },
      battuti: [],
      sconfitteCustode: 0,
      nome: ''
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
  function infoTappa(id) { return stato.tappe[id] || (stato.tappe[id] = { aperta: false, cercato: false, allenatore: false, errori: 0 }); }
  function nomeGiocatore() { return (stato && stato.nome) || 'Sintonizzatore'; }
  // Sostituisce {nome} nei testi del Nodo con il nome del giocatore.
  function testo(t) { return String(t || '').replace(/\{nome\}/g, nomeGiocatore()); }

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
    fermaScanner();
    var v = document.getElementById('velo');
    if (v) v.remove();
  }

  function copia(testo, conferma) {
    conferma = conferma || 'Coordinate copiate.';
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(testo).then(function () { avviso(conferma); }, function () { avviso(testo); });
    } else {
      var t = document.createElement('textarea');
      t.value = testo; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); avviso(conferma); } catch (e) { avviso(testo); }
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
        '<img src="img/icone/occhio.png" alt="" width="96" height="96">' +
        '<img src="img/icone/logo.png" alt="Neoria" width="288" height="80">' +
        '<p class="tenue" style="font-size:24px">La Trama si è spenta.<br>Gli Echi no.</p>' +
      '</div>' +
      '<div class="colonna">' +
        '<label for="codice" class="etichetta">CODICE DEL NODO</label>' +
        '<input id="codice" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="NEO-XX-XXXX">' +
        '<span id="msg-codice" class="errore" style="min-height:22px"></span>' +
      '</div>' +
      '<div class="colonna" style="gap:12px">' +
        '<button class="primario" data-azione="nuova">Nuova partita</button>' +
        (haPartita ? '<button class="contorno pixel" style="font-size:11px" data-azione="continua">Continua</button>' : '') +
        '<div class="griglia-2">' +
          '<button style="min-height:60px" data-azione="vai" data-dove="carica">Carica codice Sintonizzatore</button>' +
          '<button style="min-height:60px" data-azione="apri-duelli" data-da="inizio">Duelli di Risonanza</button>' +
        '</div>' +
      '</div>' +
      '<div class="spazio"></div>' +
      '<div class="riga" style="justify-content:center;gap:18px;align-items:flex-end">' +
        [1, 2, 3].map(function (id) { return '<img src="' + N.sprite(id) + '" alt="' + N.eco(id).nome + '" width="80" height="80">'; }).join('') +
      '</div>' +
      '<p class="tenue centro" style="font-size:18px">Nessun GPS · Nessuna registrazione · Gratis</p>' +
      '<div class="riga" style="justify-content:space-between">' + bottoneAudio() + bottoneLingua() + bottoneAggiorna() + '<button class="link" data-azione="vai" data-dove="crediti">Crediti</button></div>';
  }

  // Il pulsante mostra il nome dell'altra lingua, scritto nella lingua stessa.
  function bottoneLingua() {
    return '<button class="link" data-azione="lingua" lang="' + (N.lingua === 'it' ? 'en' : 'it') + '">' + (N.lingua === 'it' ? 'English' : 'Italiano') + '</button>';
  }

  // Scarica l'ultima versione dell'app. Il salvataggio della partita non si tocca.
  function bottoneAggiorna() {
    return '<button class="link" data-azione="aggiorna">Aggiorna app</button>';
  }

  function aggiornaApp(btn) {
    if (btn) { btn.textContent = 'Aggiornamento in corso...'; btn.disabled = true; }
    var fine = function () { location.reload(); };
    var cancellaCache = function () {
      return window.caches && caches.keys ? caches.keys().then(function (k) { return Promise.all(k.map(function (n) { return caches.delete(n); })); }) : Promise.resolve();
    };
    var togli = navigator.serviceWorker && navigator.serviceWorker.getRegistrations
      ? navigator.serviceWorker.getRegistrations().then(function (r) { return Promise.all(r.map(function (x) { return x.unregister(); })); })
      : Promise.resolve();
    togli.then(cancellaCache).then(fine, fine);
  }

  function bottoneAudio() {
    return '<button class="link" data-azione="audio">' + (N.audioAttivo() ? 'Audio acceso' : 'Audio spento') + '</button>';
  }

  function trovaNodo(codice) {
    var c = normalizza(codice).toUpperCase();
    for (var k in N.NODI) {
      var cod = N.NODI[k].codici || [];   // un Nodo incompleto viene saltato
      if (cod.indexOf(c) >= 0) return k;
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
      img: ['<img src="img/icone/occhio.png" alt="" width="152" height="152">'] },
    { titolo: 'Il Grande Silenzio', testo: 'Un giorno la Trama si spense. I suoi dati non scomparvero. Presero forma e diventarono creature vive, gli Echi.',
      img: [1, 2, 3].map(function (id) { return '<img class="sagoma" src="' + N.sprite(id) + '" alt="" width="88" height="88">'; }) },
    { titolo: 'Il Diapason', testo: 'Ilde: «Sono Ilde Vanta e studio gli Echi. Tu sei un Sintonizzatore. Il tuo telefono è un Diapason e ti permette di parlare con loro.»',
      img: ['<img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="152" height="152">'] },
    { titolo: 'I Nodi', testo: 'In ogni Nodo un Custode protegge un Frammento di Chiave. Il Collettivo Statico vuole spegnere gli Echi prima di te.',
      img: ['<img src="img/personaggi/agente.png" alt="" width="112" height="112">', '<img src="img/icone/frammento.png" alt="" width="64" height="64">', '<img src="img/personaggi/vera.png" alt="" width="112" height="112">'] }
  ];

  function puntiIntro() {
    var h = '<div class="punti">';
    for (var i = 0; i < 8; i++) h += '<span class="' + (i === passoIntro ? 'ora' : i < passoIntro ? 'fatto' : '') + '"></span>';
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

    if (passoIntro === 4) {
      return testa +
        '<div class="colonna centro spazio" style="align-items:center;justify-content:center;gap:20px">' +
          '<img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="152" height="152">' +
          '<p style="font-size:25px">Ilde: «Prima di cominciare dimmi come ti chiami. Se giochi a geocaching puoi usare il tuo nome di Geocaching.»</p>' +
          '<div class="colonna" style="align-self:stretch;text-align:left"><label for="nome-giocatore" class="etichetta">IL TUO NOME</label>' +
          '<input id="nome-giocatore" type="text" maxlength="16" autocomplete="nickname" spellcheck="false" placeholder="Il tuo nome" value="' + esc(stato.nome || '') + '">' +
          '<span id="msg-nome" class="errore" style="min-height:22px"></span>' +
          '<span class="tenue" style="font-size:18px">Al massimo 16 caratteri tra lettere, numeri, spazi e trattini. Il nome compare nel gioco, nella cartolina e nei Duelli.</span></div>' +
        '</div>' +
        '<button class="primario" data-azione="intro-nome">Avanti</button>';
    }

    var e = N.eco(sceltaIniziale + 1);
    var el = N.ELEMENTI[e.elemento];
    var evo = N.eco(e.evolve.in);

    if (passoIntro === 5) {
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

    if (passoIntro === 6) {
      return testa +
        '<div class="colonna centro spazio" style="align-items:center;justify-content:center;gap:20px">' +
          '<img src="' + N.sprite(e.id) + '" alt="' + e.nome + '" width="176" height="176">' +
          '<span class="titolo" style="color:var(--verde)">' + e.nome + ' è in sintonia con te!</span>' +
          '<p style="font-size:24px">Il Nucleo di ' + e.nome + ' brilla più forte. Da oggi tu e ' + e.nome + ' siete una squadra, ' + esc(nomeGiocatore()) + '.</p>' +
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
      'Con quattro tappe aperte il Diapason svela dove si trova il Santuario, vicino al contenitore. Raggiungilo, rispondi alla sua domanda e batti la Custode per ricevere le coordinate del contenitore e gli indizi.'
    ];
    return '' +
      (daIntro ? '' : '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button></div>') +
      '<span class="titolo" style="font-size:13px">Come si gioca</span>' +
      '<div class="colonna" style="gap:10px">' +
        passi.map(function (p, i) {
          return '<div class="box riga" style="align-items:flex-start;padding:10px 12px"><span class="pixel" style="font-size:12px;color:var(--ciano);padding-top:2px">' + (i + 1) + '</span><span>' + p + '</span></div>';
        }).join('') +
        '<div class="riga" style="align-items:flex-start;border:2px solid var(--verde);border-radius:6px;padding:10px 12px"><img src="img/icone/frammento.png" alt="" width="28" height="28"><span>Alla fine ricevi il Codice Sintonizzatore. Conservalo per portare la squadra in ogni altro Nodo.</span></div>' +
        '<div class="riga" style="align-items:flex-start;border:2px solid var(--magenta);border-radius:6px;padding:10px 12px"><img src="img/icone/sigillo.png" alt="" width="28" height="28"><span>Sul logbook del contenitore trovi la Parola di Risonanza. Scrivila nel Profilo per ricevere un premio speciale.</span></div>' +
        '<div class="box riga" style="align-items:flex-start;padding:10px 12px"><span class="pixel" style="font-size:12px;color:var(--magenta);padding-top:2px">VS</span><span>Nei Duelli di Risonanza sfidi il codice di un amico. I duelli non danno esperienza e non costano nulla. Ogni nuova vittoria dà Punti Risonanza e sblocca titoli nel Profilo.</span></div>' +
      '</div>' +
      '<span class="tenue" style="font-size:19px">Attento alle sconfitte. Ogni sconfitta ti costa il 25% dei crediti e ti riporta all\'Avamposto. Rileggi queste istruzioni quando vuoi dal pulsante Guida dell\'Avamposto.</span>' +
      '<div class="spazio"></div>' +
      '<button class="primario" data-azione="vai" data-dove="avamposto">Vai all\'Avamposto</button>';
  }

  // ---------- Avamposto ----------

  // Nome della prima tappa con l'articolo in minuscolo, per esempio "il Varco".
  function nomePrimaTappa() {
    var nome = nodo().tappe[0].nome;
    return /^(Il|Lo|La|L'|I|Gli|Le|Un|Una)(\s|')/.test(nome) ? nome.charAt(0).toLowerCase() + nome.slice(1) : nome;
  }

  // Nome di battesimo della Custode del Nodo, per esempio "Vera".
  function nomeBreveCustode() {
    var c = nodo().custode;
    return c.nomeBreve || c.nome.split(' ')[0];
  }

  function messaggioIlde() {
    var n = tappeAperte();
    if (n === 0) return nomeGiocatore() + ', raggiungi ' + nomePrimaTappa() + ' e rispondi alla prima domanda. Gli Echi ti stanno aspettando.';
    if (n < 4) return 'Ottimo lavoro, ' + nomeGiocatore() + '. Ti mancano ' + (4 - n) + ' tappe per svelare il Santuario.';
    if (stato.nodiCompletati.indexOf(nodo().numero) >= 0) {
      if (stato.sigilli.indexOf(nodo().numero) < 0) return 'Hai completato il Nodo. Sul logbook del contenitore c\'è una Parola di Risonanza. Scrivila nel Profilo.';
      return 'Il Nodo è completo. Sfida gli altri Sintonizzatori nei Duelli di Risonanza.';
    }
    if (!infoTappa('santuario').aperta) return 'Le quattro chiavi risuonano. Il Diapason ha svelato dove si trova il Santuario. Raggiungilo e rispondi alla sua domanda.';
    return 'Il Santuario è aperto. ' + nodo().custode.nome + ' ti aspetta.';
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
      '<span class="testi"><span class="nome">' + nd.santuario.nome + '</span><span class="stato">' + (!pronto ? 'Le quattro chiavi svelano dove si trova' :
        stato.nodiCompletati.indexOf(nd.numero) >= 0 ? 'Custode sconfitta' : infoTappa('santuario').aperta ? 'Aperto · sfida la Custode' : 'Svelato · domanda sul posto') + '</span></span></button>';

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
        '<button data-azione="ricalibra"' + (stato.ricalibraUsata ? ' style="opacity:0.5"' : '') + '>Ricalibra</button>' +
        '<button class="oro" data-azione="vai" data-dove="negozio">Negozio</button>' +
        '<button class="contorno" data-azione="simulatore">Simulatore</button>' +
      '</div>' +
      '<div class="griglia-3">' +
        '<button style="border-color:var(--magenta)" data-azione="apri-duelli" data-da="avamposto">Duelli</button>' +
        '<button data-azione="vai" data-dove="diario">Diario</button>' +
        '<button data-azione="vai" data-dove="profilo">Profilo</button>' +
      '</div>' +
      '<div class="riga" style="justify-content:space-between">' + bottoneAudio() + bottoneLingua() + bottoneAggiorna() + '<button class="link" data-azione="vai" data-dove="crediti">Crediti</button></div>';
  }

  // ---------- Tappa ----------

  function schermataTappa(id) {
    var t = nodo().tappe.find(function (x) { return x.id === id; });
    if (!t) { vai('avamposto'); return ''; }
    var info = infoTappa(id);

    var corpo;
    if (!info.aperta) {
      corpo = boxDomanda(t, info, t.id);
    } else {
      corpo = corpoTappa(t, info);
    }
    return testaTappa(t, t.numero, t.lat.toFixed(6) + ', ' + t.lon.toFixed(6)) + corpo;
  }

  function boxDomanda(t, info, id) {
      return '' +
        '<div class="box colonna" style="gap:10px;border:2px solid var(--viola)">' +
          '<span class="etichetta">DOMANDA SUL POSTO</span>' +
          '<p style="font-size:23px">' + esc(t.domanda) + '</p>' +
          '<input id="risposta" type="text" autocomplete="off" spellcheck="false" placeholder="La tua risposta">' +
          '<span id="msg-risposta" class="errore" style="min-height:22px"></span>' +
          (t.indizio ? '<div id="box-indizio" class="riga" style="gap:10px;align-items:flex-start;border:2px dashed var(--giallo);border-radius:6px;padding:8px 10px' + (info.errori >= 2 ? '' : ';display:none') + '">' +
            '<img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="48" height="48" style="flex-shrink:0"><span style="font-size:20px">' + esc(t.indizio) + '</span></div>' : '') +
          '<button class="primario" data-azione="sblocca" data-tappa="' + id + '">Sblocca</button>' +
        '</div>';
  }

  function corpoTappa(t, info) {
      return '' +
        '<div class="box"><p>' + esc(t.evento) + '</p></div>' +
        '<div class="colonna" style="gap:10px">' +
          '<button class="contorno" style="min-height:56px" data-azione="esplora" data-tappa="' + t.id + '">Esplora · incontra un Eco selvatico</button>' +
          '<button style="min-height:56px;border-color:var(--rosso)" data-azione="sfida" data-tappa="' + t.id + '"' + (info.allenatore ? ' disabled' : '') + '>' + (info.allenatore ? 'Sfida · ' + esc(t.allenatore.nome) + ' battuto' : 'Sfida · ' + esc(t.allenatore.nome)) + '</button>' +
          '<button style="min-height:56px" data-azione="cerca" data-tappa="' + t.id + '"' + (info.cercato ? ' disabled' : '') + '>' + (info.cercato ? 'Scansione · già fatta' : 'Scansione · cerca un oggetto') + '</button>' +
        '</div>';
  }

  // Intestazione di una tappa con banner e coordinate. Con coord vuoto le coordinate arrivano dopo, già decifrate.
  function testaTappa(t, numero, coord, colore) {
    var maps = coord ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(coord.replace(/\s/g, '')) : '#';
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="etichetta">TAPPA ' + numero + '</span></div>' +
      '<div class="banner" style="background-image:url(\'' + t.sfondo + '\')"><div class="nome-tappa pixel" style="font-size:13px' + (colore ? ';border-color:' + colore : '') + '">' + esc(t.nome) + '</div></div>' +
      '<div class="box colonna" style="gap:8px">' +
        '<span class="etichetta">COORDINATE' + (nodo().prova ? ' DI PROVA' : '') + '</span>' +
        '<span id="coord-tappa" style="font-size:26px;letter-spacing:1px">' + (coord ? testoCoordinate(coord) : 'Calcolo in corso...') + '</span>' +
        '<a id="maps-tappa" class="bottone" style="background:var(--ciano);color:var(--nero);border:0' + (coord ? '' : ';display:none') + '" href="' + maps + '" target="_blank" rel="noopener">Apri in Google Maps</a>' +
        '<button id="copia-tappa" class="contorno" data-azione="copia" data-testo="' + (coord ? formatoGeocaching(coord) : '') + '"' + (coord ? '' : ' style="display:none"') + '>Copia le coordinate</button>' +
      '</div>';
  }

  // Coordinate nel formato di Geocaching, per esempio N 45° 29.703 E 011° 47.842.
  function formatoGeocaching(c) {
    var p = c.split(',').map(function (x) { return parseFloat(x); });
    if (p.length !== 2 || isNaN(p[0]) || isNaN(p[1])) return c;
    function parte(v, pos, neg, cifre) {
      var a = Math.abs(v), g = Math.floor(a), m = ((a - g) * 60).toFixed(3);
      if (m === '60.000') { g++; m = '0.000'; }
      if (m.length < 6) m = '0' + m;
      var gs = String(g); while (gs.length < cifre) gs = '0' + gs;
      return (v < 0 ? neg : pos) + ' ' + gs + '° ' + m;
    }
    return parte(p[0], 'N', 'S', 2) + ' ' + parte(p[1], 'E', 'W', 3);
  }

  // Formato di Geocaching in grande e coordinate decimali in piccolo.
  function testoCoordinate(c) {
    return esc(formatoGeocaching(c)) + '<br><small class="tenue" style="font-size:18px;letter-spacing:0">' + esc(c) + '</small>';
  }

  function mostraCoordinate(prefisso, c) {
    var el = document.getElementById('coord-' + prefisso);
    if (!el) return;
    el.innerHTML = testoCoordinate(c);
    var maps = document.getElementById('maps-' + prefisso);
    maps.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.replace(/\s/g, ''));
    maps.style.display = '';
    var copia = document.getElementById('copia-' + prefisso);
    copia.dataset.testo = formatoGeocaching(c);
    copia.style.display = '';
  }

  function sblocca(id) {
    var t = id === 'santuario' ? nodo().santuario : nodo().tappe.find(function (x) { return x.id === id; });
    var input = document.getElementById('risposta');
    var msg = document.getElementById('msg-risposta');
    var r = normalizza(input.value);
    if (!r) { msg.textContent = 'Scrivi una risposta.'; return; }
    if (!(window.crypto && crypto.subtle)) { msg.textContent = 'Il browser non riesce a verificare la risposta. Apri il gioco dal link ufficiale.'; return; }
    var info = infoTappa(id);
    sha256(nodo().sale + r).then(function (h) {
      var voce = (t.risposte || []).find(function (x) { return x.h === h; });
      if (!voce && h !== t.hash) {
        info.errori = (info.errori || 0) + 1;
        salva();
        N.suono('errore');
        msg.textContent = 'Il Diapason non risuona. Osserva meglio il luogo e riprova.';
        var box = document.getElementById('box-indizio');
        if (box && info.errori >= 2) box.style.display = '';
        input.select();
        return;
      }
      // Ogni variante accettata contiene la risposta principale, che serve per le coordinate finali.
      return (voce ? decifraTesto(nodo().sale + 'variante|' + r, voce.iv, voce.c) : Promise.resolve(r)).then(apri);
    });

    function apri(principale) {
      info.aperta = true;
      info.risposta = principale;
      var premio = '';
      if (t.premioSblocco) {
        for (var k in t.premioSblocco) {
          stato.zaino[k] = (stato.zaino[k] || 0) + t.premioSblocco[k];
          premio += '<p class="successo">Ricevi ' + t.premioSblocco[k] + ' × ' + OGGETTI[k].nome + '.</p>';
        }
      }
      salva();
      mostra();
      N.suono('sblocco');
      finestra(
        '<img src="img/icone/frammento.png" alt="" width="64" height="64">' +
        '<span class="titolo" style="color:var(--verde)">' + (id === 'santuario' ? 'Santuario aperto!' : 'Tappa sbloccata!') + '</span>' +
        '<p>' + esc(t.evento) + '</p>' + premio +
        (t.diario ? '<p class="tenue">Hai trovato una nuova pagina del diario di Ilde. La leggi nel Diario dell\'Avamposto.</p>' : '') +
        '<button class="primario" data-azione="chiudi">Continua</button>' +
        (t.diario ? '<button class="contorno" data-azione="vai" data-dove="diario">Leggi il diario</button>' : ''));
    }
  }

  // ---------- Santuario ----------

  function risposteTappe() { return nodo().tappe.map(function (t) { return infoTappa(t.id).risposta || ''; }); }

  function schermataSantuario() {
    var nd = nodo();
    if (tappeAperte() < nd.tappe.length) { vai('avamposto'); return ''; }
    var fatto = (stato.nodiCompletati || []).indexOf(nd.numero) >= 0;
    var info = infoTappa('santuario');
    setTimeout(function () {
      decifraTesto(nd.sale + 'santuario|' + risposteTappe().join('|'), nd.santuario.coordinate.iv, nd.santuario.coordinate.dati)
        .then(function (c) { mostraCoordinate('tappa', c); }, function () {
          var el = document.getElementById('coord-tappa');
          if (el) el.textContent = 'Non riesco a calcolare le coordinate. Una delle risposte salvate non è corretta.';
        });
      if (fatto) riempiFinale();
    }, 0);
    var testa = testaTappa(nd.santuario, 5, '', 'var(--magenta)');
    if (!info.aperta) {
      return testa +
        '<div class="box riga" style="gap:10px;align-items:flex-start"><img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="56" height="56" style="flex-shrink:0"><p style="font-size:20px">Ilde: «Le quattro chiavi hanno svelato il Santuario. Raggiungilo e rispondi alla domanda per entrare. Il contenitore non è lontano da lì.»</p></div>' +
        boxDomanda(nd.santuario, info, 'santuario');
    }
    return testa +
      '<div class="box riga" style="align-items:flex-start">' +
        '<img src="' + nd.custode.sprite + '" alt="' + nd.custode.nome + '" width="96" height="96">' +
        '<p>' + (fatto ? nd.custode.nome + ': «Sei tornato, ' + esc(nomeGiocatore()) + '. Vuoi una rivincita? Il Frammento ce l\'hai già.»' : esc(testo(nd.custode.frase))) + '</p>' +
      '</div>' +
      '<div class="box colonna" style="gap:6px"><span class="etichetta">LA SQUADRA DELLA CUSTODE</span><p>' + nd.custode.squadra.length + ' Echi molto forti. La battaglia non permette di fuggire. Prima di entrare controlla la vita della squadra e porta qualche Ricarica.</p></div>' +
      (prestitoAttivo() ? '<div class="box riga" style="gap:10px;border:2px solid var(--ciano)"><img src="' + N.sprite(nd.custode.prestito.id) + '" alt="" width="64" height="64"><p>Ilde: «' + nomeBreveCustode() + ' è dura anche con me. Ti presto il mio ' + N.eco(nd.custode.prestito.id).nome + '. Combatterà per primo al tuo fianco in questa battaglia e poi tornerà da me.»</p></div>' : '') +
      '<button class="primario" style="background:var(--magenta)" data-azione="custode">' + (fatto ? 'Rivincita con ' : 'Sfida ') + nd.custode.nome + '</button>' +
      (fatto ? boxFinale() + '<button class="contorno" data-azione="vai" data-dove="fine">Rivedi il codice e la cartolina</button>' : '');
  }

  // Dopo due sconfitte contro la Custode Ilde presta un Eco, finché il Nodo non è completato.
  function prestitoAttivo() {
    var nd = nodo();
    return !!nd.custode.prestito && stato.sconfitteCustode >= 2 && stato.nodiCompletati.indexOf(nd.numero) < 0;
  }

  function sfidaCustode() {
    var nd = nodo();
    var base = N.livelloBase(stato);
    var fatto = (stato.nodiCompletati || []).indexOf(nd.numero) >= 0;
    var squadra = null;
    if (prestitoAttivo()) {
      var p = nd.custode.prestito, lv = Math.min(50, base + p.piu);
      squadra = [{ id: p.id, livello: lv, esp: 0, vita: N.statistiche(p.id, lv).vita, prestito: true }].concat(stato.squadra);
    }
    avviaBattaglia({
      squadra: squadra,
      tipo: 'allenatore', custode: true, titolo: nd.custode.nome, sprite: nd.custode.sprite, sfondo: nd.santuario.sfondo,
      ritorno: 'santuario', frase: testo(nd.custode.frase),
      premio: fatto ? nd.custode.premioRivincita : nd.custode.premio,
      nemici: nd.custode.squadra.map(function (x) { return { id: x.id, livello: Math.min(50, base + x.piu) }; })
    });
    if (battaglia && squadra) battaglia.log.push('Ilde ti presta ' + N.eco(squadra[0].id).nome + ' per questa battaglia.');
  }

  function completaNodo() {
    var nd = nodo();
    stato.nodiCompletati = stato.nodiCompletati || [];
    var primaVolta = stato.nodiCompletati.indexOf(nd.numero) < 0;
    stato.sconfitteCustode = 0;
    if (primaVolta) stato.nodiCompletati.push(nd.numero);
    stato.frammenti = stato.nodiCompletati.length;
    stato.ricalibraUsata = false;
    salva();
    return primaVolta;
  }

  // ---------- Fine del Nodo ----------

  function base64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }

  // Decifra un testo con una chiave ricavata da una frase segreta.
  function decifraTesto(frase, iv, dati) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(frase)).then(function (h) {
      return crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['decrypt']);
    }).then(function (k) {
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: base64(iv) }, k, base64(dati));
    }).then(function (buf) { return new TextDecoder().decode(buf); });
  }

  function fraseFinale() {
    var nd = nodo();
    return nd.sale + 'finale|' + risposteTappe().concat([infoTappa('santuario').risposta || '']).join('|');
  }

  // I dati finali contengono coordinate del contenitore, indizio scritto e foto indizio.
  var datiFinali = null;
  function decifraFinale() {
    var nd = nodo();
    return decifraTesto(fraseFinale(), nd.finale.iv, nd.finale.dati).then(function (t) {
      try { datiFinali = JSON.parse(t); } catch (e) { datiFinali = { coordinate: t }; }
      return datiFinali;
    });
  }

  function riempiFinale() {
    decifraFinale().then(function (f) {
      mostraCoordinate('finali', f.coordinate);
      var bt = document.getElementById('bottone-testo');
      if (bt && f.indizio) bt.style.display = '';
      var bf = document.getElementById('bottone-foto');
      if (bf && f.foto) bf.style.display = '';
      var ni = document.getElementById('nessun-indizio');
      if (ni && !f.indizio && !f.foto) ni.style.display = '';
    }, function () {
      var el = document.getElementById('coord-finali');
      if (el) el.textContent = 'Non riesco a calcolare le coordinate. Una delle risposte salvate non è corretta.';
    });
  }

  function boxFinale() {
    var nd = nodo();
    return '' +
      '<div class="box colonna" style="gap:8px;border:2px solid var(--verde)">' +
        '<span class="etichetta" style="color:var(--verde)">COORDINATE DEL CONTENITORE' + (nd.prova ? ' DI PROVA' : '') + '</span>' +
        '<span id="coord-finali" style="font-size:26px;letter-spacing:1px">Calcolo in corso...</span>' +
        '<a id="maps-finali" class="bottone" style="display:none;background:var(--verde);color:var(--nero);border:0" target="_blank" rel="noopener" href="#">Apri in Google Maps</a>' +
        '<button id="copia-finali" class="contorno" style="display:none;border-color:var(--verde);color:var(--verde)" data-azione="copia" data-testo="">Copia le coordinate</button>' +
      '</div>' +
      '<div class="box colonna" style="gap:10px;border:2px dashed var(--giallo)">' +
        '<span class="etichetta" style="color:var(--giallo)">INDIZI</span>' +
        '<p style="font-size:20px">Vuoi provare da solo? Gli indizi restano nascosti finché non li apri. Puoi guardarli quando vuoi anche dalla pagina del Santuario.</p>' +
        '<button id="bottone-testo" class="contorno oro" style="display:none" data-azione="mostra-indizio" data-tipo="testo">Mostra l\'indizio scritto</button>' +
        '<p id="indizio-testo" style="display:none;font-size:21px"></p>' +
        '<button id="bottone-foto" class="contorno oro" style="display:none" data-azione="mostra-indizio" data-tipo="foto">Mostra la foto indizio</button>' +
        '<img id="indizio-foto" alt="Foto indizio" style="display:none;width:100%;border-radius:6px;image-rendering:auto">' +
        '<p id="nessun-indizio" class="tenue" style="display:none">Questo Nodo non ha indizi.</p>' +
      '</div>';
  }

  function decifraByte(frase, iv, byte) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(frase)).then(function (h) {
      return crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['decrypt']);
    }).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: base64(iv) }, k, byte); });
  }

  function mostraIndizio(tipo) {
    if (!datiFinali) return;
    if (tipo === 'testo') {
      var p = document.getElementById('indizio-testo');
      p.textContent = (N.lingua === 'en' && datiFinali.indizioEn) || datiFinali.indizio;
      p.style.display = '';
      document.getElementById('bottone-testo').style.display = 'none';
      return;
    }
    var bf = document.getElementById('bottone-foto');
    bf.textContent = 'Caricamento della foto...';
    bf.disabled = true;
    fetch(datiFinali.foto.file).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      return decifraByte(fraseFinale(), datiFinali.foto.iv, buf);
    }).then(function (chiaro) {
      var img = document.getElementById('indizio-foto');
      img.src = URL.createObjectURL(new Blob([chiaro], { type: datiFinali.foto.tipo || 'image/jpeg' }));
      img.style.display = '';
      bf.style.display = 'none';
    }).catch(function () {
      bf.textContent = 'Non riesco a caricare la foto. Riprova con la rete.';
      bf.disabled = false;
    });
  }

  function schermataFine() {
    var nd = nodo();
    if ((stato.nodiCompletati || []).indexOf(nd.numero) < 0) { vai('avamposto'); return ''; }
    var codice = N.generaCodice(stato);
    setTimeout(riempiFinale, 0);
    return '' +
      '<span class="etichetta centro">NODO ' + nd.numero + ' COMPLETATO</span>' +
      '<div class="riga" style="justify-content:center;gap:16px">' +
        '<img src="' + nd.custode.sprite + '" alt="' + nd.custode.nome + '" width="96" height="96">' +
        '<div class="colonna centro" style="align-items:center;gap:6px"><img src="img/icone/frammento.png" alt="" width="64" height="64"><span class="pixel" style="font-size:10px">Frammento<br>di Chiave</span></div>' +
      '</div>' +
      '<p class="centro">' + nd.custode.nome + ': «La Trama ti ha riconosciuto, ' + esc(nomeGiocatore()) + '. Porta questo Frammento in un altro Nodo.»</p>' +
      boxFinale() +
      '<div class="box colonna" style="gap:10px;border:2px solid var(--magenta)">' +
        '<span class="etichetta" style="color:var(--magenta)">CARTOLINA DI RISONANZA</span>' +
        '<p style="font-size:20px">Crea un\'immagine con la tua squadra. Se ti va puoi allegarla come foto al tuo log su Geocaching.</p>' +
        '<button class="contorno" style="border-color:var(--magenta);color:var(--magenta)" data-azione="cartolina">Crea la cartolina</button>' +
      '</div>' +
      (stato.sigilli.indexOf(nd.numero) < 0 ?
        '<div class="box colonna" style="gap:10px;border:2px solid var(--magenta)">' +
          '<span class="etichetta" style="color:var(--magenta)">PAROLA DI RISONANZA</span>' +
          '<p>Sul logbook del contenitore è scritta una parola. Scrivila nel Profilo per ricevere un premio speciale e un sigillo.</p>' +
          '<button class="contorno" style="border-color:var(--magenta);color:var(--magenta)" data-azione="vai" data-dove="profilo">Vai al Profilo</button>' +
        '</div>' : '') +
      boxCodice(codice) +
      '<button class="link" data-azione="vai" data-dove="avamposto">Torna all\'Avamposto</button>';
  }

  function boxCodice(codice) {
    return '<div class="box colonna" style="gap:10px;border:2px solid var(--ciano)">' +
        '<span class="etichetta" style="color:var(--ciano)">IL TUO CODICE SINTONIZZATORE</span>' +
        '<div class="qr">' + N.qrSvg(codice) + '</div>' +
        '<span class="pixel centro" style="font-size:11px;word-break:break-all;line-height:1.8">' + codice + '</span>' +
        '<p class="tenue" style="font-size:18px">Contiene il tuo nome, i 4 Echi in squadra con il loro livello, i Frammenti, i crediti, gli oggetti principali, i Punti Risonanza, i sigilli e l\'elenco degli Echi catturati. Serve anche per farti sfidare nei Duelli. Fotografalo o copialo per continuare in un altro Nodo o su un altro telefono.</p>' +
        '<button class="primario" data-azione="copia-codice" data-testo="' + codice + '">Copia il codice</button>' +
      '</div>';
  }

  // ---------- Caricare un codice ----------

  function schermataCarica() {
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="inizio" aria-label="Torna all\'inizio">‹</button><span class="titolo" style="font-size:12px">Carica codice</span></div>' +
      '<p>Con il Codice Sintonizzatore ritrovi la tua squadra in un nuovo Nodo o su un altro telefono.</p>' +
      '<div class="colonna"><label for="codice-nodo" class="etichetta">CODICE DEL NODO</label>' +
      '<input id="codice-nodo" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="NEO-XX-XXXX"></div>' +
      '<div class="colonna"><label for="codice-sint" class="etichetta">CODICE SINTONIZZATORE</label>' +
      '<input id="codice-sint" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="NE1-XXXXX-XXXXX-...">' +
      '<button class="contorno" data-azione="scanner" data-input="codice-sint">Inquadra il QR</button></div>' +
      '<span id="msg-carica" class="errore" style="min-height:22px"></span>' +
      '<button class="primario" data-azione="carica-codice">Carica la squadra</button>' +
      '<p class="tenue" style="font-size:18px">Il codice conserva la squadra e l\'elenco degli Echi catturati. Non contiene l\'esperienza parziale e gli Echi del deposito. Le tappe del nuovo Nodo vanno sbloccate sul posto.</p>';
  }

  function caricaCodice(conferma) {
    var k = trovaNodo(document.getElementById('codice-nodo').value);
    var msg = document.getElementById('msg-carica');
    if (!k) { msg.textContent = 'Codice del Nodo non valido. Lo trovi nella pagina della cache.'; return; }
    var d = N.leggiCodice(document.getElementById('codice-sint').value);
    if (d.errore) { msg.textContent = d.errore; return; }
    if (stato && stato.introFatta && !conferma) {
      finestra('<span class="titolo" style="color:var(--arancio)">Attenzione</span>' +
        '<p>Caricare il codice sostituisce la partita salvata su questo telefono.</p>' +
        '<button class="primario" data-azione="carica-conferma">Carica il codice</button>' +
        '<button class="contorno" data-azione="chiudi">Annulla</button>');
      return;
    }
    stato = nuovoStato(k);
    stato.squadra = d.squadra;
    stato.crediti = d.crediti;
    stato.nodiCompletati = d.nodi;
    stato.frammenti = d.nodi.length;
    stato.punti = d.punti;
    stato.nome = d.nome || '';
    stato.sigilli = d.sigilli;
    Object.keys(d.zaino).forEach(function (z) { stato.zaino[z] = d.zaino[z]; });
    d.squadra.forEach(function (m) {
      if (stato.visti.indexOf(m.id) < 0) stato.visti.push(m.id);
      if (stato.catturati.indexOf(m.id) < 0) stato.catturati.push(m.id);
    });
    // Dalla versione 4 il codice porta anche gli Echi catturati.
    (d.catturati || []).forEach(function (id) {
      if (stato.visti.indexOf(id) < 0) stato.visti.push(id);
      if (stato.catturati.indexOf(id) < 0) stato.catturati.push(id);
    });
    stato.introFatta = true;
    salva();
    vai('avamposto');
    avviso('Squadra caricata. Bentornato, Sintonizzatore.');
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
      '<div class="griglia-2">' + mosse + '</div>' +
      (selSquadra > 0 ? '<button class="contorno" data-azione="primo">Manda ' + e.nome + ' in campo per primo</button>' : '<p class="tenue" style="font-size:18px">' + e.nome + ' è il primo Eco che va in campo. Tocca un altro Eco per cambiarlo.</p>') +
      '<button data-azione="codice-riserva">Genera un codice di riserva</button>' +
      (stato.archivio.length ? '<span class="etichetta">DEPOSITO DELL\'ARCHIVIO</span><p class="tenue" style="font-size:18px">' + (stato.squadra.length < 4 ? 'Tocca un Eco per metterlo in squadra.' : 'Tocca un Eco per scambiarlo con ' + e.nome + '.') + '</p><div class="colonna">' +
        stato.archivio.map(function (d, i) {
          return '<button class="riga" style="justify-content:flex-start;gap:10px" data-azione="scambia" data-i="' + i + '"><img src="' + N.sprite(d.id) + '" alt="" width="40" height="40"><span style="flex-grow:1;text-align:left">' + N.eco(d.id).nome + ' · Lv ' + d.livello + '</span><span class="tenue">' + (stato.squadra.length < 4 ? 'Metti in squadra' : 'Scambia') + '</span></button>';
        }).join('') + '</div>' : '');
  }

  // ---------- Zaino ----------

  function schermataZaino() {
    var voci = Object.keys(OGGETTI).filter(function (k) { return !OGGETTI[k].cianfrusaglia || stato.zaino[k] > 0; }).map(function (k) {
      var o = OGGETTI[k];
      var q = stato.zaino[k] || 0;
      return '<div class="box riga" style="opacity:' + (q ? 1 : 0.5) + '"><img src="' + o.icona + '" alt="" width="40" height="40">' +
        '<div class="colonna" style="gap:2px;flex-grow:1"><span style="font-size:22px">' + o.nome + ' ×' + q + '</span><span class="tenue" style="font-size:18px">' + o.testo + '</span></div>' +
        ((o.battaglia || k === 'modulo') && q ? '<button class="contorno" style="flex-shrink:0" data-azione="usa" data-k="' + k + '">Usa</button>' : '') + '</div>';
    }).join('');
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="titolo">Zaino</span><span class="spazio"></span><span style="color:var(--giallo)">' + stato.crediti + ' crediti</span></div>' +
      '<div class="colonna" style="gap:10px">' + voci + '</div>' +
      '<p class="tenue">Le cure si possono usare qui o durante le battaglie. Le cianfrusaglie si vendono al Negozio.</p>';
  }

  // ---------- Archivio ----------

  function schermataArchivio() {
    var voci = N.ECHI.map(function (e) {
      var visto = stato.visti.indexOf(e.id) >= 0;
      var preso = stato.catturati.indexOf(e.id) >= 0;
      return '<button class="voce" data-azione="archivio-eco" data-id="' + e.id + '" aria-label="Eco ' + e.id + (visto ? ' ' + e.nome : ' sconosciuto') + '"><span class="n">' + String(e.id).padStart(3, '0') + '</span>' +
        (preso ? '<span class="preso">●</span>' : '') +
        '<img ' + (visto ? '' : 'class="sagoma" ') + 'src="' + N.sprite(e.id) + '" alt="" width="64" height="64" style="' + (visto ? '' : 'filter:brightness(0) opacity(0.6)') + '">' +
        '<span>' + (visto ? e.nome : '???') + '</span></button>';
    }).join('');
    var inArchivio = stato.archivio.length ? '<p class="tenue">Echi nel deposito dell\'Archivio ' + stato.archivio.length + '.</p>' : '';
    var traguardi = N.traguardi(stato.catturati);
    var fatti = traguardi.filter(function (t) { return t.fatto; }).length;
    var righe = traguardi.map(function (t) {
      return '<div class="box colonna" style="gap:6px;' + (t.fatto ? 'border:2px solid var(--verde)' : '') + '">' +
        '<div class="riga" style="justify-content:space-between"><span>' + (t.fatto ? '★ ' : '☆ ') + esc(t.nome) + '</span><span class="tenue">' + t.attuale + '/' + t.totale + '</span></div>' +
        barra(t.attuale / t.totale * 100, t.fatto ? 'var(--verde)' : 'var(--ciano)') +
        '<span class="tenue" style="font-size:18px">' + esc(t.testo) + '</span></div>';
    }).join('');
    var completo = traguardi[traguardi.length - 1].fatto;
    var banner = completo ? '<div class="box centro" style="border:2px solid var(--magenta);color:var(--magenta)"><span class="pixel" style="font-size:13px">ARCHIVISTA</span><br><span style="font-size:19px">Hai catturato tutti gli Echi conosciuti.</span></div>' : '';
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="titolo">Archivio</span><span class="spazio"></span><span class="tenue">' + stato.catturati.length + ' di ' + N.ECHI.length + '</span></div>' +
      banner +
      '<p class="tenue" style="font-size:18px">Tocca un Eco per sapere dove si trova.</p>' +
      '<div class="archivio">' + voci + '</div>' + inArchivio +
      '<span class="etichetta">TRAGUARDI ' + fatti + '/' + traguardi.length + '</span>' +
      '<div class="colonna" style="gap:8px">' + righe + '</div>';
  }

  // Dove si trova un Eco, in parole. Serve a chi vuole completare l'Archivio.
  function doveSiTrova(e) {
    var cat = N.categoria(e);
    if (cat === 'iniziale') return 'È uno degli Echi iniziali. Lo scegli all\'inizio del viaggio.';
    if (cat === 'segreto') return 'Si mostra soltanto a chi trova una Parola di Risonanza sul logbook di un contenitore.';
    if (cat === 'evoluzione') {
      var prima = N.ECHI.filter(function (x) { return x.evolve && x.evolve.in === e.id; })[0];
      return prima ? 'Si ottiene facendo evolvere ' + prima.nome + ' al livello ' + prima.evolve.livello + '.' : 'Si ottiene con un\'evoluzione.';
    }
    var luoghi = (e.nodi || []).map(function (n) {
      var nd = N.NODI[String(n).padStart(2, '0')];
      return 'Nodo ' + String(n).padStart(2, '0') + (nd ? ' · ' + (nd.luogo || nd.nome) : '');
    });
    return luoghi.length ? (luoghi.length > 1 ? 'Vive nei Nodi ' : 'Vive nel ') + luoghi.join(', ') + '. Si incontra esplorando le tappe.' : 'Si incontra esplorando le tappe.';
  }

  function schedaArchivio(id) {
    var e = N.eco(id);
    if (!e) return;
    var visto = stato.visti.indexOf(id) >= 0;
    var preso = stato.catturati.indexOf(id) >= 0;
    var el = N.ELEMENTI[e.elemento];
    finestra('<img src="' + N.sprite(id) + '" alt="" width="96" height="96" style="' + (visto ? '' : 'filter:brightness(0) opacity(0.6)') + '">' +
      '<span class="titolo">' + String(id).padStart(3, '0') + ' · ' + (visto ? esc(e.nome) : '???') + '</span>' +
      '<span class="tenue">' + (preso ? 'Catturato' : (visto ? 'Visto ma non catturato' : 'Non ancora incontrato')) + '</span>' +
      (visto ? '<span style="color:' + el.colore + '">' + e.elemento + ' · ' + e.rarita + '</span><p style="font-size:19px">' + esc(e.descrizione) + '</p>' : '') +
      '<p style="font-size:19px">' + esc(doveSiTrova(e)) + '</p>' +
      '<button class="contorno" data-azione="chiudi">Chiudi</button>');
  }

  // ---------- Battaglia ----------

  var battaglia = null;
  var pannello = 'mosse';
  var oggettoScelto = null;

  function viviInSquadra() { return stato.squadra.filter(function (m) { return m.vita > 0; }).length; }

  function curaTutti() { stato.squadra.forEach(function (m) { m.vita = N.statistiche(m.id, m.livello).vita; }); }

  function squadraEsausta(ritorno) {
    var perdita = Math.floor(stato.crediti * 0.25);
    finestra(
      '<img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="96" height="96">' +
      '<span class="titolo" style="color:var(--arancio)">Echi esausti</span>' +
      '<p>Ilde: «Tutti i tuoi Echi sono esausti e non possono combattere. Posso curare la vita di tutti gli Echi della squadra. Ti costerà il 25% dei crediti, come dopo una sconfitta.»</p>' +
      '<p style="color:var(--giallo)">Perderai ' + perdita + ' crediti.</p>' +
      '<button class="primario" data-azione="cura-a-pagamento">Cura la squadra</button>' +
      '<button class="contorno" data-azione="chiudi">Non ora</button>');
  }

  function pesca(lista) {
    var tot = lista.reduce(function (a, x) { return a + x.peso; }, 0);
    var r = Math.random() * tot;
    for (var i = 0; i < lista.length; i++) { r -= lista[i].peso; if (r < 0) return lista[i]; }
    return lista[lista.length - 1];
  }

  function avviaBattaglia(opz) {
    if (!viviInSquadra()) { squadraEsausta(); return; }
    battaglia = N.nuovaBattaglia(stato, opz);
    pannello = 'mosse';
    oggettoScelto = null;
    salva();
    vai('battaglia');
  }

  function esplora(id) {
    var t = trovaTappa(id);
    var base = N.livelloBase(stato);
    var scelto = pesca(t.selvatici);
    var livello = Math.max(2, base - 2 + Math.floor(Math.random() * 4));
    avviaBattaglia({ tipo: 'selvatico', sfondo: t.sfondo, ritorno: 'tappa/' + id, tappa: id, nemici: [{ id: scelto.id, livello: livello }] });
  }

  function sfida(id) {
    var t = trovaTappa(id);
    if (infoTappa(id).allenatore) return;
    var base = N.livelloBase(stato);
    var a = t.allenatore;
    avviaBattaglia({
      tipo: 'allenatore', titolo: a.nome, sprite: a.sprite, sfondo: t.sfondo, ritorno: 'tappa/' + id, tappa: id,
      premio: a.premio, frase: a.frase,
      nemici: a.squadra.map(function (x) { return { id: x.id, livello: Math.min(50, base + x.piu) }; })
    });
  }

  function simulatore() {
    var media = Math.round(stato.squadra.reduce(function (s, m) { return s + m.livello; }, 0) / stato.squadra.length);
    // Nel Simulatore compare solo Bombyra, l'Eco più facile da battere.
    var id = 7;
    battaglia = null;
    if (!viviInSquadra()) { squadraEsausta(); return; }
    var vite = stato.squadra.map(function (m) { return m.vita; });
    avviaBattaglia({ tipo: 'simulatore', sfondo: 'img/sfondi/larena_del_flusso.png', ritorno: 'avamposto', nemici: [{ id: id, livello: Math.max(2, media - 1) }] });
    if (battaglia) battaglia.viteIniziali = vite;
  }

  function trovaTappa(id) { return nodo().tappe.find(function (x) { return x.id === id; }); }

  function boxVita(c, colore, numeri) {
    var p = Math.round(c.vita / c.max * 100);
    var el = N.ELEMENTI[c.elemento];
    return '<span class="riga" style="justify-content:space-between;font-size:22px"><span>' + c.nome + '</span><span>Lv ' + c.livello + '</span></span>' +
      '<span class="riga" style="gap:6px">' + (el.icona ? '<img src="' + el.icona + '" alt="' + c.elemento + '" width="16" height="16">' : '') + '<span style="flex-grow:1">' + barra(p, coloreVita(p)) + '</span></span>' +
      (numeri ? '<span class="tenue" style="font-size:18px;text-align:right">' + c.vita + ' / ' + c.max + ' PV</span>' : '');
  }

  function schermataBattaglia() {
    var b = battaglia;
    if (!b) { vai('avamposto'); return ''; }
    var g = b.attivo(), n = b.nemico;
    var duello = b.tipo === 'duello';
    var squadraNemica = b.tipo === 'allenatore' || duello;
    var bordo = b.tipo === 'allenatore' ? 'var(--rosso)' : b.tipo === 'simulatore' ? 'var(--viola)' : duello ? 'var(--magenta)' : 'var(--ciano)';

    var testaAllenatore = squadraNemica ?
      '<div class="riga" style="position:absolute;top:10px;left:10px;right:10px;gap:10px;background:#0d0b1ae6;border:2px solid ' + bordo + ';border-radius:4px;padding:4px 8px">' +
        '<img src="' + b.sprite + '" alt="" width="36" height="36"><span style="flex-grow:1;font-size:20px">' + esc(b.titolo) + '</span>' +
        b.nemici.map(function (x, i) { return '<span style="width:10px;height:10px;border-radius:5px;background:' + (i < b.indiceNemico || (i === b.indiceNemico && n.vita <= 0) ? 'var(--viola-scuro)' : bordo) + '"></span>'; }).join('') +
      '</div>' : '';
    var topNemico = squadraNemica ? 66 : 12;

    var arena = '' +
      '<div class="arena" style="background-image:url(\'' + b.sfondo + '\')">' + testaAllenatore +
        '<div class="box-vita" style="top:' + topNemico + 'px;left:10px;border-color:var(--viola)">' + boxVita(n, null, false) + '</div>' +
        (b.fine === 'cattura' || b.fine === 'fuggito' ? '' : '<img class="sprite-nemico' + (b.colpito.nemico ? ' colpito' : '') + '" style="top:' + (topNemico + 60) + 'px" src="' + N.sprite(n.id) + '" alt="' + n.nome + '">') +
        '<img class="sprite-giocatore' + (b.colpito.giocatore ? ' colpito' : '') + '" src="' + N.sprite(g.id) + '" alt="' + g.nome + '">' +
        '<div class="box-vita" style="bottom:12px;right:10px;border-color:var(--ciano)">' + boxVita(g, null, true) + '</div>' +
      '</div>';

    var messaggio = '<div class="messaggio" style="border-color:' + bordo + '">' + b.log.map(esc).join('<br>') + '</div>';

    var comandi = '';
    if (!b.fine) {
      var forzato = b.cambioObbligato;
      if (forzato || pannello === 'cambia') {
        comandi = '<span class="etichetta">' + (forzato ? 'SCEGLI CHI MANDARE IN CAMPO' : 'CAMBIA ECO') + '</span><div class="colonna">' +
          b.squadra.map(function (c, i) {
            var p = Math.round(c.vita / c.max * 100);
            var no = c.vita <= 0 || i === b.indiceAttivo;
            return '<button class="riga" style="justify-content:flex-start;gap:10px;min-height:56px" data-azione="b-cambia" data-i="' + i + '"' + (no ? ' disabled' : '') + '>' +
              '<img src="' + N.sprite(c.id) + '" alt="" width="40" height="40"><span class="colonna" style="flex-grow:1;gap:4px;text-align:left"><span>' + c.nome + ' · Lv ' + c.livello + (c.membro && c.membro.prestito ? ' · di Ilde' : '') + (i === b.indiceAttivo ? ' · in campo' : '') + '</span>' + barra(p, coloreVita(p)) + '</span><span class="tenue" style="font-size:18px">' + c.vita + '/' + c.max + '</span></button>';
          }).join('') + '</div>' +
          (forzato ? '' : '<button class="link" data-azione="b-pannello" data-p="mosse">Annulla</button>');
      } else if (pannello === 'zaino') {
        if (!oggettoScelto) {
          var usabili = Object.keys(OGGETTI).filter(function (k) { return OGGETTI[k].battaglia && stato.zaino[k] > 0; });
          comandi = '<span class="etichetta">ZAINO</span><div class="colonna">' +
            (usabili.length ? usabili.map(function (k) {
              return '<button class="riga" style="justify-content:flex-start;gap:10px" data-azione="b-oggetto" data-k="' + k + '"><img src="' + OGGETTI[k].icona + '" alt="" width="28" height="28"><span style="flex-grow:1;text-align:left">' + OGGETTI[k].nome + '</span><span class="pixel" style="font-size:11px">×' + stato.zaino[k] + '</span></button>';
            }).join('') : '<p class="tenue">Non hai oggetti da usare in battaglia.</p>') +
            '</div><button class="link" data-azione="b-pannello" data-p="mosse">Annulla</button>';
        } else {
          comandi = '<span class="etichetta">SU QUALE ECO USI ' + OGGETTI[oggettoScelto].nome.toUpperCase() + '?</span><div class="colonna">' +
            b.squadra.map(function (c, i) {
              var ok = oggettoScelto === 'riavvio' ? c.vita <= 0 : c.vita > 0 && c.vita < c.max;
              return '<button class="riga" style="justify-content:flex-start;gap:10px" data-azione="b-usa" data-i="' + i + '"' + (ok ? '' : ' disabled') + '><img src="' + N.sprite(c.id) + '" alt="" width="36" height="36"><span style="flex-grow:1;text-align:left">' + c.nome + '</span><span class="tenue">' + c.vita + '/' + c.max + '</span></button>';
            }).join('') + '</div><button class="link" data-azione="b-pannello" data-p="zaino">Indietro</button>';
        }
      } else {
        var mosse = N.mosse(g.id, g.livello).map(function (mv) {
          if (!mv.appresa) return '<button class="mossa futura" disabled><span>' + mv.dati.nome + '</span><small>al livello ' + mv.livello + '</small></button>';
          var supporto = mv.dati.elemento === 'Supporto';
          var usata = supporto && g.usate[mv.chiave];
          var col = N.ELEMENTI[mv.dati.elemento] ? N.ELEMENTI[mv.dati.elemento].colore : supporto ? 'var(--viola)' : 'var(--ciano-chiaro)';
          return '<button class="mossa" style="border-color:' + col + '" data-azione="b-mossa" data-k="' + mv.chiave + '"' + (usata ? ' disabled' : '') + '><span>' + mv.dati.nome + '</span><small>' + (supporto ? (usata ? 'già usata' : 'Supporto · una volta') : mv.dati.elemento + ' · ' + mv.dati.potenza) + '</small></button>';
        }).join('');
        var selv = b.tipo === 'selvatico';
        comandi = '<div class="griglia-2">' + mosse + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(' + (selv ? 4 : b.tipo === 'simulatore' ? 3 : 2) + ',minmax(0,1fr));gap:8px">' +
            '<button data-azione="b-pannello" data-p="cambia">Cambia</button>' +
            (duello ? '' : '<button data-azione="b-pannello" data-p="zaino">Zaino</button>') +
            (selv ? '<button class="contorno riga" style="gap:2px" data-azione="b-cristallo"' + (stato.zaino.cristallo > 0 ? '' : ' disabled') + '><img src="img/icone/cristallo.png" alt="Cristallo" width="20" height="20">×' + (stato.zaino.cristallo || 0) + '</button>' : '') +
            (b.tipo !== 'allenatore' ? '<button data-azione="b-fuga">' + (selv ? 'Fuggi' : duello ? 'Arrenditi' : 'Esci') + '</button>' : '') +
          '</div>' +
          (duello ? '<p class="tenue" style="font-size:18px">Duello ' + (b.modo === 'equo' ? 'equo' : 'libero') + '. Nei duelli non si usano oggetti e non si cattura.</p>' : '') +
          (b.tipo === 'allenatore' ? '<p class="tenue" style="font-size:18px">Contro un allenatore non puoi catturare Echi né fuggire.</p>' : '') +
          (selv && b.tentativi ? '<p class="tenue" style="font-size:18px">Tentativi di cattura ' + b.tentativi + ' di 3.</p>' : '') +
          bottoneAudio();
      }
    }

    // L'animazione del colpo si vede una volta sola, subito dopo l'attacco.
    b.colpito = {};
    return arena + messaggio + comandi;
  }

  function azioneBattaglia(azione) {
    N.turno(stato, battaglia, azione);
    N.suoni(battaglia.suoni);
    pannello = 'mosse';
    oggettoScelto = null;
    salva();
    mostra();
    if (battaglia.fine) setTimeout(fineBattaglia, 650 + Math.max(0, battaglia.suoni.length - 1) * 350);
  }

  function fineBattaglia() {
    var b = battaglia;
    if (!b || b.chiusa) return;
    b.chiusa = true;
    var livello = b.risultato.some(function (x) { return x.indexOf('sale al livello') >= 0; });
    if (b.fine === 'vittoria' || b.fine === 'cattura') N.suoni(livello ? ['vittoria', null, null, 'livello'] : ['vittoria']);
    else if (b.fine === 'sconfitta' || b.fine === 'sconfitta-duello') N.suono('sconfitta');
    var righe = b.risultato.map(function (r) { return '<p class="successo">' + esc(r) + '</p>'; }).join('');
    var ritorno = b.ritorno;
    var bottoni = '<button class="primario" data-azione="b-esci">' + (ritorno === 'avamposto' ? 'Torna all\'Avamposto' : 'Torna alla tappa') + '</button>';
    var esploraAncora = b.tipo === 'selvatico' ? '<button class="contorno" data-azione="b-ancora">Esplora ancora</button>' : '';

    if (b.tipo === 'duello') { fineDuello(b); return; }

    if (b.tipo === 'simulatore' && b.viteIniziali) {
      stato.squadra.forEach(function (m, i) { if (b.viteIniziali[i] != null) m.vita = Math.min(b.viteIniziali[i], N.statistiche(m.id, m.livello).vita); });
    }

    if (b.fine === 'sconfitta') {
      var perdita = Math.floor(stato.crediti * 0.25);
      stato.crediti -= perdita;
      curaTutti();
      var aiuto = '';
      if (b.custode && stato.nodiCompletati.indexOf(nodo().numero) < 0) {
        stato.sconfitteCustode++;
        if (stato.sconfitteCustode === 2) aiuto = ' ' + nomeBreveCustode() + ' è molto forte. La prossima volta ti presterò uno dei miei Echi.';
      }
      salva();
      battaglia = null;
      finestra(
        '<img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="96" height="96">' +
        '<span class="titolo" style="color:var(--arancio)">Sconfitta</span>' +
        '<p>Ilde: «Ti ho riportato all\'Avamposto. Ho curato la vita di tutti gli Echi della squadra. Il viaggio di ritorno ti è costato ' + perdita + ' crediti.' + aiuto + '»</p>' +
        '<button class="primario" data-azione="vai" data-dove="avamposto">Torna all\'Avamposto</button>');
      return;
    }
    if (b.fine === 'fine-simulazione') {
      salva();
      finestra('<span class="titolo" style="color:var(--viola)">Simulazione finita</span><p>I tuoi Echi sono esausti nel Simulatore. Nella realtà non hai perso nulla e la squadra è come prima.</p>' + bottoni);
      return;
    }
    if (b.fine === 'vittoria' && b.custode) {
      var primaVolta = completaNodo();
      battaglia = null;
      finestra('<img src="' + b.sprite + '" alt="" width="96" height="96"><span class="titolo" style="color:var(--verde)">' + (primaVolta ? 'Nodo completato!' : 'Rivincita vinta!') + '</span>' +
        '<p>' + esc(b.titolo) + ': «' + (primaVolta ? 'Il Frammento di Chiave è tuo. Il Diapason si è ricaricato e Ricalibra è di nuovo disponibile.' : 'Sei ancora più forte di prima. Il Diapason si è ricaricato.') + '»</p>' + righe +
        '<button class="primario" data-azione="vai" data-dove="fine">' + (primaVolta ? 'Ricevi le coordinate' : 'Rivedi coordinate e codice') + '</button>');
      return;
    }
    if (b.fine === 'vittoria' && b.tipo === 'allenatore') {
      infoTappa(b.tappa).allenatore = true;
      salva();
      finestra('<img src="' + b.sprite + '" alt="" width="96" height="96"><span class="titolo" style="color:var(--verde)">Vittoria!</span><p>' + esc(b.titolo) + ' si arrende. «Sei più forte di quanto pensassi.»</p>' + righe + bottoni);
      return;
    }
    if (b.fine === 'vittoria') {
      salva();
      finestra('<img src="' + N.sprite(b.attivo().id) + '" alt="" width="96" height="96"><span class="titolo" style="color:var(--verde)">Vittoria!</span>' + righe + esploraAncora + bottoni);
      return;
    }
    if (b.fine === 'cattura') {
      salva();
      finestra('<img src="' + N.sprite(b.nemico.id) + '" alt="" width="104" height="104"><span class="titolo" style="color:var(--verde)">Eco catturato!</span>' + righe + esploraAncora + bottoni);
      return;
    }
    salva();
    var testo = b.fine === 'fuggito' ? b.nemico.nome + ' è fuggito.' : 'Sei uscito dalla battaglia.';
    finestra('<span class="titolo">Fine dell\'incontro</span><p>' + esc(testo) + '</p>' + esploraAncora + bottoni);
  }

  // ---------- Duelli di Risonanza ----------

  var TITOLI = [
    { nome: 'Novizio', punti: 0 },
    { nome: 'Sintonizzatore', punti: 30 },
    { nome: 'Veterano', punti: 100 },
    { nome: 'Maestro della Trama', punti: 250 }
  ];
  var PUNTI_DUELLO = { libero: 10, equo: 15 };
  var LIVELLO_EQUO = 30;

  function titolo(punti) {
    var t = TITOLI[0];
    TITOLI.forEach(function (x) { if (punti >= x.punti) t = x; });
    return t;
  }

  var ritornoDuelli = 'inizio';
  var modoDuello = 'libero';

  function schermataDuelli() {
    var indietro = '<div class="riga"><button class="indietro" data-azione="vai" data-dove="' + ritornoDuelli + '" aria-label="Indietro">‹</button><span class="titolo" style="font-size:12px">Duelli di Risonanza</span></div>';
    if (!stato || !stato.introFatta) {
      return indietro +
        '<p>Per sfidare un altro Sintonizzatore ti serve una squadra. Inizia una partita in un Nodo oppure carica il tuo Codice Sintonizzatore.</p>' +
        '<button class="primario" data-azione="vai" data-dove="inizio">Torna all\'inizio</button>' +
        '<button class="contorno" data-azione="vai" data-dove="carica">Carica codice Sintonizzatore</button>';
    }
    return indietro +
      '<p>Sfida la squadra di un amico con il suo Codice Sintonizzatore. Il computer guida gli Echi del tuo avversario. I duelli non danno esperienza, non usano oggetti e non costano nulla.</p>' +
      '<div class="box colonna" style="gap:8px">' +
        '<span class="etichetta">LA TUA SQUADRA · ' + esc(titolo(stato.punti).nome.toUpperCase()) + '</span>' +
        '<div class="riga" style="gap:6px;justify-content:space-around">' + stato.squadra.map(function (m) {
          return '<span class="colonna centro" style="align-items:center;gap:0;font-size:18px"><img src="' + N.sprite(m.id) + '" alt="" width="56" height="56">Lv ' + m.livello + '</span>';
        }).join('') + '</div>' +
      '</div>' +
      '<div class="colonna"><label for="codice-duello" class="etichetta">CODICE DEL TUO AVVERSARIO</label>' +
        '<input id="codice-duello" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="NE1-XXXXX-XXXXX-...">' +
        '<button class="contorno" data-azione="scanner" data-input="codice-duello">Inquadra il QR</button></div>' +
      '<span class="etichetta">MODALITÀ</span>' +
      '<div class="griglia-2">' +
        bottoneModo('libero', 'Libero', 'Livelli veri') +
        bottoneModo('equo', 'Equo', 'Tutti al livello ' + LIVELLO_EQUO) +
      '</div>' +
      '<p class="tenue" style="font-size:18px">Nel duello equo conta solo la strategia. Ogni nuova vittoria vale ' + PUNTI_DUELLO.libero + ' Punti Risonanza in modalità libera e ' + PUNTI_DUELLO.equo + ' in modalità equa. Battere di nuovo la stessa squadra non dà altri punti.</p>' +
      '<span id="msg-duello" class="errore" style="min-height:22px"></span>' +
      '<button class="primario" style="background:var(--magenta);box-shadow:0 4px 0 #7a1050" data-azione="duello">Inizia il duello</button>' +
      '<button class="link" data-azione="codice-riserva">Mostra il mio codice per farmi sfidare</button>';
  }

  function bottoneModo(k, nome, testo) {
    return '<button class="modo' + (modoDuello === k ? ' scelto' : '') + '" data-azione="modo-duello" data-k="' + k + '"><span class="colonna" style="gap:2px"><span>' + nome + '</span><small class="tenue" style="font-size:17px">' + testo + '</small></span></button>';
  }

  function firmaSquadra(squadra) {
    return squadra.map(function (m) { return m.id + ':' + m.livello; }).join(',');
  }

  function avviaDuello() {
    var msg = document.getElementById('msg-duello');
    var testo = document.getElementById('codice-duello').value;
    if (!testo.trim()) { msg.textContent = 'Scrivi il codice del tuo avversario oppure inquadra il suo QR.'; return; }
    var d = N.leggiCodice(testo);
    if (d.errore) { msg.textContent = d.errore; return; }
    var equo = modoDuello === 'equo';
    var mia = stato.squadra.map(function (m) {
      var lv = equo ? LIVELLO_EQUO : m.livello;
      return { id: m.id, livello: lv, esp: 0, vita: N.statistiche(m.id, lv).vita };
    });
    var rivale = titolo(d.punti || 0).nome;
    battaglia = N.nuovaBattaglia(stato, {
      tipo: 'duello', titolo: d.nome ? d.nome + ' · ' + rivale : 'Rivale ' + rivale, sprite: 'img/personaggi/allenatore.png',
      sfondo: 'img/sfondi/larena_del_flusso.png', ritorno: 'duelli', squadra: mia,
      nemici: d.squadra.map(function (m) { return { id: m.id, livello: equo ? LIVELLO_EQUO : m.livello }; })
    });
    battaglia.modo = modoDuello;
    battaglia.nomeRivale = d.nome || 'Il tuo rivale';
    battaglia.firma = modoDuello + '|' + firmaSquadra(d.squadra);
    battaglia.stessa = firmaSquadra(d.squadra) === firmaSquadra(stato.squadra);
    pannello = 'mosse';
    oggettoScelto = null;
    salva();
    vai('battaglia');
  }

  function fineDuello(b) {
    var torna = '<button class="primario" data-azione="vai" data-dove="duelli">Torna ai Duelli</button>';
    if (b.fine === 'vittoria') {
      stato.duelli.vinti++;
      var righe;
      if (b.stessa) {
        righe = 'Hai sfidato una squadra uguale alla tua. La vittoria conta ma non dà Punti Risonanza.';
      } else if (stato.battuti.indexOf(b.firma) >= 0) {
        righe = 'Avevi già battuto questa squadra in questa modalità. La vittoria conta ma non dà nuovi punti.';
      } else {
        var prima = titolo(stato.punti).nome;
        var guadagno = PUNTI_DUELLO[b.modo];
        stato.punti += guadagno;
        stato.battuti.push(b.firma);
        if (stato.battuti.length > 300) stato.battuti.shift();
        righe = 'Ricevi ' + guadagno + ' Punti Risonanza. Ora ne hai ' + stato.punti + '.';
        var dopo = titolo(stato.punti).nome;
        if (dopo !== prima) righe += ' Nuovo titolo sbloccato: ' + dopo + '!';
      }
      salva();
      battaglia = null;
      finestra('<img src="' + N.sprite(b.attivo().id) + '" alt="" width="96" height="96"><span class="titolo" style="color:var(--verde)">Duello vinto!</span>' +
        '<p>' + esc(b.nomeRivale || b.titolo) + ': «Bella sfida. La prossima volta sarò pronto.»</p><p class="successo">' + esc(righe) + '</p>' + torna);
      return;
    }
    stato.duelli.persi++;
    salva();
    battaglia = null;
    finestra('<img src="img/personaggi/allenatore.png" alt="" width="96" height="96"><span class="titolo" style="color:var(--arancio)">Duello perso</span>' +
      '<p>' + (b.fine === 'resa' ? 'Ti sei arreso.' : 'La squadra avversaria ha vinto.') + ' Nei Duelli di Risonanza non perdi crediti e i tuoi Echi restano come prima.</p>' + torna);
  }

  // ---------- Profilo e Parola di Risonanza ----------

  function schermataProfilo() {
    var t = titolo(stato.punti);
    var i = TITOLI.indexOf(t);
    var prossimo = TITOLI[i + 1];
    var perc = prossimo ? Math.round((stato.punti - t.punti) / (prossimo.punti - t.punti) * 100) : 100;
    var nodi = Object.keys(N.NODI).sort().map(function (k) {
      var nd = N.NODI[k];
      var fatto = stato.nodiCompletati.indexOf(nd.numero) >= 0;
      var sig = stato.sigilli.indexOf(nd.numero) >= 0;
      return '<div class="box riga" style="gap:10px">' +
        '<span class="colonna" style="flex-grow:1;gap:2px"><span class="etichetta">NODO ' + nd.numero + '</span><span>' + esc(nd.nome) + '</span></span>' +
        '<img src="img/icone/frammento.png" alt="Frammento" width="32" height="32" style="opacity:' + (fatto ? 1 : 0.2) + '">' +
        '<img src="img/icone/sigillo.png" alt="Sigillo" width="32" height="32" style="opacity:' + (sig ? 1 : 0.2) + '">' +
      '</div>';
    }).join('');
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="titolo" style="font-size:12px">Profilo</span></div>' +
      '<div class="box riga" style="justify-content:space-between;gap:8px">' +
        '<span class="colonna" style="gap:4px"><span class="etichetta">NOME</span><span class="pixel" style="font-size:14px;word-break:break-all">' + esc(nomeGiocatore()) + '</span></span>' +
        '<button class="link" data-azione="cambia-nome">Cambia</button>' +
      '</div>' +
      '<div class="box colonna" style="gap:8px;border:2px solid var(--magenta)">' +
        '<span class="etichetta" style="color:var(--magenta)">TITOLO</span>' +
        '<span class="pixel" style="font-size:15px">' + t.nome + '</span>' +
        '<span>' + stato.punti + ' Punti Risonanza</span>' +
        barra(perc, 'var(--magenta)') +
        '<span class="tenue" style="font-size:18px">' + (prossimo ? 'Mancano ' + (prossimo.punti - stato.punti) + ' punti per diventare ' + prossimo.nome + '.' : 'Hai raggiunto il titolo più alto.') + '</span>' +
      '</div>' +
      '<div class="griglia-2">' +
        voceProfilo(stato.frammenti, 'Frammenti') +
        voceProfilo(stato.catturati.length + '/' + N.ECHI.length, 'Echi catturati') +
        voceProfilo(stato.duelli.vinti, 'Duelli vinti') +
        voceProfilo(stato.duelli.persi, 'Duelli persi') +
      '</div>' +
      '<button class="contorno" style="border-color:var(--magenta);color:var(--magenta)" data-azione="cartolina">Crea la Cartolina di Risonanza</button>' +
      '<span class="etichetta">FRAMMENTI E SIGILLI</span>' +
      '<div class="colonna">' + nodi + '</div>' +
      '<div class="box colonna" style="gap:10px">' +
        '<label for="parola" class="etichetta" style="color:var(--magenta)">PAROLA DI RISONANZA</label>' +
        '<p style="font-size:19px">La trovi scritta sul logbook del contenitore. Ogni parola dà un sigillo e la prima sblocca un Eco speciale.</p>' +
        '<input id="parola" type="text" autocomplete="off" spellcheck="false" placeholder="Scrivi la parola">' +
        '<span id="msg-parola" class="errore" style="min-height:22px"></span>' +
        '<button class="primario" style="background:var(--magenta);box-shadow:0 4px 0 #7a1050" data-azione="parola">Fai risuonare</button>' +
      '</div>' +
      '<span class="etichetta">TITOLI</span>' +
      '<div class="colonna" style="gap:6px">' + TITOLI.map(function (x) {
        var ok = stato.punti >= x.punti;
        return '<div class="riga" style="justify-content:space-between;font-size:20px;color:' + (ok ? 'var(--bianco)' : 'var(--viola)') + '"><span>' + (ok ? '★ ' : '☆ ') + x.nome + '</span><span>' + x.punti + ' punti</span></div>';
      }).join('') + '</div>';
  }

  function voceProfilo(valore, nome) {
    return '<div class="box colonna centro" style="gap:2px;align-items:center"><span class="pixel" style="font-size:14px">' + valore + '</span><span class="tenue" style="font-size:18px">' + nome + '</span></div>';
  }

  function provaParola() {
    var input = document.getElementById('parola');
    var msg = document.getElementById('msg-parola');
    var p = normalizza(input.value);
    if (!p) { msg.textContent = 'Scrivi la parola che hai trovato nel contenitore.'; return; }
    var nodi = Object.keys(N.NODI).map(function (k) { return N.NODI[k]; }).filter(function (nd) { return nd.parola; });
    Promise.all(nodi.map(function (nd) { return sha256(nd.sale + 'parola|' + p); })).then(function (hash) {
      var nd = null;
      hash.forEach(function (h, i) { if (h === nodi[i].parola) nd = nodi[i]; });
      if (!nd) { msg.textContent = 'La parola non risuona. Controlla di averla scritta come sul logbook.'; return; }
      if (stato.sigilli.indexOf(nd.numero) >= 0) { msg.textContent = 'Hai già il sigillo di questo Nodo.'; return; }
      stato.sigilli.push(nd.numero);
      var testo = 'Ricevi il sigillo del Nodo ' + nd.numero + '.';
      var img = '<img src="img/icone/sigillo.png" alt="" width="80" height="80">';
      // Ogni Nodo può avere il proprio Eco segreto nel campo ecoSegreto. Senza campo vale Iridia, come nel Nodo 01.
      var idSegreto = nd.ecoSegreto || 13;
      if (stato.catturati.indexOf(idSegreto) < 0) {
        var media = Math.round(stato.squadra.reduce(function (a, m) { return a + m.livello; }, 0) / stato.squadra.length);
        var lv = Math.max(5, media);
        var inSquadra = stato.squadra.length < 4;
        var nomeSegreto = N.eco(idSegreto).nome;
        aggiungiEco(idSegreto, lv);
        img = '<img src="' + N.sprite(idSegreto) + '" alt="' + esc(nomeSegreto) + '" width="120" height="120">';
        testo = 'La luce si scompone in mille colori. ' + nomeSegreto + ', l\'Eco speciale, si mostra solo a chi trova la Parola. ' + nomeSegreto + ' arriva al livello ' + lv + (inSquadra ? ' ed entra nella tua squadra.' : ' e va nel deposito dell\'Archivio perché la squadra è piena.') + ' Ricevi anche il sigillo del Nodo ' + nd.numero + '.';
      }
      salva();
      N.suono('speciale');
      finestra(img + '<span class="titolo" style="color:var(--magenta)">La Parola risuona!</span><p>' + esc(testo) + '</p>' +
        '<button class="primario" data-azione="vai" data-dove="profilo">Fantastico</button>');
    });
  }

  // ---------- Lettura del QR con la fotocamera ----------

  var scanner = null;

  function caricaJsQR() {
    if (window.jsQR) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = 'js/vendor/jsqr.js';
      s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }

  function fermaScanner() {
    if (!scanner) return;
    scanner.attivo = false;
    if (scanner.stream) scanner.stream.getTracks().forEach(function (t) { t.stop(); });
    scanner = null;
  }

  function apriScanner(idInput) {
    finestra('<span class="titolo" style="font-size:12px">Inquadra il QR</span>' +
      '<div class="scanner"><video id="video-qr" playsinline muted></video></div>' +
      '<p id="msg-qr" class="tenue">Inquadra il codice QR del Codice Sintonizzatore. Può essere sul telefono di un amico o in una foto.</p>' +
      '<button class="contorno" data-azione="chiudi">Annulla</button>');
    var msg = function (t) { var el = document.getElementById('msg-qr'); if (el) { el.textContent = t; el.className = 'errore'; } };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      msg('Questo browser non può usare la fotocamera. Scrivi il codice a mano.');
      return;
    }
    var mio = { attivo: true, stream: null };
    scanner = mio;
    var tela = document.createElement('canvas');
    var ctx = tela.getContext('2d', { willReadFrequently: true });
    caricaJsQR().then(function () {
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    }).then(function (stream) {
      if (!mio.attivo) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      mio.stream = stream;
      var video = document.getElementById('video-qr');
      video.srcObject = stream;
      video.play();
      var giro = function () {
        if (!mio.attivo) return;
        if (video.readyState >= 2 && video.videoWidth) {
          var scala = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
          tela.width = Math.round(video.videoWidth * scala);
          tela.height = Math.round(video.videoHeight * scala);
          ctx.drawImage(video, 0, 0, tela.width, tela.height);
          var img = ctx.getImageData(0, 0, tela.width, tela.height);
          var qr = window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
          if (qr && qr.data) {
            if (/^\s*NE\d/i.test(qr.data)) {
              var input = document.getElementById(idInput);
              if (input) input.value = qr.data.trim();
              chiudiFinestra();
              avviso('Codice letto. Controlla e conferma.');
              return;
            }
            msg('Questo QR non è un Codice Sintonizzatore di Neoria.');
          }
        }
        requestAnimationFrame(giro);
      };
      requestAnimationFrame(giro);
    }).catch(function () {
      msg('Non riesco ad aprire la fotocamera. Controlla il permesso nelle impostazioni del browser oppure scrivi il codice a mano.');
    });
  }

  // ---------- Diario di Ilde ----------

  function schermataDiario() {
    var nd = nodo();
    var pagine = nd.tappe.filter(function (t) { return t.diario; }).map(function (t) {
      return { pagina: t.diario, aperta: infoTappa(t.id).aperta, dove: 'alla tappa ' + t.numero + ', ' + t.nome };
    });
    if (nd.custode.diario) pagine.push({ pagina: nd.custode.diario, aperta: stato.nodiCompletati.indexOf(nd.numero) >= 0, dove: 'sconfiggendo la Custode' });
    var trovate = pagine.filter(function (p) { return p.aperta; }).length;
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="titolo" style="font-size:12px">Diario di Ilde</span></div>' +
      '<div class="box riga" style="padding:10px 12px"><img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="56" height="56" style="flex-shrink:0"><p style="font-size:20px">Ilde: «Ho perso le pagine del mio diario lungo il Nodo. Ogni tappa che apri me ne restituisce una.»</p></div>' +
      '<span class="etichetta">PAGINE TROVATE · ' + trovate + ' SU ' + pagine.length + '</span>' +
      pagine.map(function (p, i) {
        if (!p.aperta) return '<div class="box colonna" style="gap:4px;border:2px dashed var(--viola-scuro);background:transparent"><span class="etichetta" style="color:var(--viola)">PAGINA ' + (i + 1) + '</span><p class="tenue">Pagina strappata. La ritrovi ' + esc(p.dove) + '.</p></div>';
        return '<div class="box colonna" style="gap:8px;border:2px solid var(--giallo);background:#221d10"><span class="etichetta" style="color:var(--giallo)">PAGINA ' + (i + 1) + '</span><span class="pixel" style="font-size:11px">' + esc(p.pagina.titolo) + '</span><p style="font-size:21px;line-height:1.2">' + esc(p.pagina.testo) + '</p></div>';
      }).join('');
  }

  // ---------- Crediti ----------

  var PROFILO_GEOCACHING = 'https://www.geocaching.com/p/?guid=4bb11831-ebe7-46f3-af40-4f0d8afc661c&wid=571badba-ae7d-443b-b36c-d1a62cfb98b3&ds=2';

  function schermataCrediti() {
    var ritorno = stato && stato.introFatta ? 'avamposto' : 'inizio';
    var voce = function (titolo, testo) { return '<div class="box colonna" style="gap:6px"><span class="etichetta">' + titolo + '</span><p style="font-size:20px">' + testo + '</p></div>'; };
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="' + ritorno + '" aria-label="Indietro">‹</button><span class="titolo" style="font-size:12px">Crediti</span></div>' +
      '<div class="colonna centro" style="align-items:center;gap:10px"><img src="img/icone/logo.png" alt="Neoria" width="216" height="60"><p>Una serie di geocache ideata da Ghepso.</p></div>' +
      '<div class="box colonna" style="gap:10px;border:2px solid var(--ciano)">' +
        '<span class="etichetta" style="color:var(--ciano)">CONTATTI E SEGNALAZIONI</span>' +
        '<p style="font-size:20px">Hai trovato un problema in una tappa o nell\'app? Controlla la pagina della cache su Geocaching e scrivi un messaggio privato a Ghepso dalla sua pagina profilo.</p>' +
        '<a class="bottone contorno" href="' + PROFILO_GEOCACHING + '" target="_blank" rel="noopener">Profilo di Ghepso su Geocaching</a>' +
      '</div>' +
      voce('STORIA, GIOCO E DISEGNI', 'Gli Echi, i personaggi, i luoghi e la storia di Neoria sono originali. Il gioco è stato sviluppato da Ghepso con l\'aiuto di Claude, un assistente di intelligenza artificiale.') +
      voce('SUONI', 'I suoni sono generati direttamente dall\'app con il sintetizzatore del browser e non usano file audio di altri autori.') +
      voce('CARATTERI', 'VT323 di Peter Hull e Press Start 2P di CodeMan38 sono distribuiti con la licenza SIL Open Font License 1.1.') +
      voce('LIBRERIE', 'qrcode-generator di Kazuhiko Arase disegna i codici QR con la licenza MIT. jsQR di Cosmo Wolfe legge i codici QR con la licenza Apache 2.0. I testi delle licenze sono nella cartella del progetto su GitHub.') +
      voce('PRIVACY', 'L\'app non usa il GPS e non chiede registrazioni. La partita resta salvata solo nel tuo telefono. La fotocamera si accende solo quando scegli di inquadrare un codice QR e le immagini non lasciano mai il telefono.') +
      '<p class="tenue centro" style="font-size:18px">Neoria è gratuita e non ha pubblicità.</p>';
  }

  // ---------- Nome e Cartolina di Risonanza ----------

  function chiediNome() {
    finestra('<span class="titolo" style="font-size:12px">Cambia nome</span>' +
      '<div class="colonna" style="align-self:stretch;text-align:left"><label for="nuovo-nome" class="etichetta">IL TUO NOME</label>' +
      '<input id="nuovo-nome" type="text" maxlength="16" spellcheck="false" value="' + esc(stato.nome || '') + '">' +
      '<span id="msg-nuovo-nome" class="errore" style="min-height:22px"></span>' +
      '<span class="tenue" style="font-size:18px">Al massimo 16 caratteri tra lettere, numeri, spazi e trattini.</span></div>' +
      '<button class="primario" data-azione="salva-nome">Salva</button>' +
      '<button class="contorno" data-azione="chiudi">Annulla</button>');
  }

  function caricaImmagine(src) {
    return new Promise(function (ok) {
      var i = new Image();
      i.onload = function () { ok(i); };
      i.onerror = function () { ok(null); };
      i.src = src;
    });
  }

  function disegnaCartolina() {
    var nd = nodo();
    var W = 480, H = 320, S = 2;
    var tela = document.createElement('canvas');
    tela.width = W * S; tela.height = H * S;
    var x = tela.getContext('2d');
    x.scale(S, S);
    x.imageSmoothingEnabled = false;
    var fonti = document.fonts ? Promise.all([document.fonts.load('12px "Press Start 2P"'), document.fonts.load('22px VT323')]).catch(function () {}) : Promise.resolve();
    var fatto = stato.nodiCompletati.indexOf(nd.numero) >= 0;
    var sigillo = stato.sigilli.indexOf(nd.numero) >= 0;
    var fonti_img = [nd.santuario.sfondo, 'img/icone/frammento.png', 'img/icone/sigillo.png'].concat(stato.squadra.map(function (m) { return N.sprite(m.id); }));
    return fonti.then(function () { return Promise.all(fonti_img.map(caricaImmagine)); }).then(function (im) {
      var sf = im[0];
      x.fillStyle = '#1f1d3a'; x.fillRect(0, 0, W, H);
      if (sf) { var sc = Math.max(W / sf.width, H / sf.height); x.drawImage(sf, (W - sf.width * sc) / 2, (H - sf.height * sc) / 2, sf.width * sc, sf.height * sc); }
      x.fillStyle = 'rgba(13,11,26,0.35)'; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(13,11,26,0.88)'; x.fillRect(0, 0, W, 40); x.fillRect(0, H - 104, W, 104);
      x.strokeStyle = '#ff3fa4'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
      x.strokeStyle = '#2fe0ff'; x.lineWidth = 2; x.strokeRect(9, 9, W - 18, H - 18);
      x.textBaseline = 'alphabetic';
      x.fillStyle = '#2fe0ff'; x.font = '9px "Press Start 2P"'; x.textAlign = 'left';
      x.fillText(N.tr('NEORIA · CARTOLINA DI RISONANZA'), 20, 30);
      // Squadra
      var n = stato.squadra.length, lato = 84, passo = 104;
      var inizio = (W - (n * passo - (passo - lato))) / 2;
      stato.squadra.forEach(function (m, i) {
        var img = im[3 + i], px = inizio + i * passo, py = 56;
        x.fillStyle = 'rgba(13,11,26,0.55)'; x.beginPath(); x.ellipse(px + lato / 2, py + lato - 4, lato / 2.4, 8, 0, 0, Math.PI * 2); x.fill();
        if (img) x.drawImage(img, px, py, lato, lato);
        x.font = '20px VT323'; x.textAlign = 'center';
        [[N.eco(m.id).nome, 18, '#f4f1ff'], ['Lv ' + m.livello, 36, '#ffd23f']].forEach(function (riga) {
          x.fillStyle = '#0d0b1a'; x.fillText(riga[0], px + lato / 2 + 1, py + lato + riga[1] + 1);
          x.fillStyle = riga[2]; x.fillText(riga[0], px + lato / 2, py + lato + riga[1]);
        });
      });
      // Giocatore e Nodo
      var t = titolo(stato.punti).nome;
      x.textAlign = 'left';
      x.fillStyle = '#f4f1ff'; x.font = '15px "Press Start 2P"'; x.fillText(nomeGiocatore(), 20, H - 72);
      x.fillStyle = '#ffd23f'; x.font = '22px VT323'; x.fillText(N.tr(t + ' · ' + stato.punti + ' Punti Risonanza'), 20, H - 48);
      x.fillStyle = '#b8f6ff'; x.fillText(N.tr('Nodo ' + nd.numero + ' · ' + nd.nome), 20, H - 26);
      var oggi = new Date();
      var data = String(oggi.getDate()).padStart(2, '0') + '/' + String(oggi.getMonth() + 1).padStart(2, '0') + '/' + oggi.getFullYear();
      x.textAlign = 'right'; x.fillStyle = '#b8f6ff'; x.fillText(data, W - 20, H - 26);
      if (fatto && im[1]) x.drawImage(im[1], W - 92, H - 92, 32, 32);
      if (sigillo && im[2]) x.drawImage(im[2], W - 54, H - 92, 32, 32);
      return tela;
    });
  }

  var cartolina = null;

  function mostraCartolina() {
    finestra('<span class="titolo" style="font-size:12px">Cartolina di Risonanza</span><p>Preparazione della cartolina...</p>');
    disegnaCartolina().then(function (tela) {
      tela.toBlob(function (blob) {
        if (cartolina) URL.revokeObjectURL(cartolina.url);
        cartolina = { blob: blob, url: URL.createObjectURL(blob) };
        N.suono('sblocco');
        finestra('<span class="titolo" style="font-size:12px;color:var(--magenta)">Cartolina di Risonanza</span>' +
          '<img id="img-cartolina" src="' + cartolina.url + '" alt="Cartolina di Risonanza" style="width:100%;border-radius:4px">' +
          '<p style="font-size:19px">Salva la cartolina nel telefono. Se ti va puoi allegarla come foto al tuo log su Geocaching. Puoi anche tenere premuto sull\'immagine per salvarla.</p>' +
          '<button class="primario" data-azione="salva-cartolina">Salva la cartolina</button>' +
          '<button class="contorno" data-azione="chiudi">Chiudi</button>');
      }, 'image/png');
    });
  }

  function salvaCartolina() {
    if (!cartolina) return;
    var nome = 'neoria-cartolina-nodo' + nodo().numero + '.png';
    var file = null;
    try { file = new File([cartolina.blob], nome, { type: 'image/png' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: N.tr('Cartolina di Risonanza') }).catch(function () { /* condivisione annullata */ });
      return;
    }
    var a = document.createElement('a');
    a.href = cartolina.url; a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- Ricalibra ----------

  function chiediRicalibra() {
    if (stato.ricalibraUsata) {
      finestra('<img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="96" height="96"><span class="titolo">Ricalibra già usata</span>' +
        '<p>Ilde: «Il Diapason ha bisogno di energia. Potrai ricalibrarlo di nuovo dopo aver battuto la Custode del Nodo. Fino ad allora usa le Ricariche.»</p>' +
        '<button class="primario" data-azione="chiudi">Ho capito</button>');
      return;
    }
    finestra('<img src="img/personaggi/ilde.png" alt="Ilde Vanta" width="96" height="96"><span class="titolo" style="color:var(--ciano)">Ricalibra</span>' +
      '<p>Ilde: «Ricalibra cura tutti i punti vita di tutti gli Echi della tua squadra, anche quelli esausti. Posso farlo una sola volta in questo Nodo. Tornerà disponibile solo dopo che avrai battuto la Custode. Sei sicuro di volerla usare adesso?»</p>' +
      '<button class="primario" data-azione="ricalibra-si">Sì, cura tutta la squadra</button>' +
      '<button class="contorno" data-azione="chiudi">No, la tengo per dopo</button>');
  }

  function ricalibra() {
    curaTutti();
    stato.ricalibraUsata = true;
    salva();
    mostra();
    avviso('Ricalibra completata. Tutti gli Echi hanno la vita al massimo.');
  }

  // ---------- Scansione del Diapason ----------

  var scansione = null;

  function apriScansione(id) {
    var info = infoTappa(id);
    if (info.cercato) return;
    scansione = { tappa: id, tentativi: 2, provate: [], spente: [], obiettivo: Math.floor(Math.random() * 9), esito: null, messaggio: 'Il Diapason capta un segnale debole. Tocca la casella dove pensi sia nascosto qualcosa. Hai due tentativi.' };
    vai('scansione/' + id);
  }

  function vicino(a, b) {
    return Math.abs(a % 3 - b % 3) <= 1 && Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) <= 1;
  }

  function tentaScansione(i) {
    var s = scansione;
    if (!s || s.esito || s.provate.indexOf(i) >= 0) return;
    var info = infoTappa(s.tappa);
    info.cercato = true;
    s.provate.push(i);
    if (i === s.obiettivo) {
      var r = Math.random();
      var t = trovaTappa(s.tappa);
      // Quando trovi l'oggetto, 4 volte su 5 è utile e 1 volta su 5 è una cianfrusaglia.
      if (r < 0.8) {
        var k = t.ricerca.utili[Math.floor(Math.random() * t.ricerca.utili.length)];
        s.esito = { tipo: 'utile', chiave: k };
        stato.zaino[k] = (stato.zaino[k] || 0) + 1;
        s.messaggio = 'Trovato! Nascosto ' + t.ricerca.luogo + ' c\'era un ' + OGGETTI[k].nome + '.';
      } else {
        var junk = ['scarpone', 'floppy', 'tazza', 'telecomando'];
        var j = junk[Math.floor(Math.random() * junk.length)];
        s.esito = { tipo: 'cianfrusaglia', chiave: j };
        stato.zaino[j] = (stato.zaino[j] || 0) + 1;
        s.messaggio = 'Trovato qualcosa... ' + OGGETTI[j].nome + '. ' + OGGETTI[j].testo + ' Il Negozio potrebbe comprarlo.';
      }
      N.suono(s.esito.tipo === 'utile' ? 'sblocco' : 'tocco');
    } else {
      s.tentativi--;
      if (s.tentativi > 0) {
        // Dopo il primo errore tre caselle vuote si spengono.
        var vuote = [];
        for (var c = 0; c < 9; c++) if (c !== s.obiettivo && s.provate.indexOf(c) < 0) vuote.push(c);
        while (s.spente.length < 3 && vuote.length) s.spente.push(vuote.splice(Math.floor(Math.random() * vuote.length), 1)[0]);
        s.messaggio = (vicino(i, s.obiettivo) ? 'Il Diapason vibra forte. Il segnale è vicino a questa casella.' : 'Il Diapason vibra appena. Il segnale è lontano da questa casella.') +
          ' Tre caselle si spengono perché lì non c\'è niente.';
      } else {
        N.suono('errore');
        s.esito = { tipo: 'mancato' };
        s.messaggio = 'Il segnale si spegne. L\'oggetto era nella casella illuminata.';
      }
    }
    salva();
    mostra();
  }

  function schermataScansione(id) {
    var s = scansione;
    if (!s || s.tappa !== id) { vai('tappa/' + id); return ''; }
    var t = trovaTappa(id);
    var celle = '';
    for (var i = 0; i < 9; i++) {
      var provata = s.provate.indexOf(i) >= 0;
      var contenuto = '?', classe = 'casella';
      if (provata && i === s.obiettivo) {
        classe += ' trovata';
        contenuto = s.esito.chiave ? '<img src="' + OGGETTI[s.esito.chiave].icona + '" alt="" width="40" height="40">' : '·';
      } else if (provata) {
        classe += vicino(i, s.obiettivo) ? ' calda' : ' fredda';
        contenuto = '×';
      } else if (s.spente.indexOf(i) >= 0) {
        classe += ' spenta';
        contenuto = '–';
      } else if (s.esito && s.esito.tipo === 'mancato' && i === s.obiettivo) {
        classe += ' rivelata';
        contenuto = '!';
      }
      celle += '<button class="' + classe + '" data-azione="scansiona" data-i="' + i + '"' + (s.esito || provata || s.spente.indexOf(i) >= 0 ? ' disabled' : '') + '>' + contenuto + '</button>';
    }
    return '' +
      '<div class="riga"><span class="etichetta">SCANSIONE DEL DIAPASON · ' + esc(t.nome).toUpperCase() + '</span></div>' +
      '<div class="box"><p>' + esc(s.messaggio) + '</p></div>' +
      '<div class="griglia-scansione">' + celle + '</div>' +
      '<p class="tenue centro">' + (s.esito ? 'La Scansione di questa tappa è conclusa.' : 'Tentativi rimasti ' + s.tentativi + ' di 2') + '</p>' +
      '<div class="spazio"></div>' +
      (s.esito ? '<button class="primario" data-azione="vai" data-dove="tappa/' + id + '">Torna alla tappa</button>' :
        '<p class="tenue centro" style="font-size:18px">La Scansione si fa una sola volta per tappa. Se esci dopo il primo tentativo la perdi.</p>');
  }

  // ---------- Negozio ----------

  function schermataNegozio() {
    var compra = Object.keys(OGGETTI).filter(function (k) { return OGGETTI[k].prezzo; }).map(function (k) {
      var o = OGGETTI[k];
      return '<div class="box riga"><img src="' + o.icona + '" alt="" width="40" height="40">' +
        '<div class="colonna" style="gap:2px;flex-grow:1"><span style="font-size:22px">' + o.nome + '</span><span class="tenue" style="font-size:17px">' + o.testo + ' Ne hai ' + (stato.zaino[k] || 0) + '.</span></div>' +
        '<button class="oro" style="flex-shrink:0" data-azione="compra" data-k="' + k + '"' + (stato.crediti >= o.prezzo ? '' : ' disabled') + '>' + o.prezzo + ' cr</button></div>';
    }).join('');
    var vendibili = Object.keys(OGGETTI).filter(function (k) { return OGGETTI[k].cianfrusaglia && stato.zaino[k] > 0; });
    var vendi = vendibili.length ? vendibili.map(function (k) {
      var o = OGGETTI[k];
      return '<div class="box riga"><img src="' + o.icona + '" alt="" width="40" height="40">' +
        '<div class="colonna" style="gap:2px;flex-grow:1"><span style="font-size:22px">' + o.nome + ' ×' + stato.zaino[k] + '</span><span class="tenue" style="font-size:17px">' + o.testo + '</span></div>' +
        '<button style="flex-shrink:0" data-azione="vendi" data-k="' + k + '">+' + o.vendita + ' cr</button></div>';
    }).join('') : '<p class="tenue">Non hai cianfrusaglie da vendere. Le trovi con la Scansione nelle tappe.</p>';
    return '' +
      '<div class="riga"><button class="indietro" data-azione="vai" data-dove="avamposto" aria-label="Torna all\'Avamposto">‹</button><span class="titolo">Negozio</span><span class="spazio"></span><span style="color:var(--giallo)">' + stato.crediti + ' crediti</span></div>' +
      '<span class="etichetta">COMPRA</span><div class="colonna" style="gap:10px">' + compra + '</div>' +
      '<span class="etichetta">VENDI CIANFRUSAGLIE</span><div class="colonna" style="gap:10px">' + vendi + '</div>';
  }

  function compra(k) {
    var o = OGGETTI[k];
    if (stato.crediti < o.prezzo) return;
    stato.crediti -= o.prezzo;
    stato.zaino[k] = (stato.zaino[k] || 0) + 1;
    salva(); mostra();
    avviso('Hai comprato ' + o.nome + '.');
  }

  function vendi(k) {
    var o = OGGETTI[k];
    if (!(stato.zaino[k] > 0)) return;
    stato.zaino[k]--;
    stato.crediti += o.vendita;
    salva(); mostra();
    avviso('Hai venduto ' + o.nome + ' per ' + o.vendita + ' crediti.');
  }

  // Uso degli oggetti fuori dalla battaglia.
  function scegliBersaglio(k) {
    var o = OGGETTI[k];
    finestra('<img src="' + o.icona + '" alt="" width="48" height="48"><span class="titolo" style="font-size:12px">' + o.nome + '</span><p>Su quale Eco vuoi usarlo?</p>' +
      stato.squadra.map(function (m, i) {
        var max = N.statistiche(m.id, m.livello).vita;
        var ok = k === 'modulo' ? m.livello < 50 : k === 'riavvio' ? m.vita <= 0 : m.vita > 0 && m.vita < max;
        return '<button class="riga" style="align-self:stretch;justify-content:flex-start;gap:10px" data-azione="usa-su" data-k="' + k + '" data-i="' + i + '"' + (ok ? '' : ' disabled') + '><img src="' + N.sprite(m.id) + '" alt="" width="36" height="36"><span style="flex-grow:1;text-align:left">' + N.eco(m.id).nome + '</span><span class="tenue">' + m.vita + '/' + max + '</span></button>';
      }).join('') +
      '<button class="contorno" data-azione="chiudi">Annulla</button>');
  }

  function usaSu(k, i) {
    var m = stato.squadra[i];
    var max = N.statistiche(m.id, m.livello).vita;
    if (k === 'ricarica') m.vita = Math.min(max, m.vita + Math.round(max / 2));
    else if (k === 'ricarica_totale') m.vita = max;
    else if (k === 'riavvio') m.vita = Math.round(max / 2);
    stato.zaino[k]--;
    if (k === 'modulo') {
      var log = [];
      N.daiEsperienza(stato, m, N.espPerLivello(m.livello) - m.esp, log);
      salva(); mostra();
      finestra('<img src="' + N.sprite(m.id) + '" alt="" width="96" height="96"><span class="titolo" style="color:var(--verde)">Modulo di potenza</span>' +
        log.map(function (x) { return '<p class="successo">' + esc(x) + '</p>'; }).join('') + '<button class="primario" data-azione="chiudi">Continua</button>');
      return;
    }
    salva(); mostra();
    avviso(N.eco(m.id).nome + ' ora ha ' + m.vita + ' punti vita su ' + max + '.');
  }

  function scambia(i) {
    var dep = stato.archivio[i];
    if (!dep) return;
    if (stato.squadra.length < 4) {
      stato.squadra.push(dep);
      stato.archivio.splice(i, 1);
      avviso(N.eco(dep.id).nome + ' entra in squadra.');
    } else {
      var esce = stato.squadra[selSquadra];
      stato.squadra[selSquadra] = dep;
      stato.archivio[i] = esce;
      avviso(N.eco(dep.id).nome + ' entra in squadra. ' + N.eco(esce.id).nome + ' va nel deposito.');
    }
    salva(); mostra();
  }

  // ---------- Navigazione ----------

  function mostra() {
    chiudiFinestra();
    var percorso = location.hash.replace(/^#\/?/, '') || 'inizio';
    var parti = percorso.split('/');
    var dove = parti[0];

    if (dove === 'carica') { app.innerHTML = schermataCarica(); window.scrollTo(0, 0); return; }
    if (dove === 'duelli') { app.innerHTML = schermataDuelli(); window.scrollTo(0, 0); return; }
    if (dove === 'crediti') { app.innerHTML = schermataCrediti(); window.scrollTo(0, 0); return; }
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
      case 'battaglia': html = schermataBattaglia(); break;
      case 'scansione': html = schermataScansione(parti[1]); break;
      case 'negozio': html = schermataNegozio(); break;
      case 'fine': html = schermataFine(); break;
      case 'profilo': html = schermataProfilo(); break;
      case 'diario': html = schermataDiario(); break;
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
        if (passoIntro === 7) break;
        passoIntro++;
        if (passoIntro === 7) { stato.introFatta = true; salva(); }
        mostra(); break;
      case 'intro-nome': {
        var nome = N.pulisciNome(document.getElementById('nome-giocatore').value);
        if (!nome) { document.getElementById('msg-nome').textContent = 'Scrivi un nome con almeno una lettera o un numero.'; break; }
        stato.nome = nome; salva(); passoIntro = 5; mostra(); break;
      }
      case 'cambia-nome': chiediNome(); break;
      case 'salva-nome': {
        var nuovo = N.pulisciNome(document.getElementById('nuovo-nome').value);
        if (!nuovo) { document.getElementById('msg-nuovo-nome').textContent = 'Scrivi un nome con almeno una lettera o un numero.'; break; }
        stato.nome = nuovo; salva(); chiudiFinestra(); mostra(); break;
      }
      case 'cartolina': mostraCartolina(); break;
      case 'salva-cartolina': salvaCartolina(); break;
      case 'mostra-indizio': mostraIndizio(d.tipo); break;
      case 'intro-salta': passoIntro = 4; mostra(); break;
      case 'intro-scegli': sceltaIniziale = Number(d.i); mostra(); break;
      case 'intro-conferma':
        stato.squadra = [];
        aggiungiEco(sceltaIniziale + 1, 5);
        [1, 2, 3].forEach(function (id) { if (stato.visti.indexOf(id) < 0) stato.visti.push(id); });
        salva();
        passoIntro = 6; mostra(); break;
      case 'ricalibra': chiediRicalibra(); break;
      case 'santuario-chiuso': avviso('Il Diapason svela il Santuario quando hai sbloccato tutte e quattro le tappe.'); break;
      case 'sblocca': sblocca(d.tappa); break;
      case 'cerca': apriScansione(d.tappa); break;
      case 'scansiona': tentaScansione(Number(d.i)); break;
      case 'esplora': esplora(d.tappa); break;
      case 'sfida': sfida(d.tappa); break;
      case 'simulatore': simulatore(); break;
      case 'ricalibra-si': ricalibra(); break;
      case 'cura-a-pagamento': stato.crediti -= Math.floor(stato.crediti * 0.25); curaTutti(); salva(); mostra(); avviso('Ilde ha curato tutta la squadra.'); break;
      case 'b-mossa': azioneBattaglia({ tipo: 'mossa', chiave: d.k }); break;
      case 'b-cambia': azioneBattaglia({ tipo: 'cambia', indice: Number(d.i) }); break;
      case 'b-cristallo': azioneBattaglia({ tipo: 'cristallo' }); break;
      case 'b-fuga': azioneBattaglia({ tipo: 'fuga' }); break;
      case 'b-pannello': pannello = d.p; oggettoScelto = null; mostra(); break;
      case 'b-oggetto': oggettoScelto = d.k; mostra(); break;
      case 'b-usa': azioneBattaglia({ tipo: 'oggetto', chiave: oggettoScelto, indice: Number(d.i) }); break;
      case 'b-esci': var rit = battaglia ? battaglia.ritorno : 'avamposto'; battaglia = null; vai(rit); break;
      case 'b-ancora': var tp = battaglia.tappa; battaglia = null; esplora(tp); break;
      case 'compra': compra(d.k); break;
      case 'vendi': vendi(d.k); break;
      case 'usa': scegliBersaglio(d.k); break;
      case 'usa-su': usaSu(d.k, Number(d.i)); break;
      case 'scambia': scambia(Number(d.i)); break;
      case 'copia': copia(d.testo); break;
      case 'archivio-eco': schedaArchivio(Number(d.id)); break;
      case 'squadra-sel': selSquadra = Number(d.i); mostra(); break;
      case 'primo': var pr = stato.squadra.splice(selSquadra, 1)[0]; stato.squadra.unshift(pr); selSquadra = 0; salva(); mostra(); avviso(N.eco(pr.id).nome + ' andrà in campo per primo.'); break;
      case 'codice-riserva': finestra(boxCodice(N.generaCodice(stato)) + '<button class="contorno" data-azione="chiudi">Chiudi</button>'); break;
      case 'copia-codice': copia(d.testo, 'Codice copiato.'); break;
      case 'custode': sfidaCustode(); break;
      case 'carica-codice': caricaCodice(false); break;
      case 'carica-conferma': chiudiFinestra(); caricaCodice(true); break;
      case 'apri-duelli': ritornoDuelli = d.da || 'inizio'; vai('duelli'); break;
      case 'modo-duello':
        modoDuello = d.k;
        document.querySelectorAll('[data-azione="modo-duello"]').forEach(function (x) { x.classList.toggle('scelto', x.dataset.k === modoDuello); });
        break;
      case 'duello': avviaDuello(); break;
      case 'parola': provaParola(); break;
      case 'scanner': apriScanner(d.input); break;
      case 'aggiorna': aggiornaApp(b); break;
      case 'lingua': N.impostaLingua(N.lingua === 'it' ? 'en' : 'it'); break;
      case 'audio': N.cambiaAudio(); b.textContent = N.audioAttivo() ? 'Audio acceso' : 'Audio spento'; break;
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter') return;
    if (ev.target.id === 'risposta') { var b = document.querySelector('[data-azione="sblocca"]'); if (b) b.click(); }
    if (ev.target.id === 'codice') { var n = document.querySelector('[data-azione="nuova"]'); if (n) n.click(); }
    if (ev.target.id === 'nome-giocatore') { var ng = document.querySelector('[data-azione="intro-nome"]'); if (ng) ng.click(); }
    if (ev.target.id === 'parola') { var pa = document.querySelector('[data-azione="parola"]'); if (pa) pa.click(); }
  });

  window.addEventListener('hashchange', mostra);
  mostra();

  // Copia dell'app nel telefono per giocare anche senza rete.
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* non disponibile */ });
  }
})();
