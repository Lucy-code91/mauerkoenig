// Besondere Kräfte: legendäre Funde und Richtungen der Knöpfe
import { tr } from './i18n.js'
import * as G from './state.js'
import * as W from './world.js'
import { w } from './world.js'
import * as Foes from './foes.js'
import * as Party from './party.js'
import { glow } from './farbe.js'
import { sfx } from './audio.js'
const R = Math.random, TAU = Math.PI * 2, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), C = Math.cos, S = Math.sin
const live = (o, r) => w.foes.filter(e => !e.dead && dist(e, o) < r + e.r)
let fire = [], bolts = [], n5 = 0, starT = 0, palT = 0, runT = 0
export function clear() { fire = []; bolts = []; starT = 0; w.whirl = 0 }
const burn = (e, k, s = 3) => { e.dot = { t: s, d: W.heroBite() * k / s, n: 0 } }
export const poison = (e, lv) => burn(e, 1.6 + lv * 0.5, 5)
function lightning(from, n, dmg) {
  let a = from; const hit = [from]; sfx('spit')
  for (let i = 0; i < n; i++) { const b = w.foes.filter(e => !e.dead && !hit.includes(e) && dist(e, a) < 190).sort((p, q) => dist(p, a) - dist(q, a))[0]; if (!b) break; hit.push(b); bolts.push({ a: { x: a.x, y: a.y }, b: { x: b.x, y: b.y }, t: 0, s: R() * 99 }); Foes.hit(b, dmg, w.hero, { sure: 1 }); a = b }
}
// Der eigene Biss sitzt
export function bite(e) {
  const v = W.heroBite()
  if (G.leg('bernstein') && ++n5 % 5 === 0) lightning(e, 3, v * 1.1)
  if (G.leg('reif')) e.slow = Math.max(e.slow || 0, 1.6)
  if (G.leg('rudel') && !e.dead) for (const p of Party.list) if (!p.down && dist(p, e) < 420) { bolts.push({ a: { x: p.x, y: p.y }, b: { x: e.x, y: e.y }, t: 0, bite: 1 }); Foes.hit(e, G.compBite(p.l) * 0.4, p, { sure: 1 }) }
}
export function killed(e) {
  if (G.leg('sonne') && !e.mini) { W.heal(0.08); if (w.sun > 0) w.sun = Math.min(w.sun + 4, 60) }
  if (G.leg('stern')) starT = 6
}
export function hurt(e) { const k = 3; if (G.leg('igel') && e && !e.dead && e.max) { Foes.hit(e, W.heroBite() * k, w.hero, { sure: 1 }); W.burst(e.x, e.y, '#e4c998', 8, 140) } }
export function dodged() { if (!G.leg('puste')) return; for (const k in w.cd) w.cd[k] = Math.max(0, w.cd[k] - 2); W.burst(w.hero.x, w.hero.y, '#ffffff', 9, 90) }
export function tailBoom(x, y) { if (!G.leg('knall')) return; w.shake = 12; sfx('slam'); w.waves.push({ x, y, r: 10, to: 150, t: 0, col: '#ffb347' }); W.burst(x, y, '#ffb347', 30, 260); W.burst(x, y, '#ffffff', 14, 160); for (const e of live({ x, y }, 140)) { Foes.hit(e, W.heroBite() * 4, w.hero, { sure: 1 }); Foes.stun(e, 1.4) } }
export function ambush() { return w.tarn > 0 ? Math.max(G.leg('kapuze') ? 5 : 1, G.dir('tarn') === 'hinterhalt' ? 3 : 1) : 1 }
export function pull(e, r) { const h = w.hero, d = dist(e, h); if (d > r && !e.champ && !(e.F?.still)) { e.x = h.x + (e.x - h.x) / d * r; e.y = h.y + (e.y - h.y) / d * r } }
export function update(dt) {
  const h = w.hero
  // Sprint: Feuerspur und Rammen
  if (w.dash > 0) { if (G.leg('glutfinger') && (!fire.length || dist(fire[fire.length - 1], h) > 20)) fire.push({ x: h.x, y: h.y, t: 0, n: 0 }); if (G.dir('sprint') === 'ramm') for (const e of live(h, 24)) if (!w.rammed?.includes(e)) { (w.rammed ||= []).push(e); Foes.hit(e, W.heroBite() * (1.3 + G.sk('sprint') * 0.35), h, { sure: 1 }); Foes.stun(e, 0.9); w.shake = 6; sfx('slam') } } else w.rammed = null
  for (const f of fire) { f.t += dt; if ((f.n -= dt) <= 0) { f.n = 0.4; for (const e of live(f, 20)) Foes.hit(e, W.heroBite() * 0.45, h, { sure: 1, still: 1 }) } } fire = fire.filter(f => f.t < 3)
  if (w.whirl > 0) { w.whirl -= dt; w.spin = Math.max(w.spin, 0.12); if ((w.whT = (w.whT || 0) - dt) <= 0) { w.whT = 0.32; const r = 84; w.waves.push({ x: h.x, y: h.y, r: 20, to: r, t: 0.2, col: '#d9c2ff', a: 0.5 }); for (const e of live(h, r)) Foes.hit(e, W.heroBite() * (0.4 + G.sk('wirbel') * 0.13), h, { sure: 1, still: 1 }); if (w.fight) W.spinBoss(0.35); for (const e of [...w.prey]) if (dist(e, h) < r) W.hitPrey(e, 1) } }
  for (const e of w.foes) { if (e.slow > 0) e.slow -= dt; const d = e.dot; if (d && !e.dead) { d.t -= dt; if ((d.n -= dt) <= 0) { d.n = 0.5; Foes.hit(e, d.d * 0.5, h, { sure: 1, still: 1 }); W.burst(e.x, e.y - 6, '#ff9a3a', 2, 40) } if (d.t <= 0) e.dot = null } }
  if (starT > 0) { starT -= dt; for (let i = 0; i < 3; i++) { const o = star(i); for (const e of live(o, 12)) if (!(e.starT > w.t)) { e.starT = w.t + 0.45; Foes.hit(e, W.heroBite() * 0.6, h, { sure: 1, still: 1 }) } } }
  if (w.tarn > 0 && G.dir('tarn') === 'schatten') w.hp = Math.min(G.D.hp, w.hp + G.D.hp * 0.03 * dt)
  if (w.ruf > 0 && G.dir('ruf') === 'jagd' && (palT -= dt) <= 0) { palT = 0.5; const L = live(h, 260), p = w.pals[Math.floor(R() * w.pals.length)]; if (L.length && p) { const e = L[Math.floor(R() * L.length)]; p.teleport(e.x + (R() - 0.5) * 40, e.y + e.r + 6); p.a = Math.atan2(e.y - p.y, e.x - p.x); p.bite = 1; Foes.hit(e, W.heroBite() * (0.3 + G.sk('ruf') * 0.08), p, { sure: 1 }) } }
  for (const b of bolts) b.t += dt * (b.bite ? 5 : 3.4); bolts = bolts.filter(b => b.t < 1)
}
const star = i => { const a = w.t * 4.6 + i / 3 * TAU; return { x: w.hero.x + C(a) * 58, y: w.hero.y + S(a) * 48, a } }
export function drawUnder(c) { for (const f of fire) { const k = Math.min(1, (3 - f.t) * 1.5), q = 0.8 + S(w.t * 14 + f.x) * 0.2; glow(c, f.x, f.y, 30 * q, '#ff6a1e', 0.7 * k, 1); glow(c, f.x, f.y - 5 * q, 15 * q, '#ffe08a', 0.9 * k, 1) } }
export function draw(c) {
  for (const b of bolts) { const { a, b: e } = b; c.save(); c.globalAlpha = 1 - b.t; c.lineCap = 'round'; if (b.bite) { c.strokeStyle = '#b6f29a'; c.lineWidth = 3; c.setLineDash([2, 9]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(e.x, e.y); c.stroke() } else for (const [w1, col] of [[9, 'rgba(255,214,90,.35)'], [3.4, '#ffe58a'], [1.4, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w1; c.beginPath(); c.moveTo(a.x, a.y - 6); for (let i = 1; i < 6; i++) { const k = i / 6, j = S(b.s + i * 7.3 + Math.floor(b.t * 5) * 3) * 15; c.lineTo(a.x + (e.x - a.x) * k + j, a.y - 6 + (e.y - a.y) * k + S(b.s * 2 + i * 5.1) * 11) } c.lineTo(e.x, e.y - 6); c.stroke() } c.restore() }
  if (starT > 0) for (let i = 0; i < 3; i++) { const o = star(i), k = Math.min(1, starT); glow(c, o.x, o.y, 20, '#d9a8ff', 0.8 * k, 1); c.save(); c.globalAlpha = k; c.translate(o.x, o.y); c.rotate(o.a * 1.7); c.fillStyle = '#fff'; c.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 3.4 : 9, a = j / 8 * TAU; c.lineTo(C(a) * r, S(a) * r) } c.fill(); c.restore() }
  for (const e of w.foes) if (e.slow > 0 && !e.dead) glow(c, e.x, e.y, e.r * 1.6, '#9be0ff', 0.4, 1)
  if (w.ruf > 0 && G.dir('ruf') === 'schutz') { c.strokeStyle = `rgba(160,230,255,${0.45 + S(w.t * 6) * 0.15})`; c.lineWidth = 3; c.beginPath(); c.ellipse(w.hero.x, w.hero.y, 34, 28, 0, 0, TAU); c.stroke() }
}
