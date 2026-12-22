// Die zusammenhängende Welt: Lage der Gebiete im Raster und ihr Inhalt.
// Alles ist aus der Gebietsnummer berechnet, der Hintergrund-Prozess kommt so auf dasselbe Ergebnis.
import { area, rng } from './data.js'
export const CW = 1600, CH = 2100, M = 60
const TAU = Math.PI * 2, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const FIX = [[0, 0], [0, -1], [-1, -1], [-1, -2], [0, -2], [0, -3], [0, -4]]
// Ab Gebiet 7 schlängelt sich der Weg in Fünferspalten nach Osten
export function grid(i) { if (i < 7) return FIX[i]; const k = i - 7, c = 1 + Math.floor(k / 5), r = k % 5; return [c, c % 2 ? -4 + r : -r] }
export function indexOf(gx, gy) { if (gx < 1) return FIX.findIndex(f => f[0] === gx && f[1] === gy); if (gy < -4 || gy > 0) return -1; return 7 + (gx - 1) * 5 + (gx % 2 ? gy + 4 : -gy) }
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]
export const neighbour = (i, d) => { const [x, y] = grid(i); return indexOf(x + DIRS[d][0], y + DIRS[d][1]) }
export const dirTo = (i, j) => DIRS.findIndex((_, d) => neighbour(i, d) === j)
export const areaAt = (x, y) => indexOf(Math.floor(x / CW), Math.floor(y / CH))
export function sideMid(i, d, inward = 0) { const [x, y] = grid(i), [dx, dy] = DIRS[d]; return { x: x * CW + CW / 2 + dx * (CW / 2 - inward), y: y * CH + CH / 2 + dy * (CH / 2 - inward) } }
// Wächter sitzt am Durchgang zum nächsten Gebiet
export const guardPos = i => sideMid(i, dirTo(i, i + 1), 82)
export const arenaPos = i => sideMid(i, dirTo(i, i + 1), 340)

// Rund um die Heimritze: Kampfring-Tor, Steckbrief-Brett, Eiersand
export const HOME = { ring: [-205, -95], board: [172, -52], eggs: [-112, 62], food: [96, 74], gems: [-40, 104] }
const cache = new Map()
export function layout(i) {
  if (cache.has(i)) return cache.get(i)
  const A = area(i), q = rng(i * 131 + 5), [gx, gy] = grid(i), ox = gx * CW, oy = gy * CH
  const nest = { x: ox + CW / 2, y: oy + CH / 2 }
  const L = { i, ox, oy, w: CW, h: CH, nest, suns: [], bushes: [], mounds: [], water: [], pads: [], digs: [], items: [], view: null, cave: null, npc: null, lair: null }
  const all = [{ ...nest, r: i ? 140 : 345 }]
  for (let d = 0; d < 4; d++) if (neighbour(i, d) >= 0) all.push({ ...sideMid(i, d, 60), r: 120 })
  if (dirTo(i, i + 1) >= 0) all.push({ ...arenaPos(i), r: 90 })
  const put = (r, gap = 16) => { for (let k = 0; k < 90; k++) { const p = { x: ox + 70 + r + q() * (CW - 140 - r * 2), y: oy + 70 + r + q() * (CH - 140 - r * 2), r }; if (all.every(o => dist(o, p) > o.r + r + gap)) { all.push(p); return p } } return null }
  const many = (n, r, f) => { for (let k = 0; k < n; k++) { const p = put(r); if (p) f(p) } }
  if (A.feat.includes('water')) {
    const pond = p => { L.water.push({ ...p, big: 1 }); for (let k = 0; k < Math.floor(p.r / 24) * 3; k++) { const a = q() * TAU, d = Math.sqrt(q()) * (p.r - 34), s = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 30 + q() * 13, a: q() * 6, f: q() < 0.35 }; if (L.pads.every(o => dist(o, s) > o.r + s.r - 3)) L.pads.push(s) } }
    many(1, 230, pond); many(3, 150, pond)
  }
  const sun = (p, on) => { all.push(p); L.suns.push({ ...p, r: 62, on, k: on }) }
  if (i === 0) { sun({ x: nest.x + 340, y: nest.y + 280, r: 62 }, 1); sun({ x: nest.x - 360, y: nest.y - 290, r: 62 }, 1) } else { const p = put(62); if (p) L.suns.push({ ...p, on: 1, k: 1 }) }
  // Geheimnisse zuerst, damit sie sicher Platz finden
  const v = put(50); L.view = v; L.cave = put(48); many(2, 26, p => L.digs.push({ ...p, id: 't' + L.digs.length, p: 0 }))
  L.npc = i === 0 ? { x: nest.x + 205, y: nest.y + 160 } : put(48)
  many(7, 62, p => L.suns.push({ ...p, on: q() < 0.55 ? 1 : 0, k: 0 }))
  if (A.feat.includes('hot')) many(12, 56, p => L.water.push(p))
  if (A.feat.includes('dig')) many(10, 40, p => L.mounds.push({ ...p, s: q() * 999 | 0, left: 1, p: 0, re: 0 }))
  if (A.feat.includes('bush')) many(12, 50, p => L.bushes.push({ ...p, s: q() * 999 | 0, fl: [null, '#9b7bd6', '#e58fc0', '#f3e9ff'][Math.floor(q() * 4)] }))
  many(6, 16, p => L.items.push(p))
  // Versteck des Anführers (zuletzt, damit alle anderen Orte bleiben, wo sie sind)
  { const far = i ? 520 : 680; for (const [r, g] of [[74, 10], [74, 10], [74, 10], [56, 4], [56, 4], [44, 0], [40, 0]]) { const n = all.length, p = put(r, g); if (!p) continue; if (!L.lair || dist(p, nest) > dist(L.lair, nest)) L.lair = p; if (dist(L.lair, nest) > far) break; all.length = n } }
  if (cache.size > 40) cache.clear()
  cache.set(i, L); return L
}
// Höhle: kleiner Raum weit ausserhalb der Karte
export function caveLayout(i) {
  const ox = -40000, oy = 0, w = 640, h = 820, q = rng(i * 77 + 3)
  const L = { i, cave1: 1, ox, oy, w, h, nest: { x: ox + 320, y: oy + 730 }, suns: [], bushes: [], mounds: [], water: [], pads: [], digs: [], items: [], view: null, cave: null, npc: null, kind: i % 3, chest: { x: ox + 320, y: oy + 130 }, crystals: [], stones: [] }
  if (L.kind === 0) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.5; L.crystals.push({ x: ox + 320 + Math.cos(a) * (170 + q() * 40), y: oy + 420 + Math.sin(a) * (170 + q() * 40), hp: 3, c: ['#7fe3ff', '#ff9be0', '#b9a2ff'][k % 3] }) }
  if (L.kind === 2) for (let k = 0; k < 4; k++) L.stones.push({ x: ox + 200 + (k % 2) * 240, y: oy + 330 + (k >> 1) * 200, c: ['#ff7a5a', '#ffc93c', '#7be08a', '#6fb7ff'][k], lit: 0 })
  return L
}
