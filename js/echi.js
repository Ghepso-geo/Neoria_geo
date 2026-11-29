// Catalogo degli Echi di Neoria.
// REGOLA IMPORTANTE: il numero (id) di un Eco non va mai cambiato o riassegnato,
// perché i Codici Sintonizzatore registrano gli Echi con il loro numero.
// Un nuovo Eco prende sempre il primo numero libero.

window.NEORIA = window.NEORIA || {};

NEORIA.ELEMENTI = {
  Plasma: { colore: '#ff7a1a', icona: 'img/icone/el_plasma.png', forteContro: 'Bio' },
  Bio:    { colore: '#9dff3a', icona: 'img/icone/el_bio.png',    forteContro: 'Idro' },
  Idro:   { colore: '#2fe0ff', icona: 'img/icone/el_idro.png',   forteContro: 'Plasma' },
  Speciale: { colore: '#ff3fa4', icona: null, forteContro: null }
};

NEORIA.MOSSE = {
  impulso:   { nome: 'Impulso',         elemento: 'Neutro',   potenza: 40, testo: 'Nessun effetto aggiuntivo' },
  scintilla: { nome: 'Scintilla',       elemento: 'Plasma',   potenza: 45, testo: 'Mossa base del Plasma' },
  vampata:   { nome: 'Vampata',         elemento: 'Plasma',   potenza: 75, testo: 'Mossa forte del Plasma' },
  spora:     { nome: 'Spora',           elemento: 'Bio',      potenza: 45, testo: 'Mossa base del Bio' },
  frustata:  { nome: 'Frustata Radice', elemento: 'Bio',      potenza: 75, testo: 'Mossa forte del Bio' },
  spruzzo:   { nome: 'Spruzzo',         elemento: 'Idro',     potenza: 45, testo: "Mossa base dell'Idro" },
  getto:     { nome: 'Getto Profondo',  elemento: 'Idro',     potenza: 75, testo: "Mossa forte dell'Idro" },
  autoriparo: { nome: 'Autoriparo',     elemento: 'Supporto', potenza: 0,  testo: 'Recupera il 30% dei punti vita, una volta per battaglia' },
  rifrazione: { nome: 'Rifrazione',     elemento: 'Speciale', potenza: 50, testo: 'Luce scomposta che colpisce ogni elemento allo stesso modo' },
  prisma:     { nome: 'Raggio Prisma',  elemento: 'Speciale', potenza: 80, testo: 'Mossa forte di Iridia' },
  sovraccarico: { nome: 'Sovraccarico', elemento: 'Supporto', potenza: 0,  testo: "Aumenta l'attacco del 30%, una volta per battaglia" }
};

// Mossa base e mossa forte di ogni elemento.
NEORIA.MOSSE_ELEMENTO = {
  Plasma: ['scintilla', 'vampata'],
  Bio:    ['spora', 'frustata'],
  Idro:   ['spruzzo', 'getto'],
  Speciale: ['rifrazione', 'prisma']
};

