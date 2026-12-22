// Anzeige, Menüs und alle Knöpfe
import * as G from './state.js'
import * as W from './world.js'
import * as X from './explore.js'
import * as Map from './map.js'
import * as Land from './land.js'
import { npcPic } from './village.js'
import { RARITY, SKILLS, GEAR, SLOTS, BUILD, HEIR, TRIPS, FINDS, ACHIEV, TRAITS, JOBS, GOALS, AREAS, area, PREY, ENEMY, resident } from './data.js'
import { HERO, look, portrait, wearing } from './lizard.js'
import { sfx, unlock } from './audio.js'
const $ = s => document.querySelector(s), { fmt, dur } = G
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
const P = {
  food: '<path d="M12 7c4 0 6 3 6 7s-3 7-6 7-6-3-6-7 2-7 6-7z" fill="#a9d66a"/><path d="M12 9v12M6.5 13h11" stroke="#3c5c23" stroke-width="1.5"/><circle cx="12" cy="6" r="3.2" fill="#6e9b3c"/><path d="M4 9l3 2M20 9l-3 2M3 16h3M21 16h-3" stroke="#a9d66a" stroke-width="1.8" stroke-linecap="round"/>',
  glitter: '<path d="M12 1.500l2.8 7.7 7.7 2.8-7.7 2.800L12 22.500l-2.8-7.700L1.5 12l7.7-2.800z" fill="#ff9be0"/><path d="M12 7l1.4 3.600L17 12l-3.6 1.400L12 17l-1.4-3.600L7 12l3.6-1.400z" fill="#fff"/>',
  scales: '<path d="M12 2c6 3 8 7 8 11 0 5-4 8-8 9-4-1-8-4-8-9 0-4 2-8 8-11z" fill="#e0643c"/><path d="M12 6c3 2 4.5 4.5 4.5 7.500S14.5 18 12 19" fill="none" stroke="#ffd08a" stroke-width="2" stroke-linecap="round"/>',
  sun: '<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.2 4.200L7 7M17 17l2.8 2.800M4.2 19.800L7 17M17 7l2.8-2.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  drop: '<path d="M12 2c5 6 7 9 7 13a7 7 0 01-14 0c0-4 2-7 7-13z" fill="#7fd3ea"/>',
  moon: '<path d="M20 14A9 9 0 1110 3a7 7 0 0010 11z" fill="#cdd9ff"/>',
  liz: '<path d="M15 3c3 0 5 2 4 4.500S14 10 13 13s-1 8-9 8c5-2 4-5 4.5-8S10 3 15 3z" fill="currentColor"/><path d="M12 9L7 7M9 14l-5-1M14 12l4 3M11 17l4 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  nest: '<ellipse cx="8" cy="13" rx="4" ry="5.5" fill="currentColor"/><ellipse cx="16" cy="13" rx="4" ry="5.5" fill="currentColor"/><path d="M2 17c3 5 17 5 20 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
  build: '<path d="M2 5h9v6H2zM13 5h9v6h-9zM2 13h5v6H2zM9 13h8v6H9zM19 13h3v6h-3z" fill="currentColor"/>',
  map: '<path d="M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M8 3v15M16 6v15" stroke="currentColor" stroke-width="2"/>',
  book: '<path d="M4 3h13a3 3 0 013 3v15H7a3 3 0 01-3-3z" fill="currentColor"/><path d="M8 8h8M8 12h5" stroke="#14211d" stroke-width="2" stroke-linecap="round"/>',
  x: '<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  sprint: '<path d="M13 2L5 14h6l-2 8 10-13h-7z" fill="#e2962a"/>',
  zunge: '<path d="M3 20C8 20 9 12 13 10l3-1M16 9l5-5M16 9l6 1" stroke="#d8365c" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  tarn: '<path d="M3 20C2 9 9 3 21 3c0 12-6 19-15 17z" fill="#4c9a3b"/><path d="M3 21L15 9" stroke="#25531c" stroke-width="2"/>',
  ruf: '<path d="M4 9v6h4l7 5V4L8 9z" fill="#2d6f8f"/><path d="M18 8c2 2 2 6 0 8M20.5 5c4 4 4 10 0 14" stroke="#2d6f8f" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  drache: '<path d="M12 1c1 5 7 7 7 14a7 7 0 01-14 0c0-3 2-4 2-7 2 1 3 2 3 4 2-3 3-6 2-11z" fill="#ff6a2a"/><path d="M12 13c1 2 3 3 3 5a3 3 0 01-6 0c0-2 2-3 3-5z" fill="#ffd257"/>',
  bite: '<path d="M3 5h18l-2 7-3-4-2.5 5L12 8l-1.5 5L8 8l-3 4z" fill="currentColor"/><path d="M4 20l2.5-6L9 18l3-4 3 4 2.5-4L20 20z" fill="currentColor"/>',
}
export const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`
const cost = (cur, n) => `${icon(cur)} ${fmt(Math.ceil(n))}`
// Knopf mit Preis: Farbe wird laufend nachgeführt
const buy = (act, arg, cur, n, label = '', off = false) => `<button class="b${off || G.S[cur] < n ? ' no' : ''}" data-act="${act}" data-arg="${arg}" ${off ? '' : `data-cost="${cur}:${n}"`}>${label ? label + '<br>' : ''}${cost(cur, n)}</button>`

export const ui = { tab: null, sub: {}, modal: false, detail: null, pickA: null }
export const paused = () => !!ui.tab || ui.modal
const TABS = { held: ['Held', 'liz'], volk: ['Volk', 'nest'], bauen: ['Bauen', 'build'], karte: ['Karte', 'map'], album: ['Album', 'book'] }
const SUBS = { held: [['skill', 'Fähigkeiten'], ['gear', 'Ausrüstung'], ['heir', 'Drachenerbe']], volk: [['nest', 'Nest'], ['jobs', 'Ausbildung'], ['breed', 'Kreuzen']], karte: [['areas', 'Garten'], ['trips', 'Expeditionen']], album: [['quests', 'Aufträge'], ['finds', 'Funde'], ['ach', 'Erfolge'], ['set', 'Optionen']] }
const can = {
  skill: () => G.S.sp > 0 && G.S.lvl < 60 || G.S.sp > 2, gear: () => Object.keys(GEAR).some(g => !G.S.owned.includes(g) && GEAR[g].area <= G.S.max && G.S.glitter >= G.gearCost(g)) || Object.keys(SLOTS).some(s => G.S.glitter >= G.slotCost(s)),
  heir: () => Object.keys(HEIR).some(h => G.hr(h) < (HEIR[h].max ?? 1e9) && G.S.scales >= G.heirCost(h)), nest: () => G.room() > 0 && G.S.food >= G.eggCost(), jobs: () => Object.keys(JOBS).some(j => G.D.n[j] && G.S.food >= G.trainCost(j)), breed: () => false,
  bau: () => Object.keys(BUILD).some(b => G.bl(b) < (BUILD[b].max ?? 1e9) && G.S.glitter >= G.buildCost(b)), areas: () => bossReady(), trips: () => G.S.trips.some(t => t.left <= 0) || (G.S.max > 0 && G.S.trips.length < G.tripSlots() && G.freeScouts().length > 0),
  quests: () => G.S.quests.some(q => q.have >= q.n), finds: () => false, ach: () => Object.keys(ACHIEV).some(k => G.S.stats[k] >= G.achNeed(k)), set: () => false,
}
const bossReady = () => G.D.bite * G.D.bossMul >= G.rec(G.S.max)
const heroPic = s => portrait(HERO, 'hero', wearing(G.S.worn), s)
const lizPic = (l, s = 78) => portrait(look(l.r, l.seed), l.r + '_' + l.seed, {}, s)

// ---------- HUD ----------
export function initUi() {
  $('#nav').innerHTML = Object.entries(TABS).map(([k, [n, i]]) => `<button data-tab="${k}">${icon(i)}${n}</button>`).join('')
  $('#close').innerHTML = icon('x'); $('#res').innerHTML = ['food', 'glitter', 'scales'].map(k => `<div id="r_${k}">${icon(k)} <span></span><small></small></div>`).join('')
  document.addEventListener('click', click)
  // Löst beim Aufsetzen aus. Das Loslassen meldet der Browser danach als Klick auf das, was inzwischen dort steht:
  // Dieser Nachklick würde das eben geöffnete Fenster gleich wieder schliessen, darum wird er verschluckt.
  $('#ctx').addEventListener('pointerdown', e => { e.preventDefault(); unlock(); ghost = e.pointerId; context() })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerId === ghost) setTimeout(() => { ghost = null }, 250) })
  // Browser melden beim zweiten Finger keinen Klick, darum lösen Fähigkeiten direkt beim Aufsetzen aus
  $('#acts').addEventListener('pointerdown', e => { const t = e.target.closest('[data-cast]'); if (!t) return; e.preventDefault(); unlock(); if (!paused() && !W.cast(t.dataset.cast)) sfx('no') })
  refreshHero(); buildActs()
}
export function refreshHero() { $('#meImg').src = heroPic(56) }
export function buildActs() { const own = ['sprint', 'zunge', 'tarn', 'ruf'].filter(k => G.sk(k)); if (G.runes() >= 7) own.push('drache'); $('#acts').innerHTML = own.map(k => `<button data-cast="${k}" aria-label="${SKILLS[k]?.name || 'Drachengestalt'}">${icon(k)}</button>`).join('') }
const set = (el, v) => { if (el.textContent !== v) el.textContent = v }
let slow = 0
export function hud(dt) {
  const { S, D } = G, w = W.w, hot = w.A.feat.includes('hot')
  for (const k of ['food', 'glitter', 'scales']) set($('#r_' + k + ' span'), fmt(S[k]))
  set($('#r_food small'), '+' + fmt(D.foodPs) + '/s'); set($('#r_glitter small'), '+' + fmt(D.glitPs) + '/s'); set($('#r_scales small'), 'Schuppen'); set($('#meLvl'), String(S.lvl))
  $('#xp i').style.width = S.xp / G.xpNeed(S.lvl) * 100 + '%'
  const hi = $('#heat i'); hi.style.height = w.heat + '%'; hi.style.background = hot ? (w.heat > 70 ? '#ff5a38' : '#ffb03c') : w.heat < 25 ? '#6fb7ea' : '#ffc93c'
  const ic = hot ? 'drop' : W.isNight() ? 'moon' : 'sun'; if ($('#heatIcon').dataset.i !== ic) { $('#heatIcon').dataset.i = ic; $('#heatIcon').innerHTML = icon(ic) }
  const F = w.fight; $('#heat').hidden = !!F; $('#nav').hidden = !!F; document.body.classList.toggle('fight', !!F); $('#flee').hidden = !F || paused(); $('#boss').hidden = !F
  if (F) { set($('#boss b'), F.def.name + (F.st === 'tired' ? ' ist müde: zubeissen!' : '')); $('#boss i').style.width = F.hp / F.max * 100 + '%' }
  const c = $('#combo'); c.hidden = w.combo < 3; if (w.combo >= 3 && c.dataset.n !== '' + w.combo) { c.dataset.n = w.combo; c.innerHTML = w.combo + '×<small>+' + Math.round(Math.min(40, w.combo) * D.comboVal * 100) + ' %</small>' }
  const b = []; if (w.sun > 0) b.push(`<span class="s">Sonnenkraft ×2, ${Math.ceil(w.sun)} s</span>`); if (w.slow && !F) b.push(`<span>${hot ? 'Zu heiss, such Wasser' : 'Zu kalt, such Sonne'}</span>`); if (w.hidden) b.push('<span>Versteckt</span>'); if (w.ruf > 0) b.push(`<span class="s">Dein Volk jagt mit, ${Math.ceil(w.ruf)} s</span>`); if (w.drag > 0) b.push(`<span class="s">Drachengestalt, ${Math.ceil(w.drag)} s</span>`); if (w.tarn > 0) b.push(`<span>Getarnt, ${Math.ceil(w.tarn)} s</span>`); if (w.tails < D.tails && !F) b.push(`<span>Schwanz wächst, ${Math.ceil((D.tails - w.tails) * D.regrow)} s</span>`); if (F) { if (w.pals.length) b.push(`<span>Dein Volk hilft: +${Math.round(W.packPower() / 2.6 * 100)} % Schaden</span>`); b.push(`<span>Noch ${Math.floor(w.tails) + 1} Treffer übrig</span>`) }
  const bs = b.join(''); if ($('#buffs').dataset.h !== bs) { $('#buffs').dataset.h = bs; $('#buffs').innerHTML = bs }
  for (const a of $('#acts').children) { const k = a.dataset.cast, p = w.cd[k] > 0 ? w.cd[k] / w['cdm_' + k] * 100 : 0; a.style.setProperty('--p', p + '%'); a.classList.toggle('cd', p > 0) }
  // Knopf für das, was gerade in Reichweite ist
  const N = !F && !paused() && w.look <= 0 ? w.near : null, X1 = $('#ctx'), key = N ? `${N.k}${N.arg ?? ''}${N.label}${N.sub || ''}${N.cur ? fmt(N.cost) : ''}` : ''
  if (X1.dataset.h !== key) { X1.dataset.h = key; X1.hidden = !N; if (N) X1.innerHTML = `<b>${N.label}</b>${N.cur ? `<em>${cost(N.cur, N.cost)}</em>` : ''}${N.sub ? `<small>${N.sub}</small>` : ''}` }
  if (N) X1.classList.toggle('no', !!N.cur && S[N.cur] < N.cost)
  if ((slow -= dt) > 0) return; slow = 0.4
  goalBar(); $('#goal').hidden = !!F || w.look > 0
  const dot = { held: can.skill() || can.gear() || can.heir(), volk: can.nest() || can.jobs(), bauen: can.bau(), karte: can.areas() || can.trips(), album: can.quests() || can.ach() }
  for (const n of $('#nav').children) { n.classList.toggle('dot', dot[n.dataset.tab] && ui.tab !== n.dataset.tab); n.classList.toggle('on', ui.tab === n.dataset.tab) }
  if (ui.tab) { document.querySelectorAll('[data-cost]').forEach(e => { const [k, v] = e.dataset.cost.split(':'); e.classList.toggle('no', S[k] < +v) }); document.querySelectorAll('[data-live]').forEach(e => { const v = live(e.dataset.live); if (v === null) render(); else set(e, v) }); document.querySelectorAll('#subtabs button').forEach(e => e.classList.toggle('dot', !!can[e.dataset.sub]?.())) }
}
function live(k) { const [t, i] = k.split(':'), o = t === 'egg' ? G.S.eggs[i] : G.S.trips[i]; return !o || o.left <= 0 ? (t === 'trip' && o ? null : null) : dur(o.left) }
function goalBar() {
  const { S } = G, g = GOALS[S.goal], el = $('#goal'); let h, ok = false, tab = ''
  if (g) { const v = Math.min(g.n, S.stats[g.stat]); ok = v >= g.n; tab = g.tab || ''; h = ok ? `Geschafft! Antippen für ${['food', 'glitter', 'scales'].filter(k => g[k]).map(k => cost(k, g[k])).join(' ')}` : `<span>${g.t}</span>${g.n > 1 ? `<em>${v}/${g.n}</em>` : ''}` }
  else { const qi = S.quests.findIndex(q => q.have >= q.n), B = area(S.max).boss; if (qi >= 0) { ok = true; h = `Auftrag erfüllt: ${G.questText(S.quests[qi])}`; tab = 'q' + qi } else if (X.active().length) { const L = X.active(), i = L.includes(S.track) ? S.track : L[0], q = X.task(i), n = X.st(i); tab = 'album'; h = n.have >= q.n ? `<span>${resident(i).name} wartet auf dich (${area(i).name})</span>` : `<span>${X.taskText(i)}</span>${q.n > 1 ? `<em>${n.have}/${q.n}</em>` : ''}` } else { tab = 'karte'; const p = Math.min(100, Math.floor(G.D.bite * G.D.bossMul / G.rec(S.max) * 100)); h = p >= 100 ? `<span>Du bist bereit für ${B.name}! Folge dem roten Pfeil.</span>` : `<span>Werde stärker für ${B.name}</span><em>${p} %</em>` } }
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h } el.dataset.goal = ok ? (g ? 'claim' : tab) : tab; el.classList.toggle('done', ok)
}
export function toast(t, cls = '') { const d = document.createElement('div'); d.className = cls; d.textContent = t; const T = $('#toasts'); while (T.children.length > (ui.tab ? 0 : 1)) T.firstChild.remove(); T.append(d); setTimeout(() => d.remove(), ui.tab ? 2000 : 3600) }

// ---------- Fenster ----------
export function open(t, sub) { if (W.w.fight) return; if (ui.tab !== t) ui.scroll = 0; ui.tab = t; ui.detail = null; ui.pickA = null; if (t === 'karte') ui.sel = G.S.area; if (sub) ui.sub[t] = sub; ui.sub[t] ||= SUBS[t]?.[0][0]; $('#sheet').hidden = false; document.body.classList.add('menu'); $('#toasts').replaceChildren(); render(1); slow = 0 }
export function close() { ui.tab = null; $('#sheet').hidden = true; document.body.classList.remove('menu'); slow = 0 }
function render(top) {
  if (!ui.tab) return; const t = ui.tab, B = $('#body'), y = B.scrollTop
  set($('#sheet h2'), { held: G.S.name, volk: 'Dein Volk', bauen: 'Bauen', karte: 'Karte', album: 'Album' }[t])
  const st = (SUBS[t] || []).map(([k, n]) => `<button data-sub="${k}" class="${ui.sub[t] === k ? 'on ' : ''}${can[k]() ? 'dot' : ''}">${n}</button>`).join(''); $('#subtabs').innerHTML = st
  const mx = $('#mapbox')?.scrollLeft; B.innerHTML = V[t](ui.sub[t]); B.scrollTop = top ? 0 : y; if ($('#map')) mapReady(top, mx)
}
const row = (ic, name, what, btn) => `<div class="row"><div class="ic">${icon(ic)}</div><div class="g"><b>${name}</b><span class="mut">${what}</span></div>${btn}</div>`
const bar = p => `<div class="bar"><i style="width:${Math.min(100, p * 100)}%"></i></div>`
// Was eine Knopf-Fähigkeit auf Stufe l genau tut
const actInfo = (id, l) => { const n = x => String(Math.round(x * 10) / 10).replace('.', ','), cd = `Pause ${n(W.cooldown(id, l))} s`; return { ruf: () => `${W.rufTime(l)} s lang, ${cd}`, tarn: () => `${W.tarnTime(l)} s lang, ${cd}`, zunge: () => `${2 + l}-facher Biss, Reichweite ${Math.round(W.lashReach(l) / 1.43)} %, ${cd}`, sprint: () => `Weite ${Math.round((0.24 + l * 0.03) / 0.0027)} %, ${cd}` }[id]() }
const V = {
  held(sub) {
    const { S, D } = G
    const top = `<div class="hero"><img src="${heroPic(148)}" alt=""><dl><dt>Stufe</dt><dd>${S.lvl}</dd><dt>Bisskraft</dt><dd>${fmt(D.bite)}</dd><dt>Tempo</dt><dd>${Math.round(D.speed / 1.65)} %</dd><dt>Eigene Beute</dt><dd>×${fmt(D.ownFood)}</dd><dt>Fundstellen</dt><dd>×${fmt(D.ownGlit)}</dd></dl></div>`
    if (sub === 'skill') return top + `<h3>${S.sp ? `${S.sp} ${S.sp === 1 ? 'Punkt' : 'Punkte'} zu verteilen` : 'Nächster Punkt auf Stufe ' + (S.lvl + 1)}</h3>` + ['Jagd', 'Flucht', 'Volk'].map(b => `<h3>${b}</h3>` + Object.entries(SKILLS).filter(([, k]) => k.b === b).map(([id, k]) => {
      const l = G.sk(id), lock = S.lvl < k.lvl, full = l >= k.max; return row(k.act ? id : { Jagd: 'bite', Flucht: 'sprint', Volk: 'nest' }[b], `${k.name} ${l || ''}`, lock ? `Ab Stufe ${k.lvl}` : k.what + (k.act ? (l ? `<br><b style="font-size:14.5px">Jetzt: ${actInfo(id, l)}</b>` : '') + (full ? '' : `<br>${l ? 'Danach' : 'Stufe 1'}: ${actInfo(id, l + 1)}`) : ''), full ? '<span class="mut">Voll</span>' : `<button class="b sm${!S.sp || lock ? ' no' : ''}" data-act="learn" data-arg="${id}">+1</button>`)
    }).join('')).join('')
    if (sub === 'gear') return top + Object.entries(SLOTS).map(([s, o]) => `<h3>${o.name}</h3>` + `<div class="row"><div class="g"><b>Politur ${S.slot[s]}</b><span class="mut">+10 % ${o.what}</span></div><div class="pair">${buy('polish', s, 'glitter', G.slotCost(s))}<button class="b alt sm" data-act="polishMax" data-arg="${s}">Max</button></div></div>` +
      Object.entries(GEAR).filter(([, g]) => g.slot === s).map(([id, g]) => { const own = S.owned.includes(id), worn = S.worn[s] === id, lock = g.area > S.max; if (lock) return `<div class="row"><div class="g"><b>${g.name}</b><span class="mut">Beim Händler ab: ${g.area < 7 ? area(g.area).name : 'nach der Drachenruine'}</span></div><i></i></div>`; return `<div class="row"><img width="62" height="62" alt="" src="${portrait(HERO, 'hero', wearing({ [s]: id }), 62)}"><div class="g"><b>${g.name}</b><span class="mut">${g.what}</span></div>${own ? `<button class="b sm ${worn ? 'sun' : 'alt'}" data-act="gear" data-arg="${id}">${worn ? 'Ablegen' : 'Anziehen'}</button>` : buy('gear', id, 'glitter', G.gearCost(id))}</div>` }).join('')).join('')
    return `<p>Drachenschuppen bekommst du von Bossen, Erfolgen, Expeditionen und wenn seltene Eidechsen auswandern.</p>` + Object.entries(HEIR).map(([id, h]) => row('scales', `${h.name} ${G.hr(id) || ''}`, h.what, G.hr(id) >= (h.max ?? 1e9) ? '<span class="mut">Voll</span>' : buy('heir', id, 'scales', G.heirCost(id)))).join('')
  },
  volk(sub) {
    const { S, D } = G
    if (ui.detail) return detail()
    const card = (l, act, sel) => `<button data-act="${act}" data-arg="${l.id}" style="--c:${RARITY[l.r].color}" class="${sel ? 'sel ' : ''}${G.busy(l.id) ? 'away' : ''}"><img alt="" src="${lizPic(l)}"><b>${esc(l.name)}</b><small>${JOBS[l.job].name}</small></button>`
    const sorted = [...S.liz].sort((a, b) => b.r - a.r || a.id - b.id)
    if (sub === 'nest') return `<p>${S.liz.length + S.eggs.length} von ${G.cap()} Plätzen belegt. Mehr Platz gibt es unter «Bauen» mit Wohnritzen.</p>` +
      `<div class="row"><div class="ic">${icon('nest')}</div><div class="g"><b>Neues Ei</b><span class="mut">Daraus schlüpft eine zufällige Eidechse</span></div>${buy('egg', '', 'food', G.eggCost(), '', G.room() <= 0)}</div>` +
      S.eggs.map((e, i) => `<div class="row"><div class="ic" style="background:${RARITY[e.r].color};color:#fff">${icon('nest')}</div><div class="g"><b>${e.pa ? 'Nachwuchs' : 'Ei'}</b>${bar(1 - e.left / e.dur)}</div><span class="mut" data-live="egg:${i}">${dur(e.left)}</span></div>`).join('') +
      `<h3>Eidechsen</h3>` + (S.liz.length ? `<div class="lz">${sorted.map(l => card(l, 'detail')).join('')}</div>` : '<p class="mut">Noch bist du allein. Kauf ein Ei und warte, bis es schlüpft.</p>')
    if (sub === 'jobs') return `<p>Eine Ausbildung gilt für alle Eidechsen mit diesem Beruf. Alle 10 Stufen gibt es einen Extraschub.</p>` + Object.entries(JOBS).map(([j, o]) => { const n = S.liz.filter(l => l.job === j).length, c = G.trainCost(j); return `<div class="row" style="flex-wrap:wrap"><div class="ic">${icon(o.icon)}</div><div class="g"><b>${o.name} ${S.train[j]}</b><span class="mut">${n} ${n === 1 ? 'Eidechse' : 'Eidechsen'}, ${o.what}${j === 'jaeger' ? `: ${fmt(D.foodPs)}/s` : j === 'sammler' ? `: ${fmt(D.glitPs)}/s` : ''}</span></div><div class="pair">${buy('train', j, 'food', c, '', !n)}<button class="b alt sm" data-act="trainMax" data-arg="${j}">Max</button></div></div>` }).join('') + `<h3>Zusammen</h3><p>Futter ${fmt(D.foodPs * 60)} und Glitzer ${fmt(D.glitPs * 60)} pro Minute. Ohne dich arbeitet dein Volk bis zu ${dur(G.offlineCap())} weiter.</p>`
    const a = S.liz.find(l => l.id === ui.pickA), b = S.liz.find(l => l.id === ui.pickB)
    let head = '<p>Wähle zwei Eltern. Der Nachwuchs ist mindestens so selten wie das schwächere Elternteil, mit Glück eine Stufe seltener.</p>'
    if (a && b) { const base = Math.min(a.r, b.r), ch = Math.round(G.breedChance(a, b) * 100); head += `<div class="row"><div class="g"><b>${esc(a.name)} und ${esc(b.name)}</b><span class="mut">${base < 5 ? `${ch} % Chance auf ${RARITY[base + 1].name}, sonst ${RARITY[base].name}` : 'Sicher Urzeit'}. Dauert rund ${dur(G.breedTime(base))}.</span></div>${buy('breed', '', 'food', G.breedCost(), 'Kreuzen', G.room() <= 0)}</div>${G.room() <= 0 ? '<p class="mut">Kein Platz im Nest. Bau Wohnritzen oder lass eine Eidechse auswandern.</p>' : ''}` }
    return head + (S.liz.length > 1 ? `<div class="lz">${sorted.map(l => card(l, 'pick', l.id === ui.pickA || l.id === ui.pickB)).join('')}</div>` : '<p class="mut">Dafür brauchst du mindestens zwei Eidechsen.</p>')
  },
  bauen() { const eff = { terrasse: l => `Futter ×${fmt(1.15 ** l)}`, lager: l => `Glitzer ×${fmt(1.15 ** l)}`, ritzen: () => `${G.cap()} Plätze`, brutsand: l => `Stufe ${l}`, schule: l => `−${Math.round((1 - 0.95 ** l) * 100)} % Kosten`, vorrat: () => dur(G.offlineCap()) }; return Object.entries(BUILD).map(([id, b]) => { const l = G.bl(id), full = l >= (b.max ?? 1e9); return row('build', `${b.name} ${l || ''}`, `${b.what}. Jetzt: ${eff[id](l)}${full ? '' : ', danach ' + b.eff}`, full ? '<span class="mut">Fertig</span>' : buy('build', id, 'glitter', G.buildCost(id))) }).join('') },
  karte(sub) {
    const { S, D } = G
    if (sub === 'trips') {
      const free = G.freeScouts(), n = G.tripSlots()
      return `<p>${free.length ? `Bereit: ${free.slice(0, 3).map(l => esc(l.name)).join(', ')}. Bis zu drei Späher gehen zusammen los.` : S.liz.some(l => l.job === 'spaeher') ? 'Alle Späher sind unterwegs.' : 'Du brauchst einen Späher. Tippe im Nest eine Eidechse an und ändere ihren Beruf.'} ${n > 1 ? `Es können ${n} Gruppen gleichzeitig unterwegs sein.` : ''}</p>` +
        S.trips.map((t, i) => `<div class="row"><div class="ic">${icon('map')}</div><div class="g"><b>${TRIPS[t.i].name}</b>${bar(1 - t.left / t.dur)}</div>${t.left > 0 ? `<span class="mut" data-live="trip:${i}">${dur(t.left)}</span>` : `<button class="b sun" data-act="tripClaim" data-arg="${i}">Auspacken</button>`}</div>`).join('') +
        '<h3>Ziele</h3>' + TRIPS.map((t, i) => row('map', t.name, `${dur(G.tripTime(i))}. Futter, Glitzer${t.scale ? `, ${t.scale} Schuppen` : ''}, ${t.find >= 1 ? `${t.find} Fundstück${t.find > 1 ? 'e' : ''}` : 'vielleicht ein Fundstück'}`, `<button class="b${!free.length || S.trips.length >= n ? ' no' : ''}" data-act="trip" data-arg="${i}">Los</button>`)).join('')
    }
    const i = Math.min(ui.sel ?? S.area, S.max + 1), A = area(i), lock = i > S.max, lv = S.nests[i] || 0, F = { bush: 'Verstecke', dig: 'Haufen zum Umgraben', water: 'Wasser', hot: 'Hitze', wind: 'Windböen', dark: 'Dunkelheit' }
    let h = '<div id="mapbox"><canvas id="map"></canvas></div>'
    if (lock) return h + `<h3>Unbekanntes Gebiet</h3><p>${area(S.max).boss.name} versperrt den Weg dorthin.</p>`
    const p = Math.floor(D.bite * D.bossMul / G.rec(i) * 100), way = Land.dirTo(i, i + 1) >= 0, sec = X.secrets(i), C = W.chunk(i)
    h += `<h3>${A.name}${i === S.area ? ' (du bist hier)' : ''}</h3>${bar(X.explored(i))}<p class="mut" style="margin-top:5px">${Math.floor(X.explored(i) * 100)} % erkundet${S.expl[i] ? '' : ', ganz erkundet gibt es 5 Schuppen und einen Bonus'}. Schätze ${sec.filter(x => x[0] === 't').length} von ${C.digs.length}, Aussicht ${sec.includes('v') ? 'gefunden' : 'fehlt'}, Höhle ${S.cave[i] ? (X.caveIn(i) ? 'leer, wieder voll in ' + dur(X.caveIn(i)) : 'wieder voll!') : 'fehlt'}.</p>`
    h += `<p>${A.prey.map(k => PREY[k].name).join(', ')}.${A.feat.length ? ' Gelände: ' + A.feat.map(f => F[f]).join(', ') + '.' : ''} Achtung: ${ENEMY[A.enemy].name}.</p><div class="pair" style="flex-wrap:wrap">${lv ? `<button class="b sun" data-act="go" data-arg="${i}">Durch den Tunnel</button>` : ''}${i < S.max ? `<button class="b boss" data-act="fight" data-arg="${i}">Boss nochmals</button>` : way ? `<button class="b ${p >= 75 ? 'boss' : 'alt'}" data-act="way" data-arg="${i}">Weg zu ${A.boss.name} (${p} %)</button>` : ''}</div>`
    if (i) h += row('nest', lv ? `Nest ${lv}` : 'Noch kein Nest', lv ? `Mehr Siedler, das ganze Volk leistet 3 % mehr${lv >= G.NEST_MAX ? '' : ' pro Stufe'}` : 'Such die alte Ritze in der Mitte und gründe es dort', !lv ? '<i></i>' : lv >= G.NEST_MAX ? '<span class="mut">Fertig</span>' : buy('nest', i, 'glitter', G.nestCost(i)))
    return h
  },
  album(sub) {
    const { S } = G
    if (sub === 'quests') { const r = G.questReward(); return `<h3>Bewohner</h3><p class="mut">${G.runes()} von 7 Drachenrunen. Jede stärkt alles um 8 %${G.runes() < 7 ? ', und mit allen sieben erwacht etwas in dir' : ''}.</p>` + (Object.keys(S.npc).map(Number).filter(i => i <= S.max).map(i => { const n = X.st(i), q = X.task(i), P = resident(i); return `<div class="row"><img width="58" height="48" alt="" src="${pic(P.kind)}"><div class="g"><b>${P.name}</b><span class="mut">${!q ? 'Alles erledigt' : n.on ? (n.have >= q.n ? 'Wartet auf dich!' : X.taskText(i) + (q.n > 1 ? ` ${n.have}/${q.n}` : '')) : `Hat etwas für dich (${area(i).name})`}</span></div>${n.on ? `<button class="b sm ${S.track === i ? 'sun' : 'alt'}" data-act="track" data-arg="${i}">Zeigen</button>` : '<i></i>'}</div>` }).join('') || '<p class="mut">Du hast noch niemanden getroffen. Halte Ausschau nach einem Ausrufezeichen.</p>') + `<h3>Aufträge</h3><p>Pro Auftrag gibt es ${cost('glitter', r.glitter)}, ${cost('food', r.food)} und Erfahrung. Jeder vierte bringt eine Drachenschuppe.</p>` + S.quests.map((q, i) => `<div class="row"><div class="g"><b>${G.questText(q)}</b>${bar(q.have / q.n)}</div>${q.have >= q.n ? `<button class="b sun" data-act="quest" data-arg="${i}">Abholen</button>` : `<span class="mut">${q.have}/${q.n}</span>`}</div>`).join('') + `<h3>Bisher erfüllt</h3><p>${S.questN} Aufträge</p>` }
    if (sub === 'finds') return `<p>Fundstücke stärken alles um 4 %, doppelte um 1 % mehr. Eine volle Reihe gibt nochmals 20 %. Du findest sie an Glitzerstellen und auf Expeditionen.</p>` + FINDS.map((set, i) => { if (i > S.max && !set.some((_, j) => S.finds[i + '-' + j])) return `<h3>${i < 7 ? 'Noch unentdecktes Gebiet' : 'Wilde Gärten'}</h3><p class="mut">Hier warst du noch nicht.</p>`; return `<h3>${i < 7 ? AREAS[i].name : 'Wilde Gärten'}</h3><div class="finds">${set.map((f, j) => { const n = S.finds[i + '-' + j]; return n ? `<button data-act="find" data-arg="${i}-${j}" aria-label="${f.name}">${f.icon}${n > 1 ? `<small>${n}</small>` : ''}</button>` : '<button class="un" data-act="find" data-arg="">?</button>' }).join('')}</div>` }).join('')
    if (sub === 'ach') return Object.entries(ACHIEV).map(([k, a]) => { const n = G.achNeed(k), v = S.stats[k]; return `<div class="row"><div class="g"><b>${a.name}</b>${bar(v / n)}<span class="mut">${fmt(v)} von ${fmt(n)}</span></div>${v >= n ? `<button class="b sun" data-act="ach" data-arg="${k}">${cost('scales', G.achGain(k))}</button>` : `<span class="mut">${cost('scales', G.achGain(k))}</span>`}</div>` }).join('') + `<h3>Spielzeit</h3><p>${dur(S.stats.time)}</p>`
    return `<div class="row"><div class="g"><b>Geräusche</b></div><button class="b sm ${S.set.sound ? '' : 'no'}" data-act="opt" data-arg="sound">${S.set.sound ? 'An' : 'Aus'}</button></div><div class="row"><div class="g"><b>Musik</b></div><button class="b sm ${S.set.music ? '' : 'no'}" data-act="opt" data-arg="music">${S.set.music ? 'An' : 'Aus'}</button></div>
      <h3>Name deiner Eidechse</h3><div class="pair"><input id="hname" maxlength="14" value="${esc(S.name)}"><button class="b" data-act="hname">Speichern</button></div>
      <h3>Spielstand sichern</h3><p class="mut">Das Spiel speichert automatisch, aber nur in diesem Browser. Mit dem Code ziehst du auf ein anderes Natel um.</p><textarea id="code" placeholder="Code hier einfügen"></textarea><div class="pair"><button class="b" data-act="export">Code kopieren</button><button class="b alt" data-act="import">Code laden</button></div>`
  },
}
function detail() {
  const l = G.S.liz.find(x => x.id === ui.detail); if (!l) { ui.detail = null; return V.volk('nest') }
  const away = G.busy(l.id), g = G.emigrateGain(l)
  return `<button class="b alt" data-act="back">Zurück</button><div style="text-align:center"><img alt="" width="180" height="180" src="${lizPic(l, 180)}"><p><b style="color:${RARITY[l.r].color};font:800 19px var(--disp)">${RARITY[l.r].name}</b><br>${TRAITS[l.trait].name}: ${TRAITS[l.trait].what}<br><span class="mut">Erfahrung ${G.lizLvl(l)} von 20, arbeitet ×${fmt(RARITY[l.r].mul * (1 + G.lizLvl(l) * 0.05))}</span></p></div>
    <div class="pair"><input id="lname" maxlength="14" value="${esc(l.name)}" aria-label="Name"><button class="b" data-act="lname">Umbenennen</button></div>
    <h3>Beruf</h3>${away ? '<p class="mut">Gerade beschäftigt (Expedition oder Brut).</p>' : ''}${Object.entries(JOBS).map(([j, o]) => row(o.icon, o.name, o.what, l.job === j ? '<span class="mut">Aktuell</span>' : `<button class="b sm${away ? ' no' : ''}" data-act="job" data-arg="${j}">Wählen</button>`)).join('')}
    <h3>Auswandern lassen</h3><p>${esc(l.name)} gründet anderswo ein Zuhause, macht einen Platz frei ${g ? `und schenkt dir ${cost('scales', g)}` : '(gewöhnliche Eidechsen bringen keine Schuppen)'}.</p><button class="b boss${away || G.S.liz.length < 2 ? ' no' : ''}" data-act="emi">${ui.sure === l.id ? 'Wirklich verabschieden?' : 'Auswandern lassen'}</button>`
}

// ---------- Dialoge ----------
const queue = []
export function modal(html, btn = 'Weiter', cb) { queue.push({ html, btn, cb }); if (!ui.modal) nextModal() }
let mcb
function nextModal() { const m = queue.shift(); ui.modal = !!m; ui.modalAt = performance.now(); $('#modal').hidden = !m; if (!m) return; mcb = m.cb; $('#card').innerHTML = m.html + `<button class="b wide" data-act="ok">${m.btn}</button>` }
const loot = r => `<div class="loot">${['food', 'glitter', 'scales'].filter(k => r[k] >= 0.1).map(k => '+' + cost(k, r[k])).join('<br>')}</div>`
export function introArea(i) { const A = area(i); if (G.S.seen['a' + i]) return; G.S.seen['a' + i] = 1; modal(`<img class="big" alt="" src="${heroPic(168)}"><h2>${A.name}</h2><p>${A.intro}</p><p class="mut">${A.tip}</p>`, 'Los geht’s') }
export function born(list) { sfx('hatch'); W.syncPals(); if (ui.tab && !ui.modal) { const l = list[list.length - 1]; toast(list.length > 1 ? `${list.length} Eidechsen sind geschlüpft!` : `${l.name} ist geschlüpft: ${RARITY[l.r].name}`, 'good'); if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) render(); return }
  for (const l of list.slice(0, 3)) modal(`<img class="big" alt="" src="${lizPic(l, 168)}"><h2>${esc(l.name)} ist geschlüpft!</h2><p><b style="color:${RARITY[l.r].color}">${RARITY[l.r].name}</b>, ${TRAITS[l.trait].name}<br>Beruf: ${JOBS[l.job].name}</p>`, 'Willkommen!'); if (ui.tab) render() }
export function away(r) { const n = r.born.length; modal(`<img class="big" alt="" src="${heroPic(168)}"><h2>Schön, bist du zurück!</h2><p>Du warst ${dur(r.sec)} weg. Dein Volk hat ${r.sec > r.work + 60 ? dur(r.work) + ' lang' : ''} weitergearbeitet:</p>${loot(r)}${r.sec > r.work + 60 ? '<p class="mut">Mit einer grösseren Vorratskammer arbeiten sie länger.</p>' : ''}`, 'Einsammeln'); if (n) born(r.born) }
W.on.toast = toast
W.on.level = () => { slow = 0 }
W.on.find = f => { sfx('win'); modal(`<div class="fi">${f.icon}</div><h2>${f.name}</h2><p>${f.isNew ? 'Neues Fundstück! Alles wird 4 % stärker.' : 'Hast du schon, verstärkt den Bonus um 1 %.'}</p>`) }
W.on.win = (F, r) => {
  sfx('level'); const i = F.i, next = Land.dirTo(i, i + 1) >= 0
  modal(`<img class="big" alt="" src="${heroPic(168)}"><h2>${F.def.name} besiegt!</h2><p>${r.first ? area(i).win : 'Immer noch die Stärkste weit und breit.'}</p>${loot(r)}${r.first ? `<p>Der Weg ist frei: <b>${area(i + 1).name}</b><br><span class="mut">${next ? 'Lauf einfach durch die offene Hecke.' : 'Zu Fuss oder durch den Tunnel.'} Dein ganzes Volk leistet 80 % mehr.</span></p>` : ''}`, r.first ? 'Los geht’s' : 'Super')
}
W.on.modal = modal
W.on.enter = i => { const p = $('#place'); p.textContent = area(i).name; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); introArea(i) }
const pics = {}, pic = k => pics[k] ||= npcPic(k)
W.on.lose = F => { const p = G.D.bite * G.D.bossMul / G.rec(F.i); modal(`<h2>Knapp entwischt</h2><p>${F.def.name} hat noch ${Math.ceil(F.hp / F.max * 100)} % Kraft. ${p < 0.8 ? 'Mit mehr Bisskraft geht es leichter: Krallen polieren, Kräftiger Biss lernen, Stufen sammeln.' : 'Weich zuerst den roten Flächen aus und beiss erst zu, wenn der Boss müde ist.'}</p><p class="mut">Du hast nichts verloren und kannst es jederzeit nochmals versuchen.</p>`) }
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
  if (N.k === 'build' || N.k === 'found') { const ok = N.cur && (N.k === 'build' ? G.build(N.arg) : G.growNest(N.arg)); sfx(ok ? 'buy' : 'no'); if (ok) { const h = W.w.hero; W.burst(h.x, h.y - 40, '#ffe27a', 26, 200); W.w.shake = 5; if (N.k === 'found') { W.syncPals(); toast('Ein neues Nest! Von hier kommst du durch Tunnel überallhin.', 'good') } } else if (N.cur) toast('Dafür fehlt dir noch Glitzer'); slow = 0; return }
  if (N.k === 'nest') return open('karte', 'areas')
  if (N.k === 'npc') return talk(N.arg)
  if (N.k === 'cave') return X.enterCave(N.arg)
  if (N.k === 'exit') return X.leaveCave()
  if (N.k === 'guard') fight()
}
function fight() { W.startFight(); if (!G.S.seen.boss1) { G.S.seen.boss1 = 1; modal(`<h2>${area(G.S.area).boss.name}</h2><p>Weich den roten Flächen aus. Nach jedem Angriff ist der Boss kurz müde und sieht Sternchen: Dann renn zu seinem Kopf, deine Eidechse beisst von selbst.</p>`, 'Kämpfen!') } }
function talk(i) {
  const P = resident(i), face = `<img class="talk" alt="" src="${pic(P.kind)}"><h2>${P.name}</h2>`; sfx('call')
  const msg = X.active().find(j => { const q = X.task(j); return q?.type === 'talk' && q.to === i && !X.st(j).have })
  if (msg !== undefined) { const say = X.task(msg).say; X.ev('talk', i); return modal(`${face}<p>«${say}»</p><p class="mut">Erzähl das ${resident(msg).name}.</p>`) }
  const q = X.task(i), n = X.st(i); if (!q) return modal(`${face}<p>«${P.idle}»</p>`, 'Tschüss')
  const get = r => `<div class="loot">${['food', 'glitter', 'scales'].map(k => '+' + cost(k, r[k])).join('<br>')}</div>`
  if (!n.on) return modal(`${face}<p>«${q.ask}»</p>${get(X.reward(i))}`, 'Mach ich!', () => { X.accept(i); slow = 0; if (X.st(i).have >= q.n) toast('Das hast du schon erledigt. Sprich nochmals mit ' + P.name + '!', 'good') })
  if (n.have < q.n) return modal(`${face}<p>«Wie läuft es?»</p><p>${X.taskText(i)}${q.n > 1 ? `: ${n.have} von ${q.n}` : ''}</p>`, 'Bin dran')
  const r = X.finish(i); sfx('win'); buildActs()
  modal(`${face}<p>«${q.done}»</p>${get(r)}${r.rune ? `<p><b>Drachenrune erhalten!</b> Alles wird 8 % stärker. Du hast ${G.runes()} von 7.</p>` : X.task(i) ? `<p class="mut">${P.name} hat noch mehr auf dem Herzen.</p>` : ''}`, 'Danke!', () => { if (r.rune && G.runes() === 7) modal(`<img class="big" alt="" src="${portrait({ ...HERO, base: '#e0643c', dark: '#5a1531', throat: '#ffb84a', glow: '#ffb03c' }, 'drache', { hat: 'hoerner', back: 'schwingen' }, 168)}"><h2>Der Drache erwacht!</h2><p>Alle sieben Runen glühen. Du kannst dich jetzt mit dem Flammenknopf für 14 Sekunden in einen Drachen verwandeln: unverwundbar, schnell und mit Feueratem.</p>`, 'Rooaar!') })
}
// Einmalige Begrüssung für Spielstände aus der Zeit vor der offenen Welt
export function news() { if (G.S.seen.offen) return; const old = G.S.stats.prey > 30; G.S.seen.offen = 1; if (old) modal(`<img class="big" alt="" src="${heroPic(168)}"><h2>Der Garten ist offen!</h2><p>Alle Gebiete hängen jetzt zusammen, lauf einfach los. Zuhause steht dein Dorf: Geh zu einem Bau, um ihn zu vergrössern.</p><p>Such Bewohner mit einem Ausrufezeichen, Höhlen, Schätze und Aussichtspunkte. Dein Fortschritt ist noch da, und in jedem freien Gebiet wartet schon ein Nest.</p>`, 'Entdecken!') }

// ---------- Aktionen ----------
const ACT = {
  learn: a => G.learn(a) && (SKILLS[a].act && buildActs(), 1), polish: G.polish, polishMax: a => { let n = 0; while (n < 100 && G.polish(a)) n++; return n }, heir: G.inherit, build: G.build, egg: () => G.buyEgg(),
  gear: a => { const r = G.buyGear(a); refreshHero(); return r }, train: a => G.D.n[a] > 0 && G.train(a), trainMax: a => G.D.n[a] > 0 && G.train(a, 100),
  detail: a => { ui.detail = +a; ui.sure = 0; render(1); return 2 }, back: () => { ui.detail = null; return 2 },
  job: a => { const l = G.S.liz.find(x => x.id === ui.detail); if (!l || G.busy(l.id)) return false; l.job = a; G.derive(); W.syncPals(); return 1 },
  lname: () => { const l = G.S.liz.find(x => x.id === ui.detail), v = $('#lname').value.trim(); if (!l || !v) return false; l.name = v; return 1 }, hname: () => { const v = $('#hname').value.trim(); if (!v) return false; G.S.name = v; toast('Gespeichert', 'good'); return 1 },
  emi: () => { if (G.S.liz.length < 2 || G.busy(ui.detail)) return false; if (ui.sure !== ui.detail) { ui.sure = ui.detail; return 2 } const r = G.emigrate(ui.detail); if (r) { ui.detail = null; W.syncPals() } return r },
  pick: a => { a = +a; if (G.busy(a)) { toast('Diese Eidechse ist gerade beschäftigt'); return 2 } if (ui.pickA === a) { ui.pickA = ui.pickB; ui.pickB = null } else if (ui.pickB === a) ui.pickB = null; else if (!ui.pickA) ui.pickA = a; else ui.pickB = a; return 2 },
  breed: () => { const f = i => G.S.liz.find(l => l.id === i), r = G.breed(f(ui.pickA), f(ui.pickB)); if (r) { ui.pickA = ui.pickB = null; ui.sub.volk = 'nest'; toast('Das Ei liegt im Nest', 'good') } return r },
  trip: a => { const r = G.startTrip(+a); if (r) W.syncPals(); return r }, tripClaim: a => { const r = G.claimTrip(+a); if (r) modal(`<h2>Die Späher sind zurück!</h2>${loot(r)}${r.finds.map(f => `<div class="fi">${f.icon}</div><p>${f.name}${f.isNew ? ' (neu!)' : ''}</p>`).join('')}`, 'Danke!'); return r },
  go: a => { travel(+a); return 3 }, way: a => { a = +a; if (a !== G.S.area || W.here().cave1) W.load(a); W.w.mark = { ...Land.guardPos(a), to: a }; close(); return 3 }, nest: a => { const r = G.growNest(+a); if (r) W.syncPals(); return r }, track: a => { G.S.track = +a; close(); toast('Der grüne Pfeil zeigt dir den Weg', 'good'); return 3 }, fight: a => { a = +a; if (a !== G.S.area || W.here().cave1) W.load(a); close(); fight(); return 1 },
  quest: a => { const r = G.claimQuest(+a); if (r) toast(`+${fmt(r.glitter)} Glitzer${r.scales ? ' und 1 Schuppe' : ''}`, 'gold'); return r }, ach: a => { const g = G.claimAch(a); if (g) toast(`+${g} Schuppen`, 'gold'); return g },
  find: a => { if (!a) toast('Noch nicht gefunden'); else { const [i, j] = a.split('-'); toast(FINDS[i][j].name) } return 2 },
  opt: a => { G.S.set[a] = !G.S.set[a]; return 1 },
  export: () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(G.S)))); $('#code').value = c; $('#code').select(); navigator.clipboard?.writeText(c).then(() => toast('Code kopiert', 'good'), () => toast('Code markiert, bitte selbst kopieren')); return 3 },
  import: () => { try { const s = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (s.v !== 1 || !s.stats || !Array.isArray(s.liz)) throw 0; s.last = Date.now(); ui.importing = true; localStorage.setItem('mauerkoenig-vorher', JSON.stringify(G.S)); localStorage.setItem('mauerkoenig', JSON.stringify(s)); location.reload(); return 3 } catch { toast('Dieser Code ist unvollständig oder ungültig', 'bad'); return 3 } },
  ok: () => { if (performance.now() - ui.modalAt < 250) return 3; const f = mcb; mcb = null; ui.modal = false; f?.(); if (!ui.modal) nextModal(); return 3 },
}
let ghost = null
function click(ev) {
  if (ghost !== null && ev.detail !== 0) return
  unlock(); const t = ev.target.closest('button'); if (!t) return
  if (t.id === 'close') { close(); return sfx('tap') }
  if (t.id === 'flee') { const b = W.w.fight; if (b && b.st !== 'dead') W.endFight(); return }
  if (t.id === 'goal') { const g = t.dataset.goal; if (g === 'claim') { if (G.claimGoal()) sfx('win') } else if (/^q\d/.test(g)) { if (ACT.quest(g[1])) sfx('win') } else if (g) open(g, G.S.goal === 13 ? 'breed' : G.S.goal === 12 ? 'trips' : G.S.goal === 6 ? 'jobs' : G.S.goal === 7 ? 'gear' : SUBS[g]?.[0][0]); slow = 0; return }
  if (t.dataset.cast) { if (ev.detail === 0 && !paused()) W.cast(t.dataset.cast); return } // nur Tastatur
  if (t.dataset.tab) { sfx('tap'); return ui.tab === t.dataset.tab ? close() : open(t.dataset.tab) }
  if (t.dataset.sub) { ui.sub[ui.tab] = t.dataset.sub; ui.detail = null; sfx('tap'); return render(1) }
  const a = t.dataset.act; if (!a) return
  const r = ACT[a](t.dataset.arg)
  if (r === 3) return sfx('tap')
  sfx(r === 2 ? 'tap' : r ? 'buy' : 'no'); slow = 0; if (r) render()
}
