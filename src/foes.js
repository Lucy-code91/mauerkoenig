// Gegner mit Stufen: Verhalten, Angriffe mit Ankündigung, Anführer, Kampfring
import { tr } from './i18n.js'
import * as G from './state.js'
import { FOES, AFFIX, foesOf, champ, area } from './data.js'
import * as Land from './land.js'
import * as W from './world.js'
import { w } from './world.js'
import * as X from './explore.js'
import * as P from './party.js'
import * as Macht from './macht.js'
import * as Beute from './beute.js'
import * as Bau from './bau.js'
import { Liz, look } from './lizard.js'
import { drawFoe, drawKokon, crown, star } from './foeart.js'
import { sfx } from './audio.js'
const R = Math.random, TAU = Math.PI * 2, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const norm = a => Math.atan2(Math.sin(a), Math.cos(a))

// w: Ankündigung, diz: danach benommen, rng: Abstand, aus dem angegriffen wird
// Formen: len/wd = Bahn, circ = Kreis beim Ziel, ring = Kreis um sich, cone/ang = Kegel, shot = Geschosse
export const MV = {
  lunge: { w: 0.62, len: 180, wd: 22, v: 580, diz: 1.9, rng: 150 }, triple: { w: 0.6, w2: 0.36, n: 3, len: 165, wd: 20, v: 600, diz: 2.6, rng: 150 },
  charge: { w: 0.9, len: 330, wd: 25, v: 540, diz: 2.6, rng: 250 }, sting: { w: 0.8, len: 135, wd: 19, v: 640, diz: 2.3, rng: 120 },
  pounce: { w: 0.55, circ: 54, air: 0.42, h: 60, diz: 1.8, rng: 210 }, dive: { w: 0.55, circ: 50, air: 0.42, h: 95, diz: 2.1, rng: 230 },
  slam: { w: 0.95, ring: 104, diz: 2.1, rng: 80 }, tail: { w: 0.75, ring: 86, diz: 1.7, rng: 70 }, snap: { w: 0.65, ring: 80, diz: 2.7, rng: 76 },
  swipe: { w: 0.75, cone: 104, ang: 0.95, diz: 1.7, rng: 80 }, breath: { w: 1.05, cone: 170, ang: 0.55, dur: 0.45, diz: 2.3, rng: 130, fire: 1 }, tongue: { w: 0.88, cone: 195, ang: 0.17, diz: 2.1, rng: 165, pull: 1 },
  web: { w: 0.5, shot: 3, sp: 215, diz: 1.2, rng: 230, web: 1 }, spit: { w: 0.6, shot: 5, sp: 190, diz: 1.5, rng: 240 },
}
export const lairOf = i => Land.layout(i).lair
export function make(k, L, c, p, o = {}) {
  if (o.mini) return mini(k, L, c, p, o)
  const F = FOES[k], af = o.elite && !o.champ ? o.af || Object.keys(AFFIX)[Math.floor(R() * 4)] : null, s = o.champ ? 1.55 : o.elite ? 1.26 : 1
  const hp = G.biteAt(L) * F.hp * (o.champ ? 3.7 : o.elite ? 2.3 : 1) * (af === 'zaeh' ? 1.4 : 1) * (o.hp || 1)
  const e = { k0: k, F, L, c, home: c, x: p.x, y: p.y, hx: p.x, hy: p.y, a: R() * TAU, k: s, r: F.r * s, col: o.col || F.c, fly: F.fly, hp, max: hp, st: 'roam', t: R() * 2, cd: 0.6, alpha: 0, z: 0, hurt: 0, bar: 0, elite: o.elite || o.champ ? 1 : 0, champ: o.champ ? 1 : 0, af, name: o.name || (af ? `${F.name}, ${AFFIX[af]}` : F.name), poison: F.poison || af === 'giftig', q: (af === 'flink' ? 1.25 : 1) * (1 + Math.min(0.16, G.lvIdx(L) * 0.025)), n: 0, resc: o.resc, ring: o.ring }
  if (F.snake) e.trail = Array.from({ length: k === 'schlange' ? 26 : k === 'skolo' ? 13 : 19 }, (_, i) => ({ x: p.x - i * 7, y: p.y }))
  if (k === 'rivale') { e.liz = new Liz(p.x, p.y, 1.12 * s, { ...look(o.champ ? 4 : 1, L * 7 + 3), base: o.champ ? '#c8472c' : ['#b06a34', '#a4502f', '#8c6a3a', '#7a5a78'][L % 4], dark: '#3c1a12', eye: '#ffd34a' }); e.liz.mood = 'wut' }
  w.foes.push(e); return e
}
// Stufe wächst mit der Entfernung vom Nest
function levelAt(c, p) { const [a, b] = G.lvRange(c.i), d = clamp((dist(p, c.nest) - 300) / 760, 0, 1); return Math.max(1, Math.round(a + (b - a) * d + (R() - 0.5) * Math.min(3, (b - a) * 0.3))) }
const count = c => c.i === 0 ? 5 : 6
function freshFoe(c, elite) {
  if (c.i === 0 && !G.S.stats.rescued) return
  // Grosse Gegner stehen einzeln: Abstand zueinander und zum Anführer
  let p; for (let k = 0; k < 60; k++) { const gap = k < 40 ? 360 : 270; p = { x: c.ox + 110 + R() * (c.w - 220), y: c.oy + 110 + R() * (c.h - 220) }; if (dist(p, c.nest) > 420 && dist(p, w.hero) > 440 && (!c.lair || dist(p, c.lair) > gap) && w.foes.every(f => Math.hypot((f.hx ?? f.x) - p.x, (f.hy ?? f.y) - p.y) > gap)) break; p = null }
  if (!p) return
  const pool = foesOf(c.i), L = levelAt(c, p), k = c.i === 0 && L < 3 ? (R() < 0.6 ? 'laufk' : 'kreuz') : pool[Math.floor(R() * pool.length)]; if (k === 'klappe' && elite) return freshFoe(c, 0)
  make(k, L + (elite ? 2 : 0), c, p, { elite })
}
export function populate(c) { if (c.cave1) return; for (let k = 0; k < count(c); k++) freshFoe(c, 0); if (c.i || G.S.stats.foes >= 5) freshFoe(c, 1); c.foeT = 16 }
function lairFoe(c) {
  if (!c.lair || w.foes.some(f => f.champ && f.c === c) || !G.champReady(c.i) || (c.i === 0 && !G.S.stats.rescued)) return
  const C = champ(c.i), again = G.S.tro[c.i] || 0; make(C.k, Math.max(G.topLv(c.i) - (c.i ? 1 : 2) + again * 2, again ? Math.min(G.S.lvl + 1, G.topLv(c.i) + again * 2) : 0), c, c.lair, { champ: 1, name: C.name })
}
const seenBy = () => !(w.hidden || w.tarn > 0 || w.safe || w.drag > 0 || w.look > 0)
export const engaged = () => w.foes.filter(e => !e.dead && ['fight', 'wind', 'act', 'dizzy'].includes(e.st))
export const dmgOf = (e, m = 1) => G.lifeAt(e.L) * e.F.dmg * (e.champ ? 1.3 : e.elite ? 1.2 : 1) * m
function strike(e, T, m = 1) {
  if (T === w.hero) { const ok = W.harm(dmgOf(e, m), e.name); if (ok && e.poison) w.poison = Math.max(w.poison || 0, 3); if (ok) { e.hit = 1; Macht.hurt(e) } return ok }
  if (T.l) return P.harm(T, dmgOf(e, m * 0.7), e)
}
const inShape = (e, m, o, pad = 6) => {
  if (m.len) { const dx = o.x - e.sx, dy = o.y - e.sy, u = dx * Math.cos(e.la) + dy * Math.sin(e.la), v = -dx * Math.sin(e.la) + dy * Math.cos(e.la); return u > -20 && u < m.len * lenK(e) + 14 && Math.abs(v) < m.wd * e.k + pad }
  if (m.circ) return Math.hypot(o.x - e.tx, o.y - e.ty) < m.circ * e.k + pad * 0.4
  if (m.ring) return dist(o, e) < m.ring * (1 + (e.k - 1) * 0.6) + pad * 0.4
  if (m.cone) return dist(o, e) < m.cone * (1 + (e.k - 1) * 0.5) && Math.abs(norm(Math.atan2(o.y - e.y, o.x - e.x) - e.la)) < m.ang + pad * 0.008
  return false
}
const lenK = e => 1 + (e.k - 1) * 0.4
// Fluchtrichtung für Begleiter oder null, wenn die Stelle sicher ist
export function danger(o) {
  for (const e of w.foes) if ((e.st === 'wind' || e.st === 'act') && e.mv) { const m = MV[e.mv]; if (inShape(e, m, o, 16)) { if (m.len) { const v = -(o.x - e.sx) * Math.sin(e.la) + (o.y - e.sy) * Math.cos(e.la); return e.la + (v < 0 ? -1.57 : 1.57) } const cx = m.circ ? e.tx : e.x, cy = m.circ ? e.ty : e.y; return Math.atan2(o.y - cy, o.x - cx) } }
  for (const z of w.haz) if (!(z.delay > 0) && !z.hit && !z.aim) { if (z.k === 'c' && dist(z, o) < z.r + 14) return Math.atan2(o.y - z.y, o.x - z.x); if (z.k === 'l' && Math.abs(z.v ? o.x - z.x : o.y - z.y) < z.r + 14) return z.v ? (o.x < z.x ? Math.PI : 0) : (o.y < z.y ? -1.57 : 1.57) }
  return null
}

