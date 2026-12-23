// Spielstände und Startbildschirm. Der alte Stand aus Version 1 («mauerkoenig») bleibt unbenutzt liegen.
import { tr, en, setLang } from './i18n.js'
import { area } from './data.js'
import { dur } from './state.js'
import { HERO, look, portrait, wearing, Liz } from './lizard.js'
import { layout, CW, CH, M } from './land.js'
import { ground } from './gelaende.js'
import * as Fx from './fx.js'
import * as Deko from './deko.js'
import { area as gebiet } from './data.js'
import { setDay } from './light.js'
import * as Full from './full.js'
import * as Takt from './takt.js'
import { wide, code } from './pc.js'
export const N = 3, key = n => 'mk3-' + n
const LAST = 'mk3-last'
const read = k => { try { const s = JSON.parse(localStorage.getItem(k)); return s?.v === 1 && s.stats && Array.isArray(s.liz) ? s : null } catch { return null } }
export const load = n => read(key(n)) || read(key(n) + '-sicherung')
export const put = (n, s) => { try { localStorage.setItem(key(n), JSON.stringify(s)); return true } catch { return false } }
// Stände aus Version 2 werden nur gelesen und als Kopie übernommen, nie verändert
const v2 = n => read('mk2-' + n) || read('mk2-' + n + '-sicherung')
export function takeOver(n) { const s = v2(n), to = !load(n) ? n : [1, 2, 3].find(k => !load(k)); if (!s || !to) return 0; s.v3 = 1; s.aus = n; return put(to, s) ? to : 0 }
// Beim allerersten Start von Version 3 kommen alle alten Stände von selbst mit, jeder auf seinen Platz
function bring() {
  try {
    if (localStorage.getItem('mk3-geholt')) return; const neu = [1, 2, 3].some(n => ['', '-sicherung', '-weg'].some(e => localStorage.getItem(key(n) + e)))
    if (!neu) { let ok = true; for (const n of [1, 2, 3]) if (v2(n) && !takeOver(n)) ok = false; const l = localStorage.getItem('mk2-last'); if (l) localStorage.setItem(LAST, l); if (!ok) return }
    localStorage.setItem('mk3-geholt', 1)
  } catch {}
}
const bin = n => read(key(n) + '-weg')
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
let slot = 0
export const current = () => slot
// Ruft start(slot, spielstand oder null) auf, sobald etwas gewählt ist
export function title(start) {
  bring()
  const box = document.createElement('div'); box.id = 'title'; document.body.append(box); let sure = 0
  const cv = document.createElement('canvas'), wrap = document.createElement('div'); box.append(cv, wrap); wrap.className = 'tw'; let stop = scene(cv)
  const go = n => { Full.enter(); slot = n; const s = load(n); try { localStorage.setItem(LAST, n); if (s) localStorage.setItem(key(n) + '-sicherung', JSON.stringify(s)) } catch {} stop(); box.remove(); start(n, s) }
  const face = s => portrait(HERO, 'hero', wearing(s.worn || {}, s.fund), 74)
  const card = n => {
    const s = load(n), b = !s && bin(n)
    if (!s) return `<div class="slot free"><button data-t="new" data-n="${n}"><b>${tr('Neues Spiel')}</b><small>${tr('Platz {0} ist frei', n)}</small></button>${b ? `<button class="sm" data-t="undo" data-n="${n}">${tr('Gelöschtes zurückholen')}</button>` : ''}</div>`
    return `<div class="slot"><button data-t="go" data-n="${n}"><img alt="" src="${face(s)}"><span><b>${tr('{0}, Stufe {1}', esc(s.name), s.lvl)}</b><small>${area(Math.min(s.area, s.max)).name}<br>${tr('{0} {1}, {2} gespielt', s.liz.length, s.liz.length === 1 ? tr('Eidechse') : tr('Eidechsen'), dur(s.stats.time || 0))}</small></span></button><button class="sm${sure === n ? ' red' : ''}" data-t="del" data-n="${n}">${sure === n ? tr('Wirklich löschen?') : tr('Löschen')}</button></div>`
  }
  function draw() {
    const last = +localStorage.getItem(LAST), L = last && load(last), all = [1, 2, 3], free = all.find(n => !load(n)), alt = all.filter(n => v2(n) && !all.some(k => load(k)?.aus === n))
    wrap.innerHTML = `<div class="lg" role="group" aria-label="${tr('Sprache')}"><button data-t="de" lang="de" aria-pressed="${!en}">Deutsch</button><button data-t="en" lang="en" aria-pressed="${en}">English</button></div><h1${en ? ' class="en"' : ''}>${tr('Mauerkönig')}<sup>V3</sup></h1><div class="grow"></div>${L ? `<button class="b wide sun big" data-t="go" data-n="${last}">${tr('Weiterspielen')}<small>${tr('{0}, Stufe {1}', esc(L.name), L.lvl)}</small></button>` : alt.length ? '' : `<button class="b wide sun big" data-t="new" data-n="${free || 1}">${tr('Neues Spiel')}</button>`}
      ${alt.length ? `<div class="uv2"><b>${tr('Dein Stand aus Version 2')}</b><p>${free ? tr('Spiel damit weiter. Der alte Stand bleibt zusätzlich als Sicherung liegen.') : tr('Alle drei Plätze sind belegt. Lösch zuerst einen, um ihn zu übernehmen.')}</p>${free ? alt.map(n => { const s = v2(n); return `<button class="b" data-t="v2" data-n="${n}">${tr('{0}, Stufe {1} übernehmen', esc(s.name), s.lvl)}</button>` }).join('') : ''}</div>` : ''}
      ${Full.phone && !Full.app && !Full.ios ? `<div class="app"><p><b>${tr('Am besten als App')}</b>${Full.canInstall() ? tr('Immer Vollbild, ohne Meldung vom Browser. Deine Spielstände bleiben.') : tr('Tippe im Browser-Menü auf «Zum Startbildschirm hinzufügen». Dann ist immer Vollbild, ohne Meldung vom Browser.')}</p>${Full.canInstall() ? `<button class="b" data-t="app">${tr('Installieren')}</button>` : ''}</div>` : ''}
      <p class="save">${tr('Dein Spielstand liegt nur in diesem Browser auf diesem Gerät. Löschst du die Browserdaten, ist er weg. Sichern kannst du ihn im Spiel in den Optionen (Zahnrad im Menü).')}</p>
      ${L || alt.length || all.some(load) ? `<div class="slots">${all.map(card).join('')}</div>` : ''}`
  }
  box.addEventListener('click', e => {
    const t = e.target.closest('[data-t]'); if (!t) return; const n = +t.dataset.n, k = t.dataset.t
    if (k === 'de' || k === 'en') { if ((k === 'en') !== en) setLang(k); return }
    if (k === 'app') return Full.install()
    if (k === 'go' || (k === 'new' && !load(n))) return go(n)
    if (k === 'v2') { const to = takeOver(n); return to ? go(to) : draw() }
    if (k === 'del') { if (sure !== n) { sure = n; return draw() } try { localStorage.setItem(key(n) + '-weg', localStorage.getItem(key(n)) || localStorage.getItem(key(n) + '-sicherung')); localStorage.removeItem(key(n)); localStorage.removeItem(key(n) + '-sicherung') } catch {} sure = 0; return draw() }
    if (k === 'undo') { const s = bin(n); if (s && put(n, s)) localStorage.removeItem(key(n) + '-weg'); return draw() }
  })
  draw(); addEventListener('mk-app', () => { if (box.isConnected) draw() })
  // Am PC: Einladung aufs Handy
  if (wide()) code(location.origin + import.meta.env.BASE_URL).then(q => { const d = document.createElement('div'); d.className = 'phone'; d.innerHTML = `${q}<p><b>${tr('Am schönsten auf dem Handy')}</b>${tr('Scanne den Code mit der Handykamera, dann öffnet sich das Spiel dort.')}</p>`; box.append(d) }).catch(() => {})
}
// Hintergrund: die Mauer im Sonnenlicht, drei Eidechsen streifen umher
function scene(cv) {
  const c = cv.getContext('2d'), L = { ...layout(0), A: gebiet(0) }, Z = [new Liz(L.nest.x, L.nest.y - 50, 2.5, HERO, -0.6), new Liz(L.nest.x - 90, L.nest.y + 80, 1.6, look(1, 1), 0.4), new Liz(L.nest.x + 110, L.nest.y - 150, 1.5, look(3, 11), 2)], go = Z.map(() => ({ t: 0 })); let run = true, last = performance.now(), T = 0, g = null; ground(0, b => { g = b })
  setDay(90); Z[1].mood = 'froh'
  function f(now) {
    if (!run) return; requestAnimationFrame(f); Takt.messen(now); if (Takt.warten(now - last)) return; const dt = Math.min(0.045, (now - last) / 1000), q = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; last = now; T += dt
    if (cv.width !== W * q || cv.height !== H * q) { cv.width = W * q; cv.height = H * q } const z = W > 700 ? Math.max(W / 1250, H / 760) : Math.max(W / 390, H / 900) * 1.05, X = L.nest.x, Y = L.nest.y + 50; c.setTransform(q * z, 0, 0, q * z, (W / 2 - X * z) * q, (H / 2 - Y * z) * q); if (g) c.drawImage(g, L.ox - M, L.oy - M, CW + 2 * M, CH + 2 * M); else { c.fillStyle = '#55635f'; c.fillRect(X - 900, Y - 900, 1800, 1800) }
    Fx.sunspot(c, { x: X - 60, y: Y - 200, r: 95 }, 1); Deko.draw(c, [L], () => true, T, Z[0], true, 0)
    Z.forEach((l, i) => { const o = go[i]; if ((o.t -= dt) < 0) { o.t = 2 + Math.random() * 3.5; o.on = Math.random() < 0.65; o.x = X - 150 + Math.random() * 300; o.y = Y - 330 + Math.random() * 250 } const d = Math.hypot(o.x - l.x, o.y - l.y), v = o.on && d > 20 ? 70 + i * 15 : 0; l.update(dt, v ? (o.x - l.x) / d * v : 0, v ? (o.y - l.y) / d * v : 0); l.draw(c, i ? {} : { hat: 'krone', back: 'cape' }) }); Deko.draw(c, [L], () => true, T, Z[0], false, 0)
    // Schräge Sonnenstrahlen mit tanzendem Staub
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = X - 330 + i * 125 + Math.sin(T * 0.25 + i) * 16, b = 26 + i * 13 % 34, a = 0.1 + Math.sin(T * 0.6 + i * 1.9) * 0.045, l = c.createLinearGradient(x, Y - 480, x + 230, Y + 130); l.addColorStop(0, `rgba(255,226,140,${a * 2})`); l.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = l; c.beginPath(); c.moveTo(x, Y - 480); c.lineTo(x + b, Y - 480); c.lineTo(x + b * 3 + 210, Y + 150); c.lineTo(x + 180, Y + 150); c.fill() } for (let i = 0; i < 26; i++) { const x = X - 210 + (i * 83.7 + T * (5 + i % 4)) % 420, y = Y - 420 + (i * 57.3 + T * (7 + i % 5)) % 470; c.globalAlpha = 0.35 + Math.sin(T * 1.7 + i) * 0.3; c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x, y, 1.2 + i % 3 * 0.5, 0, 6.3); c.fill() } c.restore()
    c.setTransform(q, 0, 0, q, 0, 0); const b = c.createLinearGradient(0, H * 0.34, 0, H); b.addColorStop(0, 'rgba(20,33,29,0)'); b.addColorStop(0.5, 'rgba(20,33,29,.72)'); b.addColorStop(1, 'rgba(20,33,29,.96)'); c.fillStyle = b; c.fillRect(0, 0, W, H)
  }
  requestAnimationFrame(f); return () => { run = false; g?.close?.() }
}
