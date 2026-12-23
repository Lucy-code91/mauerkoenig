// Prozedurale Eidechse: Wirbelsäule aus Kettengliedern, Füsse mit Bodenkontakt, Muster aus dem Seed.
import { rng } from './data.js'
import { sun } from './light.js'
import { mix, hell, dunkel, glow } from './farbe.js'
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

// Die vier Freunde sehen immer gleich aus, alle anderen kommen aus ihrem Seed
const FEST = {
  fips: { base: '#e0a63a', dark: '#6b3f10', throat: '#7fe3d8', pat: 1, eye: '#2a1d12' }, borka: { base: '#a07048', dark: '#3d2614', throat: '#e8c98a', pat: 2, eye: '#ffd34a' },
  nessel: { base: '#a5cf8e', dark: '#2e5a3a', throat: '#f3e9ff', pat: 0, eye: '#2a1d12' }, rauk: { base: '#b0532f', dark: '#3c1a12', throat: '#7fa0e0', pat: 3, eye: '#ffd34a' }, miro: { base: '#c0764a', dark: '#4a2516', throat: '#ffe2a0', pat: 3, eye: '#2a1d12' },
}
const TRACHT = { fips: { hat: 'topf' }, borka: { hat: 'binde', back: 'narbe' }, nessel: { hat: 'nesselkranz', back: 'nessel' }, rauk: { back: 'schal' } }
export const lookOf = l => FEST[l.fix] || look(l.r, l.seed)
export const extra = l => TRACHT[l.fix] || {}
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
  // Umriss des Körpers. f = Breite, ox/oy = Versatz, m = letztes Glied
  outline(c, n, ox = 0, oy = 0, f = 1, i0 = 0) {
    const p = this.p, D = this.D, k = this.k * f, L = n - i0, M = L * 2, X = this.bx ||= new Float32Array(64), Y = this.by ||= new Float32Array(64)
    for (let i = i0; i < n; i++) { const w = (i === n - 1 && n < N ? 1.4 : W[i]) * k, d = D ? 0 : this.dir(i), s = (D ? this.sn[i] : Math.sin(d)) * w, q = (D ? this.cs[i] : Math.cos(d)) * w, j = i - i0; X[j] = p[i].x + s + ox; Y[j] = p[i].y - q + oy; X[M - 1 - j] = p[i].x - s + ox; Y[M - 1 - j] = p[i].y + q + oy }
    c.beginPath(); c.moveTo(X[0], Y[0])
    for (let i = 1; i < M - 1; i++) c.quadraticCurveTo(X[i], Y[i], (X[i] + X[i + 1]) / 2, (Y[i] + Y[i + 1]) / 2)
    c.lineTo(X[M - 1], Y[M - 1]); c.closePath()
  }
  draw(c, o = {}) {
    const { k, look: l, p } = this, n = Math.max(9, Math.round(8 + (N - 8) * this.tail)), D = this.D = p.map((_, i) => this.dir(i)); this.sn = D.map(Math.sin); this.cs = D.map(Math.cos)
    const T = l.tone ||= { rim: dunkel(l.dark, 0.35), low: dunkel(l.base, 0.34), mid: l.base, up: hell(l.base, 0.2), top: hell(l.base, 0.5), leg: dunkel(l.base, 0.16), pad: mix(l.base, l.throat, 0.35), kehle: dunkel(l.throat, 0.35) }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'
    if (o.alpha) c.globalAlpha = o.alpha
    if (!o.noShadow) { const A = c.globalAlpha; c.fillStyle = '#07130f'; c.globalAlpha = A * 0.13; this.outline(c, n, sun.x * k * 1.15, sun.y * k * 1.15, 1.35); c.fill(); c.globalAlpha = A * 0.25; this.outline(c, n, sun.x * k * 0.85, sun.y * k * 0.85, 1.02); c.fill(); c.lineWidth = 3.4 * k; c.strokeStyle = '#07130f'; c.globalAlpha = A * 0.2; c.beginPath(); for (const [i, f] of this.feet.entries()) { const j = i > 1 ? 7 : 3; c.moveTo(p[j].x + sun.x * k * 0.7, p[j].y + sun.y * k * 0.7); c.lineTo(f.x + 1.2 * k, f.y + 1.6 * k) } c.stroke(); c.globalAlpha = A }
    if (l.glow) glow(c, p[4].x, p[4].y, 34 * k, l.glow, 0.42, 1)
    // Beine: kräftiger Oberschenkel, schmaler Unterarm, Zehen mit Krallen
    const claw = o.claw || T.rim, cl = o.claw ? 2.5 : 1.2, B = this.feet.map((f, i) => {
      const s = i % 2 ? 1 : -1, back = i > 1, j = back ? 7 : 3, d = D[j], hx = p[j].x - this.sn[j] * s * 3.2 * k, hy = p[j].y + this.cs[j] * s * 3.2 * k, v = (back ? 3.8 : -3.2) * k
      const fx = f.x, fy = f.y - (f.t < 1 ? Math.sin(f.t * Math.PI) * 2.4 * k : 0)
      if (o.claw && o.clawGlow) glow(c, fx, fy, 9 * k, o.claw, 0.55, 1)
      return { hx, hy, fx, fy, mx: (hx + fx) / 2 + this.cs[j] * v, my: (hy + fy) / 2 + this.sn[j] * v, A: d + s * 0.75 }
    })
    const zehen = new Path2D(), krallen = new Path2D()
    for (const b of B) for (let t = -2; t <= 2; t++) { const a = b.A + t * 0.43, C = Math.cos(a), Z = Math.sin(a), tl = (t === 0 ? 4.6 : t === 1 || t === -1 ? 4.3 : 3.5) * k, X = b.fx + C * tl, Y = b.fy + Z * tl; zehen.moveTo(b.fx, b.fy); zehen.lineTo(X, Y); krallen.moveTo(X, Y); krallen.lineTo(X + C * cl * k, Y + Z * cl * k) }
    c.strokeStyle = T.rim; c.lineWidth = 1.9 * k; c.stroke(zehen); c.strokeStyle = T.pad; c.lineWidth = 1.05 * k; c.stroke(zehen); c.strokeStyle = claw; c.lineWidth = (o.claw ? 1.25 : 0.7) * k; c.stroke(krallen)
    const seg = (wv, wh, w2, col, dx, dy) => {
      c.strokeStyle = col
      for (const h of [0, 2]) { c.lineWidth = (h ? wh : wv) * k; c.beginPath(); for (let i = h; i < h + 2; i++) { const b = B[i]; c.moveTo(b.hx + dx, b.hy + dy); c.quadraticCurveTo((b.hx + b.mx) / 2 + dx, (b.hy + b.my) / 2 + dy, b.mx + dx, b.my + dy) } c.stroke() }
      c.lineWidth = w2 * k; c.beginPath(); for (const b of B) { c.moveTo(b.mx + dx, b.my + dy); c.lineTo(b.fx + dx, b.fy + dy) } c.stroke()
    }
    seg(5.1, 6, 3.5, T.rim, 0, 0); seg(3.8, 4.7, 2.3, T.leg, 0, 0); seg(1.6, 2.1, 0.9, T.up, -0.5 * k, -0.7 * k)
    // Körper: vier Lagen von dunkel nach hell, zum Licht hin verschoben
    const lx = -Math.sign(sun.x || 1) * k
    this.outline(c, n, 0, 0, 1.13); c.fillStyle = T.rim; c.fill()
    this.outline(c, n, 0, 0, 0.98); c.fillStyle = T.low; c.fill()
    this.outline(c, n, lx * 0.45, -0.5 * k, 0.84); c.fillStyle = T.mid; c.fill()
    const al = c.globalAlpha; c.globalAlpha = al * 0.75; this.outline(c, n, lx * 0.95, -1.05 * k, 0.5); c.fillStyle = T.up; c.fill(); c.globalAlpha = al
    // Schuppen: feine Querbögen
    c.globalAlpha = al * 0.28; c.strokeStyle = T.rim; c.lineWidth = 0.55 * k; c.beginPath(); for (let i = 1; i < n - 1; i++) for (const h of [0, 0.5]) { const q = p[i], r = p[i + 1], x = q.x + (r.x - q.x) * h, y = q.y + (r.y - q.y) * h, d = D[i], w = W[i] * 0.86 * k, S = Math.sin(d), C = Math.cos(d); c.moveTo(x + S * w, y - C * w); c.quadraticCurveTo(x - C * 2.4 * k, y - S * 2.4 * k, x - S * w, y + C * w) } c.stroke(); c.globalAlpha = al
    this.pattern(c, n)
    // Glanzstreifen auf der Lichtseite
    c.globalAlpha = al * 0.55; c.strokeStyle = T.top; c.lineWidth = 0.95 * k; c.beginPath(); for (let i = 1; i < Math.min(n - 1, 12); i++) c.lineTo(p[i].x + lx * W[i] * 0.42, p[i].y - W[i] * 0.42 * k); c.stroke(); c.globalAlpha = al
    if (this.tail < 0.98) { const q = p[n - 1]; c.fillStyle = '#8f3f46'; c.beginPath(); c.arc(q.x, q.y, 2.3 * k, 0, TAU); c.fill(); c.fillStyle = '#e59a94'; c.beginPath(); c.arc(q.x - 0.3 * k, q.y - 0.3 * k, 1.6 * k, 0, TAU); c.fill() }
    if (o.back) { c.save(); c.translate(p[4].x, p[4].y); c.rotate(D[4]); c.scale(k, k); BACK[o.back]?.(c, this); c.restore() }
    this.head(c, o, T)
    this.D = null; c.restore()
  }
  pattern(c, n) {
    const { k, p, look: l } = this, dir = i => this.D ? this.D[i] : this.dir(i); c.fillStyle = l.dark
    const dot = (i, off, r) => { const d = dir(i), x = p[i].x - Math.sin(d) * off * k, y = p[i].y + Math.cos(d) * off * k, R = r * 1.35 * k; c.moveTo(x + Math.cos(d) * R, y + Math.sin(d) * R); c.ellipse(x, y, R, r * k, d, 0, TAU) }
    c.globalAlpha *= 0.85
    if (l.pat !== 2) { c.strokeStyle = l.dark; c.lineWidth = (l.pat === 1 ? 2 : 1.1) * k; c.setLineDash(l.pat === 0 ? [3.6 * k, 2.4 * k] : []); c.beginPath(); c.moveTo(p[2].x, p[2].y); for (let i = 3; i < n - 1; i++) c.lineTo(p[i].x, p[i].y); c.stroke(); c.setLineDash([]) }
    c.beginPath()
    for (let i = 2; i < Math.min(n, 13); i++) {
      const w = W[i]
      if (l.pat === 0 || l.pat === 3) { dot(i, w * 0.66, w * 0.24); dot(i, -w * 0.66, w * 0.24) }
      if (l.pat === 1) { dot(i, w * 0.72, 0.8); dot(i, -w * 0.72, 0.8) }
      if (l.pat === 2) { dot(i, i % 2 ? w * 0.4 : -w * 0.4, w * 0.27); dot(i, i % 2 ? -w * 0.62 : w * 0.62, w * 0.18) }
    }
    c.fill(); c.globalAlpha /= 0.85; c.globalAlpha *= 0.5; c.strokeStyle = '#fff7cf'; c.lineWidth = 0.7 * k
    for (const s of [-1, 1]) { c.beginPath(); for (let i = 1; i < Math.min(n, 11); i++) { const d = dir(i), o = W[i] * 0.42 * s * k; c.lineTo(p[i].x - Math.sin(d) * o, p[i].y + Math.cos(d) * o) } c.stroke() }
    c.globalAlpha *= 2
  }
  head(c, o, T) {
    const { k, look: l } = this
    c.save(); c.translate(this.p[0].x, this.p[0].y); c.rotate(this.a); c.scale(k * 1.16, k * 1.16)
    const b = this.bite, ly = Math.cos(this.a) >= 0 ? -1 : 1
    if (this.tongue > 0 && !b) { const r = 5 + Math.sin(this.tongue * 9) * 5; c.strokeStyle = '#d8365c'; c.lineWidth = 1; c.beginPath(); c.moveTo(8, 0); c.lineTo(9 + r, 0); c.lineTo(12 + r, -1.8); c.moveTo(9 + r, 0); c.lineTo(12 + r, 1.8); c.stroke() }
    if (b > 0) { c.fillStyle = '#7d1c36'; c.beginPath(); c.moveTo(0, -4); c.lineTo(11, -4 - b * 2); c.lineTo(8, 0); c.lineTo(11, 4 + b * 2); c.lineTo(0, 4); c.fill(); c.fillStyle = '#e0607c'; c.beginPath(); c.ellipse(6, 0, 3.4, 2, 0, 0, TAU); c.fill() }
    c.fillStyle = T.kehle; c.beginPath(); c.ellipse(-0.7, 0, 6.8, 6.8, 0, 0, TAU); c.fill(); c.fillStyle = l.throat; c.beginPath(); c.ellipse(-0.6, ly * 0.4, 6.1, 6.1, 0, 0, TAU); c.fill()
    const kopf = f => { c.beginPath(); c.moveTo(-7.2 * f, -4 * f); c.bezierCurveTo(-3 * f, -7.4 * f, 3 * f, -6.7 * f, 6.5 * f, -3.8 * f); c.bezierCurveTo(9.8 * f, -2.3 * f, 9.8 * f, 2.3 * f, 6.5 * f, 3.8 * f); c.bezierCurveTo(3 * f, 6.7 * f, -3 * f, 7.4 * f, -7.2 * f, 4 * f); c.closePath() }
    kopf(1.07); c.fillStyle = T.rim; c.fill(); kopf(0.98); c.fillStyle = T.low; c.fill()
    c.save(); c.translate(0, ly * 0.6); kopf(0.86); c.fillStyle = T.mid; c.fill(); c.globalAlpha *= 0.7; c.translate(0.4, ly * 0.7); kopf(0.55); c.fillStyle = T.up; c.fill(); c.restore()
    c.strokeStyle = T.rim; c.lineWidth = 0.9
    c.globalAlpha *= 0.35; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-4, -3); c.lineTo(1, -1.6); c.lineTo(1, 1.6); c.lineTo(-4, 3); c.moveTo(1, -1.6); c.lineTo(4.5, 0); c.lineTo(1, 1.6); c.moveTo(-4, -3); c.lineTo(-6, 0); c.lineTo(-4, 3); c.moveTo(4.5, 0); c.lineTo(7, 0); c.stroke(); c.globalAlpha /= 0.35; c.lineWidth = 0.8
    c.fillStyle = T.rim; c.beginPath(); c.arc(8, -1.1, 0.5, 0, TAU); c.arc(8, 1.1, 0.5, 0, TAU); c.fill()
    for (const s of [-1, 1]) {
      c.fillStyle = s === ly ? T.up : T.mid; c.beginPath(); c.ellipse(2.2, s * 4.6, 3.3, 2.9, 0, 0, TAU); c.fill(); c.stroke()
      const m = this.mood
      if (m === 'ko') { c.strokeStyle = l.dark; c.lineWidth = 1; c.beginPath(); c.moveTo(1, s * 3.6); c.lineTo(4.4, s * 6.4); c.moveTo(4.4, s * 3.6); c.lineTo(1, s * 6.4); c.stroke() }
      else if (m === 'froh' || m === 'schlaf') { c.strokeStyle = '#16110c'; c.lineWidth = 1.2; c.beginPath(); m === 'froh' ? c.arc(2.2, s * 5, 2, s > 0 ? 3.5 : 0.4, s > 0 ? 5.9 : 2.8) : (c.moveTo(0.4, s * 5), c.lineTo(4.2, s * 5)); c.stroke() }
      else if (this.blink < 0) { c.strokeStyle = l.dark; c.beginPath(); c.moveTo(0.4, s * 5); c.lineTo(4, s * 5); c.stroke() } else {
        c.fillStyle = '#1b120c'; c.beginPath(); c.ellipse(2.5, s * 4.9, 2.65, 2.35, 0, 0, TAU); c.fill()
        const ir = l.eye === '#ffd34a' ? l.eye : l.iris || '#f4b63e'; c.fillStyle = ir; c.beginPath(); c.ellipse(2.5, s * 4.9, 2.25, 1.95, 0, 0, TAU); c.fill(); c.fillStyle = hell(ir, 0.5); c.beginPath(); c.ellipse(2.1, s * 4.9 + 0.7, 1.3, 0.8, 0, 0, TAU); c.fill()
        c.fillStyle = '#140d09'; c.beginPath(); c.ellipse(2.9, s * 5, 1.3, 1.55, 0, 0, TAU); c.fill()
        c.fillStyle = '#fff'; c.beginPath(); c.arc(3.5, s * 5 - 0.65, 0.72, 0, TAU); c.arc(2.1, s * 5 + 0.7, 0.32, 0, TAU); c.fill()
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
  // Funde
  nuss(c) { el(c, -2.5, 0, 6.2, 6.3, '#4a2e14'); el(c, -2.7, -0.3, 5.5, 5.6, '#b98548'); c.strokeStyle = '#7a5226'; c.lineWidth = 0.8; for (const q of [-3.4, -1.6, 1.6, 3.4]) { c.beginPath(); c.moveTo(-7, q * 0.6); c.quadraticCurveTo(-2.5, q * 1.5, 2, q * 0.6); c.stroke() } c.strokeStyle = '#5b3a18'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-8, 0); c.lineTo(3, 0); c.stroke() },
  blatthut(c) { for (const [f, k] of [['#1d4a24', 1.1], ['#4f9a42', 1], ['#86c25e', 0.6]]) { c.fillStyle = f; c.beginPath(); c.moveTo(4 * k, 0); c.quadraticCurveTo(0, -8.5 * k, -11 * k, 0); c.quadraticCurveTo(0, 8.5 * k, 4 * k, 0); c.fill() } c.strokeStyle = '#dff0b4'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(3, 0); c.lineTo(-10, 0); c.stroke(); el(c, -2, 2.6, 1.3, 1.3, '#d8372f'); el(c, -4, 3, 1.1, 1.1, '#e8503f') },
  pilz(c) { el(c, -2.3, 0.4, 7.2, 7.4, '#4d0f14'); el(c, -2.5, 0, 6.7, 6.9, '#cf2f2c'); el(c, -3, -1.6, 4, 3.2, '#ee5a48'); for (const [x, y, r] of [[-5.6, 2.6, 1.3], [-1, 3.6, 1], [0.6, -1.6, 1.4], [-4.8, -3.4, 1], [-2.6, 0.4, 1.2]]) el(c, x, y, r, r, '#fff6e6') },
  schneck(c) { el(c, -2.5, 0, 6.2, 6.4, '#5e3a1a'); el(c, -2.6, -0.3, 5.6, 5.8, '#d29a56'); c.strokeStyle = '#7c4c1e'; c.lineWidth = 1; c.beginPath(); for (let a = 0; a < 13; a += 0.3) c.lineTo(-2.5 + Math.cos(a) * a * 0.42, Math.sin(a) * a * 0.44); c.stroke(); el(c, -4, -2.4, 1.6, 1, '#f4cf96', 0.6) },
  sonne(c) { for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { const a = (i + k * 0.5) / 12 * TAU, r = 6.6 - k; el(c, -2.5 + Math.cos(a) * r, Math.sin(a) * r, 2.7, 1.5, k ? '#ffd13a' : '#e59a12', a) } el(c, -2.5, 0, 4.4, 4.4, '#4a2b14'); el(c, -2.7, -0.4, 3.6, 3.5, '#7a4a22'); for (let i = 0; i < 14; i++) { const r = Math.sqrt(i) * 0.9, a = i * 2.4; el(c, -2.5 + Math.cos(a) * r, Math.sin(a) * r, 0.42, 0.42, i % 2 ? '#d99b3a' : '#3a200e') } },
  kapuze(c) { for (const [f, k] of [['#120c22', 1.08], ['#33264f', 1], ['#4a3a70', 0.78]]) { c.fillStyle = f; c.beginPath(); c.moveTo(2.4 * k, -6.3 * k); c.bezierCurveTo(-6 * k, -9 * k, -12 * k, -5 * k, -15 * k, 0); c.bezierCurveTo(-12 * k, 5 * k, -6 * k, 9 * k, 2.4 * k, 6.3 * k); c.quadraticCurveTo(-1.6 * k, 0, 2.4 * k, -6.3 * k); c.fill() } c.strokeStyle = '#8d78c4'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(2, -6); c.quadraticCurveTo(-1.6, 0, 2, 6); c.stroke() },
  glutfinger(c) { glow(c, -2.5, 0, 14, '#ff7a2a', 0.7, 1); el(c, -2.5, 0, 6.1, 6.3, '#4c2413'); el(c, -2.5, 0, 5.4, 5.6, '#c96a2c'); el(c, -2.8, -0.6, 3.8, 3.9, '#ffb45a'); c.fillStyle = '#7a2f12'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.arc(-2.5 + Math.cos(a) * 4.5, Math.sin(a) * 4.7, 0.55, 0, TAU); c.fill() } el(c, -2.5, 0, 1.5, 1.5, '#fff0b8') },
  frosch(c) { el(c, -2.6, 0, 6.4, 6.6, '#245c2a'); el(c, -2.8, -0.3, 5.8, 5.9, '#5fb548'); for (const s of [-1, 1]) { el(c, 1.4, s * 4, 2.2, 2.2, '#7cd05e'); el(c, 1.9, s * 4.1, 1.3, 1.5, '#1a120c'); el(c, 2.3, s * 4 - 0.5, 0.45, 0.45, '#fff') } c.fillStyle = '#ffc93c'; c.strokeStyle = '#8a5510'; c.lineWidth = 0.6; c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU, r = i % 2 ? 4.4 : 2.7; c.lineTo(-3.6 + Math.cos(a) * r, Math.sin(a) * r) } c.fill(); c.stroke(); el(c, -3.6, 0, 1.2, 1.2, '#e0406a') },
  // Freunde
  binde(c) { c.strokeStyle = '#1b1715'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-6, 5); c.lineTo(3, -6); c.stroke(); el(c, 2.5, -5, 3, 2.7, '#221c19'); c.strokeStyle = '#f2ddb8'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-3, 2.5); c.lineTo(1.6, 1); c.stroke() },
  nesselkranz(c) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2; el(c, -2.5 + Math.cos(a) * 4.8, Math.sin(a) * 5 + 0.4, 2.3, 1.2, '#1f4d2a', a + 0.7); el(c, -2.5 + Math.cos(a) * 4.8, Math.sin(a) * 5, 2, 1, i % 2 ? '#5da44c' : '#7cc05e', a + 0.7) } for (const [x, y] of [[-6, -3], [-1, 5], [1.4, -3.4]]) el(c, x, y, 1.1, 1.1, '#f4e6ff') },
  topf(c) { el(c, -2.5, 0, 6.9, 7.1, '#5c2716'); el(c, -2.6, -0.3, 6.3, 6.5, '#c9704a'); el(c, -2.6, 0, 4.7, 4.9, '#8a4028'); el(c, -2.8, -0.4, 4, 4.1, '#d98a62'); el(c, -2.6, 0, 1, 1, '#4a1c10') },
}
const BACK = {
  blatt(c) { c.fillStyle = '#4c9a3b'; c.strokeStyle = '#2a5c22'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(7, 0); c.quadraticCurveTo(-2, -12, -17, 0); c.quadraticCurveTo(-2, 12, 7, 0); c.fill(); c.stroke(); c.beginPath(); c.moveTo(7, 0); c.lineTo(-17, 0); for (let i = 0; i < 4; i++) { c.moveTo(2 - i * 4, 0); c.lineTo(-2 - i * 4, -4.5 + i); c.moveTo(2 - i * 4, 0); c.lineTo(-2 - i * 4, 4.5 - i) } c.stroke() },
  haus(c) { el(c, -3, 0, 8.5, 7.8, '#c98f4b'); c.strokeStyle = '#7c4c1e'; c.lineWidth = 1.2; c.beginPath(); for (let a = 0; a < 15; a += 0.3) { const r = 0.5 * a; c.lineTo(-3 + Math.cos(a) * r, Math.sin(a) * r) } c.stroke() },
  fluegel(c, l) { const f = Math.sin(l.ph * 2) * 0.12; c.globalAlpha *= 0.72; for (const s of [-1, 1]) { el(c, 0, s * 11, 3.6, 11, '#aee9f2', s * (0.3 + f)); el(c, -6, s * 9.5, 3.2, 9, '#d6f6fa', s * (0.7 + f)) } c.globalAlpha /= 0.72 },
  cape(c, l) { const f = Math.sin(l.ph) * 2; c.fillStyle = '#d5314d'; c.beginPath(); c.moveTo(8, -5); c.quadraticCurveTo(-4, -9, -20, -9 + f); c.quadraticCurveTo(-16, f, -20, 9 + f); c.quadraticCurveTo(-4, 9, 8, 5); c.fill(); el(c, 7, 0, 2, 2, '#ffc93c') },
  schwingen(c, l) { const f = Math.sin(l.ph) * 0.15; for (const s of [-1, 1]) { c.save(); c.scale(1, s); c.rotate(f); c.fillStyle = '#b53a63'; c.strokeStyle = '#5a1531'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(4, 3); c.lineTo(6, 22); c.quadraticCurveTo(0, 17, -5, 22); c.quadraticCurveTo(-7, 14, -14, 15); c.quadraticCurveTo(-12, 8, -8, 3); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(3, 4); c.lineTo(-5, 22); c.moveTo(2, 4); c.lineTo(-14, 15); c.stroke(); c.restore() } },
  // Funde
  rinde(c) { el(c, -5, 0, 12.6, 8.8, '#2c1c10'); el(c, -5.2, -0.3, 11.6, 7.9, '#80593a'); c.strokeStyle = '#54371f'; c.lineWidth = 1; for (const q of [-5, -2.4, 0.4, 3, 5.4]) { c.beginPath(); c.moveTo(-15 + Math.abs(q), q); c.quadraticCurveTo(-5, q + 1.4, 5 - Math.abs(q), q); c.stroke() } c.strokeStyle = 'rgba(235,205,160,.5)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-12, -3.6); c.lineTo(1, -3.8); c.stroke(); el(c, -8, 3, 2.2, 1.5, '#7ba84a') },
  knall(c, l) { el(c, -5, 0, 8.6, 7.6, '#5b3a22'); el(c, -5.2, -0.3, 7.6, 6.7, '#a8733f'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = Math.sqrt(i) * 2.1; el(c, -5 + Math.cos(a) * r, Math.sin(a) * r, 2.2, 2.1, '#8a96a0'); el(c, -5.3 + Math.cos(a) * r, Math.sin(a) * r - 0.4, 1.7, 1.6, '#f6faff') } glow(c, -5, 0, 10, '#ffe9a0', 0.25 + Math.sin(l.ph) * 0.1, 1) },
  moos(c) { el(c, -5, 0, 13, 9.6, '#27401f'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); el(c, -5 + Math.cos(a) * r * 11.5, Math.sin(a) * r * 8, 2.8, 2.3, ['#5d8c38', '#7bab48', '#4c7a34'][i % 3]) } for (const [x, y] of [[-10, 3], [-2, -4], [1, 4]]) el(c, x, y, 1.3, 1.3, '#ffe9f4') },
  feder(c, l) { const f = Math.sin(l.ph) * 0.05; for (const s of [-1, 1]) for (let i = 4; i >= 0; i--) { c.save(); c.translate(5, s * 2); c.rotate(Math.PI - s * (0.16 + i * 0.17 + f)); el(c, 11 - i, 0, 11.5 - i, 2.7, '#1c2c3c'); el(c, 11 - i, -s * 0.3, 10.6 - i, 2, i % 2 ? '#4f86b8' : '#74a9d6'); c.strokeStyle = '#dcecf8'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(1, 0); c.lineTo(20 - i * 2, 0); c.stroke(); c.restore() } el(c, 5, 0, 2.4, 2.4, '#ffc93c') },
  panzer(c) { for (const s of [-1, 1]) { el(c, -4, s * 3.8, 13, 5.8, '#0f3a34', s * 0.06); el(c, -4, s * 3.5, 12, 4.9, '#1f8a76', s * 0.06); el(c, -1, s * 4 - 1, 7, 1.6, '#7be0c4', s * 0.06) } c.strokeStyle = '#0a2622'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(8, 0); c.lineTo(-17, 0); c.stroke(); el(c, 7.5, 0, 3, 5, '#14534a') },
  klette(c, l) { el(c, -5, 0, 12, 9.4, '#3a2a18'); c.strokeStyle = '#8a6a3c'; c.lineWidth = 0.9; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = Math.sqrt(i / 40), x = -5 + Math.cos(a) * r * 11, y = Math.sin(a) * r * 8.4, q = a + Math.sin(l.ph) * 0.1; c.moveTo(x, y); c.lineTo(x + Math.cos(q) * 3.4, y + Math.sin(q) * 3.4) } c.stroke(); for (const [x, y] of [[-9, -2], [-3, 3.5], [0, -3]]) { el(c, x, y, 3, 3, '#6b4a86'); el(c, x - 0.4, y - 0.5, 2.1, 2, '#c08ae0') } },
  igel(c, l) { el(c, -5, 0, 12.5, 9.2, '#2c1d12'); c.lineCap = 'round'; for (const [col, w] of [['#5b4128', 1.7], ['#e4c998', 0.7]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46), x = -5 + Math.cos(a) * r * 11, y = Math.sin(a) * r * 8; c.moveTo(x, y); c.lineTo(x - 3.8 + Math.cos(a) * 1.8, y + Math.sin(a) * 3.2) } c.stroke() } },
  puste(c, l) { const f = Math.sin(l.ph * 0.7) * 0.8; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.5; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = Math.sqrt(i / 15), x = -7 + Math.cos(a) * r * 11, y = Math.sin(a) * r * 9.5 + f * r; c.beginPath(); for (let k = 0; k < 8; k++) { const q = k / 8 * TAU; c.moveTo(x, y); c.lineTo(x + Math.cos(q) * 3.4, y + Math.sin(q) * 3.4) } c.stroke(); el(c, x, y, 1, 1, '#cbb98a') } el(c, 5, 0, 2, 2, '#9ed35b') },
  // Freunde
  nessel(c, l) { const f = Math.sin(l.ph) * 1.4; for (const [g, k] of [['#16361f', 1.07], ['#3f8242', 1], ['#5ea552', 0.7]]) { c.fillStyle = g; c.beginPath(); c.moveTo(8 * k, 0); for (let i = 0; i <= 6; i++) c.lineTo((6 - i * 4.2) * k, -(5 + (i % 2) * 2.6 + i * 0.7) * k); c.lineTo(-23 * k, f); for (let i = 6; i >= 0; i--) c.lineTo((6 - i * 4.2) * k, (5 + (i % 2) * 2.6 + i * 0.7) * k); c.closePath(); c.fill() } c.strokeStyle = '#d6efa8'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(7, 0); c.lineTo(-20, f); c.stroke() },
  schal(c, l) { const f = Math.sin(l.ph) * 2.4; for (const [g, w] of [['#0e1420', 5.6], ['#3a5a8c', 4.2]]) { c.strokeStyle = g; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(11, -5); c.quadraticCurveTo(14, 0, 11, 5); c.stroke(); c.lineWidth = w * 0.8; c.beginPath(); c.moveTo(10, 4); c.quadraticCurveTo(0, 9 + f, -11, 6 + f * 2); c.stroke() } },
  narbe(c) { c.strokeStyle = '#f0d3b0'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); for (const x of [-8, -4, 0]) { c.moveTo(x, -3.6); c.lineTo(x + 2.4, 2.6) } c.stroke() },
}

export const CLAWS = { dorn: '#5a2f1a', silber: '#e9f1f5', moos: '#9ed35b', glut: '#ff7a2a', stein: '#aeb7b0', kupfer: '#e08a4a', glas: '#7fe3d8', bernstein: '#ffc21e', reif: '#a9ecff', stern: '#d9a8ff', rudel: '#ff8fae' }
const LEUCHT = new Set(['glut', 'bernstein', 'reif', 'stern', 'rudel'])
// Was die Heldin sichtbar trägt: Fund vor gekaufter Ausrüstung
export const wearing = (w, f = {}) => { const k = f.krallen?.b || w.krallen; return { hat: f.kopf?.b || w.kopf, back: f.ruecken?.b || w.ruecken, claw: CLAWS[k], clawGlow: LEUCHT.has(k) } }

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
