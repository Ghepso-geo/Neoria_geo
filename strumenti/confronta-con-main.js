// Neoria · confronto tra la versione pubblicata e il lavoro in corso.
// Serve a provare che il Nodo 01 non cambia quando si modifica il codice dell'app.
//
// Uso
//   node strumenti/confronta-con-main.js [riferimento]
//
// Il riferimento è un commit, un ramo o un tag di Git. Se manca si usa origin/main.
// Il programma non scrive nulla nel repository. Estrae il riferimento in una cartella
// temporanea, la serve in locale insieme al lavoro in corso e passa le due copie
// dallo stesso browser di prova con gli stessi salvataggi del Nodo 01.
//
// Prima parte  confronta le traduzioni inglesi delle frasi del Nodo 01.
// Seconda parte  confronta il testo delle schermate, in italiano e in inglese.
//
// Le differenze elencate vanno lette una per una. Devono essere solo quelle volute.
// Il programma termina con codice 1 se trova differenze e con 0 se tutto è identico.
//
// Serve Playwright. Se manca si installa con
//   npm install --no-save playwright
//   npx playwright install chromium
// Gli scenari valgono per il Nodo 01 e usano gli id delle sue tappe.

'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), vm = require('vm');
const { execSync } = require('child_process');

let chromium;
try { chromium = require('playwright').chromium; } catch (e) {
  console.error('Manca Playwright. Lancia  npm install --no-save playwright  e poi  npx playwright install chromium');
  process.exit(2);
}

const RADICE = path.resolve(__dirname, '..');
const RIF = process.argv[2] || 'origin/main';

// ---------- Copie da confrontare ----------

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'neoria-confronto-'));
try { execSync('git -C "' + RADICE + '" archive ' + RIF + ' | tar -x -C "' + temp + '"', { stdio: ['ignore', 'ignore', 'pipe'] }); }
catch (e) { console.error('Riferimento Git non trovato: ' + RIF); process.exit(2); }

const TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
function servi(dir) {
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      let f = path.join(dir, decodeURIComponent(req.url.split('?')[0]));
      if (!f.startsWith(dir)) { res.writeHead(403); return res.end(); }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TIPI[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, '127.0.0.1', () => ok({ s, url: 'http://127.0.0.1:' + s.address().port }));
  });
}

// ---------- Prima parte · traduzioni ----------

function caricaTraduttore(dir) {
  const w = { NEORIA: {}, localStorage: { getItem: () => 'en', setItem() {} }, navigator: { languages: ['en'] },
    document: { documentElement: {}, body: null, addEventListener() {}, querySelector() { return null; } },
    MutationObserver: class { observe() {} }, WeakMap };
  w.window = w; vm.createContext(w);
  const lingue = path.join(dir, 'js', 'lingue');
  const file = fs.readdirSync(lingue).filter(f => /^en.*\.js$/.test(f)).sort().map(f => path.join(lingue, f));
  file.push(path.join(dir, 'js', 'i18n.js'));
  file.forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), w, { filename: f }));
  return w.NEORIA.tr;
}

const FRASI = [
  'Marco, raggiungi il Varco e rispondi alla prima domanda. Gli Echi ti stanno aspettando.',
  'Il Santuario è aperto. Vera Lumen ti aspetta.',
  'Ilde: «Vera è dura anche con me. Ti presto il mio Vulpara. Combatterà per primo al tuo fianco in questa battaglia e poi tornerà da me.»',
  'Hai perso. Vera è molto forte. La prossima volta ti presterò uno dei miei Echi.',
  'La luce si scompone in mille colori. Iridia, l\'Eco speciale, si mostra solo a chi trova la Parola. Iridia arriva al livello 12 ed entra nella tua squadra. Ricevi anche il sigillo del Nodo 1.',
  'La luce si scompone in mille colori. Iridia, l\'Eco speciale, si mostra solo a chi trova la Parola. Iridia arriva al livello 9 e va nel deposito dell\'Archivio perché la squadra è piena. Ricevi anche il sigillo del Nodo 1.',
];

// ---------- Seconda parte · schermate ----------

const base = extra => Object.assign({ v: 1, nodo: '01', crediti: 120, frammenti: 0,
  squadra: [{ id: 1, livello: 5, esp: 0, vita: 33 }], archivio: [], visti: [1, 2, 3], catturati: [1],
  zaino: { cristallo: 0, ricarica: 2, ricarica_totale: 0, riavvio: 0, modulo: 0 }, tappe: {}, introFatta: true,
  ricalibraUsata: false, nodiCompletati: [], punti: 0, sigilli: [], duelli: { vinti: 0, persi: 0 }, battuti: [],
  sconfitteCustode: 0, nome: 'Prova' }, extra);
const T = aperta => ({ aperta, cercato: false, allenatore: false, errori: 0 });
const quattro = { varco: T(true), radura: T(true), laboratorio: T(true), arena: T(true) };
const aperto = Object.assign({ santuario: T(true) }, quattro);
const piena = [1, 2, 3, 4].map(i => ({ id: i, livello: 12, esp: 0, vita: 40 }));

