// Vollbild auf dem Handy. Browser erlauben es nur direkt nach einer Berührung, darum beim Start des Spiels.
// Gilt fürs Gerät, nicht für den Spielstand.
const KEY = 'mk3-vollbild', root = document.documentElement, touch = matchMedia('(pointer: coarse)').matches
const isApp = () => ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches && !document.fullscreenElement) || navigator.standalone === true
export const app = isApp()
export const can = () => !app && !!root.requestFullscreen && document.fullscreenEnabled !== false
export const on = () => { try { const v = localStorage.getItem(KEY); return v === null ? touch : v === '1' } catch { return touch } }
export function enter() { if (can() && on() && !document.fullscreenElement) root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}) }
export function toggle() { const v = !on(); try { localStorage.setItem(KEY, v ? '1' : '0') } catch {} if (v) enter(); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}) }
// Sperren oder Fensterwechsel beendet das Vollbild: bei der nächsten Berührung wieder herstellen.
// Je nach Gerät endet es kurz vor, während oder kurz nach dem Verstecken. Wer selbst zurückwischt, bleibt draussen.
let back = false, lost = -1e9, seen = -1e9, full = false
const now = () => performance.now()
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement) { full = true; back = false; return }
  if (full && (document.hidden || !document.hasFocus() || now() - seen < 1500)) back = true; full = false; lost = now()
})
document.addEventListener('visibilitychange', () => { if (!document.hidden) { seen = now(); return } if (document.fullscreenElement || now() - lost < 1500) back = true })
for (const e of ['pointerup', 'touchend']) addEventListener(e, () => { if (!back) return; if (!can() || !on()) back = false; else enter() }, true)
// Als App auf den Startbildschirm legen (Android fragt über dieses Ereignis)
let ask = null
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; dispatchEvent(new Event('mk-app')) })
addEventListener('appinstalled', () => { ask = null; dispatchEvent(new Event('mk-app')) })
export const canInstall = () => !!ask
export async function install() { const e = ask; ask = null; await e?.prompt(); dispatchEvent(new Event('mk-app')) }
export const phone = touch
export const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
