# Uso: python3 strumenti/crea-libro.py LARGHEZZA ALTEZZA SPESSORE
# Le misure sono in millimetri e descrivono il fumetto chiuso, per esempio 160 210 8.
# Crea la sovraccoperta, l'avviso per chi trova il libro e le etichette in materiali/nodo01/.
# Crea la carta finale con la Parola in materiali/privato/, che resta fuori da GitHub.
import base64, io, json, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
PUB = REPO + 'materiali/nodo01/'
PRIV = REPO + 'materiali/privato/'
CODICE = 'GCC1045'
PAROLA = json.load(open(REPO + 'strumenti/segreti-nodo01.json'))['parola'].upper()

W = float(sys.argv[1]) if len(sys.argv) > 1 else 160
H = float(sys.argv[2]) if len(sys.argv) > 2 else 210
T = float(sys.argv[3]) if len(sys.argv) > 3 else 8

def png(path, scala=8):
    im = Image.open(REPO + path).convert('RGBA')
    im = im.resize((im.size[0] * scala, im.size[1] * scala), Image.NEAREST)
    b = io.BytesIO(); im.save(b, 'PNG')
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

def font(f):
    return 'data:font/woff2;base64,' + base64.b64encode(open(REPO + 'fonts/' + f, 'rb').read()).decode()

CSS = '''
@font-face{font-family:VT;src:url(FONT_VT)}
@font-face{font-family:PS;src:url(FONT_PS)}
@page{size:210mm 297mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:Arial,Helvetica,sans-serif;color:#1b2236}
img{image-rendering:pixelated}
.pag{position:relative;width:210mm;height:297mm;overflow:hidden;page-break-after:always}
.pz{position:absolute;overflow:hidden}
.px{font-family:PS}.vt{font-family:VT}
.tg{position:absolute;width:5mm;height:5mm}
.tg:before{content:'';position:absolute;background:#9a96ad}
.cop{background:#1b2236;color:#e9e2cf}
.cop .reg{position:absolute;inset:6mm;border:.35mm solid #3f5a78}
.nota{position:absolute;font-size:8pt;color:#9a96ad}
.punto{position:absolute;width:3.2mm;height:3.2mm;background:#ff3fa4}
.avv{background:#fff;border:.4mm solid #1b2236}
.avv h1{font-size:19pt;line-height:1.1;margin:0 0 2mm}
.avv h2{font-size:11pt;margin:3.4mm 0 1mm;color:#7a4fd6;text-transform:uppercase;letter-spacing:.3mm}
.avv p{font-size:10.4pt;line-height:1.38;margin:0 0 1.6mm}
.avv .en p{font-size:9.2pt;color:#3b2a6b;line-height:1.3}
.et{position:absolute;border:.4mm dashed #7a4fd6;background:#fff;padding:2mm 3mm;font-size:9pt;line-height:1.25;color:#1b2236}
'''.replace('FONT_VT', font('vt323.woff2')).replace('FONT_PS', font('press-start-2p.woff2'))

def puntini(w, h):
    return ''

def segni(x, y, w, h):
    s = ''
    for (cx, cy) in [(x, y), (x + w, y), (x, y + h), (x + w, y + h)]:
        s += '<div style="position:absolute;left:%.1fmm;top:%.1fmm;width:4mm;height:0;border-top:.2mm solid #9a96ad"></div>' % (cx - (4.6 if cx > x else -.6), cy)
        s += '<div style="position:absolute;left:%.1fmm;top:%.1fmm;width:0;height:4mm;border-left:.2mm solid #9a96ad"></div>' % (cx, cy - (4.6 if cy > y else -.6))
    return s

# ---------- copertine ----------
def fronte():
    return '''<div class="pz cop" style="left:10mm;top:10mm;width:%.1fmm;height:%.1fmm">
  <div class="reg"></div>
  <div class="px" style="position:absolute;left:12mm;right:12mm;top:16mm;font-size:6.2pt;line-height:1.7;color:#8fb3d1;letter-spacing:.3mm">COLLANA STUDI SULLA TRAMA<br>VOLUME III</div>
  <div style="position:absolute;left:12mm;right:12mm;top:%.1fmm;border-top:.5mm solid #2fe0ff;width:26mm"></div>
  <div class="vt" style="position:absolute;left:12mm;right:12mm;top:%.1fmm;font-size:%.0fpt;line-height:.92;color:#f4efde">RETI<br>DISMESSE</div>
  <div style="position:absolute;left:12mm;right:12mm;top:%.1fmm;font-size:10.5pt;line-height:1.3;color:#c9c2ad">Manuale di campo per l'ascolto dei segnali residui</div>
  <div class="vt" style="position:absolute;left:12mm;bottom:%.1fmm;font-size:19pt;color:#f4efde">Ilde Vanta</div>
  <img src="%s" style="position:absolute;right:12mm;bottom:12mm;width:11mm;opacity:.55">
  <div class="px" style="position:absolute;left:12mm;bottom:12mm;font-size:5pt;color:#8fb3d1">EDIZIONI DEL DIAPASON</div>
</div>''' % (W, H, 36, 40, max(34, W * .48), 40 + max(34, W * .48) * 0.3528 * 1.85 + 6, 22, png('img/icone/nodo01.png'))

