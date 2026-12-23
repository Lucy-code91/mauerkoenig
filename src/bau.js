// Der tiefe Bau: sieben Räume pro Tiefe, Startstufe frei wählbar, nach jedem Raum die Wahl «weiter» oder «heim»
import { tr } from './i18n.js'
import * as G from './state.js'
import * as Loot from './loot.js'
import { area, foesOf } from './data.js'
import * as W from './world.js'
import { w } from './world.js'
import * as V from './village.js'
import * as Foes from './foes.js'
import * as Party from './party.js'
import * as Beute from './beute.js'
import * as Story from './story.js'
import { Liz, lookOf, extra } from './lizard.js'
import { glow, ball, schatten } from './farbe.js'
import { sfx } from './audio.js'
const R = Math.random, TAU = Math.PI * 2, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pick = a => a[Math.floor(R() * a.length)]
export const ROOMS = 7, BW = 640, BH = 820
export const lvOf = d => 5 + 3 * d
export const open = () => G.S.lvl >= 8 || G.S.max >= 1
// Wie stark ist die Heldin wirklich, ausgedrückt als Gegnerstufe? Mitte aus Biss und Zähigkeit (Fähigkeiten und Funde zählen mit)
export function power() {
  let a = 1, b = 2000; while (b - a > 0.1) { const m = (a + b) / 2; if (G.biteAt(m) < G.D.bite) a = m; else b = m }
  return (a + 1 + Math.log(G.D.hp / G.D.armor / 60) / Math.log(1.07)) / 2
}
// Diese Tiefe passt zur eigenen Kraft. Das ist nur ein Vorschlag, einsteigen darf man überall
export const fit = () => Math.max(1, Math.floor((power() - 5) / 3))
export const MAX = 300
export const how = d => { const gap = lvOf(d) - power(); return gap <= -6 ? tr('ein Spaziergang') : gap <= 1 ? tr('gut machbar') : gap <= 5 ? tr('fordernd') : tr('sehr gefährlich') }
const NAME = { schwarm: tr('Krabbelsturm'), brut: tr('Brutkammer'), krone: tr('Thronsaal'), paar: tr('Hinterhalt'), steine: tr('Klingende Steine'), schatz: tr('Schatzkammer'), quelle: tr('Warme Quelle'), steinschlag: tr('Bröckelnde Decke'), katze: tr('Minkas Pfote'), hueter: tr('Der Hüter') }
const TIP = { schwarm: tr('Halte die Schwärme auf!'), brut: tr('Zerbeiss die vier Kokons, sonst schlüpft es weiter!'), krone: tr('Einer trägt hier eine Krone.'), paar: tr('Sie haben auf dich gewartet.'), steine: tr('Hör zu, dann lauf die Reihenfolge nach.'), schatz: tr('Eine Truhe, ganz allein. Seltsam …'), quelle: tr('Hier tut dir niemand etwas. Ruh dich aus.'), steinschlag: tr('Weich den Steinen aus, bis es ruhig wird!'), katze: tr('Minka hat dich gewittert! Versteck dich in den Farnen.'), hueter: tr('Er bewacht den Weg nach unten.') }
export const roomName = () => w.bau ? NAME[w.bau.kind] : ''

