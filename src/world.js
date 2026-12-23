// Die Spielwelt: Jagd, Sonne, Gegner, Bosskampf und Zeichnen auf den Canvas
import { tr } from './i18n.js'
import * as G from './state.js'
import { area, rng, PREY, ENEMY, RARITY, GOALS } from './data.js'
import * as Land from './land.js'
import { wide } from './pc.js'
import * as V from './village.js'
import * as X from './explore.js'
import { Liz, HERO, look, lookOf, extra, wearing } from './lizard.js'
import * as Art from './art.js'
import { sfx } from './audio.js'
import * as Foes from './foes.js'
import * as Party from './party.js'
import * as Fx from './fx.js'
import * as Macht from './macht.js'
import * as Beute from './beute.js'
import * as Bau from './bau.js'
import * as Story from './story.js'
import * as Deko from './deko.js'
import { ground as paintGround } from './gelaende.js'
import { glow, schatten } from './farbe.js'
import { DAY, NIGHT, setDay } from './light.js'
const TAU = Math.PI * 2, R = Math.random, { M, CW, CH } = Land
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const ARENA = { x: 0, y: 0, rx: 186, ry: 245 }
const DRAGON = { base: '#e0643c', dark: '#5a1531', throat: '#ffb84a', pat: 0, eye: '#ffd34a', glow: '#ffb03c' }

export const w = { hero: null, heat: 60, tails: 1, hp: 60, calm: 9, poison: 0, web: 0, stop: 0, inv: 0, boost: 0, combo: 0, comboT: 0, sun: 0, tarn: 0, ruf: 0, cd: {}, t: 0, day: 60, look: 0, drag: 0, dk: 0, act: [], spots: [], cam: { x: 650, y: 850 }, joy: null, goal: null, fight: null, prey: [], floats: [], parts: [], drops: [], haz: [], enemies: [], foes: [], shots: [], rain: [], waves: [], slashes: [], pals: [], hidden: false, shake: 0, flash: 0, wind: { x: 0, y: 0, t: 6, on: 0 } }
export const on = { toast() {}, win() {}, lose() {}, level() {}, find() {}, enter() {}, modal() {}, near() {}, champ() {}, rescued() {}, ringEnd() {}, bauEnd() {}, scene() {}, use() {} }
let A, L, cur
export const here = () => cur

// ---------- Gebiete laden: das Gelände zeichnet ein Hintergrund-Prozess ----------
const chunks = new Map()
function ground(c) { if (!c.bmp) paintGround(c.i, b => { const k = chunks.get(c.i); if (k && !k.bmp) { k.bmp = b; k.fade = 0 } else b.close?.() }) }
export function chunk(i) { let c = chunks.get(i); if (!c) chunks.set(i, c = { ...Land.layout(i), A: area(i), bmp: null, live: 0, sunT: 38 }); return c }
const rectDist = (c, p) => Math.hypot(Math.max(c.ox - p.x, 0, p.x - c.ox - c.w), Math.max(c.oy - p.y, 0, p.y - c.oy - c.h))
const inC = (c, p, m = 60) => { p.x = clamp(p.x, c.ox + m, c.ox + c.w - m); p.y = clamp(p.y, c.oy + m, c.oy + c.h - m); return p }

function activate() {
  const h = w.hero, far = Math.max(420, (w.half || 0) + 60); let act = [] // auf breiten Bildschirmen sieht man weiter
  if (cur.cave1) act = [cur]
  else { const [gx, gy] = Land.grid(cur.i); for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const i = Land.indexOf(gx + dx, gy + dy); if (i < 0 || i > G.S.max + 1) continue; const c = chunk(i), d = rectDist(c, h); if (d < far + 200) ground(c); if (i <= G.S.max && d < far) act.push(c) } }
  for (const c of chunks.values()) { if (c.live && !act.includes(c)) { c.live = 0; for (const k of ['prey', 'spots', 'enemies', 'foes']) w[k] = w[k].filter(e => e.c !== c) } if (c.bmp && !act.includes(c) && (cur.cave1 || rectDist(c, h) > far + 480)) { c.bmp.close?.(); c.bmp = null } }
  w.act = act; L = { nest: cur.nest }; for (const k of ['suns', 'bushes', 'mounds', 'water', 'pads', 'digs']) L[k] = act.flatMap(c => c[k]); w.L = L
  for (const c of act) if (!c.live) { c.live = 1; if (c.cave1) continue; for (let k = 0; k < 20; k++) spawnPrey(null, null, c); for (let k = 0; k < 6; k++) spawnSpot(c); Foes.populate(c) }
}
function setArea(c) { G.S.area = c.i; cur = c; A = c.cave1 ? { ...area(c.i), feat: ['dark'] } : c.A; w.A = A; w.enemies = w.enemies.filter(e => e.c); w.enemyT = 14 + R() * 10; w.event = null; w.goal = null; activate(); syncPals() }
// Heldin an einen Ort setzen: Start, Tunnel, Höhle, Rückkehr
export function load(i, at, cave) {
  for (const c of chunks.values()) c.live = 0
  Object.assign(w, { prey: [], drops: [], haz: [], enemies: [], foes: [], shots: [], rain: [], waves: [], slashes: [], resc: null, poison: 0, web: 0, spots: [], fight: null, tailDrop: null, combo: 0, eventT: 45 + R() * 30, inv: 1.2, wipe: 1, look: 0, wind: { ...w.wind, k: 0, on: 0, t: 5 } })
  Beute.sweep(); Macht.clear(); if (!cave?.bau) w.bau = null
  const c = cave || chunk(i), p = at || { x: c.nest.x, y: c.nest.y + 70 }
  if (!w.hero) w.hero = new Liz(p.x, p.y, 1, HERO, 1.2); else w.hero.teleport(p.x, p.y)
  w.cam.x = p.x; w.cam.y = p.y; w.vx = w.vy = 0; w.joy = null; setArea(c); Party.gather()
}

const freePos = (c, far = 0) => { for (let k = 0; k < 40; k++) { const p = { x: c.ox + 70 + R() * (c.w - 140), y: c.oy + 70 + R() * (c.h - 140) }; if (dist(p, c.nest) > (c.i || c.cave1 ? 120 : 230) && (!far || !w.hero || dist(p, w.hero) > far)) return p } return { x: c.ox + 200, y: c.oy + 200 } }
export function spawnPrey(kind, pos, c = cur) {
  if (!kind) { kind = c.A.prey[Math.floor(R() * c.A.prey.length)]; if (!pos && isNight() && R() < 0.4) kind = R() < 0.5 ? 'gluehwurm' : 'motte' }
  let p = pos || freePos(c, 150)
  const ws = c.water.filter(b => b.big)
  if (!pos && kind === 'wasserlaeufer' && ws.length) { const b = ws[Math.floor(R() * ws.length)], a = R() * TAU, d = R() * b.r * 0.8; p = { x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d } }
  // Am Anfang bleibt Beute in Sichtweite
  else if (!pos && w.hero && c === cur && G.S.stats.prey < 40) { const a = R() * TAU, d = 130 + R() * 260; p = { x: w.hero.x + Math.cos(a) * d, y: w.hero.y + Math.sin(a) * d } }
  p = inC(c, { x: p.x, y: p.y }, 50)
  const hp = G.preyHp(c.i) * PREY[kind].w * (kind === 'gold' ? 0.4 : PREY[kind].rare ? 0.25 : 1), e = { kind, c, x: p.x, y: p.y, a: R() * TAU, ph: R() * 9, hp, maxHp: hp, t: 0, vx: 0, vy: 0, fear: 0 }
  w.prey.push(e); return e
}
function spawnSpot(c) { let p = freePos(c, 140); if (c === cur && G.S.stats.spots < 4) { const a = R() * TAU; p = inC(c, { x: w.hero.x + Math.cos(a) * 230, y: w.hero.y + Math.sin(a) * 230 }) } w.spots.push({ ...p, c, p: 0, ph: R() * 9 }) }
export const isNight = () => w.day > NIGHT
// Wer ist zu sehen? Daheim das ganze Dorf, in anderen Nestern ein paar Siedler, bei Ruf und Bosskampf die Besten.
export function syncPals() {
  Party.sync()
  const S = G.S, home = cur.i === 0 && !cur.cave1, crowd = w.fight || w.ruf > 0, lv = S.nests[cur.i] || 0, out = new Set(S.trips.flatMap(t => t.team))
  let list = [...S.liz, ...S.frd].sort((a, b) => !!b.fix - !!a.fix || b.r - a.r).filter(l => !out.has(l.id) && !S.party.includes(l.id)); const n = cur.ring ? 14 : cur.bau && w.ruf <= 0 ? 0 : crowd ? 9 : home ? 14 : cur.cave1 || !lv ? 0 : Math.min(9, 1 + lv * 2)
  if (!home && !crowd && list.length) { const k = cur.i * 3 % list.length; list = list.slice(k).concat(list.slice(0, k)) }
  const O = crowd ? w.hero : cur.nest, old = w.pals
  w.pals = list.slice(0, n).map(l => {
    let z = old.find(p => p.id === l.id && !p.leave); const a = R() * TAU, d = 50 + R() * 80, x = O.x + Math.cos(a) * d, y = O.y + 30 + Math.sin(a) * d
    if (!z || z.r !== l.r) { z = new Liz(x, y, 0.62 + l.r * 0.035, lookOf(l), a); z.o = extra(l); if (l.tail !== undefined) z.tail = l.tail; z.id = l.id; z.r = l.r; z.todo = [] } else if (dist(z, O) > 900) { z.teleport(x, y); z.todo = [] }
    z.job = l.job; z.tt = R() * 3; if (cur.ring) { const i = list.indexOf(l), q = i * 0.62 - 2.6; z.teleport(cur.ox + 280 + Math.cos(q) * 268, cur.oy + 350 + Math.sin(q) * 335); z.a = q + Math.PI; z.fan = 1 } else z.fan = 0; return z
  })
  // Späher auf dem Weg zur Expedition sieht man noch davonziehen
  if (home && !crowd) for (const p of old) if (out.has(p.id) && dist(p, O) < 700) { p.leave ||= 4; p.todo = []; w.pals.push(p) }
}

export function float(x, y, txt, col = '#fff', big = 0) { if (w.floats.length > 26) w.floats.shift(); w.floats.push({ x: x + (R() - 0.5) * 12, y, txt, col, t: 0, big }) }
export function burst(x, y, col, n = 8, sp = 90) { for (let i = 0; i < n && w.parts.length < 160; i++) { const a = R() * TAU, v = sp * (0.4 + R()); w.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: 0.35 + R() * 0.35, col, r: 1.5 + R() * 2.5 }) } }
export const vibrate = n => { try { navigator.vibrate?.(n) } catch {} }

