// Spielstand, Formeln und Wirtschaft. Ohne DOM, damit die Simulation alles direkt nutzt.
import { tr, dec } from './i18n.js'
import { RARITY, SKILLS, GEAR, SLOTS, BUILD, HEIR, TRIPS, FINDS, ACHIEV, TRAITS, NAMES, JOBS, PREY, GOALS, FOES, champ, area, resident } from './data.js'

export let S
export let D = {} // abgeleitete Werte
const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)]

export function fresh() {
  return {
    v: 1, food: 0, glitter: 0, scales: 0, xp: 0, lvl: 1, sp: 0, skills: {}, owned: [], worn: {}, slot: { kopf: 0, ruecken: 0, krallen: 0 },
    liz: [], nid: 1, eggs: [], bought: 0, train: { jaeger: 0, sammler: 0, spaeher: 0, bauer: 0 }, build: {}, heir: {},
    area: 0, max: 0, finds: {}, quests: [], questN: 0, goal: 0, trips: [], ach: {}, seen: {}, name: tr('Kiesel'),
    stats: { prey: 0, spots: 0, hatched: 0, bosses: 0, tails: 0, trips: 0, sun: 0, combo: 0, eggs: 0, skills: 0, trained: 0, gear: 0, built: 0, tripsSent: 0, bred: 0, time: 0, rescued: 0, foes: 0, elites: 0, champs: 0, ring: 0, saved: 0, loot: 0, rare: 0, minis: 0, katze: 0, raub: 0 },
    nests: { 0: 1 }, fog: {}, sec: {}, expl: {}, npc: {}, track: null, cave: {},
    v2: 1, party: [], tro: {}, champT: {}, kills: {},
    // Version 3: Beutel, getragene Funde, Richtungen der Knöpfe, Freunde, Geschichte, Bau
    v3: 1, bag: [], fund: { kopf: null, ruecken: null, krallen: null }, uid: 1, pity: 0, legs: {}, dir: {}, frd: [], story: {}, bau: { best: 0, runs: 0, rooms: 0 },
    set: { sound: true, music: true }, last: Date.now(),
  }
}
export function setState(s) {
  const f = fresh()
  S = { ...f, ...s, stats: { ...f.stats, ...s?.stats }, set: { ...f.set, ...s?.set }, slot: { ...f.slot, ...s?.slot }, train: { ...f.train, ...s?.train }, fund: { ...f.fund, ...s?.fund }, bau: { ...f.bau, ...s?.bau } }
  // Spielstände vor der offenen Welt: besiegte Bosse heissen offene Wege, dort stehen schon Nester
  if (s && !s.nests) for (let i = 0; i <= S.max; i++) S.nests[i] = 1
  // Besuchsaufgaben zählten anfangs nicht: laufende gelten einmalig als besucht
  if (!S.seen.besuch) { S.seen.besuch = 1; for (const i in S.npc) { const n = S.npc[i], q = resident(+i).q[n.step]; if (n.on && q?.type === 'talk') n.have = 1 } }
  // Aus Version 1 übernommen: neue Zielkette, Rettungsszene nur für ganz frische Stände
  if (s && !s.v2) { S.v2 = 1; if (S.max > 0) { S.stats.rescued = 1; S.goal = GOALS.length } else S.goal = 0 }
  S.party = S.party.filter(id => liz(id))
  while (S.quests.length < 3) S.quests.push(newQuest())
  derive()
  return S
}