// ---------- Treffer auf Gegner ----------
export function hit(e, dmg, from, o = {}) {
  if (e.dead || e.alpha < 0.3) return 0
  const dz = e.st === 'dizzy', face = Math.cos(norm(Math.atan2(from.y - e.y, from.x - e.x) - e.a)), pos = dz ? 1 : o.sure ? 0.9 : face > 0.25 ? (e.F.armor ? 0.18 : 0.38) : 0.8, ct = e.open > 0 && from === w.hero ? 1.4 + G.sk('konter') * 0.15 : 1, cr = R() < (from === w.hero ? G.D.krit : 0.08), am = from === w.hero && o.bite ? Macht.ambush() : 1; if (am > 1) { w.tarn = 0; w.shake = 8; W.float(from.x, from.y - 40, tr('Hinterhalt!'), '#d9a8ff', 1) }
  if (o.still) { e.hp -= dmg; e.hurt = 0.12; e.bar = 5; if (e.st === 'roam' || e.st === 'back') { e.st = 'notice'; e.t = 0.25 } if (R() < 0.5) W.float(e.x + (R() - 0.5) * 20, e.y - e.r - 16, G.fmt(dmg), '#ffc58a'); if (e.hp <= 0) kill(e); return dmg }
  const v = dmg * am * pos * ct * (e.weak > 0 ? 1.5 : 1) * (1 + G.mastery(e.k0) * 0.06) * (cr ? 1.8 : 1); e.hp -= v; e.hurt = 0.2; e.bar = 5; if (e.st === 'roam' || e.st === 'back') { e.st = 'notice'; e.t = 0.25 }
  W.float(e.x + (R() - 0.5) * 20, e.y - e.r - 22 - e.z, G.fmt(v) + (cr ? '!' : ''), from !== w.hero ? '#b6f29a' : ct > 1 ? '#ff9b4a' : dz || cr ? '#ffe27a' : pos < 0.5 ? '#a9b4b0' : '#fff', cr ? 1 : 0)
  W.slash(e.x + (from.x - e.x) * 0.35, e.y - e.z + (from.y - e.y) * 0.35, Math.atan2(e.y - from.y, e.x - from.x), dz ? '#ffe27a' : pos < 0.5 ? '#cfd8d4' : '#fff')
  if (from === w.hero) { sfx(pos < 0.5 ? 'tock' : 'chomp'); w.stop = dz ? 0.035 : 0.015; if (pos < 0.3 && !G.S.seen.panzer) { G.S.seen.panzer = 1; W.on.toast(tr('Vorne prallt dein Biss ab. Geh von hinten ran oder warte, bis er Sternchen sieht!'), '') } }
  if (e.hp <= 0) kill(e)
  if (o.bite) Macht.bite(e)
  return v
}
export function stun(e, s) { if (e.dead) return; e.st = 'dizzy'; e.t = Math.max(e.st === 'dizzy' ? e.t : 0, s * (e.champ ? 0.6 : 1)); e.z = 0; e.mv = null }
function kill(e) {
  if (e.dead) return; Macht.killed(e); if (!e.kokon) Beute.fallen(e)
  if (w.bau) Bau.killed(e); if (e.mini) return killMini(e)
  const S = G.S; e.dead = 1; e.hp = 0; e.t = 0.6; S.stats.foes++; S.kills[e.k0] = (S.kills[e.k0] || 0) + 1
  const x = G.foeXp(e.L, e.champ ? 360 : e.elite ? 105 : 28), n = G.S.kills[e.k0]; w.stop = e.elite ? 0.12 : 0.06; w.shake = Math.max(w.shake, e.elite ? 10 : 5)
  sfx(e.elite ? 'win' : 'down'); W.burst(e.x, e.y, e.col, e.elite ? 34 : 16, 190); W.burst(e.x, e.y, '#ffe27a', 10, 150); W.float(e.x, e.y - e.r - 34, `${tr('+{0} Erfahrung', G.fmt(x * G.D.xp))}`, '#9be8ff', 1)
  for (let k = 0; k < (e.champ ? 14 : e.elite ? 9 : 4); k++) W.drop(e.x, e.y, 0.5, e.c?.ti ?? e.c?.i)
  W.xp(x); P.onKill(e, x); X.ev('foe', e.k0)
  if ([10, 50, 200].includes(n)) W.on.toast(`${tr('{0}: Steckbrief erweitert! +6 % Schaden gegen diese Art', e.F.name)}`, 'gold')
  if (e.elite && !e.champ && !e.ring) { S.stats.elites++; S.scales++; W.on.toast(`${tr('{0} besiegt! +1 Schuppe', e.name)}`, 'gold'); const f = G.rollFind(e.c.i, 0.3); if (f) W.on.find(f) }
  if (e.champ && !e.ring) W.on.champ(e, G.beatChamp(e.c.i))
  if (e.resc) P.rescued()
}

