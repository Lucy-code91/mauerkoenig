// Spielstände und Startbildschirm. Der alte Stand aus Version 1 («mauerkoenig») bleibt unbenutzt liegen.
import { tr, en, setLang } from './i18n.js'
import { area } from './data.js'
import { dur } from './state.js'
import { HERO, look, portrait, wearing, Liz } from './lizard.js'
import { layout, CW, CH, M } from './land.js'
import { makeGround } from './art.js'
import { setDay } from './light.js'
import * as Full from './full.js'
import { wide, code } from './pc.js'
export const N = 3, key = n => 'mk2-' + n
const LAST = 'mk2-last'
const read = k => { try { const s = JSON.parse(localStorage.getItem(k)); return s?.v === 1 && s.stats && Array.isArray(s.liz) ? s : null } catch { return null } }
export const load = n => read(key(n)) || read(key(n) + '-sicherung')
export const put = (n, s) => { try { localStorage.setItem(key(n), JSON.stringify(s)); return true } catch { return false } }
const bin = n => read(key(n) + '-weg')
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
let slot = 0
export const current = () => slot
// Ruft start(slot, spielstand oder null) auf, sobald etwas gewählt ist
export function title(start) {
  const box = document.createElement('div'); box.id = 'title'; document.body.append(box); let sure = 0
  const cv = document.createElement('canvas'), wrap = document.createElement('div'); box.append(cv, wrap); wrap.className = 'tw'; let stop = scene(cv)
  const go = n => { Full.enter(); slot = n; const s = load(n); try { localStorage.setItem(LAST, n); if (s) localStorage.setItem(key(n) + '-sicherung', JSON.stringify(s)) } catch {} stop(); box.remove(); start(n, s) }
  const face = s => portrait(HERO, 'hero', wearing(s.worn || {}), 74)
  const card = n => {
    const s = load(n), b = !s && bin(n)
    if (!s) return `<div class="slot free"><button data-t="new" data-n="${n}"><b>${tr('Neues Spiel')}</b><small>${tr('Platz {0} ist frei', n)}</small></button>${b ? `<button class="sm" data-t="undo" data-n="${n}">${tr('Gelöschtes zurückholen')}</button>` : ''}</div>`
    return `<div class="slot"><button data-t="go" data-n="${n}"><img alt="" src="${face(s)}"><span><b>${tr('{0}, Stufe {1}', esc(s.name), s.lvl)}</b><small>${area(Math.min(s.area, s.max)).name}<br>${tr('{0} {1}, {2} gespielt', s.liz.length, s.liz.length === 1 ? tr('Eidechse') : tr('Eidechsen'), dur(s.stats.time || 0))}</small></span></button><button class="sm${sure === n ? ' red' : ''}" data-t="del" data-n="${n}">${sure === n ? tr('Wirklich löschen?') : tr('Löschen')}</button></div>`
  }
  function draw() {
    const last = +localStorage.getItem(LAST), L = last && load(last), all = [1, 2, 3], free = all.find(n => !load(n))
    wrap.innerHTML = `<div class="lg" role="group" aria-label="${tr('Sprache')}"><button data-t="de" lang="de" aria-pressed="${!en}">Deutsch</button><button data-t="en" lang="en" aria-pressed="${en}">English</button></div><h1${en ? ' class="en"' : ''}>${tr('Mauerkönig')}</h1><div class="grow"></div>${L ? `<button class="b wide sun big" data-t="go" data-n="${last}">${tr('Weiterspielen')}<small>${tr('{0}, Stufe {1}', esc(L.name), L.lvl)}</small></button>` : `<button class="b wide sun big" data-t="new" data-n="${free || 1}">${tr('Neues Spiel')}</button>`}
      <p class="save">${tr('Dein Spielstand liegt nur in diesem Browser auf diesem Gerät. Löschst du die Browserdaten, ist er weg. Sichern kannst du ihn im Spiel unter Album, Optionen.')}</p>
      ${L || all.some(load) ? `<div class="slots">${all.map(card).join('')}</div>` : ''}`
  }
  box.addEventListener('click', e => {
    const t = e.target.closest('[data-t]'); if (!t) return; const n = +t.dataset.n, k = t.dataset.t
    if (k === 'de' || k === 'en') { if ((k === 'en') !== en) setLang(k); return }
    if (k === 'go' || (k === 'new' && !load(n))) return go(n)
    if (k === 'del') { if (sure !== n) { sure = n; return draw() } try { localStorage.setItem(key(n) + '-weg', localStorage.getItem(key(n)) || localStorage.getItem(key(n) + '-sicherung')); localStorage.removeItem(key(n)); localStorage.removeItem(key(n) + '-sicherung') } catch {} sure = 0; return draw() }
    if (k === 'undo') { const s = bin(n); if (s && put(n, s)) localStorage.removeItem(key(n) + '-weg'); return draw() }
  })
  draw()
  // Am PC: Einladung aufs Handy
  if (wide()) code(location.origin + import.meta.env.BASE_URL).then(q => { const d = document.createElement('div'); d.className = 'phone'; d.innerHTML = `${q}<p><b>${tr('Am schönsten auf dem Handy')}</b>${tr('Scanne den Code mit der Handykamera, dann öffnet sich das Spiel dort.')}</p>`; box.append(d) }).catch(() => {})
}
// Hintergrund: die Mauer im Sonnenlicht, drei Eidechsen streifen umher
function scene(cv) {
  const c = cv.getContext('2d'), L = layout(0), g = makeGround(L), Z = [new Liz(L.nest.x, L.nest.y - 50, 2.5, HERO, -0.6), new Liz(L.nest.x - 90, L.nest.y + 80, 1.6, look(1, 1), 0.4), new Liz(L.nest.x + 110, L.nest.y - 150, 1.5, look(3, 11), 2)], go = Z.map(() => ({ t: 0 })); let run = true, last = performance.now(), T = 0
  setDay(90); Z[1].mood = 'froh'
  function f(now) {
    if (!run) return; requestAnimationFrame(f); const dt = Math.min(0.045, (now - last) / 1000), q = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; last = now; T += dt
    if (cv.width !== W * q || cv.height !== H * q) { cv.width = W * q; cv.height = H * q } const z = W > 700 ? Math.max(W / 1250, H / 760) : Math.max(W / 390, H / 900) * 1.05, X = L.nest.x, Y = L.nest.y + 50; c.setTransform(q * z, 0, 0, q * z, (W / 2 - X * z) * q, (H / 2 - Y * z) * q); c.drawImage(g, L.ox - M, L.oy - M, CW + 2 * M, CH + 2 * M)
    const s = c.createRadialGradient(X - 60, Y - 200, 20, X - 60, Y - 200, 330); s.addColorStop(0, 'rgba(255,205,90,.42)'); s.addColorStop(1, 'rgba(255,205,90,0)'); c.fillStyle = s; c.fillRect(X - 500, Y - 600, 1000, 1200)
    Z.forEach((l, i) => { const o = go[i]; if ((o.t -= dt) < 0) { o.t = 2 + Math.random() * 3.5; o.on = Math.random() < 0.65; o.x = X - 150 + Math.random() * 300; o.y = Y - 330 + Math.random() * 250 } const d = Math.hypot(o.x - l.x, o.y - l.y), v = o.on && d > 20 ? 70 + i * 15 : 0; l.update(dt, v ? (o.x - l.x) / d * v : 0, v ? (o.y - l.y) / d * v : 0); l.draw(c, i ? {} : { hat: 'krone' }) })
    c.setTransform(q, 0, 0, q, 0, 0); const b = c.createLinearGradient(0, H * 0.34, 0, H); b.addColorStop(0, 'rgba(20,33,29,0)'); b.addColorStop(0.5, 'rgba(20,33,29,.72)'); b.addColorStop(1, 'rgba(20,33,29,.96)'); c.fillStyle = b; c.fillRect(0, 0, W, H)
  }
  requestAnimationFrame(f); return () => { run = false }
}
