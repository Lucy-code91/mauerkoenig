// Alle Spielinhalte: Gebiete, Beute, Fähigkeiten, Ausrüstung, Bauten, Funde.

import { tr, en, localise } from './i18n.js'

export const RARITY = [
  { name: 'Gewöhnlich', mul: 1, color: '#7d8a5c' },
  { name: 'Gemustert', mul: 2, color: '#3f8a5a' },
  { name: 'Selten', mul: 4.5, color: '#2d86b0' },
  { name: 'Prächtig', mul: 10, color: '#c2762a' },
  { name: 'Drachenblut', mul: 24, color: '#b53a63' },
  { name: 'Urzeit', mul: 60, color: '#6a4bb8' },
]

// move: crawl | fly | hop | slow     w: Wert/Grösse     shy: Fluchtradius
export const PREY = {
  ameise: { name: 'Ameise', w: 0.6, speed: 34, shy: 0, move: 'crawl', size: 5, c: '#3a2a22' },
  fliege: { name: 'Fliege', w: 1, speed: 70, shy: 80, move: 'fly', size: 6, c: '#36424a', wings: 1 },
  assel: { name: 'Assel', w: 1.1, speed: 26, shy: 40, move: 'crawl', size: 7, c: '#6d7480', seg: 1 },
  spinne: { name: 'Spinne', w: 1.5, speed: 62, shy: 70, move: 'crawl', size: 6, c: '#5b3d2b', legs: 8 },
  grille: { name: 'Grille', w: 2, speed: 150, shy: 95, move: 'hop', size: 8, c: '#4d7d35' },
  falter: { name: 'Falter', w: 1.8, speed: 52, shy: 75, move: 'fly', size: 9, c: '#e8a93a', wings: 2 },
  marienkaefer: { name: 'Marienkäfer', w: 1.4, speed: 30, shy: 45, move: 'crawl', size: 7, c: '#d8372f', dots: 1 },
  wurm: { name: 'Wurm', w: 2.4, speed: 14, shy: 0, move: 'slow', size: 10, c: '#d18a86', worm: 1 },
  schnecke: { name: 'Schnecke', w: 3, speed: 7, shy: 0, move: 'slow', size: 10, c: '#b98d4f', shell: 1 },
  mistkaefer: { name: 'Mistkäfer', w: 2.6, speed: 28, shy: 45, move: 'crawl', size: 10, c: '#2b3b63' },
  wasserlaeufer: { name: 'Wasserläufer', w: 1.5, speed: 120, shy: 85, move: 'hop', size: 7, c: '#4a4a3a', legs: 6 },
  libelle: { name: 'Libelle', w: 2.6, speed: 110, shy: 100, move: 'fly', size: 11, c: '#1f9ab0', wings: 3 },
  blattlaus: { name: 'Blattlaus', w: 0.7, speed: 12, shy: 0, move: 'slow', size: 5, c: '#86c04c' },
  wanze: { name: 'Feuerwanze', w: 1.6, speed: 44, shy: 60, move: 'crawl', size: 8, c: '#e2502e', dots: 1 },
  motte: { name: 'Motte', w: 1.7, speed: 55, shy: 60, move: 'fly', size: 8, c: '#b9a98c', wings: 2 },
  wespe: { name: 'Wespe', w: 2.8, speed: 95, shy: 70, move: 'fly', size: 8, c: '#f0bd2b', wings: 1, stripes: 1 },
  gluehwurm: { name: 'Glühwürmchen', w: 2.2, speed: 38, shy: 55, move: 'fly', size: 6, c: '#5a5a2a', wings: 1, glow: '#d8ff5a' },
  skarab: { name: 'Skarabäus', w: 3.2, speed: 36, shy: 60, move: 'crawl', size: 11, c: '#1d8f7c', glow: '#5affdf' },
  mondfalter: { name: 'Mondfalter', w: 9, speed: 85, shy: 95, move: 'fly', size: 13, c: '#a9c8ff', wings: 2, glow: '#cfe0ff', rare: 1 },
  regenschnecke: { name: 'Regenbogenschnecke', w: 10, speed: 9, shy: 0, move: 'slow', size: 11, c: '#e86fb0', shell: 1, glow: '#ffd0f0', rare: 1 },
  gold: { name: 'Goldkäfer', w: 14, speed: 125, shy: 130, move: 'crawl', size: 11, c: '#ffc21a', glow: '#ffe27a' },
}

