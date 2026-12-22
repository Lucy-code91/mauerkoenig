// Prozedurale Eidechse: Wirbelsäule aus Kettengliedern, Füsse mit Bodenkontakt, Muster aus dem Seed.
import { rng } from './data.js'
import { sun } from './light.js'
const N = 17, TAU = Math.PI * 2
const W = [4.6, 4.3, 5.2, 5.9, 6.2, 6.1, 5.6, 4.7, 3.9, 3.3, 2.8, 2.35, 1.95, 1.55, 1.15, 0.8, 0.35]
const PAL = [
  [['#8a7a4e', '#4f4026'], ['#7d8450', '#434a28'], ['#94805f', '#54412f'], ['#76794f', '#3b3f29']],
  [['#5f9a4c', '#27431f'], ['#7ba046', '#33491a'], ['#a08a3f', '#49391a'], ['#6f9560', '#2a3f2c']],
  [['#2fae7a', '#0f4a4a'], ['#3aa0b8', '#154259'], ['#5bbf4f', '#1d5230'], ['#4b8fd0', '#1c3566']],
  [['#eba13a', '#7c3413'], ['#f0c23c', '#6b4a10'], ['#ef7d4a', '#6e2420'], ['#e8c98a', '#8a3f5d']],
  [['#d63f5c', '#4b1030'], ['#c43a86', '#3d1250'], ['#e05238', '#40131f'], ['#a83a4a', '#1f1320']],
  [['#7a5be0', '#1d1b52'], ['#4a4fd6', '#0d2a4a'], ['#9a6cf0', '#0e4a58'], ['#5a47b0', '#e8c85a']],
]
const THROAT = ['#d9c79a', '#e9d37e', '#46b7e8', '#fff1c2', '#ffb84a', '#7dffe4']
const looks = {}
export function look(r, seed) {
  const k = r + '_' + seed
  if (looks[k]) return looks[k]
  const q = rng(seed + 7), p = PAL[r][Math.floor(q() * 4)]
  return (looks[k] = { base: p[0], dark: p[1], throat: THROAT[r], pat: Math.floor(q() * 4), glow: r === 5 ? '#b9a2ff' : r === 4 ? '#ff8a6a' : null, eye: r >= 3 ? '#ffd34a' : '#2a1d12' })
}
export const HERO = { base: '#6fa84a', dark: '#2f4a22', throat: '#46b7e8', pat: 0, eye: '#2a1d12' }