// ---------- Kurven ----------
// Empfohlene Bisskraft für den Boss von Gebiet i (von sim/balance.mjs abgestimmt)
const REC = [6.5, 62, 460, 2800, 18000, 115000, 850000]
export const rec = i => i < 0 ? 1.2 : i < 7 ? REC[i] : REC[6] * Math.pow(3, i - 6)
// Die ersten zwei Bosse sind zum Lernen etwas schwächer
export const bossHp = i => rec(i) * [28, 36][i] || rec(i) * 45
export const preyHp = i => i === 0 ? 1 : rec(i - 1) * 0.8
export const foodTier = i => Math.pow(5.5, i)
export const glitTier = i => Math.pow(4.5, i)
export const xpNeed = l => 24 * Math.min(1, 0.5 + l * 0.1) * Math.pow(l, 1.5) * Math.pow(1.13, l)
export const xpTier = i => Math.pow(3, i)
// Stufen: So stark ist die Heldin üblicherweise beim Boss von Gebiet i
const LV = [8, 15, 24, 34, 44, 55, 67]
export const topLv = i => i < 0 ? 1 : i < 7 ? LV[i] : 67 + 10 * (i - 6)
export const lvRange = i => [topLv(i - 1), topLv(i)]
// Umkehrung: Stufe -> Gebiet mit Nachkommastelle
export function lvIdx(L) { if (L <= 1) return 0; let i = 0; while (topLv(i) < L) i++; const a = topLv(i - 1), b = topLv(i); return i + (L - a) / (b - a) }
export function biteAt(L) { const x = lvIdx(L), i = Math.floor(x); return rec(i - 1) * Math.pow(rec(i) / rec(i - 1), x - i) }
export const lifeAt = L => 60 * Math.pow(1.07, L - 1)
export const foeXp = (L, k = 22) => k * Math.pow(3, lvIdx(L)) * (S.lvl >= L + 8 ? 0.4 : 1)
export const mastery = k => { const n = S.kills[k] || 0; return n >= 200 ? 3 : n >= 50 ? 2 : n >= 10 ? 1 : 0 }
export const sk = id => S.skills[id] || 0
export const bl = id => S.build[id] || 0
export const hr = id => S.heir[id] || 0
export const cap = () => 4 + bl('ritzen') * 2
export const jobPow = l => (1 + l * 0.2) * Math.pow(1.4, Math.floor(l / 10))
export const lizLvl = l => Math.min(20, Math.floor(Math.sqrt((l.age || 0) / 90)))
export const offlineCap = () => (2 + bl('vorrat')) * 3600

export const runes = () => { let n = 0; for (let i = 0; i < 7; i++) if (S.npc[i]?.step >= 3) n++; return n }
// Eidechse nach Nummer: eigenes Volk oder einer der vier Freunde
export const liz = id => S.liz.find(l => l.id === id) || S.frd.find(l => l.id === id)
export const friend = k => S.frd.find(l => l.fix === k)
export const leg = x => S.fund.kopf?.x === x || S.fund.ruecken?.x === x || S.fund.krallen?.x === x
export function perk(k) { let s = 0; for (const id of Object.values(S.worn)) if (id) s += GEAR[id].perk[k] || 0; for (const f in S.fund) if (S.fund[f]) for (const [q, v] of S.fund[f].p) if (q === k) s += v; return s }

