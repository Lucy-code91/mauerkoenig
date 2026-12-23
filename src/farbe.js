// Farben mischen und weiche Lichtpunkte als fertige Bilder (billiger als ein Verlauf pro Bild)
const memo = new Map()
export const rgb = h => { if (h[0] === '#') { if (h.length === 4) h = '#' + [...h.slice(1)].map(x => x + x).join(''); const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255] } return h.match(/[\d.]+/g).slice(0, 3).map(Number) }
export function mix(a, b, t) { const k = a + b + t; let r = memo.get(k); if (!r) { const x = rgb(a), y = rgb(b); r = '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); if (memo.size > 3000) memo.clear(); memo.set(k, r) } return r }
export const hell = (c, t) => mix(c, '#fff6d8', t), dunkel = (c, t) => mix(c, '#0f1a22', t)
export const canvas = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
const glows = new Map()
function glowPic(col) { let g = glows.get(col); if (!g) { g = canvas(64, 64); const c = g.getContext('2d'), q = c.createRadialGradient(32, 32, 0, 32, 32, 32), [r, a, b] = rgb(col); for (const [s, o] of [[0, 1], [0.25, 0.62], [0.5, 0.27], [0.75, 0.08], [1, 0]]) q.addColorStop(s, `rgba(${r},${a},${b},${o})`); c.fillStyle = q; c.fillRect(0, 0, 64, 64); glows.set(col, g) } return g }
// Weicher Schein. add = Licht addieren statt überdecken
export function glow(c, x, y, r, col, a = 1, add) { const o = c.globalAlpha, m = c.globalCompositeOperation; c.globalAlpha = o * a; if (add) c.globalCompositeOperation = 'lighter'; c.drawImage(glowPic(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = o; if (add) c.globalCompositeOperation = m }
// Weicher Schatten auf dem Boden
export const schatten = (c, x, y, a, b, k = 0.4) => { const o = c.globalAlpha; c.globalAlpha = o * k; c.drawImage(glowPic('#08120f'), x - a * 1.35, y - b * 1.35, a * 2.7, b * 2.7); c.globalAlpha = o }
// Runde Körper mit Licht: eine Kugel pro Farbe, beim Zeichnen zum Licht gedreht und in Form gezogen
let LA = -2.3
export const licht = a => { LA = a }
export const hex = f => f[0] === '#' ? f : '#' + rgb(f).map(v => Math.min(255, Math.round(v)).toString(16).padStart(2, '0')).join('')
const balls = new Map()
function ballPic(f) {
  let p = balls.get(f); if (p) return p; if (balls.size > 500) balls.clear(); p = canvas(72, 72); const c = p.getContext('2d'); c.translate(36, 36); c.scale(34, 34)
  const h = hex(f), g = c.createRadialGradient(0.42, 0, 0.04, 0.1, 0, 1.08); g.addColorStop(0, hell(h, 0.5)); g.addColorStop(0.26, hell(h, 0.2)); g.addColorStop(0.6, h); g.addColorStop(1, dunkel(h, 0.48)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 6.3); c.fill()
  c.globalAlpha = 0.45; c.strokeStyle = hell(h, 0.42); c.lineWidth = 0.07; c.beginPath(); c.arc(0, 0, 0.9, 2.45, 3.85); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0.52, 0, 0.1, 0.17, 0, 0, 6.3); c.fill(); balls.set(f, p); return p
}
export function ball(c, x, y, a, b, f, r = 0, rand = 1.3) {
  if (rand) { c.fillStyle = dunkel(hex(f), 0.68); c.beginPath(); c.ellipse(x, y, a + rand, b + rand, r, 0, 6.2832); c.fill() }
  c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(a, b); c.rotate(LA - r); c.drawImage(ballPic(f), -1.06, -1.06, 2.12, 2.12); c.restore()
}
export const kugel = (c, x, y, a, b, f, r = 0, rand) => { LA = -2.3; ball(c, x, y, a, b, f, r, rand) }
