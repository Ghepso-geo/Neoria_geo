// Controlla che ogni file js/nodoNN.js sia completo e coerente con il resto del progetto.
// Da lanciare prima di ogni pubblicazione, insieme agli altri controlli.
//
// Uso (dalla cartella del progetto):   node strumenti/verifica-nodi.js
// Esce con codice 0 se non trova errori, con codice 1 se ne trova.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const radice = path.resolve(__dirname, '..');
const errori = [];
const avvisi = [];
function err(nodo, testo) { errori.push('Nodo ' + nodo + ': ' + testo); }
function avv(nodo, testo) { avvisi.push('Nodo ' + nodo + ': ' + testo); }
function leggi(rel) { return fs.readFileSync(path.join(radice, rel), 'utf8'); }
function esiste(rel) { return fs.existsSync(path.join(radice, rel)); }
function caricaIn(w, rel) { vm.runInContext(leggi(rel), w, { filename: rel }); }
function nonVuoto(v) { return typeof v === 'string' && v.trim().length > 0; }
function cifrato(v) { return v && nonVuoto(v.iv) && nonVuoto(v.dati); }

// Carica gli Echi
const w = {};
w.window = w;
vm.createContext(w);
caricaIn(w, 'js/echi.js');
const ECHI = w.NEORIA.ECHI;
const idEchi = new Set(ECHI.map(e => e.id));

// Cerca i file dei Nodi
const file = fs.readdirSync(path.join(radice, 'js')).filter(f => /^nodo\d+\.js$/.test(f)).sort();
if (!file.length) { console.log('Nessun file nodoNN.js trovato.'); process.exit(1); }

const html = leggi('index.html');
const sw = leggi('sw.js');
const codiciVisti = {};

