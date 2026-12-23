// Begleiter: folgen, kämpfen, ausweichen, reden, wachsen
import { tr } from './i18n.js'
import * as G from './state.js'
import { FOES, ROLES, roleOf, PREY } from './data.js'
import * as W from './world.js'
import { w } from './world.js'
import * as X from './explore.js'
import * as F from './foes.js'
import { Liz, look, lookOf, extra } from './lizard.js'
import { sfx } from './audio.js'
const R = Math.random, TAU = Math.PI * 2, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pick = a => a[Math.floor(R() * a.length)]
export let list = []
export const ZSEED = 1
const wait = {} // Abklingzeiten je Eidechse

const SAY = {
  kaempfer: { fight: [tr('Los, drauf!'), tr('Den schaffen wir!'), tr('Zeig ihm die Zähne!')], win: [tr('Ha! Der Nächste, bitte.'), tr('Hast du das gesehen?'), tr('Zu einfach.')], idle: [tr('Gibt es hier nichts zu kämpfen?'), tr('Ich könnte Bäume ausreissen. Kleine.'), tr('Wer zuletzt an der Mauer ist!')], low: [tr('Halt durch! Ich lenk ihn ab!')], sun: [tr('Fünf Minuten. Dann weiter.')] },
  heiler: { fight: [tr('Pass auf dich auf!'), tr('Ich bin hinter dir!'), tr('Nicht übertreiben, ja?')], win: [tr('Alles noch dran?'), tr('Puh. Geschafft.'), tr('Zeig mal deine Pfote.')], idle: [tr('Schau, Kamille! Die hebe ich auf.'), tr('Hast du heute schon genug gegessen?'), tr('Schön hier mit dir.')], low: [tr('Du blutest! Zurück, zurück!')], sun: [tr('Ahh. Sonne ist die beste Medizin.')] },
  schelm: { fight: [tr('Huhu, hier drüben!'), tr('Fang mich doch!'), tr('Du triffst ja nicht mal die Mauer!')], win: [tr('Und der Verlierer ist …'), tr('Bitte, gern geschehen.'), tr('Ich hab ihn müde geredet.')], idle: [tr('Ich hab dem Igel die Mütze versteckt.'), tr('Was ist grün und rennt? Wir!'), tr('Rate, was ich gerade gefressen habe.')], low: [tr('He! Such dir jemanden in deiner Grösse!')], sun: [tr('Weck mich, wenn etwas Lustiges passiert.')] },
  spuerer: { fight: [tr('Links hat er eine Schwachstelle!'), tr('Ich rieche seine Angst.'), tr('Warte auf den Moment …')], win: [tr('Interessant. Sehr interessant.'), tr('Das schreib ich auf.'), tr('Wie vermutet.')], idle: [tr('Hier war vor Kurzem jemand.'), tr('Riechst du das? Glitzer!'), tr('Ob es dort hinten eine Höhle gibt?')], low: [tr('Rückzug! Das ist die kluge Lösung!')], sun: [tr('Dieser Stein ist genau 41 Grad warm.')] },
}
const TALK = {
  kaempfer: [[tr('Als ich klein war, hatte ich vor allem Angst. Dann hab ich einmal zurückgebissen. Das war ein Blatt.'), 0], [tr('Weisst du, warum ich vorne laufe? Damit du siehst, dass es geht.'), 1], [tr('Wenn mir mal etwas passiert, bekommst du meinen Lieblingsstein. Der flache, bei der Ritze.'), 2], [tr('Ich hab noch nie jemandem den Rücken zugedreht. Dir schon. Das heisst was.'), 3], [tr('Drachen oder nicht: Für mich bist du schon riesig.'), 4]],
  heiler: [[tr('Spitzwegerich für Schrammen, Kamille für den Bauch. Und für den Rest: zusammensitzen.'), 0], [tr('Du schläfst unruhig. Ich hab dir Moos hingelegt.'), 1], [tr('Meine Mutter konnte jede Wunde heilen. Nur das Fernweh nicht.'), 2], [tr('Bei dir hab ich aufgehört, die Tage zu zählen.'), 3], [tr('Falls du je vergisst, wer du bist: Frag mich. Ich weiss es noch.'), 4]],
  schelm: [[tr('Ich wurde aus drei Mauern geworfen. Die vierte bist du.'), 0], [tr('Lachen macht unsichtbar. Probier es aus. Gut, tut es nicht, aber es hilft.'), 1], [tr('Unter uns: Vor dem Kater hatte ich echt Schiss. Verrat es niemandem.'), 2], [tr('Früher hab ich Witze gemacht, damit niemand fragt. Du darfst fragen.'), 3], [tr('Beste Pointe meines Lebens: dass ich dich getroffen hab.'), 4]],
  spuerer: [[tr('Jeder Stein erzählt etwas. Dieser hier sagt: Setz dich.'), 0], [tr('Ich zeichne eine Karte vom ganzen Garten. In der Mitte ist unsere Ritze.'), 1], [tr('Hinter der Ruine riecht es nach etwas, das älter ist als Regen.'), 2], [tr('Ich habe alles erforscht, was ich finden konnte. Freundschaft ist das Komplizierteste.'), 3], [tr('Letzter Eintrag im Notizbuch: Angekommen.'), 4]],
}
export const role = p => roleOf(p.l)
export function say(p, t, d = 2.6) { p.say = { t: d, txt: t } }
const line = (p, k) => say(p, pick(SAY[role(p)][k]))
export function bond(p, n) { if (G.addBond(p.l, n)) { const b = G.palLv(p.l); W.on.toast(`${tr('{0} ist jetzt Stufe {1} von 5! Leben und Biss +12 %', G.nameOf(p.l), b)}`, 'gold'); p.max = G.compHp(p.l); if (!p.down) p.hp = p.max; sfx('level'); sparks(p, 9); G.diary(p.l, `${tr('Ich bin jetzt Stufe {0} von 5. Zusammen werden wir immer besser.', b)}`) } }
export function sparks(p, n = 4) { for (let i = 0; i < n; i++) w.floats.push({ x: p.x + (R() - 0.5) * 30, y: p.y - 14 + R() * 10, txt: '★', col: '#ffe27a', t: -i * 0.09, big: 0 }) }
export function sync() {
  const h = w.hero, old = list
  list = G.S.party.map((id, i) => { const l = G.liz(id); let p = old.find(q => q.id === id); G.comp(l); if (!p) { const at = w.pals.find(q => q.id === id) || { x: h.x - 40, y: h.y + (i ? 30 : -30) }; p = new Liz(at.x, at.y, 0.8 + l.r * 0.035, lookOf(l), h.a); p.id = id; p.o = extra(l); if (l.tail !== undefined) p.tail = l.tail; p.hp = G.compHp(l); p.idle = 6 + R() * 8; p.bt = 0 } p.l = l; p.max = G.compHp(l); p.hp = Math.min(p.hp, p.max); return p })
}
export function gather() { const h = w.hero; list.forEach((p, i) => { p.teleport(h.x - Math.cos(h.a) * 40 + (i ? 32 : -32), h.y - Math.sin(h.a) * 40 + 24); p.st = 'f' }) }
export function healAll(k) { for (const p of list) { p.hp = Math.min(p.max, p.hp + p.max * k); if (p.down && k >= 0.3) p.down = 0 } }
export function harm(p, dmg, e) {
  if (p.down || p.inv > 0) return false
  p.hp -= dmg; p.inv = 0.6; W.float(p.x, p.y - 18, '-' + G.fmt(dmg), '#ffb3a8'); W.burst(p.x, p.y, '#ff9b8a', 5, 90); p.mood = 'angst'; p.moodT = 1.2
  if (p.hp <= 0) { p.hp = 0; p.down = 0.001; say(p, tr('Uff … hilf mir auf!'), 4); sfx('hit'); if (!G.S.seen.down) { G.S.seen.down = 1; W.on.toast(tr('Bleib kurz bei deinem Begleiter stehen, um ihm aufzuhelfen.'), '') } }
  return true
}
export function onKill(e, x) {
  for (const p of list) {
    if (p.down || dist(p, e) > 420) continue; const l = p.l, c = l.c; wish('sieg', 1, p)
    c.beat[e.k0] = (c.beat[e.k0] || 0) + 1; bond(p, e.champ ? 8 : e.elite ? 3 : 1); if (R() < 0.3) line(p, 'win'); p.mood = 'froh'; p.moodT = 2
    if (c.beat[e.k0] === 1 && Object.keys(c.beat).length === 1) G.diary(l, `${tr('Mein erster Kampf an deiner Seite, gegen: {0}.', FOES[e.k0].name)}`)
    if (c.fear === e.k0 && c.beat[e.k0] >= 4) { c.fear = null; G.diary(l, `${tr('Ich habe keine Angst mehr vor: {0}. Dank dir.', FOES[e.k0].name)}`); W.on.toast(`${tr('{0} hat die Angst überwunden: {1}!', l.name, FOES[e.k0].name)}`, 'gold'); say(p, tr('Ich hab keine Angst mehr!'), 4); bond(p, 6) }
    if (e.champ) G.diary(l, `${tr('Wir haben {0} besiegt!', e.name)}`)
  }
}

