import '@fontsource/grandstander/latin-600.css'
import '@fontsource/grandstander/latin-700.css'
import '@fontsource/grandstander/latin-800.css'
import '@fontsource/atkinson-hyperlegible/latin-400.css'
import '@fontsource/atkinson-hyperlegible/latin-700.css'
import './style.css'
import * as G from './state.js'
import * as W from './world.js'
import * as U from './ui.js'
import * as A from './audio.js'

const KEY = 'mauerkoenig', cv = document.getElementById('game'), c = cv.getContext('2d')
let vw, vh, dpr
function size() { dpr = Math.min(2, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = vw * dpr; cv.height = vh * dpr }
addEventListener('resize', size); size()

// Spielstand laden; ist er beschädigt, hilft die Sicherung vom letzten Start
const read = k => { try { const s = JSON.parse(localStorage.getItem(k)); return s?.v === 1 && s.stats ? s : null } catch { return null } }
const saved = read(KEY) || read(KEY + '-sicherung')
if (saved) try { localStorage.setItem(KEY + '-sicherung', JSON.stringify(saved)) } catch {}
navigator.storage?.persist?.().catch(() => {})
G.setState(saved || G.fresh())
function save() { if (U.ui.importing) return; G.S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(G.S)) } catch {} }
W.load(Math.min(G.S.area, G.S.max)); W.w.tails = G.D.tails; U.initUi()
function catchUp() { const sec = Math.max(0, (Date.now() - G.S.last) / 1000); G.S.last = Date.now(); if (sec < 2) return; const r = G.offline(sec); if (sec > 90 && (r.food >= 1 || r.born.length)) U.away(r); else if (r.born.length) U.born(r.born); W.syncPals() }
if (saved) catchUp(); U.introArea(G.S.area); U.news()

// ---------- Steuerung: Finger irgendwo aufsetzen und ziehen, kurz tippen = anpeilen ----------
let id = null, start
cv.addEventListener('pointerdown', e => { A.unlock(); if (id !== null || U.paused()) return; id = e.pointerId; start = { x: e.clientX, y: e.clientY, t: performance.now() }; W.w.joy = { ox: e.clientX, oy: e.clientY, x: 0, y: 0, m: 0 } })
addEventListener('pointermove', e => {
  const j = W.w.joy; if (e.pointerId !== id || !j) return
  const dx = e.clientX - j.ox, dy = e.clientY - j.oy, d = Math.hypot(dx, dy); if (d > 9) j.show = 1
  if (d > 0) { j.x = dx / d; j.y = dy / d } j.m = j.show ? Math.min(1, d / 52) : 0
  if (d > 74) { j.ox += dx / d * (d - 74); j.oy += dy / d * (d - 74) }
})
const up = e => { if (e.pointerId !== id) return; id = null; const j = W.w.joy; W.w.joy = null; if (e.type === 'pointerup' && j && !j.show && performance.now() - start.t < 400 && !U.paused()) { const p = W.toWorld(e.clientX, e.clientY); W.tap(p.x, p.y) } }
addEventListener('pointerup', up); addEventListener('pointercancel', up)
const keys = {}
function key(e) { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; keys[e.key.toLowerCase()] = e.type === 'keydown'; const x = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), y = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0), d = Math.hypot(x, y); if (id === null) W.w.joy = d ? { x: x / d, y: y / d, m: keys.shift ? 0.4 : 1 } : null }
addEventListener('keydown', key); addEventListener('keyup', key)
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault())

// ---------- Hauptschleife ----------
let last = performance.now(), saveT = 0
function frame(now) {
  requestAnimationFrame(frame)
  const real = Math.min(1, (now - last) / 1000); last = now; const dt = Math.min(0.045, real)
  const born = G.tick(real); if (born.length) { if (W.w.fight) { W.syncPals(); born.forEach(l => U.toast(l.name + ' ist geschlüpft!', 'good')) } else U.born(born) }
  if (!U.paused()) W.update(dt); else W.w.joy = null
  W.draw(c, vw, vh, dpr, dt); U.hud(real); A.setMood(W.w.fight ? 2 : W.isNight() ? 1 : 0)
  if ((saveT += real) > 8) { saveT = 0; save() }
}
requestAnimationFrame(frame)
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); A.suspend() } else { catchUp(); A.resume(); last = performance.now() } })
addEventListener('pagehide', save)
if (import.meta.env.DEV) { const X = await import('./explore.js'), Land = await import('./land.js'); Object.assign(window, { G, W, U, X, Land, save }) }