// feat: bush (Versteck) dig (Haufen) water hot wind dark
export const AREAS = [
  { name: 'Alte Mauer', ground: 'wall', col: ['#8f9a98', '#7b8785', '#a3aba4'], line: '#4e5b56', feat: [],
    prey: ['ameise', 'fliege', 'assel', 'spinne'], enemy: 'amsel', boss: { kind: 'bird', name: 'Frau Amsel', c: '#23262b', c2: '#f2a72e' },
    intro: 'Du bist klein, hungrig und allein in dieser Mauer. Aber warme Steine und dicke Fliegen gibt es hier genug. Fang an zu jagen!',
    tip: 'Schleichen heisst: Finger nur wenig ziehen. So merkt dich die Beute kaum.',
    win: 'Frau Amsel räumt die Mauer. Von oben riecht es nach Lavendel …' },
  { name: 'Kräutergarten', ground: 'soil', col: ['#6f5b43', '#7c674c', '#645139'], line: '#4b7a3e', feat: ['bush'],
    prey: ['falter', 'marienkaefer', 'grille', 'fliege', 'blattlaus'], enemy: 'kater', boss: { kind: 'cat', name: 'Kater Moritz', c: '#d98a3d', c2: '#fff0d8' },
    intro: 'Zwischen Thymian und Lavendel bist du unsichtbar. Gut so, denn hier wohnt ein Kater.',
    tip: 'Im Kräuterbusch sieht dich niemand: weder Beute noch Kater.',
    win: 'Der Kater legt sich beleidigt aufs Sofa. Hinter dem Beet dampft etwas.' },
  { name: 'Komposthaufen', ground: 'compost', col: ['#54402c', '#614a31', '#493624'], line: '#8a6a3a', feat: ['dig', 'bush'],
    prey: ['wurm', 'schnecke', 'mistkaefer', 'assel', 'fliege'], enemy: 'ratte', boss: { kind: 'rat', name: 'Rattenbaron', c: '#7f7a80', c2: '#e6a3a8' },
    intro: 'Der Kompost ist warm und voller Würmer. Bleib auf einem Haufen stehen, dann gräbst du ihn um.',
    tip: 'Weich dem Sprung der Ratte aus. Danach ist sie benommen, dann beiss zu! Hinter dir trifft sie nicht.',
    win: 'Der Baron übergibt dir seine Krone aus Eierschale. Dahinter glitzert Wasser.' },
  { name: 'Seerosenteich', ground: 'pond', col: ['#5f8a45', '#6c984e', '#547c3d'], line: '#3d7f98', feat: ['water', 'bush'],
    prey: ['wasserlaeufer', 'libelle', 'falter', 'schnecke', 'grille'], enemy: 'reiher', boss: { kind: 'heron', name: 'Graf Reiher', c: '#8fa3b3', c2: '#f0c04a' },
    intro: 'Wasser ist kalt und macht langsam. Lauf über die Seerosenblätter, dort sitzen die Libellen.',
    tip: 'Seerosenblätter tragen dich trocken über den Teich.',
    win: 'Graf Reiher fliegt würdevoll davon. Im Glashaus nebenan brennt Licht.' },
  { name: 'Gewächshaus', ground: 'tiles', col: ['#b9c4b4', '#aebbab', '#c6cfbe'], line: '#7c9183', feat: ['hot', 'bush'],
    prey: ['blattlaus', 'wanze', 'wespe', 'motte', 'marienkaefer'], enemy: 'klappe', boss: { kind: 'plant', name: 'Tante Klappmaul', c: '#5fa53c', c2: '#d5365a' },
    intro: 'Hier ist alles umgekehrt: Es ist viel zu heiss! Kühl dich in den Pfützen ab, bevor du schlapp machst.',
    tip: 'Im Gewächshaus gibt kühles Wasser die Sonnenkraft.',
    win: 'Tante Klappmaul hält jetzt Diät. Durch die offene Dachluke pfeift der Wind.' },
  { name: 'Ziegeldach', ground: 'roof', col: ['#a8543f', '#9a4a39', '#b6604a'], line: '#6d3027', feat: ['wind'],
    prey: ['wespe', 'motte', 'spinne', 'wanze', 'libelle'], enemy: 'falke', boss: { kind: 'falcon', name: 'Falkenfürstin', c: '#8a5a34', c2: '#f3d9a4' },
    intro: 'So hoch oben war noch keine Eidechse. Böen schieben dich über die Ziegel, aber der Ausblick! Dort hinten steht eine Ruine.',
    tip: 'Mit dem Wind im Rücken bist du schneller als jeder Falke.',
    win: 'Die Falkenfürstin trägt dich zum Dank hinüber zur Ruine.' },
  { name: 'Drachenruine', ground: 'ruin', col: ['#5a5f78', '#525670', '#666b86'], line: '#33364d', feat: ['dark', 'dig'],
    prey: ['gluehwurm', 'skarab', 'motte', 'spinne'], enemy: 'schlange', boss: { kind: 'dragon', name: 'Der Steindrache', c: '#4f8f7d', c2: '#ffb13d' },
    intro: 'Diese Zeichnungen an der Wand … das sind wir! Die Drachen von früher sahen aus wie du.',
    tip: 'Glühende Tiere leuchten dir den Weg.',
    win: 'Der Steindrache verneigt sich: «Du bist die Erbin der Drachen. Die ganze Welt ist dein Garten.»' },
]

const WILD_A = ['Verwunschener', 'Vergessener', 'Goldener', 'Flüsternder', 'Wilder', 'Silberner', 'Uralter', 'Singender', 'Funkelnder', 'Nebliger', 'Glühender', 'Verschlafener']
const WILD_B = ['Rosengarten', 'Weinberg', 'Klosterhof', 'Steinbruch', 'Obstgarten', 'Schlosspark', 'Bergpfad', 'Mohnhang', 'Hinterhof', 'Kiesweiher', 'Friedwald', 'Dachgarten']
const WILD_T = ['vom Nebelberg', 'mit dem Goldzahn', 'aus dem Untergrund', 'ohne Gnade', 'mit der Augenklappe', 'vom Mondsee', 'aus der Tiefe', 'mit dem Eisenherz']
const PALS = [
  ['#7a6a86', '#6e5f7a', '#887795', '#4a3e57'], ['#5f7f74', '#547267', '#6d8e82', '#2f4c44'], ['#a08a52', '#947e49', '#ad975e', '#665526'],
  ['#74879c', '#697b8f', '#8194a9', '#40505f'], ['#8d5f5a', '#80544f', '#9b6c66', '#54322f'], ['#66894f', '#5b7c46', '#73965b', '#365128'],
]

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

const wildCache = {}
// Ab Gebiet 7: endlose, aus der Nummer berechnete Gärten
export function area(i) {
  if (i < AREAS.length) return AREAS[i]
  if (wildCache[i]) return wildCache[i]
  const r = rng(i * 97 + 13), pick = a => a[Math.floor(r() * a.length)]
  const pal = pick(PALS), pool = ['bush', 'dig', 'water', 'hot', 'wind', 'dark'].sort(() => r() - 0.5)
  let feat = pool.slice(0, 2 + (r() < 0.4 ? 1 : 0))
  if (feat.includes('hot') && feat.includes('dark')) feat = feat.filter(f => f !== 'dark')
  const kinds = Object.keys(PREY).filter(k => k !== 'gold' && !PREY[k].rare && (k !== 'wasserlaeufer' || feat.includes('water'))).sort(() => r() - 0.5).slice(0, 5)
  const b = AREAS[Math.floor(r() * 7)].boss
  return (wildCache[i] = {
    name: pick(WILD_A) + ' ' + pick(WILD_B), wild: true,
    ground: pick(['wall', 'soil', 'compost', 'pond', 'tiles', 'roof', 'ruin']), col: pal.slice(0, 3), line: pal[3], feat, prey: kinds,
    enemy: pick(['amsel', 'kater', 'ratte', 'reiher', 'klappe', 'falke', 'schlange']),
    boss: { ...b, name: b.name.replace(/^(Der|Die|Das|The) /, '') + ' ' + pick(WILD_T) },
    intro: tr('Ein Garten, den noch keine Eidechse betreten hat. Wer weiss, was hier wohnt.'),
    tip: feat.includes('hot') ? tr('Heiss hier! Pfützen kühlen dich ab.') : tr('Jeder wilde Garten hat seine eigene Mischung aus Gelände, Beute und Gegnern.'),
    win: tr('Auch dieser Garten gehört jetzt deinem Volk. Hinter der Hecke geht es weiter.'),
  })
}

export const ENEMY = {
  amsel: { name: 'Amsel', type: 'swoop', c: '#23262b', hits: 1 },
  reiher: { name: 'Reiher', type: 'swoop', c: '#8fa3b3', hits: 2 },
  falke: { name: 'Falke', type: 'swoop', c: '#8a5a34', hits: 3 },
  kater: { name: 'Kater', type: 'paw', c: '#d98a3d', hits: 3 },
  ratte: { name: 'Ratte', type: 'chase', c: '#7f7a80', r: 26 },
  schlange: { name: 'Ringelnatter', type: 'chase', c: '#5d6b4a', r: 24, snake: 1 },
  klappe: { name: 'Fliegenfalle', type: 'plant', c: '#5fa53c', r: 34 },
}