// ---------- Rettung am Anfang ----------
export function rescueSpot() { const n = W.chunk(0).nest; return { x: n.x + 195, y: n.y - 235 } }
export const rescueOpen = () => !G.S.stats.rescued && G.S.goal >= 3
function rescue(dt) {
  if (!rescueOpen()) { w.resc = null; return } const o = rescueSpot(); if (dist(o, w.hero) > 900 || w.act[0]?.cave1) return
  if (!w.resc) { const p = new Liz(o.x, o.y, 0.8, look(1, ZSEED), 1); p.mood = 'angst'; const e = F.make('kreuz', 1, W.chunk(0), { x: o.x + 62, y: o.y - 8 }, { resc: 1, hp: 0.62 }); e.a = Math.PI; w.resc = { p, e, t: 1 } }
  const q = w.resc, p = q.p; q.t -= dt; p.a = Math.atan2(q.e.y - p.y, q.e.x - p.x); p.update(dt, 0, 0); p.mood = 'angst'; if (p.say && (p.say.t -= dt) <= 0) p.say = null
  if (q.t <= 0) { q.t = 3.4; say(p, pick([tr('Hilfe! Eine Spinne!'), tr('Ist da jemand?'), tr('Geh weg, du Achtbein!')]), 2.4) }
  if (!w.foes.includes(q.e)) w.resc = null
}
export function rescued() {
  const S = G.S, p = w.resc?.p; S.stats.rescued = 1; if (w.resc) w.resc = null; let l = S.liz.find(x => x.name === 'Züsi' || x.name === 'Poppy')
  if (!l) { l = G.makeLiz(1, 'jaeger'); l.name = tr('Züsi'); l.trait = 'mutig'; l.seed = ZSEED } G.comp(l); l.c.fear = 'kreuz'; l.c.beat.kreuz = 1; G.S.party = []; G.derive(); G.join(l.id); G.diary(l, tr('Du hast mich vor der Spinne gerettet. Ich bleibe bei dir.'))
  sync(); const q = list[0]; if (p && q) q.teleport(p.x, p.y); q.mood = 'froh'; q.moodT = 6; W.on.rescued(l)
}