export function plan(d) {
  const p = ['schwarm', pick(['brut', 'steinschlag', 'steine']), 'krone', pick(['schatz', 'quelle']), pick(['brut', 'schwarm', ...(d > 1 ? ['katze'] : ['paar'])]), pick(['quelle', 'schatz', 'steine']), 'hueter']
  if (d > 1 && R() < 0.4) p[0] = 'paar'
  if (p[3] === p[5]) p[5] = p[3] === 'schatz' ? 'quelle' : 'schatz' // eine Quelle und eine Truhe gibt es jedes Mal
  if (!G.friend('fips')) p[0] = 'schwarm'
  return p
}
export function start(d) {
  Beute.sweep(); G.S.bau.wahl = d; G.S.bau.runs++
  w.bau = { d, n: 1, plan: plan(d), items: [], glit: 0, scales: 0, kills: 0, depths: 0 }; w.hp = G.D.hp; w.tails = G.D.tails; w.cd = {}; Party.healAll(1); room()
}
function room() {
  const B = w.bau, ox = -40000, oy = 20000, k = B.kind = B.plan[B.n - 1], Lv = lvOf(B.d) + Math.floor(B.n / 4)
  const L = { i: 0, ti: Math.min(12, Math.floor(G.lvIdx(Lv))), cave1: 1, bau: 1, zu: 1, art: ['moos', 'erde', 'stein', 'eis'][B.d % 4], seed: B.d * 31 + B.n * 7 + G.S.bau.runs, ox, oy, w: BW, h: BH, nest: { x: ox + 320, y: oy + 9000 }, A: area(0), bmp: null, live: 0, sunT: 1e9, suns: [], bushes: [], mounds: [], water: [], pads: [], digs: [], items: [], crystals: [], stones: [], chest: { x: 0, y: 0 }, view: null, cave: null, npc: null }
  const at = (x, y) => ({ x: ox + x, y: oy + y })
  Object.assign(B, { L, Lv, st: 'go', t: 0, wave: 0, next: 1.4, tip: 0, up: at(320, 118), home: at(320, 706), chest: null, dieb: null, spring: null, guest: null, seq: null })
  if (k === 'katze') for (const [x, y] of [[170, 260], [470, 260], [320, 420], [160, 570], [480, 570]]) L.bushes.push({ ...at(x, y), r: 50, s: x, fl: null })
  if (k === 'steine') { for (let i = 0; i < 4; i++) L.stones.push({ ...at(200 + (i % 2) * 240, 330 + (i >> 1) * 190), c: ['#ff7a5a', '#ffc93c', '#7be08a', '#6fb7ff'][i], lit: 0 }); const a = [0, 1, 2, 3].sort(() => R() - 0.5); B.seq = { l: [...a.slice(0, 3), ...(B.d > 3 ? [a[Math.floor(R() * 2)]] : [])], st: 'show', t: -1.4, pos: 0, last: -1, shown: -1 } }
  if (k === 'schatz') B.chest = { ...at(320, 330), open: 0 }
  if (k === 'quelle') B.spring = { ...at(320, 390), r: 92 }
  W.load(0, at(320, 640), L); w.inv = 1.6; W.syncPals()
  Party.list.forEach((p, i) => p.teleport(ox + 320 + (i ? 44 : -44), oy + 668))
  B.guest = Story.guest(k, B); if (B.guest) Object.assign(B.guest, at(B.kind === 'quelle' ? 200 : 320, B.kind === 'quelle' ? 330 : 250))
  if (k === 'brut') for (const [x, y] of [[180, 250], [460, 250], [170, 500], [470, 500]]) Foes.make('kokon', Lv, L, at(x, y), { mini: 1 }).brut = pick(minis())
  if (k === 'krone') { const e = Foes.make(pick(big()), Lv, L, at(320, 240), { ring: 1, elite: 1, hp: 1.1 }); e.a = 1.57; swarm(4) }
  if (k === 'paar') { for (const x of [210, 430]) Foes.make(pick(big()), Lv, L, at(x, 260), { ring: 1, hp: 1.1 }).a = 1.57; swarm(4) }
  if (k === 'hueter') { const e = Foes.make(pick(big()), Lv, L, at(320, 240), { ring: 1, champ: 1, hp: 1.05, name: B.d % 10 === 0 ? tr('Der blasse Wächter') : tr('Hüter der Wärme') }); e.a = 1.57; B.next = 7 }
  if (k === 'katze') { W.minka(); w.enemies.at(-1).n = 5 }
}
const minis = () => ['krabbler', 'flitzer', ...(w.bau.d > 1 ? ['spucker'] : []), ...(w.bau.d > 2 ? ['brummer'] : [])]
const big = () => foesOf(w.bau.L.ti).filter(k => k !== 'klappe')
function swarm(n, k) {
  const L = w.bau.L, kinds = minis(), a0 = R() * TAU
  for (let i = 0; i < n; i++) { let a = a0 + i / n * TAU * 0.7, p; for (let q = 0; q < 8; q++) { p = { x: L.ox + BW / 2 + Math.cos(a) * BW * 0.38, y: L.oy + BH / 2 + Math.sin(a) * BH * 0.38 }; if (dist(p, w.hero) > 170) break; a += 0.8 } Foes.make(k || (R() < 0.6 ? kinds[w.bau.wave % kinds.length] : pick(kinds)), w.bau.Lv, L, p, { mini: 1 }); W.dust(p.x, p.y, 3) }
}
const left = () => w.foes.filter(e => !e.dead).length
export const glitter = v => { w.bau.glit += v; return v }
export function killed() { w.bau.kills++ }

