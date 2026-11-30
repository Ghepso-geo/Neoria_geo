# Uso: python3 strumenti/crea-immagini-listing.py dalla cartella del repository.
# Il risultato va in materiali/nodo01/. Per un nuovo Nodo cambia le costanti in alto e la cartella di uscita.
# Prima servono le schermate create da strumenti/crea-schermate.py.
import random, os
from playwright.sync_api import sync_playwright

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
R = 'file://' + REPO
D = REPO + 'materiali/nodo01/schermate/'
O = REPO + 'materiali/nodo01/immagini/'

BASE = '''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:VT;src:url(%sfonts/vt323.woff2)}
@font-face{font-family:PS;src:url(%sfonts/press-start-2p.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#0d0b1a;color:#f4f1ff;font-family:VT}
img{image-rendering:pixelated;display:block}
.px{font-family:PS;line-height:1.4}
.c{text-align:center}
#t{position:relative;overflow:hidden;background:#0d0b1a}
.st{position:absolute;display:block}
.cornice{position:absolute;inset:10px;border:3px solid #2fe0ff;box-shadow:inset 0 0 0 3px #0d0b1a,inset 0 0 0 6px #7a4fd6;pointer-events:none}
.ciano{color:#2fe0ff}.giallo{color:#ffd23f}.rosa{color:#ff3fa4}.viola{color:#7a4fd6}.chiaro{color:#b8f6ff}
.ombra{filter:brightness(0) invert(1) opacity(.13)}
</style></head><body><div id="t" style="width:%dpx;height:%dpx">%s%s</div></body></html>'''

def stelle(w, h, n, seed):
    r = random.Random(seed); s = ''
    for _ in range(n):
        d = r.choice([3, 3, 3, 6])
        s += '<i class="st" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx;background:%s;opacity:%.2f"></i>' % (
            r.randrange(w), r.randrange(h), d, d, r.choice(['#2fe0ff', '#7a4fd6', '#f4f1ff', '#ff3fa4']), r.uniform(.4, 1))
    return s

def img(p, w, extra=''):
    return '<img src="%s%s" style="width:%dpx;height:auto;%s">' % (R, p, w, extra)

def eco(n, w, extra=''): return img('img/echi/%s.png' % n, w, extra)

IMMAGINI = {}

# 1. Banner
w, h = 1200, 520
sil = ''.join(eco(n, 88, 'opacity:.9') for n in ['bombyra', 'lampyra', 'lacunix', 'radiola', 'corvix', 'ranuvox', 'talpix'])
IMMAGINI['01_banner'] = (w, h, '''
<div style="position:absolute;left:0;right:0;top:44px;display:flex;flex-direction:column;align-items:center">
  %s
  <div class="px ciano" style="font-size:20px;margin-top:20px;letter-spacing:3px">NODO 01</div>
  <div style="font-size:40px;margin-top:6px">Villafranca Padovana</div>
  <div class="giallo" style="font-size:30px;margin-top:8px;letter-spacing:1px">La Trama si è spenta. Gli Echi no.</div>
</div>
<div style="position:absolute;left:60px;right:60px;bottom:34px;display:flex;justify-content:space-between;align-items:flex-end">
  %s %s %s
  <div style="display:flex;gap:4px;align-items:flex-end">%s</div>
  %s
</div>
<div class="cornice"></div>''' % (img('img/icone/logo.png', 576), eco('vulpara', 100), eco('testudra', 100), eco('meduna', 100), '', eco('iridia', 110, 'filter:brightness(0) drop-shadow(0 0 6px #ff3fa4)')), 90)

# 2. Trama e personaggi
w, h = 1200, 520
def scheda(sprite, nome, ruolo, testo, colore):
    return '''<div style="flex:1;border:3px solid %s;background:#1f1d3a;padding:22px 20px;display:flex;flex-direction:column;align-items:center;gap:10px">
  %s<div class="px" style="font-size:14px;color:%s">%s</div>
  <div class="px chiaro" style="font-size:9px">%s</div>
  <div class="c" style="font-size:25px;line-height:1">%s</div></div>''' % (colore, img(sprite, 150), colore, nome, ruolo, testo)
IMMAGINI['02_personaggi'] = (w, h, '''
<div style="position:absolute;inset:34px 40px;display:flex;flex-direction:column;gap:22px">
  <div class="px c ciano" style="font-size:16px">CHI INCONTRERAI NEL NODO 01</div>
  <div style="display:flex;gap:22px;flex:1">%s%s%s</div>
</div>''' % (
    scheda('img/personaggi/ilde.png', 'ILDE VANTA', 'RICERCATRICE', 'Studia gli Echi e ti guida passo dopo passo.', '#2fe0ff'),
    scheda('img/personaggi/agente.png', 'COLLETTIVO', 'STATICO', 'Vuole spegnere gli Echi prima di te.', '#e0303f'),
    scheda('img/personaggi/vera.png', 'VERA LUMEN', 'CUSTODE DEL NODO', 'Protegge il Frammento e la strada verso il contenitore.', '#ffd23f')), 0)

# 3. Starter
w, h = 1200, 470
def st(n, nome, el, icona, col):
    return '''<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:12px">%s
<div class="px" style="font-size:16px;color:%s">%s</div>
<div style="display:flex;gap:8px;align-items:center;font-size:26px">%s %s</div></div>''' % (eco(n, 210), col, nome, img('img/icone/' + icona, 28), el)
IMMAGINI['03_starter'] = (w, h, '''
<div style="position:absolute;inset:36px 40px;display:flex;flex-direction:column;gap:18px">
  <div class="px c ciano" style="font-size:16px">TRE ECHI RISPONDONO AL TUO DIAPASON</div>
  <div class="c" style="font-size:28px">Solo uno si legherà a te.</div>
  <div style="display:flex;gap:20px;margin-top:6px">%s%s%s</div>
</div>
<div class="cornice"></div>''' % (st('vulpara', 'VULPARA', 'Plasma', 'el_plasma.png', '#ff7a1a'), st('testudra', 'TESTUDRA', 'Bio', 'el_bio.png', '#9dff3a'), st('meduna', 'MEDUNA', 'Idro', 'el_idro.png', '#2fe0ff')), 50)

