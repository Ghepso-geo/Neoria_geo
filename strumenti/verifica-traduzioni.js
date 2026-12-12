// Neoria · controllo delle traduzioni.
// Uso:  node strumenti/verifica-traduzioni.js [lingua]      (lingua predefinita en)
// Serve il pacchetto acorn:  npm install --no-save acorn acorn-walk
// Il programma legge i sorgenti in js/, ricava tutti i testi italiani che possono comparire
// sullo schermo e controlla che il dizionario js/lingue/<lingua>.js e i file <lingua>-nodoNN.js
// abbiano una traduzione. Stampa i testi mancanti. Esce con errore se ce ne sono.
// Le parti variabili dei testi si scrivono {} e {#} per le sole cifre.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
let acorn, walk;
try { acorn = require('acorn'); walk = require('acorn-walk'); } catch (e) {
  console.log('Manca il pacchetto acorn. Lancia prima:  npm install --no-save acorn acorn-walk'); process.exit(2);
}
const lingua = process.argv[2] || 'en';
const radice = path.join(__dirname, '..');
const js = path.join(radice, 'js');
const PH = '\u0001';

// Dizionario
const w = { }; w.window = w; vm.createContext(w);
for (const f of fs.readdirSync(path.join(js, 'lingue')).filter(n => n.startsWith(lingua + '.js') || n.startsWith(lingua + '-'))) {
  vm.runInContext(fs.readFileSync(path.join(js, 'lingue', f), 'utf8'), w);
}
const norm = s => s.replace(/\s+/g, ' ').trim();
const dizionario = (w.NEORIA && w.NEORIA.LINGUE && w.NEORIA.LINGUE[lingua]) || {};
const chiavi = new Set(Object.keys(dizionario).map(norm));
if (!chiavi.size) { console.log('Nessun dizionario per la lingua ' + lingua); process.exit(2); }

// Nomi propri e testi tecnici che non si traducono
const ctx = { }; ctx.window = ctx; vm.createContext(ctx);
['echi.js'].concat(fs.readdirSync(js).filter(n => /^nodo\d+\.js$/.test(n))).forEach(f => vm.runInContext(fs.readFileSync(path.join(js, f), 'utf8'), ctx));
const N = ctx.NEORIA;
const nomi = new Set(['Neoria', 'Ilde Vanta', 'English', 'Italiano', 'Plasma', 'Bio']);
N.ECHI.forEach(e => nomi.add(e.nome));
Object.values(N.NODI).forEach(n => { if (n.luogo) nomi.add(n.luogo); if (n.custode) nomi.add(n.custode.nome); });
const tecnico = k => /^(use strict|NFD|SHA-256|AES-GCM|image\/(png|jpeg)|dontInvert|\[data-azione\]|NEO-(01|XX)-XXXX|NE1-.*|neoria[.|].*)$/.test(k) ||
  /^[A-Za-z0-9+\/=]{12,}$/.test(k) || /^[;{}]/.test(k) || /[|:]\{\}|\{\}[|:]/.test(k) || /^[0-9A-Za-z -]{40,}$/.test(k) || /^&\w+;$/.test(k) ||
  /^\{\}?(variante|santuario|finale|parola)/.test(k) || /^(tappa|scansione)\/\{\}$/.test(k) || /^filter:/.test(k);

function pezzo(n) {
  if (n.type === 'Literal' && typeof n.value === 'string') return n.value;
  if (n.type === 'TemplateLiteral') { let s = ''; n.quasis.forEach((q, i) => { s += q.value.cooked; if (i < n.expressions.length) s += PH; }); return s; }
  if (n.type === 'BinaryExpression' && n.operator === '+') return pezzo(n.left) + pezzo(n.right);
  return PH;
}
const trovati = new Map();
function aggiungi(testo, dove) {
  const segmenti = testo.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').split(/<[^>]*>/);
  const attr = /\b(?:placeholder|aria-label|alt|title)="([^"]*)"/g; let m;
  while ((m = attr.exec(testo))) segmenti.push(m[1]);
  for (let seg of segmenti) {
    const t = seg.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (!/[A-Za-zÀ-ÿ]{3,}/.test(t.replace(new RegExp(PH, 'g'), ''))) continue;
    if (/^[\u0001\s\d.,:;·%+\-–—×/()]*$/.test(t)) continue;
    if (/[=]|--|\.png|\.js|\bvar\(|px\b|^#|https?:|rgba?\(|\bfunction\b/.test(t)) continue;
    const k = t.replace(new RegExp(PH + '+', 'g'), '{}').replace(/\{nome\}/g, '{}');
    if (!/\s/.test(k) && /^[a-z_0-9{}\-]+$/.test(k)) continue;
    if (tecnico(k) || nomi.has(k)) continue;
    if (!trovati.has(k)) trovati.set(k, dove);
  }
}
for (const f of fs.readdirSync(js).filter(n => n.endsWith('.js'))) {
  const src = fs.readFileSync(path.join(js, f), 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 2020, locations: true });
  walk.fullAncestor(ast, (n, _s, anc) => {
    if (!(n.type === 'Literal' && typeof n.value === 'string') && n.type !== 'TemplateLiteral' && !(n.type === 'BinaryExpression' && n.operator === '+')) return;
    const padre = anc[anc.length - 2];
    if (padre && padre.type === 'BinaryExpression' && padre.operator === '+') return;
    if (padre && padre.type === 'Property' && padre.key === n) return;
    if (padre && padre.type === 'SwitchCase') return;
    if (padre && padre.type === 'BinaryExpression' && ['===', '!==', '==', '!='].includes(padre.operator)) return;
    aggiungi(pezzo(n), f + ':' + n.loc.start.line);
  });
}
// Le descrizioni dei traguardi e simili si compongono in più pezzi. Restano da controllare a mano.
// Un pezzo di frase composta (per esempio le due metà di un condizionale) è coperto se apre una chiave.
const inizi = [...chiavi];
const mancanti = [...trovati].filter(([k]) => !chiavi.has(k) && !inizi.some(c => c.startsWith(k + ' ')));
mancanti.forEach(([k, d]) => console.log(d + ' | ' + k));
console.log(mancanti.length ? '\n' + mancanti.length + ' testi senza traduzione in ' + lingua + '.' : 'Tutti i testi hanno una traduzione in ' + lingua + '.');
process.exit(mancanti.length ? 1 : 0);
