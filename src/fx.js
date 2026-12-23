// Licht und Leben: Gras, Wolken, Lichtflecken, Schwebeteilchen, Treffer
import { rng } from './data.js'
import { waterPath } from './art.js'
import { canvas, glow, schatten, hell, dunkel } from './farbe.js'
import { sun } from './light.js'
import * as W from './world.js'
import { w } from './world.js'
const TAU = Math.PI * 2, R = Math.random
const TUFT = { wall: [['#6d8f3f', '#86a551'], 60, 11], soil: [['#6f9b4c', '#8fb95c', '#5a8440'], 130, 15], compost: [['#8a9a4a', '#a07a35'], 60, 11], pond: [['#86b356', '#6f9d47', '#a3c96c'], 170, 18], tiles: [['#7fae57', '#9cc06a'], 45, 11], roof: [['#8f9a4c', '#a3ab5c'], 40, 10], ruin: [['#5f8a68', '#7aa57e'], 65, 12] }
function tufts(k) {
  if (k.tufts) return k.tufts; const q = rng(k.i * 17 + 71), [cols, n0, h] = TUFT[k.A.ground], n = n0 * 1.5, L = []
  const bad = p => [...k.water, ...k.suns].some(o => Math.hypot(o.x - p.x, o.y - p.y) < o.r + 6) || Math.hypot(k.nest.x - p.x, k.nest.y - p.y) < 95 || [k.view, k.cave, k.npc, k.lair].some(o => o && Math.hypot(o.x - p.x, o.y - p.y) < 60)
  for (let i = 0; i < n; i++) { const e = q() < 0.4, p = { x: k.ox + 40 + q() * (k.w - 80), y: k.oy + 40 + q() * (k.h - 80) }; if (e) { if (q() < 0.5) p.x = k.ox + (q() < 0.5 ? 50 + q() * 60 : k.w - 50 - q() * 60); else p.y = k.oy + (q() < 0.5 ? 50 + q() * 60 : k.h - 50 - q() * 60) } if (bad(p)) continue; L.push({ ...p, c: cols[Math.floor(q() * cols.length)], h: h * (0.7 + q() * 0.7), ph: q() * 6, b: 0, f: q() < 0.13 ? ['#fff', '#f7d154', '#e8a0c8', '#b9a2ff'][Math.floor(q() * 4)] : null }) }
  return (k.tufts = L)
}
// Grashalme weichen allem aus, was hindurchläuft
export function grass(c, vis, dt) {
  const by = {}, M = [w.hero, ...w.foes.filter(e => !e.dead), ...w.pals]
  for (const k of w.act) { if (k.cave1) continue; for (const g of tufts(k)) { if (!vis(g, 20)) continue; let push = 0; for (const o of M) { const dx = g.x - o.x, dy = g.y - o.y; if (Math.abs(dx) < 26 && Math.abs(dy) < 24) push = (dx >= 0 ? 1 : -1) * (1 - Math.hypot(dx, dy) / 36) * 15 } g.b += (push - g.b) * Math.min(1, dt * 9); (by[g.c] ||= []).push(g) } }
  c.lineCap = 'round'
  c.strokeStyle = 'rgba(10,25,15,.2)'; c.lineWidth = 3; c.beginPath(); for (const q in by) for (const g of by[q]) { c.moveTo(g.x - 5, g.y + 1); c.lineTo(g.x + 5 + sun.x, g.y + 1 + sun.y * 0.5) } c.stroke()
  for (const col in by) { c.strokeStyle = col; c.lineWidth = 2.3; c.beginPath(); for (const g of by[col]) { const s = Math.sin(w.t * 1.5 + g.ph + g.x * 0.01) * 1.8 + g.b + w.wind.k * w.wind.x * 7; for (let i = -2; i < 3; i++) { c.moveTo(g.x + i * 2.4, g.y); c.quadraticCurveTo(g.x + i * 2.8, g.y - g.h * 0.6, g.x + i * 4.6 + s, g.y - g.h * (1 - Math.abs(i) * 0.14) + Math.abs(g.b) * 0.35) } } c.stroke()
    for (const g of by[col]) if (g.f) { const s = Math.sin(w.t * 1.5 + g.ph + g.x * 0.01) * 1.8 + g.b; c.fillStyle = g.f; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(g.x + s + Math.cos(i * 1.257) * 3.2, g.y - g.h - 1 + Math.sin(i * 1.257) * 3.2, 2.2, 0, TAU); c.fill() } c.fillStyle = '#e09a25'; c.beginPath(); c.arc(g.x + s, g.y - g.h - 1, 1.7, 0, TAU); c.fill() } }
}
// Schatten von Laub und Wolken, die langsam über den Garten ziehen
let leafT, cloudT
function tiles() {
  leafT = canvas(512, 512); let c = leafT.getContext('2d'), q = rng(77)
  for (let i = 0; i < 90; i++) { const x = q() * 512, y = q() * 512, s = 26 + q() * 46, a = q() * 6; for (const ox of [0, 512, -512]) for (const oy of [0, 512, -512]) { if (x + ox < -80 || x + ox > 592 || y + oy < -80 || y + oy > 592) continue; c.save(); c.translate(x + ox, y + oy); c.rotate(a); const g = c.createRadialGradient(0, 0, s * 0.3, 0, 0, s); g.addColorStop(0, 'rgba(14,30,36,.5)'); g.addColorStop(0.75, 'rgba(14,30,36,.4)'); g.addColorStop(1, 'rgba(14,30,36,0)'); c.fillStyle = g; c.scale(1, 0.5); c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.restore() } }
  cloudT = canvas(256, 256); c = cloudT.getContext('2d'); for (const [x, y, r] of [[128, 128, 90], [75, 140, 60], [185, 135, 62], [135, 95, 62]]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(12,24,44,.55)'); g.addColorStop(1, 'rgba(12,24,44,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256) }
}
export function canopy(c, x0, y0, x1, y1) {
  if (!leafT) tiles(); const day = 1 - sun.night; if (day < 0.05 || w.event?.id === 'rain') return
  const S = 760, mx = Math.sin(w.t * 0.21) * 16 + w.t * 1.2, my = Math.cos(w.t * 0.17) * 12; c.globalAlpha = 0.2 * day
  for (let x = Math.floor((x0 - mx) / S) * S + mx; x < x1; x += S) for (let y = Math.floor((y0 - my) / S) * S + my; y < y1; y += S) c.drawImage(leafT, x, y, S, S)
  c.globalAlpha = 0.42 * day; const C = 1900, t = w.t * 26; for (let i = 0; i < 2; i++) { const px = ((i * 1100 + t) % C + C) % C, py = i * 830, X = Math.floor((x0 - px + 700) / C) * C + px, Y = Math.floor((y0 - py + 700) / C) * C + py; for (const a of [0, C]) for (const b of [0, C]) if (X + a - 380 < x1 && Y + b - 280 < y1 && X + a + 380 > x0 && Y + b + 280 > y0) c.drawImage(cloudT, X + a - 380, Y + b - 280, 760, 560) }
  c.globalAlpha = 1
}
// Hecken werfen Schatten auf den Boden
export function hedgeShade(c, k, d, CW, CH) { const v = d % 2, len = v ? CH : CW; c.save(); c.translate(k.ox + (d === 1 ? CW : 0), k.oy + (d === 2 ? CH : 0)); if (v) c.rotate(Math.PI / 2); const s = d === 0 || d === 1 ? 1 : -1, g = c.createLinearGradient(0, 0, 0, s * 125); g.addColorStop(0, 'rgba(8,20,18,.55)'); g.addColorStop(0.55, 'rgba(8,20,18,.3)'); g.addColorStop(1, 'rgba(8,20,18,0)'); c.fillStyle = g; c.fillRect(0, s > 0 ? 0 : -125, len, 125); c.restore() }
const MOTE = { wall: ['#fff7cf', '#e9dcb8'], soil: ['#fff', '#f6c9de', '#fff2a8'], compost: ['#ffe9a3', '#d8c79e'], pond: ['#eaffd0', '#fff'], tiles: ['#ffffff', '#dff5e0'], roof: ['#ffd9b0', '#fff'], ruin: ['#8fe9d6', '#cfe0ff'] }
const motes = Array.from({ length: 22 }, () => ({ x: R(), y: R(), s: 0.4 + R() * 0.8, p: R() * 6 }))
export function ambient(c, vw, vh, z, ox, oy, ground) {
  const cols = MOTE[ground], n = sun.night > 0.5; const m = (a, M) => ((a % M) + M) % M
  motes.forEach((o, i) => { const X = m(o.x * vw * 1.2 + ox * o.s * 0.9 + w.t * (6 + o.s * 9) + Math.sin(w.t * 0.7 + o.p) * 18 + w.wind.x * w.wind.k * 60, vw + 40) - 20, Y = m(o.y * vh * 1.2 + oy * o.s * 0.9 + Math.cos(w.t * 0.5 + o.p) * 22 - w.t * 3, vh + 40) - 20; if (n && i % 2) { const b = Math.max(0, Math.sin(w.t * 1.7 + o.p * 3)); c.globalAlpha = b * 0.9; c.fillStyle = '#d8ff5a'; c.beginPath(); c.arc(X, Y, 2.3, 0, TAU); c.fill(); c.globalAlpha = b * 0.22; c.beginPath(); c.arc(X, Y, 9, 0, TAU); c.fill() } else { c.globalAlpha = 0.26 + Math.sin(w.t + o.p) * 0.16; c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(X, Y, 1.4 + o.s * 1.5, 1 + o.s * (i % 3 ? 1 : 0.5), w.t * 0.6 + o.p, 0, TAU); c.fill() } }); c.globalAlpha = 1
}
export function tint(c, vw, vh) { if (sun.warm > 0.02) { const g = c.createLinearGradient(0, 0, vw, vh); g.addColorStop(0, `rgba(255,170,70,${0.24 * sun.warm})`); g.addColorStop(1, `rgba(200,70,90,${0.2 * sun.warm})`); c.fillStyle = g; c.fillRect(0, 0, vw, vh) } const v = c.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.52, vw / 2, vh / 2, Math.max(vw, vh) * 0.72); v.addColorStop(0, 'rgba(8,18,20,0)'); v.addColorStop(1, 'rgba(8,18,20,.3)'); c.fillStyle = v; c.fillRect(0, 0, vw, vh) }
// Wellen im Wasser, Schockwellen, Bissspuren
export function waves(c, dt) { for (const q of w.waves) { q.t += dt * 2.6; const k = Math.min(1, q.t), r = q.r + (q.to - q.r) * (1 - Math.pow(1 - k, 3)); c.globalAlpha = (1 - k) * (q.a || 0.8); c.strokeStyle = q.col; c.lineWidth = q.lw || 2 + 7 * (1 - k); c.beginPath(); c.ellipse(q.x, q.y, r, r * (q.sq || 1), 0, 0, TAU); c.stroke() } c.globalAlpha = 1; w.waves = w.waves.filter(q => q.t < 1) }
export function slashes(c, dt) { for (const s of w.slashes) { s.t += dt * 5.5; const k = Math.min(1, s.t); c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.globalAlpha = 1 - k * k; c.fillStyle = s.col; for (const q of [-1, 1]) { c.beginPath(); const y = q * (15 - k * 11); c.moveTo(-14, y); c.quadraticCurveTo(0, y + q * 9, 15, y); c.quadraticCurveTo(0, y + q * 3, -14, y); c.fill(); for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 8 - 3, y + q * 4); c.lineTo(i * 8, y - q * 6); c.lineTo(i * 8 + 3, y + q * 4); c.fill() } } c.strokeStyle = s.col; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.257 + s.x, r = 10 + k * 22; c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a) * (r + 8 * (1 - k)), Math.sin(a) * (r + 8 * (1 - k))) } c.stroke(); c.restore() } w.slashes = w.slashes.filter(s => s.t < 1) }
// Wasser: zwei Lichtnetze ziehen gegeneinander, dazu Glanzpunkte und Seerosenblätter
let caustT
function caustics() {
  const S = 192, q = rng(41), P = Array.from({ length: 26 }, () => [q() * S, q() * S]); caustT = canvas(S, S); const c = caustT.getContext('2d'), I = c.createImageData(S, S), D = I.data
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let a = 1e9, b = 1e9; for (const p of P) { let dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d } else if (d < b) b = d } const k = Math.max(0, 1 - (Math.sqrt(b) - Math.sqrt(a)) / 9), i = (y * S + x) * 4; D[i] = 225; D[i + 1] = 255; D[i + 2] = 245; D[i + 3] = k * k * 235 }
  c.putImageData(I, 0, 0)
}
const pads = {}
function padPic(v) {
  if (pads[v]) return pads[v]; const S = 160, p = canvas(S, S), c = p.getContext('2d'), R1 = 62, a = v * 1.7; c.translate(80, 80)
  const cut = r => { c.beginPath(); c.moveTo(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12); c.arc(0, 0, r, a + 0.2, a + TAU - 0.2); c.closePath() }
  c.fillStyle = 'rgba(4,30,30,.4)'; c.save(); c.translate(4, 8); cut(R1); c.fill(); c.restore(); c.fillStyle = '#2c6a35'; cut(R1); c.fill()
  const g = c.createRadialGradient(-18, -22, 6, 0, 0, R1); g.addColorStop(0, '#9fd46a'); g.addColorStop(0.6, '#5fa84a'); g.addColorStop(1, '#3f8a44'); c.fillStyle = g; cut(R1 - 3); c.fill()
  c.strokeStyle = 'rgba(214,240,150,.5)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 1; i < 12; i++) { const b = a + i / 12 * TAU; c.moveTo(0, 0); c.lineTo(Math.cos(b) * (R1 - 10), Math.sin(b) * (R1 - 10)) } c.stroke(); c.strokeStyle = 'rgba(235,255,190,.55)'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, R1 - 5, 3.3, 5.1); c.stroke()
  if (v % 2) for (const [n, r, col] of [[8, 25, '#e98fbd'], [8, 19, '#f7bfd8'], [6, 12, '#fff0f6']]) for (let i = 0; i < n; i++) { c.save(); c.translate(22, 20); c.rotate(i / n * TAU + r); c.fillStyle = 'rgba(110,30,80,.25)'; c.beginPath(); c.ellipse(r * 0.6, 2, r * 0.52, r * 0.24, 0, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(r * 0.6, 0, r * 0.5, r * 0.22, 0, 0, TAU); c.fill(); c.restore() }
  if (v % 2) { c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(22, 20, 6, 0, TAU); c.fill() } return (pads[v] = p)
}
export function water(c, L, vis, night) {
  const see = L.water.filter(o => vis(o, o.r + 20)); if (see.length) {
    if (!caustT) caustics(); const t = w.t
    for (const o of see) { c.save(); waterPath(c, o, -3); c.clip(); const X = o.x - o.r - 10, Y = o.y - o.r - 10, D = o.r * 2 + 20
      for (const [s, a, dx, dy] of [[170, 0.26, 7, 4], [250, 0.17, -6, 5]]) { const ax = ((t * dx + Math.sin(t * 0.7) * 6) % s + s) % s, ay = ((t * dy) % s + s) % s; c.globalAlpha = a * (1 - night * 0.55); for (let x = Math.floor((X - ax) / s) * s + ax; x < X + D; x += s) for (let y = Math.floor((Y - ay) / s) * s + ay; y < Y + D; y += s) c.drawImage(caustT, x, y, s, s) }
      // Himmel spiegelt sich am oberen Rand, der Rand liegt im Schatten der Böschung
      const g = c.createLinearGradient(0, o.y - o.r, 0, o.y + o.r); g.addColorStop(0, 'rgba(4,28,38,.42)'); g.addColorStop(0.22, 'rgba(4,28,38,.05)'); g.addColorStop(0.7, 'rgba(190,235,245,0)'); g.addColorStop(1, 'rgba(200,240,250,.22)'); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(X, Y, D, D); c.restore()
      c.fillStyle = '#fff'; for (let i = 0; i < Math.min(9, o.r / 12); i++) { const f = Math.sin(t * (1.1 + i * 0.13) + i * 2.4 + o.x); if (f < 0.55) continue; const a = i * 2.4 + Math.floor((t * (1.1 + i * 0.13) + i * 2.4 + o.x) / TAU) * 1.7, d = o.r * 0.82 * Math.sqrt((i * 0.37 + 0.13) % 1), k = (f - 0.55) * 2.2, x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d; c.globalAlpha = k * 0.85; c.beginPath(); c.moveTo(x - 6 * k, y); c.quadraticCurveTo(x, y, x, y - 5 * k); c.quadraticCurveTo(x, y, x + 6 * k, y); c.quadraticCurveTo(x, y, x, y + 5 * k); c.quadraticCurveTo(x, y, x - 6 * k, y); c.fill() } c.globalAlpha = 1 } }
  for (const p of L.pads) if (vis(p, 60)) { const b = Math.sin(w.t * 0.9 + p.x) * 1.4, on = Math.hypot(w.hero.x - p.x, w.hero.y - p.y) < p.r, s = p.r * 1.29 * (on ? 0.97 : 1); c.save(); c.translate(p.x, p.y + b * 0.5 + (on ? 1.5 : 0)); c.rotate(b * 0.018); c.drawImage(padPic((p.x | 0) % 4 & 3), -s, -s * 0.94, s * 2, s * 1.88); c.restore() }
}
// Sonnenplatz: warmer Fleck und ein Bündel Strahlen, das langsam wandert
let rayT, spotT
function rayPic() { rayT = canvas(128, 256); const c = rayT.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,226,140,0)'); g.addColorStop(0.35, 'rgba(255,226,140,.5)'); g.addColorStop(0.85, 'rgba(255,214,110,.75)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 256); const m = c.createLinearGradient(0, 0, 128, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.5, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.globalCompositeOperation = 'destination-in'; c.fillStyle = m; c.fillRect(0, 0, 128, 256) }
export function sunspot(c, s, k) {
  if (k < 0.02) return; if (!rayT) rayPic(); const t = w.t, r = s.r || 62
  glow(c, s.x, s.y, r * 1.8, '#ffa82a', 0.5 * k, 1); glow(c, s.x, s.y, r * 1.2, '#ffc64a', 0.2 * k, 1)
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(s.x, s.y + r * 0.35); c.transform(1, 0, -0.34, 1, 0, 0)
  for (let i = 0; i < 5; i++) { const f = 0.5 + 0.5 * Math.sin(t * 0.55 + i * 1.9 + s.x), W = r * (0.28 + 0.14 * (i % 3)); c.globalAlpha = k * (0.1 + 0.2 * f); c.drawImage(rayT, (i - 2) * r * 0.36 - W / 2 + Math.sin(t * 0.3 + i) * 4, -r * 3.1, W, r * 3.2) } c.restore()
  for (let i = 0; i < 6; i++) { const q = (t * 0.16 + i * 0.17 + s.y * 0.01) % 1, x = s.x + Math.sin(i * 2.3 + t * 0.4) * r * 0.62, y = s.y + r * 0.35 - q * r * 1.5; glow(c, x, y, 5, '#fff3b8', k * Math.sin(q * Math.PI) * 0.9, 1) }
}
// Glitzersteine: geschliffen, mit Lichtkante
const gems = {}
function gemPic(col) { if (gems[col]) return gems[col]; const g = canvas(48, 48), c = g.getContext('2d'); c.translate(24, 24); const P = [[0, -20], [14, -8], [11, 12], [0, 21], [-11, 12], [-14, -8]], F = [[0, 1, 0.45], [1, 2, -0.12], [2, 3, -0.4], [3, 4, -0.3], [4, 5, 0.05], [5, 0, 0.7]]; for (const [a, b, l] of F) { c.fillStyle = l > 0 ? hell(col, l) : dunkel(col, -l); c.beginPath(); c.moveTo(0, -3); c.lineTo(...P[a]); c.lineTo(...P[b]); c.closePath(); c.fill() } c.fillStyle = hell(col, 0.55); c.beginPath(); c.moveTo(0, -11); c.lineTo(7, -4); c.lineTo(0, 7); c.lineTo(-7, -4); c.closePath(); c.fill(); c.strokeStyle = dunkel(col, 0.55); c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); P.forEach(p => c.lineTo(...p)); c.closePath(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -9, 2.4, 0, TAU); c.fill(); return (gems[col] = g) }
export function gem(c, x, y, t, col = '#ff7fd2', s = 1) { const b = Math.abs(Math.sin(t * 5)) * Math.max(0, 1 - t) * 9 + Math.sin(t * 3 + x) * 1.2; schatten(c, x + 1, y + 5, 7 * s, 4 * s, 0.4); glow(c, x, y - 3 - b, 17 * s, col, 0.4, 1); const k = Math.cos(t * 2.6 + x); c.save(); c.translate(x, y - 4 - b); c.scale(s * (0.55 + 0.45 * Math.abs(k)), s); c.drawImage(gemPic(col), -8, -8, 16, 16); c.restore() }
const twinkle = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill() }
export function spot(c, s) {
  if (!spotT) { spotT = canvas(120, 100); const q = spotT.getContext('2d'); q.scale(2, 2); q.translate(30, 27); const R0 = rng(5); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, r = 3.5 + R0() * 3; q.fillStyle = 'rgba(20,16,12,.35)'; q.beginPath(); q.ellipse(Math.cos(a) * 17 + 1.5, Math.sin(a) * 11 + 2.5, r * 1.1, r * 0.8, 0, 0, TAU); q.fill(); q.fillStyle = ['#7a5a3c', '#8d6a46', '#6b4d33'][i % 3]; q.beginPath(); q.ellipse(Math.cos(a) * 17, Math.sin(a) * 11, r, r * 0.75, a, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,225,170,.3)'; q.beginPath(); q.ellipse(Math.cos(a) * 17 - 1, Math.sin(a) * 11 - 1.2, r * 0.5, r * 0.3, a, 0, TAU); q.fill() } const g = q.createRadialGradient(0, 0, 2, 0, 0, 16); g.addColorStop(0, '#2c1c1c'); g.addColorStop(1, 'rgba(60,40,30,.0)'); q.fillStyle = g; q.fillRect(-18, -14, 36, 28); for (const [x, y, z, a, col] of [[-6, 1, 0.8, -0.5, '#c86ae8'], [7, 0, 0.75, 0.5, '#ff9ad8'], [0, -3, 1, 0, '#ff6fc8'], [2, 5, 0.6, 0.3, '#ffb3e4']]) { q.save(); q.translate(x, y); q.rotate(a); q.drawImage(gemPic(col), -9 * z, -10 * z, 18 * z, 18 * z); q.restore() } }
  const f = w.t + s.ph; glow(c, s.x, s.y, 34 + Math.sin(f * 2) * 4, '#ff7fd2', 0.34 + s.p * 0.4, 1); c.drawImage(spotT, s.x - 30, s.y - 27, 60, 50)
  c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const q = Math.sin(f * 2.2 + i * 2.1); if (q > 0) { c.globalAlpha = q; twinkle(c, s.x - 9 + i * 9, s.y - 9 + (i % 2) * 9, 7 * q) } } c.globalAlpha = 1
}
// Teilchen: Staub als weiche Wolke, Funken als Tropfen mit Schweif
export function particles(c) {
  for (const p of w.parts) { const k = 1 - p.t / p.l; if (k <= 0) continue; if (p.col[0] !== '#') { glow(c, p.x, p.y, p.r * (2.6 - k), '#e2d0a4', 0.5 * k); continue }
    const v = Math.hypot(p.vx, p.vy), l = Math.min(9, v * 0.035); c.globalAlpha = Math.min(1, k * 1.6); c.strokeStyle = p.col; c.lineWidth = p.r * 1.5 * (0.4 + k * 0.6); c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx / (v || 1) * l - 0.01, p.y - p.vy / (v || 1) * l); c.stroke() }
  c.globalAlpha = 1
}
