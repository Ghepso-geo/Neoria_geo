// Neoria · prepara le risposte di un Nodo.
// Uso: node strumenti/prepara-risposte.js segreti-nodo01.json
// Il file dei segreti contiene le risposte in chiaro e NON va mai caricato su GitHub.
// Il programma stampa i dati da copiare nel file del Nodo: impronte delle varianti,
// risposta principale cifrata con ogni variante e coordinate finali cifrate.
//
// Formato del file dei segreti:
// { "sale": "neoria|01|",
//   "tappe": [ { "id": "varco", "risposta": "varco", "varianti": ["il varco", "varchi"] } ],
//   "finale": "N 45° 24.307 E 011° 52.646",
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
  for (var t of s.tappe) {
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
  var f = await cifra(s.sale + 'finale|' + principali.join('|'), s.finale);
  console.log("finale: { iv: '" + f.iv + "', dati: '" + f.dati + "' },");
  if (s.parola) console.log("parola: '" + hex(await sha(s.sale + 'parola|' + normalizza(s.parola))) + "',");
})();