export function derive() {
  const n = { jaeger: 0, sammler: 0, spaeher: 0, bauer: 0 }
  let social = 0, brave = 0
  const away = new Set(S.trips.flatMap(t => t.team))
  for (const l of S.liz) {
    let p = RARITY[l.r].mul * (1 + lizLvl(l) * 0.05)
    if (l.trait === 'fleissig') p *= 1.3
    if (l.trait === 'gesellig') social++
    brave += Math.sqrt(p) * (l.trait === 'mutig' ? 2 : 1)
    if (l.job === 'spaeher' && l.trait === 'neugierig') p *= 2
    if (!away.has(l.id) || l.job === 'spaeher') n[l.job] += p
  }
  // Freunde bleiben zwei Seltenheiten hinter der besten Eidechse im Volk: brauchbar, aber Züchten lohnt sich mehr
  const top = Math.max(1, S.liz.reduce((a, l) => Math.max(a, l.r), 1) - 2); for (const l of S.frd) l.r = top
  let finds = 0, sets = 0
  for (const [i, set] of FINDS.entries()) { let c = 0; set.forEach((_, j) => { const k = S.finds[i + '-' + j] || 0; if (k) { c++; finds += 0.04 + Math.min(k - 1, 10) * 0.01 } }); if (c === set.length) sets++ }
  const nestLv = Object.values(S.nests).reduce((a, b) => a + b, 0) - 1
  const all = (1 + finds) * Math.pow(1.2, sets) * (1 + runes() * 0.08) * (1 + Object.keys(S.expl).length * 0.03) * (S.story.ende ? 1.1 : 1)
  const builder = 1 + 0.08 * Math.sqrt(n.bauer) * (1 + S.train.bauer * 0.12)
  const prod = all * builder * (1 + social * 0.03) * (1 + sk('vorbild') * 0.1) * (1 + perk('prod')) * (1 + nestLv * 0.03) * Math.pow(1.8, S.max)
  const F = Math.pow(1.25, hr('jagd')), G = Math.pow(1.25, hr('hort'))
  D = {
    foodPs: 0.35 * n.jaeger * jobPow(S.train.jaeger) * Math.pow(1.15, bl('terrasse')) * prod * F,
    glitPs: 0.05 * n.sammler * jobPow(S.train.sammler) * Math.pow(1.15, bl('lager')) * prod * G,
    bite: 1.2 * Math.pow(1.055, S.lvl - 1) * (1 + sk('biss') * 0.12) * Math.pow(SLOTS.krallen.per, S.slot.krallen) * (1 + perk('biss')) * Math.pow(1.2, hr('feuer')) * (1 + finds * 0.5) * (1 + Object.keys(S.tro).length * 0.04),
    hp: lifeAt(S.lvl) * (1 + sk('leben') * 0.1) * (1 + perk('leben')), armor: Math.pow(0.96, sk('panzer')) * (1 - Math.min(0.5, perk('panzer'))), bund: (1 + sk('bund') * 0.12) * (1 + perk('bund')), krit: 0.08 + perk('krit'), cd: 1 - Math.min(0.5, perk('cd')),
    pack: brave, bossMul: 1 + perk('boss'),
    ownFood: all * F * (1 + sk('gourmet') * 0.1) * Math.pow(SLOTS.kopf.per, S.slot.kopf),
    ownGlit: all * G * (1 + sk('nase') * 0.12) * Math.pow(SLOTS.ruecken.per, S.slot.ruecken) * (1 + perk('glitter')),
    xp: (1 + sk('lehre') * 0.08) * Math.pow(1.15, hr('weise')) * (1 + perk('xp')) * Math.pow(1.03, S.slot.kopf),
    speed: 165 * (1 + sk('tempo') * 0.03) * (1 + perk('tempo')),
    heatLoss: (1 - Math.min(0.65, sk('waerme') * 0.07)) * (1 - Math.min(0.7, perk('heat'))),
    sunTime: 20 + sk('waerme') * 2, comboTime: 3.6 + sk('rausch') * 0.4, comboVal: 0.04 * (1 + sk('rausch') * 0.15) * (1 + perk('combo')),
    shy: 1 - Math.min(0.6, perk('shy')), water: perk('water') > 0, find: 1 + perk('find') + 0.04 * Math.sqrt(n.spaeher),
    scout: (1 + 0.15 * Math.sqrt(n.spaeher)) * (1 + S.train.spaeher * 0.06), tails: 1 + sk('doppel'),
    regrow: 45 * (1 - sk('nachwachs') * 0.15), finds, sets, n,
  }
  return D
}

// ---------- Kosten ----------
export const eggCost = () => 18 * Math.pow(1.7, S.bought) * (S.bought > 12 ? Math.pow(1.35, S.bought - 12) : 1)
export const trainCost = j => ({ jaeger: 14, sammler: 24, spaeher: 60, bauer: 80 })[j] * Math.pow(1.4, S.train[j]) * Math.pow(0.95, bl('schule'))
export const buildCost = b => BUILD[b].base * Math.pow(BUILD[b].grow, bl(b))
export const slotCost = s => 14 * Math.pow(1.55, S.slot[s])
export const gearCost = g => GEAR[g].cost * glitTier(Math.min(GEAR[g].area, 7))
export const heirCost = h => Math.ceil(3 * Math.pow(1.35, hr(h)))
export const breedCost = () => 60 * foodTier(S.max) * Math.pow(1.13, S.stats.bred)

// ---------- Käufe: geben true zurück, wenn es geklappt hat ----------
function pay(cur, n) { if (S[cur] < n) return false; S[cur] -= n; return true }
const done = k => { if (k) S.stats[k]++; derive(); return true }