// ---------- Fähigkeiten ----------
export const cooldown = (id, lv) => ({ drache: 75, sprint: 5 - lv * 0.4, zunge: 9 - lv * 0.8, tarn: 28 - lv * 2, wirbel: 11 - lv, ruf: 50 - lv * 4 })[id]
export const rufTime = lv => 7 + lv * 2, tarnTime = lv => 4 + lv, lashReach = lv => (125 + lv * 18) * (G.dir('zunge') === 'peitsche' ? 1.45 : 1)
export function cast(id) {
  const lv = id === 'drache' ? +(G.runes() >= 7) : G.sk(id); if (!lv || w.cd[id] > 0) return false
  const h = w.hero
  if (id === 'sprint') { w.dash = (0.24 + lv * 0.03) * (G.dir('sprint') === 'weit' ? 1.45 : 1); w.dashA = w.joy?.m > 0.1 ? Math.atan2(w.joy.y, w.joy.x) : h.a; w.inv = Math.max(w.inv, w.dash + 0.15); sfx('dash'); burst(h.x, h.y, '#fff7cf', 8) }
  if (id === 'zunge') {
    const r = lashReach(lv); w.lash = { t: 0.28, r, a: h.a }; sfx('dash')
    for (const e of [...w.prey]) { const d = dist(e, h), da = Math.atan2(e.y - h.y, e.x - h.x) - h.a; if (d < r && Math.cos(da) > 0.5) { hitPrey(e, 2 + lv); if (G.leg('frosch') && !e.dead) Macht.pull(e, 22) } }
    for (const e of w.foes) { const d = dist(e, h), da = Math.atan2(e.y - h.y, e.x - h.x) - h.a; if (!e.dead && d < r + e.r && Math.cos(da) > 0.4) { Foes.hit(e, heroBite() * (1.2 + lv * 0.45), h, { sure: 1 }); if (G.dir('zunge') === 'gift') Macht.poison(e, lv); if (G.leg('frosch')) { Macht.pull(e, 34 + e.r); Foes.stun(e, 0.7) } } }
    if (w.fight && dist(h, { x: w.fight.x, y: w.fight.y + 60 }) < r) hitBoss(1 + lv * 0.4)
  }
  if (id === 'wirbel') { const beben = G.dir('wirbel') === 'beben', r = (92 + lv * 5) * (beben ? 1.5 : 1); w.spin = 0.34; if (G.dir('wirbel') === 'wind') { w.whirl = 1.8; w.whT = 0.3 } if (G.leg('klette')) for (const e of w.foes) if (!e.dead && dist(e, h) < r + 90) Macht.pull(e, 40 + e.r); w.inv = Math.max(w.inv, 0.4); w.waves.push({ x: h.x, y: h.y, r: 14, to: r, t: 0, col: '#ffe27a' }); sfx('slam'); w.shake = 6; dust(h.x, h.y, 12); for (const e of w.foes) if (!e.dead && dist(e, h) < r + e.r) { Foes.hit(e, heroBite() * (0.9 + lv * 0.35), h, { sure: 1 }); if (beben || e.st === 'wind' || e.st === 'fight') Foes.stun(e, 0.9 + lv * 0.12 + (beben ? 1 : 0)) } for (const e of [...w.prey]) if (dist(e, h) < r) hitPrey(e, 1.5); if (w.fight && dist(h, { x: w.fight.x, y: w.fight.y + 60 }) < r) hitBoss(1.2 + lv * 0.4) }
  if (id === 'drache') { w.drag = 14; w.shake = 10; sfx('win'); burst(h.x, h.y, '#ff8a2a', 40, 260); float(h.x, h.y - 40, tr('Drachengestalt!'), '#ffb03c', 1) }
  if (id === 'tarn') { w.tarn = tarnTime(lv); sfx('sun') }
  if (id === 'ruf') { w.ruf = rufTime(lv); sfx('call'); if (G.dir('ruf') === 'schutz') heal(0.25); syncPals(); for (const [i, p] of w.pals.entries()) p.teleport(h.x + Math.cos(i * 0.7) * 60, h.y + Math.sin(i * 0.7) * 60) }
  const cdr = cooldown(id, lv) * (id === 'drache' ? 1 : G.D.cd) * (id === 'sprint' && G.dir('sprint') === 'weit' ? 0.85 : 1)
  w.cd[id] = w['cdm_' + id] = cdr; return true
}

// ---------- Treffer ----------
export const heroBite = () => G.D.bite * (w.sun > 0 ? 1.25 : 1) * (w.drag > 0 ? 3 : 1)
export function slash(x, y, a, col) { if (w.slashes.length < 14) w.slashes.push({ x, y, a, col, t: 0 }) }
export function dust(x, y, n = 3) { for (let i = 0; i < n && w.parts.length < 170; i++) { const a = R() * TAU, v = 20 + R() * 60; w.parts.push({ x: x + (R() - 0.5) * 12, y: y + 5, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 12, t: 0, l: 0.4 + R() * 0.4, col: 'rgba(226,208,164,.55)', r: 3 + R() * 5 }) } }
export const spinBoss = k => { if (w.fight && dist(w.hero, { x: w.fight.x, y: w.fight.y + 60 }) < 110) hitBoss(k) }
export function hitPrey(e, mul = 1, by) {
  if (e.dead) return
  e.hp -= G.D.bite * mul * (w.sun > 0 ? 1.25 : 1) * (w.drag > 0 ? 3 : 1); e.fear = 1.2
  if (e.hp > 0) { if (!by) sfx('bite'); burst(e.x, e.y, '#fff', 3, 60); return }
  e.dead = 1; const i = w.prey.indexOf(e); if (i >= 0) w.prey.splice(i, 1)
  if (!by) { w.combo++; w.comboT = G.D.comboTime; if (w.combo > G.S.stats.combo) G.S.stats.combo = w.combo; G.questEvent('combo', w.combo); sfx('eat', Math.min(12, w.combo - 1)); vibrate(8) }
  if (cur.cave1) X.cavePrey(); X.ev('catch', e.kind)
  const m = (1 + Math.min(40, w.combo) * G.D.comboVal) * (w.sun > 0 ? 2 : 1) * (by ? 0.6 : 1), v = G.eatValue(e.kind, m, e.c.i)
  G.S.food += v.food; G.S.stats.prey++; G.questEvent('prey', e.kind); xp(v.xp)
  float(e.x, e.y - 14, '+' + G.fmt(v.food), w.sun > 0 ? '#ffe27a' : '#eaffd0'); burst(e.x, e.y, PREY[e.kind].c, 7)
  if (e.kind === 'gold') { for (let k = 0; k < 10; k++) drop(e.x, e.y, 1); on.toast(tr('Goldkäfer erwischt!'), 'gold'); sfx('win') }
  if (PREY[e.kind].rare) { for (let k = 0; k < 6; k++) drop(e.x, e.y, 1); G.S.scales++; on.toast(`${tr('Seltener Fang: {0}! +1 Schuppe', PREY[e.kind].name)}`, 'gold'); sfx('win') }
}
export function xp(x) { const up = G.gainXp(x); if (up) { sfx('level'); burst(w.hero.x, w.hero.y, '#ffe27a', 24, 170); float(w.hero.x, w.hero.y - 34, tr('Stufe') + ' ' + G.S.lvl + '!', '#ffe27a', 1); w.waves.push({ x: w.hero.x, y: w.hero.y, r: 10, to: 130, t: 0, col: '#ffe27a' }); w.hp = G.D.hp; on.level(up) } }
export function drop(x, y, k = 0.35, ar) { const a = R() * TAU, v = 60 + R() * 110; w.drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, v: G.spotValue(ar) * k }) }
function hitFoe(e, mul = 1) {
  const v = heroBite() * mul; e.hp -= v; e.hurt = 0.2; sfx('chomp'); slash(e.x, e.y, w.hero.a, '#fff'); float(e.x, e.y - 34, G.fmt(v), '#ffe27a')
  if (e.hp <= 0) { for (let k = 0; k < 7; k++) drop(e.x, e.y, 0.6); const x = G.foeXp(e.L, 45); xp(x); float(e.x, e.y - 54, `${tr('+{0} Erfahrung', G.fmt(x * G.D.xp))}`, '#9be8ff', 1); G.S.stats.foes++; on.toast(e.name + ' ' + tr('in die Flucht geschlagen!'), 'good'); sfx('win'); burst(e.x, e.y, e.col, 26, 190); e.st = 'leave'; e.t = 1.2; e.n = 0; e.beat = 1; X.ev('foe', A.enemy) }
}
function hitBoss(mul) {
  const b = w.fight; if (!b || b.hp <= 0) return
  const dmg = G.D.bite * G.D.bossMul * mul * (w.sun > 0 ? 1.25 : 1) * (w.drag > 0 ? 2.2 : 1) * (b.st === 'tired' ? 1 : w.drag > 0 ? 0.4 : 0.15) * (b.weak > 0 ? 1.5 : 1); b.hp -= dmg
  if (b.st === 'tired') { b.hurt = 0.25; w.shake = 3; sfx('chomp'); w.stop = 0.03 } slash(w.hero.x + Math.cos(w.hero.a) * 16, w.hero.y + Math.sin(w.hero.a) * 16, w.hero.a, b.st === 'tired' ? '#ffe27a' : '#b9c4c0'); burst(w.hero.x, w.hero.y - 14, '#fff', 4); float(w.hero.x, w.hero.y - 30, G.fmt(dmg), b.st === 'tired' ? '#ffe27a' : '#b9c4c0')
  if (b.hp <= 0) { b.hp = 0; b.st = 'dead'; b.t = 1.6; w.haz = []; sfx('win'); w.shake = 14; vibrate([40, 40, 90]) }
}
// Schaden an der Heldin. Gibt true zurück, wenn er sitzt.
export function harm(dmg, who) {
  if (w.inv > 0 || w.drag > 0 || (w.fight && w.fight.st === 'dead')) return false
  const h = w.hero; dmg *= G.D.armor * (w.ruf > 0 && G.dir('ruf') === 'schutz' ? 0.6 : 1) * (0.9 + R() * 0.2); w.hp -= dmg; w.calm = 0; w.inv = 0.75; w.combo = 0; sfx('hit'); w.shake = 9; w.flash = Math.min(0.4, 0.14 + dmg / G.D.hp * 0.6); w.stop = 0.05; vibrate(45); float(h.x, h.y - 28, '-' + G.fmt(dmg), '#ff8a7a', 1); burst(h.x, h.y, '#ff8a7a', 7, 120); h.mood = 'angst'; h.moodT = 0.8
  if (w.hp <= 0) down(who); return true
}
// Kleiner Biss aus der Horde: ohne Schonzeit, dafür schwach
export function nip(dmg, who) { if (w.inv > 0 || w.drag > 0) return false; const h = w.hero; w.hp -= dmg * G.D.armor * (w.ruf > 0 && G.dir('ruf') === 'schutz' ? 0.6 : 1); w.calm = 0; w.flash = Math.max(w.flash, 0.1); if (R() < 0.5) float(h.x, h.y - 24, '-' + G.fmt(dmg), '#ff9a8a'); if (w.hp <= 0) down(who); return true }
export function sap(dmg) { if (w.drag > 0) return; w.hp = Math.max(1, w.hp - dmg); w.calm = 0; float(w.hero.x, w.hero.y - 24, '-' + G.fmt(dmg), '#b9e04a') }
export function heal(k) { const v = Math.min(G.D.hp - w.hp, G.D.hp * k); if (v > 0) { w.hp += v; float(w.hero.x, w.hero.y - 28, '+' + G.fmt(v), '#9be37e', 1) } }
function down() {
  const h = w.hero; sfx('hit'); w.shake = 12
  if (w.tails >= 1) {
    w.tails -= 1; w.hp = G.D.hp * 0.45; w.inv = 2.2; w.boost = 2.4; G.S.stats.tails++
    const t = h.p[13]; w.tailDrop = { x: t.x, y: t.y, t: 0, a: h.dir(13), c: h.look }; Macht.tailBoom(t.x, t.y); float(h.x, h.y - 40, tr('Schwanz ab!'), '#ffb3a8', 1)
    if (G.S.stats.tails === 1) on.toast(tr('Dein Schwanz hat dich gerettet und lenkt den Gegner ab. Er wächst wieder nach!'), 'good')
  } else if (w.fight) { const b = w.fight; endFight(); on.lose(b) } else if (w.ring) Foes.leaveRing(1)
  else if (w.bau) Bau.end(1)
  else { let n = cur.i; while (n > 0 && !G.S.nests[n]) n--; load(n); w.inv = 3; w.heat = Math.max(w.heat, 50); w.tails = Math.max(w.tails, 0.5); w.hp = G.D.hp * 0.6; Party.healAll(0.6); on.toast(tr('Gerade noch in die Ritze geschlüpft! Verloren hast du nichts.'), '') }
}
const bossHurt = () => harm(G.lifeAt(G.topLv(w.fight.i)) * 0.33)
// Begleiter und Volk beissen den Boss
export function palHit(dmg, p) { const b = w.fight; if (!b || b.hp <= 0 || b.st === 'dead') return; dmg *= b.weak > 0 ? 1.5 : 1; b.hp -= dmg; b.hurt = Math.max(b.hurt, 0.12); slash(p.x + Math.cos(p.a) * 12, p.y + Math.sin(p.a) * 12, p.a, '#b6f29a'); float(p.x, p.y - 12, G.fmt(dmg), '#b6f29a'); if (b.hp <= 0) { b.hp = 1; b.st = 'tired'; hitBoss(1) } }
// Bleibt in Arena, Ring und Höhle innerhalb der Wände
export function confine(p) { const F = w.fight, kx = F ? ARENA.rx : cur.w * 0.44, ky = F ? ARENA.ry : cur.h * 0.44, mx = F ? ARENA.x : cur.ox + cur.w / 2, my = F ? ARENA.y : cur.oy + cur.h / 2, q = Math.hypot((p.x - mx) / kx, (p.y - my) / ky); if (q > 1) p.teleport(mx + (p.x - mx) / q, my + (p.y - my) / q) }