// ---------- Kommandos ----------
export const cdOf = p => wait[p.id] || 0, cdMax = p => ROLES[role(p)].cd * Math.pow(0.94, G.rank(p.l))
export function command(i) {
  const p = list[i]; if (!p || p.down || wait[p.id] > 0) return false; const h = w.hero, r = role(p), b = w.fight, foes = w.foes.filter(e => !e.dead && dist(e, h) < 330).sort((a, c) => dist(a, h) - dist(c, h))
  if (r === 'kaempfer') { if (!foes.length && !(b && b.hp > 0)) { say(p, tr('Wen denn? Hier ist niemand.')); return false } p.leap = { t: 0, x: p.x, y: p.y, e: foes[0], b: !foes.length }; say(p, tr('Attacke!'), 1.2); sfx('dash') }
  if (r === 'heiler') { W.heal(0.4 + G.rank(p.l) * 0.03); w.poison = 0; healAll(0.4); say(p, tr('Halt still, das hilft!')); sfx('sun'); for (const o of [h, ...list]) for (let k = 0; k < 10; k++) w.parts.push({ x: o.x + (R() - 0.5) * 30, y: o.y + 10, vx: (R() - 0.5) * 20, vy: -60 - R() * 50, t: 0, l: 0.9, col: ['#9be37e', '#d8ff9a'][k % 2], r: 2 + R() * 3 }) }
  if (r === 'schelm') { line(p, 'fight'); sfx('call'); if (foes.length || b) { for (const e of foes) { e.taunt = 5 + G.rank(p.l) * 0.5; e.by = p.id; if (e.st === 'wind') { e.st = 'fight'; e.mv = null; e.cd = 0.8 } if (e.st === 'fight') e.cd = Math.max(e.cd, 0.6) } if (b) { p.bait = 6; b.t = Math.max(b.t, 0) } } else for (const e of w.prey) if (dist(e, h) < 380 && dist(e, h) > 50) { e.herd = 2.4 } }
  if (r === 'spuerer') { sfx('sun'); w.waves.push({ x: p.x, y: p.y, r: 10, to: 330, t: 0, col: '#ff9be0' }); if (foes.length || b) { for (const e of foes) e.weak = 7 + G.rank(p.l) * 0.5; if (b) b.weak = 7; say(p, tr('Da! Seine Schwachstelle!')) } else { const t = X.nearestSecret(); if (t) { w.mark = { ...t, scent: 1 }; say(p, tr('Ich rieche etwas. Dort lang!')) } else say(p, tr('Hier haben wir schon alles gefunden.')) } }
  wait[p.id] = cdMax(p); return true
}