// ---------- Verhalten ----------
function face(e, a, dt, k = 6) { e.a += norm(a - e.a) * Math.min(1, dt * k) }
function go(e, a, v, dt, turn = 6) { face(e, a, dt, turn); e.x += Math.cos(e.a) * v * dt; e.y += Math.sin(e.a) * v * dt; e.moving = 1; e.vv = v }
function slide(e, a, v, dt) { e.x += Math.cos(a) * v * dt; e.y += Math.sin(a) * v * dt; e.moving = 1 }
function target(e) {
  if (e.taunt > 0) { const p = P.list.find(p => p.id === e.by && !p.down); if (p) return p }
  if (e.resc) return w.hero
  if (w.tailDrop && w.tailDrop.t < 4 && dist(e, w.tailDrop) < 260) return w.tailDrop
  let b = seenBy() ? w.hero : null, bd = b ? dist(e, b) * 0.8 : 1e9; for (const p of P.list) if (!p.down && !w.safe) { const d = dist(e, p) + 40; if (d < bd && d < 260) { b = p; bd = d } } return b
}
function begin(e, T, mv, n) {
  const m = MV[mv]; e.mv = mv; e.st = 'wind'; e.mn = n ?? m.n ?? 1; e.t = e.wt = (n && m.w2 ? m.w2 : m.w) / e.q * (G.S.stats.foes < 6 ? 1.25 : 1); e.T = T; e.sx = e.x; e.sy = e.y; e.got = null; e.miss = 0
  const lead = T === w.hero ? 0.22 : 0; e.la = Math.atan2(T.y + (w.vy || 0) * lead - e.y, T.x + (w.vx || 0) * lead - e.x)
  if (m.circ) { const d = Math.min(dist(e, T), m.rng * 1.25); e.tx = e.x + Math.cos(e.la) * d; e.ty = e.y + Math.sin(e.la) * d }
  if (n === undefined) sfx('warn')
}
function near(e) { // knapp ausgewichen?
  if (e.miss || e.got || e.T !== w.hero || w.inv > 1.5) return; const m = MV[e.mv], h = w.hero; if (!inShape(e, m, h, 46)) return
  e.miss = 1; e.open = 2.2; W.float(h.x, h.y - 30, tr('Ausgewichen!'), '#d8ff9a'); Macht.dodged()
}
function after(e) { const m = MV[e.mv]; if (e.mn > 1) { const T = target(e); if (T) return begin(e, T, e.mv, e.mn - 1) } e.st = 'dizzy'; e.t = m.diz * (e.af === 'wild' ? 0.75 : 1) * (e.champ ? 0.85 : 1); e.z = 0; e.cd = 0.5 + R() * 0.9; e.n++; if (G.S.stats.foes < 3 && !G.S.seen.dizzy) { G.S.seen.dizzy = 1; W.on.toast(tr('Er sieht Sternchen! Lauf hin, deine Eidechse beisst von selbst.'), 'good') } }
function victims(e, f) { for (const T of [w.hero, ...P.list]) { if (T.down || e.got?.includes(T)) continue; if (f(T)) { (e.got ||= []).push(T); strike(e, T) } } }
function step(e, dt) {
  const h = w.hero, F = e.F, m = MV[e.mv]
  e.t -= dt; e.cd -= dt; e.hurt = Math.max(0, e.hurt - dt); e.bar = Math.max(0, e.bar - dt); e.open = Math.max(0, (e.open || 0) - dt); e.weak = Math.max(0, (e.weak || 0) - dt); e.taunt = Math.max(0, (e.taunt || 0) - dt); e.alpha = Math.min(1, e.alpha + dt * 2); e.moving = 0
  const ox = e.x, oy = e.y, T = target(e), d = T ? dist(e, T) : 1e9, da = T ? Math.atan2(T.y - e.y, T.x - e.x) : 0, off = Math.hypot(e.x - e.hx, e.y - e.hy)
  if (e.st === 'roam') {
    if (e.hp < e.max && !e.ring) e.hp = Math.min(e.max, e.hp + e.max * dt * 0.12)
    if (!F.still) { if (e.t <= 0) { e.t = 1.5 + R() * 3; e.ga = off > (e.champ ? 60 : 150) ? Math.atan2(e.hy - e.y, e.hx - e.x) : R() * TAU; e.gv = R() < 0.35 ? 0 : 34 } if (e.gv) go(e, e.ga ?? 0, e.gv, dt, 3) }
    if (T && (e.ring || d < F.see * (e.elite ? 1.25 : 1) * (e.resc ? 1.2 : 1)) && (w.inv <= 0 || e.ring) && (e.ring || e.champ || e.resc || engaged().filter(f => !f.mini).length < 2)) { e.st = 'notice'; e.t = e.ring ? 0.2 : 0.55; sfx('warn'); e.bar = 5; if (e.champ && !e.met) { e.met = 1; W.on.toast(`${tr('{0}, Stufe {1}!', e.name, e.L)}`, 'bad') } }
  } else if (e.st === 'notice') { face(e, da, dt, 8); if (e.t <= 0) { e.st = 'fight'; e.cd = 0.3 + R() * 0.5 } }
  else if (e.st === 'back') { go(e, Math.atan2(e.hy - e.y, e.hx - e.x), F.sp * 1.4, dt); e.hp = Math.min(e.max, e.hp + e.max * dt * 0.3); if (off < 30 || F.still) { e.st = 'roam'; e.t = 1 } }
  else if (e.st === 'fight') {
    e.bar = 5; const home = !e.ring && off > (e.champ ? 430 : 520)
    if (!T || home || (d > 420 && !e.ring)) { e.lost = (e.lost || 0) + dt; if (home || e.lost > 1.4) { e.st = F.still ? 'roam' : 'back'; e.lost = 0 } else if (!F.still) e.moving = 0 }
    else {
      e.lost = 0; const busy = w.foes.filter(f => f !== e && !f.mini && !f.dead && (f.st === 'wind' || f.st === 'act')).length, list = F.moves.filter(k => d < MV[k].rng * (1 + (e.k - 1) * 0.5) + 10), sp = F.sp * e.q * (e.champ ? 1.08 : 1)
      if (e.champ && e.n % 3 === 2 && e.cd <= 0 && e.sn !== e.n) { e.sn = e.n; rain(e) }
      if (e.cd <= 0 && list.length && busy < 2) begin(e, T, list[(e.n + (R() < 0.3 ? 1 : 0)) % list.length])
      else if (F.still) face(e, da, dt, 3)
      else { const want = busy >= 2 || e.cd > 0 ? 125 + e.r : 40 + e.r; if (d > want + 14) go(e, da, Math.min(sp, 60 + d), dt, 5); else { face(e, da, dt, 2.6); slide(e, da + (e.dirn ||= R() < 0.5 ? 1.7 : -1.7), sp * 0.4, dt) } }
    }
  } else if (e.st === 'wind') {
    if (!F.still || m.shot) { if (e.t > e.wt * 0.55 && T && T === e.T && !(m.n && e.mn < m.n)) { e.la += norm(da - e.la) * Math.min(1, dt * 5); if (m.circ) { const q = Math.min(d, m.rng * 1.25); e.tx = e.x + Math.cos(e.la) * q; e.ty = e.y + Math.sin(e.la) * q } } face(e, e.la, dt, 14) }
    e.sx = e.x; e.sy = e.y
    if (e.t <= 0) {
      e.st = 'act'; sfx(m.shot ? 'spit' : 'dash')
      if (m.len) e.t = m.len * lenK(e) / m.v; else if (m.circ) { e.t = m.air; e.ax = e.x; e.ay = e.y } else if (m.shot) { const n = e.champ ? m.shot + 2 : m.shot; for (let i = 0; i < n; i++) { const a = e.la + (i - (n - 1) / 2) * (m.web ? 0.32 : 0.26); w.shots.push({ x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r, vx: Math.cos(a) * m.sp * e.q, vy: Math.sin(a) * m.sp * e.q, t: 0, web: m.web, e, col: m.web ? '#f2f4ee' : e.k0 === 'sala' ? '#ff8a2a' : '#b9e04a' }) } e.t = 0.15 } else { e.t = m.dur || 0.16; w.shake = Math.max(w.shake, m.ring ? 7 : 3); if (m.ring) { sfx('slam'); w.waves.push({ x: e.x, y: e.y, r: 20, to: m.ring * (1 + (e.k - 1) * 0.6), t: 0, col: '#fff3cf' }) } }
    }
  } else if (e.st === 'act') {
    if (m.len) { slide(e, e.la, m.v, dt); e.vv = m.v; if (R() < dt * 40) W.dust(e.x, e.y, 1); victims(e, o => dist(o, e) < e.r + 11) }
    else if (m.circ) { const q = 1 - clamp(e.t / m.air, 0, 1); e.x = e.ax + (e.tx - e.ax) * q; e.y = e.ay + (e.ty - e.ay) * q; e.z = Math.sin(q * Math.PI) * m.h }
    else if (m.cone) { if (m.fire) for (let i = 0; i < 3; i++) { const a = e.la + (R() - 0.5) * m.ang * 1.8, v = 330 + R() * 160; w.parts.push({ x: e.x + Math.cos(e.la) * e.r, y: e.y + Math.sin(e.la) * e.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: 0.42, col: ['#ffe27a', '#ff8a2a', '#ff5a38'][i], r: 5 + R() * 6 }) } victims(e, o => inShape(e, m, o)); if (m.pull && e.got) for (const o of e.got) { const q = dist(o, e); if (q > e.r + 30) o.teleport(o.x + (e.x - o.x) / q * 420 * dt, o.y + (e.y - o.y) / q * 420 * dt) } }
    else if (m.ring) victims(e, o => inShape(e, m, o))
    if (e.t <= 0) { if (m.circ) { e.z = 0; e.x = e.tx; e.y = e.ty; sfx('slam'); w.shake = Math.max(w.shake, 5); W.dust(e.x, e.y, 10); victims(e, o => inShape(e, m, o)) } near(e); if (m.pull && e.got?.length) { e.t = 0; } after(e) }
  } else if (e.st === 'dizzy' && e.t <= 0) { e.st = 'fight'; e.mv = null; if (e.elite && e.hp < e.max * 0.4 && !e.mad) { e.mad = 1; e.q *= 1.12; W.float(e.x, e.y - 40, tr('Wütend!'), '#ff7a5a', 1) } }
  // Grenzen
  const c = e.c; if (c.ring || c.bau) { const kx = c.w * 0.42, ky = c.h * 0.42, mx = c.ox + c.w / 2, my = c.oy + c.h / 2, q = Math.hypot((e.x - mx) / kx, (e.y - my) / ky); if (q > 1) { e.x = mx + (e.x - mx) / q; e.y = my + (e.y - my) / q } } else { e.x = clamp(e.x, c.ox + 55, c.ox + c.w - 55); e.y = clamp(e.y, c.oy + 55, c.oy + c.h - 55); if (e.st !== 'act') { const q = dist(e, c.nest); if (q < 190 && !e.resc) { e.x = c.nest.x + (e.x - c.nest.x) / q * 191; e.y = c.nest.y + (e.y - c.nest.y) / q * 191 } } }
  if (e.st !== 'act' && !e.z) for (const f of w.foes) if (f !== e && !f.dead && !f.mini) { const q = dist(e, f), min = (e.r + f.r) * 0.9; if (q < min && q > 0.1) { e.x += (e.x - f.x) / q * (min - q) * 0.5; e.y += (e.y - f.y) / q * (min - q) * 0.5 } }
  // Körper nachziehen
  if (e.liz) { const l = e.liz, vx = (e.x - ox) / dt, vy = (e.y - oy) / dt; l.x = ox; l.y = oy; l.a += norm(e.a - l.a) * Math.min(1, dt * 14); l.update(dt, vx, vy); l.x = e.x; l.y = e.y; if (e.st === 'act') l.bite = Math.max(l.bite, 0.6); if (e.st === 'wind' && e.mv === 'tail') l.ph += dt * 30 }
  if (e.trail) { const g = (e.k0 === 'schlange' ? 8 : e.k0 === 'skolo' ? 8.4 : 6.4) * e.k, q = e.trail; const wob = e.moving ? Math.sin(w.t * 9) * 2.4 : 0; q[0].x = e.x - Math.sin(e.a) * wob; q[0].y = e.y + Math.cos(e.a) * wob; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], D = Math.hypot(b.x - a.x, b.y - a.y) || 1; if (D > g) { b.x = a.x + (b.x - a.x) / D * g; b.y = a.y + (b.y - a.y) / D * g } } }
}
function rain(e) { for (let i = 0; i < 5; i++) w.rain.push({ x: w.hero.x + (i ? (R() - 0.5) * 260 : 0), y: w.hero.y + (i ? (R() - 0.5) * 260 : 0), r: 40, t: 0, warn: 1 + i * 0.16, e }); W.float(e.x, e.y - e.r - 40, tr('Achtung!'), '#ff7a5a', 1) }