// ---------- Bosskampf ----------
export function startFight() {
  const i = cur.i; Object.assign(ARENA, Land.arenaPos(i)); w.haz = []; w.enemies = []; w.shots = []; w.rain = []
  w.fight = { def: area(i).boss, i, hp: G.bossHp(i), max: G.bossHp(i), x: ARENA.x, y: ARENA.y - 118, st: 'enter', t: 1.6, n: 0, open: 0, hurt: 0 }
  w.tails = G.D.tails; w.hp = G.D.hp; w.poison = 0; Party.healAll(1); w.heat = 80; w.goal = null; w.joy = null; w.hero.teleport(ARENA.x, ARENA.y + 170); w.hero.a = -Math.PI / 2; w.inv = 1.5; w.event = null; w.look = 0; syncPals()
  Party.gather(); for (const [j, p] of w.pals.entries()) p.teleport(ARENA.x - 150 + j * 37, ARENA.y + 205 + j % 2 * 20)
}
export function endFight() { w.fight = null; w.haz = []; w.hero.teleport(ARENA.x, ARENA.y + 60); w.inv = 3; w.tails = clamp(w.tails, 1, G.D.tails); w.hp = G.D.hp; w.pals = []; activate(); syncPals(); Party.healAll(1) }
// Nach dem Sieg weicht die Hecke
export function openWay(i) { const d = Land.dirTo(i, i + 1); w.opening = { i, d, t: 0 }; activate(); const g = Land.guardPos(i); w.mark = { ...Land.sideMid(i, d, -140), to: i + 1 }; for (let k = 0; k < 40; k++) burst(g.x + (R() - 0.5) * 500, g.y + (R() - 0.5) * 60, ['#376a3d', '#f0b7cf', '#5fae48'][k % 3], 2, 160) }
const haz = o => w.haz.push({ t: 0, ...o })
function pattern(b) {
  const h = w.hero, mad = b.hp < b.max * 0.45 ? 1 : 0, f = Math.max(0.68, 1.12 - b.i * 0.045) * (mad ? 0.88 : 1)
  const near = () => { const q = Party.list.find(p => p.bait > 0); if (q) return { x: q.x, y: q.y }; return ({ x: clamp(h.x + (w.vx || 0) * 0.35, ARENA.x - 180, ARENA.x + 180), y: clamp(h.y + (w.vy || 0) * 0.35, ARENA.y - 60, ARENA.y + 235) }) }
  const peck = (n, gap) => { for (let k = 0; k < n; k++) haz({ k: 'c', r: 52, delay: k * gap, warn: f, aim: near }); return n * gap + f }
  const rain = n => { for (let k = 0; k < n; k++) haz({ k: 'c', r: 42, delay: R() * 0.7, warn: f + 0.25, x: ARENA.x - 165 + R() * 330, y: ARENA.y - 20 + R() * 255 }); return f + 1.1 }
  const lane = (n, gap, dir) => { for (let k = 0; k < n; k++) haz({ k: 'l', v: dir ?? k % 2, r: 38, delay: k * gap, warn: f + 0.1, aim: near }); return n * gap + f + 0.1 }
  const ring = n => { for (let k = 0; k < n; k++) haz({ k: 'r', delay: k * 1.15, warn: 0.5, x: b.x, y: b.y + 40, gap: Math.PI / 2 + (R() - 0.5) * 1.5, R: 50, sp: 190 + b.i * 6 }); return n * 1.15 + 1.9 }
  const S = { bird: [() => peck(3 + mad, 0.6), () => rain(4 + mad * 2)], cat: [() => lane(2 + mad, 0.75), () => peck(3 + mad, 0.5)], rat: [() => rain(7 + mad * 3), () => lane(2 + mad, 0.7, 1)], heron: [() => lane(3 + mad, 0.55, 1), () => ring(1 + mad)], plant: [() => rain(8 + mad * 3), () => ring(2 + mad)], falcon: [() => peck(4 + mad * 2, 0.42), () => lane(3 + mad, 0.5)], dragon: [() => ring(2 + mad), () => rain(9 + mad * 3), () => lane(3 + mad, 0.5), () => peck(4 + mad, 0.42)] }[b.def.kind]
  b.n++; return S[b.n % S.length]()
}
// Kampfkraft des Volks in Bissen der Heldin pro Sekunde
export const packPower = () => { const p = G.D.pack * 0.09; return p / (1 + p * 0.5) }
// Jede Eidechse beisst einzeln und sichtbar. Beim Ruf greifen sie auch an, während der Boss wach ist.
function palsBite(b, dt) {
  for (const p of w.pals) {
    if (b.st === 'dead') return
    p.bt = (p.bt ?? R() * 0.7) - dt
    if (p.bt > 0 || Math.hypot(p.x - b.x, p.y - b.y) > 160) continue
    p.bt = 0.7; p.bite = 1
    const dmg = G.D.bite * G.D.bossMul * packPower() * 0.7 / w.pals.length * (w.ruf > 0 ? 1.6 : 1)
    palHit(dmg, p)
  }
}
function updFight(dt) {
  const b = w.fight, h = w.hero; b.t -= dt; b.weak = Math.max(0, (b.weak || 0) - dt); b.hurt = Math.max(0, b.hurt - dt); b.open += ((b.st === 'attack' ? 0.5 + Math.sin(w.t * 9) * 0.5 : 0) - b.open) * dt * 9
  if (b.st === 'dead') { b.y -= dt * 60; if (R() < dt * 30) burst(b.x + (R() - 0.5) * 150, b.y + (R() - 0.5) * 120, '#ffe27a', 4, 140); if (b.t <= 0) { const r = G.beatBoss(b.i); r.xp = G.foeXp(G.topLv(b.i), r.first ? 420 : 200) * G.D.xp; xp(r.xp / G.D.xp); endFight(); if (r.first) openWay(b.i); on.win(b, r) } return }
  if (b.st !== 'tired') b.x += (ARENA.x + Math.sin(w.t * 0.8) * 70 - b.x) * dt * 1.6
  if (b.t <= 0) { if (b.st === 'attack') { b.st = 'tired'; b.t = 3.6; if (b.n === 1) on.toast(tr('Jetzt ist der Boss müde. Zubeissen!'), 'good') } else if (b.st === 'tired' || b.st === 'enter') { b.st = 'idle'; b.t = 0.7 } else { b.st = 'attack'; b.t = pattern(b) + 0.15 } }
  const near = Math.hypot((h.x - b.x) * 0.8, h.y - b.y - 60)
  if (near < 66) { if (w.biteT <= 0) { hitBoss(1); h.bite = 1; w.biteT = 0.38 } }
  // Kopf ist fest: Heldin wird weggeschoben
  const dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx / 1.15, dy); if (d < 76) h.teleport(b.x + dx / d * 76.5, b.y + Math.max(20, dy) / d * 76.5)
  if (b.st === 'tired' || w.ruf > 0) palsBite(b, dt)
}
function updHaz(dt) {
  const h = w.hero
  for (const z of w.haz) {
    if (z.delay > 0) { z.delay -= dt; continue }
    if (z.aim) { const p = z.aim(); z.x = p.x; z.y = p.y; z.aim = null }
    if (!z.t) sfx('tap'); z.t += dt
    if (z.k === 'r') { if (z.t > z.warn) { z.R += z.sp * dt; const d = Math.hypot(h.x - z.x, h.y - z.y), a = Math.atan2(h.y - z.y, h.x - z.x); if (Math.abs(d - z.R) < 11 && Math.abs(Math.atan2(Math.sin(a - z.gap), Math.cos(a - z.gap))) > 0.42) bossHurt(); if (z.R > 640) z.done = 1 } continue }
    if (z.t >= z.warn && !z.hit) { z.hit = 1; sfx('slam'); w.shake = Math.max(w.shake, 5); const inside = z.k === 'c' ? dist(h, z) < z.r + 3 : Math.abs(z.v ? h.x - z.x : h.y - z.y) < z.r; if (inside) bossHurt(); if (z.k === 'c') burst(z.x, z.y, '#e9dcb8', 10, 130) }
    if (z.t > z.warn + 0.28) z.done = 1
  }
  w.haz = w.haz.filter(z => !z.done)
}

