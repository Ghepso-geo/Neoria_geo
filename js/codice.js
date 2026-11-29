// Neoria · Codice Sintonizzatore.
// Il codice porta la squadra da un Nodo all'altro.
// Contiene versione, Nodi completati, crediti, i 4 Echi in squadra, uno zaino ridotto,
// i Punti Risonanza e i sigilli delle Parole di Risonanza (dalla versione 2)
// e il nome del giocatore (dalla versione 3).
// Non contiene le mosse, l'esperienza parziale né il deposito dell'Archivio.
(function () {
  'use strict';
  var N = window.NEORIA;
  var ALFABETO = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var OGGETTI_CODICE = ['cristallo', 'ricarica', 'ricarica_totale', 'riavvio', 'modulo'];
  var VERSIONE = 3;
  var LUNGHEZZA = { 1: 18, 2: 22, 3: 23 };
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

  function maschera16(lista) {
    var mask = 0;
    (lista || []).forEach(function (k) { var n = parseInt(k, 10); if (n >= 1 && n <= 16) mask |= 1 << (n - 1); });
    return mask;
  }
  function daMaschera16(mask) {
    var out = [];
    for (var k = 1; k <= 16; k++) if (mask & (1 << (k - 1))) out.push(String(k).padStart(2, '0'));
    return out;
  }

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
    var mask = maschera16(stato.nodiCompletati);
    b.push((mask >> 8) & 255, mask & 255);
    var cr = Math.max(0, Math.min(65535, stato.crediti));
    b.push((cr >> 8) & 255, cr & 255);
    for (var i = 0; i < 4; i++) {
      var m = stato.squadra[i];
      b.push(m ? m.id : 0, m ? m.livello : 0);
    }
    OGGETTI_CODICE.forEach(function (k) { b.push(Math.min(255, stato.zaino[k] || 0)); });
    var punti = Math.max(0, Math.min(65535, stato.punti || 0));
    b.push((punti >> 8) & 255, punti & 255);
    var sig = maschera16(stato.sigilli);
    b.push((sig >> 8) & 255, sig & 255);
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
    if (lung && versione >= 3 && byte.length > 22) {
      var lnome = (byte[22] ^ maschera(22));
      if (lnome > NOME_MAX) return { errore: 'Il codice non è valido. Controlla di averlo copiato tutto senza errori.' };
      lung += Math.ceil(lnome * 6 / 8);
    }
    if (!lung) return { errore: 'Questo codice viene da una versione diversa del gioco. Forse serve aggiornare l\'app.' };
    if (byte.length < lung + 1) return { errore: 'Il codice è troppo corto. Controlla di averlo copiato tutto.' };
    var dati = byte.slice(0, lung).map(function (x, j) { return x ^ maschera(j); });
    if (controllo(dati) !== byte[lung]) return { errore: 'Il codice non è valido. Controlla di averlo copiato tutto senza errori.' };
    var nodi = daMaschera16((dati[1] << 8) | dati[2]);
    var squadra = [];
    for (var i = 0; i < 4; i++) {
      var id = dati[5 + i * 2], lv = dati[6 + i * 2];
      if (!id) continue;
      if (!N.eco(id) || lv < 1 || lv > 50) return { errore: 'Il codice contiene un Eco sconosciuto. Forse serve aggiornare l\'app.' };
      squadra.push({ id: id, livello: lv, esp: 0, vita: N.statistiche(id, lv).vita });
    }
    if (!squadra.length) return { errore: 'Il codice non contiene nessun Eco.' };
    var zaino = {};
    OGGETTI_CODICE.forEach(function (k, j) { zaino[k] = dati[13 + j]; });
    var punti = versione >= 2 ? (dati[18] << 8) | dati[19] : 0;
    var sigilli = versione >= 2 ? daMaschera16((dati[20] << 8) | dati[21]) : [];
    var nome = versione >= 3 ? nomeDaByte(dati.slice(23), dati[22]) : '';
    return { nodi: nodi, crediti: (dati[3] << 8) | dati[4], squadra: squadra, zaino: zaino, punti: punti, sigilli: sigilli, nome: nome };
  };

  N.qrSvg = function (testo) {
    if (typeof qrcode !== 'function') return '';
    var q = qrcode(0, 'M');
    q.addData(testo);
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 3, scalable: true });
  };
})();
