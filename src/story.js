// Geschichte: vier feste Freunde, kurze Szenen, und das Geheimnis unter dem Garten
import { tr } from './i18n.js'
import * as G from './state.js'
import * as W from './world.js'
import { w } from './world.js'
import * as Party from './party.js'
import * as Bau from './bau.js'
import { Liz, lookOf, extra } from './lizard.js'
import { sfx } from './audio.js'
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const FRIENDS = {
  fips: { name: tr('Fips'), trait: 'glueck', job: 'jaeger', who: tr('Schelm mit Topf. Hat vor fast allem Angst und kommt trotzdem mit.') },
  borka: { name: tr('Borka'), trait: 'mutig', job: 'jaeger', tail: 0, who: tr('Alte Kämpferin ohne Schwanz. Sie war schon einmal ganz unten.') },
  nessel: { name: tr('Nessel'), trait: 'gesellig', job: 'jaeger', who: tr('Heilt mit Kräutern. Früher gehörte sie zur Bande von Rauk.') },
  rauk: { name: tr('Rauk'), trait: 'neugierig', job: 'jaeger', who: tr('Dein Rivale mit dem blauen Schal. Weiss mehr, als er sagt.') },
}
export const NAME = { fips: FRIENDS.fips.name, borka: FRIENDS.borka.name, nessel: FRIENDS.nessel.name, rauk: FRIENDS.rauk.name, olm: tr('Der Olm'), miro: tr('Miro'), erz: '' }
const st = () => G.S.story, seen = id => !!st().seen?.[id], cnt = k => st().c?.[k] || 0, best = () => G.S.bau.best
export const count = k => { const c = st().c ||= {}; c[k] = (c[k] || 0) + 1 }
export const seenScene = seen
// Szenen in der Reihenfolge jedes Freundes. when: ab wann, hint: was dafür noch fehlt
export const SCENES = [
  { id: 'f1', who: 'fips', meet: 1, when: () => true, hint: tr('Jemand klappert im ersten Raum des tiefen Baus.'), l: [['fips', tr('Nicht beissen! Ich bin kein Käfer. Ich bin nur sehr, sehr gut versteckt.')], ['fips', tr('Seit drei Tagen sitze ich in diesem Topf. Draussen krabbelt es, und drinnen riecht es nach mir.')], ['fips', tr('Nimmst du mich mit? Mutig bin ich nicht. Aber ich kann Gegner so nerven, dass sie dich ganz vergessen.')]] },
  { id: 'f2', who: 'fips', when: () => G.S.bau.runs >= 2, hint: tr('Geh ein zweites Mal in den Bau.'), l: [['fips', tr('Weisst du, was komisch ist? Früher war es da unten warm. Ich habe im Winter ohne Moos geschlafen!')], ['fips', tr('Dann wurden die Steine kalt. Einer nach dem anderen, als würde jemand sie austrinken.')], ['fips', tr('Meine ganze Ritze ist nachsehen gegangen. Ich sollte den Topf bewachen. Also habe ich den Topf bewacht.')]] },
  { id: 'f3', who: 'fips', when: () => best() >= 3, hint: tr('Schaff Tiefe 3 im Bau.'), l: [['fips', tr('Heute kam ein Brummer direkt auf mich zu, und ich bin nicht weggerannt!')], ['fips', tr('Gut, ich bin über den Topf gestolpert. Aber hinterher habe ich weitergemacht. Das zählt.')], ['fips', tr('Ich übe jetzt Mut. Jeden Tag einen Löffel voll.')]] },
  { id: 'f4', who: 'fips', task: 1, when: () => G.S.stats.katze >= 1, hint: tr('Fips fürchtet Minka, die Nachtkatze. Entkomm ihr einmal, nachts im Garten oder im Bau.'), l: [['fips', tr('Du bist Minka entwischt? DER Minka? Erzähl! Nein, erzähl nicht. Doch, erzähl!')], ['fips', tr('Vor ihr habe ich mich damals versteckt. Nicht vor den Käfern. Das weiss sonst niemand.')], ['fips', tr('Wenn man ihr entwischen kann, dann ist sie auch nur eine Katze. Eine riesige. Mit Krallen. Egal. Danke.')]] },
  { id: 'f5', who: 'fips', when: () => best() >= 8, hint: tr('Schaff Tiefe 8 im Bau.'), l: [['fips', tr('Ich komme mit bis ganz nach unten. Meine Ritze wartet dort.')], ['fips', tr('Den Topf lasse ich auf. Aber nicht mehr zum Verstecken.')], ['fips', tr('Er steht mir einfach.')]] },

  { id: 'b1', who: 'borka', meet: 1, when: () => G.S.bau.runs >= 2 || best() >= 1, hint: tr('Beim Kampfring wartet bald jemand auf dich. Geh zuerst zweimal in den Bau.'), l: [['borka', tr('Du bist also die, von der alle reden. Ich dachte, du wärst grösser.')], ['borka', tr('Ich heisse Borka. In diesem Ring habe ich schon gekämpft, da war er noch ein Blumentopf.')], ['borka', tr('Meinen Schwanz habe ich im tiefen Bau gelassen. Nimm mich mit. Ich habe da unten noch etwas offen.')]] },
  { id: 'b2', who: 'borka', when: () => G.S.stats.ring >= 5, hint: tr('Zeig Borka, was du kannst: Schaff Runde 5 im Kampfring.'), l: [['borka', tr('Nicht schlecht. Dein Stand ist zu breit, aber nicht schlecht.')], ['borka', tr('Damals gingen wir zu siebt hinunter. Ich war die Schnellste. Darum bin ich hier.')], ['borka', tr('Das ist keine Auszeichnung, Kleines.')]] },
  { id: 'b3', who: 'borka', when: () => best() >= 4, hint: tr('Schaff Tiefe 4 im Bau.'), l: [['borka', tr('Diese Kälte kenne ich. Die kommt nicht vom Winter. Da unten atmet etwas.')], ['borka', tr('Es ist gross, es ist weiss, und es hat keine Augen.')], ['borka', tr('Ich habe es gesehen, und ich bin gerannt. Die anderen haben noch geschlafen.')]] },
  { id: 'b4', who: 'borka', task: 1, when: () => G.S.stats.minis >= 300, hint: tr('Borka zählt mit: Besiege 300 kleine Krabbler im Bau.'), n: () => [G.S.stats.minis, 300], l: [['borka', tr('Dreihundert. Ich habe mitgezählt. Zählen hilft mir gegen das Denken.')], ['borka', tr('Sechs Namen zähle ich jeden Abend: Tilo, Aska, Runa, Bert, Flinn und die kleine Moa.')], ['borka', tr('Jetzt kennst du sie auch. Dann trage ich nur noch die Hälfte.')]] },
  { id: 'b5', who: 'borka', when: () => best() >= 8, hint: tr('Schaff Tiefe 8 im Bau.'), l: [['borka', tr('Bald sind wir ganz unten. Ich habe schlecht geschlafen und gut gefrühstückt.')], ['borka', tr('Diesmal renne ich nicht.')], ['borka', tr('Und falls doch, dann in die richtige Richtung.')]] },

  { id: 'n1', who: 'nessel', meet: 1, when: () => best() >= 1, hint: tr('An einer warmen Quelle ab Tiefe 2 riecht es nach Kräutern.'), l: [['nessel', tr('Psst. Das ist eine der letzten warmen Quellen hier unten. Setz dich, du blutest.')], ['nessel', tr('Ich bin Nessel. Früher habe ich die Schrammen von Rauks Bande geflickt. Dann bat er mich zu schweigen, und ich bin gegangen.')], ['nessel', tr('Worüber, das musst du ihn selbst fragen. Aber ich komme mit. Jemand muss auf dich aufpassen.')]] },
  { id: 'n2', who: 'nessel', when: () => cnt('quelle') >= 3, hint: tr('Ruh dich noch zweimal an einer warmen Quelle aus.'), l: [['nessel', tr('Rauk ist kein Dieb. Also doch, er stiehlt. Aber er wird nicht satt davon.')], ['nessel', tr('Er trägt alles nach unten. Glitzer, Futter, warme Steine.')], ['nessel', tr('Ich habe gefragt, für wen. Er hat nur den Kopf geschüttelt.')]] },
  { id: 'n3', who: 'nessel', when: () => best() >= 5 && seen('b1'), hint: tr('Schaff Tiefe 5 im Bau, und lern Borka kennen.'), l: [['nessel', tr('Ich habe mir Borkas Narbe angesehen. Sie ist längst verheilt.')], ['nessel', tr('Der Schwanz könnte wieder wachsen. Er tut es nicht, weil Borka es nicht will.')], ['nessel', tr('Manche Wunden hält man offen, um sich zu erinnern. Sag ihr nicht, dass du das von mir hast.')]] },
  { id: 'n4', who: 'nessel', task: 1, when: () => G.S.stats.saved >= 10, hint: tr('Hilf deinen Begleitern zehnmal wieder auf die Beine.'), n: () => [G.S.stats.saved, 10], l: [['nessel', tr('Zehnmal bist du zurückgelaufen, um jemandem aufzuhelfen. Ich führe eine Liste.')], ['nessel', tr('Früher dachte ich, Helfen sei ein Handwerk. Man lernt es, man kann es, fertig.')], ['nessel', tr('Bei dir ist es eine Angewohnheit. Das ist viel seltener.')]] },
  { id: 'n5', who: 'nessel', when: () => best() >= 8, hint: tr('Schaff Tiefe 8 im Bau.'), l: [['nessel', tr('Was da unten friert, braucht keinen Kampf. Es braucht eine Decke.')], ['nessel', tr('Ich packe Moos ein.')], ['nessel', tr('Viel Moos.')]] },

  { id: 'r1', who: 'rauk', meet: 1, when: () => best() >= 3 && G.S.stats.raub >= 3, hint: tr('Halte den Dieb mit dem blauen Schal dreimal auf, das letzte Mal ab Tiefe 4.'), n: () => [G.S.stats.raub, 3], l: [['rauk', tr('Halt, halt! Du hast gewonnen. Schon wieder. Das wird langsam peinlich.')], ['rauk', tr('Ich bin Rauk. Und bevor du fragst: Ich brauche das Zeug nicht für mich.')], ['rauk', tr('Wofür, sage ich dir, wenn ich dir traue. Bis dahin komme ich mit. Einverstanden?')]] },
  { id: 'r2', who: 'rauk', when: () => best() >= 5, hint: tr('Schaff Tiefe 5 im Bau.'), l: [['rauk', tr('Also gut. Da unten lebt ein Olm. Lang wie ein Gartenschlauch, weiss wie Milch und älter als die Mauer.')], ['rauk', tr('Er friert. Darum zieht er alle Wärme zu sich. Wer ihm zu nahe kommt, wird müde und schläft ein.')], ['rauk', tr('Mein Bruder Miro liegt dort. Ich bringe dem Olm warme Steine, damit es Miro nicht zu kalt wird.')]] },
  { id: 'r3', who: 'rauk', task: 1, when: () => G.S.stats.sun >= 40 && best() >= 6, hint: tr('Tank 40-mal volle Sonnenkraft, und schaff Tiefe 6.'), n: () => [G.S.stats.sun, 40], l: [['rauk', tr('Ich habe dich beobachtet. Du legst dich auf einen Stein, und danach leuchtest du fast.')], ['rauk', tr('Ich trage seit einem Jahr Steine hinunter. Bis ich unten bin, sind sie kalt.')], ['rauk', tr('Du nicht. Wenn jemand Wärme bis ganz nach unten tragen kann, dann du.')]] },
  { id: 'r4', who: 'rauk', when: () => G.S.stats.rare >= 12, hint: tr('Finde 12 seltene oder legendäre Stücke.'), n: () => [G.S.stats.rare, 12], l: [['rauk', tr('Schöne Sammlung. Miro hat auch alles aufgehoben. Federn, Schrauben, einmal einen halben Knopf.')], ['rauk', tr('Er ist hinuntergegangen, weil ich gesagt habe, dort liege ein Schatz.')], ['rauk', tr('Das war ein Witz. Ich mache seither keine mehr.')]] },
  { id: 'r5', who: 'rauk', when: () => best() >= 9, hint: tr('Schaff Tiefe 9 im Bau.'), l: [['rauk', tr('Nächstes Mal sind wir bei ihm. Versprich mir etwas.')], ['rauk', tr('Wenn der Wächter besiegt ist: nicht beissen. Nicht den Olm.')], ['rauk', tr('Er weiss nicht einmal, dass er jemandem wehtut.')]] },

  { id: 'o1', who: 'olm', when: () => false, hint: tr('Geh mit allen vier Freunden im Volk bis in Tiefe 10.'), l: [['olm', tr('Warm … Da ist etwas Warmes. Bist du die Sonne?')], ['olm', tr('Ich habe so lange gefroren. Ich habe alles zu mir geholt, und warm wurde mir nie.')], ['nessel', tr('Weil man Wärme nicht behalten kann. Man kann sie nur teilen. Rück mal ein Stück.')], ['erz', tr('Ihr legt euch alle zu ihm. Du leuchtest noch von der Sonne, und langsam wird der Stein unter euch warm. Dann blinzelt der erste Schläfer.')], ['miro', tr('Rauk? Ich habe geträumt, hier gebe es einen Schatz.')], ['rauk', tr('Gibt es auch, du Schlafmütze. Steh auf. Ich habe dir etwas zu erzählen.')], ['borka', tr('Tilo. Aska. Runa. Bert. Flinn. Moa. Alle da. Entschuldigt die Verspätung.')]] },
  { id: 'o2', who: 'borka', end: 1, when: () => seen('o1'), hint: tr('Zuhause gibt es etwas zu feiern. Sprich mit Borka.'), l: [['borka', tr('Schau mal. Nein, nicht mein Gesicht. Weiter hinten.')], ['nessel', tr('Er wächst. Das habe ich ja nur vermutet.')], ['fips', tr('Meine Ritze ist wieder da! Alle neunzehn! Und jemand hat in meinen Topf geniest.')], ['rauk', tr('Die Steine im Bau sind wieder warm. Der Olm lässt dich grüssen. Er sagt, du seist die Sonne. Ich habe nicht widersprochen.')], ['erz', tr('Der ganze Garten ist wärmer geworden. Alles, was du und dein Volk tun, gelingt ab jetzt 10 % besser.')]] },
]
export const byId = id => SCENES.find(s => s.id === id)
// Nächste offene Szene eines Freundes, die schon möglich ist
const met = k => !!G.friend(k)
export function open(k) { if (!met(k)) return null; if (k === 'borka' && seen('o1') && !seen('o2')) return byId('o2'); const s = SCENES.find(s => s.who === k && !s.meet && !s.end && !seen(s.id)); return s && s.when() ? s : null }
export const anyOpen = () => Object.keys(FRIENDS).some(k => open(k))
export function join(k) {
  if (met(k)) return G.friend(k); const F = FRIENDS[k], l = { id: G.S.nid++, fix: k, name: F.name, r: 1, trait: F.trait, seed: 1, job: F.job, age: 0 }; if (F.tail !== undefined) l.tail = F.tail
  G.S.frd.push(l); G.derive(); G.comp(l); G.diary(l, tr('Heute habe ich mich dir angeschlossen.')); const inn = G.join(l.id); W.syncPals(); return Object.assign(l, inn ? {} : {})
}
export function play(id, cb) {
  const s = byId(id); if (!s) return cb?.(); W.on.scene(s.l, () => {
    const first = !seen(id); (st().seen ||= {})[id] = 1
    if (first && s.meet) { const l = join(s.who), inn = G.S.party.includes(l.id); sfx('level'); if (w.bau) w.bau.guest = null; if (inn) W.on.toast(tr('{0} kommt mit dir!', l.name), 'gold'); else W.on.friend(l) }
    else if (first && s.who !== 'olm' && !s.end) { const l = G.friend(s.who); if (l) { G.S.scales += s.task ? 5 : 2; const p = Party.list.find(p => p.id === l.id); if (p) Party.bond(p, s.task ? 25 : 12); else G.addBond(l, s.task ? 25 : 12); W.on.toast(tr('{0} vertraut dir mehr. +{1} Schuppen', l.name, s.task ? 5 : 2), 'gold') } }
    if (first && id === 'o1') { if (w.bau) w.bau.guest = null; G.S.scales += 15; W.on.toast(tr('Der Olm schläft jetzt warm. +15 Schuppen'), 'gold') }
    if (first && s.end) { st().ende = 1; const b = G.friend('borka'); if (b) b.tail = 1; G.derive(); G.S.scales += 20; W.syncPals(); const p = Party.list.find(p => p.l === b); if (p) p.tail = 1; for (const p of w.pals) if (p.id === b?.id) p.tail = 1; w.hero.mood = 'froh'; w.hero.moodT = 8; sfx('fund'); W.burst(w.hero.x, w.hero.y, '#ffe27a', 60, 260); W.on.toast(tr('Ende gut, alles warm! +20 Schuppen'), 'gold') }
    cb?.()
  })
}