// ---------- Gegner in der Wildnis ----------
export function minka() { const h = w.hero, L = w.bau?.Lv || Math.max(G.S.lvl, G.lvRange(cur.i)[1]); w.catT = 260 + R() * 200; w.enemies.push({ type: 'paw', name: tr('Minka'), st: 'stalk', t: 3.2, x: h.x + 260, y: h.y - 420, n: 4, col: '#2b2733', c: cur, L, hp: 1, maxHp: 1, minka: 1, ph: 0 }); sfx('warn'); if (!cur.bau) on.toast(tr('Minka, die Nachtkatze! Niemand besiegt sie. Versteck dich im Busch oder in der Ritze, oder weich den Pfoten aus.'), 'bad') }
function updFoes(dt) {
  const h = w.hero, unseen = w.hidden || w.tarn > 0 || w.safe || w.drag > 0 || w.look > 0 || (cur.i === 0 && dist(h, cur.nest) < 300), E = ENEMY[A.enemy], S = G.S
  const calm = (S.area === 0 && S.stats.foes < 6) || Foes.engaged().length > 0; if (cur.cave1 && !cur.bau) return
  // Minka, die Nachtkatze: niemand besiegt sie. Verstecken, ablenken oder ausweichen
  if (!cur.bau && S.max > 0 && S.lvl >= 10 && isNight()) { w.catT = (w.catT ?? 25 + R() * 50) - (calm || unseen ? 0 : dt); if (w.catT <= 0 && !w.enemies.length) minka() }
  if (!cur.bau && (E.type === 'swoop' || E.type === 'paw')) {
    w.enemyT -= calm ? 0 : dt
    if (w.enemyT <= 0 && !w.enemies.some(e => !e.c) && !unseen) { w.enemies.push({ ...E, st: 'stalk', t: E.type === 'paw' ? 1 : 2.4, x: h.x + 300, y: h.y - 350, n: E.hits, col: E.c, c: null, L: Math.round((G.lvRange(cur.i)[0] + G.lvRange(cur.i)[1]) / 2), hp: G.biteAt((G.lvRange(cur.i)[0] + G.lvRange(cur.i)[1]) / 2) * 7, maxHp: G.biteAt((G.lvRange(cur.i)[0] + G.lvRange(cur.i)[1]) / 2) * 7 }); sfx('warn'); if (!S.seen[A.enemy]) { S.seen[A.enemy] = 1; on.toast(E.type === 'paw' ? tr('Der Kater! Weich den Kreisen aus oder versteck dich im Busch.') : `${tr('{0}! Lauf aus dem roten Kreis und beiss zu, solange der Vogel am Boden ist.', E.name)}`, 'bad') } }
  }
  for (const e of w.enemies) {
    e.t -= dt; e.hurt = Math.max(0, (e.hurt || 0) - dt); const d = dist(e, h)
    if (e.type === 'swoop' || e.type === 'paw') {
      if (e.st === 'stalk') { const k = Math.min(1, dt * 1.9); e.x += (h.x - e.x) * k; e.y += (h.y - e.y) * k; if (unseen && e.t < 1 && (!cur.bau || e.n < 4)) { e.st = 'leave'; e.t = 1.2; if (e.minka) escaped(); else { float(h.x, h.y - 30, tr('Entwischt!'), '#d8ff9a'); X.ev('foe', A.enemy) } } else if (e.t <= 0) { e.st = 'aim'; e.t = e.w = e.type === 'paw' ? 0.85 : 0.8; e.x = h.x + (w.vx || 0) * 0.4; e.y = h.y + (w.vy || 0) * 0.4; sfx('warn') } }
      else if (e.st === 'aim' && e.t <= 0) { e.st = 'down'; e.t = e.type === 'paw' ? 0.8 : 1.15; sfx('slam'); w.shake = 6; burst(e.x, e.y, '#e9dcb8', 9, 120); if (d < 54 && !unseen) { harm(G.lifeAt(e.L) * 0.24, e.name) } else if (d < 150) { float(h.x, h.y - 30, tr('Ausgewichen!'), '#d8ff9a'); X.ev('foe', A.enemy); xp(2 * G.xpTier(S.area)) } }
      else if (e.st === 'down' && e.t > 0) { if (d < 62 && w.biteT <= 0) { h.bite = 1; w.biteT = 0.36; if (e.minka) { sfx('tock'); float(e.x, e.y - 40, tr('Zwecklos!'), '#cfd8d4') } else hitFoe(e) } }
      else if (e.st === 'down' && e.t <= 0) { if (--e.n > 0 && (!unseen || (cur.bau && e.n > 3))) { e.st = 'stalk'; e.t = 0.55 } else { e.st = 'leave'; e.t = 1.2; if (e.minka) escaped() } }
      else if (e.st === 'leave') { e.y -= dt * 420; if (e.t <= 0) { e.dead = 1; w.enemyT = 24 + R() * 22 } }
      continue
    }
  }
  w.enemies = w.enemies.filter(e => !e.dead)
}

function escaped() { const S = G.S, h = w.hero, first = !S.stats.katze; S.stats.katze++; xp(G.foeXp(S.lvl, 60)); for (let k = 0; k < 9; k++) drop(h.x, h.y, 1); if (first) S.scales += 3; on.toast(first ? tr('Minka zieht ab. Das überlebt nicht jeder! +3 Schuppen') : tr('Minka zieht ab. Du bist ihr wieder entwischt!'), 'gold'); sfx('win') }
function updEvent(dt) {
  if (cur.cave1) return
  if (w.event) { const v = w.event; v.t -= dt; if (v.id === 'magpie') { v.x += dt * 210; v.y += Math.sin(w.t * 2) * 30 * dt; v.d -= dt; if (v.d <= 0 && v.x > cur.ox + 60 && v.x < cur.ox + cur.w - 60) { v.d = 0.35; drop(v.x, v.y, 0.7) } } if (v.t <= 0) w.event = null; return }
  w.eventT -= G.S.stats.prey > 15 ? dt : 0; if (w.eventT > 0) return
  w.eventT = 65 + R() * 45; const id = ['ants', 'gold', 'magpie', 'rain', 'swarm'][Math.floor(R() * 5)], h = w.hero, a = R() * TAU, at = r => inC(cur, { x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r }, 70)
  w.event = { id, t: { rain: 22, magpie: 9 }[id] || 12 }
  if (id === 'ants') { const p = at(170); for (let i = 0; i < 16; i++) spawnPrey('ameise', { x: p.x + i * 13, y: p.y + Math.sin(i * 0.7) * 16 }); on.toast(tr('Ameisenstrasse! Perfekt für eine Fangserie.'), 'good') }
  if (id === 'gold') { spawnPrey('gold', at(190)); on.toast(tr('Ein Goldkäfer! Schnell hinterher!'), 'gold') }
  if (id === 'magpie') { Object.assign(w.event, { x: h.x - 700, y: h.y - 60, d: 0 }); on.toast(tr('Die Elster verliert ihre Beute. Sammle das Glitzer ein!'), 'gold') }
  if (id === 'rain') { for (let i = 0; i < 9; i++) { const q = R() * TAU, r = 90 + R() * 210; spawnPrey('wurm', { x: h.x + Math.cos(q) * r, y: h.y + Math.sin(q) * r }) } if (R() < 0.4) spawnPrey('regenschnecke', at(240)); on.toast(tr('Sommerregen! Die Würmer kommen heraus.'), 'good') }
  if (id === 'swarm') { const p = at(150); for (let i = 0; i < 12; i++) spawnPrey('fliege', { x: p.x + (R() - 0.5) * 130, y: p.y + (R() - 0.5) * 130 }); on.toast(tr('Ein Fliegenschwarm!'), 'good') }
}

