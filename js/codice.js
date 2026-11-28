// Neoria · Codice Sintonizzatore.
// Il codice porta la squadra da un Nodo all'altro.
// Contiene versione, Nodi completati, crediti, i 4 Echi in squadra e uno zaino ridotto.
// Non contiene le mosse, l'esperienza parziale né il deposito dell'Archivio.
(function () {
  'use strict';
  var N = window.NEORIA;
  var ALFABETO = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var OGGETTI_CODICE = ['cristallo', 'ricarica', 'ricarica_totale', 'riavvio', 'modulo'];
  var VERSIONE = 1;
  var LUNGHEZZA = 18;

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
    var mask = 0;
    (stato.nodiCompletati || []).forEach(function (k) { var n = parseInt(k, 10); if (n >= 1 && n <= 16) mask |= 1 << (n - 1); });
    b.push((mask >> 8) & 255, mask & 255);
    var cr = Math.max(0, Math.min(65535, stato.crediti));
    b.push((cr >> 8) & 255, cr & 255);
    for (var i = 0; i < 4; i++) {
      var m = stato.squadra[i];
      b.push(m ? m.id : 0, m ? m.livello : 0);
    }
    OGGETTI_CODICE.forEach(function (k) { b.push(Math.min(255, stato.zaino[k] || 0)); });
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
    if (!byte || byte.length < LUNGHEZZA + 1) return { errore: 'Il codice è troppo corto o contiene caratteri sbagliati.' };
    var dati = byte.slice(0, LUNGHEZZA).map(function (x, j) { return x ^ maschera(j); });
    if (controllo(dati) !== byte[LUNGHEZZA]) return { errore: 'Il codice non è valido. Controlla di averlo copiato tutto senza errori.' };
    if (dati[0] !== VERSIONE) return { errore: 'Questo codice viene da una versione diversa del gioco.' };
    var mask = (dati[1] << 8) | dati[2];
    var nodi = [];
    for (var k = 1; k <= 16; k++) if (mask & (1 << (k - 1))) nodi.push(String(k).padStart(2, '0'));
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
    return { nodi: nodi, crediti: (dati[3] << 8) | dati[4], squadra: squadra, zaino: zaino };
  };

  N.qrSvg = function (testo) {
    if (typeof qrcode !== 'function') return '';
    var q = qrcode(0, 'M');
    q.addData(testo);
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 3, scalable: true });
  };
})();
