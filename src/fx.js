// Licht und Leben: Gras, Wolken, Lichtflecken, Schwebeteilchen, Treffer
import { rng } from './data.js'
import { canvas } from './art.js'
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