export const room = () => cap() - S.liz.length - S.eggs.length
export function buyEgg() {
  if (room() <= 0 || !pay('food', eggCost())) return false
  S.bought++
  const luck = bl('brutsand') * 0.015
  const r = S.bought <= 2 ? 0 : rnd() < 0.02 + luck * 0.5 ? 2 : rnd() < 0.14 + luck * 2 ? 1 : 0
  S.eggs.push(egg(r, S.bought === 1 ? 10 : Math.min(240, 15 + S.bought * 8)))
  return done('eggs')
}
function egg(r, dur, pa) { const d = dur * Math.pow(0.93, bl('brutsand')) * (1 - sk('brut') * 0.1); return { r, dur: d, left: d, pa } }
export const breedTime = r => [60, 150, 420, 1200, 2700, 5400][r]
export function breedChance(a, b) { return Math.min(0.9, 0.3 + bl('brutsand') * 0.015 + hr('blut') * 0.04 + (a.trait === 'glueck' ? 0.1 : 0) + (b.trait === 'glueck' ? 0.1 : 0)) }
export const busy = id => S.party.includes(id) || away(id)
export const away = id => S.trips.some(t => t.team.includes(id)) || S.eggs.some(e => e.pa?.includes(id))
export function breed(a, b) {
  if (!a || !b || a === b || busy(a.id) || busy(b.id) || room() <= 0 || !pay('food', breedCost())) return false
  const base = Math.min(a.r, b.r), r = Math.min(5, base + (rnd() < breedChance(a, b) ? 1 : 0))
  S.eggs.push(egg(r, breedTime(base), [a.id, b.id]))
  return done('bred')
}
export function makeLiz(r, job) {
  const used = new Set(S.liz.map(l => l.name)), free = NAMES.filter(n => !used.has(n))
  const n = { jaeger: 0, sammler: 0, spaeher: 0, bauer: 0 }; S.liz.forEach(l => n[l.job]++)
  // Beruf: füllt auf, was am ehesten fehlt
  const want = { jaeger: 1, sammler: 0.85, spaeher: 0.28, bauer: 0.32 }
  job ||= Object.keys(n).sort((a, b) => n[a] / want[a] - n[b] / want[b] || want[b] - want[a])[0]
  const l = { id: S.nid++, name: pick(free.length ? free : NAMES), r, job, trait: pick(Object.keys(TRAITS)), seed: Math.floor(rnd() * 1e6), age: 0 }
  S.liz.push(l)
  return l
}
export const emigrateGain = l => [0, 1, 3, 9, 28, 90][l.r]
export function emigrate(id) {
  const l = S.liz.find(x => x.id === id)
  if (!l || busy(id) || S.liz.length < 2) return false
  S.scales += emigrateGain(l); S.liz = S.liz.filter(x => x !== l)
  return done()
}
export function train(j, times = 1) { let ok = false; while (times-- > 0 && pay('food', trainCost(j))) { S.train[j]++; S.stats.trained++; ok = true } if (ok) derive(); return ok }
export function build(b) { if (bl(b) >= (BUILD[b].max ?? Infinity) || !pay('glitter', buildCost(b))) return false; S.build[b] = bl(b) + 1; return done('built') }
export function polish(s) { if (!pay('glitter', slotCost(s))) return false; S.slot[s]++; return done() }
export function buyGear(g) {
  const sl = GEAR[g].slot, put = () => { if (S.fund[sl]) { S.bag.push(S.fund[sl]); S.fund[sl] = null } }
  if (S.owned.includes(g)) { S.worn[sl] = S.worn[sl] === g ? null : g; put(); return done() }
  if (GEAR[g].area > S.max || !pay('glitter', gearCost(g))) return false
  S.owned.push(g); S.worn[sl] = g; put(); return done('gear')
}
export function learn(id) { const k = SKILLS[id]; if (S.sp < 1 || S.lvl < k.lvl || sk(id) >= k.max) return false; S.sp--; S.skills[id] = sk(id) + 1; return done('skills') }
// Alle Punkte zurück, gratis und jederzeit
export const spent = () => Object.values(S.skills).reduce((a, b) => a + b, 0)
export function respec() { const n = spent(); if (!n) return false; S.sp += n; S.skills = {}; return done() }
export const dir = id => sk(id) ? S.dir[id] : null
export function setDir(id, d) { if (!sk(id)) return false; S.dir[id] = S.dir[id] === d ? null : d; return true }
export function inherit(h) { if (hr(h) >= (HEIR[h].max ?? Infinity) || !pay('scales', heirCost(h))) return false; S.heir[h] = hr(h) + 1; return done() }