// base = valori base di vita, attacco, difesa e velocità.
// supporto = mossa di supporto imparata al livello 8.
NEORIA.ECHI = [
  { id: 1,  nome: 'Vulpara',   elemento: 'Plasma', rarita: 'Iniziale',   profilo: 'veloce',      supporto: 'sovraccarico', base: { vita: 40, attacco: 55, difesa: 38, velocita: 65 }, evolve: { in: 4, livello: 14 },
    descrizione: 'Volpe di luce con la coda che lascia scintille. Attacca quasi sempre per primo.' },
  { id: 2,  nome: 'Testudra',  elemento: 'Bio',    rarita: 'Iniziale',   profilo: 'robusto',     supporto: 'autoriparo',    base: { vita: 55, attacco: 52, difesa: 60, velocita: 38 }, evolve: { in: 5, livello: 14 },
    descrizione: 'Tartarughina con un guscio di circuiti su cui crescono germogli. Incassa colpi senza cedere.' },
  { id: 3,  nome: 'Meduna',    elemento: 'Idro',   rarita: 'Iniziale',   profilo: 'equilibrato', supporto: 'autoriparo',    base: { vita: 48, attacco: 50, difesa: 48, velocita: 50 }, evolve: { in: 6, livello: 14 },
    descrizione: "Medusa di pixel che fluttua a mezz'aria. Sa attaccare e sa difendersi. Cambia tattica secondo l'avversario." },
  { id: 4,  nome: 'Vulparion', elemento: 'Plasma', rarita: 'Evoluzione', profilo: 'veloce e potente',         supporto: 'sovraccarico', base: { vita: 60, attacco: 80, difesa: 55, velocita: 90 },
    descrizione: 'Volpe corazzata con una criniera di plasma azzurro.' },
  { id: 5,  nome: 'Testudrax', elemento: 'Bio',    rarita: 'Evoluzione', profilo: 'molto robusto',            supporto: 'autoriparo',    base: { vita: 85, attacco: 65, difesa: 90, velocita: 45 },
    descrizione: 'Tartaruga massiccia con radici luminose che escono dal guscio.' },
  { id: 6,  nome: 'Medunova',  elemento: 'Idro',   rarita: 'Evoluzione', profilo: 'equilibrato e resistente', supporto: 'autoriparo',    base: { vita: 72, attacco: 72, difesa: 72, velocita: 70 },
    descrizione: 'Medusa gigante con tentacoli che scorrono come cascate di dati.' },
  { id: 7,  nome: 'Bombyra',   elemento: 'Bio',    rarita: 'Comune',     profilo: 'veloce e fragile', supporto: 'sovraccarico', base: { vita: 32, attacco: 40, difesa: 28, velocita: 62 }, evolve: { in: 18, livello: 16 },
    descrizione: 'Piccolo drone che ronza tra le siepi.' },
  { id: 8,  nome: 'Lampyra',   elemento: 'Plasma', rarita: 'Comune',     profilo: 'veloce e fragile', supporto: 'sovraccarico', base: { vita: 30, attacco: 42, difesa: 28, velocita: 60 }, evolve: { in: 19, livello: 16 },
    descrizione: "Lucciola con una lampadina al posto dell'addome." },
  { id: 9,  nome: 'Lacunix',   elemento: 'Idro',   rarita: 'Comune',     profilo: 'robusto e lento',  supporto: 'autoriparo',    base: { vita: 50, attacco: 38, difesa: 52, velocita: 25 },
    descrizione: 'Pozzanghera vivente con due occhi a schermo.' },
  { id: 10, nome: 'Muscora',   elemento: 'Bio',    rarita: 'Non comune', profilo: 'robusto',          supporto: 'autoriparo',    base: { vita: 52, attacco: 45, difesa: 55, velocita: 32 },
    descrizione: 'Robottino abbandonato e coperto di muschio.' },
  { id: 11, nome: 'Nebulo',    elemento: 'Idro',   rarita: 'Non comune', profilo: 'equilibrato',      supporto: 'autoriparo',    base: { vita: 45, attacco: 48, difesa: 45, velocita: 48 }, evolve: { in: 20, livello: 18 },
    descrizione: 'Nuvoletta di vapore che fischia come una teiera.' },
  { id: 12, nome: 'Ignarok',   elemento: 'Plasma', rarita: 'Raro',       profilo: 'potente e lento',  supporto: 'sovraccarico', base: { vita: 58, attacco: 70, difesa: 55, velocita: 28 },
    descrizione: 'Piccolo golem di metallo fuso che brontola quando si raffredda.' },
  { id: 13, nome: 'Iridia',    elemento: 'Speciale', rarita: 'Speciale', profilo: 'misterioso',       supporto: 'autoriparo',    base: { vita: 60, attacco: 65, difesa: 60, velocita: 65 },
    descrizione: 'Prisma vivente che scompone la luce. Si mostra solo a chi trova la Parola di Risonanza.' },
  { id: 14, nome: 'Radiola',   elemento: 'Bio',    rarita: 'Non comune', profilo: 'difensivo e paziente', supporto: 'autoriparo',  base: { vita: 50, attacco: 42, difesa: 50, velocita: 36 },
    descrizione: "Fungo con un'antenna radio sul cappello. Le sue spore gracchiano come una vecchia radio." },
  { id: 15, nome: 'Corvix',    elemento: 'Plasma', rarita: 'Non comune', profilo: 'veloce e aggressivo',  supporto: 'sovraccarico', base: { vita: 44, attacco: 54, difesa: 34, velocita: 64 },
    descrizione: 'Corvo di cavi neri con gli occhi accesi. Questo ladro ruba tutto ciò che luccica.' },
  { id: 16, nome: 'Ranuvox',   elemento: 'Idro',   rarita: 'Comune',     profilo: 'equilibrato',          supporto: 'autoriparo',   base: { vita: 46, attacco: 44, difesa: 42, velocita: 44 },
    descrizione: "Rana con una gola che si gonfia come un altoparlante. Il suo gracidio fa vibrare l'acqua." },
  { id: 17, nome: 'Talpix',    elemento: 'Bio',    rarita: 'Raro',       profilo: 'potente e robusto',    supporto: 'sovraccarico', base: { vita: 56, attacco: 62, difesa: 60, velocita: 24 },
    descrizione: 'Talpa con un casco da minatore e un trapano al posto del naso. Scava gallerie tra i vecchi cavi.' },
  { id: 18, nome: 'Alveara',   elemento: 'Bio',    rarita: 'Evoluzione', profilo: 'molto veloce',         supporto: 'sovraccarico', base: { vita: 60, attacco: 66, difesa: 52, velocita: 82 },
    descrizione: "Alveare volante di droni ronzanti. Ogni drone obbedisce a un'unica regina di luce." },
  { id: 19, nome: 'Lanternix', elemento: 'Plasma', rarita: 'Evoluzione', profilo: 'veloce e potente',     supporto: 'sovraccarico', base: { vita: 58, attacco: 70, difesa: 50, velocita: 80 },
    descrizione: 'Grande lanterna alata. La sua luce acceca chi la guarda troppo a lungo.' },
  { id: 20, nome: 'Tempestra', elemento: 'Idro',   rarita: 'Evoluzione', profilo: 'robusto e potente',    supporto: 'autoriparo',   base: { vita: 70, attacco: 68, difesa: 64, velocita: 62 },
    descrizione: 'Nube temporalesca carica di pioggia e fulmini. La sua pioggia cade soltanto sui nemici.' }
];

