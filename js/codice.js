// Neoria · Codice Sintonizzatore.
// Il codice porta la squadra da un Nodo all'altro.
// Contiene versione, Nodi completati, crediti, i 4 Echi in squadra, uno zaino ridotto,
// i Punti Risonanza e i sigilli delle Parole di Risonanza (dalla versione 2)
// e il nome del giocatore (dalla versione 3).
// Dalla versione 4 contiene anche la mappa degli Echi catturati (Echi numero 1-64),
// e le mappe dei Nodi e dei sigilli arrivano a 32.
// Non contiene le mosse, l'esperienza parziale né il deposito dell'Archivio.
// I codici delle versioni 1, 2 e 3 si leggono ancora.
// Per superare i 64 Echi o i 32 Nodi serve una versione 5.
(function () {
  'use strict';
  var N = window.NEORIA;
  var ALFABETO = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var OGGETTI_CODICE = ['cristallo', 'ricarica', 'ricarica_totale', 'riavvio', 'modulo'];
  var VERSIONE = 4;
  // Byte fissi prima del nome. Il byte del nome è l'ultimo dei fissi.
  var LUNGHEZZA = { 1: 18, 2: 22, 3: 23, 4: 35 };
  var MAX_NODI = 32;
  var MAX_ECHI = 64;
  // Caratteri ammessi nel nome, 6 bit ciascuno.
  var CARATTERI_NOME = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz -';
  var NOME_MAX = 16;

  // Rende il nome adatto al codice. Toglie gli accenti e i caratteri non ammessi.
  N.pulisciNome = function (t) {
    return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[_.]/g, '-')
      .replace(/[^0-9A-Za-z \-]/g, '').replace(/\s+/g, ' ').trim().slice(0, NOME_MAX);
  };

  function nomeInByte(nome) {
    var bit = 0, val = 0, out = [];
    for (var i = 0; i < nome.length; i++) {
      val = (val << 6) | CARATTERI_NOME.indexOf(nome[i]);
      bit += 6;
      while (bit >= 8) { out.push((val >>> (bit - 8)) & 255); bit -= 8; }
      val &= 0xff;
    }
    if (bit > 0) out.push((val << (8 - bit)) & 255);
    return out;
  }

  function nomeDaByte(byte, lung) {
    var bit = 0, val = 0, out = '';
    for (var i = 0; i < byte.length && out.length < lung; i++) {
      val = ((val << 8) | byte[i]) & 0xffff;
      bit += 8;
      while (bit >= 6 && out.length < lung) { out += CARATTERI_NOME[(val >>> (bit - 6)) & 63]; bit -= 6; }
    }
    return out;
  }

  // Mappa di bit a più byte. Il numero 1 è il bit meno significativo dell'ultimo byte.
  function mappaBit(lista, nByte, max) {
    var out = [];
    for (var i = 0; i < nByte; i++) out.push(0);
    (lista || []).forEach(function (k) {
      var n = parseInt(k, 10);
      if (n >= 1 && n <= max) out[nByte - 1 - ((n - 1) >> 3)] |= 1 << ((n - 1) & 7);
    });
    return out;
  }
  function daMappaBit(byte, max, largo) {
    var out = [], nByte = byte.length;
    for (var n = 1; n <= max && n <= nByte * 8; n++) {
      if (byte[nByte - 1 - ((n - 1) >> 3)] & (1 << ((n - 1) & 7))) out.push(largo ? String(n).padStart(2, '0') : n);
    }
    return out;
  }
  function maschera16(lista) { var b = mappaBit(lista, 2, 16); return (b[0] << 8) | b[1]; }
  function daMaschera16(mask) { return daMappaBit([(mask >> 8) & 255, mask & 255], 16, true); }

  function maschera(i) { return (i * 73 + 41) & 255; }

  function controllo(byte) {
    var s = 7;
    for (var i = 0; i < byte.length; i++) s = (s * 33 + byte[i]) & 0xffff;
    return (s & 255) ^ (s >> 8);
  }

  function inBase32(byte) {
    var bit = 0, val = 0, out = '';
    for (var i = 0; i < byte.length; i++) {
      val = (val << 8) | byte[i];
      bit += 8;
      while (bit >= 5) { out += ALFABETO[(val >>> (bit - 5)) & 31]; bit -= 5; }
    }
    if (bit > 0) out += ALFABETO[(val << (5 - bit)) & 31];
    return out;
  }

  function daBase32(testo) {
    var bit = 0, val = 0, out = [];
    for (var i = 0; i < testo.length; i++) {
      var v = ALFABETO.indexOf(testo[i]);
      if (v < 0) return null;
      val = ((val << 5) | v) & 0xffffff;
      bit += 5;
      if (bit >= 8) { out.push((val >>> (bit - 8)) & 255); bit -= 8; }
    }
    return out;
  }

  N.generaCodice = function (stato) {
    var b = [];
    b.push(VERSIONE);
    b = b.concat(mappaBit(stato.nodiCompletati, 4, MAX_NODI));
    var cr = Math.max(0, Math.min(65535, stato.crediti));
    b.push((cr >> 8) & 255, cr & 255);
    for (var i = 0; i < 4; i++) {
      var m = stato.squadra[i];
      b.push(m ? m.id : 0, m ? m.livello : 0);
    }
    OGGETTI_CODICE.forEach(function (k) { b.push(Math.min(255, stato.zaino[k] || 0)); });
    var punti = Math.max(0, Math.min(65535, stato.punti || 0));
    b.push((punti >> 8) & 255, punti & 255);
    b = b.concat(mappaBit(stato.sigilli, 4, MAX_NODI));
    // Gli Echi in squadra e nel deposito contano sempre come catturati.
    var presi = (stato.catturati || []).concat(stato.squadra.map(function (m) { return m.id; }),
      (stato.archivio || []).map(function (m) { return m.id; }));
    b = b.concat(mappaBit(presi, 8, MAX_ECHI));
    var nome = N.pulisciNome(stato.nome);
    b.push(nome.length);
    b = b.concat(nomeInByte(nome));
    var offuscati = b.map(function (x, j) { return x ^ maschera(j); });
    offuscati.push(controllo(b));
    var testo = inBase32(offuscati);
    var gruppi = testo.match(/.{1,5}/g);
    return 'NE1-' + gruppi.join('-');
  };

  // Restituisce i dati del codice oppure un messaggio di errore.
  N.leggiCodice = function (testo) {
    var t = String(testo).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
    if (t.indexOf('NE1') === 0) t = t.slice(3);
    var byte = daBase32(t);
    if (!byte || byte.length < 19) return { errore: 'Il codice è troppo corto o contiene caratteri sbagliati.' };
    var versione = byte[0] ^ maschera(0);
    var lung = LUNGHEZZA[versione];
    var posNome = versione >= 4 ? 34 : 22;
    if (lung && versione >= 3 && byte.length > posNome) {
      var lnome = (byte[posNome] ^ maschera(posNome));
      if (lnome > NOME_MAX) return { errore: 'Il codice non è valido. Controlla di averlo copiato tutto senza errori.' };
      lung += Math.ceil(lnome * 6 / 8);
    }
    if (!lung) return { errore: 'Questo codice viene da una versione diversa del gioco. Forse serve aggiornare l\'app.' };
    if (byte.length < lung + 1) return { errore: 'Il codice è troppo corto. Controlla di averlo copiato tutto.' };
    var dati = byte.slice(0, lung).map(function (x, j) { return x ^ maschera(j); });
    if (controllo(dati) !== byte[lung]) return { errore: 'Il codice non è valido. Controlla di averlo copiato tutto senza errori.' };

    // Posizioni dei campi. Dalla versione 4 le mappe sono più larghe.
    var p = versione >= 4
      ? { squadra: 7, zaino: 15, punti: 20, sigilli: 22, catturati: 26 }
      : { squadra: 5, zaino: 13, punti: 18, sigilli: 20 };
    var nodi = versione >= 4 ? daMappaBit(dati.slice(1, 5), MAX_NODI, true) : daMaschera16((dati[1] << 8) | dati[2]);
    var crediti = versione >= 4 ? (dati[5] << 8) | dati[6] : (dati[3] << 8) | dati[4];
    var squadra = [];
    for (var i = 0; i < 4; i++) {
      var id = dati[p.squadra + i * 2], lv = dati[p.squadra + 1 + i * 2];
      if (!id) continue;
      if (!N.eco(id) || lv < 1 || lv > 50) return { errore: 'Il codice contiene un Eco sconosciuto. Forse serve aggiornare l\'app.' };
      squadra.push({ id: id, livello: lv, esp: 0, vita: N.statistiche(id, lv).vita });
    }
    if (!squadra.length) return { errore: 'Il codice non contiene nessun Eco.' };
    var zaino = {};
    OGGETTI_CODICE.forEach(function (k, j) { zaino[k] = dati[p.zaino + j]; });
    var punti = versione >= 2 ? (dati[p.punti] << 8) | dati[p.punti + 1] : 0;
    var sigilli = [];
    if (versione >= 4) sigilli = daMappaBit(dati.slice(p.sigilli, p.sigilli + 4), MAX_NODI, true);
    else if (versione >= 2) sigilli = daMaschera16((dati[p.sigilli] << 8) | dati[p.sigilli + 1]);
    // Dalla versione 4 il codice porta gli Echi catturati. Prima c'erano solo quelli in squadra.
    var catturati = versione >= 4 ? daMappaBit(dati.slice(p.catturati, p.catturati + 8), MAX_ECHI, false) : [];
    // Un Eco sconosciuto nella mappa (arrivato con un Nodo più nuovo) si ignora senza errore.
    catturati = catturati.filter(function (id) { return N.eco(id); });
    squadra.forEach(function (m) { if (catturati.indexOf(m.id) < 0) catturati.push(m.id); });
    var nome = versione >= 3 ? nomeDaByte(dati.slice(posNome + 1), dati[posNome]) : '';
    return { nodi: nodi, crediti: crediti, squadra: squadra, zaino: zaino, punti: punti, sigilli: sigilli, catturati: catturati, nome: nome };
  };

  N.qrSvg = function (testo) {
    if (typeof qrcode !== 'function') return '';
    var q = qrcode(0, 'M');
    q.addData(testo);
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 3, scalable: true });
  };
})();