def dorso():
    return '''<div class="pz cop" style="left:%.1fmm;top:10mm;width:%.1fmm;height:%.1fmm">
  <div class="vt" style="position:absolute;left:0;right:0;top:12mm;writing-mode:vertical-rl;text-align:left;font-size:%.1fpt;color:#f4efde;white-space:nowrap;margin:0 auto;width:100%%;display:flex;justify-content:center">Ilde Vanta &nbsp;·&nbsp; RETI DISMESSE &nbsp;·&nbsp; III</div>
  <div class="punto" style="left:%.2fmm;bottom:11mm;width:%.1fmm;height:%.1fmm"></div>
</div>''' % (10 + W, T, H, min(14, max(8, T * 1.3)), (T - min(T - 2, 3.2)) / 2, min(T - 2, 3.2), min(T - 2, 3.2))

def retro():
    return '''<div class="pz cop" style="left:10mm;top:10mm;width:%.1fmm;height:%.1fmm">
  <div class="reg"></div>
  <div class="vt" style="position:absolute;left:14mm;right:14mm;top:22mm;font-size:17pt;line-height:1.1;color:#f4efde">Dopo il Grande Silenzio i segnali non sono scomparsi.</div>
  <div style="position:absolute;left:14mm;right:14mm;top:62mm;font-size:10pt;line-height:1.42;color:#c9c2ad">Questo manuale insegna a riconoscerli, a classificarli e a non disturbarli. Raccoglie venti anni di osservazioni sul campo e un metodo semplice per l'ascolto. Indispensabile per chi lavora lontano dalle grandi reti.</div>
  <div style="position:absolute;left:14mm;top:56mm;width:26mm;border-top:.5mm solid #2fe0ff"></div>
  <div class="px" style="position:absolute;left:14mm;bottom:14mm;font-size:5pt;color:#8fb3d1">EDIZIONI DEL DIAPASON</div>
  <div style="position:absolute;right:11mm;bottom:11mm;width:50mm;border:.3mm solid #8fb3d1;padding:2mm 2.4mm;font-size:7.4pt;line-height:1.3;color:#e9e2cf;background:#232c44"><b>NON PRELEVARE</b><br>Questo oggetto fa parte di un gioco. Leggi la prima pagina. Codice %s</div>
</div>''' % (W, H, CODICE)

def pag_copertina():
    return '<div class="pag">%s%s%s%s<div class="nota" style="left:10mm;top:%.1fmm">Fronte e dorso. Ritaglia lungo il bordo e incolla sul fumetto, con il dorso a destra del fronte.</div></div>' % (
        fronte(), dorso(), segni(10, 10, W + T, H), '', 10 + H + 4)

def pag_retro():
    et = ''
    for i in range(3):
        et += '<div class="et" style="left:%.1fmm;top:%.1fmm;width:62mm"><b>GEOCACHING %s</b><br>Questo oggetto fa parte di un gioco. Per favore non toccarlo e non portarlo via.</div>' % (10 + i * 66, 10 + H + 10, CODICE)
    return '<div class="pag">%s%s%s<div class="nota" style="left:10mm;top:%.1fmm">Retro e tre etichette adesive da applicare dentro la cassetta e sul libro.</div></div>' % (retro(), segni(10, 10, W, H), et, 10 + H + 4)