export function update(dt) {
  const B = w.bau, h = w.hero, L = B.L; if (W.here() !== L) return
  B.t += dt;  if (!B.tip && B.t > 0.5) { B.tip = 1; W.on.toast(TIP[B.kind], B.kind === 'katze' ? 'bad' : '') }
  if (B.guest) { const g = B.guest; g.liz ||= new Liz(g.x, g.y, 0.85, lookOf(g.l), 1.57); if (g.l.tail !== undefined) g.liz.tail = g.l.tail; g.liz.a = Math.atan2(h.y - g.y, h.x - g.x); g.liz.mood = B.st === 'go' && B.kind === 'schwarm' ? 'angst' : 'froh'; g.liz.update(dt, 0, 0) }
  if (B.st === 'clear') { if ((B.wait -= dt) <= 0 && !w.near) { B.st = 'exit' } return }
  if (B.st === 'exit') return
  B.next -= dt; const k = B.kind
  if (k === 'schwarm') { if (B.wave < 3 && B.next <= 0 && left() <= 2) { const n = Math.min(15, 8 + B.wave * 2 + Math.floor(B.d / 2)); swarm(n); B.wave++; B.next = 1.2; sfx('call'); W.float(h.x, h.y - 50, tr('Welle {0} von 3', B.wave), '#ffe27a', 1) } if (B.wave === 3 && !left()) clear() }
  if ((k === 'brut' || k === 'krone' || k === 'paar') && B.t > 0.6 && !left()) clear()
  if (k === 'hueter') { const boss = w.foes.find(e => e.champ && !e.dead); if (boss && B.next <= 0) { B.next = 11; if (w.foes.length < 9) swarm(3 + Math.min(3, Math.floor(B.d / 3))) } if (!boss && B.t > 0.6) { for (const e of w.foes) if (e.mini && !e.dead) { e.dead = 1; e.t = 0.35; W.burst(e.x, e.y, e.col, 7, 120) } clear() } }
  if (k === 'katze' && B.t > 1 && !w.enemies.length) clear()
  if (k === 'steinschlag') {
    if (B.t > 18) { if (!w.rain.length) clear() } else if (B.next <= 0) { B.next = Math.max(0.3, 0.75 - B.t * 0.02 - B.d * 0.02); const aim = R() < 0.45, p = aim ? { x: h.x + (w.vx || 0) * 0.5, y: h.y + (w.vy || 0) * 0.5 } : { x: L.ox + 110 + R() * 420, y: L.oy + 130 + R() * 560 }; w.rain.push({ ...p, r: 34 + R() * 22, t: 0, warn: 1.05, e: { L: B.Lv, F: { dmg: 0.16 }, name: tr('Steinschlag'), max: 1, dead: 1, k0: 'laufk', x: p.x, y: p.y }, rock: 1 }); if (R() < 0.3) W.drop(p.x, p.y, 0.5, L.ti) }
  }
  if (k === 'quelle') { if (dist(B.spring, h) < B.spring.r) { w.hp = Math.min(G.D.hp, w.hp + G.D.hp * dt * 0.35); w.poison = 0; Party.healAll(dt * 0.35); B.bath = (B.bath || 0) + dt; if (R() < dt * 7) W.burst(h.x, h.y, '#ffffff', 1, 40) } if (B.t > 1.2 && (w.hp > G.D.hp * 0.98 || B.bath > 3) && !Story.pending(B)) clear() }
  if (k === 'steine') stones(dt)
  if (k === 'schatz') treasure(dt)
}
function stones(dt) {
  const B = w.bau, q = B.seq, S = B.L.stones, h = w.hero; for (const s of S) s.lit = Math.max(0, s.lit - dt)
  if (q.st === 'show') { q.t += dt; const i = Math.floor(q.t / 0.75); if (i >= 0 && i !== q.shown) { q.shown = i; if (i < q.l.length) { S[q.l[i]].lit = 0.55; sfx('eat', q.l[i] * 2) } else { q.st = 'play'; q.pos = 0; q.shown = -1 } } return }
  const on = S.findIndex(s => dist(s, h) < 38)
  if (on >= 0 && on !== q.last && left() < 1) { if (on === q.l[q.pos]) { S[on].lit = 0.8; sfx('eat', on * 2); if (++q.pos >= q.l.length) { gift(2, 1); return clear() } } else { sfx('no'); W.on.toast(tr('Falscher Ton! Das hat jemanden geweckt.'), 'bad'); swarm(4); q.st = 'show'; q.t = -1.6; q.shown = -1 } }
  q.last = on
}
// Belohnung aus Truhe oder Steinen: Glitzer und Funde
function gift(n, min = 0) { const p = w.bau.chest || { x: w.bau.L.ox + 320, y: w.bau.L.oy + 420 }; for (let i = 0; i < 8; i++) W.drop(p.x, p.y, 0.9, w.bau.L.ti); for (let i = 0; i < n; i++) if (i < min || R() < 0.5) { const r = R(); Beute.put(p.x, p.y, Loot.roll(r < 0.02 ? 2 : r < 0.42 ? 1 : 0, w.bau.Lv)) } }
// Schatzkammer: Die Truhe ist schon halb leer, jemand rennt mit dem Sack davon
function treasure(dt) {
  const B = w.bau, h = w.hero, L = B.L
  if (!B.dieb && !B.chest.open) { if (dist(B.chest, h) < 150) { const l = { fix: 'rauk', r: 1, seed: 3 }, z = new Liz(B.chest.x, B.chest.y - 34, 0.95, lookOf(l), -1.57); B.dieb = { z, l, hp: 3, t: 15, a: Math.atan2(B.chest.y - h.y, B.chest.x - h.x), hurt: 0, o: extra(l) }; B.chest.open = 1; sfx('warn'); W.on.toast(tr('Diebstahl! Halte den Schurken mit dem Schal auf!'), 'bad') } return }
  const D = B.dieb; if (!D) return; const z = D.z; D.t -= dt; D.hurt = Math.max(0, D.hurt - dt)
  const mx = L.ox + BW / 2, my = L.oy + BH / 2, ux = (z.x - mx) / (BW * 0.42), uy = (z.y - my) / (BH * 0.42), edge = Math.hypot(ux, uy); let a = Math.atan2(z.y - h.y, z.x - h.x)
  if (edge > 0.72) { const side = Math.sign(Math.cos(a) * -uy + Math.sin(a) * ux) || 1; a = Math.atan2(uy, ux) + side * (1.57 + (edge - 0.72) * 2.2) }
  D.a += Math.atan2(Math.sin(a - D.a), Math.cos(a - D.a)) * Math.min(1, dt * 6); const tired = D.t % 4 < 1.3, sp = D.hurt > 0 ? 20 : tired ? 70 : G.D.speed * 0.98; z.mood = tired ? 'angst' : 'wut'
  z.update(dt, Math.cos(D.a) * sp, Math.sin(D.a) * sp); { const q = Math.hypot((z.x - mx) / (BW * 0.43), (z.y - my) / (BH * 0.43)); if (q > 1) z.teleport(mx + (z.x - mx) / q, my + (z.y - my) / q) } if (R() < dt * 8) W.burst(z.x, z.y, '#ffd6f2', 1, 40)
  if (dist(z, h) < 36 && w.biteT <= 0 && D.hurt <= 0) { w.biteT = 0.4; h.bite = 1; D.hp--; D.hurt = 0.45; sfx('chomp'); W.burst(z.x, z.y, '#ffe27a', 8, 120); W.drop(z.x, z.y, 0.8, L.ti) }
  if (D.hp <= 0) { G.S.stats.raub++; B.chest.x = z.x; B.chest.y = z.y; gift(2, 1); B.chest = { x: L.ox + 320, y: L.oy + 330, open: 1 }; B.dieb = null; const g = Story.caught(B, z); if (g) { B.guest = g; g.x = z.x; g.y = z.y; g.liz = z } else W.on.toast(tr('«Schon gut, schon gut! Behalt den Sack!»'), 'good'); return clear() }
  if (D.t <= 0) { B.dieb = null; W.dust(z.x, z.y, 14); W.on.toast(tr('Weg ist er, samt dem Sack. Beim nächsten Mal!'), 'bad'); clear() }
}
function clear() {
  const B = w.bau; if (B.st !== 'go') return; B.st = 'clear'; B.wait = 1.1; w.shots = []; w.rain = []; G.S.bau.rooms++; Story.count(B.kind); Party.wish('bau', B.n === 3 ? 1 : 0); sfx('level'); W.heal(0.15); Party.healAll(0.35)
  w.waves.push({ x: w.hero.x, y: w.hero.y, r: 10, to: 320, t: 0, col: '#ffe27a' })
  if (B.n === ROOMS) { B.wait = 2; B.depths++; const first = B.d > G.S.bau.best; G.S.bau.best = Math.max(G.S.bau.best, B.d); const sc = first ? 2 + Math.floor(B.d / 2) : 1; B.scales += sc; const L = B.L; for (let i = 0; i < 12; i++) W.drop(L.ox + 320, L.oy + 330, 1, L.ti); Beute.put(L.ox + 320, L.oy + 330, Loot.roll(first && B.d % 5 === 0 || R() < 0.07 ? 2 : 1, B.Lv)); W.on.toast(tr('Tiefe {0} geschafft! +{1} Schuppen', B.d, sc), 'gold'); if (Story.olm(B)) B.guest = Story.olm(B) }
  else W.on.toast(tr('Raum geschafft!'), 'good')
  G.S.bau.halt = { d: B.d, n: B.n, glit: B.glit, scales: B.scales, items: B.items } // falls das Spiel jetzt geschlossen wird
}
export function next() { const B = w.bau; if (B.n === ROOMS) { B.d++; B.n = 1; B.plan = plan(B.d); w.tails = Math.max(w.tails, 1) } else B.n++; room() }
// Schluss: heil heim (alles) oder K. o. (die bessere Hälfte)
export function end(ko) {
  const B = w.bau; if (!B) return; Beute.sweep(); const all = B.items.sort((a, b) => Loot.score(b) + b.t * 2 - Loot.score(a) - a.t * 2), items = ko ? all.slice(0, Math.ceil(all.length / 2)) : all, glit = B.glit * (ko ? 0.5 : 1), r = { d: B.d, n: B.n, ko, glitter: glit, scales: B.scales, items, lost: all.length - items.length, kills: B.kills, done: B.depths }
  G.S.glitter += glit; G.S.scales += B.scales; delete G.S.bau.halt; w.bau = null
  const n = W.chunk(0).nest; W.load(0, { x: n.x + HOME[0] + 20, y: n.y + HOME[1] + 66 }); w.hp = Math.max(w.hp, G.D.hp * 0.7); w.tails = Math.max(w.tails, 1); w.inv = 3; Party.healAll(0.7); W.syncPals(); Object.assign(r, Beute.keepAll(items)); W.on.bauEnd(r); return r
}
// Nach einem Neustart mitten im Bau: Die Beute bis zum letzten geschafften Raum ist gerettet
export function rescue() { const q = G.S.bau.halt; if (!q) return null; delete G.S.bau.halt; G.S.glitter += q.glit; G.S.scales += q.scales; return q }
export const HOME = [-215, 160]
export const entrance = () => { const n = W.chunk(0).nest; return { x: n.x + HOME[0], y: n.y + HOME[1] } }

