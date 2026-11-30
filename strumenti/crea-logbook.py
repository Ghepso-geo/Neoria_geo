# Uso: python3 strumenti/crea-logbook.py dalla cartella del repository.
# Il PDF va in materiali/privato/, che resta fuori da GitHub. Per un nuovo Nodo cambia le costanti in alto e la cartella di uscita.
import base64, io, math, random, os
from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
OUT = REPO + 'materiali/privato/'  # cartella esclusa da GitHub perché il PDF contiene la Parola
CODICE = 'GCC1045'
import json
PAROLA = json.load(open(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/strumenti/segreti-nodo01.json'))['parola'].upper()

def png(path, scala=8):
    im = Image.open(REPO + path).convert('RGBA')
    im = im.resize((im.size[0] * scala, im.size[1] * scala), Image.NEAREST)
    b = io.BytesIO(); im.save(b, 'PNG')
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

def eco(n): return png('img/echi/%s.png' % n)

def font(f):
    return 'data:font/woff2;base64,' + base64.b64encode(open(REPO + 'fonts/' + f, 'rb').read()).decode()

PW, PH = 54, 50      # riquadro in mm
TAB = 8              # linguetta colla
SELVATICI = ['bombyra', 'lampyra', 'lacunix', 'muscora', 'nebulo', 'radiola', 'corvix', 'ranuvox',
             'talpix', 'ignarok', 'alveara', 'lanternix', 'tempestra', 'vulparion', 'testudrax', 'medunova']

def stelle(seed, n=26):
    r = random.Random(seed); s = ''
    for _ in range(n):
        while True:
            x, y = r.uniform(1, PW - 2), r.uniform(1, PH - 2)
            if x < 4.5 or x > PW - 5.5 or y < 2.2: break
        c = r.choice(['#2fe0ff', '#7a4fd6', '#f4f1ff', '#ff3fa4'])
        d = r.choice([0.5, 0.5, 0.8])
        s += '<i style="left:%.1fmm;top:%.1fmm;width:%smm;height:%smm;background:%s"></i>' % (x, y, d, d, c)
    return '<div class="stelle">' + s + '</div>'

# ---------- riquadri ----------

def copertina():
    return '''<div class="pan scuro">%s
  <img class="logo" src="%s">
  <div class="px ciano c" style="font-size:4.6pt;margin-top:1.6mm;letter-spacing:.3pt">REGISTRO DI RISONANZA</div>
  <img class="nodo" src="%s">
  <div class="vt c" style="font-size:9.5pt;margin-top:.6mm">VILLAFRANCA PADOVANA</div>
  <div class="gcbox"><span class="px" style="font-size:3.6pt;color:#b8f6ff">CODICE CACHE</span><span class="px giallo" style="font-size:7.4pt">%s</span></div>
</div>''' % (stelle(1), png('img/icone/logo.png'), png('img/icone/nodo01.png'), CODICE)

def avviso():
    return '''<div class="pan">
  <div class="testa"><span class="px">ATTENZIONE</span><span class="px rosa">!</span></div>
  <p class="vt corpo"><b>Hai trovato questo contenitore per caso?</b> Questo oggetto fa parte del geocaching, una caccia al tesoro con il GPS. Il contenitore non è pericoloso. Per favore rimettilo esattamente dove l'hai trovato.</p>
  <p class="vt corpo" style="margin-top:1.2mm">Per saperne di più visita <b>geocaching.com</b> e cerca il codice <b>%s</b>.</p>
  <div class="piede px">NEORIA · NODO 01</div>
</div>''' % CODICE

def ilde():
    return '''<div class="pan">
  <div class="testa"><span class="px">MESSAGGIO DI ILDE</span><span class="px ciano">&#9632;</span></div>
  <div style="display:flex;gap:1.6mm;align-items:flex-start">
    <img src="%s" style="width:11mm;height:11mm;flex:none;margin-top:.4mm">
    <p class="vt corpo" style="margin:0">Sintonizzatore, ce l'hai fatta. La Custode si è arresa e il Nodo 01 ha ripreso a risuonare.</p>
  </div>
  <p class="vt corpo" style="margin-top:1mm">Questo registro custodisce i nomi di chi ha riacceso la Trama. Scrivi il tuo, chiudi bene il contenitore e lascia tutto pronto per il prossimo Sintonizzatore.</p>
  <div class="firma vt">Ilde, ricercatrice del Diapason</div>
</div>''' % png('img/personaggi/ilde.png')

def parola():
    tess = ''.join('<span>%s</span>' % c for c in PAROLA)
    return '''<div class="pan viola">
  <div class="testa chiara"><span class="px">PAROLA DI RISONANZA</span><img src="%s" style="width:3.4mm;height:3.4mm"></div>
  <div class="tessere px">%s</div>
  <div style="display:flex;gap:1.4mm;align-items:center;margin-top:1.6mm">
    <img src="%s" style="width:13mm;height:13mm;flex:none">
    <p class="vt corpo" style="margin:0;color:#f4f1ff">Scrivi la parola nel Profilo dell'app. Un Eco nascosto risponderà al richiamo.</p>
  </div>
  <div class="segreto px">NON SVELARLA NEI LOG ONLINE</div>
</div>''' % (png('img/icone/sigillo.png'), tess, eco('iridia'))

def censimento():
    col = ''
    for n in ['vulpara', 'testudra', 'meduna']:
        col += '''<div class="col"><img src="%s"><div class="vt" style="font-size:8.5pt">%s</div><div class="tacche"></div></div>''' % (eco(n), n.capitalize())
    return '''<div class="pan">
  <div class="testa"><span class="px">CENSIMENTO</span><span class="px ciano">&#9632;</span></div>
  <p class="vt corpo" style="margin-bottom:.8mm">Con quale Eco hai iniziato il viaggio? Aggiungi una tacca sotto il tuo compagno.</p>
  <div class="tre">%s</div>
</div>''' % col

def mappa():
    pts = [('1', 'VARCO', 45.495056, 11.797361), ('2', 'RADURA', 45.492694, 11.793611),
           ('3', 'LABORATORIO', 45.490639, 11.794889), ('4', 'ARENA', 45.490167, 11.791722),
           ('5', 'SANTUARIO', 45.491250, 11.798889)]
    k = math.cos(math.radians(45.4925))
    xs = [p[3] * k for p in pts]; ys = [p[2] for p in pts]
    W, H, m = 48, 35, 4.5
    sc = min((W - 2 * m) / (max(xs) - min(xs)), (H - 2 * m) / (max(ys) - min(ys)))
    ox = (W - (max(xs) - min(xs)) * sc) / 2; oy = (H - (max(ys) - min(ys)) * sc) / 2
    P = [(ox + (x - min(xs)) * sc, H - oy - (y - min(ys)) * sc) for x, y in zip(xs, ys)]
    grid = ''.join('<line x1="%d" y1="0" x2="%d" y2="%d" class="g"/>' % (x, x, H) for x in range(0, W + 1, 4))
    grid += ''.join('<line x1="0" y1="%d" x2="%d" y2="%d" class="g"/>' % (y, W, y) for y in range(0, H + 1, 4))
    path = 'M' + ' L'.join('%.2f %.2f' % p for p in P)
    nodi = ''
    pos = {'1': (2, .9, 'start'), '2': (-2.1, .9, 'end'), '3': (-1, 4.4, 'middle'), '4': (0, -2.3, 'middle'), '5': (.6, 4.4, 'middle')}
    for (n, nome, _, _), (x, y) in zip(pts, P):
        col = '#ff3fa4' if n == '5' else '#7a4fd6'
        nodi += '<rect x="%.2f" y="%.2f" width="3" height="3" fill="#fff" stroke="%s" stroke-width=".55"/>' % (x - 1.5, y - 1.5, col)
        nodi += '<text x="%.2f" y="%.2f" class="n">%s</text>' % (x, y + .75, n)
        dx, dy, a = pos[n]
        nodi += '<text x="%.2f" y="%.2f" class="l" text-anchor="%s">%s</text>' % (x + dx, y + dy, a, nome)
    x5, y5 = P[4]
    nodi += '<text x="%.2f" y="%.2f" class="x">&#10022;</text>' % (x5 + 2.2, y5 - 1.6)
    svg = '''<svg viewBox="0 0 %d %d" style="width:%dmm;height:%dmm;display:block">%s
<path d="%s" fill="none" stroke="#2fe0ff" stroke-width=".7" stroke-dasharray="1.4 .9"/>%s</svg>''' % (W, H, W, H, grid, path, nodi)
    return '''<div class="pan">
  <div class="testa"><span class="px">MAPPA DEL NODO 01</span><span class="px rosa">&#10022;</span></div>
  %s
  <div class="vt" style="font-size:8pt;margin-top:.4mm;color:#3b2a6b">La stella segna questo registro.</div>
</div>''' % svg

def istruzioni():
    return '''<div class="pan">
  <div class="testa"><span class="px">COME FIRMARE</span><span class="px ciano">&#9632;</span></div>
  <p class="vt corpo">Scrivi il tuo nick, la data e l'Eco che ha vinto la lotta contro la Custode. Se c'è spazio lascia un saluto al prossimo Sintonizzatore.</p>
  <div class="esempio vt"><span class="px" style="font-size:3.8pt;color:#7a4fd6">ES.</span> Ghepso &middot; 30.11.26 &middot; Vulparion</div>
  <p class="vt corpo" style="margin-top:1mm">Registra il ritrovamento anche su geocaching.com con il codice <b>%s</b>. La Cartolina di Risonanza può accompagnare il tuo log.</p>
</div>''' % CODICE

def registro(da, sprite, titolo='REGISTRO'):
    righe = ''.join('<div class="riga"><span class="px">%02d</span></div>' % n for n in range(da, da + 5))
    return '''<div class="pan">
  <div class="testa"><span class="px">%s</span><span class="px gc">%s</span><img src="%s" style="width:5mm;height:5mm;margin:-1mm 0"></div>
  <div class="cap vt"><span>nick</span><span>data</span><span>eco</span></div>
  %s
</div>''' % (titolo, CODICE, eco(sprite), righe)

def retro():
    return '''<div class="pan scuro">%s
  <div class="px ciano c" style="font-size:4.6pt;margin-top:1mm">FINE DELLA</div>
  <div class="px ciano c" style="font-size:4.6pt;margin-top:.6mm">TRASMISSIONE</div>
  <img src="%s" style="width:12mm;height:12mm;display:block;margin:1.4mm auto .6mm">
  <p class="vt c" style="font-size:9pt;margin:0;line-height:1">Il Nodo 01 risuona grazie a te. Altri Nodi si stanno già risvegliando.</p>
  <p class="vt c" style="font-size:8pt;margin:1.2mm 0 0;line-height:1;color:#b8f6ff">Registro pieno o rovinato? Scrivilo nel log e Ghepso lo sostituirà.</p>
  <div class="px c giallo" style="font-size:3.6pt;margin-top:1.2mm">NEORIA &middot; %s</div>
</div>''' % (stelle(7, 18), png('img/icone/frammento.png'), CODICE)

def continua():
    return '''<div class="pan scuro">%s
  <img class="logo" src="%s" style="margin-top:3mm">
  <div class="px ciano c" style="font-size:4.4pt;margin-top:2mm">REGISTRO DI RISONANZA</div>
  <div class="px c" style="font-size:5pt;margin-top:2mm;color:#ff3fa4">CONTINUA</div>
  <p class="vt c" style="font-size:9pt;margin:2mm 0 0;line-height:1">Altre righe per il registro del Nodo 01.</p>
  <div class="gcbox"><span class="px" style="font-size:3.6pt;color:#b8f6ff">CODICE CACHE</span><span class="px giallo" style="font-size:7.4pt">%s</span></div>
</div>''' % (stelle(3), png('img/icone/logo.png'), CODICE)

# ---------- impaginazione ----------

def striscia(pannelli, top, colla=True):
    n = len(pannelli)
    w = n * PW + (TAB if colla else 0)
    left = (297 - w) / 2
    pieghe = ''.join('<div class="piega" style="left:%dmm"></div>' % (i * PW) for i in range(1, n + (1 if colla else 0)))
    tab = '<div class="colla" style="left:%dmm"><span class="px">COLLA</span></div>' % (n * PW) if colla else ''
    return '''<div class="striscia" style="left:%.1fmm;top:%dmm;width:%dmm">%s%s%s<div class="forbici" style="top:-3.6mm">&#9986;</div></div>''' % (
        left, top, w, ''.join(pannelli), pieghe, tab)

TOPS = [24, 82, 140]
sp = iter(SELVATICI * 3)

pag1 = [
    striscia([copertina(), avviso(), ilde(), parola(), censimento()], TOPS[0]),
    striscia([mappa(), istruzioni(), registro(1, next(sp)), registro(6, next(sp)), registro(11, next(sp))], TOPS[1]),
    striscia([registro(16, next(sp)), registro(21, next(sp)), registro(26, next(sp)), registro(31, next(sp)), retro()], TOPS[2], colla=False),
]
num = 36
s1 = [continua()]
for _ in range(4): s1.append(registro(num, next(sp))); num += 5
s2 = []
for _ in range(5): s2.append(registro(num, next(sp))); num += 5
s3 = []
for _ in range(5): s3.append(registro(num, next(sp))); num += 5
pag2 = [striscia(s1, TOPS[0]), striscia(s2, TOPS[1]), striscia(s3, TOPS[2], colla=False)]

ISTR1 = ('<b>Come montarlo.</b> Stampa al 100%, senza adattare alla pagina. Ritaglia le tre strisce lungo il bordo grigio. '
         'Incolla ogni linguetta COLLA dietro il primo riquadro della striscia successiva. Piega a fisarmonica lungo le linee tratteggiate. '
         'Il registro chiuso misura 54 × 50 mm. Conviene chiuderlo in una bustina richiudibile.')
ISTR2 = ('<b>Strisce aggiuntive.</b> Usale quando il registro si riempie. Ritagliale, uniscile con le linguette e fissale in fondo al registro con un pezzetto di nastro adesivo. '
         'La numerazione continua dalla riga 36.')

def pagina(strisce, titolo, istr):
    return '''<section class="pagina">
  <div class="intest"><img src="%s" style="height:4.6mm"><span class="px">%s</span><span class="px gc2">%s</span></div>
  %s
  <div class="istr vt">%s</div>
</section>''' % (png('img/icone/logo.png'), titolo, CODICE, ''.join(strisce), istr)

CSS = '''
@font-face{font-family:VT;src:url(FONT_VT)}
@font-face{font-family:PS;src:url(FONT_PS)}
@page{size:297mm 210mm;margin:0}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:#0d0b1a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
img{image-rendering:pixelated}
.px{font-family:PS;line-height:1.3}
.vt{font-family:VT}
.c{text-align:center}
.ciano{color:#2fe0ff}.giallo{color:#ffd23f}.rosa{color:#ff3fa4}
.pagina{position:relative;width:297mm;height:210mm;overflow:hidden;page-break-after:always}
.intest{position:absolute;left:9.5mm;right:9.5mm;top:8mm;display:flex;align-items:center;gap:3mm;border-bottom:.3mm solid #7a4fd6;padding-bottom:1.6mm}
.intest .px{font-size:6pt;color:#3b2a6b}
.intest .gc2{margin-left:auto;color:#7a4fd6}
.istr{position:absolute;left:9.5mm;right:9.5mm;top:194mm;font-size:10.5pt;line-height:1.05;color:#3b2a6b}
.striscia{position:absolute;height:50mm;display:flex;outline:.25mm solid #9a96ad}
.pan{position:relative;width:54mm;height:50mm;flex:none;padding:2.6mm 3mm;overflow:hidden;background:#fff}
.scuro{background:#0d0b1a;color:#f4f1ff}
.viola{background:#3b2a6b;color:#f4f1ff}
.stelle i{position:absolute;display:block}
.logo{display:block;width:34mm;margin:2.4mm auto 0;position:relative}
.nodo{display:block;width:15mm;height:15mm;margin:1.6mm auto 0;position:relative}
.gcbox{position:absolute;left:6mm;right:6mm;bottom:2.6mm;border:.35mm solid #ffd23f;padding:1mm 0 .9mm;display:flex;flex-direction:column;align-items:center;gap:.6mm;background:#0d0b1a}
.testa{display:flex;align-items:center;justify-content:space-between;gap:1mm;border-bottom:.3mm solid #7a4fd6;padding-bottom:1mm;margin-bottom:1.3mm}
.testa .px{font-size:4.3pt;color:#3b2a6b}
.testa .gc{color:#7a4fd6;margin-left:auto;margin-right:1mm}
.testa.chiara{border-color:#2fe0ff}.testa.chiara .px{color:#b8f6ff}
.corpo{font-size:9.6pt;line-height:.98;margin:0}
.piede{position:absolute;left:3mm;right:3mm;bottom:2.4mm;font-size:3.6pt;color:#7a4fd6;text-align:center;border-top:.25mm dashed #b6acd9;padding-top:1mm}
.firma{position:absolute;right:3mm;bottom:2.2mm;font-size:8.6pt;color:#7a4fd6;font-style:italic}
.tessere{display:flex;justify-content:center;gap:.9mm;margin-top:.4mm}
.tessere span{width:6.2mm;height:7mm;border:.35mm solid #2fe0ff;background:#0d0b1a;color:#ffd23f;display:flex;align-items:center;justify-content:center;font-size:7.5pt;box-shadow:.5mm .5mm 0 #ff3fa4}
.segreto{position:absolute;left:3mm;right:3mm;bottom:2.3mm;font-size:3.3pt;color:#ff3fa4;text-align:center;border-top:.25mm solid #7a4fd6;padding-top:1mm}
.tre{display:flex;gap:1.4mm}
.tre .col{flex:1;display:flex;flex-direction:column;align-items:center}
.tre img{width:9mm;height:9mm}
.tacche{width:100%;height:13.5mm;border:.3mm solid #7a4fd6;margin-top:.4mm;background:repeating-linear-gradient(#fff 0 3.1mm,#e7e1f7 3.1mm 3.4mm)}
svg .g{stroke:#ece8f6;stroke-width:.2}
svg .n{font-family:PS;font-size:1.7px;text-anchor:middle;fill:#3b2a6b}
svg .l{font-family:VT;font-size:3.3px;fill:#3b2a6b}
svg .x{font-size:3.6px;fill:#ff3fa4}
.esempio{margin-top:1.2mm;border:.25mm dashed #7a4fd6;padding:.6mm 1.2mm;font-size:9.4pt;background:#f4f1ff}
.cap{display:flex;justify-content:space-between;padding-left:5.6mm;font-size:7.5pt;color:#9a8fc4;margin:-.8mm 0 -.4mm;padding-right:2mm}
.riga{height:7.1mm;border-bottom:.25mm solid #b6acd9;display:flex;align-items:flex-end;padding-bottom:.7mm}
.riga .px{font-size:3.6pt;color:#7a4fd6}
.piega{position:absolute;top:0;bottom:0;width:0;border-left:.25mm dashed #b6acd9;z-index:2}
.scuro + .piega,.piega{mix-blend-mode:normal}
.colla{position:absolute;top:0;width:8mm;height:50mm;background:repeating-linear-gradient(45deg,#fff 0 1mm,#efeaf9 1mm 2mm);clip-path:polygon(0 0,100% 3mm,100% 47mm,0 100%);display:flex;align-items:center;justify-content:center}
.colla span{writing-mode:vertical-rl;font-size:4pt;color:#9a8fc4;letter-spacing:.6pt}
.forbici{position:absolute;left:-4mm;font-size:9pt;color:#9a96ad;line-height:1}
'''.replace('FONT_VT', font('vt323.woff2')).replace('FONT_PS', font('press-start-2p.woff2'))

html = '<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Registro di Risonanza</title><style>%s</style></head><body>%s%s</body></html>' % (
    CSS,
    pagina(pag1, 'REGISTRO DI RISONANZA &middot; NODO 01', ISTR1),
    pagina(pag2, 'STRISCE AGGIUNTIVE &middot; NODO 01', ISTR2))
open('/tmp/neoria-logbook.html', 'w').write(html)

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.goto('file:///tmp/neoria-logbook.html'); pg.wait_for_timeout(600)
    pg.pdf(path=OUT + 'Neoria_Logbook_Nodo01_GCC1045.pdf', width='297mm', height='210mm', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
    b.close()
print('ok')