# ---------- avviso ----------
def pag_avviso():
    return '''<div class="pag"><div class="pz avv" style="left:10mm;top:10mm;width:%.1fmm;height:%.1fmm;padding:9mm 10mm">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3mm;border-bottom:.4mm solid #1b2236;padding-bottom:2mm">
    <span class="px" style="font-size:5.5pt;color:#7a4fd6">GEOCACHING &middot; %s</span><img src="%s" style="height:8mm">
  </div>
  <h1>Questo libro non è in scambio</h1>
  <p style="font-size:11.5pt;margin-bottom:2mm"><b>Hai trovato un geocache.</b></p>
  <p>Questo libro è un contenitore nascosto di proposito per un gioco di caccia al tesoro chiamato geocaching. Dentro trovi soltanto un piccolo registro di carta. Non contiene oggetti pericolosi, denaro o cose di valore.</p>
  <h2>Cosa fare</h2>
  <p>Richiudi il libro e rimettilo esattamente dove l'hai trovato, con il dorso rivolto verso l'esterno. Non buttarlo e non portarlo via. Lascia la cassetta in ordine per chi viene dopo di te.</p>
  <h2>Che cos'è il geocaching</h2>
  <p>Il geocaching è un gioco gratuito praticato in tutto il mondo. I giocatori cercano contenitori nascosti usando il telefono e firmano un registro. Per saperne di più visita geocaching.com. Il codice di questa cache è <b>%s</b>.</p>
  <h2>Serve aiuto</h2>
  <p>Se il libro è rovinato o non si trova più al suo posto puoi scrivere al proprietario, che si chiama Ghepso, dal suo profilo su geocaching.com. Grazie per la collaborazione.</p>
  <div class="en" style="margin-top:4mm;border-top:.3mm dashed #7a4fd6;padding-top:3mm">
  <p><b>This book is not for exchange. It is a geocache.</b> It is a container hidden on purpose for a free worldwide treasure hunt game called geocaching. It holds only a small paper logbook and nothing dangerous or valuable. Please close it and put it back exactly where you found it, spine facing out. Do not throw it away or take it home. To learn more visit geocaching.com and look for cache code <b>%s</b>. If the book is damaged or missing from its place, you can message the owner, Ghepso, from his profile on geocaching.com. Thank you.</p></div>
</div>%s</div>''' % (W, H, CODICE, png('img/icone/nodo01.png'), CODICE, CODICE, segni(10, 10, W, H))

# ---------- carta finale privata ----------
def carta(x, y):
    tess = ''.join('<span style="width:7.2mm;height:8.4mm;border:.4mm solid #2fe0ff;background:#0d0b1a;color:#ffd23f;display:flex;align-items:center;justify-content:center;font-size:8.6pt;box-shadow:.6mm .6mm 0 #ff3fa4" class="px">%s</span>' % c for c in PAROLA)
    return '''<div class="pz" style="left:%dmm;top:%dmm;width:90mm;height:62mm;background:#1f1d3a;color:#f4f1ff;border:.4mm solid #7a4fd6;padding:3.5mm 4mm">
  <div style="display:flex;gap:3mm">
    <img src="%s" style="width:15mm;height:15mm;flex:none">
    <div><div class="px" style="font-size:4.6pt;color:#2fe0ff;line-height:1.5">DIARIO DI ILDE &middot; VOCE FINALE</div>
    <div class="vt" style="font-size:11.4pt;line-height:1;margin-top:1.4mm;color:#f4f1ff">Se leggi questa pagina sei arrivato in fondo al Nodo 01. La Custode ha ceduto il Frammento e la Trama ha ripreso a vibrare.</div></div>
  </div>
  <div class="vt" style="font-size:11.4pt;line-height:1;margin-top:2mm">Ti lascio un richiamo per un Eco che si mostra solo a chi arriva fin qui. Apri il Profilo dell'app e scrivi la parola qui sotto.</div>
  <div style="display:flex;justify-content:center;gap:1.2mm;margin-top:2.4mm">%s</div>
  <div class="vt" style="font-size:10.6pt;line-height:1;margin-top:2.2mm;text-align:center;color:#b8f6ff">Poi rimetti il libro al suo posto, così il prossimo Sintonizzatore arriva fin qui come te. Ilde</div>
</div>''' % (x, y, png('img/personaggi/ilde.png'), tess)

def pag_carta():
    return '''<div class="pag">%s%s<div class="nota" style="left:10mm;top:144mm">Carta finale in due copie. Ritaglia lungo il bordo viola e mettila nell'incavo insieme al registro. Contiene la Parola, quindi non pubblicare questo file.</div></div>''' % (carta(10, 10), carta(10, 78))

def render(nome, pagine, cartella):
    html = '<!doctype html><html lang="it"><head><meta charset="utf-8"><style>%s</style></head><body>%s</body></html>' % (CSS, ''.join(pagine))
    tmp = '/tmp/neoria-libro.html'
    open(tmp, 'w').write(html)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        pg.goto('file://' + tmp); pg.wait_for_timeout(500)
        pg.pdf(path=cartella + nome, width='210mm', height='297mm', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
        b.close()

os.makedirs(PRIV, exist_ok=True)
render('Neoria_Libro_Copertina_e_Avviso.pdf', [pag_copertina(), pag_retro(), pag_avviso()], PUB)
render('Neoria_Libro_Carta_Finale.pdf', [pag_carta()], PRIV)
print('ok', W, H, T)