# 4. Schermate dell'app
w, h = 1200, 770
def tel(f, didascalia):
    return '''<div style="display:flex;flex-direction:column;align-items:center;gap:14px">
<div style="border:6px solid #3b2a6b;border-radius:26px;padding:10px 6px;background:#1f1d3a"><img src="file://%s%s" style="width:250px;border-radius:10px"></div>
<div class="px c" style="font-size:10px;color:#b8f6ff;width:270px;line-height:1.6">%s</div></div>''' % (D, f, didascalia)
IMMAGINI['04_app'] = (w, h, '''
<div style="position:absolute;inset:30px 24px;display:flex;flex-direction:column;gap:22px">
  <div class="px c ciano" style="font-size:16px">IL TUO TELEFONO DIVENTA UN DIAPASON</div>
  <div style="display:flex;justify-content:space-between">%s%s%s%s</div>
</div>''' % (tel('s0_inizio.png', 'INSERISCI IL CODICE DEL NODO'), tel('s3_avamposto.png', "L'AVAMPOSTO E LE TAPPE"),
            tel('s5_lotta.png', 'LOTTE A TURNI CON GLI ECHI'), tel('s6_archivio.png', "COMPLETA L'ARCHIVIO")), 0)

# 5. Archivio degli Echi
w, h = 1200, 420
tutti = ['vulpara', 'testudra', 'meduna', 'bombyra', 'lampyra', 'lacunix', 'muscora', 'nebulo', 'ignarok', 'radiola',
         'corvix', 'ranuvox', 'talpix', 'alveara', 'lanternix', 'tempestra', 'vulparion', 'testudrax', 'medunova', 'iridia']
celle = ''
for i, n in enumerate(tutti):
    visibile = i in (0, 3, 4, 11, 9)
    celle += '''<div style="width:104px;height:104px;background:#1f1d3a;border:2px solid %s;display:flex;align-items:center;justify-content:center;position:relative">
%s<span class="px" style="position:absolute;left:5px;top:5px;font-size:8px;color:#7a4fd6">%03d</span></div>''' % (
        '#2fe0ff' if visibile else '#3b2a6b', eco(n, 80, '' if visibile else 'filter:brightness(0) invert(18%) sepia(30%) saturate(900%) hue-rotate(220deg)'), i + 1)
IMMAGINI['05_archivio'] = (w, h, '''
<div style="position:absolute;inset:30px 40px;display:flex;flex-direction:column;align-items:center;gap:18px">
  <div class="px c ciano" style="font-size:16px">20 ECHI DA SCOPRIRE</div>
  <div style="display:grid;grid-template-columns:repeat(10,104px);gap:8px">%s</div>
  <div class="c" style="font-size:26px">Uno di loro appare soltanto a chi trova il registro.</div>
</div>''' % celle, 0)

# 6. Nuovi Nodi
w, h = 1200, 360
IMMAGINI['06_nuovi_nodi'] = (w, h, '''
<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:60px">
  %s
  <div style="display:flex;flex-direction:column;gap:16px;max-width:560px">
    <div class="px ciano" style="font-size:18px;line-height:1.6">ALTRI NODI ASPETTANO DI RISVEGLIARSI</div>
    <div style="font-size:32px;line-height:1">Vuoi creare il prossimo Nodo nella tua zona? Contatta Ghepso.</div>
  </div>
  <div style="position:relative">%s<div class="px rosa" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:44px">?</div></div>
</div>
<div class="cornice"></div>''' % (img('img/icone/nodo01.png', 190), img('img/icone/nodo01.png', 190, 'filter:grayscale(1) brightness(.45)')), 40)

# 7. Cosa portare
w, h = 1200, 300
def voce(icona, titolo, testo):
    return '''<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:10px">%s
<div class="px giallo" style="font-size:12px">%s</div><div class="c" style="font-size:24px;line-height:1">%s</div></div>''' % (img('img/icone/' + icona, 72), titolo, testo)
IMMAGINI['07_prima_di_partire'] = (w, h, '''
<div style="position:absolute;inset:34px 40px;display:flex;gap:26px;align-items:flex-start">%s%s%s%s</div>
<div class="cornice"></div>''' % (voce('scarpone.png', 'CIRCA 3 KM', 'Percorso a piedi in paese'), voce('nodo01.png', 'CIRCA 2 ORE', 'Tra cammino, lotte e ricerca'),
                                  voce('telecomando.png', 'TELEFONO', 'Con internet e batteria carica'), voce('ricarica.png', 'POWERBANK', 'Consigliato per sicurezza')), 0)

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(device_scale_factor=1)
    for nome, (w, h, corpo, nst) in IMMAGINI.items():
        pg.set_viewport_size({'width': w, 'height': h})
        open('/tmp/neoria-tmp.html', 'w').write(BASE % (R, R, w, h, stelle(w, h, nst, len(nome)), corpo))
        pg.goto('file:///tmp/neoria-tmp.html')
        pg.wait_for_timeout(400)
        pg.locator('#t').screenshot(path=O + nome + '.png')
    b.close()
print('ok')