// ---------- Einnahmen ----------
export function gainXp(x) {
  let up = 0
  S.xp += x * D.xp
  while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; S.sp++; up++ }
  if (up) derive()
  return up
}
export function eatValue(kind, mult = 1, ar = S.area) {
  const w = PREY[kind].w
  return { food: (w * foodTier(ar) * D.ownFood + D.foodPs * w * 0.9) * mult, xp: w * xpTier(ar) * Math.min(mult, 3) }
}
export const spotValue = (ar = S.area) => (2.2 + rnd() * 1.6) * glitTier(ar) * D.ownGlit + D.glitPs * 7
export function rollFind(i, chance) {
  if (rnd() > chance * D.find) return null
  const set = Math.min(i, 7), j = Math.floor(rnd() * 5), k = set + '-' + j
  S.finds[k] = (S.finds[k] || 0) + 1
  derive()
  return { ...FINDS[set][j], isNew: S.finds[k] === 1 }
}

// ---------- Aufträge ----------
export function newQuest() {
  const i = S.area, type = pick(['kind', 'kind', 'any', 'spots', 'sun', 'combo'])
  const n = S.questN || 0, more = 1 + Math.min(1.5, n * 0.03)
  const q = { type, have: 0, at: S.max }
  if (type === 'kind') { q.kind = pick(area(i).prey); q.n = Math.round((8 + rnd() * 6) * more) }
  if (type === 'any') q.n = Math.round((25 + rnd() * 15) * more)
  if (type === 'spots') q.n = Math.round((7 + rnd() * 4) * more)
  if (type === 'sun') q.n = 3 + Math.floor(rnd() * 3)
  if (type === 'combo') q.n = 10 + Math.floor(rnd() * 8 + Math.min(10, n / 3))
  return q
}
const preyHome = k => { if (area(S.area).prey.includes(k)) return S.area; for (let i = S.max; i > 0; i--) if (area(i).prey.includes(k)) return i; return 0 }
export function questText(q) {
  return { kind: () => `${tr('Fang {0} × {1} ({2})', q.n, PREY[q.kind].name, area(preyHome(q.kind)).name)}`, any: () => `${tr('Fang {0} Tiere', q.n)}`, spots: () => `${tr('Plündere {0} Fundstellen', q.n)}`, sun: () => `${tr('Tank {0}-mal volle Kraft', q.n)}`, combo: () => `${tr('Schaff eine Fangserie von {0}', q.n)}` }[q.type]()
}
export function questEvent(type, arg) {
  for (const q of S.quests) {
    if (type === 'prey' && (q.type === 'any' || (q.type === 'kind' && q.kind === arg))) q.have++
    else if (type === q.type && type === 'combo') q.have = Math.max(q.have, arg)
    else if (type === q.type && (type === 'spots' || type === 'sun')) q.have++
  }
}
export const questReward = () => ({ glitter: 22 * glitTier(S.max) * D.ownGlit + D.glitPs * 60, food: 30 * foodTier(S.max) * D.ownFood + D.foodPs * 60, xp: xpNeed(S.lvl) * 0.12 })
export function claimQuest(i) {
  const q = S.quests[i]
  if (!q || q.have < q.n) return null
  const r = questReward(); S.glitter += r.glitter; S.food += r.food; S.questN++
  if (S.questN % 4 === 0) { r.scales = 1; S.scales++ }
  gainXp(r.xp / D.xp); S.quests[i] = newQuest()
  return r
}
export const achNeed = k => { const a = ACHIEV[k], t = S.ach[k] || 0; return Math.ceil(a.base * Math.pow(a.mul, t)) }
export const achGain = k => 1 + Math.floor((S.ach[k] || 0) / 2)
export function claimAch(k) { if (S.stats[k] < achNeed(k)) return 0; const g = achGain(k); S.scales += g; S.ach[k] = (S.ach[k] || 0) + 1; return g }
export function claimGoal() {
  const g = GOALS[S.goal]
  if (!g || S.stats[g.stat] < g.n) return null
  S.food += g.food || 0; S.glitter += g.glitter || 0; S.scales += g.scales || 0; S.goal++
  return g
}

