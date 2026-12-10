#!/usr/bin/env python3
# Neoria · controllo dell'Archivio degli Echi.
# Da lanciare ogni volta che si aggiunge un Eco o un Nodo:  python3 strumenti/verifica-archivio.py
# Controlla numeri doppi, evoluzioni, Echi che non si possono ottenere e Echi senza immagine.
# Il file strumenti/registro-echi.json ricorda numero e nome di ogni Eco già pubblicato.
# Con l'opzione --aggiorna il registro registra i nuovi Echi (mai si cambia o si riusa un numero).

import json, os, subprocess, sys

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REGISTRO = os.path.join(RADICE, 'strumenti', 'registro-echi.json')
MAX_ECHI = 64   # limite del Codice Sintonizzatore v4
MAX_NODI = 32

JS = r'''
global.window = global; window.NEORIA = {};
const fs = require('fs'), path = require('path');
const dir = process.argv[1];
for (const f of ['echi.js'].concat(fs.readdirSync(path.join(dir, 'js')).filter(n => /^nodo\d+\.js$/.test(n)).sort())) {
  eval(fs.readFileSync(path.join(dir, 'js', f), 'utf8'));
}
const N = window.NEORIA;
const nodi = Object.keys(N.NODI).map(k => {
  const nd = N.NODI[k];
  return { numero: nd.numero, nome: nd.nome, luogo: nd.luogo || null,
    selvatici: [].concat(...(nd.tappe || []).map(t => (t.selvatici || []).map(x => x.id))) };
});
console.log(JSON.stringify({ echi: N.ECHI, nodi }));
'''

