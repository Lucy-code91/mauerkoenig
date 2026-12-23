// Neuigkeiten nach einer Aktualisierung. Neue Fassung veröffentlichen = oben einen Eintrag mit der nächsten Nummer ergänzen.
import { tr } from './i18n.js'
const KEY = 'mk2-neuigkeit'
const NEWS = [
  [2, [
    tr('Am PC spielst du jetzt auch mit Tasten, siehst mehr vom Garten und alles ist kompakter.'),
  ]],
  [1, [
    tr('Das Spiel gibt es jetzt auch auf Englisch. Umstellen kannst du es auf dem Startbildschirm oder unter Album, Optionen.'),
    tr('Bewohner, Kampfring, Steckbriefe und Höhlen kannst du direkt antippen.'),
    tr('Deine laufende Aufgabe steht oben links. Der grüne Pfeil zeigt dir den Weg.'),
    tr('Beim Kampfring läufst du nicht mehr unter den Steinen durch.'),
  ]],
]
// Liefert, was seit dem letzten Besuch neu ist, und merkt sich den Stand. Wer frisch anfängt, bekommt nichts zu sehen
export function whatsNew(played) {
  let last = 0; try { last = +localStorage.getItem(KEY) || 0; localStorage.setItem(KEY, NEWS[0][0]) } catch { return [] }
  return played ? NEWS.filter(n => n[0] > last).flatMap(n => n[1]).slice(0, 6) : []
}
