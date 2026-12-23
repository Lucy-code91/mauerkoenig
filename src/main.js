import { tr, en, lang } from './i18n.js'
import '@fontsource/grandstander/latin-600.css'
import '@fontsource/grandstander/latin-700.css'
import '@fontsource/grandstander/latin-800.css'
import '@fontsource/atkinson-hyperlegible/latin-400.css'
import '@fontsource/atkinson-hyperlegible/latin-700.css'
import './style.css'
import './pc.js'
import * as G from './state.js'
import * as W from './world.js'
import * as U from './ui.js'
import * as A from './audio.js'
import * as Slots from './slots.js'
import * as Takt from './takt.js'
import * as Version from './version.js'

// index.html steht auf Deutsch, für Englisch wird es hier umgestellt
if (en) {
  document.documentElement.lang = lang; document.title = tr('Mauerkönig') + ' V3'; document.getElementById('me').ariaLabel = tr('Deine Eidechse'); document.getElementById('close').ariaLabel = tr('Schliessen'); document.getElementById('flee').textContent = tr('Aufgeben')
  document.querySelector('link[rel=manifest]').href = import.meta.env.BASE_URL + 'manifest-en.webmanifest'; document.querySelector('meta[name=apple-mobile-web-app-title]').content = tr('Mauerkönig')
}
const cv = document.getElementById('game'), c = cv.getContext('2d')
let vw, vh, dpr, fine = 2, slow = 0, seen = 0, last = 0 // last = 0: gleich neu zeichnen
function size() { dpr = Math.min(fine, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = vw * dpr; cv.height = vh * dpr; last = 0 }
addEventListener('resize', size); size()

// Erst Spielstand wählen, dann beginnt die Welt
let live = false
navigator.storage?.persist?.().catch(() => {})
function save() { if (!live || U.ui.importing) return; G.S.last = Date.now(); Slots.put(Slots.current(), G.S) }
function catchUp() { const sec = Math.max(0, (Date.now() - G.S.last) / 1000); G.S.last = Date.now(); if (sec < 2) return; const r = G.offline(sec); if (sec > 90 && (r.food >= 1 || r.born.length)) U.away(r); else if (r.born.length) U.born(r.born); W.syncPals() }
function boot(n, saved) {
  document.body.classList.remove('pre'); A.unlock(); G.setState(saved || G.fresh()); W.load(Math.min(G.S.area, G.S.max)); W.w.tails = G.D.tails; W.w.hp = G.D.hp; U.initUi()
  if (saved) catchUp(); U.introArea(G.S.area); U.bauRescue(); U.news(!!saved); live = true; last = performance.now(); requestAnimationFrame(frame)
}
Version.start(() => live)
U.ui.home = () => { save(); live = false; location.reload() }

// ---------- Steuerung: Finger irgendwo aufsetzen und ziehen, kurz tippen = anpeilen ----------
let id = null, start
cv.addEventListener('pointerdown', e => { if (!live) return; A.unlock(); if (id !== null || U.paused()) return; id = e.pointerId; start = { x: e.clientX, y: e.clientY, t: performance.now() }; W.w.joy = { ox: e.clientX, oy: e.clientY, x: 0, y: 0, m: 0 } })
addEventListener('pointermove', e => {
  const j = W.w.joy; if (e.pointerId !== id || !j) return
  const dx = e.clientX - j.ox, dy = e.clientY - j.oy, d = Math.hypot(dx, dy); if (d > 9) j.show = 1
  if (d > 0) { j.x = dx / d; j.y = dy / d } j.m = j.show ? Math.min(1, d / 52) : 0
  if (d > 74) { j.ox += dx / d * (d - 74); j.oy += dy / d * (d - 74) }
})
const up = e => { if (e.pointerId !== id) return; id = null; const j = W.w.joy; W.w.joy = null; if (e.type === 'pointerup' && j && !j.show && performance.now() - start.t < 400 && !U.paused()) { const p = W.toWorld(e.clientX, e.clientY); W.tap(p.x, p.y) } }
addEventListener('pointerup', up); addEventListener('pointercancel', up)
const keys = {}
function key(e) { if (!live || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.type === 'keydown' && U.hotkey(e)) return e.preventDefault(); keys[e.key.toLowerCase()] = e.type === 'keydown'; const x = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), y = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0), d = Math.hypot(x, y); if (id === null) W.w.joy = d ? { x: x / d, y: y / d, m: keys.shift ? 0.4 : 1 } : null }
addEventListener('keydown', key); addEventListener('keyup', key)
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault())

// ---------- Hauptschleife ----------
let saveT = 0, hintT = 6
function frame(now) {
  requestAnimationFrame(frame); Takt.messen(now); if (Takt.warten(now - last, U.paused())) return
  const real = last ? Math.min(1, (now - last) / 1000) : 0.016; last = now; const dt = Math.min(0.045, real)
  const born = G.tick(real); if (born.length) { if (W.w.fight) { W.syncPals(); born.forEach(l => U.toast(l.name + ' ' + tr('ist geschlüpft!'), 'good')) } else U.born(born) }
  // Ruckelt es über längere Zeit, etwas gröber zeichnen (2 → 1.6 → 1.3)
  if (real < 0.2 && !U.paused()) { seen += real; slow += real > 0.024 ? 1 : -0.5; slow = Math.max(0, slow); if (seen > 6 && slow > 90 && fine > 1.3) { fine = fine > 1.6 ? 1.6 : 1.3; slow = 0; seen = 0; size() } }
  if (!U.paused()) W.update(dt); else W.w.joy = null
  W.draw(c, vw, vh, dpr, dt); U.hud(real); if ((hintT -= real) < 0) { hintT = 3; U.hints() } A.setMood(W.w.fight || W.w.ring || W.w.bau || W.w.foes.some(e => e.elite && e.st !== 'roam' && e.st !== 'back') ? 2 : W.isNight() ? 1 : 0)
  if ((saveT += real) > 8) { saveT = 0; save() }
}
document.addEventListener('visibilitychange', () => { if (!live) return; if (document.hidden) { save(); A.suspend() } else { catchUp(); A.resume(); last = performance.now() } })
addEventListener('pagehide', save)
if (import.meta.env.DEV) { const X = await import('./explore.js'), Land = await import('./land.js'); const P = await import('./party.js'), F = await import('./foes.js'), B = await import('./bau.js'), St = await import('./story.js'), Lo = await import('./loot.js'), Be = await import('./beute.js'); Object.assign(window, { G, W, U, X, Land, P, F, B, St, Lo, Be, save }) }
const quick = import.meta.env.DEV && +new URLSearchParams(location.search).get('slot')
Slots.title(boot); if (quick) document.querySelector(`[data-t][data-n="${quick}"]`)?.click()