NEORIA.eco = function (id) {
  return NEORIA.ECHI.find(function (e) { return e.id === id; });
};

NEORIA.sprite = function (id) {
  return 'img/echi/' + NEORIA.eco(id).nome.toLowerCase() + '.png';
};

// Statistiche di un Eco a un certo livello.
NEORIA.statistiche = function (id, livello) {
  var b = NEORIA.eco(id).base;
  function s(v) { return Math.floor(2 * v * livello / 50) + 5; }
  return {
    vita: Math.floor(2 * b.vita * livello / 50) + 2 * livello + 15,
    attacco: s(b.attacco),
    difesa: s(b.difesa),
    velocita: s(b.velocita)
  };
};

// Mosse conosciute a un certo livello. Restituisce anche quelle future.
NEORIA.mosse = function (id, livello) {
  var e = NEORIA.eco(id);
  var me = NEORIA.MOSSE_ELEMENTO[e.elemento];
  return [
    { chiave: 'impulso', livello: 1 },
    { chiave: me[0], livello: 1 },
    { chiave: e.supporto, livello: 8 },
    { chiave: me[1], livello: 12 }
  ].map(function (m) {
    return { chiave: m.chiave, dati: NEORIA.MOSSE[m.chiave], livello: m.livello, appresa: livello >= m.livello };
  });
};

// Esperienza necessaria per passare dal livello L al successivo.
NEORIA.espPerLivello = function (livello) {
  return 20 + livello * 6;
};

// Oggetti. Le cianfrusaglie non servono in battaglia e il Negozio le compra.
NEORIA.OGGETTI = {
  cristallo:       { nome: 'Cristallo di Sintonia', icona: 'img/icone/cristallo.png',       testo: 'Tenta la cattura di un Eco selvatico.', prezzo: 20, vendita: 8 },
  ricarica:        { nome: 'Ricarica',              icona: 'img/icone/ricarica.png',        testo: 'Recupera metà dei punti vita di un Eco.', prezzo: 15, vendita: 6, battaglia: true },
  ricarica_totale: { nome: 'Ricarica totale',       icona: 'img/icone/ricarica_totale.png', testo: 'Recupera tutti i punti vita di un Eco.', prezzo: null, vendita: 20, battaglia: true },
  riavvio:         { nome: 'Riavvio',               icona: 'img/icone/riavvio.png',         testo: 'Rimette in gioco un Eco esausto con metà dei punti vita.', prezzo: 40, vendita: 15, battaglia: true },
  modulo:          { nome: 'Modulo di potenza',     icona: 'img/icone/modulo.png',          testo: 'Fa salire subito di un livello un Eco.', prezzo: null, vendita: null },
  scarpone:        { nome: 'Scarpone bucato',       icona: 'img/icone/scarpone.png',        testo: 'Ha camminato tanto. Forse troppo.', prezzo: null, vendita: 4, cianfrusaglia: true },
  floppy:          { nome: 'Floppy disk del 2030',  icona: 'img/icone/floppy.png',          testo: 'Nessuno sa più come leggerlo.', prezzo: null, vendita: 6, cianfrusaglia: true },
  tazza:           { nome: 'Tazza senza manico',    icona: 'img/icone/tazza.png',           testo: 'Ancora tiepida. Inquietante.', prezzo: null, vendita: 3, cianfrusaglia: true },
  telecomando:     { nome: 'Telecomando muto',      icona: 'img/icone/telecomando.png',     testo: 'Non accende niente. Ci hai provato.', prezzo: null, vendita: 5, cianfrusaglia: true }
};
