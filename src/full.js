// Vollbild auf dem Handy. Browser erlauben es nur direkt nach einer Berührung, darum beim Start des Spiels.
// Gilt fürs Gerät, nicht für den Spielstand.
const KEY = 'mk2-vollbild', root = document.documentElement, touch = matchMedia('(pointer: coarse)').matches
const isApp = () => ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches && !document.fullscreenElement) || navigator.standalone === true
export const app = isApp()
export const can = () => !app && !!root.requestFullscreen && document.fullscreenEnabled !== false
export const on = () => { try { const v = localStorage.getItem(KEY); return v === null ? touch : v === '1' } catch { return touch } }
export function enter() { if (can() && on() && !document.fullscreenElement) root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}) }
export function toggle() { const v = !on(); try { localStorage.setItem(KEY, v ? '1' : '0') } catch {} if (v) enter(); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}) }
// Nach dem Wechsel in eine andere App ist das Vollbild weg: bei der nächsten Berührung wieder herstellen
let was = false, back = false
document.addEventListener('visibilitychange', () => { if (document.hidden) was = !!document.fullscreenElement || back; else back = was })
addEventListener('pointerup', () => { if (!back) return; back = false; enter() })
// Als App auf den Startbildschirm legen (Android fragt über dieses Ereignis)
let ask = null
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e })
addEventListener('appinstalled', () => { ask = null })
export const canInstall = () => !!ask
export async function install() { const e = ask; ask = null; await e?.prompt() }
export const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