export const JOBS = {
  jaeger: { name: 'Jäger', what: 'bringt laufend Futter', icon: 'food' },
  sammler: { name: 'Sammler', what: 'bringt laufend Glitzer', icon: 'glitter' },
  spaeher: { name: 'Späher', what: 'geht auf Expedition, bessere Funde', icon: 'map' },
  bauer: { name: 'Baumeister', what: 'macht das ganze Volk stärker', icon: 'build' },
}

export const TRAITS = {
  fleissig: { name: 'fleissig', what: 'arbeitet 30 % mehr' },
  gesellig: { name: 'gesellig', what: 'das ganze Volk leistet 3 % mehr' },
  neugierig: { name: 'neugierig', what: 'doppelt so gut als Späher' },
  glueck: { name: 'Glückspilz', what: 'als Elternteil öfter seltener Nachwuchs' },
  mutig: { name: 'mutig', what: 'hilft bei Bosskämpfen doppelt' },
  sonnig: { name: 'sonnig', what: 'wird doppelt so schnell erfahren' },
}

const NAMES_DE = ('Vreni,Köbi,Züsi,Ueli,Rösli,Fritzli,Kiesel,Moosi,Flitzi,Chnöpfli,Trudi,Hansli,Pippa,Zora,Funki,Nudle,Ruedi,Bärbeli,Schnägg,Lumpi,Gritli,' +
  'Zimt,Pfäffer,Salbei,Rosmarie,Thymi,Bohne,Erbsli,Linda,Schuppi,Zack,Blitz,Mira,Fanny,Oskar,Emil,Lotti,Käthi,Sepp,Resli,Globi,Mimi,Tupf,Stripli,Sunny,Schatteli,' +
  'Heidi,Peterli,Dachs,Muckli,Nele,Finn,Jola,Wanda,Kuno,Balz,Gilberte,Ziggy,Pfüdi,Guezli,Marroni,Raclette,Rivella,Ovo,Cervelat,Aromat').split(',')
const NAMES_EN = ('Mabel,Alfie,Nigel,Doris,Archie,Pebble,Mossy,Winnie,Barnaby,Gladys,Bramble,Clover,Pip,Tansy,Reggie,Maud,Biscuit,Crumpet,Teasel,Nettle,Dilys,Hamish,Fergus,Morag,Rhys,Bronwen,' +
  'Ginger,Pepper,Sage,Rosemary,Thyme,Radish,Marmite,Pickle,Chutney,Piccalilli,Scone,Trifle,Crumble,Toffee,Humbug,Treacle,Flapjack,Parsnip,Turnip,Bertie,Ethel,Stanley,Olive,Percy,Edith,Wilf,' +
  'Peggy,Basil,Monty,Hattie,Ned,Dotty,Freckle,Speckle,Stripe,Dash,Zip,Flicker,Sunny,Shady,Conker,Acorn,Fern,Heather,Ivy,Bracken').split(',')
export const NAMES = en ? NAMES_EN : NAMES_DE

// inf = beliebig oft steigerbar
export const SKILLS = {
  biss: { b: 'Kampf', name: 'Kräftiger Biss', what: '+12 % Bisskraft', max: Infinity, lvl: 1 },
  gourmet: { b: 'Jagd', name: 'Feinschmecker', what: '+10 % Futter aus eigener Beute', max: 25, lvl: 2 },
  zunge: { b: 'Jagd', name: 'Zungenschlag', what: 'Knopf: trifft alle Beute vor dir auf einmal', max: 5, lvl: 3, act: 1 },
  rausch: { b: 'Jagd', name: 'Jagdrausch', what: 'Fangserien halten 0,4 s länger und werden wertvoller', max: 6, lvl: 6 },
  nase: { b: 'Jagd', name: 'Glitzernase', what: '+12 % Glitzer aus Fundstellen', max: 25, lvl: 4 },
  tempo: { b: 'Flucht', name: 'Flinke Beine', what: '+3 % Tempo', max: 12, lvl: 1 },
  sprint: { b: 'Flucht', name: 'Sprint', what: 'Knopf: blitzschneller Satz, dabei unverwundbar', max: 5, lvl: 2, act: 1 },
  waerme: { b: 'Flucht', name: 'Wärmespeicher', what: '7 % langsamer kalt, Sonnenkraft 2 s länger', max: 10, lvl: 4 },
  tarn: { b: 'Flucht', name: 'Tarnung', what: 'Knopf: niemand sieht dich', max: 5, lvl: 8, act: 1 },
  leben: { b: 'Kampf', name: 'Dickes Fell', what: '+10 % Leben', max: Infinity, lvl: 2 },
  panzer: { b: 'Kampf', name: 'Harte Schuppen', what: '4 % weniger Schaden', max: 12, lvl: 5 },
  wirbel: { b: 'Kampf', name: 'Schwanzwirbel', what: 'Knopf: trifft alle rundherum und unterbricht ihren Angriff', max: 5, lvl: 4, act: 1 },
  konter: { b: 'Kampf', name: 'Konter', what: 'Nach knappem Ausweichen +15 % Schaden', max: 8, lvl: 6 },
  bund: { b: 'Kampf', name: 'Rudelgeist', what: 'Begleiter +12 % stärker und zäher', max: Infinity, lvl: 5 },
  nachwachs: { b: 'Flucht', name: 'Heilende Schuppen', what: 'Schwanz wächst 15 % schneller nach', max: 5, lvl: 7 },
  doppel: { b: 'Flucht', name: 'Doppelschwanz', what: 'Der Schwanz rettet dich zweimal', max: 1, lvl: 14 },
  vorbild: { b: 'Volk', name: 'Vorbild', what: '+10 % Leistung des ganzen Volks', max: Infinity, lvl: 3 },
  ruf: { b: 'Volk', name: 'Ruf der Mauer', what: 'Knopf: dein Volk jagt mit und greift Bosse pausenlos an', max: 5, lvl: 5, act: 1 },
  lehre: { b: 'Volk', name: 'Lebenserfahrung', what: '+8 % Erfahrung', max: 15, lvl: 5 },
  brut: { b: 'Volk', name: 'Brutpflege', what: 'Eier schlüpfen 10 % schneller', max: 5, lvl: 7 },
  pfad: { b: 'Volk', name: 'Pfadfinder', what: 'Expeditionen 8 % kürzer', max: 5, lvl: 10 },
}

