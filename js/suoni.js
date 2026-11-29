// Neoria · suoni a 8 bit.
// Tutti i suoni sono generati dal codice con il sintetizzatore del browser.
// Non ci sono file audio, quindi non ci sono licenze da rispettare.
// Il giocatore può spegnere l'audio e la scelta resta salvata nel telefono.
(function () {
  'use strict';
  var N = window.NEORIA;
  var CHIAVE = 'neoria.audio';
  var ctx = null;

  function leggi() { try { return localStorage.getItem(CHIAVE) !== 'no'; } catch (e) { return true; } }
  var attivo = leggi();

  N.audioAttivo = function () { return attivo; };
  N.cambiaAudio = function () {
    attivo = !attivo;
    try { localStorage.setItem(CHIAVE, attivo ? 'si' : 'no'); } catch (e) { /* memoria non disponibile */ }
    if (attivo) N.suono('tocco');
    return attivo;
  };

  function contesto() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Una nota: frequenza, inizio e durata in secondi, forma d'onda, volume.
  function nota(c, f, t, d, forma, vol, scivola) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = forma || 'square';
    o.frequency.setValueAtTime(f, c.currentTime + t);
    if (scivola) o.frequency.exponentialRampToValueAtTime(scivola, c.currentTime + t + d);
    g.gain.setValueAtTime(vol || 0.08, c.currentTime + t);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + d);
    o.connect(g); g.connect(c.destination);
    o.start(c.currentTime + t); o.stop(c.currentTime + t + d + 0.02);
  }

  function rumore(c, t, d, vol) {
    var len = Math.floor(c.sampleRate * d);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var dati = buf.getChannelData(0);
    for (var i = 0; i < len; i++) dati[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = c.createBufferSource(), g = c.createGain();
    s.buffer = buf; g.gain.value = vol || 0.12;
    s.connect(g); g.connect(c.destination);
    s.start(c.currentTime + t);
  }

  function melodia(c, note, passo, forma, vol) {
    note.forEach(function (f, i) { if (f) nota(c, f, i * passo, passo * 0.9, forma, vol); });
  }

  var SUONI = {
    tocco:     function (c) { nota(c, 880, 0, 0.05, 'square', 0.04); },
    colpo:     function (c) { rumore(c, 0, 0.12, 0.10); nota(c, 220, 0, 0.12, 'square', 0.06, 90); },
    super:     function (c) { rumore(c, 0, 0.18, 0.14); nota(c, 330, 0, 0.18, 'square', 0.08, 80); nota(c, 660, 0.05, 0.1, 'square', 0.05); },
    supporto:  function (c) { melodia(c, [523, 659, 784, 1047], 0.06, 'triangle', 0.08); },
    ko:        function (c) { nota(c, 440, 0, 0.45, 'square', 0.07, 60); },
    cristallo: function (c) { nota(c, 1200, 0, 0.25, 'triangle', 0.07, 400); },
    errore:    function (c) { melodia(c, [196, 147], 0.12, 'square', 0.06); },
    fuga:      function (c) { melodia(c, [784, 659, 523], 0.05, 'square', 0.05); },
    sblocco:   function (c) { melodia(c, [523, 659, 784, 1047, 0, 1047], 0.08, 'square', 0.06); },
    cattura:   function (c) { melodia(c, [784, 0, 784, 988, 1175, 1568], 0.08, 'square', 0.06); },
    vittoria:  function (c) { melodia(c, [523, 523, 523, 659, 0, 784, 0, 1047], 0.1, 'square', 0.06); melodia(c, [262, 0, 262, 330, 0, 392, 0, 523], 0.1, 'triangle', 0.08); },
    livello:   function (c) { melodia(c, [659, 784, 988, 1319], 0.07, 'triangle', 0.08); },
    sconfitta: function (c) { melodia(c, [392, 370, 349, 330, 0, 262], 0.14, 'triangle', 0.09); },
    speciale:  function (c) { melodia(c, [523, 784, 659, 988, 784, 1175, 988, 1568], 0.09, 'triangle', 0.08); melodia(c, [0, 0, 0, 0, 1568, 0, 2093], 0.09, 'square', 0.03); }
  };

  N.suono = function (nome) {
    if (!attivo || !SUONI[nome]) return;
    try { var c = contesto(); if (c) SUONI[nome](c); } catch (e) { /* audio non disponibile */ }
  };

  // Una sequenza di suoni uno dopo l'altro, per i turni di battaglia.
  N.suoni = function (lista, passo) {
    (lista || []).forEach(function (nome, i) { setTimeout(function () { N.suono(nome); }, i * (passo || 350)); });
  };
})();