// ---------- Hauptschritt ----------
export function update(dt) {
  const { hero: h } = w, D = G.D, S = G.S; if (w.stop > 0) { w.stop -= dt; dt *= 0.12 } w.t += dt; w.day = (w.day + dt) % DAY; setDay(w.day)
  for (const k in w.cd) w.cd[k] = Math.max(0, w.cd[k] - dt)
  for (const k of ['inv', 'boost', 'sun', 'tarn', 'ruf', 'flash', 'biteT', 'look', 'drag', 'wipe', 'web', 'spin']) w[k] = Math.max(0, (w[k] || 0) - dt)
  w.shake = Math.max(0, w.shake - dt * 30)
  if (w.comboT > 0) { w.comboT -= dt; if (w.comboT <= 0) w.combo = 0 }
  if (w.tails < D.tails && !w.fight && !w.ring) w.tails = Math.min(D.tails, w.tails + dt / D.regrow)
  h.tail = clamp(w.tails, 0, 1); if (h.moodT > 0) { h.moodT -= dt; if (h.moodT <= 0) h.mood = null }
  if (w.rufOn && w.ruf <= 0) { w.rufOn = 0; if (!w.fight) syncPals() } if (w.ruf > 0) w.rufOn = 1
  const F = w.fight, feat = f => !F && A.feat.includes(f), hot = feat('hot'), rain = w.event?.id === 'rain'

  // Gelände
  const onPad = L.pads.some(p => dist(p, h) < p.r + 6), wet = !F && !onPad && L.water.some(b => dist(b, h) < b.r - 4)
  w.hidden = !F && L.bushes.some(b => dist(b, h) < b.r * 0.85); w.safe = !F && dist(h, { x: L.nest.x, y: L.nest.y + 8 }) < 52
  const sunny = !F && !rain && !isNight() ? L.suns.find(s => s.k > 0.5 && dist(s, h) < 66) : null
  w.sunny = !!sunny; w.calm += dt; if (w.hp > D.hp) w.hp = D.hp
  if (!F && !w.ring && !w.bau && w.hp < D.hp && !(w.poison > 0)) w.hp = Math.min(D.hp, w.hp + D.hp * dt * (w.safe ? 0.2 : w.calm < 4 ? 0 : sunny ? 0.09 : 0.035))
  const warmStone = !F && !sunny && L.suns.some(s => dist(s, h) < 62)

  // Wärme. Im Gewächshaus ist alles umgekehrt.
  let dh = -(0.75 + (h.v > 30 ? 0.65 : 0)) * D.heatLoss * (isNight() ? 1.25 : 1)
  if (F) dh = 0
  if (hot) { dh = 1.3 * D.heatLoss; if (wet || w.safe) dh = -24 } else { if (wet && !D.water) dh -= 5; if (sunny) dh = 21; else if (warmStone && isNight()) dh = 9; else if (w.safe) dh = Math.max(dh, 5) }
  // Im Kampfring gibt es keine Sonne: dort bleibt die Heldin warm
  const before = w.heat; w.heat = cur.ring || cur.bau ? Math.max(w.heat, 60) : clamp(w.heat + dh * dt, 0, 100)
  if (hot ? before > 12 && w.heat <= 12 : before < 99.5 && w.heat >= 99.5) { if (w.sun < D.sunTime - 8) { w.sun = D.sunTime; S.stats.sun++; G.questEvent('sun'); sfx('sun'); burst(h.x, h.y, '#ffe27a', 20, 150); float(h.x, h.y - 34, hot ? tr('Erfrischt! ×2') : tr('Sonnenkraft! ×2'), '#ffe27a', 1) } }
  const comfy = hot ? 1 - clamp((w.heat - 55) / 45, 0, 1) : clamp(w.heat / 45, 0, 1); w.slow = comfy < 0.35

  if (w.drag > 0) dragon(dt)
  // Bewegung
  let mx = 0, my = 0
  if (w.joy && w.joy.m > 0.08) { mx = w.joy.x * w.joy.m; my = w.joy.y * w.joy.m; w.goal = null }
  else if (w.goal) { const t = w.goal.e || w.goal; if (w.goal.e?.dead) w.goal = null; else { const d = dist(t, h); if (d < (t.r && t.F ? t.r + 16 : 14)) { if (!t.F) w.goal = null } else { const k = w.goal.e && !t.F && d > 65 && d < 130 ? 0.42 : 1; mx = (t.x - h.x) / d * k; my = (t.y - h.y) / d * k } } }
  let sp = D.speed * (0.52 + 0.48 * comfy) * (w.boost > 0 ? 1.45 : 1) * (w.tarn > 0 && G.dir('tarn') === 'schatten' ? 1.35 : 1) * (w.sun > 0 ? 1.12 : 1) * (w.web > 0 ? 0.5 : 1) * (w.drag > 0 ? 1.35 : wet && !D.water && !hot ? 0.52 : 1)
  let vx = mx * sp, vy = my * sp
  if (w.dash > 0) { w.dash -= dt; vx = Math.cos(w.dashA) * 640; vy = Math.sin(w.dashA) * 640 }
  if (feat('wind')) { const q = w.wind; q.t -= dt; if (q.t <= 0) { if (q.on) { q.on = 0; q.t = 7 + R() * 7 } else { q.on = 1; q.t = 3.2; const a = R() * TAU; q.x = Math.cos(a); q.y = Math.sin(a) } } q.k = (q.k || 0) + ((q.on ? 1 : 0) - (q.k || 0)) * dt * 3; if (!w.safe) { vx += q.x * q.k * 62; vy += q.y * q.k * 62 } } else w.wind.k = 0
  if (F) { const nx = (h.x + vx * dt - ARENA.x) / ARENA.rx, ny = (h.y + vy * dt - ARENA.y) / ARENA.ry, q = Math.hypot(nx, ny); if (q > 1) { vx = (ARENA.x + nx / q * ARENA.rx - h.x) / dt; vy = (ARENA.y + ny / q * ARENA.ry - h.y) / dt } }
  else if (cur.cave1) { const kx = cur.w * 0.45, ky = cur.h * 0.45, mx = cur.ox + cur.w / 2, my = cur.oy + cur.h / 2, nx = (h.x + vx * dt - mx) / kx, ny = (h.y + vy * dt - my) / ky, q = Math.hypot(nx, ny); if (q > 1) { vx = (mx + nx / q * kx - h.x) / dt; vy = (my + ny / q * ky - h.y) / dt } }
  else {
    // Geschlossene Seiten sind Hecke, offene führen ins Nachbargebiet
    const open = d => { const n = Land.neighbour(cur.i, d); return n >= 0 && n <= S.max }, lim = (v, p, a, b) => p + v * dt < a ? Math.min(260, (a - p) / dt) : p + v * dt > b ? Math.max(-260, (b - p) / dt) : v
    const ax = vx, ay = vy; vx = lim(vx, h.x, open(3) ? -1e9 : cur.ox + 58, open(1) ? 1e9 : cur.ox + CW - 58); vy = lim(vy, h.y, open(0) ? -1e9 : cur.oy + 58, open(2) ? 1e9 : cur.oy + CH - 58)
    if (w.goal && (ax !== vx || ay !== vy)) w.goal = null
  }
  w.vx = vx; w.vy = vy; h.update(dt, vx, vy); w.loud = Math.hypot(vx, vy) / 165; if (w.spin > 0) h.a += dt * 26
  if ((w.stepT = (w.stepT || 0) - dt) <= 0 && h.v > 60) { w.stepT = wet ? 0.28 : 0.13; if (wet) w.waves.push({ x: h.x, y: h.y, r: 6, to: 40, t: 0, col: '#dff3f8', lw: 2, a: 0.55, sq: 0.7 }); else if (h.v > 120) dust(h.p[9].x, h.p[9].y, 1) }
  if (!F && !cur.cave1) { const i = Land.areaAt(h.x, h.y); if (i >= 0 && i !== cur.i && i <= S.max) { setArea(chunk(i)); on.enter(i) } }
  if ((w.actT = (w.actT || 0) - dt) <= 0 && !F) { w.actT = 0.3; activate() }
  if (w.opening && (w.opening.t += dt) > 1.6) w.opening = null
  if (w.mark && dist(w.mark, h) < 150) w.mark = null

  if (F) { updFight(dt); updHaz(dt) } else { updFoes(dt); updEvent(dt); X.update(dt) }
  if (!F) { Foes.update(dt); Beute.update(dt) } if (w.bau) Bau.update(dt); Macht.update(dt); Party.update(dt); Story.update(dt)
  if (!w.fight) updLand(dt, sunny)
  updPrey(dt); updPals(dt)
  if (w.tailDrop) { w.tailDrop.t += dt; if (w.tailDrop.t > 5) w.tailDrop = null }
  if (w.lash) { w.lash.t -= dt; if (w.lash.t <= 0) w.lash = null }
  for (const d of w.drops) { d.t += dt; d.vx *= 1 - dt * 3; d.vy *= 1 - dt * 3; const r = dist(d, h); if (d.t > 0.4 && r < 95) { d.vx += (h.x - d.x) / r * 1500 * dt; d.vy += (h.y - d.y) / r * 1500 * dt } d.x += d.vx * dt; d.y += d.vy * dt; if (d.t > 0.4 && r < 20) { d.done = 1; if (w.bau) d.v = Bau.glitter(d.v); else S.glitter += d.v; float(d.x, d.y - 12, '+' + G.fmt(d.v), '#ffd6f2'); sfx('glitter') } }
  w.drops = w.drops.filter(d => !d.done && d.t < 25)
  for (const f of w.floats) f.t += dt; w.floats = w.floats.filter(f => f.t < (f.big ? 1.7 : 1))
  for (const p of w.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 4; p.vy *= 1 - dt * 4 } w.parts = w.parts.filter(p => p.t < p.l)
}
function updLand(dt, sunny) {
  const h = w.hero, S = G.S
  for (const c of w.act) {
    if (c.bau) continue; c.sunT -= dt; if (c.sunT <= 0) { c.sunT = 38; const off = c.suns.filter(s => !s.on), onn = c.suns.filter(s => s.on && s !== sunny); if (off.length) off[Math.floor(R() * off.length)].on = 1; if (onn.length > 2) onn[Math.floor(R() * onn.length)].on = 0 }
    if (c.cave1) continue
    if (w.spots.filter(s => s.c === c).length < 9) { c.spotT = (c.spotT || 0) + dt; if (c.spotT > 3.4) { c.spotT = 0; spawnSpot(c) } }
    c.preyT = (c.preyT || 0) + dt; if (c.preyT > 0.5 && w.prey.filter(e => e.c === c).length < (c === cur ? 30 : 16)) { c.preyT = 0; spawnPrey(null, null, c) }
  }
  if (!cur.cave1 && isNight() && R() < dt * (X.wants('mondfalter') ? 0.2 : 0.006) && !w.prey.some(e => e.kind === 'mondfalter')) { const a = R() * TAU; spawnPrey('mondfalter', { x: h.x + Math.cos(a) * 210, y: h.y + Math.sin(a) * 210 }); on.toast(tr('Ein Mondfalter! Schnell, bevor er verschwindet.'), 'gold') }
  for (const s of L.suns) s.k += ((s.on ? 1 : 0) - s.k) * dt * 0.9
  for (const s of w.spots) if (dist(s, h) < 27) { s.p += dt * 1.7; if (R() < dt * 25) burst(s.x, s.y, '#ffd6f2', 1); if (s.p >= 1) { s.done = 1; const v = G.spotValue(s.c.i) * (w.sun > 0 ? 1.5 : 1); S.glitter += v; S.stats.spots++; G.questEvent('spots'); sfx('glitter'); float(s.x, s.y - 14, '+' + G.fmt(v), '#ffd6f2', 1); burst(s.x, s.y, '#ff9be0', 14, 130); const f = G.rollFind(s.c.i, 0.055); if (f) on.find(f) } } else s.p = Math.max(0, s.p - dt)
  w.spots = w.spots.filter(s => !s.done)
  for (const m of L.mounds) { if (m.left <= 0) { m.re -= dt; if (m.re <= 0) { m.left = 1; m.p = 0 } continue } if (dist(m, h) < 40) { m.p += dt * 0.9; if (R() < dt * 26) burst(m.x, m.y, '#8d6942', 2, 120); if (m.p >= 1) { m.left = 0; m.re = 34; sfx('slam'); for (let k = 0; k < 3; k++) spawnPrey(R() < 0.6 ? 'wurm' : A.prey[Math.floor(R() * A.prey.length)], { x: m.x + (R() - 0.5) * 70, y: m.y + (R() - 0.5) * 60 }); for (let k = 0; k < 3; k++) drop(m.x, m.y, 0.45) } } }
}
function updPrey(dt) {
  const h = w.hero, D = G.D, quiet = w.hidden || w.tarn > 0 ? 0.15 : w.loud < 0.5 ? 0.42 : 1, sx = h.x + Math.cos(h.a) * 9, sy = h.y + Math.sin(h.a) * 9
  let best = null, bd = 25
  for (const e of w.prey) {
    const p = PREY[e.kind], d = dist(e, h); e.t -= dt; e.fear = Math.max(0, e.fear - dt); e.moving = 0
    if (p.shy && d < p.shy * quiet * D.shy && !(e.herd > 0)) e.fear = 1.1
    if (e.t <= 0) { e.t = 0.5 + R() * 1.8; e.go = R() < 0.72; e.ga = e.a + (R() - 0.5) * 2.2; if (p.move === 'hop' && (e.go || e.fear)) e.hop = 0.001 }
    if (e.fear > 0) { e.ga = Math.atan2(e.y - h.y, e.x - h.x) + Math.sin(e.ph + w.t * 2) * 0.5; e.go = 1; if (p.move === 'hop' && !e.hop) e.hop = 0.001 }
    if (e.herd > 0) { e.herd -= dt; e.fear = 0; if (d > 34) { e.ga = Math.atan2(h.y - e.y, h.x - e.x); e.go = 1; if (p.move === 'hop' && !e.hop) e.hop = 0.001 } else e.go = 0 }
    let da = (e.ga ?? 0) - e.a; da = Math.atan2(Math.sin(da), Math.cos(da)); e.a += da * dt * 7
    let v = e.go ? (e.herd > 0 ? 190 : p.speed * (e.fear > 0 ? 1.45 : 0.6)) : 0
    if (p.move === 'hop') { if (e.hop) { e.hop += dt * 2.6; if (e.hop >= 1) { e.hop = 0; if (e.fear) e.t = 0.32; v = 0 } } else v = 0 }
    if (v) { e.moving = 1; e.x += Math.cos(e.a) * v * dt; e.y += Math.sin(e.a) * v * dt; const c = e.c; if (e.x < c.ox + 45 || e.x > c.ox + c.w - 45 || e.y < c.oy + 45 || e.y > c.oy + c.h - 45) { inC(c, e, 46); e.ga = Math.atan2(c.oy + c.h / 2 - e.y, c.ox + c.w / 2 - e.x); e.a = e.ga } }
    if (!w.fight) { const q = Math.hypot(e.x - sx, e.y - sy) - PREY[e.kind].size * 0.5; if (q < bd) { bd = q; best = e } }
  }
  if (best && w.biteT <= 0 && !cur.ring) { h.bite = 1; w.biteT = 0.26; hitPrey(best) }
}
function updPals(dt) {
  const h = w.hero, F = w.fight
  for (const [i, p] of w.pals.entries()) {
    if (p.fan) { p.update(dt, 0, 0); if (R() < dt * 0.5) p.bite = 1; continue }
    p.tt -= dt; let sp = 34
    if (F) { if (F.st === 'tired' || w.ruf > 0) { const q = (i % 2 ? -1 : 1) * (0.55 + Math.floor(i / 2) * 0.27) + Math.PI / 2; p.to = { x: F.x + Math.cos(q) * 112, y: F.y + 22 + Math.sin(q) * 92 } } else p.to = { x: ARENA.x + (i % 2 ? 1 : -1) * 172, y: ARENA.y + 20 + i * 20 }; sp = 260 }
    else if (w.ruf > 0) { sp = 250; if (!p.pr || p.pr.dead) { p.pr = w.prey.filter(e => dist(e, h) < 340).sort((a, b) => dist(a, p) - dist(b, p))[i % 3] || null } p.to = p.pr || { x: h.x + Math.cos(i) * 55, y: h.y + Math.sin(i) * 55 }; if (p.pr && dist(p.pr, p) < 20) { hitPrey(p.pr, 3, p); p.pr = null; p.bite = 1 } }
    else if (p.leave) { p.leave -= dt; p.to = { x: L.nest.x + 60, y: L.nest.y - 900 }; sp = 170 }
    else if (cur.i === 0) { work(p, dt); sp = p.todo[0]?.sp || 85 }
    else if (p.tt <= 0) { p.tt = 2 + R() * 6; if (R() < 0.62) { const s = R() < 0.4 ? L.suns.filter(s => s.on)[i % 3] : null, a = R() * TAU, d = 60 + R() * 130; p.to = s ? { x: s.x + (R() - 0.5) * 70, y: s.y + (R() - 0.5) * 70 } : { x: L.nest.x + Math.cos(a) * d, y: L.nest.y + 20 + Math.sin(a) * d } } else p.to = null; sp = 60 } else sp = 62
    let vx = 0, vy = 0; if (p.to) { const d = dist(p.to, p); if (d > 9) { const v = Math.min(sp, d * 4); vx = (p.to.x - p.x) / d * v; vy = (p.to.y - p.y) / d * v } else if (!w.ruf && !F) p.to = null }
    p.update(dt, vx, vy)
  }
  w.pals = w.pals.filter(p => !(p.leave && p.leave <= 0.1))
}