// ---------- Was gerade in Reichweite ist ----------
export function near() {
  const B = w.bau, h = w.hero; if (!B) return null
  const s = Story.near(); if (s) return s
  if (B.st !== 'exit') return null
  if (dist(B.up, h) < 74) return B.n === ROOMS ? { k: 'tiefer', label: tr('Weiter in Tiefe {0}', B.d + 1), sub: tr('Gegner Stufe {0}, {1}', lvOf(B.d + 1), how(B.d + 1)) } : { k: 'tiefer', label: tr('Weiter'), sub: tr('Raum {0} von 7: {1}', B.n + 1, NAME[B.plan[B.n]]) }
  if (dist(B.home, h) < 74) return { k: 'heim', label: tr('Mit der Beute heim'), sub: tr('Du behältst alles') }
  return null
}
export const target = () => w.bau?.st === 'exit' ? w.bau.up : null
export function lights() {
  const B = w.bau, o = []; if (!B) return o; if (B.st === 'exit') o.push({ ...B.up, r: 170 }, { ...B.home, r: 150 }); if (B.chest) o.push({ ...B.chest, r: 120 }); if (B.spring) o.push({ ...B.spring, r: 240 }); if (B.guest) o.push({ x: B.guest.x, y: B.guest.y, r: 130 }); if (B.dieb) o.push({ x: B.dieb.z.x, y: B.dieb.z.y, r: 95 })
  for (const s of B.L.stones) o.push({ ...s, r: s.lit > 0 ? 130 : 70 }); for (const f of B.L.bushes) o.push({ ...f, r: 80 }); for (const i of Beute.list) o.push({ x: i.x, y: i.y, r: 60 + i.it.t * 35 }); o.push({ x: B.L.ox + 320, y: B.L.oy + 410, r: 300 }); return o
}

