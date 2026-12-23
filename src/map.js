// Weltkarte mit Nebel
import { tr } from './i18n.js'
import * as G from './state.js'
import { area, resident, champ } from './data.js'
import * as Land from './land.js'
import * as W from './world.js'
import * as X from './explore.js'
import { star, shadeOf } from './art.js'
const TW = 112, TH = 146, K = TW / Land.CW
export const cols = () => { let m = 0; for (let i = 0; i <= G.S.max + 1; i++) m = Math.max(m, Land.grid(i)[0]); return m + 2 }
export const mapSize = () => [cols() * TW + 16, 5 * TH + 16]
const org = i => { const [x, y] = Land.grid(i); return [(x + 1) * TW + 8, (y + 4) * TH + 8] }
export function hit(x, y) { const i = Land.indexOf(Math.floor((x - 8) / TW) - 1, Math.floor((y - 8) / TH) - 4); return i >= 0 && i <= G.S.max + 1 ? i : -1 }
export const originOf = org
export function draw(cv, sel) {
  const [w, h] = mapSize(), q = 2; cv.width = w * q; cv.height = h * q; cv.style.width = w + 'px'; cv.style.height = h + 'px'
  const c = cv.getContext('2d'); c.scale(q, q); c.fillStyle = '#24453a'; c.beginPath(); c.roundRect(0, 0, w, h, 18); c.fill()
  const dot = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
  for (let i = 0; i <= G.S.max + 1; i++) {
    const [ox, oy] = org(i), A = area(i), lock = i > G.S.max; c.save(); c.beginPath(); c.roundRect(ox + 1, oy + 1, TW - 2, TH - 2, 10); c.clip()
    c.fillStyle = lock ? '#1a332a' : A.col[0]; c.fillRect(ox, oy, TW, TH)
    if (!lock) {
      const L = W.chunk(i), P = p => [ox + (p.x - L.ox) * K, oy + (p.y - L.oy) * K]
      c.fillStyle = A.col[1]; for (let k = 0; k < 60; k++) c.fillRect(ox + (k * 37 % TW), oy + (k * 53 % TH), 9, 5)
      for (const o of L.water) { const [x, y] = P(o); dot(x, y, o.r * K, '#3d7f98') } for (const o of L.pads) { const [x, y] = P(o); dot(x, y, 2.4, '#7fb854') } for (const o of L.bushes) { const [x, y] = P(o); dot(x, y, 4, '#3f7740') } for (const o of L.suns) { const [x, y] = P(o); dot(x, y, 4.4, '#ffd257') } for (const o of L.mounds) { const [x, y] = P(o); dot(x, y, 3.2, '#3e2a18') }
      const f = X.fogOf(i); for (let k = 0; k < f.length; k++) if (f[k] === '0') { const x = ox + (k % X.FX + 0.5) * TW / X.FX, y = oy + (Math.floor(k / X.FX) + 0.5) * TH / X.FY; dot(x, y, 12, '#b7c8a6') } for (let k = 0; k < f.length; k++) if (f[k] === '0') dot(ox + (k % X.FX + 0.4) * TW / X.FX, oy + (Math.floor(k / X.FX) + 0.35) * TH / X.FY, 5, '#cddabc')
      const s = X.secrets(i), see = p => { const x = Math.floor((p.x - L.ox) / Land.CW * X.FX), y = Math.floor((p.y - L.oy) / Land.CH * X.FY); return f[y * X.FX + x] === '1' }
      if (L.view && see(L.view)) { const [x, y] = P(L.view); c.fillStyle = '#5b3d1e'; c.fillRect(x - 2.5, y - 8, 5, 12) } if (L.cave && see(L.cave)) { const [x, y] = P(L.cave); dot(x, y, 6, '#89928f'); dot(x, y + 1.5, 3.6, '#0e0b10') }
      if (s.includes('v')) for (const d of L.digs) if (!s.includes(d.id)) { const [x, y] = P(d); c.strokeStyle = '#c22f2f'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4); c.moveTo(x + 4, y - 4); c.lineTo(x - 4, y + 4); c.stroke() }
      if (L.lair && (s.includes('v') || see(L.lair) || G.S.tro[i])) { const [x, y] = P(L.lair); c.fillStyle = G.S.tro[i] ? '#7bd45a' : '#ff5a48'; c.strokeStyle = '#14211d'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 7, y + 5); c.lineTo(x - 8, y - 5); c.lineTo(x - 3.5, y); c.lineTo(x, y - 7); c.lineTo(x + 3.5, y); c.lineTo(x + 8, y - 5); c.lineTo(x + 7, y + 5); c.closePath(); c.stroke(); c.fill() }
      const [nx, ny] = P(L.nest); dot(nx, ny, 8, G.S.nests[i] ? '#ffc93c' : '#6b6b60'); dot(nx, ny, 4.4, '#241d1a')
      if (L.npc && see(L.npc)) { const [x, y] = P(L.npc), m = X.npcMark(i); dot(x, y, 7, m ? '#fff' : '#d8d0b8'); c.fillStyle = '#14211d'; c.font = '800 11px Grandstander, sans-serif'; c.textAlign = 'center'; c.fillText(m || '☺', x, y + 4) }
    } else { c.fillStyle = '#9db59f'; c.font = '800 38px Grandstander, sans-serif'; c.textAlign = 'center'; c.fillText('?', ox + TW / 2, oy + TH / 2 + 14) }
    if (!lock) { const [a, b] = G.lvRange(i), T = `${tr('Stufe {0}–{1}', a, b)}`; c.font = '800 13px Grandstander, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#14211d'; c.strokeText(T, ox + TW / 2, oy + TH - 9); c.fillStyle = b <= G.S.lvl - 2 ? '#9be37e' : a <= G.S.lvl + 2 ? '#fff' : a <= G.S.lvl + 5 ? '#ffb347' : '#ff6a55'; c.fillText(T, ox + TW / 2, oy + TH - 9) }
    c.restore()
    if (G.S.expl[i]) { c.fillStyle = '#ffc93c'; star(c, ox + TW - 14, oy + 14, 8) }
    if (i === sel) { c.strokeStyle = '#ffc93c'; c.lineWidth = 4; c.beginPath(); c.roundRect(ox + 1, oy + 1, TW - 2, TH - 2, 10); c.stroke() }
  }
  // Wächter und Heldin
  const at = p => [8 + (p.x / Land.CW + 1) * TW, 8 + (p.y / Land.CH + 4) * TH]
  if (Land.dirTo(G.S.max, G.S.max + 1) >= 0) { const [x, y] = at(Land.guardPos(G.S.max)); dot(x, y, 9, '#c22f5f'); dot(x - 3, y - 1, 2, '#fff'); dot(x + 3, y - 1, 2, '#fff') }
  const H = W.here().cave1 ? W.chunk(G.S.area).cave : W.w.hero, [x, y] = at(H); dot(x, y, 8, '#fff'); dot(x, y, 5.5, '#2f9d4f')
  const T = X.target(); if (T) { const [a, b] = at(T); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(a, b, 11, 0, 7); c.stroke() }
}