// Tagesablauf im Dorf: eine Liste von Wegen mit Handgriff am Ziel
function work(p, dt) {
  const s = p.todo[0], P = Land.HOME, N = cur.nest, S = G.S, spot = k => ({ x: N.x + P[k][0], y: N.y + P[k][1] })
  if (s) {
    if (s.prey) { if (s.prey.dead) { p.todo = []; p.carry = null; return } s.x = s.prey.x; s.y = s.prey.y }
    const d = Math.hypot(s.x - p.x, s.y - p.y); s.life = (s.life || 0) + dt
    if (d > (s.r || 14) && s.life < 14) { p.to = s; return }
    p.to = null; s.t -= dt; if (s.hammer && (p.ht = (p.ht || 0) - dt) <= 0) { p.ht = 0.45; p.bite = 1; burst(p.x, p.y - 8, '#e9dcb8', 3, 60) }
    if (s.t <= 0) { s.end?.(); p.todo.shift() } return
  }
  const a = R() * TAU, far = (r0, r1) => { const d = r0 + R() * (r1 - r0); return { x: N.x + Math.cos(a) * d, y: N.y + Math.sin(a) * d } }, near = k => { const o = spot(k); return { x: o.x + (R() - 0.5) * 60, y: o.y + 8 + R() * 14 } }
  const rest = () => { const q = L.suns.filter(o => o.on && dist(o, N) < 520), o = q[Math.floor(R() * q.length)] || N; return { x: o.x + (R() - 0.5) * 80, y: o.y + 10 + (R() - 0.5) * 50, t: 3 + R() * 6 } }
  const brood = S.eggs.find(e => e.pa?.includes(p.id))
  if (brood) { const o = spot('eggs'), k = brood.pa.indexOf(p.id) ? 1 : -1; p.todo = [{ x: o.x + k * 52, y: o.y + 14, t: 6 }]; return }
  if (R() < 0.28) { p.todo = [rest()]; return }
  if (p.job === 'jaeger') { const e = w.prey.filter(e => e.c === cur && dist(e, N) < 560 && !PREY[e.kind].rare && e.kind !== 'gold').sort(() => R() - 0.5)[0]; if (!e) { p.todo = [rest()]; return } p.todo = [{ x: e.x, y: e.y, prey: e, r: 18, sp: 150, t: 0, end: () => { p.bite = 1; p.carry = { k: 'prey', kind: e.kind }; e.dead = 1; const i = w.prey.indexOf(e); if (i >= 0) w.prey.splice(i, 1) } }, { ...near('food'), sp: 90, t: 0.5, end: () => { p.carry = null; burst(p.x, p.y, '#a9d66a', 7, 70) } }] }
  else if (p.job === 'sammler') p.todo = [{ ...far(330, 520), t: 1.6, hammer: 1, end: () => { p.carry = { k: 'star' } } }, { ...near('gems'), t: 0.5, end: () => { p.carry = null; burst(p.x, p.y, '#ff9be0', 7, 70) } }]
  else if (p.job === 'bauer') { p.todo = [{ ...far(300, 400), t: 1, end: () => { p.carry = { k: 'stone' } } }, { x: N.x + (R() < 0.5 ? -1 : 1) * (74 + R() * 14), y: N.y - 20 + R() * 40, t: 2.6, hammer: 1, end: () => { p.carry = null } }] }
  else p.todo = [{ ...far(380, 540), t: 4 + R() * 4 }]
}
function carried(c, p) { const x = p.x + Math.cos(p.a) * 9, y = p.y + Math.sin(p.a) * 9, k = p.carry; if (k.k === 'star') { c.fillStyle = '#ff9be0'; Art.star(c, x, y, 8, 4); c.fillStyle = '#fff'; Art.star(c, x, y, 4, 4) } else if (k.k === 'stone') { c.fillStyle = '#6f7a76'; c.beginPath(); c.roundRect(x - 7, y - 4, 14, 10, 3); c.fill(); c.fillStyle = '#aeb7b0'; c.beginPath(); c.roundRect(x - 7, y - 6, 14, 9, 3); c.fill() } else { c.save(); c.translate(x, y); c.scale(0.7, 0.7); Art.drawPrey(c, { kind: k.kind, x: 0, y: 9, a: p.a + 1.5, ph: 0, hp: 1, maxHp: 1 }, 0); c.restore() } }
function dragon(dt) {
  const h = w.hero; w.heat = Math.max(w.heat, 60)
  for (let i = 0; i < 2; i++) { const a = h.a + (R() - 0.5) * 0.7, v = 260 + R() * 140; if (w.parts.length < 150) w.parts.push({ x: h.x + Math.cos(h.a) * 18, y: h.y + Math.sin(h.a) * 18, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: 0.4, col: ['#ffe27a', '#ff8a2a', '#ff5a38'][i % 3], r: 4 + R() * 5 }) }
  if ((w.fireT = (w.fireT || 0) - dt) > 0) return; w.fireT = 0.3
  const hot = o => dist(o, h) < 135 && Math.cos(Math.atan2(o.y - h.y, o.x - h.x) - h.a) > 0.55
  if (!w.fight) { for (const e of [...w.prey]) if (hot(e)) hitPrey(e, 1.5); for (const e of w.foes) if (!e.dead && hot(e)) Foes.hit(e, heroBite() * 0.8, h, { sure: 1 }) } else if (dist(h, { x: w.fight.x, y: w.fight.y + 60 }) < 150) hitBoss(0.7)
}

// Tippen: Beute anpeilen oder Ort ansteuern
export function tap(x, y) { let b = null, bd = 48; for (const e of w.foes) { const d = Math.hypot(e.x - x, e.y - y); if (!e.dead && d < Math.max(44, e.r + 12)) { e.bar = 6; if (d < bd) { bd = d; b = e } } } for (const e of w.prey) { const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e } } const o = !w.fight && !cur.ring && X.things().find(o => Math.hypot(o.x - x, o.y - y) < o.r)
  // Bewohner, Ring, Brett und Höhle lassen sich direkt antippen; ist die Heldin noch weg, läuft sie hin
  const q = !w.fight && !cur.ring && !cur.cave1 && o?.k !== 'szene' && Party.tapped(x, y); if (q && (!b || Math.hypot(q.x - x, q.y - y) < bd)) { w.near = { k: 'pal', arg: q.id }; return on.use() }
  if (o && (o.k === 'npc' || o.k === 'szene' || !b)) { if (w.near?.k === o.k) return on.use(); w.goal = { x: o.x, y: o.y, use: o.k } } else w.goal = b ? { e: b } : { x, y }; sfx('tap') }
export const toWorld = (sx, sy) => ({ x: (sx - w.view.ox) / w.view.z, y: (sy - w.view.oy) / w.view.z })