export const SLOTS = {
  kopf: { name: 'Kopf', what: 'Futter und Erfahrung aus eigener Jagd', per: 1.1 },
  ruecken: { name: 'Rücken', what: 'Glitzer aus Fundstellen', per: 1.1 },
  krallen: { name: 'Krallen', what: 'Bisskraft', per: 1.1 },
}
// Stücke werden einmal gekauft und beliebig gewechselt; die Politur gehört zum Platz.
export const GEAR = {
  eichel: { slot: 'kopf', name: 'Eichelhut', area: 0, cost: 12, perk: { xp: 0.1 }, what: '+10 % Erfahrung' },
  bluete: { slot: 'kopf', name: 'Blütenkranz', area: 1, cost: 40, perk: { shy: 0.25 }, what: 'Beute bemerkt dich 25 % später' },
  krone: { slot: 'kopf', name: 'Eierschalenkrone', area: 2, cost: 60, perk: { prod: 0.15 }, what: '+15 % Leistung des Volks' },
  helm: { slot: 'kopf', name: 'Fingerhut-Helm', area: 4, cost: 80, perk: { biss: 0.25 }, what: '+25 % Bisskraft' },
  hoerner: { slot: 'kopf', name: 'Drachenhörner', area: 6, cost: 120, perk: { biss: 0.3, xp: 0.3 }, what: '+30 % Bisskraft und Erfahrung' },
  blatt: { slot: 'ruecken', name: 'Blattumhang', area: 0, cost: 18, perk: { heat: 0.2 }, what: 'Wärme hält 20 % länger' },
  haus: { slot: 'ruecken', name: 'Schneckenhaus', area: 2, cost: 55, perk: { glitter: 0.25 }, what: '+25 % Glitzer aus Fundstellen' },
  fluegel: { slot: 'ruecken', name: 'Libellenflügel', area: 3, cost: 70, perk: { tempo: 0.1 }, what: '+10 % Tempo' },
  cape: { slot: 'ruecken', name: 'Heldencape', area: 5, cost: 90, perk: { combo: 0.5 }, what: 'Fangserien zählen 50 % mehr' },
  schwingen: { slot: 'ruecken', name: 'Drachenschwingen', area: 7, cost: 150, perk: { tempo: 0.12, prod: 0.3 }, what: '+12 % Tempo, +30 % Volk' },
  dorn: { slot: 'krallen', name: 'Dornenkrallen', area: 0, cost: 25, perk: { biss: 0.15 }, what: '+15 % Bisskraft' },
  silber: { slot: 'krallen', name: 'Silberkrallen', area: 1, cost: 50, perk: { find: 0.4 }, what: '40 % öfter Fundstücke' },
  moos: { slot: 'krallen', name: 'Moospfoten', area: 3, cost: 65, perk: { shy: 0.2, water: 1 }, what: 'Leiser, und Wasser bremst dich nicht' },
  glut: { slot: 'krallen', name: 'Glutkrallen', area: 5, cost: 100, perk: { boss: 0.4 }, what: '+40 % Schaden gegen Bosse' },
}

export const BUILD = {
  terrasse: { name: 'Sonnenterrasse', what: 'Futter vom Volk', eff: '+15 %', base: 30, grow: 2.2 },
  lager: { name: 'Glitzerlager', what: 'Glitzer vom Volk', eff: '+15 %', base: 40, grow: 2.2 },
  ritzen: { name: 'Wohnritzen', what: 'Platz für Eidechsen', eff: '+2 Plätze', base: 25, grow: 3, max: 18 },
  brutsand: { name: 'Warmer Brutsand', what: 'Schlupf schneller, öfter seltene Eier', eff: '+1 Stufe', base: 60, grow: 2.6, max: 15 },
  schule: { name: 'Jagdschule', what: 'Ausbildung kostet weniger Futter', eff: '−5 %', base: 90, grow: 2.4, max: 15 },
  vorrat: { name: 'Vorratskammer', what: 'So lange arbeitet dein Volk ohne dich', eff: '+1 Stunde', base: 50, grow: 2.2, max: 10 },
}

export const HEIR = {
  feuer: { name: 'Feuerherz', what: '+20 % Bisskraft' },
  hort: { name: 'Drachenhort', what: '+25 % Glitzer, überall' },
  jagd: { name: 'Urinstinkt', what: '+25 % Futter, überall' },
  weise: { name: 'Uralte Weisheit', what: '+15 % Erfahrung' },
  blut: { name: 'Drachenblut', what: '+4 % Chance auf selteneren Nachwuchs', max: 8 },
}

export const TRIPS = [
  { name: 'Zum Nachbarsgarten', min: 5, find: 0.25, scale: 0 },
  { name: 'An den Waldrand', min: 30, find: 0.6, scale: 1 },
  { name: 'Zur alten Mühle', min: 120, find: 1, scale: 3 },
  { name: 'Über die Passstrasse', min: 480, find: 2, scale: 8 },
]

export const FINDS = [
  ['🪙|Alter Batzen', '🔑|Rostiger Schlüssel', '🔘|Hemdknopf', '🐚|Fossil im Stein', '📌|Reissnagel'],
  ['🌰|Perfekte Haselnuss', '🪶|Blaue Feder', '🏷️|Pflanzenschild', '🧵|Goldfaden', '🐾|Katzenglöckchen'],
  ['🥚|Eierschale', '🥄|Silberlöffel', '🍾|Korken vom Fest', '🦷|Milchzahn', '🧅|Uralte Zwiebel'],
  ['🎣|Angelhaken', '🦪|Teichperle', '⚓|Spielzeuganker', '🪷|Glaslotus', '🐸|Froschkönig aus Zinn'],
  ['🌡️|Thermometer', '🧪|Giesszwerg-Elixier', '🌵|Mini-Kaktus', '🔍|Lupe', '🪴|Goldener Topf'],
  ['🎐|Windspiel', '🛰️|Antennenspitze', '🪁|Drachenschnur', '🧭|Kompass', '🌠|Sternschnuppensplitter'],
  ['🗿|Steinauge', '🐉|Drachenrelief', '🏺|Tonscherbe', '💎|Feuerkristall', '👑|Krone des ersten Drachen'],
  ['🎭|Maske', '🕯️|Ewige Kerze', '🪞|Zauberspiegel', '🎻|Grillengeige', '⏳|Sanduhr'],
].map(a => a.map(s => { const [icon, name] = s.split('|'); return { icon, name } }))