// ---------- Zeichnen ----------
export function drawUnder(c) {
  const B = w.bau, t = w.t; if (!B) return
  for (const s of B.L.stones) V.runeStone(c, s, t)
  if (B.spring) { const s = B.spring; glow(c, s.x, s.y, 170, '#ffb35a', 0.4, 1); for (const [k, f] of [[1.1, '#3a4a4a'], [1, '#1f7f86'], [0.86, '#3fb3ac'], [0.6, '#8be4d2']]) { c.fillStyle = f; c.beginPath(); c.ellipse(s.x, s.y, s.r * k, s.r * k * 0.72, 0, 0, TAU); c.fill() } c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.ellipse(s.x + 12, s.y - 6, s.r * 0.8 * q, s.r * 0.56 * q, 0, 0, TAU); c.stroke() } c.globalAlpha = 1; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ball(c, s.x + Math.cos(a) * s.r * 1.08, s.y + Math.sin(a) * s.r * 0.79, 13 + i * 5 % 5, 10 + i * 3 % 4, ['#7d8a86', '#66726f', '#94a19c'][i % 3]) } }
  if (B.chest) V.chest(c, B.chest, B.chest.open, false, t)
  if (B.st === 'exit') {
    glow(c, B.up.x, B.up.y, 110, '#ff9a4a', 0.55 + Math.sin(t * 3) * 0.1, 1); V.caveMouth(c, B.up, t)
    glow(c, B.home.x, B.home.y, 100, '#ffe9a0', 0.8, 1); const g = c.createLinearGradient(0, B.home.y - 170, 0, B.home.y + 20); g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(1, 'rgba(255,240,180,.5)'); c.fillStyle = g; c.beginPath(); c.moveTo(B.home.x - 18, B.home.y - 170); c.lineTo(B.home.x + 18, B.home.y - 170); c.lineTo(B.home.x + 44, B.home.y + 12); c.lineTo(B.home.x - 44, B.home.y + 12); c.fill()
    c.fillStyle = 'rgba(255,244,196,.85)'; c.beginPath(); c.ellipse(B.home.x, B.home.y + 10, 42, 19, 0, 0, TAU); c.fill()
  }
  // Fallende Brocken über den roten Kreisen
  for (const z of w.rain) if (z.rock && !z.hit) { const k = 1 - z.t / z.warn; schatten(c, z.x, z.y, z.r * (1.1 - k * 0.6), z.r * (0.8 - k * 0.45), 0.6) }
}
export function draw(c) {
  const B = w.bau; if (!B) return
  if (B.guest?.liz && B.guest.l.fix !== 'olm') B.guest.liz.draw(c, extra(B.guest.l)); else if (B.guest) olm(c, B.guest)
  if (B.dieb) { const D = B.dieb, z = D.z; z.draw(c, D.o); const x = z.p[6].x, y = z.p[6].y - 10 + Math.sin(w.t * 14) * 1.5; glow(c, x, y, 24, '#ff9be0', 0.5, 1); Beute.sack(c, x, y, 1.25, '#ff9be0'); for (let i = 0; i < 3; i++) { c.fillStyle = i < D.hp ? '#ff6a55' : 'rgba(20,33,29,.7)'; c.beginPath(); c.arc(z.x - 12 + i * 12, z.y - 32, 4, 0, TAU); c.fill() } }
  for (const z of w.rain) if (z.rock && !z.hit) { const k = 1 - z.t / z.warn; ball(c, z.x, z.y - k * k * 520, z.r * 0.72, z.r * 0.66, '#8b8478') }
}
// Der blinde Olm: riesig, blass, zusammengerollt
export function olm(c, o, s = 1) {
  const t = w.t || 0, N = 34; c.save(); c.translate(o.x, o.y); c.scale(s, s); glow(c, 0, 0, 200, '#ffd9c8', 0.35 + Math.sin(t) * 0.05, 1); schatten(c, 6, 40, 130, 70, 0.6); const P = i => { const a = -0.4 + i * 0.19, r = 104 - i * 1.5; return [Math.cos(a) * r, Math.sin(a) * r * 0.62 + Math.sin(t * 1.2 + i * 0.3) * 1.5] }
  // Glatter Schlauch: Umriss, Körper, Glanz als drei Lagen
  for (const [f, k, d] of [['#7d5a5c', 1.1, 0], ['#d9b9b4', 1, 0], ['#f3e2da', 0.78, -3.5], ['#fffaf5', 0.3, -10]]) { c.fillStyle = f; for (let i = N * 3; i >= 0; i--) { const j = i / 3, [x, y] = P(j), r = (j < 4 ? 25 + j * 1.5 : 31 * (1 - j / N * 0.8)) * k; c.beginPath(); c.ellipse(x + d * 0.6, y + d, r, r * 0.86, 0, 0, TAU); c.fill() } }
  const [x, y] = P(0); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { c.strokeStyle = '#ef8f9a'; c.lineWidth = 4 - i; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + q * (36 - i * 6), y - 12 - i * 5); c.quadraticCurveTo(x + q * (50 - i * 4), y - 20 - i * 8, x + q * (56 - i * 6) + Math.sin(t * 2 + i) * 3, y - 30 - i * 11); c.stroke() }
  for (const [f, k, d] of [['#7d5a5c', 1.08, 0], ['#dcbdb7', 1, 0], ['#f5e6df', 0.86, -3], ['#fffaf5', 0.4, -11]]) { c.fillStyle = f; c.beginPath(); c.ellipse(x + d * 0.4, y - 6 + d * 0.8, 43 * k, 27 * k, 0, 0, TAU); c.fill() } c.strokeStyle = 'rgba(160,110,110,.75)'; c.lineWidth = 2.4; for (const q of [-1, 1]) { c.beginPath(); c.arc(x + q * 19, y - 12, 5.5, 0.2, Math.PI - 0.2); c.stroke() } c.beginPath(); c.arc(x, y - 12, 20, 0.55, Math.PI - 0.55); c.stroke(); c.restore()
}