// ---------- Expeditionen ----------
export const tripTime = i => TRIPS[i].min * 60 * (1 - sk('pfad') * 0.08)
export const tripSlots = () => 1 + (S.max >= 3 ? 1 : 0) + (S.max >= 6 ? 1 : 0)
export const freeScouts = () => S.liz.filter(l => l.job === 'spaeher' && !busy(l.id)).sort((a, b) => b.r - a.r)
export function startTrip(i) {
  const team = freeScouts().slice(0, 3)
  if (!team.length || S.trips.length >= tripSlots()) return false
  const d = tripTime(i); S.trips.push({ i, team: team.map(l => l.id), left: d, dur: d })
  return done('tripsSent')
}
export function claimTrip(idx) {
  const t = S.trips[idx]
  if (!t || t.left > 0) return null
  const T = TRIPS[t.i], sec = T.min * 60, k = D.scout * (0.7 + 0.3 * t.team.length)
  const r = {
    food: (sec * 0.35 * D.foodPs + 15 * T.min ** 0.7 * foodTier(S.max) * D.ownFood) * k,
    glitter: (sec * 0.5 * D.glitPs + 5 * T.min ** 0.7 * glitTier(S.max) * D.ownGlit) * k, scales: T.scale, finds: [],
  }
  for (let c = T.find; c > 0; c--) { const f = rollFind(Math.floor(rnd() * (S.max + 1)), Math.min(1, c)); if (f) r.finds.push(f) }
  S.food += r.food; S.glitter += r.glitter; S.scales += r.scales
  S.trips.splice(idx, 1); done('trips')
  return r
}

// ---------- Nester ----------
export const NEST_MAX = 6
export const nestCost = i => 14 * glitTier(i) * Math.pow(3.2, S.nests[i] || 0)
export function growNest(i) { if (!i || (S.nests[i] || 0) >= NEST_MAX || !pay('glitter', nestCost(i))) return false; S.nests[i] = (S.nests[i] || 0) + 1; return done() }

// ---------- Begleiter ----------
export const partySlots = () => S.stats.rescued ? (S.max > 0 || S.lvl >= 10 ? 2 : 1) : 0
// Punkte für Begleiter-Stufe 2, 3, 4, 5. Gespeichert als c.bond 0–4 (alte Stände: bis 5), angezeigt als Stufe 1–5
const BOND = [15, 70, 220, 600]
export const rank = l => Math.min(4, l.c?.bond || 0), palLv = l => rank(l) + 1
// Begleiterdaten hängen an der Eidechse und entstehen beim ersten Mitkommen
export const nameOf = l => l.c?.nick ? l.name + ' ' + l.c.nick : l.name
export function comp(l) { return l.c ||= { bp: 0, bond: 0, beat: {}, log: [], fear: pick(Object.keys(FOES).filter(k => k !== 'klappe')), fav: pick(area(S.area).prey) } }
// Begleiter wachsen automatisch mit der Heldin mit. Ihre eigene Stufe 1–5 gibt je +12 %, dazu kommt die Seltenheit
const love = l => 1 + rank(l) * 0.12
export const compHp = l => lifeAt(S.lvl) * 0.74 * love(l) * (1 + l.r * 0.08) * D.bund
export const compBite = l => D.bite * (0.22 + l.r * 0.037) * love(l) * D.bund
export function diary(l, t) { const c = comp(l); c.log.unshift({ t, d: Date.now() }); if (c.log.length > 14) c.log.pop() }
// Gibt true zurück, wenn der Begleiter eine Stufe aufsteigt
export function addBond(l, n) { const c = comp(l); c.bp += n; if (c.bond < 4 && c.bp >= BOND[c.bond]) { c.bond++; return true } return false }
export const bondPart = l => { const c = comp(l), a = BOND[c.bond - 1] || 0; return c.bond >= 4 ? 1 : Math.max(0, Math.min(1, (c.bp - a) / (BOND[c.bond] - a))) }
export function join(id) { const l = liz(id); if (!l || S.party.includes(id) || S.party.length >= partySlots() || busy(id)) return false; comp(l); S.party.push(id); derive(); return true }
export function leaveParty(id) { if (!S.party.includes(id)) return false; S.party = S.party.filter(x => x !== id); derive(); return true }