export const ACHIEV = {
  prey: { name: 'Gefressene Beute', base: 50, mul: 3 },
  spots: { name: 'Geplünderte Fundstellen', base: 20, mul: 2.6 },
  hatched: { name: 'Geschlüpfte Eidechsen', base: 3, mul: 2 },
  bosses: { name: 'Besiegte Bosse', base: 1, mul: 2 },
  tails: { name: 'Abgeworfene Schwänze', base: 3, mul: 2.5 },
  trips: { name: 'Beendete Expeditionen', base: 2, mul: 2.2 },
  sun: { name: 'Volle Sonnenbäder', base: 10, mul: 2.4 },
  combo: { name: 'Längste Fangserie', base: 10, mul: 1.6 },
  foes: { name: 'Besiegte Gegner', base: 10, mul: 2.6 },
  elites: { name: 'Besiegte Kronenträger', base: 2, mul: 2.4 },
  ring: { name: 'Beste Runde im Kampfring', base: 5, mul: 1.5 },
}

// Geführter Einstieg; danach zeigt das Ziel den nächsten Boss
export const GOALS = [
  { t: 'Zieh irgendwo auf dem Bild: Fang 3 Tiere', stat: 'prey', n: 3, food: 5 },
  { t: 'Lauf auf einen Sonnenfleck und tank dich voll', stat: 'sun', n: 1, glitter: 5 },
  { t: 'Glitzert da was? Plündere 2 Fundstellen', stat: 'spots', n: 2, glitter: 8 },
  { t: 'Jemand ruft um Hilfe! Folge dem Pfeil', stat: 'rescued', n: 1, food: 10 },
  { t: 'Verteile einen Fähigkeitspunkt', stat: 'skills', n: 1, tab: 'held', glitter: 8 },
  { t: 'Besiege 3 Gegner: ausweichen, dann zubeissen', stat: 'foes', n: 3, glitter: 12 },
  { t: 'Kauf dir ein Ei: Volk öffnen', stat: 'eggs', n: 1, tab: 'volk', sub: 'nest', food: 20 },
  { t: 'Kauf ein Ausrüstungsstück', stat: 'gear', n: 1, tab: 'held', sub: 'gear', glitter: 15 },
  { t: 'Bilde deine Jäger aus', stat: 'trained', n: 1, tab: 'volk', sub: 'jobs', glitter: 15 },
  { t: 'Schaff Runde 2 im Kampfring', stat: 'ring', n: 2, glitter: 25 },
  { t: 'Bau etwas für dein Volk', stat: 'built', n: 1, tab: 'bauen', food: 60 },
  { t: 'Besiege einen Gegner mit Krone', stat: 'elites', n: 1, scales: 1 },
  { t: 'Lass 3 Eidechsen schlüpfen', stat: 'hatched', n: 3, tab: 'volk', sub: 'nest', food: 150 },
  { t: 'Besiege Zackenkralle in seinem Versteck', stat: 'champs', n: 1, glitter: 60 },
  { t: 'Besiege Frau Amsel am Durchgang', stat: 'bosses', n: 1, tab: 'karte', glitter: 60 },
  { t: 'Schick einen Späher auf Expedition', stat: 'tripsSent', n: 1, tab: 'karte', sub: 'trips', glitter: 80 },
  { t: 'Kreuze zwei Eidechsen', stat: 'bred', n: 1, tab: 'volk', sub: 'breed', scales: 2 },
  { t: 'Schaff Runde 10 im Kampfring', stat: 'ring', n: 10, scales: 3 },
]

// ---------- Gegner ----------
// hp: Bisse bis zum Sieg, dmg: Anteil am Leben einer gleich starken Heldin, see: Sichtweite, moves: Angriffe aus foes.js
export const FOES = {
  laufk: { name: 'Laufkäfer', r: 17, sp: 120, hp: 8, dmg: 0.17, see: 105, c: '#2f6f5c', moves: ['charge'], tip: 'Rennt schnurgerade. Tritt zur Seite, dann liegt er kurz auf dem Rücken.' },
  kreuz: { name: 'Kreuzspinne', r: 19, sp: 105, hp: 9, dmg: 0.18, see: 135, c: '#9c6a35', moves: ['web', 'pounce'], tip: 'Ihre Netze kleben. Lauf quer dazu und weich dem Sprung aus.' },
  rivale: { name: 'Rivale', r: 17, sp: 140, hp: 10, dmg: 0.19, see: 140, c: '#a4502f', moves: ['lunge', 'tail'], tip: 'Kämpft wie du. Nach dem Schwanzhieb ist er offen.' },
  natter: { name: 'Junge Natter', r: 18, sp: 128, hp: 12, dmg: 0.21, see: 170, c: '#6b7f45', snake: 1, moves: ['lunge', 'triple'], tip: 'Stösst manchmal dreimal zu. Bleib in Bewegung bis zum dritten Stoss.' },
  hornisse: { name: 'Hornisse', r: 16, sp: 165, hp: 8, dmg: 0.2, see: 175, c: '#e2a02a', fly: 1, moves: ['dive', 'sting'], tip: 'Sticht aus der Luft. Lauf aus dem Kreis, am Boden ist sie leichte Beute.' },
  ratte: { name: 'Ratte', r: 25, sp: 132, hp: 14, dmg: 0.23, see: 170, c: '#7f7a80', moves: ['lunge', 'charge'], tip: 'Zielt mit Anlauf. Je später du ausweichst, desto besser.' },
  skolo: { name: 'Hundertfüsser', r: 17, sp: 150, hp: 12, dmg: 0.21, see: 165, c: '#b5502a', snake: 1, poison: 1, moves: ['triple', 'charge'], tip: 'Schnell und giftig. Beiss von hinten zu.' },
  hirsch: { name: 'Hirschkäfer', r: 25, sp: 96, hp: 15, dmg: 0.25, see: 150, c: '#5a2d22', armor: 1, moves: ['charge', 'slam'], tip: 'Vorne gepanzert. Lass ihn anrennen und beiss in den Rücken.' },
  kroete: { name: 'Erdkröte', r: 27, sp: 88, hp: 18, dmg: 0.22, see: 165, c: '#7a6a3e', moves: ['tongue', 'pounce'], tip: 'Die Zunge zieht dich heran. Bleib seitlich von ihrem Maul.' },
  schlange: { name: 'Ringelnatter', r: 23, sp: 142, hp: 18, dmg: 0.25, see: 190, c: '#5d6b4a', snake: 1, big: 1, moves: ['triple', 'lunge', 'tail'], tip: 'Die Königsklasse. Drei Stösse, ein Schwanzhieb, dann bist du dran.' },
  klappe: { name: 'Fliegenfalle', r: 32, sp: 0, hp: 15, dmg: 0.28, see: 210, c: '#5fa53c', still: 1, moves: ['snap', 'spit'], tip: 'Steht fest. Lock sie zum Zuschnappen und beiss dann zu.' },
  skorpion: { name: 'Skorpion', r: 23, sp: 118, hp: 16, dmg: 0.22, see: 170, c: '#4a3b52', poison: 1, moves: ['sting', 'swipe'], tip: 'Der Stachel ist giftig. Nach dem Stich steckt er im Boden fest.' },
  sala: { name: 'Feuersalamander', r: 24, sp: 112, hp: 16, dmg: 0.2, see: 175, c: '#1f1d22', moves: ['breath', 'spit'], tip: 'Speit Feuer im Halbkreis. Umrunde ihn, solange er Luft holt.' },
}
const POOL = [['laufk', 'kreuz', 'rivale'], ['natter', 'hornisse', 'kreuz'], ['ratte', 'skolo', 'hirsch'], ['kroete', 'schlange', 'hornisse'], ['klappe', 'kreuz', 'skorpion'], ['hornisse', 'rivale', 'skolo'], ['schlange', 'sala', 'skorpion']]
export function foesOf(i) { if (i < 7) return POOL[i]; const r = rng(i * 41 + 3); return Object.keys(FOES).filter(k => !['laufk'].includes(k)).map(k => [r(), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]) }
const CHAMPS = [['Zackenkralle', 'rivale'], ['Die Grüne Gräfin', 'natter'], ['Panzer-Paul', 'hirsch'], ['Tante Unke', 'kroete'], ['Gift-Gertrud', 'skorpion'], ['Sturmstachel', 'hornisse'], ['Königin der Schlangen', 'schlange']]
const TITLE = ['Der Schreckliche', 'Meister', 'Baron', 'Der Unbezwingbare', 'Schattenfürst', 'Donner']
export function champ(i) { if (i < 7) return { name: CHAMPS[i][0], k: CHAMPS[i][1] }; const r = rng(i * 59 + 7), P = foesOf(i).filter(k => k !== 'klappe'), k = P[Math.floor(r() * P.length)]; return { name: TITLE[Math.floor(r() * 6)] + ' ' + ['Rasso', 'Grimm', 'Zorro', 'Balthasar', 'Ragnar', 'Fauch', 'Knurr'][Math.floor(r() * 7)], k } }
export const AFFIX = { flink: tr('flink'), zaeh: tr('zäh'), giftig: tr('giftig'), wild: tr('wütend') }