export class Liz {
  constructor(x, y, k = 1, lk = HERO, ang = 0) {
    this.k = k; this.look = lk; this.x = x; this.y = y; this.a = ang; this.seg = 4.7 * k; this.ph = Math.random() * 6; this.v = 0
    this.p = Array.from({ length: N }, (_, i) => ({ x: x - Math.cos(ang) * i * this.seg, y: y - Math.sin(ang) * i * this.seg }))
    this.feet = [0, 1, 2, 3].map(i => { const r = this.rest(i); return { x: r.x, y: r.y, t: 1, fx: r.x, fy: r.y, tx: r.x, ty: r.y } })
    this.tail = 1; this.tongue = 0; this.blink = 2 + Math.random() * 3; this.bite = 0
  }
  dir(i) { const a = this.p[Math.max(0, i - 1)], b = this.p[Math.min(N - 1, i + 1)]; return Math.atan2(a.y - b.y, a.x - b.x) }
  rest(i) {
    const s = i % 2 ? 1 : -1, back = i > 1, j = back ? 7 : 3, d = this.dir(j), k = this.k, f = back ? 3 : 7, o = back ? 11 : 11.5
    return { x: this.p[j].x + Math.cos(d) * f * k - Math.sin(d) * s * o * k, y: this.p[j].y + Math.sin(d) * f * k + Math.cos(d) * s * o * k }
  }
  teleport(x, y) { const dx = x - this.x, dy = y - this.y; this.x = x; this.y = y; for (const p of this.p) { p.x += dx; p.y += dy } for (const f of this.feet) { for (const c of ['x', 'fx', 'tx']) f[c] += dx; for (const c of ['y', 'fy', 'ty']) f[c] += dy } }
  update(dt, vx, vy) {
    const sp = Math.hypot(vx, vy); this.v = sp
    if (sp > 3) { let d = Math.atan2(vy, vx) - this.a; d = Math.atan2(Math.sin(d), Math.cos(d)); this.a += d * Math.min(1, dt * 11) }
    this.x += vx * dt; this.y += vy * dt
    this.ph += dt * (sp * 0.085 / this.k)
    const w = Math.min(1, sp / 60) * Math.sin(this.ph) * 1.9 * this.k
    const p = this.p; p[0].x = this.x - Math.sin(this.a) * w; p[0].y = this.y + Math.cos(this.a) * w
    // Hals folgt der Kopfrichtung, der Rest der Kette
    p[1].x += (p[0].x - Math.cos(this.a) * this.seg - p[1].x) * 0.5; p[1].y += (p[0].y - Math.sin(this.a) * this.seg - p[1].y) * 0.5
    for (let i = 1; i < N; i++) { const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; b.x = a.x + dx / d * this.seg; b.y = a.y + dy / d * this.seg }
    this.feet.forEach((f, i) => {
      const r = this.rest(i), far = Math.hypot(r.x - f.x, r.y - f.y)
      const pair = this.feet[[1, 0, 3, 2][i]]
      if (f.t >= 1 && far > 6.5 * this.k && (pair.t >= 0.6 || far > 13 * this.k)) { f.t = 0; f.fx = f.x; f.fy = f.y }
      if (f.t < 1) { f.t = Math.min(1, f.t + dt * (7 + sp * 0.075)); const lead = 5 * this.k * Math.min(1, sp / 80); f.tx = r.x + Math.cos(this.a) * lead; f.ty = r.y + Math.sin(this.a) * lead; f.x = f.fx + (f.tx - f.fx) * f.t; f.y = f.fy + (f.ty - f.fy) * f.t }
      if (far > 40 * this.k) { f.x = r.x; f.y = r.y; f.t = 1 }
    })
    this.blink -= dt; if (this.blink < -0.12) this.blink = 2 + Math.random() * 4
    this.tongue = Math.max(0, this.tongue - dt); this.bite = Math.max(0, this.bite - dt * 5)
    if (Math.random() < dt * 0.15) this.tongue = 0.35
  }
  outline(c, n, ox = 0, oy = 0) {
    const L = [], R = [], p = this.p
    for (let i = 0; i < n; i++) { const d = this.dir(i), w = (i === n - 1 && n < N ? 1.4 : W[i]) * this.k; L.push([p[i].x + Math.sin(d) * w + ox, p[i].y - Math.cos(d) * w + oy]); R.push([p[i].x - Math.sin(d) * w + ox, p[i].y + Math.cos(d) * w + oy]) }
    const pts = L.concat(R.reverse()); c.beginPath(); c.moveTo(...pts[0])
    for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
    c.lineTo(...pts[pts.length - 1]); c.closePath()
  }
  draw(c, o = {}) {
    const { k, look: l, p } = this, n = Math.max(9, Math.round(8 + (N - 8) * this.tail))
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'
    if (o.alpha) c.globalAlpha = o.alpha
    if (!o.noShadow) { c.fillStyle = 'rgba(10,20,25,.26)'; this.outline(c, n, sun.x * k, sun.y * k); c.fill() }
    if (l.glow) { c.shadowColor = l.glow; c.shadowBlur = 10 * k }
    // Beine
    this.feet.forEach((f, i) => {
      const s = i % 2 ? 1 : -1, back = i > 1, j = back ? 7 : 3, d = this.dir(j), hx = p[j].x - Math.sin(d) * s * 3.4 * k, hy = p[j].y + Math.cos(d) * s * 3.4 * k
      const lift = f.t < 1 ? Math.sin(f.t * Math.PI) * 2 * k : 0, mx = (hx + f.x) / 2 + Math.cos(d) * (back ? 3.5 : -3) * k, my = (hy + f.y) / 2 + Math.sin(d) * (back ? 3.5 : -3) * k - lift
      c.strokeStyle = l.dark; c.lineWidth = 4.6 * k; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(mx, my, f.x, f.y); c.stroke()
      c.strokeStyle = l.base; c.lineWidth = 3.1 * k; c.stroke()
      const fa = Math.atan2(f.y - hy, f.x - hx) * 0.35 + d * 0.65 + (Math.abs(Math.atan2(f.y - hy, f.x - hx) - d) > Math.PI ? Math.PI * 0.7 * -s : 0)
      const A = Math.atan2(Math.sin(d + s * 0.75), Math.cos(d + s * 0.75)) || fa
      c.strokeStyle = o.claw || l.dark; c.lineWidth = 1.15 * k; c.beginPath()
      for (let t = -2; t <= 2; t++) { c.moveTo(f.x, f.y - lift); c.lineTo(f.x + Math.cos(A + t * 0.42) * 4.6 * k, f.y - lift + Math.sin(A + t * 0.42) * 4.6 * k) } c.stroke()
    })
    // Körper
    const h = p[0], t = p[7], g = c.createLinearGradient(h.x, h.y, t.x, t.y)
    g.addColorStop(0, l.base); g.addColorStop(1, l.base)
    this.outline(c, n); c.fillStyle = g; c.fill(); c.shadowBlur = 0; c.strokeStyle = l.dark; c.lineWidth = 1.1 * k; c.stroke()
    this.pattern(c, n)
    // Rundung: Licht auf der Sonnenseite, Schatten gegenüber
    const lx = -Math.sign(sun.x || 1) * 1.7 * k, hi = (dx, dy, w, col, a) => { c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); for (let i = 1; i < Math.min(n - 1, 13); i++) c.lineTo(p[i].x + dx, p[i].y + dy); c.stroke(); c.restore() }
    hi(-lx * 1.3, 2.1 * k, 2.6, '#0c1a14', 0.17); hi(lx, -1.9 * k, 2.1, '#fff', 0.26); hi(lx * 1.1, -2.1 * k, 0.7, '#fff', 0.42)
    if (this.tail < 0.98) { c.fillStyle = '#d98a86'; c.beginPath(); c.arc(p[n - 1].x, p[n - 1].y, 1.9 * k, 0, TAU); c.fill() }
    if (o.back) { c.save(); c.translate(p[4].x, p[4].y); c.rotate(this.dir(4)); c.scale(k, k); BACK[o.back]?.(c, this); c.restore() }
    this.head(c, o)
    c.restore()
  }
  pattern(c, n) {
    const { k, p, look: l } = this; c.fillStyle = l.dark
    const dot = (i, off, r) => { const d = this.dir(i); c.beginPath(); c.ellipse(p[i].x - Math.sin(d) * off * k, p[i].y + Math.cos(d) * off * k, r * 1.35 * k, r * k, d, 0, TAU); c.fill() }
    c.globalAlpha *= 0.85
    if (l.pat !== 2) { c.strokeStyle = l.dark; c.lineWidth = (l.pat === 1 ? 2 : 1.1) * k; c.setLineDash(l.pat === 0 ? [3.6 * k, 2.4 * k] : []); c.beginPath(); c.moveTo(p[2].x, p[2].y); for (let i = 3; i < n - 1; i++) c.lineTo(p[i].x, p[i].y); c.stroke(); c.setLineDash([]) }
    for (let i = 2; i < Math.min(n, 13); i++) {
      const w = W[i]
      if (l.pat === 0 || l.pat === 3) { dot(i, w * 0.66, w * 0.24); dot(i, -w * 0.66, w * 0.24) }
      if (l.pat === 1) { dot(i, w * 0.72, 0.8); dot(i, -w * 0.72, 0.8) }
      if (l.pat === 2) { dot(i, i % 2 ? w * 0.4 : -w * 0.4, w * 0.27); dot(i, i % 2 ? -w * 0.62 : w * 0.62, w * 0.18) }
    }
    c.globalAlpha /= 0.85; c.globalAlpha *= 0.5; c.strokeStyle = '#fff7cf'; c.lineWidth = 0.7 * k
    for (const s of [-1, 1]) { c.beginPath(); for (let i = 1; i < Math.min(n, 11); i++) { const d = this.dir(i), o = W[i] * 0.42 * s * k; c.lineTo(p[i].x - Math.sin(d) * o, p[i].y + Math.cos(d) * o) } c.stroke() }
    c.globalAlpha *= 2
  }
  head(c, o) {
    const { k, look: l } = this
    c.save(); c.translate(this.p[0].x, this.p[0].y); c.rotate(this.a); c.scale(k * 1.12, k * 1.12)
    const b = this.bite
    if (this.tongue > 0 && !b) { const r = 5 + Math.sin(this.tongue * 9) * 5; c.strokeStyle = '#d8365c'; c.lineWidth = 1; c.beginPath(); c.moveTo(8, 0); c.lineTo(9 + r, 0); c.lineTo(12 + r, -1.8); c.moveTo(9 + r, 0); c.lineTo(12 + r, 1.8); c.stroke() }
    if (b > 0) { c.fillStyle = '#c9405e'; c.beginPath(); c.moveTo(0, -4); c.lineTo(11, -4 - b * 2); c.lineTo(8, 0); c.lineTo(11, 4 + b * 2); c.lineTo(0, 4); c.fill() }
    c.fillStyle = l.throat; c.beginPath(); c.ellipse(-0.5, 0, 6.4, 6.3, 0, 0, TAU); c.fill()
    const g = c.createLinearGradient(-6, 0, 10, 0); g.addColorStop(0, l.base); g.addColorStop(1, l.base)
    c.fillStyle = g; c.strokeStyle = l.dark; c.lineWidth = 0.9
    c.beginPath(); c.moveTo(-7, -4); c.bezierCurveTo(-3, -7.2, 3, -6.6, 6.5, -3.8); c.bezierCurveTo(9.6, -2.3, 9.6, 2.3, 6.5, 3.8); c.bezierCurveTo(3, 6.6, -3, 7.2, -7, 4); c.closePath(); c.fill(); c.stroke()
    c.globalAlpha *= 0.35; c.strokeStyle = l.dark; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-4, -3); c.lineTo(1, -1.6); c.lineTo(1, 1.6); c.lineTo(-4, 3); c.moveTo(1, -1.6); c.lineTo(4.5, 0); c.lineTo(1, 1.6); c.stroke(); c.globalAlpha /= 0.35
    c.fillStyle = l.dark; c.beginPath(); c.arc(8, -1.1, 0.45, 0, TAU); c.arc(8, 1.1, 0.45, 0, TAU); c.fill()
    for (const s of [-1, 1]) {
      c.fillStyle = l.base; c.beginPath(); c.ellipse(2.2, s * 4.6, 3.1, 2.7, 0, 0, TAU); c.fill(); c.stroke()
      const m = this.mood
      if (m === 'ko') { c.strokeStyle = l.dark; c.lineWidth = 1; c.beginPath(); c.moveTo(1, s * 3.6); c.lineTo(4.4, s * 6.4); c.moveTo(4.4, s * 3.6); c.lineTo(1, s * 6.4); c.stroke() }
      else if (m === 'froh' || m === 'schlaf') { c.strokeStyle = '#16110c'; c.lineWidth = 1.2; c.beginPath(); m === 'froh' ? c.arc(2.2, s * 5, 2, s > 0 ? 3.5 : 0.4, s > 0 ? 5.9 : 2.8) : (c.moveTo(0.4, s * 5), c.lineTo(4.2, s * 5)); c.stroke() }
      else if (this.blink < 0) { c.strokeStyle = l.dark; c.beginPath(); c.moveTo(0.4, s * 5); c.lineTo(4, s * 5); c.stroke() } else {
        c.fillStyle = l.eye === '#ffd34a' ? l.eye : '#f4b63e'; c.beginPath(); c.ellipse(2.5, s * 4.9, 2.3, 2, 0, 0, TAU); c.fill()
        c.fillStyle = '#16110c'; c.beginPath(); c.ellipse(2.8, s * 5, 1.5, 1.6, 0, 0, TAU); c.fill()
        c.fillStyle = '#fff'; c.beginPath(); c.arc(3.4, s * 5 - 0.6, 0.65, 0, TAU); c.fill()
        if (m === 'angst') { c.strokeStyle = '#fff'; c.lineWidth = 0.9; c.beginPath(); c.ellipse(2.5, s * 5, 2.9, 2.7, 0, 0, TAU); c.stroke() }
        if (m === 'wut') { c.strokeStyle = l.dark; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0.2, s * 6.6); c.lineTo(5.6, s * 3.4); c.stroke() }
      }
    }
    if (o.hat) HAT[o.hat]?.(c)
    if (this.mood === 'angst') { const y = (performance.now() / 700) % 1; c.globalAlpha *= 1 - y; c.fillStyle = '#9be8ff'; c.beginPath(); c.ellipse(-7 - y * 5, -8, 1.6, 2.2, 0, 0, TAU); c.fill() }
    c.restore()
  }
}