// ---------- Anführer und Kampfring ----------
export const CHAMP_WAIT = 12 * 60e3
export const champReady = i => !S.champT[i] || Date.now() - S.champT[i] > CHAMP_WAIT
export function beatChamp(i) { const first = !S.tro[i]; S.tro[i] = (S.tro[i] || 0) + 1; S.champT[i] = Date.now(); if (first) S.stats.champs++; const r = { glitter: 40 * glitTier(i) * D.ownGlit + D.glitPs * 60, scales: first ? 4 + Math.min(i, 9) : 1, first }; S.glitter += r.glitter; S.scales += r.scales; derive(); return r }
export const ringLv = n => Math.round(1 + n * 1.5)
export function ringReward(n) { const i = Math.floor(lvIdx(ringLv(n))), best = n > S.stats.ring, r = { glitter: (6 + n) * glitTier(Math.min(i, S.max)) * D.ownGlit * (best ? 1 : 0.35), scales: best && n % 3 === 0 ? 1 + Math.floor(n / 9) : 0 }; if (best) S.stats.ring = n; S.glitter += r.glitter; S.scales += r.scales; return r }

// ---------- Boss ----------
export function beatBoss(i) {
  S.stats.bosses++
  const first = i === S.max, r = { scales: first ? 5 + i * 2 : 1, glitter: 45 * glitTier(i) * D.ownGlit + D.glitPs * 90, first }
  S.scales += r.scales; S.glitter += r.glitter
  if (first) S.max++
  derive()
  return r
}

// ---------- Zeit ----------
// Gibt geschlüpfte Eidechsen zurück
export function tick(dt) {
  S.food += D.foodPs * dt; S.glitter += D.glitPs * dt; S.stats.time += dt
  for (const l of S.liz) l.age += dt * (l.trait === 'sonnig' ? 2 : 1)
  for (const t of S.trips) t.left = Math.max(0, t.left - dt)
  const born = []
  for (const e of S.eggs) { e.left -= dt; if (e.left <= 0) { born.push(makeLiz(e.r)); S.stats.hatched++ } }
  if (born.length) { S.eggs = S.eggs.filter(e => e.left > 0); derive() }
  return born
}
export function offline(sec) {
  const work = Math.min(sec, offlineCap()), f = S.food, g = S.glitter, time = S.stats.time
  const born = tick(work * 0.999)
  // Eier und Expeditionen laufen auch über die Vorratsgrenze hinaus
  const rest = sec - work
  if (rest > 0) { for (const t of S.trips) t.left = Math.max(0, t.left - rest); for (const e of S.eggs) e.left = Math.max(0.01, e.left - rest) }
  S.stats.time = time
  return { food: S.food - f, glitter: S.glitter - g, born, sec, work }
}

const UNITS = ['', 'k', tr('Mio'), tr('Mrd'), tr('Bio'), tr('Brd'), tr('Tri'), tr('Trd')]
export function fmt(n) {
  if (n < 10) return dec(Math.floor(n * 10) / 10)
  if (n < 1000) return Math.floor(n).toString()
  let e = Math.floor(Math.log10(n) / 3); let v = n / Math.pow(1000, e)
  if (v >= 999.5) { v /= 1000; e++ }
  const u = UNITS[e] || String.fromCharCode(97 + Math.floor((e - 8) / 26) % 26) + String.fromCharCode(97 + (e - 8) % 26)
  return dec(v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : v.toFixed(0)) + ' ' + u
}
export function dur(s) { s = Math.ceil(s); if (s < 60) return s + ' s'; if (s < 3600) return Math.floor(s / 60) + ' min' + (s < 600 && s % 60 ? ' ' + s % 60 + ' s' : ''); return Math.floor(s / 3600) + ' h ' + Math.floor(s % 3600 / 60) + ' min' }
export { JOBS }
