// Neoria · traduzioni.
// L'app è scritta in italiano. Con la lingua inglese ogni testo che compare sullo schermo
// passa da un dizionario (js/lingue/en.js e i file en-nodoNN.js) prima di essere visto.
// Le chiavi del dizionario sono i testi italiani. Le parti variabili si scrivono {}.
// Nella traduzione si può cambiare l'ordine con {1}, {2}, ...
// Un testo senza traduzione resta in italiano. strumenti/verifica-traduzioni.js li elenca.
(function () {
  'use strict';
  var N = window.NEORIA = window.NEORIA || {};
  N.LINGUE = N.LINGUE || {};

  function scegli() {
    try { var s = localStorage.getItem('neoria.lingua'); if (s === 'it' || s === 'en') return s; } catch (e) { /* senza memoria */ }
    var l = (navigator.languages && navigator.languages[0]) || navigator.language || 'it';
    return /^it/i.test(l) ? 'it' : 'en';
  }

  N.lingua = scegli();
  document.documentElement.lang = N.lingua;
  N.impostaLingua = function (l) {
    try { localStorage.setItem('neoria.lingua', l); } catch (e) { /* senza memoria */ }
    location.reload();
  };
  N.tr = function (s) { return s; };
  if (N.lingua === 'it') return;

  var dizionario = N.LINGUE[N.lingua] || {};
  var esatte = Object.create(null);
  var minuscole = Object.create(null);
  var modelli = [];
  var frammenti = [];
  var cache = Object.create(null);

  function esc(s) { return s.replace(/[.*+?^$()|[\]\\]/g, '\\$&'); }
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

  Object.keys(dizionario).forEach(function (k) {
    var chiave = norm(k);
    if (!/\{#?\}/.test(chiave)) {
      esatte[chiave] = dizionario[k];
      minuscole[chiave.toLowerCase()] = dizionario[k];
      if (chiave.length >= 3) frammenti.push(chiave);
      return;
    }
    // {} prende qualsiasi testo. {#} prende solo cifre.
    var parti = chiave.split(/\{#?\}/);
    var segni = chiave.match(/\{#?\}/g);
    var fisso = parti.join('').length;
    var motivo = '^' + parti.map(function (x, i) { return esc(x) + (i < segni.length ? (segni[i] === '{#}' ? '(\\d+)' : '(.*?)') : ''); }).join('') + '$';
    var re = new RegExp(motivo);
    modelli.push({ re: re, en: dizionario[k], fisso: fisso, n: segni.length });
  });
  modelli.sort(function (a, b) { return b.fisso - a.fisso; });
  frammenti.sort(function (a, b) { return b.length - a.length; });
  var reFrammenti = frammenti.map(function (f) {
    return { re: new RegExp('(^|[^A-Za-zÀ-ÿ])' + esc(f) + '(?![A-Za-zÀ-ÿ])', 'g'), en: esatte[f] };
  });

  // {} prende le parti variabili in ordine. {2} prende la seconda e così via.
  function riempi(en, cat) {
    var k = 0;
    return en.replace(/\{(\d*)\}/g, function (m, i) {
      var idx = i === '' ? k++ : parseInt(i, 10) - 1;
      return cat[idx] === undefined ? '' : cat[idx];
    });
  }

  // Traduce una parte variabile senza perdere gli spazi ai bordi.
  function conSpazi(c, prof) {
    var ini = c.match(/^\s*/)[0], fin = c.match(/\s*$/)[0];
    return ini + traduci(c, prof) + (fin === c ? '' : fin);
  }

  function traduci(testo, prof) {
    var t = norm(testo);
    if (!t) return testo;
    if (esatte[t] !== undefined) return esatte[t];
    // Testo tutto in maiuscolo, per esempio il nome di una tappa nel titolo di una schermata.
    if (t === t.toUpperCase() && /[A-ZÀ-Ý]{2}/.test(t) && minuscole[t.toLowerCase()] !== undefined) return minuscole[t.toLowerCase()].toUpperCase();
    if (prof > 3) return t;
    for (var i = 0; i < modelli.length; i++) {
      var m = modelli[i].re.exec(t);
      if (!m) continue;
      var cat = m.slice(1).map(function (c) { return conSpazi(c, prof + 1); });
      return riempi(modelli[i].en, cat);
    }
    // Nessun modello intero. Si traducono i frammenti noti dentro al testo.
    var out = t;
    reFrammenti.forEach(function (f) { out = out.replace(f.re, function (m, pre) { return pre + f.en; }); });
    return out;
  }

  // Traduce un testo mantenendo gli spazi iniziali e finali.
  N.tr = function (testo) {
    if (testo == null) return testo;
    testo = String(testo);
    var c = cache[testo];
    if (c !== undefined) return c;
    var r = traduci(testo, 0);
    if (r !== norm(testo)) {
      var ini = testo.match(/^\s*/)[0], fin = testo.match(/\s*$/)[0];
      r = ini + r + fin;
    } else r = testo;
    if (Object.keys(cache).length < 5000) cache[testo] = r;
    return r;
  };

  var fatti = typeof WeakMap === 'function' ? new WeakMap() : null;
  var ATTRIBUTI = ['placeholder', 'aria-label', 'alt', 'title'];

  function testo(nodo) {
    if (fatti && fatti.get(nodo) === nodo.data) return;
    var p = nodo.parentNode;
    if (p && (p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA')) return;
    var r = N.tr(nodo.data);
    if (r !== nodo.data) nodo.data = r;
    if (fatti) fatti.set(nodo, nodo.data);
  }

  function albero(nodo) {
    if (nodo.nodeType === 3) { testo(nodo); return; }
    if (nodo.nodeType !== 1) return;
    ATTRIBUTI.forEach(function (a) { attributo(nodo, a); });
    var w = document.createTreeWalker(nodo, 5, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) testo(n);
      else ATTRIBUTI.forEach(function (a) { attributo(n, a); });
    }
  }

  function attributo(el, a) {
    if (!el.hasAttribute || !el.hasAttribute(a)) return;
    var v = el.getAttribute(a);
    var r = N.tr(v);
    if (r !== v) el.setAttribute(a, r);
  }

  var osservatore = new MutationObserver(function (lista) {
    lista.forEach(function (m) {
      if (m.type === 'childList') m.addedNodes.forEach(albero);
      else if (m.type === 'characterData') testo(m.target);
      else if (m.type === 'attributes') attributo(m.target, m.attributeName);
    });
  });

  function avvia() {
    osservatore.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTI });
    albero(document.body);
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', N.tr(meta.getAttribute('content')));
  }
  if (document.body) avvia(); else document.addEventListener('DOMContentLoaded', avvia);
})();