let ptT = 0
export function update(dt) {
  const h = w.hero, c = W.here()
  if (!c.cave1) for (const k of w.act) { if (k.i > G.S.max) continue; k.foeT = (k.foeT ?? 0) - dt; if (k.foeT <= 0) { k.foeT = 9; const n = w.foes.filter(f => f.c === k && !f.elite).length; if (n < count(k)) freshFoe(k, 0); if ((k.i || G.S.stats.foes >= 5) && R() < 0.3 && !w.foes.some(f => f.c === k && f.elite && !f.champ)) freshFoe(k, 1); lairFoe(k) } }
  for (const e of [...w.foes]) { if (e.dead) { e.t -= dt; e.alpha = e.t / 0.6; continue } (e.mini ? miniStep : step)(e, e.slow > 0 ? dt * 0.5 : dt); if (e.dead) continue
    if (w.biteT <= 0 && !w.fight && e.z < 20 && dist(e, h) < e.r + 25 && e.alpha > 0.5) { h.bite = 1; h.lunge = 1; w.biteT = 0.36; const all = e.mini ? w.foes.filter(o => o.mini && !o.dead && o !== e && dist(o, h) < o.r + 34) : []; hit(e, W.heroBite(), h, { bite: 1 }); for (const o of all) hit(o, W.heroBite() * 0.8, h, { sure: 1 }) } }
  w.foes = w.foes.filter(e => !(e.dead && e.t <= 0))
  for (const s of w.shots) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; for (const T of [h, ...P.list]) if (!s.done && !T.down && dist(T, s) < 15) { if (T !== h || w.inv <= 0) { s.done = 1; if (s.web && T === h) { w.web = 1.8; W.float(h.x, h.y - 28, tr('Klebrig!'), '#fff') } strike(s.e, T, s.web ? 0.4 : 0.45) } } }
  w.shots = w.shots.filter(s => !s.done && s.t < 2.1)
  for (const z of w.rain) { z.t += dt; if (z.t >= z.warn && !z.hit) { z.hit = 1; sfx('slam'); w.shake = Math.max(w.shake, 4); W.dust(z.x, z.y, 8); for (const T of [h, ...P.list]) if (!T.down && dist(T, z) < z.r + 3) strike(z.e, T, 0.8) } } w.rain = w.rain.filter(z => z.t < z.warn + 0.25)
  if (w.poison > 0) { w.poison -= dt; if ((ptT -= dt) <= 0) { ptT = 0.75; W.sap(G.lifeAt(G.S.lvl) * 0.016) } }
  if (w.ring) ring(dt)
}

