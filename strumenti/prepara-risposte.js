// Neoria · prepara le risposte di un Nodo.
// Uso: node strumenti/prepara-risposte.js segreti-nodo01.json
// Il file dei segreti contiene le risposte in chiaro e NON va mai caricato su GitHub.
// Il programma stampa i dati da copiare nel file del Nodo: impronte delle varianti,
// risposta principale cifrata con ogni variante, coordinate del Santuario cifrate con le
// quattro risposte e dati finali cifrati con tutte e cinque le risposte.
// La foto indizio viene cifrata e salvata nel percorso indicato in "fotoUscita".
//
// Formato del file dei segreti:
// { "sale": "neoria|01|",
//   "tappe": [ { "id": "varco", "risposta": "varco", "varianti": ["il varco", "varchi"] } ],
//   "santuario": { "coordinate": "45.40400, 11.87700", "risposta": "cerchio", "varianti": ["il cerchio"] },
//   "finale": "45.40512, 11.87744",
//   "indizio": "Alla base del tronco cavo, dal lato del sentiero.",
//   "indizioEn": "At the base of the hollow trunk, on the path side.",   (facoltativo)
//   "foto": "strumenti/foto-indizio.jpg", "fotoUscita": "img/indizi/nodo01.bin",
//   "parola": "prisma" }
'use strict';
var fs = require('fs');
var webcrypto = require('crypto').webcrypto;
var subtle = webcrypto.subtle;

function normalizza(t) {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
function hex(buf) { return Buffer.from(buf).toString('hex'); }
function b64(buf) { return Buffer.from(buf).toString('base64'); }
async function sha(t) { return subtle.digest('SHA-256', new TextEncoder().encode(t)); }
async function cifra(chiaveTesto, testo) {
  var k = await subtle.importKey('raw', await sha(chiaveTesto), 'AES-GCM', false, ['encrypt']);
  var iv = webcrypto.getRandomValues(new Uint8Array(12));
  var dati = await subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(testo));
  return { iv: b64(iv), dati: b64(dati) };
}

(async function () {
  var s = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  var principali = [];
  var punti = s.tappe.slice();
  if (s.santuario) punti.push(Object.assign({ id: 'santuario' }, s.santuario));
  for (var t of punti) {
    var principale = normalizza(t.risposta);
    principali.push(principale);
    var tutte = [principale].concat((t.varianti || []).map(normalizza)).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
    var righe = [];
    for (var v of tutte) {
      var c = await cifra(s.sale + 'variante|' + v, principale);
      righe.push("{ h: '" + hex(await sha(s.sale + v)) + "', iv: '" + c.iv + "', c: '" + c.dati + "' }");
    }
    console.log('// tappa ' + t.id + ' · ' + tutte.length + ' varianti accettate');
    console.log('risposte: [\n  ' + righe.join(',\n  ') + '\n],');
  }
  if (s.santuario) {
    var sc = await cifra(s.sale + 'santuario|' + principali.slice(0, s.tappe.length).join('|'), s.santuario.coordinate);
    console.log("// santuario\ncoordinate: { iv: '" + sc.iv + "', dati: '" + sc.dati + "' },");
  }
  var chiaveFinale = s.sale + 'finale|' + principali.join('|');
  var contenuto = { coordinate: s.finale, indizio: s.indizio || '' };
  // Indizio in inglese, cifrato insieme all'indizio italiano perché non sia leggibile nel codice.
  if (s.indizioEn) contenuto.indizioEn = s.indizioEn;
  if (s.foto) {
    var k = await subtle.importKey('raw', await sha(chiaveFinale), 'AES-GCM', false, ['encrypt']);
    var ivf = webcrypto.getRandomValues(new Uint8Array(12));
    var cif = await subtle.encrypt({ name: 'AES-GCM', iv: ivf }, k, fs.readFileSync(s.foto));
    fs.writeFileSync(s.fotoUscita, Buffer.from(cif));
    contenuto.foto = { file: s.fotoUscita, iv: b64(ivf), tipo: s.foto.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg' };
  }
  var f = await cifra(chiaveFinale, JSON.stringify(contenuto));
  console.log("finale: { iv: '" + f.iv + "', dati: '" + f.dati + "' },");
  if (s.parola) console.log("parola: '" + hex(await sha(s.sale + 'parola|' + normalizza(s.parola))) + "',");
})();