// ---------- Wer steht wo? ----------
const L0 = (k, r = 1) => ({ fix: k, r, seed: 1, trait: 'mutig', tail: FRIENDS[k]?.tail })
// Gast im Bau, bevor er mitkommt
export function guest(kind, B) {
  if (!met('fips') && B.n === 1) return { l: L0('fips'), s: 'f1' }
  if (!met('nessel') && kind === 'quelle' && B.d >= 2) return { l: L0('nessel'), s: 'n1' }
  return null
}
export const caught = B => !met('rauk') && B.d >= 4 && byId('r1').when() ? { l: L0('rauk'), s: 'r1' } : null
export const olm = B => B.d >= 10 && !seen('o1') && G.S.frd.length === 4 ? { x: B.L.ox + 320, y: B.L.oy + 330, l: { fix: 'olm', r: 1, seed: 1 }, s: 'o1' } : null
export const pending = B => !!B.guest && !seen(B.guest.s)
let visitor = null // Borka am Ring
const atHome = () => W.here().i === 0 && !W.here().cave1
export function update(dt) {
  if (atHome() && !met('borka') && !w.fight && byId('b1').when()) { const n = W.chunk(0).nest; visitor ||= new Liz(n.x - 118, n.y - 132, 0.92, lookOf(L0('borka')), 0.6); visitor.tail = 0; visitor.a = Math.atan2(w.hero.y - visitor.y, w.hero.x - visitor.x); visitor.update(dt, 0, 0) } else visitor = null
}
const calm = () => !w.fight && !w.ring && !w.foes.some(e => !e.dead && !['roam', 'back'].includes(e.st) && dist(e, w.hero) < 420)
// Alle, die gerade etwas zu erzählen haben
export function speakers() {
  const o = [], B = w.bau
  if (B?.guest?.liz && pending(B) && (B.st !== 'go' || B.kind === 'quelle')) o.push({ p: B.guest.l.fix === 'olm' ? B.guest : B.guest.liz, r: B.guest.l.fix === 'olm' ? 175 : 78, s: B.guest.s, k: B.guest.l.fix })
  if (visitor) o.push({ p: visitor, r: 74, s: 'b1', k: 'borka' })
  if (!B) for (const p of [...Party.list, ...(atHome() ? w.pals : [])]) { const l = p.l || G.liz(p.id), s = l?.fix && !p.down && open(l.fix); if (s) o.push({ p, r: 70, s: s.id, k: l.fix }) }
  return o
}
export function near() { if (!calm()) return null; const s = speakers().find(q => dist(q.p, w.hero) < q.r && (w.hero.v < 60 || w.bau)); return s ? { k: 'szene', arg: s.s, label: s.k === 'olm' ? tr('Dem Olm zuhören') : tr('Mit {0} reden', met(s.k) || s.s !== 'f1' && s.s !== 'n1' && s.s !== 'r1' ? NAME[s.k] : tr('dem Unbekannten')), sub: '' } : null }
export function things() { return speakers().map(s => ({ k: 'szene', x: s.p.x, y: s.p.y, r: 44, top: s.p.y - 58 })) }
export function draw(c, vis) { if (w.bau) Bau.draw(c); if (visitor && vis(visitor, 60)) visitor.draw(c, extra(L0('borka'))) }
export function drawOver(c, vis) {
  if (!calm()) return
  for (const { p, k } of speakers()) { if (!vis(p, 80)) continue; const y = p.y - (k === 'olm' ? 118 : 46) + Math.sin(w.t * 4) * 4; c.fillStyle = 'rgba(16,26,23,.35)'; c.beginPath(); c.arc(p.x + 1.5, y + 3, 15, 0, 6.3); c.fill(); c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(p.x, y, 15, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(p.x - 6, y + 12); c.lineTo(p.x, y + 22); c.lineTo(p.x + 6, y + 12); c.fill(); c.fillStyle = '#14211d'; c.font = '800 21px Grandstander, sans-serif'; c.textAlign = 'center'; c.fillText('!', p.x, y + 7.5) }
}
