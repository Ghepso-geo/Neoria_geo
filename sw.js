// Neoria · copia dell'app nel telefono.
// Con la rete l'app scarica sempre la versione più recente.
// Senza rete, per esempio in un bosco, usa la copia salvata nel telefono.
// Quando si aggiungono file nuovi conviene aggiungerli alla lista e cambiare il numero della versione.
var VERSIONE = 'neoria-10';
var FILE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/app.js",
  "js/battaglia.js",
  "js/codice.js",
  "js/i18n.js",
  "js/lingue/en-nodo01.js",
  "js/lingue/en.js",
  "js/echi.js",
  "js/nodo01.js",
  "js/suoni.js",
  "js/vendor/jsqr.js",
  "js/vendor/qrcode.js",
  "fonts/press-start-2p.woff2",
  "fonts/vt323.woff2",
  "img/sfondi/il_laboratorio_spento.png",
  "img/sfondi/il_santuario.png",
  "img/sfondi/il_varco.png",
  "img/sfondi/la_radura_statica.png",
  "img/sfondi/larena_del_flusso.png",
  "img/icone/occhio192.png",
  "img/icone/occhio512.png",
  "img/icone/cristallo.png",
  "img/icone/el_bio.png",
  "img/icone/el_idro.png",
  "img/icone/el_plasma.png",
  "img/icone/floppy.png",
  "img/icone/frammento.png",
  "img/icone/logo.png",
  "img/icone/modulo.png",
  "img/icone/occhio.png",
  "img/icone/riavvio.png",
  "img/icone/ricarica.png",
  "img/icone/ricarica_totale.png",
  "img/icone/scarpone.png",
  "img/icone/sigillo.png",
  "img/icone/tazza.png",
  "img/icone/telecomando.png",
  "img/personaggi/agente.png",
  "img/personaggi/allenatore.png",
  "img/personaggi/ilde.png",
  "img/personaggi/vera.png",
  "img/echi/bombyra.png",
  "img/echi/ignarok.png",
  "img/echi/iridia.png",
  "img/echi/lacunix.png",
  "img/echi/lampyra.png",
  "img/echi/meduna.png",
  "img/echi/medunova.png",
  "img/echi/muscora.png",
  "img/echi/nebulo.png",
  "img/echi/testudra.png",
  "img/echi/testudrax.png",
  "img/echi/vulpara.png",
  "img/echi/vulparion.png",
  "img/echi/radiola.png",
  "img/echi/corvix.png",
  "img/echi/ranuvox.png",
  "img/echi/talpix.png",
  "img/echi/alveara.png",
  "img/echi/lanternix.png",
  "img/echi/tempestra.png"
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSIONE).then(function (c) { return c.addAll(FILE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (chiavi) {
    return Promise.all(chiavi.filter(function (k) { return k !== VERSIONE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then(function (risposta) {
    if (risposta.ok) {
      var copia = risposta.clone();
      caches.open(VERSIONE).then(function (c) { c.put(req, copia); });
    }
    return risposta;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); });
  }));
});