// ---------- Verhalten ----------
export function update(dt) {
  const h = w.hero, b = w.fight; rescue(dt); for (const k in wait) wait[k] = Math.max(0, wait[k] - dt)
  const foes = w.foes.filter(e => !e.dead && !['roam', 'back'].includes(e.st) && dist(e, h) < 400)
  list.forEach((p, i) => {
    const l = p.l, c = l.c; p.inv = Math.max(0, (p.inv || 0) - dt); p.bt -= dt; if (p.say && (p.say.t -= dt) <= 0) p.say = null; if (p.moodT > 0) { p.moodT -= dt; if (p.moodT <= 0) p.mood = null }
    p.max = G.compHp(l); if (dist(p, h) > 620) { p.teleport(h.x - 40, h.y + 30 - i * 60); p.down = 0; p.hp = Math.max(p.hp, p.max * 0.4) }
    if (p.down) { p.update(dt, 0, 0); if (dist(p, h) < 46) { p.down += dt / 1.4; if (p.down >= 1) { p.down = 0; p.hp = p.max * 0.5; p.inv = 1; say(p, pick([tr('Danke! Weiter geht’s.'), tr('Ich wusste, dass du kommst.')])); sparks(p); bond(p, 3); sfx('sun'); G.S.stats.saved++ } } else if (!foes.length && !b) p.down = Math.min(0.97, p.down + dt / 12), p.down >= 0.97 && (p.down = 0, p.hp = p.max * 0.3); return }
    if (!foes.length && !b) p.hp = Math.min(p.max, p.hp + p.max * dt * 0.05)
    if (p.leap) { const q = p.leap, T = q.b ? { x: b?.x ?? p.x, y: (b?.y ?? p.y) + 70 } : q.e; q.t += dt * 3; const k = Math.min(1, q.t); p.teleport(q.x + (T.x - q.x) * k * 0.92, q.y + (T.y - q.y) * k * 0.92); p.z = Math.sin(k * Math.PI) * 34; p.a = Math.atan2(T.y - q.y, T.x - q.x); if (k >= 1) { p.z = 0; p.leap = null; p.bite = 1; W.dust(p.x, p.y, 8); w.shake = 6; const d = G.compBite(l) * 7; if (q.b) { if (b) W.palHit(d * G.D.bossMul, p) } else if (!q.e.dead) { F.hit(q.e, d, p, { sure: 1 }); F.stun(q.e, 1.8) } } p.update(dt, 0, 0); return }
    let to = null, sp = G.D.speed * 1.12, scared = false; const flee = F.danger(p)
    if (flee !== null && R() < 0.9) to = { x: p.x + Math.cos(flee) * 60, y: p.y + Math.sin(flee) * 60 }
    else if (b) {
      if (p.bait > 0) { p.bait -= dt; to = { x: b.x + Math.sin(w.t * 3) * 120, y: b.y + 150 } }
      else if (b.st === 'tired') { const a = Math.PI / 2 + (i ? 0.75 : -0.75); to = { x: b.x + Math.cos(a) * 92, y: b.y + 10 + Math.sin(a) * 80 }; if (p.bt <= 0 && dist(p, to) < 26) { p.bt = 0.6; p.bite = 1; W.palHit(G.compBite(l) * G.D.bossMul, p) } } else to = { x: h.x + (i ? 60 : -60), y: h.y + 46 }
    } else if (foes.length) {
      const T = foes.sort((a, q) => (dist(a, h) + dist(a, p) * 0.5) - (dist(q, h) + dist(q, p) * 0.5))[Math.min(i, foes.length - 1)], d = dist(T, p); scared = c.fear === T.k0 && !T.mini; const hurt = p.hp < p.max * 0.25
      if (!p.on) { p.on = 1; if (scared) say(p, `${tr('Oh nein, nicht das! {0}!', FOES[T.k0].name)}`); else if (R() < 0.45) line(p, 'fight') }
      if (hurt || (scared && T.st !== 'dizzy')) { const a = Math.atan2(p.y - T.y, p.x - T.x); to = d < 170 ? { x: p.x + Math.cos(a) * 60, y: p.y + Math.sin(a) * 60 } : null; p.mood = 'angst'; p.moodT = 0.3 }
      else { p.mood = 'wut'; p.moodT = 0.3; const a = T.a + Math.PI + (i ? 0.6 : -0.6), r = T.r + 17; to = { x: T.x + Math.cos(a) * r, y: T.y + Math.sin(a) * r }; if (d < T.r + 28 && p.bt <= 0 && T.z < 15) { p.bt = 0.72; p.bite = 1; p.a = Math.atan2(T.y - p.y, T.x - p.x); F.hit(T, G.compBite(l), p) } }
      // Im Notfall opfert ein Freund seinen Schwanz
      if (c.bond >= 2 && l.tail !== 0 && w.hp < G.D.hp * 0.25 && w.hp > 0 && !(p.saveT > 0) && T.T === h) { p.saveT = 75; p.tail = 0; const t = p.p[13]; w.tailDrop = { x: (h.x + T.x) / 2, y: (h.y + T.y) / 2, t: 0, a: p.dir(13), c: p.look }; W.burst(t.x, t.y, '#ffb3a8', 9); line(p, 'low'); G.diary(l, tr('Es war knapp. Ich habe meinen Schwanz für dich geopfert.')); bond(p, 4); W.on.toast(`${tr('{0} opfert den Schwanz und lenkt die Gegner ab!', l.name)}`, 'good') }
    } else {
      p.on = 0; const a = h.a + Math.PI + (i ? 0.7 : -0.7), f = { x: h.x + Math.cos(a) * 52, y: h.y + Math.sin(a) * 52 }, d = dist(p, f), rest = h.v < 12
      if (!rest || dist(p, h) > 150) { p.play = null; p.restT = 0; to = d > 16 ? f : null; sp = Math.min(sp * 1.15, 40 + d * 3.2) }
      else {
        p.restT = (p.restT || 0) + dt; p.idle -= dt
        if (w.sunny && p.restT > 1.2) { if (!p.nap) { p.nap = 1; wish('sonne', 1, p); line(p, 'sun'); bond(p, 0.6) } to = dist(p, h) > 42 ? h : null; sp = 60; if (!to) { p.mood = 'schlaf'; p.moodT = 0.3 } }
        else if (p.idle <= 0) { p.idle = 7 + R() * 12; const e = w.prey.filter(e => dist(e, h) < 190 && !PREY[e.kind].rare && e.kind !== 'gold')[0]; if (e && R() < 0.6) p.play = { e }; else if (R() < 0.4) line(p, 'idle'); else p.play = { x: h.x + (R() - 0.5) * 170, y: h.y + (R() - 0.5) * 170, t: 2.5 } }
        else if (p.play) { const q = p.play, T = q.e || q; if (q.e?.dead || (q.t && (q.t -= dt) < 0)) p.play = null; else { to = T; sp = q.e ? 210 : 70; if (q.e && dist(q.e, p) < 20) { p.bite = 1; const fav = q.e.kind === c.fav; W.hitPrey(q.e, 9, p); p.play = null; if (fav) { wish('fav', 1, p); say(p, tr('Mmh, mein Lieblingsessen!')); sparks(p, 3); bond(p, 1) } } } }
        else if (dist(p, h) > 62) { to = f; sp = 95 } // aufschliessen, sonst steht jemand ausser Hörweite
      }
      if (!w.sunny) p.nap = 0
    }
    if (p.saveT > 0) { p.saveT -= dt; p.tail = Math.min(1, p.tail + dt / 45) }
    let vx = 0, vy = 0; if (to) { const d = dist(p, to); if (d > 5) { const v = Math.min(sp, d * 7); vx = (to.x - p.x) / d * v; vy = (to.y - p.y) / d * v } }
    for (const q of [h, ...list]) if (q !== p) { const d = dist(p, q); if (d < 24 && d > 0.1) { vx += (p.x - q.x) / d * 60; vy += (p.y - q.y) / d * 60 } }
    p.update(dt, vx, vy); if (b || W.here().cave1) W.confine(p)
  })
}
// In Ruhe neben der Heldin: ansprechbar
const calm = () => w.hero.v < 12 && !w.foes.some(e => !e.dead && !['roam', 'back'].includes(e.st) && dist(e, w.hero) < 420)
// Reihum: bei jedem Stehenbleiben und nach jedem Gespräch ist der Nächste dran (gemerkt auch übers Neuladen hinaus).
// Er bekommt kurz Zeit aufzuschliessen, sonst springt jemand anderes ein.
let offer = null
export function talkable() {
  if (w.hero.v > 30) offer = null
  if (!calm()) return null
  const da = p => !p.down && dist(p, w.hero) < 95 && (p.restT || 0) > 0.8
  if (offer && list.includes(offer) && da(offer)) return offer
  const L = list.filter(p => !p.down); if (!L.length) return null
  const k = L.findIndex(p => p.id === G.S.seen.redet), next = L[(k + 1) % L.length]
  if (!da(next) && (next.restT || 0) < 3.5) return null
  offer = da(next) ? next : L.find(da) || null; if (offer) G.S.seen.redet = offer.id
  return offer
}
// Direkt angetippt
export function tapped(x, y) { return calm() ? list.filter(p => !p.down && dist(p, w.hero) < 150 && Math.hypot(p.x - x, p.y - y) < 32).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] || null : null }
// Kleine Geschichten: mit jeder Stufe erfährt man etwas mehr (Eigenheit, Geheimnis, Wunsch, Beiname)
const EIGEN = [tr('Ich sammle Kiesel, die aussehen wie Brot. Bisher sind es elf. Einer war Brot.'), tr('Vor dem Einschlafen zähle ich immer meine Zehen. Es beruhigt mich, wenn alle da sind.'), tr('Ich rede manchmal mit Schnecken. Sie hören so schön langsam zu.'), tr('Ich laufe nie über Fugen. Frag nicht. Es ist einfach besser so.'), tr('Wenn ich nervös bin, summe ich. Falls du also nachts etwas summen hörst: alles gut.'), tr('Ich gebe allen Käfern Namen, bevor ich sie fresse. Das gehört sich so.')]
const GEHEIM = [tr('Ich habe Angst vor dem Dunkeln. Sag es niemandem. Bei dir ist es nicht so schlimm.'), tr('Ich kann eigentlich nicht klettern. Ich falle nur sehr geschickt nach oben.'), tr('Als Ei wäre ich fast von der Mauer gerollt. Seither mag ich keine Kanten.'), tr('Ich habe einmal gelogen und gesagt, ich hätte einen Reiher verjagt. Es war ein Blatt.'), tr('Manchmal träume ich, dass alle weg sind. Dann stehe ich auf und schaue nach. Ihr seid immer da.'), tr('Den fehlenden Glitzer vom letzten Sommer habe ich genommen. Er war so schön. Ich lege ihn zurück.')]
const WUNSCH = { fav: [6, l => tr('Darf ich mir etwas wünschen? Ich möchte einmal so richtig satt werden: 6 × {0}, selbst gefangen.', PREY[l.c.fav].name), l => tr('selbst gefangen: {0}', PREY[l.c.fav].name)], sonne: [3, () => tr('Ich wünsche mir etwas Kleines: dreimal mit dir auf einem warmen Stein liegen. Einfach so.'), () => tr('zusammen auf einem Sonnenfleck ausruhen')], sieg: [8, () => tr('Ich möchte wissen, was in mir steckt. Lass uns acht Gegner zusammen besiegen, ja?'), () => tr('zusammen Gegner besiegen')], bau: [2, () => tr('Alle reden vom tiefen Bau. Ich möchte ihn sehen. Zwei Mal bis in den vierten Raum, das wäre etwas!'), () => tr('zusammen drei Räume im Bau schaffen')] }
const DANK = [tr('Das war genau das, was ich mir gewünscht habe. Danke, dass du es dir gemerkt hast.'), tr('Ich dachte, du hättest es vergessen. Hast du nicht. Das vergesse ich dir nie.'), tr('Erledigt! Und weisst du was? Mit dir war es schöner als in meinem Kopf.')]
const NICK = { kaempfer: [tr('Donnerzahn'), tr('Mauerfels')], heiler: [tr('Sanftpfote'), tr('Moosherz')], schelm: [tr('Windbeutel'), tr('Tausendwitz')], spuerer: [tr('Feinnase'), tr('Spurenauge')] }
const FREUND = {
  fips: [tr('Mein Topf hat eine Delle. Das ist seine Schokoladenseite.'), tr('Ich zähle bis drei, dann renne ich los. Eins … zwei … ich zähle nochmals.'), tr('Weisst du, was mutiger ist als ich? Alles. Aber ich hole auf.')],
  borka: [tr('Früher war alles schwerer. Vor allem die Steine.'), tr('Iss etwas. Wer kämpft, isst zuerst.'), tr('Ohne Schwanz kippt man leichter um. Man steht aber auch schneller wieder auf.')],
  nessel: [tr('Brennnesseln tun nur denen weh, die sie falsch anfassen.'), tr('Streck die Zunge raus. Gut. Und jetzt trink etwas.'), tr('Ich mag die Stille nach einem Kampf. Wenn alle noch atmen.')],
  rauk: [tr('Der Schal ist von Miro. Er kratzt fürchterlich. Ich nehme ihn nie ab.'), tr('Du läufst zu laut. Und zu gerade. Aber du kommst an.'), tr('Falls dir ein Stück Glitzer fehlt: Ich war es nicht. Diesmal.')],
}
export const wishText = l => { const q = l.c?.w; return q && !q.done ? `${WUNSCH[q.k][2](l)} (${Math.min(q.have, WUNSCH[q.k][0])}/${WUNSCH[q.k][0]})` : '' }
export function wish(k, n, who) { for (const p of list) { const q = p.l.c?.w; if (!n || !q || q.done || q.k !== k || (who && who !== p)) continue; q.have += n; if (q.have === WUNSCH[k][0]) { W.on.toast(tr('Der Wunsch von {0} ist erfüllt! Redet miteinander.', G.nameOf(p.l)), 'good'); sparks(p, 6) } } }
function moment(p) {
  const l = p.l, c = l.c, v = G.palLv(l), m = c.m || 0; if (l.fix) return null
  if (m === 0 && v >= 2) { c.m = 1; return { txt: EIGEN[l.seed % 6] } }
  if (m === 1 && v >= 3) { c.m = 2; return { txt: GEHEIM[(l.seed >> 3) % 6] } }
  if (m === 2 && v >= 4) { c.m = 3; const k = Object.keys(WUNSCH).filter(k => k !== 'bau' || G.S.bau.runs)[(l.seed >> 2) % (G.S.bau.runs ? 4 : 3)]; c.w = { k, have: 0 }; return { txt: WUNSCH[k][1](l), wish: 1 } }
  if (m === 3 && c.w && !c.w.done && c.w.have >= WUNSCH[c.w.k][0]) { c.w.done = 1; c.m = 4; G.S.scales += 3; bond(p, 20); G.diary(l, tr('Mein Wunsch ist in Erfüllung gegangen.')); return { txt: DANK[l.seed % 3], gift: 3 } }
  if (m === 4 && v >= 5) { c.m = 5; c.nick = NICK[role(p)][l.seed % 2]; G.diary(l, tr('Alle nennen mich jetzt {0}.', c.nick)); return { txt: tr('Hast du gehört, wie mich die anderen nennen? {0}! Das kommt von dir, oder? Ich behalte es.', c.nick), nick: 1 } }
  return null
}
export const hasMoment = l => { const c = l.c, v = l.c ? G.palLv(l) : 0, m = c?.m || 0; return !l.fix && !!c && ((m < 3 && v >= m + 2) || (m === 3 && c.w && !c.w.done && c.w.have >= WUNSCH[c.w.k][0]) || (m === 4 && v >= 5)) }
export function talk(p) {
  offer = null; G.S.seen.redet = p.id; const c = p.l.c, now = Date.now(), n = c.tn || 0, fresh = now - (c.talk || 0) > 4 * 60e3; p.mood = 'froh'; p.moodT = 4; sparks(p, fresh ? 6 : 2)
  const q = moment(p); if (q) return { ...q, special: 1 }
  const T = p.l.fix ? FREUND[p.l.fix].map(t => [t, 0]) : TALK[role(p)].filter(t => Math.min(4, t[1]) <= c.bond); if (fresh) { c.talk = now; c.tn = n + 1; bond(p, 4) } return { txt: T[n % T.length][0], fresh }
}

