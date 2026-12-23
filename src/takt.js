// Wie oft gezeichnet wird. 60 Bilder pro Sekunde reichen; schnelle Anzeigen (ab 100 Hz) zeichnen nur jedes zweite Bild,
// ausser jemand wählt «Besonders flüssig». 90-Hz-Anzeigen bleiben, wie sie sind (45 wäre ruckelig).
const KEY = 'mk3-fluessig'
export let voll = false, schnell = false
try { voll = localStorage.getItem(KEY) === '1' } catch {}
export function toggle() { voll = !voll; try { localStorage.setItem(KEY, voll ? '1' : '0') } catch {} }
// Abstand der letzten Bilder: erst wenn viele hintereinander kurz sind, ist es wirklich eine schnelle Anzeige
let roh = 0, kurz = 0
export function messen(now) { const d = now - roh; roh = now; if (schnell || d <= 0) return; kurz = d < 9.6 ? kurz + 1 : Math.max(0, kurz - 4); if (kurz > 90) schnell = true }
// ruhig: hinter Menüs und Fenstern steht die Welt still, zehn Bilder pro Sekunde genügen
export const warten = (seit, ruhig) => seit < (ruhig ? 98 : schnell && !voll ? 10.5 : 0)
