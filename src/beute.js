// Funde in der Welt: fallen heraus, leuchten, werden eingesammelt
import { tr } from './i18n.js'
import * as G from './state.js'
import * as Loot from './loot.js'
import { TIER } from './data.js'
import * as W from './world.js'
import { w } from './world.js'
import { glow, schatten, hell, dunkel } from './farbe.js'
import { star } from './art.js'
import { sfx } from './audio.js'
const R = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export let list = []
export const queue = [] // seltene Funde, die noch gezeigt werden
export function put(x, y, it) { const a = R() * 6.28; list.push({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, t: 0, it }); if (it.t) { sfx(it.t > 1 ? 'fund' : 'glitter'); W.vibrate(it.t > 1 ? [30, 50, 30, 50, 120] : [20, 40, 30]); if (it.t > 1) { w.shake = 8; w.waves.push({ x, y, r: 10, to: 170, t: 0, col: TIER[2].col }) } } }
export function fallen(e) { const it = Loot.drop(e); if (it) put(e.x, e.y, it) }
function take(o) {
  const it = o.it, B = w.bau; sfx(it.t ? 'level' : 'buy'); W.burst(o.x, o.y, TIER[it.t].col, 10 + it.t * 8, 130)
  if (B) { B.items.push(it); W.on.toast(tr('{0} im Rucksack', Loot.nameOf(it)), it.t ? 'gold' : ''); return }
  keep(it)
}
export function keep(it) {
  const worn = G.S.fund[it.s], better = Loot.score(it) > Loot.score(worn) + 0.15, first = G.S.stats.loot === 0, sc = Loot.stow(it)
  if (sc) W.on.toast(tr('Beutel voll: Das schwächste Stück wurde zu {0} Schuppen', sc))
  if (it.t || first) queue.push(it); else W.on.toast(tr(better ? '{0} eingepackt. Besser als das, was du trägst!' : '{0} eingepackt', Loot.nameOf(it)), better ? 'good' : '')
}
// Beute aus dem Bau: still einpacken, das Schlussbild zeigt sie schon
export function keepAll(l) { let voll = 0, sc = 0; for (const it of l) { const s = Loot.stow(it); if (s) { voll++; sc += s } } return { voll, sc } }
export const sweep = () => { for (const o of list) if (!w.bau) keep(o.it); else w.bau.items.push(o.it); list = [] }
export function update(dt) {
  const h = w.hero
  for (const o of list) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 1 - dt * 4; o.vy *= 1 - dt * 4; const d = dist(o, h); if (o.t > 0.7 && (d < 84 || o.t > 9)) { const v = 260 + o.t * 25; o.x += (h.x - o.x) / d * v * dt; o.y += (h.y - o.y) / d * v * dt } if (o.t > 0.7 && d < 24) { o.done = 1; take(o) } }
  list = list.filter(o => !o.done)
}
export function draw(c, vis) {
  for (const o of list) { if (!vis(o, 160)) continue; const T = TIER[o.it.t], b = Math.sin(o.t * 3) * 2, k = Math.min(1, o.t * 3)
    if (o.it.t) { c.save(); c.globalCompositeOperation = 'lighter'; const H = (o.it.t > 1 ? 190 : 110) * k, B = o.it.t > 1 ? 17 : 10, g = c.createLinearGradient(0, o.y, 0, o.y - H); g.addColorStop(0, T.col); g.addColorStop(1, 'rgba(0,0,0,0)'); for (const [m, a] of [[1, 0.3], [0.45, 0.5]]) { c.globalAlpha = a + Math.sin(o.t * 5) * 0.06; c.fillStyle = g; c.beginPath(); c.moveTo(o.x - B * m, o.y); c.lineTo(o.x - B * 0.5 * m, o.y - H); c.lineTo(o.x + B * 0.5 * m, o.y - H); c.lineTo(o.x + B * m, o.y); c.fill() } c.restore() }
    schatten(c, o.x + 2, o.y + 8, 13, 7, 0.5); glow(c, o.x, o.y - 4, 26 + o.it.t * 8, T.col, 0.7, 1)
    sack(c, o.x, o.y - 5 - b, 1, T.col) }
}
// Säckchen mit Schleife
export function sack(c, x, y, k, col) {
  c.save(); c.translate(x, y); c.scale(k, k); const P = (f, q) => { c.fillStyle = f; c.beginPath(); c.moveTo(-3.4 * q, -7 * q); c.bezierCurveTo(-13 * q, -1 * q, -11 * q, 10 * q, 0, 10 * q); c.bezierCurveTo(11 * q, 10 * q, 13 * q, -1 * q, 3.4 * q, -7 * q); c.closePath(); c.fill() }; P('#3a2614', 1.14); P('#a9713a', 1); c.translate(-1.6, -0.6); P('#cf9a5a', 0.66); c.translate(1.6, 0.6); c.fillStyle = '#7a4a22'; c.beginPath(); c.moveTo(-6, -12); c.lineTo(6, -12); c.lineTo(3.4, -6); c.lineTo(-3.4, -6); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(-5, -8, 10, 3.4, 1.7); c.fill(); star(c, 0, 2.4, 4.6); c.restore()
}