// ---------- Begleiter: vier Arten, aus dem Charakter abgeleitet ----------
export const ROLES = {
  kaempfer: { name: 'Kämpfer', act: 'Sprungbiss', cd: 16, what: 'springt den Gegner an und betäubt ihn', icon: 'bite' },
  heiler: { name: 'Heiler', act: 'Kräuterpaste', cd: 26, what: 'heilt dich und alle Begleiter', icon: 'heal' },
  schelm: { name: 'Schelm', act: 'Ablenkung', cd: 20, what: 'lockt alle Gegner auf sich, ohne Gegner treibt er dir Beute zu', icon: 'bait' },
  spuerer: { name: 'Spürnase', act: 'Witterung', cd: 18, what: 'zeigt Schwachstellen (+50 % Schaden), ohne Gegner das nächste Geheimnis', icon: 'nose' },
}
export const roleOf = l => ({ mutig: 'kaempfer', fleissig: 'kaempfer', gesellig: 'heiler', sonnig: 'heiler', glueck: 'schelm', neugierig: 'spuerer' })[l.trait]

// ---------- Bewohner ----------
// type: fetch (Sachen suchen) catch (Beute) talk (jemanden besuchen) view (Aussicht) cave (Höhle) foe (Gegner abschütteln)
// ar: Gebiet, falls nicht das eigene
export const RESIDENTS = [
  { name: 'Grossmutter Sila', kind: 'worm', what: 'Blindschleiche', idle: 'Der Garten ist gross, Kleines. Aber dein Herz ist grösser.', q: [
    { type: 'fetch', n: 3, icon: '🧩', item: 'Mosaiksteinchen', ask: 'Ich bin Sila. Weisst du, dass diese Mauer einmal ein Bild trug? Es ist zersprungen. Suchst du mir drei Mosaiksteinchen hier in der Mauer?', done: 'Schau, zusammen ergeben sie einen Flügel! Und darunter eine Eidechse. Seltsam, nicht?' },
    { type: 'view', n: 1, ask: 'Meine Augen sind müde. Steig für mich auf den Zaunpfahl hier in der Mauer und sag mir, was du siehst.', done: 'Eine Ruine, weit im Norden? Dann stimmt die alte Geschichte. Dort wohnten unsere Vorfahren.' },
    { type: 'cave', n: 1, ask: 'Unter einem Stein in dieser Mauer liegt eine Höhle. Darin wartet eine Truhe, die nur Mutige öffnen.', done: 'Diese Rune gehörte den Drachen. Es gibt sieben davon. Such die anderen Bewohner im Garten, jeder hütet eine!' }] },
  { name: 'Frau Häusler', kind: 'snail', what: 'Schnecke', idle: 'Immer mit der Ruhe. Ich bin seit Dienstag unterwegs zum Salat.', q: [
    { type: 'catch', n: 12, prey: 'blattlaus', ask: 'Huch, bist du schnell! Diese Blattläuse fressen mir den ganzen Salat weg. Schnappst du dir zwölf davon?', done: 'Herrlich, endlich Ruhe im Beet. Du isst ja für drei!' },
    { type: 'talk', n: 1, to: 0, ask: 'Bringst du Sila einen Gruss von mir? Ich wäre selber gegangen, aber das dauert bis Ostern.', say: 'Ein Gruss von Frau Häusler? Die Gute! Sag ihr: Das Lied der Drachen beginnt mit einem Summen.', done: 'Mit einem Summen, sagt sie? Dann sind es die Grillen. Sie singen es jede Nacht.' },
    { type: 'fetch', n: 4, icon: '🌼', item: 'Kamillenblüten', ask: 'Für die Rune brauche ich einen Tee. Bring mir vier Kamillenblüten aus dem Garten.', done: 'Mmh. Hier ist die Rune, sie klebte die ganze Zeit an meinem Haus.' }] },
  { name: 'Stachel-Sepp', kind: 'hedgehog', what: 'Igel', idle: 'Wenn du die Würmer links liegen lässt, nehme ich sie.', q: [
    { type: 'catch', n: 10, prey: 'wurm', ask: 'Psst! Ich bin auf Diät. Friss mir die Würmer weg, bevor ich schwach werde. Zehn Stück!', done: 'Danke. Glaube ich. Mein Magen knurrt dich an, nicht ich.' },
    { type: 'foe', foe: 'ratte', n: 3, ask: 'Die Ratten klauen mir den Schlafplatz. Vertreib mir drei Stück! Erst ausweichen, dann zubeissen.', done: 'Ha! Die kommen nicht wieder. Du kämpfst wie die auf den alten Bildern.' },
    { type: 'cave', n: 1, ask: 'Im Kompost gibt es eine Höhle. Ich passe mit den Stacheln nicht rein. Schaust du nach, was dort glüht?', done: 'Eine Truhe mit Drachenschuppen! Nimm die Rune, ich habe sie als Zahnstocher benutzt.' }] },
  { name: 'Quaxina', kind: 'toad', what: 'Kröte', idle: 'Quak. Das war ein Gedicht.', q: [
    { type: 'fetch', n: 4, icon: '🎵', item: 'verlorene Noten', ask: 'Der Wind hat mein Lied verweht! Vier Noten liegen rund um den Teich. Ohne sie kann ich nur quaken.', done: 'Quak, quaak, quaaak! Merkst du? Das ist das Drachenlied!' },
    { type: 'catch', n: 8, prey: 'libelle', ask: 'Die Libellen summen falsch dazu. Fang acht davon, bitte!', done: 'Endlich reine Töne. Als Drachen das hörten, wuchsen ihnen Flügel.' },
    { type: 'talk', n: 1, to: 2, ask: 'Sepp hat mir ein Schlaflied versprochen. Frag ihn danach!', say: 'Ein Schlaflied? Ich? Na gut: Schlaf, Quaxina, schlaf, der Drache war nie brav.', done: 'Wie rührend! Hier, die Rune lag unter meinem Seerosenblatt.' }] },
  { name: 'Raupe Mampf', kind: 'cater', what: 'Raupe', idle: 'Bald bin ich ein Falter. Oder satt. Eins von beiden.', q: [
    { type: 'catch', n: 14, prey: 'wanze', ask: 'Die Feuerwanzen drängeln am Buffet! Vierzehn weniger wären schön.', done: 'Endlich Platz. Ich verpuppe mich nämlich bald, da muss man voressen.' },
    { type: 'view', n: 1, ask: 'Falter sehen alles von oben. Ich will üben! Steig auf den Aussichtspunkt hier im Glashaus und erzähl mir davon.', done: 'Lichter in der Ruine? Dann ist dort jemand wach. Nach all der Zeit!' },
    { type: 'fetch', n: 5, icon: '🧵', item: 'Seidenfäden', ask: 'Für meinen Kokon fehlen fünf Seidenfäden. Sie hängen überall im Gewächshaus.', done: 'So weich! Die Rune wickle ich dir gleich wieder aus. Bitte sehr.' }] },
  { name: 'Flatterina', kind: 'bat', what: 'Fledermaus', idle: 'Ich höre dich, bevor du mich siehst.', q: [
    { type: 'foe', foe: 'falke', n: 4, ask: 'Der Falke stört meinen Schlaf. Lock ihn an und weich ihm viermal aus, dann verliert er die Lust.', done: 'Viermal daneben! Er schmollt auf dem Kamin.' },
    { type: 'catch', n: 1, prey: 'mondfalter', ask: 'In klaren Nächten fliegt hier ein Mondfalter. Er leuchtet blau. Fang ihn, er kennt den Weg zu den Drachen.', done: 'Mondstaub auf deinen Schuppen! Siehst du, wie sie schimmern?' },
    { type: 'talk', n: 1, to: 4, ask: 'Frag Raupe Mampf, ob sie schon fliegt. Wir haben gewettet.', say: 'Sag Flatterina, ich starte morgen. Oder übermorgen. Aber die Drachen, die flogen aus reinem Mut!', done: 'Aus reinem Mut also. Dann bist du bereit. Hier ist meine Rune.' }] },
  { name: 'Der Drachengeist', kind: 'ghost', what: 'Geist', idle: 'Du trägst unser Feuer weiter.', q: [
    { type: 'fetch', n: 5, icon: '🔥', item: 'Funken', ask: 'So klein bist du … und doch eine von uns. Mein Feuer ist in fünf Funken zerfallen. Bring sie mir.', done: 'Wärme. Zum ersten Mal seit tausend Jahren.' },
    { type: 'cave', n: 1, ask: 'Tief unter der Ruine liegt unsere letzte Kammer. Öffne ihre Truhe.', done: 'Wir wurden klein, um zu überleben. Aber vergessen haben wir nichts.' },
    { type: 'talk', n: 1, to: 0, ask: 'Geh zurück an den Anfang. Sila hat mehr gewusst, als sie sagte.', say: 'Er lebt also noch, der alte Funke. Ja, ich wusste es immer: Du bist der Drache aus dem Mosaik.', done: 'Die siebte Rune ist dein eigener Mut. Hast du alle sieben beisammen, erwacht der Drache in dir!' }] },
]
export function resident(i) {
  if (i < 7) return RESIDENTS[i]
  const r = rng(i * 53 + 1), R = RESIDENTS[Math.floor(r() * 6)], A = area(i), k = A.prey[Math.floor(r() * A.prey.length)], t = Math.floor(r() * 4)
  const q = [{ type: 'fetch', n: 5, icon: '🍀', item: tr('Glücksklee'), ask: tr('Du auch hier? Ich habe auf der Reise fünf Kleeblätter verloren. Hilfst du suchen?') }, { type: 'catch', n: 18, prey: k, ask: tr('Hier wimmelt es von {0}. Schaffst du achtzehn davon?', PREY[k].name) }, { type: 'cave', n: 1, ask: tr('Unter einem Stein in diesem Garten habe ich etwas glitzern sehen. Traust du dich in die Höhle?') }, { type: 'view', n: 1, ask: tr('Ich habe mich verlaufen. Steig auf den Aussichtspunkt und zeig mir den Weg!') }][t]
  return { ...R, idle: tr('Schön hier. Ich bleibe noch ein wenig.'), q: [{ ...q, done: tr('Du bist ein Schatz. Hier, das habe ich unterwegs gefunden.') }] }
}
// Englisch: alle Texte der Tabellen einmal übersetzen (en.js)
// ---------- Version 3: Richtungen der fünf Knöpfe, Gruppen der übrigen Fähigkeiten ----------
export const DIRS = {
  sprint: [['weit', 'Weiter Satz', '45 % weiter und schneller wieder bereit'], ['ramm', 'Rammstoss', 'Triffst du dabei Gegner, werden sie gerammt und betäubt']],
  zunge: [['peitsche', 'Lange Peitsche', '45 % mehr Reichweite'], ['gift', 'Giftzunge', 'Getroffene Gegner verlieren 5 Sekunden lang Leben']],
  wirbel: [['wind', 'Wirbelwind', 'Du drehst dich 1,8 Sekunden weiter und kannst dabei laufen'], ['beben', 'Erdbeben', 'Ein einziger Schlag, 50 % grösser und mit langer Betäubung']],
  tarn: [['schatten', 'Schattenlauf', 'Getarnt bist du 35 % schneller und heilst dich'], ['hinterhalt', 'Hinterhalt', 'Der erste Biss aus der Tarnung sitzt dreifach']],
  ruf: [['jagd', 'Jagdruf', 'Dein Volk beisst auch Gegner'], ['schutz', 'Schutzruf', 'Heilt dich sofort, und du steckst 40 % weniger ein']],
}
for (const k in DIRS) DIRS[k] = DIRS[k].map(([id, name, what]) => ({ id, name, what }))
export const GROUPS = {
  kraft: { name: 'Kraft', icon: 'bite', l: ['biss', 'konter'] },
  zaeh: { name: 'Zähigkeit', icon: 'heart', l: ['leben', 'panzer', 'nachwachs', 'doppel'] },
  flink: { name: 'Flinkheit', icon: 'way', l: ['tempo', 'waerme'] },
  glueck: { name: 'Jagdglück', icon: 'glitter', l: ['gourmet', 'nase', 'rausch', 'lehre'] },
  rudel: { name: 'Rudel', icon: 'nest', l: ['bund', 'vorbild', 'brut', 'pfad'] },
}