// ---------- Horde: kleine, einfache Gegner im Bau ----------
export const MINI = { krabbler: { k: 'laufk', name: tr('Krabbler'), col: '#5f7d3a', sp: 118, hp: 1.1, d: 0.035, r: 11 }, flitzer: { k: 'skorpion', name: tr('Flitzer'), col: '#a4502f', sp: 168, hp: 0.8, d: 0.028, r: 10 }, spucker: { k: 'kreuz', name: tr('Spucker'), col: '#5b4a8a', sp: 84, hp: 1.2, d: 0.03, r: 11, shot: 1 }, brummer: { k: 'hornisse', name: tr('Brummer'), col: '#c9862a', sp: 140, hp: 1, d: 0.032, r: 10, fly: 1 }, kokon: { k: 'laufk', name: tr('Kokon'), col: '#d8cba6', sp: 0, hp: 7, d: 0, r: 25 } }
function mini(k, L, c, p, o) {
  const m = MINI[k], hp = G.biteAt(L) * m.hp * (o.hp || 1), e = { k0: m.k, mini: 1, kokon: k === 'kokon', m, F: { ...FOES[m.k], r: m.r, name: m.name, dmg: m.d * 2.4 }, L, c, x: p.x, y: p.y, hx: p.x, hy: p.y, a: R() * TAU, k: m.r / FOES[m.k].r * 1.12, r: m.r, col: m.col, fly: m.fly, hp, max: hp, st: 'fight', t: 0.4 + R(), cd: 0.7 + R(), alpha: 0, z: 0, hurt: 0, bar: 0, name: m.name, q: 1, n: 0, ring: 1, w: R() * 9, side: R() < 0.5 ? 1 : -1 }
  w.foes.push(e); return e
}
function miniStep(e, dt) {
  const h = w.hero, m = e.m; e.t -= dt; e.cd -= dt; e.hurt = Math.max(0, e.hurt - dt); e.alpha = Math.min(1, e.alpha + dt * 3); e.weak = Math.max(0, (e.weak || 0) - dt); e.taunt = Math.max(0, (e.taunt || 0) - dt); e.moving = 0
  if (e.kokon) { if (e.t <= 0) { e.t = 2.7; if (w.foes.filter(f => f.mini && !f.dead).length < 16) { const b = make(e.brut || 'krabbler', e.L, e.c, { x: e.x + (R() - 0.5) * 40, y: e.y + 26 }, { mini: 1 }); W.burst(b.x, b.y, '#e9dcb8', 7, 90) } } return }
  if (e.st === 'dizzy') { if (e.t <= 0) { e.st = 'fight'; e.t = 0.5 } return } e.st = 'fight'
  const T = target(e); if (!T) { go(e, e.a + Math.sin(w.t + e.w) * 0.4, m.sp * 0.3, dt, 2); return bound(e) }
  const d = dist(e, T), a = Math.atan2(T.y - e.y, T.x - e.x)
  if (m.shot && d < 190) { face(e, a, dt, 6); if (d < 120) slide(e, a + Math.PI, m.sp * 0.8, dt); else slide(e, a + 1.57 * e.side, m.sp * 0.4, dt); if (e.cd <= 0) { e.cd = 2.2 + R(); sfx('spit'); w.shots.push({ x: e.x, y: e.y, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, t: 0, e, col: '#c79bff' }) } }
  else if (d > e.r + 15) go(e, a + Math.sin(w.t * 2.4 + e.w) * 0.55 * Math.min(1, d / 120), m.sp * (d < 60 ? 0.8 : 1), dt, 7)
  else { face(e, a, dt, 9); if (e.cd <= 0) { e.cd = 1.05 + R() * 0.5; e.hurtT = 1; const v = G.lifeAt(e.L) * m.d; if (T === h) { if (W.nip(v, e.name)) { sfx('bite'); Macht.hurt(e) } } else if (T.l) P.harm(T, v * 0.8, e) } }
  for (const f of w.foes) if (f !== e && !f.dead) { const x = e.x - f.x, y = e.y - f.y, q = Math.hypot(x, y), min = e.r + f.r * 0.85; if (q < min && q > 0.1) { e.x += x / q * (min - q) * 0.4; e.y += y / q * (min - q) * 0.4 } }
  bound(e)
}
function bound(e) { const c = e.c, kx = c.w * 0.43, ky = c.h * 0.43, mx = c.ox + c.w / 2, my = c.oy + c.h / 2, q = Math.hypot((e.x - mx) / kx, (e.y - my) / ky); if (q > 1) { e.x = mx + (e.x - mx) / q; e.y = my + (e.y - my) / q } }
function killMini(e) { const S = G.S; e.dead = 1; e.hp = 0; e.t = 0.35; S.stats.minis++; const x = G.foeXp(e.L, e.kokon ? 9 : 2.6); W.xp(x); sfx(e.kokon ? 'slam' : 'eat', Math.min(12, (w.chain = w.chainT > w.t ? (w.chain || 0) + 1 : 0))); w.chainT = w.t + 1.4; W.burst(e.x, e.y, e.col, e.kokon ? 26 : 9, 150); if (e.kokon || R() < 0.3) W.drop(e.x, e.y, 0.35, e.c?.ti ?? e.c?.i) }