// ---------- Zeichnen ----------
export function bubble(c, x, y, txt) {
  c.font = '700 13px "Atkinson Hyperlegible", sans-serif'; const words = txt.split(' '), L = ['']; for (const q of words) { const t = (L[L.length - 1] + ' ' + q).trim(); if (c.measureText(t).width > 138 && L[L.length - 1]) L.push(q); else L[L.length - 1] = t }
  const W0 = Math.max(...L.map(t => c.measureText(t).width)) + 18, H = L.length * 16 + 10, x0 = x - W0 / 2, y0 = y - H - 9
  c.fillStyle = 'rgba(20,33,29,.25)'; c.beginPath(); c.roundRect(x0 + 2, y0 + 3, W0, H, 11); c.fill(); c.fillStyle = '#fffdf2'; c.beginPath(); c.roundRect(x0, y0, W0, H, 11); c.fill(); c.beginPath(); c.moveTo(x - 7, y - 10); c.lineTo(x, y - 1); c.lineTo(x + 6, y - 10); c.fill(); c.fillStyle = '#14211d'; c.textAlign = 'center'; L.forEach((t, i) => c.fillText(t, x, y0 + 18 + i * 16))
}
export function draw(c, vis) {
  const L = w.resc ? [...list, w.resc.p] : list
  for (const p of L) { if (!vis(p, 60)) continue
    if (p.down) { c.save(); c.globalAlpha = 0.72; p.mood = 'ko'; p.draw(c, p.o || {}); c.restore(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 7; c.beginPath(); c.arc(p.x, p.y, 25, 0, TAU); c.stroke(); c.strokeStyle = '#9be37e'; c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y, 25, -1.57, -1.57 + TAU * p.down); c.stroke() }
    else if (p.z) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(p.x, p.y + 6, 16, 8, 0, 0, TAU); c.fill(); c.save(); c.translate(0, -p.z); p.draw(c, { ...p.o, noShadow: 1 }); c.restore() } else p.draw(c, p.o || {}) }
}
export function drawOver(c, vis) {
  for (const p of w.resc ? [...list, w.resc.p] : list) { if (!vis(p, 60)) continue
    if (p.l && !p.down && p.hp < p.max * 0.98) { c.fillStyle = 'rgba(16,26,23,.8)'; c.beginPath(); c.roundRect(p.x - 17, p.y - 27, 34, 7, 3.5); c.fill(); c.fillStyle = p.hp > p.max * 0.35 ? '#7bd45a' : '#ff8a6a'; c.beginPath(); c.roundRect(p.x - 15.5, p.y - 25.5, 31 * p.hp / p.max, 4, 2); c.fill() }
    if (p.say) bubble(c, p.x, p.y - 24, p.say.txt) }
}
