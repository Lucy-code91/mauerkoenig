// Neuigkeiten nach einer Aktualisierung. Neue Fassung veröffentlichen = oben einen Eintrag mit der nächsten Nummer ergänzen.
import { tr } from './i18n.js'
const KEY = 'mk3-neuigkeit'
const NEWS = [
  [3, [
    tr('Willkommen in Version 3! Dein Spielstand ist mitgekommen.'),
    tr('Der tiefe Bau: Links unter deiner Heimritze warten Horden, Schätze und jemand mit einem Topf.'),
    tr('Funde: Gegner lassen Ausrüstung fallen, bis hin zu legendären Stücken mit besonderer Kraft. Du findest sie unter Held, Ausrüstung.'),
    tr('Fähigkeiten: Jeder Knopf hat zwei Richtungen zur Wahl. Punkte kannst du jederzeit gratis neu verteilen.'),
    tr('Vier neue Freunde und ihre Geschichte. Auch deine Eidechsen erzählen dir mehr, je besser ihr euch kennt.'),
    tr('Der ganze Garten ist neu gezeichnet.'),
  ]],
]
// Liefert, was seit dem letzten Besuch neu ist, und merkt sich den Stand. Wer frisch anfängt, bekommt nichts zu sehen
export function whatsNew(played) {
  let last = 0; try { last = +localStorage.getItem(KEY) || 0; localStorage.setItem(KEY, NEWS[0][0]) } catch { return [] }
  return played ? NEWS.filter(n => n[0] > last).flatMap(n => n[1]).slice(0, 6) : []
}