// ---------- Kampfring ----------
export function enterRing(n) {
  const ox = -40000, oy = 9000, L = { i: 0, cave1: 1, ring: 1, ox, oy, w: 560, h: 700, nest: { x: ox + 280, y: oy + 9000 }, A: area(0), bmp: null, live: 0, sunT: 1e9, suns: [], bushes: [], mounds: [], water: [], pads: [], digs: [], items: [], crystals: [], stones: [], chest: { x: 0, y: 0 } }
  w.ring = { n, from: n, st: 'wait', t: 2.2, got: 0, sc: 0 }; W.load(0, { x: ox + 280, y: oy + 520 }, L); w.hp = G.D.hp; w.tails = G.D.tails; P.healAll(1); W.syncPals()
}
function ring(dt) {
  const q = w.ring, c = W.here(); if (!c.ring) { w.ring = null; return } q.t -= dt
  if (q.st === 'wait' && q.t <= 0) {
    q.st = 'on'; const L = G.ringLv(q.n), i = Math.min(12, Math.floor(G.lvIdx(L))), pool = foesOf(i).filter(k => k !== 'klappe'), big = q.n % 5 === 0, n = big ? 1 + (q.n > 9 ? 1 : 0) : Math.min(4, 1 + Math.floor((q.n + 1) / 3))
    for (let k = 0; k < n; k++) { const a = -1.57 + (k - (n - 1) / 2) * 0.55, kd = pool[(q.n + k) % pool.length], e = make(kd, Math.max(1, L - (n > 2 ? 1 : 0)), c, { x: c.ox + 280 + Math.cos(a) * 190, y: c.oy + 350 + Math.sin(a) * 230 }, { ring: 1, elite: big && !k ? 1 : 0, champ: q.n % 10 === 0 && !k, name: q.n % 10 === 0 && !k ? tr('Ringmeister') : undefined }); e.a = 1.57; W.dust(e.x, e.y, 12) }
    sfx('call')
  } else if (q.st === 'on' && !w.foes.some(f => !f.dead)) { const r = G.ringReward(q.n); q.got += r.glitter; q.sc += r.scales; q.st = 'wait'; q.t = 3; W.on.toast(`${tr('Runde {0} geschafft! +{1} Glitzer{2}', q.n, G.fmt(r.glitter), r.scales ? `${tr(', +{0} Schuppen', r.scales)}` : '')}`, 'gold'); sfx('level'); q.n++; W.heal(0.3); P.healAll(0.4) }
}
export function leaveRing(ko) { const q = w.ring; w.ring = null; w.foes = []; w.shots = []; w.rain = []; const n = W.chunk(0).nest; W.load(0, { x: n.x - 165, y: n.y - 20 }); w.hp = Math.max(w.hp, G.D.hp * 0.6); w.tails = Math.max(w.tails, 1); if (q && q.n > q.from || ko) W.on.ringEnd(q, ko) }

