// Gibt es eine neue Fassung? Fragt nur die Startseite ab und vergleicht den Namen der Programmdatei.
// Im Startbild wird gleich neu geladen, im Spiel erst auf Antippen.
const KEY = 'mk3-fassung'
const datei = s => s.match(/assets\/index-[\w-]+\.js/)?.[0], hier = datei(document.querySelector('script[type=module][src]')?.src || '')
let neu = null, zuletzt = Date.now()
export const da = () => !!neu
export async function pruefen(imSpiel) {
  if (!hier || neu || document.hidden) return; zuletzt = Date.now()
  try {
    const r = await fetch(import.meta.env.BASE_URL, { cache: 'reload' }); if (!r.ok) return; const d = datei(await r.text()); if (!d || d === hier) return
    if (!imSpiel() && sessionStorage.getItem(KEY) !== d) { sessionStorage.setItem(KEY, d); return location.reload() }
    if (imSpiel()) neu = d
  } catch {} // ohne Verbindung einfach später wieder
}
export function start(imSpiel) {
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - zuletzt > 60e3) pruefen(imSpiel) })
  setInterval(() => { if (Date.now() - zuletzt > 10 * 60e3) pruefen(imSpiel) }, 60e3)
}
