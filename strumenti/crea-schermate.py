# Uso: avvia un server con python3 -m http.server 8765 --bind 127.0.0.1 nella cartella del repository,
# poi lancia python3 strumenti/crea-schermate.py. Serve la risposta vera della prima tappa nel file segreti.
import os, json
from playwright.sync_api import sync_playwright
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
D=REPO+'materiali/nodo01/schermate/'
RISPOSTA=json.load(open(REPO+'strumenti/segreti-nodo01.json'))['tappe'][0]['risposta']
U='http://127.0.0.1:8765/'; K='neoria.salvataggio.v1'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    pg.goto(U); pg.wait_for_timeout(500); pg.screenshot(path=D+'s0_inizio.png')
    pg.fill('#codice','NEO-01-GCC1045'); pg.click('text=Nuova partita'); pg.wait_for_timeout(300)
    for i in range(3):
        pg.screenshot(path=D+'s1_intro%d.png'%i); pg.click('[data-azione=intro-avanti]'); pg.wait_for_timeout(250)
    pg.screenshot(path=D+'s1_intro3.png'); pg.click('[data-azione=intro-avanti]'); pg.wait_for_timeout(250)
    pg.fill('#nome-giocatore','Sintonizzatore'); pg.click('[data-azione=intro-nome]'); pg.wait_for_timeout(250)
    pg.click('[data-i="0"]'); pg.wait_for_timeout(200); pg.screenshot(path=D+'s2_starter.png')
    pg.click('text=Scegli Vulpara'); pg.click('text=Avanti'); pg.click("text=Vai all'Avamposto"); pg.wait_for_timeout(300)
    pg.screenshot(path=D+'s3_avamposto.png')
    pg.goto(U+'#/tappa/varco'); pg.wait_for_timeout(200); pg.fill('#risposta',RISPOSTA); pg.click('[data-azione=sblocca]'); pg.wait_for_timeout(400); pg.click('#velo .primario'); pg.wait_for_timeout(300)
    pg.screenshot(path=D+'s4_tappa.png')
    for k in range(6):
        pg.click('[data-azione=esplora]'); pg.wait_for_timeout(400)
        if pg.locator('[data-azione=b-mossa]').count()==0 and pg.locator('[data-azione=b-pannello]').count()==0:
            pg.goto(U+'#/tappa/varco'); pg.wait_for_timeout(200); continue
        m=pg.locator('[data-azione=b-mossa]:not([disabled])')
        if m.count(): m.first.click(); pg.wait_for_timeout(500)
        pg.screenshot(path=D+'s5_lotta.png'); break
    pg.evaluate(f"s=JSON.parse(localStorage.getItem('{K}')); s.visti=[1,2,3,7,8,9,10,14,16,18]; s.catturati=[1,7,8,10,16]; localStorage.setItem('{K}',JSON.stringify(s))")
    pg.goto(U+'#/archivio'); pg.reload(); pg.wait_for_timeout(500); pg.screenshot(path=D+'s6_archivio.png')
    b.close()