def main():
    aggiorna = '--aggiorna' in sys.argv
    r = subprocess.run(['node', '-e', JS, RADICE], capture_output=True, text=True)
    if r.returncode:
        print('Non riesco a leggere i dati dell\'app:\n' + r.stderr); sys.exit(2)
    dati = json.loads(r.stdout)
    echi, nodi = dati['echi'], dati['nodi']
    errori, avvisi = [], []

    ids = [e['id'] for e in echi]
    for i in sorted(set(i for i in ids if ids.count(i) > 1)):
        errori.append('Numero %d usato da più Echi.' % i)
    for e in echi:
        if not (1 <= e['id'] <= MAX_ECHI):
            errori.append('%s ha il numero %d fuori dal limite 1-%d del Codice Sintonizzatore.' % (e['nome'], e['id'], MAX_ECHI))
    mancanti = [i for i in range(1, max(ids) + 1) if i not in ids]
    if mancanti:
        avvisi.append('Numeri liberi in mezzo al catalogo: %s. Va bene solo se erano stati ritirati.' % mancanti)

    per_id = {e['id']: e for e in echi}
    def categoria(e):
        r = e.get('rarita')
        return 'iniziale' if r == 'Iniziale' else 'evoluzione' if r == 'Evoluzione' else 'segreto' if r == 'Speciale' else 'selvatico'

    # Evoluzioni
    prede = {}
    for e in echi:
        if e.get('evolve'):
            t = e['evolve']['in']
            if t not in per_id:
                errori.append('%s evolve in un Eco che non esiste (%s).' % (e['nome'], t))
            else:
                prede.setdefault(t, []).append(e['nome'])
                if categoria(per_id[t]) != 'evoluzione':
                    avvisi.append('%s evolve in %s ma %s non ha rarità Evoluzione.' % (e['nome'], per_id[t]['nome'], per_id[t]['nome']))
                if per_id[t].get('evolve'):
                    errori.append('%s evolve due volte (ogni Eco evolve al massimo una volta).' % per_id[t]['nome'])
    for e in echi:
        if categoria(e) == 'evoluzione':
            n = len(prede.get(e['id'], []))
            if n == 0: errori.append('%s è un\'evoluzione ma nessun Eco evolve in lui. Non si può ottenere.' % e['nome'])
            if n > 1: errori.append('%s ha più di un Eco che evolve in lui: %s.' % (e['nome'], ', '.join(prede[e['id']])))

    # Echi selvatici e Nodi
    numeri_nodi = set()
    nei_nodi = {}   # id -> set di numeri di Nodo dove compare nelle tabelle
    for nd in nodi:
        n = int(nd['numero']); numeri_nodi.add(n)
        if n > MAX_NODI: errori.append('Il Nodo %d supera il limite di %d Nodi del codice.' % (n, MAX_NODI))
        for i in nd['selvatici']:
            if i not in per_id: errori.append('Il Nodo %02d fa incontrare l\'Eco %s che non esiste.' % (n, i))
            nei_nodi.setdefault(i, set()).add(n)
        if not nd.get('luogo'): avvisi.append('Il Nodo %02d non ha il campo luogo (si usa il nome del Nodo nei traguardi).' % n)
    for e in echi:
        cat = categoria(e)
        dichiarati = set(e.get('nodi') or [])
        trovati = nei_nodi.get(e['id'], set())
        if cat == 'selvatico':
            if not dichiarati: errori.append('%s è selvatico ma non ha il campo nodi. Non conta in nessun traguardo.' % e['nome'])
            if dichiarati - trovati: errori.append('%s dice di vivere nei Nodi %s ma non compare nelle loro tabelle di incontro.' % (e['nome'], sorted(dichiarati - trovati)))
            if trovati - dichiarati: errori.append('%s compare nelle tabelle dei Nodi %s ma il suo campo nodi non li elenca.' % (e['nome'], sorted(trovati - dichiarati)))
        else:
            if dichiarati: avvisi.append('%s (%s) ha il campo nodi ma non è selvatico.' % (e['nome'], cat))
            if trovati: errori.append('%s (%s) compare nelle tabelle di incontro dei Nodi %s.' % (e['nome'], cat, sorted(trovati)))
        if not os.path.exists(os.path.join(RADICE, 'img', 'echi', e['nome'].lower() + '.png')):
            errori.append('Manca l\'immagine img/echi/%s.png.' % e['nome'].lower())
    if sum(1 for e in echi if categoria(e) == 'iniziale') < 1:
        errori.append('Non c\'è nessun Eco iniziale.')

    # Registro: numeri e nomi non cambiano mai
    registro = {}
    if os.path.exists(REGISTRO):
        registro = {int(k): v for k, v in json.load(open(REGISTRO, encoding='utf-8')).items()}
    for i, nome in registro.items():
        if i not in per_id: errori.append('L\'Eco %d (%s) era nel registro e ora manca. Un numero non si toglie e non si riusa.' % (i, nome))
        elif per_id[i]['nome'] != nome: errori.append('Il numero %d era %s e ora è %s. Un numero non si riassegna.' % (i, nome, per_id[i]['nome']))
    nuovi = [e for e in echi if e['id'] not in registro]
    if nuovi and aggiorna and not errori:
        for e in nuovi: registro[e['id']] = e['nome']
        json.dump({str(k): registro[k] for k in sorted(registro)}, open(REGISTRO, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('Registro aggiornato con: ' + ', '.join('%d %s' % (e['id'], e['nome']) for e in nuovi))
    elif nuovi:
        avvisi.append('Echi non ancora nel registro: %s. Lancia con --aggiorna quando sono pubblicati.' % ', '.join(e['nome'] for e in nuovi))

    # Riepilogo
    print('Echi: %d su %d possibili. Nodi: %d.' % (len(echi), MAX_ECHI, len(nodi)))
    for nd in sorted(nodi, key=lambda x: x['numero']):
        n = int(nd['numero'])
        elenco = [e['nome'] for e in echi if n in (e.get('nodi') or [])]
        print('  Nodo %02d %s: %d selvatici (%s)' % (n, nd.get('luogo') or nd['nome'], len(elenco), ', '.join(elenco)))
    for cat in ('iniziale', 'evoluzione', 'segreto'):
        print('  %s: %s' % (cat, ', '.join(e['nome'] for e in echi if categoria(e) == cat) or '-'))
    for a in avvisi: print('AVVISO  ' + a)
    for e in errori: print('ERRORE  ' + e)
    if errori:
        print('\nControllo NON superato (%d errori).' % len(errori)); sys.exit(1)
    print('\nControllo superato.')

main()
