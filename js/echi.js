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
  ricalibra: { nome: 'Ricalibra',       elemento: 'Supporto', potenza: 0,  testo: 'Recupera il 30% dei punti vita, una volta per battaglia' },
  sovraccarico: { nome: 'Sovraccarico', elemento: 'Supporto', potenza: 0,  testo: "Aumenta l'attacco del 30%, una volta per battaglia" }
};

// Mossa base e mossa forte di ogni elemento.
NEORIA.MOSSE_ELEMENTO = {
  Plasma: ['scintilla', 'vampata'],
  Bio:    ['spora', 'frustata'],
  Idro:   ['spruzzo', 'getto'],
  Speciale: ['impulso', 'impulso']
};

// base = valori base di vita, attacco, difesa e velocità.
// supporto = mossa di supporto imparata al livello 8.
NEORIA.ECHI = [
  { id: 1,  nome: 'Vulpara',   elemento: 'Plasma', rarita: 'Iniziale',   profilo: 'veloce',      supporto: 'sovraccarico', base: { vita: 40, attacco: 55, difesa: 38, velocita: 65 }, evolve: { in: 4, livello: 14 },
    descrizione: 'Volpe di luce con la coda che lascia scintille. Attacca quasi sempre per primo.' },
  { id: 2,  nome: 'Testudra',  elemento: 'Bio',    rarita: 'Iniziale',   profilo: 'robusto',     supporto: 'ricalibra',    base: { vita: 55, attacco: 45, difesa: 60, velocita: 35 }, evolve: { in: 5, livello: 14 },
    descrizione: 'Tartarughina con un guscio di circuiti su cui crescono germogli. Incassa colpi senza cedere.' },
  { id: 3,  nome: 'Meduna',    elemento: 'Idro',   rarita: 'Iniziale',   profilo: 'equilibrato', supporto: 'ricalibra',    base: { vita: 48, attacco: 50, difesa: 48, velocita: 50 }, evolve: { in: 6, livello: 14 },
    descrizione: "Medusa di pixel che fluttua a mezz'aria. Sa attaccare e sa difendersi. Cambia tattica secondo l'avversario." },
  { id: 4,  nome: 'Vulparion', elemento: 'Plasma', rarita: 'Evoluzione', profilo: 'veloce e potente',         supporto: 'sovraccarico', base: { vita: 60, attacco: 80, difesa: 55, velocita: 90 },
    descrizione: 'Volpe corazzata con una criniera di plasma azzurro.' },
  { id: 5,  nome: 'Testudrax', elemento: 'Bio',    rarita: 'Evoluzione', profilo: 'molto robusto',            supporto: 'ricalibra',    base: { vita: 85, attacco: 65, difesa: 90, velocita: 45 },
    descrizione: 'Tartaruga massiccia con radici luminose che escono dal guscio.' },
  { id: 6,  nome: 'Medunova',  elemento: 'Idro',   rarita: 'Evoluzione', profilo: 'equilibrato e resistente', supporto: 'ricalibra',    base: { vita: 72, attacco: 72, difesa: 72, velocita: 70 },
    descrizione: 'Medusa gigante con tentacoli che scorrono come cascate di dati.' },
  { id: 7,  nome: 'Bombyra',   elemento: 'Bio',    rarita: 'Comune',     profilo: 'veloce e fragile', supporto: 'sovraccarico', base: { vita: 32, attacco: 40, difesa: 28, velocita: 62 },
    descrizione: 'Piccolo drone che ronza tra le siepi.' },
  { id: 8,  nome: 'Lampyra',   elemento: 'Plasma', rarita: 'Comune',     profilo: 'veloce e fragile', supporto: 'sovraccarico', base: { vita: 30, attacco: 42, difesa: 28, velocita: 60 },
    descrizione: "Lucciola con una lampadina al posto dell'addome." },
  { id: 9,  nome: 'Lacunix',   elemento: 'Idro',   rarita: 'Comune',     profilo: 'robusto e lento',  supporto: 'ricalibra',    base: { vita: 50, attacco: 38, difesa: 52, velocita: 25 },
    descrizione: 'Pozzanghera vivente con due occhi a schermo.' },
  { id: 10, nome: 'Muscora',   elemento: 'Bio',    rarita: 'Non comune', profilo: 'robusto',          supporto: 'ricalibra',    base: { vita: 52, attacco: 45, difesa: 55, velocita: 32 },
    descrizione: 'Robottino abbandonato e coperto di muschio.' },
  { id: 11, nome: 'Nebulo',    elemento: 'Idro',   rarita: 'Non comune', profilo: 'equilibrato',      supporto: 'ricalibra',    base: { vita: 45, attacco: 48, difesa: 45, velocita: 48 },
    descrizione: 'Nuvoletta di vapore che fischia come una teiera.' },
  { id: 12, nome: 'Ignarok',   elemento: 'Plasma', rarita: 'Raro',       profilo: 'potente e lento',  supporto: 'sovraccarico', base: { vita: 58, attacco: 70, difesa: 55, velocita: 28 },
    descrizione: 'Piccolo golem di metallo fuso che brontola quando si raffredda.' },
  { id: 13, nome: 'Iridia',    elemento: 'Speciale', rarita: 'Speciale', profilo: 'misterioso',       supporto: 'ricalibra',    base: { vita: 50, attacco: 50, difesa: 50, velocita: 50 },
    descrizione: 'Prisma vivente che scompone la luce. Si mostra solo a chi trova la Parola di Risonanza.' }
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
    vita: Math.floor(2 * b.vita * livello / 50) + livello + 10,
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