// ---------- Funde ----------
export const TIER = [{ name: 'Gewöhnlicher Fund', col: '#c3cdb6', dark: '#5f6e58' }, { name: 'Seltener Fund', col: '#6fc4ff', dark: '#1f6f9e' }, { name: 'Legendärer Fund', col: '#ffb83c', dark: '#a8630c' }]
// v: Grundwert, of: Namenszusatz seltener Stücke
export const PROPS = {
  biss: { v: 0.12, eff: 'Bisskraft', of: 'der Wucht' }, leben: { v: 0.14, eff: 'Leben', of: 'der Ausdauer' }, tempo: { v: 0.05, eff: 'Tempo', of: 'der Eile' },
  glitter: { v: 0.15, eff: 'Glitzer aus Fundstellen', of: 'der Elster' }, xp: { v: 0.1, eff: 'Erfahrung', of: 'der Weisheit' }, prod: { v: 0.1, eff: 'Leistung des Volks', of: 'der Mauer' },
  krit: { v: 0.05, eff: 'Chance auf Volltreffer', of: 'des Falken' }, cd: { v: 0.06, eff: 'schneller bereite Knöpfe', of: 'der Frische' }, panzer: { v: 0.05, eff: 'weniger Schaden', of: 'der Schildkröte' },
  boss: { v: 0.2, eff: 'Schaden gegen Bosse', of: 'der Helden' }, combo: { v: 0.25, eff: 'Wert von Fangserien', of: 'des Jagdfiebers' }, find: { v: 0.2, eff: 'öfter Fundstücke', of: 'der Neugier' },
  bund: { v: 0.12, eff: 'Stärke der Begleiter', of: 'der Freundschaft' }, heat: { v: 0.12, eff: 'länger warm', of: 'der Sonne' },
}
export const SLOTP = { kopf: ['xp', 'krit', 'prod', 'cd', 'leben', 'bund'], ruecken: ['panzer', 'leben', 'tempo', 'glitter', 'heat', 'combo'], krallen: ['biss', 'krit', 'boss', 'find', 'cd', 'tempo'] }
export const LOOKS = {
  pilz: { slot: 'kopf', name: 'Pilzhut' }, schneck: { slot: 'kopf', name: 'Schneckenhelm' }, nuss: { slot: 'kopf', name: 'Nussschale' }, blatthut: { slot: 'kopf', name: 'Blatthut' },
  moos: { slot: 'ruecken', name: 'Moosmantel' }, feder: { slot: 'ruecken', name: 'Federumhang' }, panzer: { slot: 'ruecken', name: 'Käferpanzer' }, rinde: { slot: 'ruecken', name: 'Rindenschild' },
  stein: { slot: 'krallen', name: 'Steinkrallen' }, kupfer: { slot: 'krallen', name: 'Kupferkrallen' }, glas: { slot: 'krallen', name: 'Glaskrallen' },
}
export const LEGS = {
  glutfinger: { slot: 'kopf', p: 'cd', name: 'Glühender Fingerhut', what: 'Dein Sprint hinterlässt eine Feuerspur.' },
  frosch: { slot: 'kopf', p: 'krit', name: 'Froschkönigs Krone', what: 'Dein Zungenschlag zieht Gegner und Beute zu dir.' },
  kapuze: { slot: 'kopf', p: 'krit', name: 'Schattenkapuze', what: 'Der erste Biss aus der Tarnung sitzt fünffach.' },
  sonne: { slot: 'kopf', p: 'leben', name: 'Sonnenblumenhut', what: 'Jeder Sieg heilt dich um 8 % und verlängert die Sonnenkraft um 4 s.' },
  klette: { slot: 'ruecken', p: 'panzer', name: 'Klettenmantel', what: 'Dein Schwanzwirbel zieht alle Gegner heran.' },
  igel: { slot: 'ruecken', p: 'leben', name: 'Igelmantel', what: 'Wer dich trifft, bekommt den dreifachen Biss zurück.' },
  puste: { slot: 'ruecken', p: 'tempo', name: 'Pusteblumen-Umhang', what: 'Knapp ausgewichen? Alle Knöpfe sind 2 s früher bereit.' },
  knall: { slot: 'ruecken', p: 'panzer', name: 'Knallerbsen-Rucksack', what: 'Dein abgeworfener Schwanz explodiert.' },
  bernstein: { slot: 'krallen', p: 'biss', name: 'Bernsteinkrallen', what: 'Jeder fünfte Biss schlägt als Blitz auf drei Gegner über.' },
  rudel: { slot: 'krallen', p: 'cd', name: 'Rudelpfoten', what: 'Beisst du zu, beissen deine Begleiter aus der Ferne mit.' },
  reif: { slot: 'krallen', p: 'krit', name: 'Raureifkrallen', what: 'Deine Bisse bremsen Gegner um die Hälfte.' },
  stern: { slot: 'krallen', p: 'biss', name: 'Sternkrallen', what: 'Nach jedem Sieg kreisen 6 s lang Sternsplitter um dich.' },
}


export const TABLES = { RARITY, PREY, AREAS, WILD_A, WILD_B, WILD_T, ENEMY, JOBS, TRAITS, SKILLS, SLOTS, GEAR, BUILD, HEIR, TRIPS, FINDS, ACHIEV, GOALS, FOES, CHAMPS, TITLE, ROLES, RESIDENTS, DIRS, GROUPS, TIER, PROPS, LOOKS, LEGS }
if (en) localise(TABLES)