// ---------- Zeichnen ----------
export function levelCol(L) { const d = L - G.S.lvl; return d <= -6 ? '#a9bba6' : d <= -2 ? '#9be37e' : d <= 2 ? '#ffffff' : d <= 5 ? '#ffb347' : '#ff6a55' }
const red = (c, p) => { c.fillStyle = `rgba(230,50,40,${0.16 + 0.22 * p})`; c.strokeStyle = '#ff5a48'; c.lineWidth = 2.6 }
export function drawUnder(c) {
  for (const e of w.foes) {
    if (e.dead || !(e.st === 'wind' || (e.st === 'act' && MV[e.mv].circ))) continue; const m = MV[e.mv], p = e.st === 'act' ? 1 : 1 - e.t / e.wt
    c.save(); red(c, p)
    if (m.len) { const L = m.len * lenK(e), h = m.wd * e.k + 3; c.translate(e.x, e.y); c.rotate(e.la); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(230,50,40,.45)'); g.addColorStop(1, 'rgba(230,50,40,.12)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -h); c.lineTo(L - 18, -h); c.lineTo(L + 8, 0); c.lineTo(L - 18, h); c.lineTo(0, h); c.closePath(); c.globalAlpha = 0.5; c.fill(); c.stroke(); c.globalAlpha = 1; c.save(); c.clip(); c.fillStyle = 'rgba(255,70,50,.5)'; c.fillRect(0, -h, (L + 8) * p, h * 2); c.restore() }
    else if (m.cone) { const L = m.cone * (1 + (e.k - 1) * 0.5); c.translate(e.x, e.y); c.rotate(e.la); for (const q of [1, p]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L * q, -m.ang, m.ang); c.closePath(); c.fill(); if (q === 1) c.stroke() } }
    else if (m.circ || m.ring) { const x = m.circ ? e.tx : e.x, y = m.circ ? e.ty : e.y, r = m.circ ? m.circ * e.k : m.ring * (1 + (e.k - 1) * 0.6); for (const q of [1, p]) { c.beginPath(); c.arc(x, y, r * q, 0, TAU); c.fill(); if (q === 1) c.stroke() } }
    c.restore()
  }
  for (const z of w.rain) { const p = Math.min(1, z.t / z.warn); c.save(); red(c, p); if (z.hit) { c.fillStyle = 'rgba(255,243,207,.8)'; c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.fill() } else for (const q of [1, p]) { c.beginPath(); c.arc(z.x, z.y, z.r * q, 0, TAU); c.fill(); if (q === 1) c.stroke() } c.restore() }
}
export function draw(c, vis) { for (const e of w.foes) if (vis(e, 160)) (e.kokon ? drawKokon : drawFoe)(c, e, w.t); for (const s of w.shots) { if (s.web) { c.save(); c.translate(s.x, s.y); c.rotate(s.t * 5); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * 0.785; c.moveTo(-Math.cos(a) * 11, -Math.sin(a) * 11); c.lineTo(Math.cos(a) * 11, Math.sin(a) * 11) } c.moveTo(7, 0); c.arc(0, 0, 7, 0, TAU); c.stroke(); c.restore() } else { c.fillStyle = s.col; c.globalAlpha = 0.35; c.beginPath(); c.arc(s.x - s.vx * 0.03, s.y - s.vy * 0.03, 10, 0, TAU); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(s.x, s.y, 7, 0, TAU); c.fill(); c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(s.x - 2, s.y - 2, 2.6, 0, TAU); c.fill() } } }
// Schild: Stufe, Name, Leben
export function plate(c, x, y, L, name, p, o = {}) {
  c.save(); c.font = '700 12px Grandstander, sans-serif'; c.textAlign = 'left'; const show = o.full, tw = show ? c.measureText(name).width : 0, bw = show ? Math.max(tw, o.elite ? 78 : 54) : 0, W0 = 24 + (show ? bw + 6 : 0), x0 = x - W0 / 2, col = levelCol(L)
  c.fillStyle = 'rgba(16,26,23,.82)'; c.beginPath(); c.roundRect(x0 - 2, y - 12, W0 + 6, show ? 25 : 22, 11); c.fill()
  c.fillStyle = col; c.beginPath(); c.arc(x0 + 10, y - 0.5, 10.5, 0, TAU); c.fill(); c.fillStyle = '#14211d'; c.textAlign = 'center'; c.font = `800 ${L > 99 ? 10 : 13}px Grandstander, sans-serif`; c.fillText(L, x0 + 10, y + 4)
  if (show) { c.textAlign = 'left'; c.font = '700 12px Grandstander, sans-serif'; c.fillStyle = '#fff'; c.fillText(name, x0 + 25, y + 0.5); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.roundRect(x0 + 25, y + 4, bw, 5, 2.5); c.fill(); c.fillStyle = p > 0.5 ? '#7bd45a' : p > 0.22 ? '#ffb347' : '#ff6a55'; if (p > 0) { c.beginPath(); c.roundRect(x0 + 25, y + 4, Math.max(3, bw * p), 5, 2.5); c.fill() } }
  if (o.elite) crown(c, x0 + 10, y - 16, 0.9, o.champ ? '#ff6a55' : '#ffc93c')
  if (L - G.S.lvl > 5) { c.fillStyle = '#ff6a55'; c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText('☠', x0 + W0 + 11, y + 5) }
  c.restore()
}
export function drawOver(c, vis) {
  for (const e of w.foes) { if (e.dead || !vis(e, 120)) continue; if (e.mini) { if (e.kokon || e.st === 'dizzy' || e.hp < e.max) { const p = e.hp / e.max, b = e.kokon ? 22 : 11; c.fillStyle = 'rgba(16,26,23,.8)'; c.fillRect(e.x - b - 1, e.y - e.r - 13, b * 2 + 2, 6); c.fillStyle = '#ff8a6a'; c.fillRect(e.x - b, e.y - e.r - 12, b * 2 * p, 4) } continue } const top = e.y - e.z - e.r - (e.fly ? 34 : 24), near = dist(e, w.hero) < 230
    plate(c, e.x, top, e.L, e.name, e.hp / e.max, { full: e.bar > 0 || near || e.elite, elite: e.elite, champ: e.champ })
    if (e.st === 'notice') { c.fillStyle = '#ff5a48'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.font = '800 36px Grandstander, sans-serif'; c.textAlign = 'center'; c.strokeText('!', e.x, top - 18); c.fillText('!', e.x, top - 18) }
    if (e.st === 'dizzy') { c.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) star(c, e.x + Math.cos(w.t * 4 + i * 2.1) * (e.r + 5), e.y - e.r * 0.7 + Math.sin(w.t * 4 + i * 2.1) * 8, 6.5) }
    if (e.weak > 0) { c.strokeStyle = '#ff6ad5'; c.lineWidth = 3; c.beginPath(); c.arc(e.x, e.y, e.r * 0.55 + Math.sin(w.t * 9) * 2, 0, TAU); c.moveTo(e.x - e.r * 0.8, e.y); c.lineTo(e.x + e.r * 0.8, e.y); c.moveTo(e.x, e.y - e.r * 0.8); c.lineTo(e.x, e.y + e.r * 0.8); c.stroke() } }
}