const el = (c, x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fill() }
const HAT = {
  eichel(c) { el(c, -2.5, 0, 5.2, 5.4, '#7a5230'); c.strokeStyle = '#573819'; c.lineWidth = 0.6; for (let r = 1.6; r < 5; r += 1.5) { c.beginPath(); c.arc(-2.5, 0, r, 0, TAU); c.stroke() } c.strokeStyle = '#573819'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-2.5, 0); c.lineTo(-5.5, -2); c.stroke() },
  bluete(c) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; el(c, -2.5 + Math.cos(a) * 4.4, Math.sin(a) * 4.6, 1.9, 1.9, i % 2 ? '#f48fb4' : '#fff'); el(c, -2.5 + Math.cos(a) * 4.4, Math.sin(a) * 4.6, 0.7, 0.7, '#ffc93c') } },
  krone(c) { c.fillStyle = '#fbf3df'; c.strokeStyle = '#c9b88f'; c.lineWidth = 0.6; c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, r = i % 2 ? 6.2 : 4; c.lineTo(-2.5 + Math.cos(a) * r, Math.sin(a) * r) } c.fill(); c.stroke(); el(c, -2.5, 0, 3, 3, '#e2d3ac') },
  helm(c) { el(c, -2.5, 0, 5.4, 5.6, '#a9b6bd'); el(c, -2.5, 0, 3.8, 4, '#cfd8dc'); c.fillStyle = '#7d8b93'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.fillRect(-2.8 + Math.cos(a) * 2.6, -0.3 + Math.sin(a) * 2.7, 0.7, 0.7) } },
  hoerner(c) { for (const s of [-1, 1]) { c.fillStyle = '#ffe2a0'; c.strokeStyle = '#a7662a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-1, s * 3); c.quadraticCurveTo(-7, s * 4, -10, s * 9); c.quadraticCurveTo(-9, s * 3, -4, s * 1.2); c.closePath(); c.fill(); c.stroke() } },
}
const BACK = {
  blatt(c) { c.fillStyle = '#4c9a3b'; c.strokeStyle = '#2a5c22'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(7, 0); c.quadraticCurveTo(-2, -12, -17, 0); c.quadraticCurveTo(-2, 12, 7, 0); c.fill(); c.stroke(); c.beginPath(); c.moveTo(7, 0); c.lineTo(-17, 0); for (let i = 0; i < 4; i++) { c.moveTo(2 - i * 4, 0); c.lineTo(-2 - i * 4, -4.5 + i); c.moveTo(2 - i * 4, 0); c.lineTo(-2 - i * 4, 4.5 - i) } c.stroke() },
  haus(c) { el(c, -3, 0, 8.5, 7.8, '#c98f4b'); c.strokeStyle = '#7c4c1e'; c.lineWidth = 1.2; c.beginPath(); for (let a = 0; a < 15; a += 0.3) { const r = 0.5 * a; c.lineTo(-3 + Math.cos(a) * r, Math.sin(a) * r) } c.stroke() },
  fluegel(c, l) { const f = Math.sin(l.ph * 2) * 0.12; c.globalAlpha *= 0.72; for (const s of [-1, 1]) { el(c, 0, s * 11, 3.6, 11, '#aee9f2', s * (0.3 + f)); el(c, -6, s * 9.5, 3.2, 9, '#d6f6fa', s * (0.7 + f)) } c.globalAlpha /= 0.72 },
  cape(c, l) { const f = Math.sin(l.ph) * 2; c.fillStyle = '#d5314d'; c.beginPath(); c.moveTo(8, -5); c.quadraticCurveTo(-4, -9, -20, -9 + f); c.quadraticCurveTo(-16, f, -20, 9 + f); c.quadraticCurveTo(-4, 9, 8, 5); c.fill(); el(c, 7, 0, 2, 2, '#ffc93c') },
  schwingen(c, l) { const f = Math.sin(l.ph) * 0.15; for (const s of [-1, 1]) { c.save(); c.scale(1, s); c.rotate(f); c.fillStyle = '#b53a63'; c.strokeStyle = '#5a1531'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(4, 3); c.lineTo(6, 22); c.quadraticCurveTo(0, 17, -5, 22); c.quadraticCurveTo(-7, 14, -14, 15); c.quadraticCurveTo(-12, 8, -8, 3); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(3, 4); c.lineTo(-5, 22); c.moveTo(2, 4); c.lineTo(-14, 15); c.stroke(); c.restore() } },
}
export const CLAWS = { dorn: '#5a2f1a', silber: '#e9f1f5', moos: '#9ed35b', glut: '#ff7a2a' }
export const wearing = w => ({ hat: w.kopf, back: w.ruecken, claw: CLAWS[w.krallen] })

const cache = new Map()
// Porträt als Bild-URL
export function portrait(lk, key, o = {}, size = 72, tail = 1) {
  const id = key + JSON.stringify(o) + size
  if (cache.has(id)) return cache.get(id)
  const q = 2.5, cv = document.createElement('canvas'); cv.width = cv.height = size * q
  const c = cv.getContext('2d'); c.scale(q, q)
  const k = size / 70, l = new Liz(size * 0.74, size * 0.25, k, lk, -0.75)
  let a = 2.35
  for (let i = 1; i < N; i++) { a += i < 5 ? 0.02 : i < 9 ? -0.2 : 0.36; l.p[i] = { x: l.p[i - 1].x + Math.cos(a) * l.seg, y: l.p[i - 1].y + Math.sin(a) * l.seg } }
  l.feet.forEach((f, i) => { const r = l.rest(i); f.x = r.x; f.y = r.y; f.t = 1 }); l.tail = tail
  l.draw(c, o); const u = cv.toDataURL(); if (cache.size > 200) cache.clear(); cache.set(id, u); return u
}
