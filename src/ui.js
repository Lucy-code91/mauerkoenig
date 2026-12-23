// Anzeige, Menüs und alle Knöpfe
import { pc } from './pc.js'
import { whatsNew } from './news.js'
import * as Takt from './takt.js'
import * as Version from './version.js'
import { tr, en, lang, setLang, dec, quote } from './i18n.js'
import * as G from './state.js'
import * as W from './world.js'
import * as X from './explore.js'
import * as Map from './map.js'
import * as Land from './land.js'
import * as Party from './party.js'
import * as Foes from './foes.js'
import * as Loot from './loot.js'
import * as Beute from './beute.js'
import * as Bau from './bau.js'
import * as Story from './story.js'
import { drawFoe } from './foeart.js'
import { canvas } from './art.js'
import * as Slots from './slots.js'
import { npcPic } from './village.js'
import * as Full from './full.js'
import { RARITY, SKILLS, GEAR, SLOTS, BUILD, HEIR, TRIPS, FINDS, ACHIEV, TRAITS, JOBS, GOALS, AREAS, area, PREY, ENEMY, FOES, foesOf, champ, ROLES, roleOf, resident, DIRS, GROUPS, TIER, LEGS } from './data.js'
import { HERO, look, lookOf, extra, portrait, wearing } from './lizard.js'
import { sfx, unlock } from './audio.js'
const $ = s => document.querySelector(s), { fmt, dur } = G
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
const P = {
  food: `<path d="M12 7c4 0 6 3 6 7s-3 7-6 7-6-3-6-7 2-7 6-7z" fill="#a9d66a"/><path d="M12 9v12M6.5 13h11" stroke="#3c5c23" stroke-width="1.5"/><circle cx="12" cy="6" r="3.2" fill="#6e9b3c"/><path d="M4 9l3 2M20 9l-3 2M3 16h3M21 16h-3" stroke="#a9d66a" stroke-width="1.8" stroke-linecap="round"/>`,
  zahn: `<path fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="1" stroke-linejoin="round" d="M10.0 4.9L10.2 1.6L13.8 1.6L14.0 4.9L15.6 5.6L18.1 3.3L20.7 5.9L18.4 8.4L19.1 10.0L22.4 10.2L22.4 13.8L19.1 14.0L18.4 15.6L20.7 18.1L18.1 20.7L15.6 18.4L14.0 19.1L13.8 22.4L10.2 22.4L10.0 19.1L8.4 18.4L5.9 20.7L3.3 18.1L5.6 15.6L4.9 14.0L1.6 13.8L1.6 10.2L4.9 10.0L5.6 8.4L3.3 5.9L5.9 3.3L8.4 5.6zM12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z"/>`, glitter: `<path d="M12 1.500l2.8 7.7 7.7 2.8-7.7 2.800L12 22.500l-2.8-7.700L1.5 12l7.7-2.800z" fill="#ff9be0"/><path d="M12 7l1.4 3.600L17 12l-3.6 1.400L12 17l-1.4-3.600L7 12l3.6-1.400z" fill="#fff"/>`,
  scales: `<path d="M12 2c6 3 8 7 8 11 0 5-4 8-8 9-4-1-8-4-8-9 0-4 2-8 8-11z" fill="#e0643c"/><path d="M12 6c3 2 4.5 4.5 4.5 7.500S14.5 18 12 19" fill="none" stroke="#ffd08a" stroke-width="2" stroke-linecap="round"/>`,
  sun: `<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.2 4.200L7 7M17 17l2.8 2.800M4.2 19.800L7 17M17 7l2.8-2.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  drop: `<path d="M12 2c5 6 7 9 7 13a7 7 0 01-14 0c0-4 2-7 7-13z" fill="#7fd3ea"/>`,
  moon: `<path d="M20 14A9 9 0 1110 3a7 7 0 0010 11z" fill="#cdd9ff"/>`,
  liz: `<path d="M15 3c3 0 5 2 4 4.500S14 10 13 13s-1 8-9 8c5-2 4-5 4.5-8S10 3 15 3z" fill="currentColor"/><path d="M12 9L7 7M9 14l-5-1M14 12l4 3M11 17l4 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  nest: `<ellipse cx="8" cy="13" rx="4" ry="5.5" fill="currentColor"/><ellipse cx="16" cy="13" rx="4" ry="5.5" fill="currentColor"/><path d="M2 17c3 5 17 5 20 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  build: `<path d="M2 5h9v6H2zM13 5h9v6h-9zM2 13h5v6H2zM9 13h8v6H9zM19 13h3v6h-3z" fill="currentColor"/>`,
  map: `<path d="M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M8 3v15M16 6v15" stroke="currentColor" stroke-width="2"/>`,
  way: `<path d="M22 12L12 3v5.500H2v7h10V21z" fill="currentColor"/>`,
  book: `<path d="M4 3h13a3 3 0 013 3v15H7a3 3 0 01-3-3z" fill="currentColor"/><path d="M8 8h8M8 12h5" stroke="#14211d" stroke-width="2" stroke-linecap="round"/>`,
  x: `<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`,
  sprint: `<path d="M13 2L5 14h6l-2 8 10-13h-7z" fill="#e2962a"/>`,
  zunge: `<path d="M3 20C8 20 9 12 13 10l3-1M16 9l5-5M16 9l6 1" stroke="#d8365c" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  tarn: `<path d="M3 20C2 9 9 3 21 3c0 12-6 19-15 17z" fill="#4c9a3b"/><path d="M3 21L15 9" stroke="#25531c" stroke-width="2"/>`,
  ruf: `<path d="M4 9v6h4l7 5V4L8 9z" fill="#2d6f8f"/><path d="M18 8c2 2 2 6 0 8M20.5 5c4 4 4 10 0 14" stroke="#2d6f8f" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  drache: `<path d="M12 1c1 5 7 7 7 14a7 7 0 01-14 0c0-3 2-4 2-7 2 1 3 2 3 4 2-3 3-6 2-11z" fill="#ff6a2a"/><path d="M12 13c1 2 3 3 3 5a3 3 0 01-6 0c0-2 2-3 3-5z" fill="#ffd257"/>`,
  heal: `<path d="M12 21C5 15 2 12 2 8a5 5 0 0110-1.500A5 5 0 0122 8c0 4-3 7-10 13z" fill="#4c9a3b"/><path d="M12 9v7M8.500 12.500h7" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>`,
  bait: `<circle cx="12" cy="12" r="9" fill="#e2962a"/><path d="M8 14c1.500 3 6.500 3 8 0" stroke="#14211d" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M7 9l3 1M17 9l-3 1" stroke="#14211d" stroke-width="2.200" stroke-linecap="round"/>`,
  nose: `<circle cx="10" cy="10" r="6.500" fill="none" stroke="#c22f8f" stroke-width="3"/><path d="M15 15l6 6" stroke="#c22f8f" stroke-width="3.500" stroke-linecap="round"/><circle cx="10" cy="10" r="2" fill="#c22f8f"/>`,
  wirbel: `<path d="M12 12c0-3 5-3 5 1s-6 6-10 2-1-11 5-11 10 5 9 10" stroke="#7a4fb0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M18 17l3.500-3 .5 5z" fill="#7a4fb0"/>`,
  heart: `<path d="M12 21C5 15 2 12 2 8a5 5 0 0110-1.500A5 5 0 0122 8c0 4-3 7-10 13z" fill="currentColor"/>`,
  bite: `<path d="M3 5h18l-2 7-3-4-2.5 5L12 8l-1.5 5L8 8l-3 4z" fill="currentColor"/><path d="M4 20l2.5-6L9 18l3-4 3 4 2.5-4L20 20z" fill="currentColor"/>`,
}
export const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`
const cost = (cur, n) => `${icon(cur)} ${fmt(Math.ceil(n))}`
// Knopf mit Preis: Farbe wird laufend nachgeführt
const buy = (act, arg, cur, n, label = '', off = false) => `<button class="b${off || G.S[cur] < n ? ' no' : ''}" data-act="${act}" data-arg="${arg}" ${off ? '' : `data-cost="${cur}:${n}"`}>${label ? label + `<br>` : ''}${cost(cur, n)}</button>`

export const ui = { tab: null, sub: {}, modal: false, detail: null, pickA: null }
export const paused = () => !!ui.tab || ui.modal || !!ui.scene
const TABS = { held: [tr('Held'), 'liz'], volk: [tr('Volk'), 'nest'], bauen: [tr('Bauen'), 'build'], karte: [tr('Karte'), 'map'], album: [tr('Album'), 'book'] }
const SUBS = { held: [['skill', tr('Fähigkeiten')], ['gear', tr('Ausrüstung')], ['heir', tr('Drachenerbe')]], volk: [['party', tr('Begleiter')], ['nest', tr('Nest')], ['jobs', tr('Ausbildung')], ['breed', tr('Kreuzen')]], karte: [['areas', tr('Garten')], ['trips', tr('Expeditionen')]], album: [['quests', tr('Aufträge')], ['story', tr('Geschichte')], ['samm', tr('Sammlung')]] }
// Unter «Sammlung» zusammengefasst, die Optionen stecken hinter dem Zahnrad
const SAMM = { foes: [tr('Gegner'), 'bite'], finds: [tr('Funde'), 'glitter'], ach: [tr('Erfolge'), 'scales'] }
const can = {
  skill: () => G.S.sp > 0 && G.S.lvl < 60 || G.S.sp > 2, gear: () => Object.keys(GEAR).some(g => !G.S.owned.includes(g) && GEAR[g].area <= G.S.max && G.S.glitter >= G.gearCost(g)) || Object.keys(SLOTS).some(s => G.S.glitter >= G.slotCost(s)) || G.S.bag.some(i => i.neu),
  heir: () => Object.keys(HEIR).some(h => G.hr(h) < (HEIR[h].max ?? 1e9) && G.S.scales >= G.heirCost(h)), nest: () => G.room() > 0 && G.S.food >= G.eggCost(), jobs: () => Object.keys(JOBS).some(j => G.D.n[j] && G.S.food >= G.trainCost(j)), breed: () => false,
  bau: () => Object.keys(BUILD).some(b => G.bl(b) < (BUILD[b].max ?? 1e9) && G.S.glitter >= G.buildCost(b)), areas: () => bossReady(), trips: () => G.S.trips.some(t => t.left <= 0) || (G.S.max > 0 && G.S.trips.length < G.tripSlots() && G.freeScouts().length > 0),
  party: () => G.S.party.length < G.partySlots() && G.S.liz.some(l => !G.busy(l.id)), foes: () => false, story: () => Story.anyOpen(),
  quests: () => G.S.quests.some(q => q.have >= q.n), finds: () => false, ach: () => Object.keys(ACHIEV).some(k => G.S.stats[k] >= G.achNeed(k)), set: () => false, samm: () => Object.keys(SAMM).some(k => can[k]()),
}
const bossReady = () => G.D.bite * G.D.bossMul >= G.rec(G.S.max)
const heroPic = s => portrait(HERO, 'hero', wearing(G.S.worn, G.S.fund), s)
const lizPic = (l, s = 78) => portrait(lookOf(l), (l.fix || l.r + '_' + l.seed) + (l.tail ?? 1), extra(l), s, l.tail ?? 1)
const itemPic = (it, s = 62) => portrait(HERO, 'hero', wearing({}, { [it.s]: it }), s)

// ---------- HUD ----------
export function initUi() {
  $('#nav').innerHTML = Object.entries(TABS).map(([k, [n, i]]) => `<button data-tab="${k}">${icon(i)}${n}</button>`).join('')
  $('#close').innerHTML = icon('x'); $('#zahn').innerHTML = icon('zahn'); $('#frisch').innerHTML = tr('Neue Version laden'); $('#zahn').setAttribute('aria-label', tr('Optionen')); $('#res').innerHTML = ['food', 'glitter', 'scales'].map(k => `<div id="r_${k}">${icon(k)} <span></span><small></small></div>`).join('')
  document.addEventListener('click', click)
  // Löst beim Aufsetzen aus. Das Loslassen meldet der Browser danach als Klick auf das, was inzwischen dort steht:
  // Dieser Nachklick würde das eben geöffnete Fenster gleich wieder schliessen, darum wird er verschluckt.
  $('#ctx').addEventListener('pointerdown', e => { e.preventDefault(); unlock(); ghost = e.pointerId; context() })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerId === ghost) setTimeout(() => { ghost = null }, 250) })
  // Browser melden beim zweiten Finger keinen Klick, darum lösen Fähigkeiten direkt beim Aufsetzen aus
  $('#acts').addEventListener('pointerdown', e => { const t = e.target.closest('[data-cast]'); if (!t) return; e.preventDefault(); unlock(); if (!paused() && !W.cast(t.dataset.cast)) sfx('no') })
  // Begleiter-Knöpfe reagieren wie die Fähigkeiten schon beim Aufsetzen
  $('#party').addEventListener('pointerdown', e => { const t = e.target.closest('[data-pal]'); if (!t) return; e.preventDefault(); unlock(); if (!paused() && !Party.command(+t.dataset.pal)) sfx('no') })
  refreshHero(); buildActs()
}
export function refreshHero() { $('#meImg').src = heroPic(56) }
export function buildActs() { const own = ['sprint', 'zunge', 'wirbel', 'tarn', 'ruf'].filter(k => G.sk(k)); if (G.runes() >= 7) own.push('drache'); $('#acts').innerHTML = own.map(k => `<button data-cast="${k}" aria-label="${SKILLS[k]?.name || tr('Drachengestalt')}">${icon(k)}</button>`).join('') }
const set = (el, v) => { if (el.textContent !== v) el.textContent = v }
let slow = 0
export function hud(dt) {
  const { S, D } = G, w = W.w, hot = w.A.feat.includes('hot')
  for (const k of ['food', 'glitter', 'scales']) set($('#r_' + k + ' span'), fmt(S[k]))
  set($('#r_food small'), '+' + fmt(D.foodPs) + '/s'); set($('#r_glitter small'), '+' + fmt(D.glitPs) + '/s'); set($('#r_scales small'), tr('Schuppen')); set($('#meLvl'), String(S.lvl))
  { const q = w.hp / D.hp, e = $('#hp'); $('#hp i').style.width = Math.max(0, q) * 100 + '%'; set($('#hp span'), `${fmt(Math.ceil(Math.max(0, w.hp)))} / ${fmt(Math.ceil(D.hp))}`); e.className = w.poison > 0 ? 'poi' : q < 0.3 ? 'low' : '' }
  partyHud()
  $('#xp i').style.width = S.xp / G.xpNeed(S.lvl) * 100 + '%'
  const hi = $('#heat i'); hi.style.height = w.heat + '%'; hi.style.background = hot ? (w.heat > 70 ? '#ff5a38' : '#ffb03c') : w.heat < 25 ? '#6fb7ea' : '#ffc93c'
  const ic = hot ? 'drop' : W.isNight() ? 'moon' : 'sun'; if ($('#heatIcon').dataset.i !== ic) { $('#heatIcon').dataset.i = ic; $('#heatIcon').innerHTML = icon(ic) }
  const F = w.fight, B = w.bau; $('#heat').hidden = !!F; $('#nav').hidden = !!F; document.body.classList.toggle('fight', !!F); $('#flee').hidden = !(F || w.ring || B) || paused(); set($('#flee'), w.ring ? tr('Ring verlassen') : B ? tr('Bau verlassen') : tr('Aufgeben')); document.body.classList.toggle('ring', !!(w.ring || B)); document.body.classList.toggle('bau', !!B); if (w.ring || B) $('#nav').hidden = true; const Q = !F && w.foes.find(e => e.champ && !e.dead && !['roam', 'back'].includes(e.st)); $('#boss').hidden = !F && !Q && !w.ring && !B; $('#boss').classList.toggle('noBar', !F && !Q); if (Q) { set($('#boss b'), `${tr('{0}, Stufe {1}', Q.name, Q.L)}`); $('#boss i').style.width = Q.hp / Q.max * 100 + '%' } else if (B) set($('#boss b'), tr('Tiefe {0}, Raum {1} von 7: {2}', B.d, B.n, Bau.roomName())); else if (w.ring) set($('#boss b'), w.ring.st === 'wait' ? `${tr('Runde {0} beginnt …', w.ring.n)}` : `${tr('Runde {0}', w.ring.n)}`)
  if (F) { set($('#boss b'), `${tr('{0}, Stufe {1}', F.def.name, G.topLv(F.i))}` + (F.st === 'tired' ? ' ' + tr('ist müde: zubeissen!') : '')); $('#boss i').style.width = F.hp / F.max * 100 + '%' }
  const c = $('#combo'); c.hidden = w.combo < 3; if (w.combo >= 3 && c.dataset.n !== '' + w.combo) { c.dataset.n = w.combo; c.innerHTML = w.combo + `×<small>+` + Math.round(Math.min(40, w.combo) * D.comboVal * 100) + ' %</small>' }
  const b = []; if (B) { b.push(`<span class="sack">${icon('glitter')} ${fmt(B.glit)}${B.items.length ? ` <i style="--c:${TIER[Math.max(...B.items.map(i => i.t))].col}"></i>${B.items.length}` : ''}</span>`) } if (w.sun > 0) b.push(`<span class="s">${tr('Sonnenkraft ×2, {0} s', Math.ceil(w.sun))}</span>`); if (w.slow && !F) b.push(`<span>${hot ? tr('Zu heiss, such Wasser') : tr('Zu kalt, such Sonne')}</span>`); if (w.hidden) b.push(`<span>${tr('Versteckt')}</span>`); if (w.ruf > 0) b.push(`<span class="s">${tr('Dein Volk jagt mit, {0} s', Math.ceil(w.ruf))}</span>`); if (w.drag > 0) b.push(`<span class="s">${tr('Drachengestalt, {0} s', Math.ceil(w.drag))}</span>`); if (w.poison > 0) b.push(`<span>${tr('Vergiftet')}</span>`); if (w.web > 0) b.push(`<span>${tr('Verklebt')}</span>`); if (w.tarn > 0) b.push(`<span>${tr('Getarnt, {0} s', Math.ceil(w.tarn))}</span>`); if (w.tails < D.tails && !F) b.push(`<span>${tr('Schwanz wächst, {0} s', Math.ceil((D.tails - w.tails) * D.regrow))}</span>`); if (F) { if (w.pals.length) b.push(`<span>${tr('Dein Volk hilft: +{0} % Schaden', Math.round(W.packPower() / 2.6 * 100))}</span>`); b.push(`<span>${w.tails >= 1 ? tr('Dein Schwanz kann dich noch retten') : tr('Kein Rettungsschwanz mehr!')}</span>`) }
  const bs = b.join(''); if ($('#buffs').dataset.h !== bs) { $('#buffs').dataset.h = bs; $('#buffs').innerHTML = bs }
  for (const a of $('#acts').children) { const k = a.dataset.cast, p = w.cd[k] > 0 ? w.cd[k] / w['cdm_' + k] * 100 : 0; a.style.setProperty('--p', p + '%'); a.classList.toggle('cd', p > 0) }
  // Knopf für das, was gerade in Reichweite ist
  const N = !F && !paused() && w.look <= 0 ? w.near : null, X1 = $('#ctx'), key = N ? `${N.k}${N.arg ?? ''}${N.label}${N.sub || ''}${N.cur ? fmt(N.cost) : ''}` : ''
  if (X1.dataset.h !== key) { X1.dataset.h = key; X1.hidden = !N; X1.classList.toggle('talk', N?.k === 'npc' || N?.k === 'szene'); if (N) X1.innerHTML = `<b>${N.label}</b>${N.cur ? `<em>${cost(N.cur, N.cost)}</em>` : ''}${N.sub ? `<small>${N.sub}</small>` : ''}` }
  if (N) X1.classList.toggle('no', !!N.cur && S[N.cur] < N.cost)
  compass(); lootCard()
  if ((slow -= dt) > 0) return; slow = 0.4
  $('#frisch').hidden = !Version.da() || !!F || !!w.ring || !!B || paused() || w.look > 0
  goalBar(); { const hide = !!F || !!w.ring || !!B || !$('#boss').hidden || w.look > 0; $('#goal').hidden = hide; questBar(hide); document.body.classList.toggle('two', $('#goals').offsetHeight > 60) }
  const dot = { held: can.skill() || can.gear() || can.heir(), volk: can.nest() || can.jobs(), bauen: can.bau(), karte: can.areas() || can.trips(), album: can.quests() || can.ach() || can.story() }
  for (const n of $('#nav').children) { n.classList.toggle('dot', dot[n.dataset.tab] && ui.tab !== n.dataset.tab); n.classList.toggle('on', ui.tab === n.dataset.tab && !inSet()) }
  if (ui.tab) { document.querySelectorAll('[data-cost]').forEach(e => { const [k, v] = e.dataset.cost.split(':'); e.classList.toggle('no', S[k] < +v) }); document.querySelectorAll('[data-live]').forEach(e => { const v = live(e.dataset.live); if (v === null) render(); else set(e, v) }); document.querySelectorAll('#subtabs button').forEach(e => e.classList.toggle('dot', !!can[e.dataset.sub]?.())) }
}
function live(k) { const [t, i] = k.split(':'), o = t === 'egg' ? G.S.eggs[i] : G.S.trips[i]; return !o || o.left <= 0 ? (t === 'trip' && o ? null : null) : dur(o.left) }
function goalBar() {
  const { S } = G, g = GOALS[S.goal], el = $('#goal'); let h, ok = false, tab = ''
  if (g) { const v = Math.min(g.n, S.stats[g.stat]); ok = v >= g.n; tab = g.tab || ''; h = ok ? `${tr('Geschafft! Antippen für {0}', ['food', 'glitter', 'scales'].filter(k => g[k]).map(k => cost(k, g[k])).join(' '))}` : `<span>${pc && S.goal === 0 ? tr('Lauf mit WASD oder der Maus: Fang 3 Tiere') : g.t}</span>${g.n > 1 ? `<em>${v}/${g.n}</em>` : ''}` }
  else { const qi = S.quests.findIndex(q => q.have >= q.n), B = area(S.max).boss; if (qi >= 0) { ok = true; h = `${tr('Auftrag erfüllt: {0}', G.questText(S.quests[qi]))}`; tab = 'q' + qi } else { tab = 'karte'; const p = Math.min(100, Math.floor(G.D.bite * G.D.bossMul / G.rec(S.max) * 100)); h = `<i>${icon('bite')}</i>` + (p >= 100 ? `<span>${tr('Du bist bereit für {0}! Folge dem roten Pfeil.', B.name)}</span><em>${p} %</em>` : `<span>${tr('Werde stärker für {0}', B.name)}</span><em>${p} %</em>`) } }
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h } el.dataset.goal = ok ? (g ? 'claim' : tab) : tab; el.classList.toggle('done', ok); fold(el, g ? 'g' + S.goal : ok ? h : `b${S.max}:${/100 %/.test(h)}`, !!g || ok)
}
// Laufende Aufgabe eines Bewohners, mit Kompasspfeil zum Ziel
function questBar(hide) {
  const el = $('#quest'), i = X.tracked(); el.hidden = hide || i === undefined; if (el.hidden) return
  const q = X.task(i), n = X.st(i), ok = n.have >= q.n, h = `<i>${icon('way')}</i><span>${ok ? tr('Zurück zu {0}', resident(i).name) : X.taskText(i)}</span>${ok ? '<em>✓</em>' : q.n > 1 ? `<em>${n.have}/${q.n}</em>` : ''}`
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; el.ariaLabel = `${tr('Aufträge')}: ${el.textContent}` }
  fold(el, `${i}:${n.step}:${ok}`)
}
// Zeilen oben links zeigen Neues 6 Sekunden lang ganz, danach nur noch Zeichen und Stand. Antippen klappt sie wieder auf
function fold(el, id, stay) { if (el.dataset.id !== id) { el.dataset.id = id; el.until = performance.now() + 6000 } el.classList.toggle('mini', !stay && performance.now() > el.until) }
const unfold = el => { if (!el.classList.contains('mini')) return false; el.until = performance.now() + 6000; el.classList.remove('mini'); sfx('tap'); return true }
function compass() { const el = $('#quest'); if (el.hidden) return; const T = X.target(), i = el.firstChild, h = W.w.hero; i.style.visibility = T ? '' : 'hidden'; if (T) i.style.transform = `rotate(${Math.atan2(T.y - h.y, T.x - h.x)}rad)` }
export function toast(t, cls = '') { const d = document.createElement('div'); d.className = cls; d.textContent = t; const T = $('#toasts'); while (T.children.length > (ui.tab ? 0 : 1)) T.firstChild.remove(); T.append(d); setTimeout(() => d.remove(), ui.tab ? 2000 : 3600) }

// ---------- Fenster ----------
export function open(t, sub) { if (W.w.fight || W.w.ring || W.w.bau) return; if (ui.tab !== t) ui.scroll = 0; ui.tab = t; ui.detail = null; ui.pickA = null; if (t === 'karte') ui.sel = G.S.area; if (SAMM[sub]) { ui.samm = sub; sub = 'samm' } if (sub) ui.sub[t] = sub; else if (ui.sub[t] === 'set') ui.sub[t] = null; ui.sub[t] ||= SUBS[t]?.[0][0]; $('#sheet').hidden = false; document.body.classList.add('menu'); $('#toasts').replaceChildren(); render(1); slow = 0 }
export function close() { ui.tab = null; $('#sheet').hidden = true; document.body.classList.remove('menu'); slow = 0 }
const inSet = () => ui.tab === 'album' && ui.sub.album === 'set'
function render(top) {
  if (!ui.tab) return; const t = ui.tab, B = $('#body'), y = B.scrollTop
  set($('#sheet h2'), { held: G.S.name, volk: tr('Dein Volk'), bauen: tr('Bauen'), karte: tr('Karte'), album: tr('Album') }[t]); const opt = inSet(); if (opt) set($('#sheet h2'), tr('Optionen')); $('#zahn').classList.toggle('on', opt)
  const st = (opt ? [] : SUBS[t] || []).map(([k, n]) => `<button data-sub="${k}" class="${ui.sub[t] === k ? 'on ' : ''}${can[k]() ? 'dot' : ''}">${n}</button>`).join(''); $('#subtabs').innerHTML = st
  const mx = $('#mapbox')?.scrollLeft; B.innerHTML = V[t](ui.sub[t]); B.scrollTop = top ? 0 : y; if ($('#map')) mapReady(top, mx)
}
const row = (ic, name, what, btn) => `<div class="row"><div class="ic">${icon(ic)}</div><div class="g"><b>${name}</b><span class="mut">${what}</span></div>${btn}</div>`
const bar = p => `<div class="bar"><i style="width:${Math.min(100, p * 100)}%"></i></div>`
// Was eine Knopf-Fähigkeit auf Stufe l genau tut
const actInfo = (id, l) => { const n = x => dec(Math.round(x * 10) / 10), cd = `${tr('Pause {0} s', n(W.cooldown(id, l)))}`; return { wirbel: () => `${tr('{0}-facher Biss rundherum, betäubt {1} s, {2}', n(0.9 + l * 0.35), n(0.9 + l * 0.12), cd)}`, ruf: () => `${tr('{0} s lang, {1}', W.rufTime(l), cd)}`, tarn: () => `${tr('{0} s lang, {1}', W.tarnTime(l), cd)}`, zunge: () => `${tr('{0}-facher Biss, Reichweite {1} %, {2}', 2 + l, Math.round(W.lashReach(l) / 1.43), cd)}`, sprint: () => `${tr('Weite {0} %, {1}', Math.round((0.24 + l * 0.03) / 0.0027), cd)}` }[id]() }
const V = {
  held(sub) {
    const { S, D } = G
    const top = `<div class="hero"><img src="${heroPic(148)}" alt=""><dl><dt>${tr('Stufe')}</dt><dd>${S.lvl}</dd><dt>${tr('Leben')}</dt><dd>${fmt(D.hp)}</dd><dt>${tr('Bisskraft')}</dt><dd>${fmt(D.bite)}</dd><dt>${tr('Tempo')}</dt><dd>${tr('{0} %', Math.round(D.speed / 1.65))}</dd><dt>${tr('Eigene Beute')}</dt><dd>×${fmt(D.ownFood)}</dd><dt>${tr('Fundstellen')}</dt><dd>×${fmt(D.ownGlit)}</dd></dl></div>`
    if (sub === 'skill') return top + skillPage()
    if (sub === 'gear') return top + gearPage()
    return `<p>${tr('Drachenschuppen bekommst du von Bossen, Erfolgen, Expeditionen und wenn seltene Eidechsen auswandern.')}</p>` + Object.entries(HEIR).map(([id, h]) => row('scales', `${h.name} ${G.hr(id) || ''}`, h.what, G.hr(id) >= (h.max ?? 1e9) ? `<span class="mut">${tr('Voll')}</span>` : buy('heir', id, 'scales', G.heirCost(id)))).join('')
  },
  volk(sub) {
    const { S, D } = G
    if (ui.detail) return detail()
    const card = (l, act, sel) => `<button data-act="${act}" data-arg="${l.id}" style="--c:${RARITY[l.r].color}" class="${sel ? 'sel ' : ''}${G.busy(l.id) ? 'away' : ''}"><img alt="" src="${lizPic(l)}"><b>${esc(l.name)}</b><small>${JOBS[l.job].name}</small></button>`
    const sorted = [...S.liz].sort((a, b) => b.r - a.r || a.id - b.id), all = [...S.frd, ...sorted]
    if (sub === 'party') return partyPage(card, all)
    if (sub === 'nest') return `<p>${tr('{0} von {1} Plätzen belegt. Mehr Platz gibt es unter «Bauen» mit Wohnritzen.', S.liz.length + S.eggs.length, G.cap())}</p>` +
      `<div class="row"><div class="ic">${icon('nest')}</div><div class="g"><b>${tr('Neues Ei')}</b><span class="mut">${tr('Daraus schlüpft eine zufällige Eidechse')}</span></div>${buy('egg', '', 'food', G.eggCost(), '', G.room() <= 0)}</div>` +
      S.eggs.map((e, i) => `<div class="row"><div class="ic" style="background:${RARITY[e.r].color};color:#fff">${icon('nest')}</div><div class="g"><b>${e.pa ? tr('Nachwuchs') : tr('Ei')}</b>${bar(1 - e.left / e.dur)}</div><span class="mut" data-live="egg:${i}">${dur(e.left)}</span></div>`).join('') +
      (S.frd.length ? `<h3>${tr('Deine Freunde')}</h3><p class="mut">${tr('Du triffst sie in der Geschichte. Sie arbeiten nicht im Volk und brauchen keinen Platz. Je besser deine beste Eidechse, desto stärker werden auch sie.')}</p><div class="lz">${S.frd.map(l => card(l, 'freund')).join('')}</div>` : '') + `<h3>${tr('Eidechsen')}</h3>` + (S.liz.length ? `<div class="lz">${sorted.map(l => card(l, 'detail')).join('')}</div>` : `<p class="mut">${tr('Noch bist du allein. Kauf ein Ei und warte, bis es schlüpft.')}</p>`)
    if (sub === 'jobs') return `<p>${tr('Eine Ausbildung gilt für alle Eidechsen mit diesem Beruf. Alle 10 Stufen gibt es einen Extraschub.')}</p>` + Object.entries(JOBS).map(([j, o]) => { const n = S.liz.filter(l => l.job === j).length, c = G.trainCost(j); return `<div class="row" style="flex-wrap:wrap"><div class="ic">${icon(o.icon)}</div><div class="g"><b>${o.name} ${S.train[j]}</b><span class="mut">${n} ${n === 1 ? tr('Eidechse') : tr('Eidechsen')}, ${o.what}${j === 'jaeger' ? `: ${fmt(D.foodPs)}/s` : j === 'sammler' ? `: ${fmt(D.glitPs)}/s` : ''}</span></div><div class="pair">${buy('train', j, 'food', c, '', !n)}<button class="b alt sm" data-act="trainMax" data-arg="${j}">${tr('Max')}</button></div></div>` }).join('') + `<h3>${tr('Zusammen')}</h3><p>${tr('Futter {0} und Glitzer {1} pro Minute. Ohne dich arbeitet dein Volk bis zu {2} weiter.', fmt(D.foodPs * 60), fmt(D.glitPs * 60), dur(G.offlineCap()))}</p>`
    const a = S.liz.find(l => l.id === ui.pickA), b = S.liz.find(l => l.id === ui.pickB)
    let head = `<p>${tr('Wähle zwei Eltern. Der Nachwuchs ist mindestens so selten wie das schwächere Elternteil, mit Glück eine Stufe seltener.')}</p>`
    if (a && b) { const base = Math.min(a.r, b.r), ch = Math.round(G.breedChance(a, b) * 100); head += `<div class="row"><div class="g"><b>${tr('{0} und {1}', esc(a.name), esc(b.name))}</b><span class="mut">${tr('{0}. Dauert rund {1}.', base < 5 ? `${tr('{0} % Chance auf {1}, sonst {2}', ch, RARITY[base + 1].name, RARITY[base].name)}` : tr('Sicher Urzeit'), dur(G.breedTime(base)))}</span></div>${buy('breed', '', 'food', G.breedCost(), tr('Kreuzen'), G.room() <= 0)}</div>${G.room() <= 0 ? `<p class="mut">${tr('Kein Platz im Nest. Bau Wohnritzen oder lass eine Eidechse auswandern.')}</p>` : ''}` }
    return head + (S.liz.length > 1 ? `<div class="lz">${sorted.map(l => card(l, 'pick', l.id === ui.pickA || l.id === ui.pickB)).join('')}</div>` : `<p class="mut">${tr('Dafür brauchst du mindestens zwei Eidechsen.')}</p>`)
  },
  bauen() { const eff = { terrasse: l => `${tr('Futter ×{0}', fmt(1.15 ** l))}`, lager: l => `${tr('Glitzer ×{0}', fmt(1.15 ** l))}`, ritzen: () => `${tr('{0} Plätze', G.cap())}`, brutsand: l => `${tr('Stufe {0}', l)}`, schule: l => `${tr('−{0} % Kosten', Math.round((1 - 0.95 ** l) * 100))}`, vorrat: () => dur(G.offlineCap()) }; return Object.entries(BUILD).map(([id, b]) => { const l = G.bl(id), full = l >= (b.max ?? 1e9); return row('build', `${b.name} ${l || ''}`, `${tr('{0}. Jetzt: {1}{2}', b.what, eff[id](l), full ? '' : tr(', danach') + ' ' + b.eff)}`, full ? `<span class="mut">${tr('Fertig')}</span>` : buy('build', id, 'glitter', G.buildCost(id))) }).join('') },
  karte(sub) {
    const { S, D } = G
    if (sub === 'trips') {
      const free = G.freeScouts(), n = G.tripSlots()
      return `<p>${free.length ? `${tr('Bereit: {0}. Bis zu drei Späher gehen zusammen los.', free.slice(0, 3).map(l => esc(l.name)).join(', '))}` : S.liz.some(l => l.job === 'spaeher') ? tr('Alle Späher sind unterwegs.') : tr('Du brauchst einen Späher. Tippe im Nest eine Eidechse an und ändere ihren Beruf.')} ${n > 1 ? `${tr('Es können {0} Gruppen gleichzeitig unterwegs sein.', n)}` : ''}</p>` +
        S.trips.map((t, i) => `<div class="row"><div class="ic">${icon('map')}</div><div class="g"><b>${TRIPS[t.i].name}</b>${bar(1 - t.left / t.dur)}</div>${t.left > 0 ? `<span class="mut" data-live="trip:${i}">${dur(t.left)}</span>` : `<button class="b sun" data-act="tripClaim" data-arg="${i}">${tr('Auspacken')}</button>`}</div>`).join('') +
        `<h3>${tr('Ziele')}</h3>` + TRIPS.map((t, i) => row('map', t.name, `${tr('{0}. Futter, Glitzer{1}, {2}', dur(G.tripTime(i)), t.scale ? `${tr(', {0} Schuppen', t.scale)}` : '', t.find >= 1 ? `${tr(t.find > 1 ? '{0} Fundstücke' : '{0} Fundstück', t.find)}` : tr('vielleicht ein Fundstück'))}`, `<button class="b${!free.length || S.trips.length >= n ? ' no' : ''}" data-act="trip" data-arg="${i}">${tr('Los')}</button>`)).join('')
    }
    const i = Math.min(ui.sel ?? S.area, S.max + 1), A = area(i), lock = i > S.max, lv = S.nests[i] || 0, F = { bush: tr('Verstecke'), dig: tr('Haufen zum Umgraben'), water: tr('Wasser'), hot: tr('Hitze'), wind: tr('Windböen'), dark: tr('Dunkelheit') }
    let h = `<div id="mapbox"><canvas id="map"></canvas></div>`
    if (lock) return h + `<h3>${tr('Unbekanntes Gebiet')}</h3><p>${tr('{0} versperrt den Weg dorthin.', area(S.max).boss.name)}</p>`
    const p = Math.floor(D.bite * D.bossMul / G.rec(i) * 100), way = Land.dirTo(i, i + 1) >= 0, sec = X.secrets(i), C = W.chunk(i)
    h += `<h3>${A.name}${i === S.area ? ' ' + tr('(du bist hier)') : ''}</h3>${bar(X.explored(i))}<p class="mut" style="margin-top:5px">${tr('{0} % erkundet{1}. Schätze {2} von {3}, Aussicht {4}, Höhle {5}.', Math.floor(X.explored(i) * 100), S.expl[i] ? '' : tr(', ganz erkundet gibt es 5 Schuppen und einen Bonus'), sec.filter(x => x[0] === 't').length, C.digs.length, sec.includes('v') ? tr('gefunden') : tr('fehlt'), S.cave[i] ? (X.caveIn(i) ? tr('leer, wieder voll in') + ' ' + dur(X.caveIn(i)) : tr('wieder voll!')) : tr('fehlt'))}</p>`
    h += `<p>${A.prey.map(k => PREY[k].name).join(', ')}.${A.feat.length ? ' ' + tr('Gelände:') + ' ' + A.feat.map(f => F[f]).join(', ') + '.' : ''} </p><p><b>${tr('Gegner Stufe {0} bis {1}', ...G.lvRange(i))}</b> ${tr('(du bist {0}): {1}.', S.lvl, [...foesOf(i).map(k => FOES[k].name), ...(['amsel', 'reiher', 'falke', 'kater'].includes(A.enemy) ? [ENEMY[A.enemy].name] : [])].join(', '))}<br>${tr('Anführer: {0}{1}.', champ(i).name, S.tro[i] ? tr(', besiegt') : '')}</p><div class="pair" style="flex-wrap:wrap">${lv ? `<button class="b sun" data-act="go" data-arg="${i}">${tr('Durch den Tunnel')}</button>` : ''}${i < S.max ? `<button class="b boss" data-act="fight" data-arg="${i}">${tr('Boss nochmals')}</button>` : way ? `<button class="b ${p >= 75 ? 'boss' : 'alt'}" data-act="way" data-arg="${i}">${tr('Weg zu {0} ({1} %)', A.boss.name, p)}</button>` : ''}</div>`
    if (i) h += row('nest', lv ? `${tr('Nest {0}', lv)}` : tr('Noch kein Nest'), lv ? `${tr('Mehr Siedler, das ganze Volk leistet 3 % mehr{0}', lv >= G.NEST_MAX ? '' : ' ' + tr('pro Stufe'))}` : tr('Such die alte Ritze in der Mitte und gründe es dort'), !lv ? `<i></i>` : lv >= G.NEST_MAX ? `<span class="mut">${tr('Fertig')}</span>` : buy('nest', i, 'glitter', G.nestCost(i)))
    return h
  },
  album(sub) {
    const { S } = G; if (sub === 'samm') { const k = ui.samm ||= 'foes', n = { foes: [Object.keys(FOES).filter(f => S.kills[f]).length, Object.keys(FOES).length], finds: [Object.keys(S.finds).length, FINDS.flat().length] }; return `<div class="samm" role="group">${Object.entries(SAMM).map(([q, [t, ic]]) => `<button data-act="samm" data-arg="${q}" class="${q === k ? 'on' : ''}${can[q]() ? ' dot' : ''}" aria-pressed="${q === k}">${icon(ic)}<b>${t}</b><small>${n[q] ? tr('{0} von {1}', ...n[q]) : tr('{0} erreicht', Object.values(S.ach).reduce((a, b) => a + b, 0))}</small></button>`).join('')}</div>` + V.album(k) }
    if (sub === 'quests') { const r = G.questReward(); return `<h3>${tr('Bewohner')}</h3><p class="mut">${tr('{0} von 7 Drachenrunen. Jede stärkt alles um 8 %{1}.', G.runes(), G.runes() < 7 ? tr(', und mit allen sieben erwacht etwas in dir') : '')}</p>` + (Object.keys(S.npc).map(Number).filter(i => i <= S.max).map(i => { const n = X.st(i), q = X.task(i), P = resident(i); return `<div class="row"><img width="58" height="48" alt="" src="${pic(P.kind)}"><div class="g"><b>${P.name}</b><span class="mut">${!q ? tr('Alles erledigt') : n.on ? (n.have >= q.n ? tr('Wartet auf dich!') : X.taskText(i) + (q.n > 1 ? ` ${n.have}/${q.n}` : '')) : `${tr('Hat etwas für dich ({0})', area(i).name)}`}</span></div>${n.on ? `<button class="b sm ${S.track === i ? 'sun' : 'alt'}" data-act="track" data-arg="${i}">${tr('Zeigen')}</button>` : `<i></i>`}</div>` }).join('') || `<p class="mut">${tr('Du hast noch niemanden getroffen. Halte Ausschau nach einem Ausrufezeichen.')}</p>`) + `<h3>${tr('Aufträge')}</h3><p>${tr('Pro Auftrag gibt es {0}, {1} und Erfahrung. Jeder vierte bringt eine Drachenschuppe.', cost('glitter', r.glitter), cost('food', r.food))}</p>` + S.quests.map((q, i) => `<div class="row"><div class="g"><b>${G.questText(q)}</b>${bar(q.have / q.n)}</div>${q.have >= q.n ? `<button class="b sun" data-act="quest" data-arg="${i}">${tr('Abholen')}</button>` : `<span class="mut">${q.have}/${q.n}</span>`}</div>`).join('') + `<h3>${tr('Bisher erfüllt')}</h3><p>${tr('{0} Aufträge', S.questN)}</p>` }
    if (sub === 'foes') return foesPage()
    if (sub === 'story') return storyPage()
    if (sub === 'finds') return `<p>${tr('Fundstücke stärken alles um 4 %, doppelte um 1 % mehr. Eine volle Reihe gibt nochmals 20 %. Du findest sie an Glitzerstellen und auf Expeditionen.')}</p>` + FINDS.map((set, i) => { if (i > S.max && !set.some((_, j) => S.finds[i + '-' + j])) return `<h3>${i < 7 ? tr('Noch unentdecktes Gebiet') : tr('Wilde Gärten')}</h3><p class="mut">${tr('Hier warst du noch nicht.')}</p>`; return `<h3>${i < 7 ? AREAS[i].name : tr('Wilde Gärten')}</h3><div class="finds">${set.map((f, j) => { const n = S.finds[i + '-' + j]; return n ? `<button data-act="find" data-arg="${i}-${j}" aria-label="${f.name}">${f.icon}${n > 1 ? `<small>${n}</small>` : ''}</button>` : `<button class="un" data-act="find" data-arg="">?</button>` }).join('')}</div>` }).join('')
    if (sub === 'ach') return Object.entries(ACHIEV).map(([k, a]) => { const n = G.achNeed(k), v = S.stats[k]; return `<div class="row"><div class="g"><b>${a.name}</b>${bar(v / n)}<span class="mut">${tr('{0} von {1}', fmt(v), fmt(n))}</span></div>${v >= n ? `<button class="b sun" data-act="ach" data-arg="${k}">${cost('scales', G.achGain(k))}</button>` : `<span class="mut">${cost('scales', G.achGain(k))}</span>`}</div>` }).join('') + `<h3>${tr('Spielzeit')}</h3><p>${dur(S.stats.time)}</p>`
    return `<div class="row"><div class="g"><b>${tr('Geräusche')}</b></div><button class="b sm ${S.set.sound ? '' : 'no'}" data-act="opt" data-arg="sound">${S.set.sound ? tr('An') : tr('Aus')}</button></div><div class="row"><div class="g"><b>${tr('Musik')}</b></div><button class="b sm ${S.set.music ? '' : 'no'}" data-act="opt" data-arg="music">${S.set.music ? tr('An') : tr('Aus')}</button></div>${Takt.schnell || Takt.voll ? `<div class="row"><div class="g"><b>${tr('Besonders flüssig')}</b><span class="mut">${tr('120 statt 60 Bilder pro Sekunde, braucht mehr Akku')}</span></div><button class="b sm ${Takt.voll ? '' : 'no'}" data-act="fluessig">${Takt.voll ? tr('An') : tr('Aus')}</button></div>` : ''}${Full.can() ? `<div class="row"><div class="g"><b>${tr('Vollbild')}</b><span class="mut">${tr('Ohne Browserleisten')}</span></div><button class="b sm ${Full.on() ? '' : 'no'}" data-act="full">${Full.on() ? tr('An') : tr('Aus')}</button></div>` : ''}
      ${Full.app ? '' : `<h3>${tr('Als App')}</h3><p class="mut">${Full.canInstall() ? tr('Legt das Spiel mit eigenem Symbol auf deinen Startbildschirm. Es öffnet sich dann ohne Browserleisten.') : Full.ios ? tr('Tippe in Safari auf Teilen und dann auf «Zum Home-Bildschirm». Das Spiel öffnet sich dann ohne Browserleisten. Kopiere vorher unten den Code, denn die App beginnt mit eigenen Spielständen.') : tr('Tippe im Browser-Menü auf «Zum Startbildschirm hinzufügen». Das Spiel öffnet sich dann ohne Browserleisten.')}</p>${Full.canInstall() ? `<button class="b" data-act="install">${tr('Auf den Startbildschirm')}</button>` : ''}`}
      <h3>${tr('Sprache')}</h3><div class="pair"><button class="b${en ? ' alt' : ''}" data-act="lang" data-arg="de" lang="de">Deutsch</button><button class="b${en ? '' : ' alt'}" data-act="lang" data-arg="en" lang="en">English</button></div>
      <h3>${tr('Spielstände')}</h3><p class="mut">${tr('Du spielst auf Platz {0}. Auf dem Startbildschirm kannst du wechseln oder neu beginnen.', Slots.current())}</p><button class="b" data-act="home">${tr('Zum Startbildschirm')}</button>
      <h3>${tr('Name deiner Eidechse')}</h3><div class="pair"><input id="hname" maxlength="14" value="${esc(S.name)}"><button class="b" data-act="hname">${tr('Speichern')}</button></div>
      ${pc ? `<h3>${tr('Steuerung')}</h3><p class="mut">${KEYS}</p>` : ''}
      <h3>${tr('Spielstand sichern')}</h3><p class="mut">${tr('Das Spiel speichert automatisch, aber nur in diesem Browser. Mit dem Code ziehst du auf ein anderes Natel um. Laden ersetzt nur Platz {0}. Codes aus Version 2 gehen auch.', Slots.current())}</p><textarea id="code" placeholder="${tr('Code hier einfügen')}"></textarea><div class="pair"><button class="b" data-act="export">${tr('Code kopieren')}</button><button class="b alt" data-act="import">${tr('Code laden')}</button></div>`
  },
}
// ---------- Fähigkeiten: oben die fünf Knöpfe, darunter die Stärken in Gruppen ----------
const KURZ = { sprint: tr('Sprint'), zunge: tr('Zunge'), wirbel: tr('Wirbel'), ruf: tr('Ruf'), tarn: tr('Tarnen') }
const five = Object.keys(SKILLS).filter(k => SKILLS[k].act).sort((a, b) => SKILLS[a].lvl - SKILLS[b].lvl)
// Was alle verteilten Punkte zusammen bringen
const total = { biss: l => `+${l * 12} %`, konter: l => `+${l * 15} %`, leben: l => `+${l * 10} %`, panzer: l => `−${Math.round((1 - 0.96 ** l) * 100)} %`, nachwachs: l => `+${l * 15} %`, doppel: () => '2 ×', tempo: l => `+${l * 3} %`, waerme: l => `+${Math.min(65, l * 7)} %`, gourmet: l => `+${l * 10} %`, nase: l => `+${l * 12} %`, rausch: l => `+${dec(Math.round(l * 4) / 10)} s`, lehre: l => `+${l * 8} %`, bund: l => `+${l * 12} %`, vorbild: l => `+${l * 10} %`, brut: l => `+${l * 10} %`, pfad: l => `−${l * 8} %` }
function skillPage() {
  const { S } = G, plus = (id, l, k) => l >= k.max ? `<span class="full">${tr('Voll')}</span>` : `<button class="b sm plus${S.sp ? '' : ' no'}" data-act="learn" data-arg="${id}" aria-label="${tr('{0} verbessern', k.name)}">+1</button>`
  let sel = ui.skill && SKILLS[ui.skill] ? ui.skill : five.find(k => G.sk(k)) || five[0]; const K = SKILLS[sel], l = G.sk(sel), lock = S.lvl < K.lvl
  ui.grp ||= new Set(['kraft'])
  return `<div class="punkte${S.sp ? ' hat' : ''}"><b>${S.sp}</b><span>${S.sp ? (S.sp === 1 ? tr('Punkt zu verteilen') : tr('Punkte zu verteilen')) : tr('Nächster Punkt auf Stufe') + ' ' + (S.lvl + 1)}</span></div>
    <h3>${tr('Deine Knöpfe')}</h3><div class="sk5">${five.map(k => { const n = G.sk(k), lo = S.lvl < SKILLS[k].lvl; return `<button data-act="skill" data-arg="${k}" class="${k === sel ? 'on ' : ''}${lo ? 'lo ' : ''}${n ? 'own' : ''}" aria-pressed="${k === sel}"><i>${icon(k)}</i><b>${KURZ[k]}</b><small>${lo ? tr('ab St. {0}', SKILLS[k].lvl) : `<em>${[1, 2, 3, 4, 5].map(i => `<u class="${i <= n ? 'v' : ''}"></u>`).join('')}</em>`}</small></button>` }).join('')}</div>
    <div class="skd"><div class="skh"><div><b>${K.name}${l ? `<small>${tr('Stufe {0} von 5', l)}</small>` : ''}</b><span class="mut">${K.what.replace(/^[^:]*: /, '').replace(/^./, c => c.toUpperCase())}</span></div>${lock ? `<span class="full">${tr('Ab Stufe {0}', K.lvl)}</span>` : plus(sel, l, K)}</div>
      ${l ? `<p><b>${tr('Jetzt')}</b> ${actInfo(sel, l)}</p>` : ''}${l < K.max ? `<p class="mut"><b>${l ? tr('Danach') : tr('Stufe 1')}</b> ${actInfo(sel, l + 1)}</p>` : ''}
      <h4>${tr('Richtung')}</h4><div class="dirs">${DIRS[sel].map(d => `<button data-act="dir" data-arg="${d.id}" class="${G.dir(sel) === d.id ? 'on' : ''}${l ? '' : ' lo'}" aria-pressed="${G.dir(sel) === d.id}"><b>${d.name}</b><span>${d.what}</span></button>`).join('')}</div><p class="mut kl">${l ? tr('Du kannst jederzeit gratis wechseln. Nochmals antippen stellt auf normal.') : tr('Wählbar, sobald du den ersten Punkt hineinsteckst.')}</p></div>
    <h3>${tr('Deine Stärken')}</h3>${Object.entries(GROUPS).map(([g, o]) => { const n = o.l.reduce((a, k) => a + G.sk(k), 0), auf = ui.grp.has(g), own = o.l.filter(k => S.lvl >= SKILLS[k].lvl), zu = o.l.filter(k => S.lvl < SKILLS[k].lvl); return `<div class="grp g-${g}${auf ? ' auf' : ''}"><button data-act="grp" data-arg="${g}" aria-expanded="${auf}"><i>${icon(o.icon)}</i><b>${o.name}</b><small>${n === 1 ? tr('1 Punkt') : tr('{0} Punkte', n)}</small><svg class="i pf" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${auf ? own.map(k => { const q = SKILLS[k], n = G.sk(k); return `<div class="sr"><div><b>${q.name}</b><span class="mut">${q.what}</span></div><div class="ge"><b>${n ? total[k](n) : '–'}</b><small>${tr('Stufe {0}', n)}</small></div>${plus(k, n, q)}</div>` }).join('') + zu.map(k => `<p class="zu">${tr('{0}, ab Stufe {1}', SKILLS[k].name, SKILLS[k].lvl)}</p>`).join('') : ''}</div>` }).join('')}
    <button class="b alt wide respec${G.spent() ? '' : ' no'}" data-act="respec">${ui.sure === 'respec' ? tr('Wirklich alle Punkte zurückholen?') : tr('Punkte neu verteilen (gratis)')}</button>`
}
// ---------- Ausrüstung und Funde ----------
const fest = s => s.replace(/ %/g, '\u00a0%') // Zahl und Prozentzeichen bleiben zusammen
const propList = it => `<ul class="pr">${Loot.props(it).map(p => `<li>${fest(p)}</li>`).join('')}</ul>${it.x ? `<p class="leg">${fest(LEGS[it.x].what)}</p>` : ''}`
const wornOf = s => { const it = G.S.fund[s], g = G.S.worn[s]; return it ? { it } : g ? { g } : null }
const wornText = s => { const o = wornOf(s); return !o ? `<p class="mut">${tr('Hier trägst du noch nichts.')}</p>` : o.it ? `<b class="nm" style="--c:${TIER[o.it.t].dark}">${Loot.nameOf(o.it)}</b>${propList(o.it)}` : `<b class="nm">${GEAR[o.g].name}</b><p class="mut">${GEAR[o.g].what}</p>` }
const itemHead = it => `<img class="big" alt="" src="${itemPic(it, 168)}"><span class="tier" style="--c:${TIER[it.t].dark}">${TIER[it.t].name}</span><h2>${Loot.nameOf(it)}</h2><p class="mut">${SLOTS[it.s].name}</p>${propList(it)}`
const weg = (act, u) => `<div class="pair zwei"><button class="b" data-act="ok">${tr('Behalten')}</button><button class="b boss" data-act="${act}" data-arg="${u}">${tr('Zerlegen')}</button></div>`
function gearPage() {
  const { S } = G, sel = Loot.find(ui.item), bag = [...S.bag].sort((a, b) => b.t - a.t || Loot.score(b) - Loot.score(a)), n0 = bag.filter(i => !i.t).length
  return `<h3>${tr('Angelegt')}</h3>` + Object.entries(SLOTS).map(([s, o]) => { const c = wornOf(s); return `<div class="slotbox" style="--c:${c?.it ? TIER[c.it.t].col : 'var(--lichen2)'}"><div class="sh"><img width="66" height="66" alt="" src="${portrait(HERO, 'hero', c?.it ? wearing({}, { [s]: c.it }) : wearing({ [s]: c?.g }), 66)}"><div class="g"><small>${o.name}</small>${wornText(s)}</div>${c ? `<button class="b sm alt" data-act="${c.it ? 'doff' : 'gear'}" data-arg="${c.it ? s : c.g}">${tr('Ablegen')}</button>` : ''}</div>
      <div class="pol"><div><b>${tr('Politur {0}', S.slot[s])}</b><span class="mut">${tr('{0} %', '+10')} ${o.what}</span></div><div class="pair">${buy('polish', s, 'glitter', G.slotCost(s))}<button class="b alt sm" data-act="polishMax" data-arg="${s}">${tr('Max')}</button></div></div></div>` }).join('') +
    `<h3>${tr('Beutel')} <small class="cnt">${Loot.filled()}/${Loot.BAG}${bag.length > Loot.filled() ? ' ' + tr('und {0} legendäre', bag.length - Loot.filled()) : ''}</small></h3>${bag.length > Loot.filled() ? `<p class="mut">${tr('Legendäre brauchen keinen Platz und werden nie von selbst zerlegt.')}</p>` : ''}${bag.length ? `<div class="bag">${bag.map(it => `<button data-act="item" data-arg="${it.u}" class="t${it.t} s-${it.s}${sel === it ? ' sel' : ''}${it.neu ? ' neu1' : ''}" style="--c:${TIER[it.t].col}" aria-label="${Loot.nameOf(it)}, ${TIER[it.t].name}"><img alt="" src="${itemPic(it, 120)}">${Loot.score(it) > Loot.score(S.fund[it.s]) + 0.15 ? '<u></u>' : ''}</button>`).join('')}</div>` : `<p class="mut">${tr('Gegner lassen manchmal etwas fallen. Mit Krone oder im tiefen Bau lohnt es sich am meisten.')}</p>`}` +
    (sel ? `<div class="itd" style="--c:${TIER[sel.t].col}"><span class="tier" style="--c:${TIER[sel.t].dark}">${TIER[sel.t].name}</span><b class="nm" style="--c:${TIER[sel.t].dark}">${Loot.nameOf(sel)}</b>${propList(sel)}<div class="cmp"><small>${tr('Du trägst gerade')}</small>${wornText(sel.s)}</div><div class="pair"><button class="b sun" data-act="wear" data-arg="${sel.u}">${tr('Anlegen')}</button><button class="b alt" data-act="scrap" data-arg="${sel.u}">${tr('Zerlegen')} ${cost('scales', Loot.SCRAP[sel.t])}</button></div></div>` : '') +
    (n0 > 1 ? `<button class="b alt wide respec" data-act="scrapAll">${tr('Alle {0} gewöhnlichen zerlegen', n0)} ${cost('scales', n0)}</button>` : '') +
    `<h3>${tr('Vom Händler')}</h3>` + Object.entries(SLOTS).map(([s, o]) => `<details class="hd"${ui.shop === s ? ' open' : ''} data-shop="${s}"><summary>${o.name}<small>${Object.keys(GEAR).filter(g => GEAR[g].slot === s && S.owned.includes(g)).length}/${Object.values(GEAR).filter(g => g.slot === s).length}</small></summary>` + Object.entries(GEAR).filter(([, g]) => g.slot === s).map(([id, g]) => { const own = S.owned.includes(id), worn = S.worn[s] === id, lock = g.area > S.max; if (lock) return `<div class="row"><div class="g"><b>${g.name}</b><span class="mut">${tr('Beim Händler ab: {0}', g.area < 7 ? area(g.area).name : tr('nach der Drachenruine'))}</span></div><i></i></div>`; return `<div class="row"><img width="62" height="62" alt="" src="${portrait(HERO, 'hero', wearing({ [s]: id }), 62)}"><div class="g"><b>${g.name}</b><span class="mut">${g.what}</span></div>${own ? `<button class="b sm ${worn ? 'sun' : 'alt'}" data-act="gear" data-arg="${id}">${worn ? tr('Ablegen') : tr('Anziehen')}</button>` : buy('gear', id, 'glitter', G.gearCost(id))}</div>` }).join('') + '</details>').join('')
}
// Seltene Funde zeigen sich gross, sobald es ruhig ist
function lootCard() {
  const w = W.w; if (!Beute.queue.length || paused() || w.fight || w.ring || w.bau || Foes.engaged().length || w.wipe > 0.2) return
  const it = Loot.find(Beute.queue.shift().u); if (!it) return; delete it.neu; if (it.t > 1) sfx('fund')
  modal(`<div class="fund t${it.t}" style="--c:${TIER[it.t].col}">${itemHead(it)}</div><div class="cmp"><small>${tr('Du trägst gerade')}</small>${wornText(it.s)}</div><div class="pair zwei"><button class="b sun" data-act="wear1" data-arg="${it.u}">${tr('Anlegen')}</button><button class="b alt" data-act="ok">${tr('Einpacken')}</button></div>`, null)
}
// ---------- Geschichte ----------
function storyPage() {
  const S = G.S, B = S.bau, list = Object.entries(Story.FRIENDS).map(([k, F]) => {
    const l = G.friend(k), all = Story.SCENES.filter(s => s.who === k && !s.end), done = all.filter(s => Story.seenScene(s.id)), nx = Story.open(k) || all.find(s => !Story.seenScene(s.id)), ready = l && Story.open(k), n = nx?.n?.()
    return `<div class="fr${l ? '' : ' un'}"><img width="84" height="84" alt="" src="${lizPic(l || { fix: k, r: 1, seed: 1, tail: F.tail }, 84)}"><div><b>${l ? F.name : tr('Noch unbekannt')}</b><div class="fp">${all.map(s => `<i class="${Story.seenScene(s.id) ? 'v' : ''}"></i>`).join('')}</div>${l ? `<span class="mut">${F.who}</span>` : ''}${ready ? `<button class="b sun sm" data-act="scene" data-arg="${nx.id}">${tr('Reden')}</button>` : nx ? `<span class="nx">${nx.hint}${n ? ` <b>${Math.min(...n)}/${n[1]}</b>` : ''}</span>` : `<span class="nx">${tr('Alles erzählt.')}</span>`}${done.length ? `<div class="alt5">${done.map((s, i) => `<button data-act="scene" data-arg="${s.id}" aria-label="${tr('Gespräch {0} nochmals lesen', i + 1)}">${i + 1}</button>`).join('')}<small>${tr('nochmals lesen')}</small></div>` : ''}</div></div>` }).join('')
  const end = ['o1', 'o2'].map(Story.byId), e = end.find(s => !Story.seenScene(s.id))
  return `<p>${tr('Unter dem Garten wird es kalt, und immer mehr Eidechsen kommen nicht mehr zurück. Finde heraus, warum.')}</p><p class="mut">${B.best ? tr('Tiefster Gang: Tiefe {0}. Gänge bisher: {1}.', B.best, B.runs) : tr('Der tiefe Bau liegt links unter deiner Heimritze, offen ab Stufe 8.')}</p>${list}
    <div class="fr${Story.seenScene('o1') ? '' : ' un'}"><img width="84" height="84" alt="" src="${olmPic()}"><div><b>${Story.seenScene('o1') ? tr('Der Olm') : tr('Was wohnt ganz unten?')}</b><span class="nx">${e ? e.hint : tr('Der Garten ist wieder warm. Alles gelingt 10 % besser.')}</span>${end.some(s => Story.seenScene(s.id)) ? `<div class="alt5">${end.filter(s => Story.seenScene(s.id)).map((s, i) => `<button data-act="scene" data-arg="${s.id}">${i + 1}</button>`).join('')}<small>${tr('nochmals lesen')}</small></div>` : ''}</div></div>`
}
let olmUrl; const olmPic = () => { if (olmUrl) return olmUrl; const cv = canvas(300, 300), c = cv.getContext('2d'); Bau.olm(c, { x: 142, y: 150 }, 1.05); return (olmUrl = cv.toDataURL()) }
// Szene: Sprechblasen unten im Bild, weiter mit Antippen
let sc = null
const face = k => k === 'olm' ? olmPic() : k === 'erz' ? '' : k === 'miro' ? lizPic({ fix: 'miro', r: 1, seed: 1 }, 120) : lizPic({ fix: k, r: 1, seed: 1, tail: G.friend(k)?.tail ?? Story.FRIENDS[k].tail }, 120)
W.on.scene = (l, cb) => { sc = { l, i: 0, cb, at: 0 }; ui.scene = 1; W.w.joy = null; sfx('call'); showLine() }
function showLine() { const [k, t] = sc.l[sc.i], el = $('#szene'), f = face(k); sc.at = performance.now(); el.hidden = false; document.body.classList.add('szene'); el.innerHTML = `<div class="sz${f ? '' : ' erz'}">${f ? `<img alt="" src="${f}">` : ''}<div>${f ? `<b>${Story.NAME[k]}</b>` : ''}<p>${t}</p></div><footer><button data-sz="skip">${tr('Überspringen')}</button><span>${sc.l.map((_, i) => `<i class="${i <= sc.i ? 'v' : ''}"></i>`).join('')}</span><button class="b sun sm" data-sz="go">${sc.i < sc.l.length - 1 ? tr('Weiter') : tr('Schliessen')}</button></footer></div>` }
export function sceneTap(skip) { if (!sc || performance.now() - sc.at < 220) return; sfx('tap'); if (!skip && ++sc.i < sc.l.length) return showLine(); const cb = sc.cb; sc = null; ui.scene = 0; $('#szene').hidden = true; document.body.classList.remove('szene'); cb?.(); slow = 0; if (ui.tab) render() }
// ---------- Der tiefe Bau ----------
function bauDoor() {
  const S = G.S.bau, f = Bau.fit(), d = ui.depth = Math.max(1, Math.min(Bau.MAX, ui.depth || S.wahl || f)), k = (n, t) => `<button data-act="depth" data-arg="${n}" class="${n < 0 ? d > 1 ? '' : 'no' : d < Bau.MAX ? '' : 'no'}" aria-label="${t}">${n < 0 ? '−' : '+'}${Math.abs(n) * 3}</button>`
  return `<h2>${tr('Der tiefe Bau')}</h2><p>${tr('Wie stark sollen die Gegner sein? Mit jeder Tiefe steigen sie um drei Stufen. Nach jedem Raum kannst du mit der Beute heim.')}</p><div class="tiefe"><div><b>${tr('Gegner Stufe {0}', Bau.lvOf(d))}</b><small>${tr('Tiefe {0}', d)}, ${Bau.how(d)}</small></div><nav>${k(-10, tr('Viel leichter'))}${k(-1, tr('Leichter'))}${k(1, tr('Schwerer'))}${k(10, tr('Viel schwerer'))}</nav></div><button class="b alt wide${d === f ? ' no' : ''}" data-act="depth" data-arg="${f - d}">${tr('Passt zu dir: Stufe {0}', Bau.lvOf(f))}</button><p class="mut">${S.best ? tr('Dein Rekord: Tiefe {0}', S.best) + '. ' : ''}${tr('Wirst du besiegt, verlierst du nur die Hälfte der Beute aus diesem Gang.')}</p><button class="b wide sun" data-act="bau">${tr('Hinein!')}</button>`
}
const voll = r => r.voll ? `<p class="mut">${tr('Der Beutel ist voll. Schwächste Stücke zerlegt: {0} (+{1} Schuppen)', r.voll, r.sc)}</p>` : ''
W.on.bauEnd = r => { sfx(r.ko ? 'no' : 'win'); modal(`<h2>${r.ko ? tr('Aus dem Bau gekrochen') : tr('Heil wieder oben!')}</h2><p>${tr('Du kamst bis Tiefe {0}, Raum {1}, und hast {2} Gegner besiegt.', r.d, r.n, r.kills)}</p>${loot({ glitter: r.glitter, scales: r.scales })}${r.items.length ? `<div class="bag kl">${r.items.map(it => `<div style="--c:${TIER[it.t].col}" class="t${it.t} s-${it.s}"><img alt="" src="${itemPic(it, 120)}"></div>`).join('')}</div>` : ''}${r.ko ? `<p class="mut">${r.lost ? tr('Die Hälfte des Glitzers und {0} schwächere Funde blieben unten liegen.', r.lost) : tr('Die Hälfte des Glitzers blieb unten liegen.')}</p>` : ''}${voll(r)}`, tr('Gut')) }
export function bauRescue() { const q = Bau.rescue(); if (!q) return; const v = Beute.keepAll(q.items); modal(`<h2>${tr('Dein Gang im Bau')}</h2><p>${tr('Das Spiel wurde mitten im Bau geschlossen. Die Beute bis zum letzten geschafften Raum ist gerettet.')}</p>${loot({ glitter: q.glit, scales: q.scales })}${q.items.length ? `<p>${tr('Funde: {0}', q.items.length)}</p>` : ''}${voll(v)}`, tr('Glück gehabt')) }
// Einmaliger Hinweis, wenn der Bau aufgeht
export function hints() {
  const S = G.S, w = W.w; if (paused() || w.fight || w.ring || w.bau || W.here().cave1 || Foes.engaged().length) return
  if (!S.seen.bau && Bau.open()) { S.seen.bau = 1; w.mark = Bau.entrance(); modal(`<h2>${tr('Es rumpelt unter der Mauer')}</h2><p>${tr('Links unter deiner Heimritze ist ein Gang aufgebrochen. Kalte Luft zieht heraus, und irgendwo klappert ein Topf.')}</p><p class="mut">${tr('Im tiefen Bau findest du Horden von Krabblern, seltene Funde und neue Freunde.')}</p>`, tr('Das schaue ich mir an')) }
}
function detail() {
  const l = G.S.liz.find(x => x.id === ui.detail); if (!l) { ui.detail = null; return V.volk('nest') }
  const away = G.busy(l.id), inP = G.S.party.includes(l.id), g = G.emigrateGain(l)
  return `<button class="b alt" data-act="back">${tr('Zurück')}</button><div style="text-align:center"><img alt="" width="180" height="180" src="${lizPic(l, 180)}"><p><b style="color:${RARITY[l.r].color};font:800 19px var(--disp)">${RARITY[l.r].name}</b><br>${TRAITS[l.trait].name}: ${TRAITS[l.trait].what}<br><span class="mut">${tr('Erfahrung {0} von 20, arbeitet ×{1}', G.lizLvl(l), fmt(RARITY[l.r].mul * (1 + G.lizLvl(l) * 0.05)))}</span></p></div>
    <div class="pair"><input id="lname" maxlength="14" value="${esc(l.name)}" aria-label="${tr('Name')}"><button class="b" data-act="lname">${tr('Umbenennen')}</button></div>
    ${G.partySlots() && !G.away(l.id) ? `<h3>${tr('Begleiter')}</h3><p>${ROLES[roleOf(l)].name}: ${ROLES[roleOf(l)].act} ${ROLES[roleOf(l)].what}.</p><button class="b ${inP ? 'alt' : 'sun'}" data-act="${inP ? 'leave' : 'join'}" data-arg="${l.id}">${inP ? tr('Zuhause bleiben lassen') : tr('Mitnehmen')}</button>` : ''}
    <h3>${tr('Beruf')}</h3>${away ? `<p class="mut">${inP ? tr('Gerade mit dir unterwegs.') : tr('Gerade beschäftigt (Expedition oder Brut).')}</p>` : ''}${Object.entries(JOBS).map(([j, o]) => row(o.icon, o.name, o.what, l.job === j ? `<span class="mut">${tr('Aktuell')}</span>` : `<button class="b sm${away ? ' no' : ''}" data-act="job" data-arg="${j}">${tr('Wählen')}</button>`)).join('')}
    <h3>${tr('Auswandern lassen')}</h3><p>${g ? tr('{0} gründet anderswo ein Zuhause, macht einen Platz frei und schenkt dir {1}.', esc(l.name), cost('scales', g)) : tr('{0} gründet anderswo ein Zuhause und macht einen Platz frei (gewöhnliche Eidechsen bringen keine Schuppen).', esc(l.name))}</p><button class="b boss${away || G.S.liz.length < 2 ? ' no' : ''}" data-act="emi">${ui.sure === l.id ? tr('Wirklich verabschieden?') : tr('Auswandern lassen')}</button>`
}

// ---------- Begleiter ----------
const stufe = l => { const v = G.palLv(l), q = G.bondPart(l) * 100; return `<div class="plv"><b>${tr('Stufe {0} von 5', v)}</b><div>${[1, 2, 3, 4, 5].map(i => `<i style="--w:${i <= v ? 100 : i === v + 1 ? q : 0}%"></i>`).join('')}</div></div>` }
let partyKey = ''
function partyHud() {
  const L = Party.list, el = $('#party'), k = L.map(p => p.id + p.l.seed + p.l.trait).join(); el.hidden = W.w.look > 0
  const now = performance.now(), q = $('#pad'); if (now > (ui.padT || 0)) { ui.padT = now + 400; const pw = q.offsetWidth, ph = q.offsetHeight; if (W.w.pad?.w !== pw || W.w.pad?.h !== ph) { W.w.pad = { w: pw, h: ph }; document.body.style.setProperty('--padw', pw + 'px') } }
  if (k !== partyKey) { partyKey = k; el.innerHTML = L.map((p, i) => { const r = ROLES[roleOf(p.l)]; return `<button data-pal="${i}" aria-label="${esc(p.l.name)}: ${r.act}"><img alt="" src="${lizPic(p.l, 54)}"><em>${icon(r.icon)}</em><u><i></i></u></button>` }).join('') }
  L.forEach((p, i) => { const b = el.children[i]; if (!b) return; const cd = Party.cdOf(p); b.style.setProperty('--p', cd / Party.cdMax(p) * 100 + '%'); b.classList.toggle('cd', cd > 0); b.classList.toggle('down', !!p.down); b.querySelector('i').style.width = p.hp / p.max * 100 + '%' })
}
// Beide Plätze belegt: Wer bleibt dafür zuhause?
const swapBtns = l => Party.list.map(p => `<button class="tausch" data-act="tausch" data-arg="${l.id}:${p.id}"><img alt="" src="${lizPic(p.l, 60)}"><span><b>${esc(G.nameOf(p.l))}</b><small>${ROLES[roleOf(p.l)].name}, ${tr('Stufe {0}', G.palLv(p.l))}</small></span></button>`).join('')
const swap = l => modal(`<img class="big" alt="" src="${lizPic(l, 150)}"><h2>${tr('{0} kommt mit', esc(G.nameOf(l)))}</h2><p>${tr('Wer bleibt dafür zuhause?')}</p>${swapBtns(l)}`, tr('Doch nicht'))
W.on.friend = l => modal(`<img class="big" alt="" src="${lizPic(l, 150)}"><h2>${tr('{0} gehört jetzt zu dir!', l.name)}</h2><p>${Party.list.length ? tr('Alle Begleiterplätze sind belegt. Soll jemand anderes nach Hause gehen, damit {0} gleich mitkommt?', l.name) : tr('{0} wartet zuhause auf dich.', l.name)}</p>${swapBtns(l)}<p class="mut">${tr('Freunde brauchen keinen Platz im Volk. Tauschen kannst du immer unter Volk, Begleiter.')}</p>`, tr('{0} geht nach Hause', l.name))
function partyPage(card, sorted) {
  const S = G.S, n = G.partySlots(); if (!n) return `<p>${tr('Noch ziehst du allein durch die Mauer. Aber hör gut hin: Vielleicht ruft bald jemand um Hilfe.')}</p>`
  const now = Party.list.map(p => { const l = p.l, c = l.c, r = ROLES[roleOf(l)]; return `<div class="pal"><div class="ph"><img alt="" src="${lizPic(l, 104)}"><div><b>${esc(G.nameOf(l))}</b><span class="mut">${l.fix ? tr('Freund aus der Geschichte') : RARITY[l.r].name}<br>${r.name}, ${TRAITS[l.trait].name}</span>${stufe(l)}</div></div>
    <p><b>${r.act}</b>${tr(': {0}. Pause {1} s.', r.what, Math.round(Party.cdMax(p)))}</p><dl><dt>${tr('Leben')}</dt><dd>${fmt(p.hp)} / ${fmt(p.max)}</dd><dt>${tr('Bisskraft')}</dt><dd>${fmt(G.compBite(l))}</dd><dt>${tr('Fürchtet')}</dt><dd>${c.fear ? FOES[c.fear].name + ` ${tr('({0}/4 besiegt)', c.beat[c.fear] || 0)}` : tr('nichts mehr!')}</dd><dt>${tr('Lieblingsessen')}</dt><dd>${PREY[c.fav].name}</dd></dl>
    ${Party.wishText(l) ? `<p class="wunsch"><b>${tr('Wunsch')}</b> ${Party.wishText(l)}</p>` : ''}${Party.hasMoment(l) || (l.fix && Story.open(l.fix)) ? `<p class="wunsch">${tr('{0} möchte dir etwas erzählen. Bleibt kurz zusammen stehen und tipp auf «Reden».', esc(l.name))}</p>` : ''}
    ${c.log.length ? `<details${ui.log === l.id ? ' open' : ''}><summary>${tr('Tagebuch')}</summary>${c.log.map(e => `<p>${quote(esc(e.t.replace(/Unser Band ist gewachsen\. \d von 5 Herzen\./, tr('Zusammen werden wir immer besser.'))))}<br><small class="mut">${new Date(e.d).toLocaleDateString(en ? 'en-GB' : 'de-CH', { day: 'numeric', month: 'long' })}</small></p>`).join('')}</details>` : ''}<button class="b alt sm" data-act="leave" data-arg="${l.id}">${tr('Zuhause bleiben lassen')}</button></div>` }).join('')
  const rest = sorted.filter(l => !S.party.includes(l.id) && !G.away(l.id)), voll = S.party.length >= n, frei = rest.filter(l => l.fix), volk = rest.filter(l => !l.fix)
  const reihe = L => `<div class="lz">${L.map(l => card(l, 'join').replace(/<small>.*?<\/small>/, `<small>${ROLES[roleOf(l)].name}<br>${tr('Stufe {0}', G.palLv(l))}</small>`)).join('')}</div>`
  return now + (voll && n < 2 ? `<p class="mut">${tr('Ein zweiter Platz wird frei, sobald du Stufe 10 erreichst oder Frau Amsel besiegst.')}</p>` : '') + `<h3>${voll ? tr('Tauschen') : tr('Wer kommt mit?')}</h3>${rest.length ? `<p>${voll ? tr('Tippe an, wer mitkommen soll. Dann wählst du, wer dafür zuhause bleibt.') : tr('Tippe eine Eidechse an. Je mehr ihr zusammen erlebt, desto höher steigt ihre Stufe, von 1 bis 5. Jede Stufe gibt 12 % mehr Leben und Biss.')}</p>${frei.length ? `<h4 class="fh">${tr('Deine Freunde')}</h4><p class="mut fe">${tr('Du triffst sie in der Geschichte. Sie arbeiten nicht im Volk und brauchen keinen Platz. Je besser deine beste Eidechse, desto stärker werden auch sie.')}</p>${reihe(frei)}` : ''}${volk.length ? `<h4 class="fh">${tr('Dein Volk')}</h4><p class="mut fe">${tr('Geschlüpft oder gezüchtet. Sie sammeln Futter und Glitzer, auch wenn sie dich begleiten. Die seltensten sind die stärksten Begleiter.')}</p>` + reihe(volk) : ''}` : `<p class="mut">${tr('Gerade ist niemand frei. Neue Eidechsen schlüpfen aus Eiern.')}</p>`}`
}
// ---------- Steckbriefe ----------
const foePics = {}
function foePic(k, s = 74, champ = 0) {
  const id = k + s + champ; if (foePics[id]) return foePics[id]; const F = FOES[k], q = 2.5, cv = canvas(s * q, s * q), c = cv.getContext('2d'); c.scale(q, q); const z = s / (k === 'klappe' ? 100 : F.snake ? 96 : 40 + F.r * 2.1); c.translate(s / 2, s / 2); c.scale(z, z)
  const e = { k0: k, F, x: F.snake ? 14 : -4, y: F.snake ? -18 : 0, a: F.snake ? -0.5 : -0.55, k: 1, r: F.r, col: F.c, st: 'fight', z: 0, hurt: 0, alpha: 1, champ }
  if (F.snake) { let x = e.x, y = e.y, a = 2.65; e.trail = []; for (let i = 0; i < (k === 'schlange' ? 24 : k === 'skolo' ? 13 : 19); i++) { e.trail.push({ x, y }); a += i < 4 ? -0.1 : i < 12 ? -0.33 : 0.36; const g = k === 'natter' ? 6.4 : 8; x += Math.cos(a) * g; y += Math.sin(a) * g } }
  if (k === 'rivale') return (foePics[id] = portrait({ ...look(champ ? 4 : 1, 10), base: champ ? '#c8472c' : '#a4502f', dark: '#3c1a12', eye: '#ffd34a' }, 'riv' + champ, champ ? { hat: 'krone', claw: '#ffe2a0' } : { claw: '#ffe2a0' }, s)); drawFoe(c, e, 1); return (foePics[id] = cv.toDataURL())
}
const MOVE = { lunge: tr('Stoss'), triple: tr('Dreifachstoss'), charge: tr('Ansturm'), sting: tr('Giftstich'), pounce: tr('Sprung'), dive: tr('Sturzflug'), slam: tr('Bodenstampfer'), tail: tr('Schwanzhieb'), snap: tr('Zuschnappen'), swipe: tr('Scherenhieb'), breath: tr('Feueratem'), tongue: tr('Zungenschuss'), web: tr('Netze'), spit: tr('Geschosse') }
function foesPage() {
  const S = G.S; return `<p>${tr('{0} Gegner besiegt, davon {1} mit Krone. Bei 10, 50 und 200 Siegen gegen eine Art triffst du sie 6 % härter.', fmt(S.stats.foes), S.stats.elites)}</p><h3>${tr('Anführer')}</h3><div class="champs">${Array.from({ length: Math.max(S.max + 1, 1) }, (_, i) => { const C = champ(i), n = S.tro[i]; return `<div class="${n ? 'won' : ''}"><img alt="" src="${foePic(C.k, 74, 1)}"><b>${C.name}</b><small>${tr('{0}, Stufe {1}{2}', area(i).name, Math.max(1, G.topLv(i) - (i ? 1 : 2) + (n || 0) * 2), n ? `<br>${tr('{0}-mal besiegt', n)}` : '')}</small></div>` }).join('')}</div><h3>${tr('Arten')}</h3>` + Object.entries(FOES).map(([k, F]) => { const n = S.kills[k] || 0, m = G.mastery(k), nx = [10, 50, 200][m]; return n ? `<div class="row"><img width="66" height="66" alt="" src="${foePic(k)}"><div class="g"><b>${F.name}</b><span class="mut">${F.tip}<br>${tr('Angriffe: {0}', F.moves.map(x => MOVE[x]).join(', '))}</span>${nx ? bar(n / nx) : ''}<span class="mut">${tr('{0}{1} besiegt{2}', n, nx ? ` ${tr('von {0}', nx)}` : '', m ? `${tr(', +{0} % Schaden', m * 6)}` : '')}</span></div></div>` : `<div class="row un"><img width="66" height="66" alt="" src="${foePic(k)}"><div class="g"><b>${tr('Noch unbekannt')}</b><span class="mut">${tr('Besiege einen, um mehr zu erfahren')}</span></div></div>` }).join('')
}

// ---------- Dialoge ----------
const queue = []
export function modal(html, btn = tr('Weiter'), cb) { queue.push({ html, btn, cb }); if (!ui.modal) nextModal() }
let mcb
function nextModal() { const m = queue.shift(); ui.modal = !!m; ui.modalAt = performance.now(); $('#modal').hidden = !m; if (!m) return; mcb = m.cb; $('#card').innerHTML = m.html + (m.btn === null ? '' : `<button class="b wide" data-act="ok">${m.btn}</button>`); $('#card').scrollTop = 0 }
const loot = r => `<div class="loot">${['food', 'glitter', 'scales'].filter(k => r[k] >= 0.1).map(k => '+' + cost(k, r[k])).join(`<br>`)}</div>`
const KEYS = tr('Laufen: WASD, Pfeiltasten oder mit der Maus ziehen. Schleichen: dazu Shift. Fähigkeiten: 1 bis 6. Begleiter: Q und E. Reden und betreten: Leertaste. Menü schliessen: Esc.')
export function introArea(i) { const A = area(i); if (G.S.seen['a' + i]) return; G.S.seen['a' + i] = 1; modal(`<img class="big" alt="" src="${heroPic(168)}"><h2>${A.name}</h2><p>${A.intro}</p><p class="mut">${pc && i === 0 ? KEYS : A.tip}</p>`, tr('Los geht’s')) }
export function born(list) { sfx('hatch'); W.syncPals(); if (ui.tab && !ui.modal) { const l = list[list.length - 1]; toast(list.length > 1 ? `${tr('{0} Eidechsen sind geschlüpft!', list.length)}` : `${tr('{0} ist geschlüpft: {1}', l.name, RARITY[l.r].name)}`, 'good'); if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) render(); return }
  for (const l of list.slice(0, 3)) modal(`<img class="big" alt="" src="${lizPic(l, 168)}"><h2>${tr('{0} ist geschlüpft!', esc(l.name))}</h2><p><b style="color:${RARITY[l.r].color}">${RARITY[l.r].name}</b>, ${TRAITS[l.trait].name}<br>${tr('Beruf: {0}', JOBS[l.job].name)}</p>`, tr('Willkommen!')); if (ui.tab) render() }
export function away(r) { const n = r.born.length; modal(`<img class="big" alt="" src="${heroPic(168)}"><h2>${tr('Schön, bist du zurück!')}</h2><p>${r.sec > r.work + 60 ? tr('Du warst {0} weg. Dein Volk hat {1} lang weitergearbeitet:', dur(r.sec), dur(r.work)) : tr('Du warst {0} weg. Dein Volk hat weitergearbeitet:', dur(r.sec))}</p>${loot(r)}${r.sec > r.work + 60 ? `<p class="mut">${tr('Mit einer grösseren Vorratskammer arbeiten sie länger.')}</p>` : ''}`, tr('Einsammeln')); if (n) born(r.born) }
W.on.toast = toast
// Direkt auf einen Bewohner oder Bau getippt. Der Nachklick des Fingers soll das neue Fenster nicht treffen
W.on.use = () => { ghost = -1; setTimeout(() => { if (ghost === -1) ghost = null }, 300); G.S.seen.tippen = (G.S.seen.tippen || 0) + 1; context() }
W.on.level = () => { slow = 0 }
W.on.find = f => { sfx('win'); modal(`<div class="fi">${f.icon}</div><h2>${f.name}</h2><p>${f.isNew ? tr('Neues Fundstück! Alles wird 4 % stärker.') : tr('Hast du schon, verstärkt den Bonus um 1 %.')}</p>`) }
W.on.win = (F, r) => {
  sfx('level'); const i = F.i, next = Land.dirTo(i, i + 1) >= 0
  modal(`<img class="big" alt="" src="${heroPic(168)}"><h2>${tr('{0} besiegt!', F.def.name)}</h2><p>${r.first ? area(i).win : tr('Immer noch die Stärkste weit und breit.')}</p>${loot(r)}<p>${tr('+{0} Erfahrung', fmt(r.xp))}</p>${r.first ? `<p>${tr('Der Weg ist frei:')} <b>${area(i + 1).name}</b><br><span class="mut">${tr('{0} Dein ganzes Volk leistet 80 % mehr.', next ? tr('Lauf einfach durch die offene Hecke.') : tr('Zu Fuss oder durch den Tunnel.'))}</span></p>` : ''}`, r.first ? tr('Los geht’s') : tr('Super'))
}
W.on.modal = modal
W.on.rescued = l => { sfx('level'); modal(`<img class="big" alt="" src="${lizPic(l, 168)}"><h2>${tr('{0} ist gerettet!', esc(l.name))}</h2><p>${tr('«Puh! Ich dachte schon, das war’s. Weisst du was? Ich komme mit. Zu zweit traut sich niemand mehr an uns heran!»')}</p><p class="mut">${tr('{0} kämpft jetzt an deiner Seite. Der Knopf mit dem Eidechsenbild löst den Sprungbiss aus. Er betäubt den Gegner.', esc(l.name))}</p>`, tr('Gemeinsam los!')); slow = 0 }
W.on.champ = (e, r) => { sfx('level'); modal(`<img class="big" alt="" src="${foePic(e.k0, 168, 1)}"><h2>${tr('{0} besiegt!', e.name)}</h2>${loot({ glitter: r.glitter, scales: r.scales })}<p>${r.first ? tr('Eine Trophäe für deine Ritze: Bisskraft für immer +4 %.') : tr('Schon wieder! Beim nächsten Mal ist der Gegner stärker.')}</p>`, tr('Weiter so!')) }
W.on.ringEnd = (q, ko) => modal(`<h2>${ko ? tr('Aus dem Ring gefegt') : tr('Genug gekämpft')}</h2><p>${tr('Geschafft: {0} {1}. Dein Rekord ist Runde {2}.', q.n - q.from, q.n - q.from === 1 ? tr('Runde') : tr('Runden'), G.S.stats.ring)}</p>${loot({ glitter: q.got, scales: q.sc })}`, tr('Gut'))
W.on.enter = i => { const p = $('#place'); p.textContent = area(i).name; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); introArea(i) }
const pics = {}, pic = k => pics[k] ||= npcPic(k)
W.on.lose = F => { const p = G.D.bite * G.D.bossMul / G.rec(F.i); modal(`<h2>${tr('Knapp entwischt')}</h2><p>${tr('{0} hat noch {1} % Kraft. {2}', F.def.name, Math.ceil(F.hp / F.max * 100), p < 0.8 ? tr('Mit mehr Kraft geht es leichter: Gegner besiegen, Stufen sammeln, Krallen polieren, Kräftiger Biss lernen.') : tr('Weich zuerst den roten Flächen aus und beiss erst zu, wenn der Boss müde ist.'))}</p><p class="mut">${tr('Du hast nichts verloren und kannst es jederzeit nochmals versuchen.')}</p>`) }
function travel(i) { close(); W.load(i); sfx('dash'); W.on.enter(i) }
function mapReady(top, mx) {
  const cv = $('#map'), box = $('#mapbox'); Map.draw(cv, ui.sel ?? G.S.area); const [x, y] = Map.originOf(ui.sel ?? G.S.area)
  box.scrollLeft = top || mx === undefined ? x - box.clientWidth / 2 + 56 : mx; if (top) box.scrollTop = y - 60; else box.scrollTop = ui.mapY || 0
  box.onscroll = () => { ui.mapY = box.scrollTop }; ui.mapY = box.scrollTop
  cv.onclick = e => { const r = cv.getBoundingClientRect(), i = Map.hit(e.clientX - r.left, e.clientY - r.top); if (i < 0) return; ui.sel = i; sfx('tap'); render() }
}
// ---------- Reden, Bauen, Schlüpfen: der Knopf in der Welt ----------
function context() {
  const N = W.w.near; if (!N || paused() || W.w.fight) return
  if (N.k === 'found') { const ok = G.growNest(N.arg); sfx(ok ? 'buy' : 'no'); if (ok) { const h = W.w.hero; W.burst(h.x, h.y - 40, '#ffe27a', 26, 200); W.w.shake = 5; W.syncPals(); toast(tr('Ein neues Nest! Von hier kommst du durch Tunnel überallhin.'), 'good') } else toast(tr('Dafür fehlt dir noch Glitzer')); slow = 0; return }
  if (N.k === 'board') return open('album', 'foes')
  if (N.k === 'ring') { const best = G.S.stats.ring, late = Math.floor((best - 1) / 5) * 5 + 1; return modal(`<h2>${tr('Kampfring')}</h2><p>${tr('Runde um Runde kommen stärkere Gegner, und dein Volk schaut zu. Jede fünfte Runde trägt einer eine Krone, jede zehnte kommt ein Ringmeister.')}</p><p>${best ? `${tr('Dein Rekord: Runde {0}. Neue Runden bringen am meisten.', best)}` : tr('Verlieren kannst du nichts.')}</p>${late > 1 ? `<button class="b wide sun" data-act="ring" data-arg="${late}">${tr('Ab Runde {0} (Gegner Stufe {1})', late, G.ringLv(late))}</button>` : ''}<button class="b wide ${late > 1 ? 'alt' : 'sun'}" data-act="ring" data-arg="1">${tr('Ab Runde 1')}</button>`, tr('Lieber nicht')) }
  if (N.k === 'bau') return modal(bauDoor(), tr('Lieber nicht'))
  if (N.k === 'szene') return Story.play(N.arg)
  if (N.k === 'tiefer' || N.k === 'heim') { const go = () => { if (N.k === 'heim') Bau.end(0); else { sfx('dash'); Bau.next() } }, B = W.w.bau; return Story.pending(B) ? Story.play(B.guest.s, go) : go() }
  if (N.k === 'pal') { const p = Party.list.find(p => p.id === N.arg); if (!p) return; const r = Party.talk(p); if (r.special) sfx(r.gift || r.nick ? 'level' : 'call'); return modal(`<img class="big" alt="" src="${lizPic(p.l, 168)}"><h2>${esc(G.nameOf(p.l))}</h2>${stufe(p.l)}<p>${quote(r.txt)}</p>${r.gift ? `<div class="loot">+${cost('scales', r.gift)}</div>` : ''}${r.wish ? `<p class="mut">${tr('Der Wunsch steht jetzt unter Volk, Begleiter.')}</p>` : ''}${r.fresh ? `<p class="mut">${tr('Das Gespräch zählt für die nächste Stufe.')}</p>` : ''}`, tr('Schön')) }
  if (N.k === 'nest') return open('karte', 'areas')
  if (N.k === 'npc') return talk(N.arg)
  if (N.k === 'cave') return X.enterCave(N.arg)
  if (N.k === 'exit') return X.leaveCave()
  if (N.k === 'guard') fight()
}
function fight() { W.startFight(); if (!G.S.seen.boss1) { G.S.seen.boss1 = 1; modal(`<h2>${area(G.S.area).boss.name}</h2><p>${tr('Weich den roten Flächen aus. Nach jedem Angriff ist der Boss kurz müde und sieht Sternchen: Dann renn zu seinem Kopf, deine Eidechse beisst von selbst.')}</p>`, tr('Kämpfen!')) } }
function talk(i) {
  const P = resident(i), face = `<img class="talk" alt="" src="${pic(P.kind)}"><h2>${P.name}</h2>`; sfx('call')
  const msg = X.active().find(j => { const q = X.task(j); return q?.type === 'talk' && q.to === i && !X.st(j).have })
  if (msg !== undefined) { const say = X.task(msg).say; X.ev('talk', i); return modal(`${face}<p>${quote(say)}</p><p class="mut">${tr('Erzähl das {0}.', resident(msg).name)}</p>`) }
  const q = X.task(i), n = X.st(i); if (!q) return modal(`${face}<p>${quote(P.idle)}</p>`, tr('Tschüss'))
  const get = r => `<div class="loot">${['food', 'glitter', 'scales'].map(k => '+' + cost(k, r[k])).join(`<br>`)}</div>`
  if (!n.on) return modal(`${face}<p>${quote(q.ask)}</p>${get(X.reward(i))}`, tr('Mach ich!'), () => { X.accept(i); slow = 0; if (X.st(i).have >= q.n) toast(tr('Das hast du schon erledigt. Sprich nochmals mit') + ' ' + P.name + '!', 'good'); else if ((G.S.seen.pfeil = (G.S.seen.pfeil || 0) + 1) < 3) toast(tr('Der grüne Pfeil zeigt dir den Weg'), 'good') })
  if (n.have < q.n) return modal(`${face}<p>${tr('«Wie läuft es?»')}</p><p>${X.taskText(i)}${q.n > 1 ? `${tr(': {0} von {1}', n.have, q.n)}` : ''}</p>`, tr('Bin dran'))
  const r = X.finish(i); sfx('win'); buildActs()
  modal(`${face}<p>${quote(q.done)}</p>${get(r)}${r.rune ? `<p><b>${tr('Drachenrune erhalten!')}</b> ${tr('Alles wird 8 % stärker. Du hast {0} von 7.', G.runes())}</p>` : X.task(i) ? `<p class="mut">${tr('{0} hat noch mehr auf dem Herzen.', P.name)}</p>` : ''}`, tr('Danke!'), () => { if (r.rune && G.runes() === 7) modal(`<img class="big" alt="" src="${portrait({ ...HERO, base: '#e0643c', dark: '#5a1531', throat: '#ffb84a', glow: '#ffb03c' }, 'drache', { hat: 'hoerner', back: 'schwingen' }, 168)}"><h2>${tr('Der Drache erwacht!')}</h2><p>${tr('Alle sieben Runen glühen. Du kannst dich jetzt mit dem Flammenknopf für 14 Sekunden in einen Drachen verwandeln: unverwundbar, schnell und mit Feueratem.')}</p>`, tr('Rooaar!')) })
}
// Einmalige Begrüssung für Spielstände aus der Zeit vor der offenen Welt
export function news(played) {
  const N = whatsNew(played); if (N.length) modal(`<h2>${tr('Was ist neu')}</h2><ul class="neu">${N.map(t => `<li>${t}</li>`).join('')}</ul>`, tr('Weiterspielen'))
  G.S.seen.offen = 1; if (G.S.seen.v2) return; const old = G.S.stats.prey > 30; G.S.seen.v2 = 1; if (old) return modal(`<img class="big" alt="" src="${heroPic(168)}"><h2>${tr('Willkommen in Version 2!')}</h2><p>${tr('Gegner haben jetzt Stufen, du hast Leben, und bis zu zwei Eidechsen begleiten dich: Such sie dir unter «Volk» aus.')}</p><p>${tr('Zuhause wartet der Kampfring, und in jedem Gebiet versteckt sich ein Anführer.')}</p>`, tr('Auf geht’s!')); if (0) modal(`<img class="big" alt="" src="${heroPic(168)}"><h2>${tr('Der Garten ist offen!')}</h2><p>${tr('Alle Gebiete hängen jetzt zusammen, lauf einfach los. Zuhause steht dein Dorf: Geh zu einem Bau, um ihn zu vergrössern.')}</p><p>${tr('Such Bewohner mit einem Ausrufezeichen, Höhlen, Schätze und Aussichtspunkte. Dein Fortschritt ist noch da, und in jedem freien Gebiet wartet schon ein Nest.')}</p>`, tr('Entdecken!')) }

// ---------- Aktionen ----------
// Eindeutige Zeichen statt Zahlen: Aktionen geben auch echte Mengen zurück (z. B. 3 Schuppen)
const TAP = Symbol('nur Tippton'), STILL = Symbol('Anzeige nicht erneuern')
const done = () => { mcb = null; ui.modal = false; nextModal() }
const ACT = {
  samm: a => { ui.samm = a; return TAP }, skill: a => { ui.skill = a; return TAP }, grp: a => { ui.grp.has(a) ? ui.grp.delete(a) : ui.grp.add(a); return TAP }, dir: a => { const id = five.find(k => DIRS[k].some(d => d.id === a)), r = G.setDir(id, a); if (!r) toast(tr('Steck zuerst einen Punkt in diesen Knopf')); return r ? TAP : 0 },
  respec: () => { if (!G.spent()) return false; if (ui.sure !== 'respec') { ui.sure = 'respec'; return TAP } ui.sure = 0; const r = G.respec(); buildActs(); toast(tr('Alle Punkte sind wieder frei'), 'good'); return r },
  item: a => { ui.item = ui.item === +a ? 0 : +a; const it = Loot.find(+a); if (it) delete it.neu; return TAP }, wear: a => { const r = Loot.wear(+a); ui.item = 0; refreshHero(); return r }, doff: a => { const r = Loot.doff(a); refreshHero(); return r },
  scrap: a => { const it = Loot.find(+a); if (!it) return false; modal(`<div class="fund t${it.t}" style="--c:${TIER[it.t].col}">${itemHead(it)}</div><h2 class="frage">${tr('Wirklich zerlegen?')}</h2><p>${tr('Der Gegenstand ist dann für immer weg. Du bekommst dafür {0}.', cost('scales', Loot.SCRAP[it.t]))}</p>${weg('scrap1', it.u)}`, null); return STILL },
  scrapAll: () => { const L = G.S.bag.filter(i => !i.t); if (!L.length) return false; modal(`<h2>${tr('Wirklich alle {0} zerlegen?', L.length)}</h2><div class="bag klein">${L.map(it => `<span class="s-${it.s}" style="--c:${TIER[it.t].col}"><img alt="${Loot.nameOf(it)}" src="${itemPic(it, 120)}"></span>`).join('')}</div><p>${tr('Die Gegenstände sind dann für immer weg. Du bekommst dafür {0}.', cost('scales', L.length))}</p>${weg('scrapAll1', '')}`, null); return STILL },
  scrap1: a => { if (performance.now() - ui.modalAt < 350) return STILL; const n = Loot.scrap(+a); ui.item = 0; done(); if (n) toast(tr('+{0} Schuppen', n), 'gold'); return n }, scrapAll1: () => { if (performance.now() - ui.modalAt < 350) return STILL; const n = Loot.scrapAll(); ui.item = 0; done(); if (n) toast(tr('+{0} Schuppen', n), 'gold'); return n },
  wear1: a => { Loot.wear(+a); refreshHero(); sfx('buy'); done(); return STILL },
  depth: a => { ui.depth = Math.max(1, Math.min(Bau.MAX, ui.depth + +a)); $('#card').innerHTML = bauDoor() + `<button class="b wide" data-act="ok">${tr('Lieber nicht')}</button>`; return STILL }, bau: () => { const d = ui.depth; ui.depth = 0; done(); sfx('call'); Bau.start(d); return STILL }, leave1: () => { done(); Bau.end(1); return STILL },
  scene: a => { Story.play(a, () => { if (ui.tab) render() }); return STILL },
  learn: a => G.learn(a) && (SKILLS[a].act && buildActs(), 1), polish: G.polish, polishMax: a => { let n = 0; while (n < 100 && G.polish(a)) n++; return n }, heir: G.inherit, build: G.build, egg: () => G.buyEgg(),
  gear: a => { const r = G.buyGear(a); refreshHero(); return r }, train: a => G.D.n[a] > 0 && G.train(a), trainMax: a => G.D.n[a] > 0 && G.train(a, 100),
  detail: a => { ui.detail = +a; ui.sure = 0; render(1); return TAP }, back: () => { ui.detail = null; return TAP },
  job: a => { const l = G.S.liz.find(x => x.id === ui.detail); if (!l || G.busy(l.id)) return false; l.job = a; G.derive(); W.syncPals(); return 1 },
  lname: () => { const l = G.S.liz.find(x => x.id === ui.detail), v = $('#lname').value.trim(); if (!l || !v) return false; l.name = v; return 1 }, hname: () => { const v = $('#hname').value.trim(); if (!v) return false; G.S.name = v; toast(tr('Gespeichert'), 'good'); return 1 },
  emi: () => { if (G.S.liz.length < 2 || G.busy(ui.detail)) return false; if (ui.sure !== ui.detail) { ui.sure = ui.detail; return TAP } const r = G.emigrate(ui.detail); if (r) { ui.detail = null; W.syncPals() } return r },
  freund: () => { ui.sub.volk = 'party'; render(1); return STILL },
  tausch: a => { if (performance.now() - ui.modalAt < 350) return STILL; const [i, o] = a.split(':').map(Number); G.leaveParty(o); const r = G.join(i); W.syncPals(); done(); const l = G.liz(i); if (r) { sfx('level'); toast(tr('{0} kommt mit dir!', G.nameOf(l)), 'good') } if (ui.tab) render(); return STILL },
  join: a => { const l = G.liz(+a); if (l && !G.busy(l.id) && G.S.party.length >= G.partySlots() && Party.list.length) { swap(l); return STILL } const r = G.join(+a); if (r) W.syncPals(); else toast(G.S.party.length >= G.partySlots() ? tr('Alle Plätze sind belegt') : tr('Diese Eidechse ist gerade beschäftigt')); return r }, leave: a => { const r = G.leaveParty(+a); if (r) W.syncPals(); return r }, home: () => { ui.home(); return STILL },
  ring: a => { mcb = null; ui.modal = false; nextModal(); Foes.enterRing(+a); return STILL },
  pick: a => { a = +a; if (G.busy(a)) { toast(tr('Diese Eidechse ist gerade beschäftigt')); return TAP } if (ui.pickA === a) { ui.pickA = ui.pickB; ui.pickB = null } else if (ui.pickB === a) ui.pickB = null; else if (!ui.pickA) ui.pickA = a; else ui.pickB = a; return TAP },
  breed: () => { const f = i => G.S.liz.find(l => l.id === i), r = G.breed(f(ui.pickA), f(ui.pickB)); if (r) { ui.pickA = ui.pickB = null; toast(tr('Das Ei liegt im Nest'), 'good') } return r },
  trip: a => { const r = G.startTrip(+a); if (r) W.syncPals(); return r }, tripClaim: a => { const r = G.claimTrip(+a); if (r) modal(`<h2>${tr('Die Späher sind zurück!')}</h2>${loot(r)}${r.finds.map(f => `<div class="fi">${f.icon}</div><p>${f.name}${f.isNew ? ' ' + tr('(neu!)') : ''}</p>`).join('')}`, tr('Danke!')); return r },
  go: a => { travel(+a); return STILL }, way: a => { a = +a; if (a !== G.S.area || W.here().cave1) W.load(a); W.w.mark = { ...Land.guardPos(a), to: a }; close(); return STILL }, nest: a => { const r = G.growNest(+a); if (r) W.syncPals(); return r }, track: a => { G.S.track = +a; close(); toast(tr('Der grüne Pfeil zeigt dir den Weg'), 'good'); return STILL }, fight: a => { a = +a; if (a !== G.S.area || W.here().cave1) W.load(a); close(); fight(); return 1 },
  quest: a => { const r = G.claimQuest(+a); if (r) toast(`${tr('+{0} Glitzer{1}', fmt(r.glitter), r.scales ? ' ' + tr('und 1 Schuppe') : '')}`, 'gold'); return r }, ach: a => { const g = G.claimAch(a); if (g) toast(`${tr('+{0} Schuppen', g)}`, 'gold'); return g },
  find: a => { if (!a) toast(tr('Noch nicht gefunden')); else { const [i, j] = a.split('-'); toast(FINDS[i][j].name) } return TAP },
  full: () => { Full.toggle(); return TAP }, install: () => { Full.install().then(() => render()); return STILL },
  fluessig: () => { Takt.toggle(); return TAP },
  opt: a => { G.S.set[a] = !G.S.set[a]; return 1 },
  lang: a => { if (a !== lang) setLang(a); return STILL },
  export: () => { const c = 'V3.' + btoa(unescape(encodeURIComponent(JSON.stringify(G.S)))); $('#code').value = c; $('#code').select(); navigator.clipboard?.writeText(c).then(() => toast(tr('Code kopiert'), 'good'), () => toast(tr('Code markiert, bitte selbst kopieren'))); return STILL },
  import: () => { try { const s = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim().replace(/^V3\./, ''))))); if (s.v !== 1 || !s.stats || !Array.isArray(s.liz)) throw 0; s.last = Date.now(); ui.importing = true; localStorage.setItem(Slots.key(Slots.current()) + '-vorher', JSON.stringify(G.S)); Slots.put(Slots.current(), s); location.reload(); return STILL } catch { toast(tr('Dieser Code ist unvollständig oder ungültig'), 'bad'); return STILL } },
  ok: () => { if (performance.now() - ui.modalAt < 250) return STILL; const f = mcb; mcb = null; ui.modal = false; f?.(); if (!ui.modal) nextModal(); return STILL },
}
let ghost = null
// Tasten am PC. Liefert true, wenn die Taste etwas ausgelöst hat
export function hotkey(e) {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return false
  const k = e.key.toLowerCase(), go = k === ' ' || k === 'enter'; if (go && document.activeElement?.matches('button:focus-visible')) return false
  if (ui.scene) { if (go || k === 'escape') { sceneTap(k === 'escape'); return true } return false }
  if (ui.modal) { if (go || k === 'escape') { $(go ? '#card .b' : '#card [data-act=ok]')?.click(); return true } return false }
  if (ui.tab) { if (k === 'escape') { close(); sfx('tap'); return true } return false }
  if (go) { context(); return true }
  const b = /^[1-9]$/.test(k) ? $('#acts').children[k - 1] : k === 'q' || k === 'e' ? $('#party').children[k === 'q' ? 0 : 1] : null
  b?.click(); return !!b
}
function click(ev) {
  if (ghost !== null && ev.detail !== 0) return
  unlock(); if (ui.scene) return sceneTap(!!ev.target.closest('[data-sz=skip]'))
  const t = ev.target.closest('button'); if (!t) { const q = ev.target.closest('.hd'); if (q) ui.shop = q.open ? null : q.dataset.shop; return }
  if (pc && ev.detail) t.blur() // sonst würde die Leertaste den zuletzt geklickten Knopf nochmals drücken
  if (t.id === 'close') { close(); return sfx('tap') }
  if (t.id === 'frisch') { sfx('tap'); return ui.home() }
  if (t.id === 'zahn') { sfx('tap'); if (inSet()) return open(...(ui.vor || ['album'])); ui.vor = [ui.tab, ui.sub[ui.tab]]; return open('album', 'set') }
  if (t.id === 'flee') { if (W.w.ring) return Foes.leaveRing(0); if (W.w.bau) { if (W.w.bau.st === 'exit') return Bau.end(0); return modal(`<h2>${tr('Mitten im Raum gehen?')}</h2><p>${tr('Dann bleibt die Hälfte der Beute aus diesem Gang unten liegen. Nach einem geschafften Raum nimmst du alles mit.')}</p><button class="b wide boss" data-act="leave1">${tr('Trotzdem gehen')}</button>`, tr('Weiterkämpfen')) } const b = W.w.fight; if (b && b.st !== 'dead') W.endFight(); return }
  if (t.id === 'quest') { if (unfold(t)) return; sfx('tap'); return open('album', 'quests') }
  if (t.id === 'goal' && unfold(t)) return
  if (t.id === 'goal') { const g = t.dataset.goal; if (g === 'claim') { if (G.claimGoal()) sfx('win') } else if (/^q\d/.test(g)) { if (ACT.quest(g[1])) sfx('win') } else if (g) open(g, GOALS[G.S.goal]?.sub || SUBS[g]?.[0][0]); slow = 0; return }
  if (t.dataset.pal) { if (ev.detail === 0 && !paused()) Party.command(+t.dataset.pal); return }
  if (t.dataset.cast) { if (ev.detail === 0 && !paused()) W.cast(t.dataset.cast); return } // nur Tastatur
  if (t.dataset.tab) { sfx('tap'); return ui.tab === t.dataset.tab && !inSet() ? close() : open(t.dataset.tab) }
  if (t.dataset.sub) { ui.sub[ui.tab] = t.dataset.sub; ui.detail = null; sfx('tap'); return render(1) }
  const a = t.dataset.act; if (!a) return
  const r = ACT[a](t.dataset.arg)
  if (r === STILL) return sfx('tap')
  sfx(r === TAP ? 'tap' : r ? 'buy' : 'no'); slow = 0; if (r) render()
}