// Nome, salvataggio, rotta e azione facoltativa. L'azione 'parola' scrive la Parola di Risonanza.
const SCENARI = [
  ['avamposto-0-tappe', base({}), 'avamposto'],
  ['avamposto-2-tappe', base({ tappe: { varco: T(true), radura: T(true) } }), 'avamposto'],
  ['avamposto-santuario-aperto', base({ tappe: aperto }), 'avamposto'],
  ['santuario-senza-prestito', base({ tappe: aperto }), 'santuario'],
  ['santuario-con-prestito', base({ sconfitteCustode: 2, tappe: aperto }), 'santuario'],
  ['parola-squadra-libera', base({}), 'profilo', 'parola'],
  ['parola-squadra-piena', base({ squadra: piena, catturati: [1, 2, 3, 4] }), 'profilo', 'parola'],
  ['parola-eco-gia-presente', base({ catturati: [1, 13] }), 'profilo', 'parola'],
  ['squadra', base({}), 'squadra'],
  ['zaino', base({}), 'zaino'],
  ['archivio', base({}), 'archivio'],
  ['profilo', base({}), 'profilo'],
  ['inizio', null, ''],
  ['carica', null, 'carica'],
];

// Nel browser di prova il controllo della Parola riconosce qualsiasi testo del Nodo 01.
const patchDigest = () => {
  const orig = crypto.subtle.digest.bind(crypto.subtle);
  crypto.subtle.digest = async (alg, data) => {
    const s = new TextDecoder().decode(data);
    if (/^neoria\|01\|parola\|/.test(s) && window.__PAROLA01) {
      return new Uint8Array(window.__PAROLA01.match(/../g).map(x => parseInt(x, 16))).buffer;
    }
    return orig(alg, data);
  };
};

async function cattura(browser, sito, lingua, [, stato, rotta, azione]) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', locale: lingua === 'en' ? 'en-US' : 'it-IT', viewport: { width: 400, height: 800 } });
  const p = await ctx.newPage();
  const errori = [];
  p.on('pageerror', e => errori.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errori.push(m.text()); });
  await p.route('**/js/nodo01.js', async r => {
    const resp = await r.fetch();
    await r.fulfill({ response: resp, body: (await resp.text()) + '\n;window.__PAROLA01=NEORIA.NODI["01"].parola;' });
  });
  await p.addInitScript(patchDigest);
  await p.goto(sito + '/index.html');
  await p.evaluate(([s, l]) => {
    localStorage.clear(); localStorage.setItem('neoria.lingua', l);
    if (s) localStorage.setItem('neoria.salvataggio.v1', JSON.stringify(s));
  }, [stato, lingua]);
  await p.reload();
  await p.evaluate(r => { location.hash = '#/' + r; }, rotta);
  await p.waitForTimeout(350);
  if (azione === 'parola') { await p.fill('#parola', 'qualunque'); await p.click('[data-azione="parola"]'); await p.waitForTimeout(500); }
  const out = await p.evaluate(() => ({
    app: document.getElementById('app').innerText,
    finestra: (document.getElementById('velo') || { innerText: '' }).innerText,
    alt: Array.from(document.querySelectorAll('#velo img')).map(i => i.alt).join('|'),
    segnaposto: Array.from(document.querySelectorAll('input')).map(i => i.placeholder).join('|'),
  }));
  await ctx.close();
  return { out, errori };
}

(async () => {
  let differenze = 0, errori = 0;
  console.log('Confronto il lavoro in corso con ' + RIF + '\n');

  console.log('===== Traduzioni inglesi del Nodo 01 =====');
  const vecchia = caricaTraduttore(temp), nuova = caricaTraduttore(RADICE);
  for (const f of FRASI) {
    const a = vecchia(f), b = nuova(f);
    if (a === b) console.log('uguale   | ' + b.slice(0, 110));
    else { differenze++; console.log('DIVERSA\n  prima  | ' + a + '\n  dopo   | ' + b); }
  }

  console.log('\n===== Schermate del Nodo 01 =====');
  const A = await servi(temp), B = await servi(RADICE);
  const browser = await chromium.launch();
  for (const lingua of ['it', 'en']) for (const sc of SCENARI) {
    const a = await cattura(browser, A.url, lingua, sc), b = await cattura(browser, B.url, lingua, sc);
    errori += a.errori.length + b.errori.length;
    if (JSON.stringify(a.out) === JSON.stringify(b.out)) { console.log('uguale   [' + lingua + '] ' + sc[0]); }
    else {
      differenze++; console.log('DIVERSA  [' + lingua + '] ' + sc[0]);
      for (const k of Object.keys(a.out)) if (a.out[k] !== b.out[k]) console.log('  ' + k + '\n    prima | ' + JSON.stringify(a.out[k]).slice(0, 240) + '\n    dopo  | ' + JSON.stringify(b.out[k]).slice(0, 240));
    }
    [...a.errori.map(e => 'prima ' + e), ...b.errori.map(e => 'dopo ' + e)].forEach(e => console.log('  errore in console  ' + e));
  }
  await browser.close(); A.s.close(); B.s.close();
  fs.rmSync(temp, { recursive: true, force: true });

  console.log('\nDifferenze trovate ' + differenze + '. Errori in console ' + errori + '.');
  console.log(differenze || errori ? 'Controlla che ogni differenza sia voluta prima di unire a main.' : 'Il Nodo 01 risulta identico.');
  process.exit(differenze || errori ? 1 : 0);
})();