// Ogni file viene caricato da solo, così un file rotto non ne nasconde un altro.
file.forEach(function (f) {
  const num = f.match(/^nodo(\d+)\.js$/)[1];
  const w2 = {};
  w2.window = w2;
  vm.createContext(w2);
  caricaIn(w2, 'js/echi.js');
  try { caricaIn(w2, 'js/' + f); } catch (e) { err(num, 'il file ' + f + ' non si carica (' + e.message + ')'); return; }
  const N = w2.NEORIA.NODI && w2.NEORIA.NODI[num];
  if (!N) { err(num, 'il file ' + f + ' non registra NEORIA.NODI["' + num + '"]'); return; }

  // Dati generali
  if (!/^\d{2}$/.test(num)) err(num, 'il numero nel nome del file deve avere due cifre');
  if (+num < 1 || +num > 32) err(num, 'il numero deve stare tra 1 e 32 (limite del Codice Sintonizzatore)');
  if (N.numero !== num) err(num, '"numero" vale ' + JSON.stringify(N.numero) + ' ma il file è ' + f);
  if (!nonVuoto(N.nome)) err(num, '"nome" manca');
  if (!nonVuoto(N.luogo)) err(num, '"luogo" manca');
  if (N.sale !== 'neoria|' + num + '|') err(num, '"sale" deve valere "neoria|' + num + '|"');
  if (N.prova !== false) err(num, '"prova" deve valere false nel Nodo pubblicato');
  if (!/^[0-9a-f]{64}$/.test(N.parola || '')) err(num, '"parola" deve essere un hash di 64 caratteri esadecimali');
  if (!cifrato(N.finale)) err(num, '"finale" deve avere iv e dati');

  // Codici
  if (!Array.isArray(N.codici) || !N.codici.length) err(num, '"codici" manca o è vuoto');
  else N.codici.forEach(function (c) {
    if (!/^[A-Z0-9]+$/.test(c)) err(num, 'il codice ' + JSON.stringify(c) + ' deve avere solo lettere maiuscole e cifre, senza trattini né spazi');
    if (codiciVisti[c]) err(num, 'il codice ' + c + ' è già usato dal Nodo ' + codiciVisti[c]);
    codiciVisti[c] = num;
  });

  function controllaSquadra(dove, sq) {
    if (!Array.isArray(sq) || !sq.length) { err(num, dove + ': squadra mancante o vuota'); return; }
    sq.forEach(function (x) {
      if (!idEchi.has(x.id)) err(num, dove + ': l\'Eco con id ' + x.id + ' non esiste');
      if (typeof x.piu !== 'number') err(num, dove + ': manca "piu" per l\'Eco ' + x.id);
    });
  }
  function controllaImmagine(dove, rel) {
    if (!nonVuoto(rel)) err(num, dove + ': immagine mancante');
    else {
      if (!esiste(rel)) err(num, dove + ': il file ' + rel + ' non esiste');
      if (!sw.includes('"' + rel + '"')) err(num, dove + ': ' + rel + ' non è nell\'elenco FILE di sw.js');
    }
  }
  function controllaDomanda(dove, o) {
    if (!nonVuoto(o.domanda)) err(num, dove + ': "domanda" manca');
    if (!Array.isArray(o.risposte) || !o.risposte.length) err(num, dove + ': "risposte" manca o è vuoto');
    else o.risposte.forEach(function (r, i) {
      if (!/^[0-9a-f]{64}$/.test(r.h || '')) err(num, dove + ': risposta ' + (i + 1) + ' senza hash valido');
      if (!nonVuoto(r.iv)) err(num, dove + ': risposta ' + (i + 1) + ' senza "iv"');
      if (!nonVuoto(r.c)) err(num, dove + ': risposta ' + (i + 1) + ' senza "c"');
    });
  }

  // Custode
  const c = N.custode;
  if (!c) err(num, '"custode" manca');
  else {
    ['nome', 'frase'].forEach(function (k) { if (!nonVuoto(c[k])) err(num, 'custode: "' + k + '" manca'); });
    controllaImmagine('custode.sprite', c.sprite);
    controllaSquadra('custode.squadra', c.squadra);
    if (!c.premio || typeof c.premio.crediti !== 'number') err(num, 'custode.premio.crediti manca');
    if (!c.premioRivincita || typeof c.premioRivincita.crediti !== 'number') err(num, 'custode.premioRivincita.crediti manca');
    if (!c.prestito || !idEchi.has(c.prestito.id)) err(num, 'custode.prestito manca o ha un Eco inesistente');
    if (!c.diario || !nonVuoto(c.diario.titolo) || !nonVuoto(c.diario.testo)) err(num, 'custode.diario manca');
  }

  // Tappe
  if (!Array.isArray(N.tappe) || N.tappe.length !== 4) err(num, 'servono esattamente 4 tappe (ce ne sono ' + (N.tappe ? N.tappe.length : 0) + ')');
  const idTappe = {};
  (N.tappe || []).forEach(function (t, i) {
    const d = 'tappa ' + (i + 1);
    if (!nonVuoto(t.id)) err(num, d + ': "id" manca');
    else if (idTappe[t.id]) err(num, d + ': l\'id "' + t.id + '" è ripetuto');
    idTappe[t.id] = true;
    if (t.numero !== i + 1) err(num, d + ': "numero" deve valere ' + (i + 1));
    if (!nonVuoto(t.nome)) err(num, d + ': "nome" manca');
    controllaImmagine(d + ' sfondo', t.sfondo);
    if (typeof t.lat !== 'number' || typeof t.lon !== 'number') err(num, d + ': lat e lon devono essere numeri');
    controllaDomanda(d, t);
    if (!nonVuoto(t.evento)) err(num, d + ': "evento" manca');
    if (!nonVuoto(t.indizio)) err(num, d + ': "indizio" manca');
    if (!t.diario || !nonVuoto(t.diario.titolo) || !nonVuoto(t.diario.testo)) err(num, d + ': "diario" manca');
    if (!Array.isArray(t.selvatici) || !t.selvatici.length) err(num, d + ': "selvatici" manca o è vuoto');
    else t.selvatici.forEach(function (s) {
      if (!idEchi.has(s.id)) err(num, d + ': l\'Eco selvatico ' + s.id + ' non esiste');
      else {
        const e = ECHI.find(x => x.id === s.id);
        if (!e.nodi || e.nodi.indexOf(+num) < 0) err(num, d + ': l\'Eco ' + e.nome + ' non ha il Nodo ' + +num + ' nel suo campo "nodi" in echi.js');
      }
      if (typeof s.peso !== 'number') err(num, d + ': manca "peso" per l\'Eco ' + s.id);
    });
    if (t.allenatore) {
      const a = t.allenatore;
      if (!nonVuoto(a.nome) || !nonVuoto(a.frase)) err(num, d + ': allenatore senza nome o frase');
      controllaImmagine(d + ' allenatore.sprite', a.sprite);
      controllaSquadra(d + ' allenatore.squadra', a.squadra);
    }
    if (!t.ricerca || !Array.isArray(t.ricerca.utili) || !nonVuoto(t.ricerca.luogo)) err(num, d + ': "ricerca" incompleta');
  });

  // Santuario
  const s = N.santuario;
  if (!s) err(num, '"santuario" manca');
  else {
    if (!nonVuoto(s.nome)) err(num, 'santuario: "nome" manca');
    controllaImmagine('santuario.sfondo', s.sfondo);
    if (!cifrato(s.coordinate)) err(num, 'santuario.coordinate deve avere iv e dati');
    controllaDomanda('santuario', s);
    if (!nonVuoto(s.indizio)) err(num, 'santuario: "indizio" manca');
    if (!nonVuoto(s.evento)) err(num, 'santuario: "evento" manca');
  }

  // Eco segreto (facoltativo)
  if (N.ecoSegreto !== undefined) {
    const e = ECHI.find(x => x.id === N.ecoSegreto);
    if (!e) err(num, '"ecoSegreto" ' + N.ecoSegreto + ' non esiste');
    else if (w2.NEORIA.categoria(e) !== 'segreto') err(num, 'l\'Eco ' + e.nome + ' non è di rarità Speciale');
  }

  // Collegamento con il resto del progetto
  if (!html.includes('src="js/nodo' + num + '.js"')) err(num, 'index.html non carica js/nodo' + num + '.js');
  if (!sw.includes('"js/nodo' + num + '.js"')) err(num, 'sw.js non elenca js/nodo' + num + '.js');
  const en = 'js/lingue/en-nodo' + num + '.js';
  if (!esiste(en)) err(num, 'manca il file di traduzione ' + en);
  else {
    if (!html.includes('src="' + en + '"')) err(num, 'index.html non carica ' + en);
    if (!sw.includes('"' + en + '"')) err(num, 'sw.js non elenca ' + en);
    // Il nome della prima tappa, con l'articolo minuscolo, compare nel messaggio iniziale.
    // Se manca la traduzione, in inglese resta una parola italiana.
    if (N.tappe && N.tappe[0] && nonVuoto(N.tappe[0].nome)) {
      try {
        const w3 = {};
        w3.window = w3;
        vm.createContext(w3);
        ['js/echi.js', 'js/lingue/en.js', en].forEach(r => caricaIn(w3, r));
        const d = w3.NEORIA.LINGUE.en || {};
        const nome = N.tappe[0].nome;
        const min = /^(Il|Lo|La|L'|I|Gli|Le|Un|Una)(\s|')/.test(nome) ? nome.charAt(0).toLowerCase() + nome.slice(1) : nome;
        const chiavi = Object.keys(d);
        const tradotto = chiavi.some(k => k.toLowerCase() === min.toLowerCase() || k.indexOf('raggiungi ' + min + ' e ') >= 0);
        if (!tradotto) avv(num, 'la traduzione inglese di "' + min + '" non c\'è in ' + en + ' (il messaggio di benvenuto resterebbe in italiano)');
      } catch (e) { err(num, 'il file ' + en + ' non si carica (' + e.message + ')'); }
    }
  }
});

// Nel sw.js non devono restare file di Nodi non presenti
(sw.match(/"js\/nodo\d+\.js"/g) || []).forEach(function (m) {
  const rel = m.replace(/"/g, '');
  if (!esiste(rel)) errori.push('sw.js elenca ' + rel + ' che non esiste');
});

console.log('Nodi controllati: ' + file.map(f => f.replace(/\D/g, '')).join(', '));
avvisi.forEach(a => console.log('AVVISO  ' + a));
errori.forEach(e => console.log('ERRORE  ' + e));
if (errori.length) { console.log('\n' + errori.length + ' errore/i. Correggere prima di pubblicare.'); process.exit(1); }
console.log('Nessun errore nei file dei Nodi.' + (avvisi.length ? ' (' + avvisi.length + ' avviso/i)' : ''));