// ---------- Zeichnen ----------
let dark
export function draw(c, vw, vh, dpr, dt) {
  const h = w.hero, F = w.fight; w.zk = (w.zk || 0) + ((w.look > 0.5 ? 1 : 0) - (w.zk || 0)) * Math.min(1, dt * 3.5)
  const z = F ? Math.min(vw / (ARENA.rx * 2 + 30), vh / 640) : cur.ring ? Math.min(vw / 560, vh / 800) : (wide() ? clamp(Math.min(vw / 1100, vh / 620), 1.1, 2.4) : clamp(vw / 390, 0.95, 1.7) * 1.08) * (1 - w.zk * 0.52) * (1 - (w.zf || 0) * 0.1) * (cur.bau ? 0.92 : 1), S = G.S
  w.zf = (w.zf || 0) + ((Foes.engaged().length ? 1 : 0) - (w.zf || 0)) * Math.min(1, dt * 1.6)
  const tx = F ? ARENA.x : cur.ring ? cur.ox + 280 : h.x + (w.vx || 0) * 0.22, ty = F ? ARENA.y + 8 : cur.ring ? cur.oy + 372 : h.y + (w.vy || 0) * 0.22 + (w.near?.k === 'guard' ? -55 : 25), k = 1 - Math.pow(0.004, dt)
  w.cam.x += (tx - w.cam.x) * k; w.cam.y += (ty - w.cam.y) * k
  const hw = vw / 2 / z, hh = vh / 2 / z; w.half = Math.max(hw, hh); const cx = w.cam.x, cy = w.cam.y
  const sh = w.shake > 0 ? w.shake : 0, ox = vw / 2 - cx * z + (R() - 0.5) * sh, oy = vh / 2 - cy * z + (R() - 0.5) * sh; w.view = { z, ox, oy }
  c.setTransform(dpr * z, 0, 0, dpr * z, ox * dpr, oy * dpr)
  const x0 = cx - hw - 12, y0 = cy - hh - 12, x1 = cx + hw + 12, y1 = cy + hh + 12
  c.fillStyle = cur.ring ? '#3e4a3c' : cur.cave1 ? '#0b0a10' : (pat ||= V.woodPattern(c)); c.fillRect(x0, y0, x1 - x0, y1 - y0)
  if (cur.cave1) { cur.bmp ||= cur.ring ? V.ringGround(cur) : V.caveGround(cur, cur.art); c.drawImage(cur.bmp, cur.ox - 60, cur.oy - 60, cur.w + 120, cur.h + 120) } else land(c, x0, y0, x1, y1)
  const vis = (o, r = 70) => o.x > x0 - r && o.x < x1 + r && o.y > y0 - r && o.y < y1 + r, night = clamp(Math.min((w.day - NIGHT + 14) / 20, (DAY - w.day) / 14), 0, 1)

  if (F) drawArena(c, F, x0, y0, x1, y1)
  else {
    if (!cur.cave1) { Fx.water(c, L, vis, night); Fx.grass(c, vis, dt); Deko.draw(c, w.act, vis, w.t, h, true, (w.wind.k || 0) * w.wind.x) }
    X.drawUnder(c, vis)
    for (const s of L.suns) if (s.k > 0.03 && vis(s, 170)) Fx.sunspot(c, s, s.k * (1 - night) * (w.event?.id === 'rain' ? 0.15 : 1))
    for (const m of L.mounds) if (vis(m)) { Art.drawMound(c, m, w.t); if (m.p > 0 && m.left) arc(c, m.x, m.y - 6, 34, m.p) }
    for (const s of w.spots) if (vis(s)) { Fx.spot(c, s); if (s.p > 0) arc(c, s.x, s.y, 24, s.p) }
  }
  if (!F) { for (const e of w.enemies) foeUnder(c, e); Foes.drawUnder(c) }
  Macht.drawUnder(c); Fx.waves(c, dt)
  if (w.tailDrop) { const d = w.tailDrop; c.save(); c.globalAlpha = Math.min(1, 5 - d.t); c.strokeStyle = d.c.base; c.lineCap = 'round'; c.translate(d.x, d.y); c.rotate(d.a); c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(-i * 4, Math.sin(w.t * 26 + i * 1.1) * 5 * Math.max(0.1, 1 - d.t / 4)); c.lineWidth = 4; c.stroke(); c.restore() }
  if (!F) for (const e of w.prey) if (vis(e, 30)) Art.drawPrey(c, e, w.t)
  for (const d of w.drops) Fx.gem(c, d.x, d.y, d.t)
  if (!F) X.drawOver(c, vis, true)
  for (const p of w.pals) if (vis(p, 60)) { p.draw(c, { ...p.o, alpha: p.leave ? clamp(p.leave, 0.01, 1) : 0 }); if (p.carry) carried(c, p) }
  if (!F) { Beute.draw(c, vis); Foes.draw(c, vis); Story.draw(c, vis) } Party.draw(c, vis)
  // Im Getümmel bleibt die eigene Eidechse erkennbar
  if (Party.list.length && (F || w.zf > 0.05)) { c.globalAlpha = F ? 0.7 : w.zf * 0.7; c.strokeStyle = '#ffe27a'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(h.p[4].x, h.p[4].y + 3, 25, 19, 0, 0, TAU); c.stroke(); c.globalAlpha = 1 }
  if (w.goal && !w.goal.e) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(w.goal.x, w.goal.y, 9 + Math.sin(w.t * 8) * 2, 0, TAU); c.stroke() } else if (w.goal) { c.strokeStyle = '#ffe27a'; c.lineWidth = 2; c.beginPath(); c.arc(w.goal.e.x, w.goal.e.y - (w.goal.e.F ? 0 : 5), (w.goal.e.r || 9) + 9, 0, TAU); c.stroke() }
  if (w.sun > 0) glow(c, h.x, h.y, 62, '#ffd34a', 0.62 + Math.sin(w.t * 5) * 0.08, 1)
  if (w.lash) { const a = w.lash, l = a.r * Math.sin(a.t / 0.28 * Math.PI); c.strokeStyle = '#e0406a'; c.lineCap = 'round'; for (const da of [-0.6, 0, 0.6]) { c.lineWidth = 4; c.beginPath(); c.moveTo(h.x, h.y); c.quadraticCurveTo(h.x + Math.cos(h.a) * l * 0.5, h.y + Math.sin(h.a) * l * 0.5, h.x + Math.cos(h.a + da) * l, h.y + Math.sin(h.a + da) * l); c.stroke() } }
  if (w.drag > 0) { const k = h.look, g = 1.5; h.look = DRAGON; c.save(); c.translate(h.x, h.y); c.scale(g, g); c.translate(-h.x, -h.y); h.draw(c, { hat: 'hoerner', back: 'schwingen', claw: '#ffb03c' }); c.restore(); h.look = k }
  else if (!(w.inv > 0 && w.inv < 2.1 && !(w.dash > 0) && !(w.spin > 0) && Math.sin(w.t * 34) > 0.35)) h.draw(c, { ...wearing(S.worn, S.fund), alpha: w.tarn > 0 ? 0.38 : 0 })
  if (!F) { if (!cur.cave1) Deko.draw(c, w.act, vis, w.t, h, false, (w.wind.k || 0) * w.wind.x); X.drawOver(c, vis, false); for (const e of w.enemies) foeOver(c, e); for (const b of L.bushes) if (vis(b)) Art.drawBush(c, b, w.t, dist(b, h) < b.r) }
  else { Art.drawBoss(c, F, w.t, h); drawHaz(c) }
  Macht.draw(c); Fx.slashes(c, dt)
  if (w.web > 0) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 0.63; c.moveTo(h.x - Math.cos(a) * 19, h.y - Math.sin(a) * 19); c.lineTo(h.x + Math.cos(a) * 19, h.y + Math.sin(a) * 19) } c.moveTo(h.x + 11, h.y); c.arc(h.x, h.y, 11, 0, TAU); c.stroke() }
  if (w.hp < G.D.hp * 0.995 && w.look <= 0) { const p = w.hp / G.D.hp; c.fillStyle = 'rgba(16,26,23,.85)'; c.beginPath(); c.roundRect(h.x - 25, h.y - 36, 50, 9, 4.5); c.fill(); c.fillStyle = p > 0.5 ? '#7bd45a' : p > 0.25 ? '#ffb347' : '#ff5a48'; c.beginPath(); c.roundRect(h.x - 23, h.y - 34, Math.max(4, 46 * p), 5, 2.5); c.fill() }
  if (w.event?.id === 'magpie') Art.drawBirdTop(c, w.event.x, w.event.y - 40, 0.7, '#e9eef0', w.t)
  if (!F && !cur.ring && w.look <= 0) X.drawHint(c)
  Fx.particles(c)

  // Licht
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  w.dk += ((cur.ring ? 0 : !F && A.feat.includes('dark') ? cur.bau ? 0.42 : cur.cave1 ? 0.7 : 0.8 : night * (F ? 0.2 : w.look > 0.5 ? 0.25 : 0.52)) - w.dk) * Math.min(1, dt * 2.5); const dk = w.dk
  const open = !F && !cur.cave1
  if (dk > 0.02 || open) { // Dunkelheit, Laubschatten und Farbstimmung in einer kleinen Ebene: nur einmal über den ganzen Bildschirm malen
    const s = 0.4; dark ||= document.createElement('canvas'); const DW = Math.ceil(vw * s), DH = Math.ceil(vh * s); if (dark.width !== DW || dark.height !== DH) { dark.width = DW; dark.height = DH }
    const d = dark.getContext('2d'); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, DW, DH); if (dk > 0.02) { d.fillStyle = `rgba(12,16,48,${dk})`; d.fillRect(0, 0, DW, DH); d.globalCompositeOperation = 'destination-out'
    const hole = (o, r, a = 1) => { const X = (o.x * z + ox) * s, Y = (o.y * z + oy) * s, Rr = r * z * s; if (X < -Rr || Y < -Rr || X > DW + Rr || Y > DH + Rr) return; const g = d.createRadialGradient(X, Y, 0, X, Y, Rr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.5, `rgba(0,0,0,${a * 0.7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(X - Rr, Y - Rr, Rr * 2, Rr * 2) }
    hole(h, w.drag > 0 ? 260 : 165); hole(L.nest, cur.i ? 130 : 260, 0.8); for (const o of X.lights()) hole(o, o.r, 0.9); for (const e of w.prey) if (PREY[e.kind].glow) hole(e, 62, 0.85); for (const o of w.spots) hole(o, 36, 0.6); for (const o of Deko.lights(w.act)) hole(o, 74, 0.7); if (A.feat.includes('dark')) for (const o of L.suns) if (o.k > 0.2) hole(o, 110 * o.k, 0.85); for (const e of w.enemies) if (e.st !== 'roam') hole(e, 70, 0.7); for (const e of w.foes) hole(e, e.elite ? 120 : 78, 0.75); for (const p of Party.list) hole(p, 75, 0.7) }
    if (open) { d.setTransform(z * s, 0, 0, z * s, ox * s, oy * s); d.globalCompositeOperation = 'destination-over'; Fx.canopy(d, x0, y0, x1, y1); d.setTransform(s, 0, 0, s, 0, 0); d.globalCompositeOperation = 'source-over'; Fx.tint(d, vw, vh); d.setTransform(1, 0, 0, 1, 0, 0) }
    c.drawImage(dark, 0, 0, vw, vh)
  }
  if (open) Fx.ambient(c, vw, vh, z, ox, oy, A.ground)
  // Namen, Stufen und Sprechblasen über der Dunkelheit, damit sie nachts lesbar bleiben
  c.setTransform(dpr * z, 0, 0, dpr * z, ox * dpr, oy * dpr); if (!F) Foes.drawOver(c, vis); Party.drawOver(c, vis); if (!F) Story.drawOver(c, vis); c.setTransform(dpr, 0, 0, dpr, 0, 0)
  if (w.event?.id === 'rain' && !F) { c.fillStyle = 'rgba(40,70,100,.2)'; c.fillRect(0, 0, vw, vh); c.strokeStyle = 'rgba(210,235,250,.5)'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < 55; i++) { const x = (i * 97.3 + w.t * 90) % (vw + 40) - 20, y = (i * 173.7 + w.t * 720) % (vh + 40) - 20; c.moveTo(x, y); c.lineTo(x - 3, y + 15) } c.stroke() }
  if (w.wind.k > 0.05 && !F) { c.strokeStyle = `rgba(255,255,255,${0.4 * w.wind.k})`; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); const { x: a, y: b } = w.wind; for (let i = 0; i < 16; i++) { const m = (n, M) => ((n % M) + M) % M, x = m(i * 137 + a * w.t * 480, vw + 120) - 60, y = m(i * 219 + b * w.t * 480, vh + 120) - 60; c.moveTo(x, y); c.lineTo(x - a * 46, y - b * 46) } c.stroke() }
  if (!F && w.heat < 22 && !A.feat.includes('hot')) edge(c, vw, vh, `rgba(90,160,220,${0.5 * (1 - w.heat / 22)})`)
  if (!F && A.feat.includes('hot') && w.heat > 78) edge(c, vw, vh, `rgba(240,110,40,${0.5 * (w.heat - 78) / 22})`)
  if (w.flash > 0) { c.fillStyle = `rgba(220,50,40,${w.flash * 0.7})`; c.fillRect(0, 0, vw, vh) }

  if (w.wipe > 0) { const r = Math.hypot(vw, vh) * 0.55 * (1 - w.wipe); c.fillStyle = '#14211d'; c.beginPath(); c.rect(0, 0, vw, vh); c.arc(vw / 2, vh / 2, Math.max(0, r), 0, TAU, true); c.fill('evenodd') }
  c.textAlign = 'center'; c.lineJoin = 'round'
  for (const f of w.floats) { if (f.t < 0) continue; const x = f.x * z + ox, y = f.y * z + oy - f.t * 38; c.globalAlpha = Math.min(1, (f.big ? 1.7 : 1) * 2 - f.t * 2); c.font = `800 ${f.big ? 21 : 15}px Grandstander, sans-serif`; c.strokeStyle = 'rgba(20,33,29,.85)'; c.lineWidth = 4; c.strokeText(f.txt, x, y); c.fillStyle = f.col; c.fillText(f.txt, x, y) } c.globalAlpha = 1
  if (w.joy && w.joy.show) { const j = w.joy; c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.arc(j.ox, j.oy, 52, 0, TAU); c.stroke(); c.fillStyle = j.m < 0.5 ? 'rgba(190,240,150,.75)' : 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(j.ox + j.x * j.m * 52, j.oy + j.y * j.m * 52, 20, 0, TAU); c.fill() }
  if (!F && !cur.cave1 && w.look < 0.5) pointers(c, vw, vh, z, ox, oy)
}
let pat
const closed = (i, d) => { const n = Land.neighbour(i, d); return n < 0 || n > G.S.max }
function land(c, x0, y0, x1, y1) {
  const g = []; for (let gx = Math.floor((x0 - M) / CW); gx <= Math.floor((x1 + M) / CW); gx++) for (let gy = Math.floor((y0 - M) / CH); gy <= Math.floor((y1 + M) / CH); gy++) { const i = Land.indexOf(gx, gy); if (i >= 0 && i <= G.S.max + 1) g.push(chunk(i)) }
  g.sort((a, b) => a.i - b.i)
  for (const k of g) { if (k.bmp) c.drawImage(k.bmp, k.ox - M, k.oy - M, CW + 2 * M, CH + 2 * M); else { ground(k); c.fillStyle = k.A.col[0]; c.fillRect(k.ox, k.oy, CW, CH) } }
  for (const k of g) if (k.i > G.S.max) { c.fillStyle = 'rgba(12,26,22,.55)'; c.fillRect(k.ox - 20, k.oy - 20, CW + 40, CH + 40) }
  for (const k of g) if (k.i <= G.S.max) for (let d = 0; d < 4; d++) if (closed(k.i, d)) Fx.hedgeShade(c, k, d, CW, CH)
  const T = V.hedgeTile()
  for (const k of g) if (k.i <= G.S.max) for (let d = 0; d < 4; d++) {
    const op = w.opening && w.opening.i === k.i && w.opening.d === d; if (!closed(k.i, d) && !op) continue
    const v = d % 2, len = v ? CH : CW, n = Math.ceil(len / 260); c.save(); if (op) c.globalAlpha = Math.max(0, 1 - w.opening.t / 1.5); c.translate(k.ox + (d === 1 ? CW : 0), k.oy + (d === 2 ? CH : 0)); if (v) c.rotate(Math.PI / 2); for (let t = 0; t < n; t++) c.drawImage(T, t * len / n, -65, len / n + 0.6, 130); c.restore()
  }
}
const arc = (c, x, y, r, p) => { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * p); c.stroke() }
const edge = (c, W, H, col) => { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.65); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(0, 0, W, H) }
// Zeiger am Bildrand: nächster Sonnenplatz (bei Kälte), Fundstelle, Goldkäfer, Heim nachts
function pointers(c, vw, vh, z, ox, oy) {
  const h = w.hero, hot = A.feat.includes('hot'), near = l => l.reduce((a, b) => !a || dist(b, h) < dist(a, h) ? b : a, null), P = []
  if (hot ? w.heat > 55 : w.heat < 50 || G.S.stats.sun < 1) { const s = near(hot ? L.water : isNight() ? L.suns : L.suns.filter(s => s.on)); if (s) P.push([s, hot ? '#7fd3ea' : '#ffc93c', hot ? 'drop' : 'sun']) }
  const g = w.prey.find(e => e.kind === 'gold' || PREY[e.kind].rare); if (g) P.push([g, '#ffe27a', 'gold'])
  if (w.mark) P.push([w.mark, '#fff', 'flag'])
  const gt = X.goalTarget(); if (gt) P.push([gt, '#ffc93c', 'goal']); const T = X.target(); if (T) P.push([T, '#8fe9a0', 'quest'])
  if (!w.mark && (G.D.bite * G.D.bossMul >= G.rec(G.S.max) || GOALS[G.S.goal]?.stat === 'bosses') && Land.dirTo(G.S.max, G.S.max + 1) >= 0) P.push([Land.guardPos(G.S.max), '#ff7a5a', 'boss'])
  if (w.spots.length && P.length < 3) P.push([near(w.spots), '#ff9be0', 'spot'])
  // Wegweiser: Aufgabe grün, Ziel gelb. Am Rand, solange das Ziel nicht im Bild ist, sonst ein kleiner Pfeil darüber
  const seen = o => { const x = o.x * z + ox, y = o.y * z + oy; return x > 0 && x < vw && y > 120 && y < vh - 90 }
  for (const [o, col] of P.filter(p => p[2] === 'quest' || p[2] === 'goal')) if (seen(o)) { if (w.near?.k === 'npc' && o === cur.npc) continue; const x = o.x * z + ox, y = o.y * z + oy - (o.kind ? 30 : o.F ? 74 : o === cur.npc ? 104 : 58) * z - Math.sin(w.t * 3) * 3; c.beginPath(); c.moveTo(x - 11, y - 6); c.lineTo(x + 11, y - 6); c.lineTo(x, y + 8); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#14211d'; c.lineWidth = 6; c.stroke(); c.fillStyle = col; c.fill() }
  const used = []; for (const [o, col, ic] of P) { const x = o.x * z + ox, y = o.y * z + oy; if (x > 0 && x < vw && y > 120 && y < vh - 90) continue; const a = Math.atan2(y - vh / 2, x - vw / 2); let X = clamp(vw / 2 + Math.cos(a) * vw, 52, vw - 26), Y = clamp(vh / 2 + Math.sin(a) * vh, 172, vh - 185) + (used.some(u => Math.hypot(u[0] - clamp(vw / 2 + Math.cos(a) * vw, 52, vw - 26), u[1] - clamp(vh / 2 + Math.sin(a) * vh, 172, vh - 185)) < 36) ? -40 : 0); if (w.pad?.h && X > vw - w.pad.w - 34 && Y > vh - w.pad.h - 108) X = vw - w.pad.w - 36; used.push([X, Y]); c.save(); c.translate(X, Y); c.fillStyle = 'rgba(20,33,29,.75)'; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fill(); c.fillStyle = col; if (ic === 'spot') Art.star(c, 0, 0, 10, 4); else if (ic === 'drop') { c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(11, 4, 0, 9); c.quadraticCurveTo(-11, 4, 0, -10); c.fill() } else if (ic === 'gold') Art.star(c, 0, 0, 10); else if (ic === 'quest' || ic === 'goal') { c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.save(); c.rotate(Math.atan2(o.y - h.y, o.x - h.x)); c.fillStyle = '#14211d'; c.beginPath(); for (const [x, y] of [[10, 0], [1, -8], [1, -3], [-9, -3], [-9, 3], [1, 3], [1, 8]]) c.lineTo(x, y); c.fill(); c.restore() } else if (ic === 'boss' || ic === 'flag') { if (ic === 'flag') { c.fillRect(-6, -10, 3, 20); c.beginPath(); c.moveTo(-3, -10); c.lineTo(10, -5); c.lineTo(-3, 0); c.fill() } else { c.beginPath(); c.arc(0, 1, 7, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-9, -10); c.lineTo(-1, -5); c.lineTo(-7, 0); c.moveTo(9, -10); c.lineTo(1, -5); c.lineTo(7, 0); c.fill() } } else Art.star(c, 0, 0, 11, 9); c.rotate(a); c.beginPath(); c.moveTo(27, 0); c.lineTo(19, -6); c.lineTo(19, 6); c.fill(); c.restore() }
}
const warnC = (c, x, y, r, p) => { c.fillStyle = 'rgba(230,50,40,.22)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(230,50,40,.4)'; c.beginPath(); c.arc(x, y, r * clamp(p, 0, 1), 0, TAU); c.fill(); c.strokeStyle = '#ff5a48'; c.lineWidth = 3; c.setLineDash([9, 6]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.setLineDash([]) }
function foeUnder(c, e) {
  if (e.minka) { const q = w.t * 1.4, x = w.cam.x + Math.sin(q * 0.7) * 60, y = w.cam.y - 190 + Math.cos(q) * 20, a = e.st === 'leave' ? Math.max(0, e.t) * 0.4 : 0.42; c.save(); c.globalAlpha = a; c.fillStyle = '#05060d'; c.beginPath(); c.ellipse(x, y, 190, 130, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 165, y - 30); c.lineTo(x + s * 150, y - 205); c.lineTo(x + s * 40, y - 110); c.fill() } c.restore(); for (const s of [-1, 1]) { glow(c, x + s * 66, y - 10, 46, '#d6ff5a', a * 1.5, 1); c.save(); c.globalAlpha = Math.min(1, a * 2.2); c.fillStyle = '#e9ff8a'; c.beginPath(); c.ellipse(x + s * 66, y - 10, 21, Math.sin(w.t * 1.7) > 0.96 ? 2 : 14, 0, 0, TAU); c.fill(); c.fillStyle = '#0a0a12'; c.beginPath(); c.ellipse(x + s * 66 + clamp((w.hero.x - x) * 0.05, -7, 7), y - 9, 4, 12, 0, 0, TAU); c.fill(); c.restore() } }
  if (e.type === 'swoop' && e.st === 'stalk') { c.globalAlpha = 0.3; Art.drawBirdTop(c, e.x, e.y, 1.5 - Math.min(1, e.t / 3) * 0.4, '#000', w.t); c.globalAlpha = 1 }
  if (e.st === 'aim') warnC(c, e.x, e.y, 54, 1 - e.t / e.w)
}
function foeOver(c, e) {
  const nearC = Math.abs(e.x - w.cam.x) < 700 && Math.abs(e.y - w.cam.y) < 900; if (!nearC) return
  if (e.type === 'swoop' && (e.st === 'down' || e.st === 'leave' || (e.st === 'aim' && e.t < 0.2))) Art.drawBirdTop(c, e.x, e.y - (e.st === 'aim' ? e.t * 900 : 0), e.st === 'leave' ? 1.3 : 1.1, e.col, w.t)
  if (e.type === 'paw' && (e.st === 'down' || (e.st === 'aim' && e.t < 0.16))) Art.drawPaw(c, e.x, e.y - (e.st === 'aim' ? e.t * 1500 : 0), 1.05, e.col)
  if (e.st === 'down' && !e.beat && !e.minka) Foes.plate(c, e.x, e.y - 74, e.L, e.name, e.hp / e.maxHp, { full: 1 })
}
function drawArena(c, F, x0, y0, x1, y1) {
  c.save(); c.fillStyle = 'rgba(10,20,18,.62)'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore(); const W = ARENA.rx * 2 + 130, H = ARENA.ry * 2 + 140; c.drawImage(V.arena(F.i, ARENA.rx, ARENA.ry), ARENA.x - W / 2, ARENA.y - H / 2, W, H)
}
function drawHaz(c) {
  for (const z of w.haz) {
    if (z.delay > 0 || z.aim) continue; const p = z.t / z.warn
    if (z.k === 'c') { if (!z.hit) warnC(c, z.x, z.y, z.r, p); else { c.globalAlpha = 1 - (z.t - z.warn) / 0.28; c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(z.x, z.y, z.r * 1.1, 0, TAU); c.fill(); c.globalAlpha = 1 } }
    if (z.k === 'l') { const X = z.v ? z.x - z.r : ARENA.x - 200, Y = z.v ? ARENA.y - 310 : z.y - z.r, w2 = z.v ? z.r * 2 : 400, h2 = z.v ? 620 : z.r * 2; if (!z.hit) { c.fillStyle = `rgba(230,50,40,${0.18 + 0.3 * p})`; c.fillRect(X, Y, w2, h2); c.strokeStyle = '#ff5a48'; c.lineWidth = 3; c.setLineDash([9, 6]); c.strokeRect(X, Y, w2, h2); c.setLineDash([]) } else { c.globalAlpha = 1 - (z.t - z.warn) / 0.28; c.fillStyle = '#fff3cf'; c.fillRect(X, Y, w2, h2); c.globalAlpha = 1 } }
    if (z.k === 'r') { if (p < 1) warnC(c, z.x, z.y, 60, p); c.lineCap = 'butt'; c.strokeStyle = p < 1 ? 'rgba(255,90,72,.35)' : '#ff5a48'; c.lineWidth = p < 1 ? 6 : 15; c.beginPath(); c.arc(z.x, z.y, z.R, z.gap + 0.5, z.gap + TAU - 0.5); c.stroke(); if (p >= 1) { c.strokeStyle = '#ffe0a0'; c.lineWidth = 5; c.stroke() } }
  }
}
