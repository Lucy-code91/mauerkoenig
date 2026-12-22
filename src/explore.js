// Entdecken: Nebel, Aussicht, Schätze, Höhlen, Bewohner und was man gerade antippen kann
import * as G from './state.js'
import { area, resident, PREY, RARITY, GOALS, champ } from './data.js'
import * as Land from './land.js'
import * as V from './village.js'
import * as Art from './art.js'
import * as W from './world.js'
import { w } from './world.js'
import { sfx } from './audio.js'
import * as Party from './party.js'
const R = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), DAY = 20 * 3600e3


// ---------- Nebel und Erkundung ----------
export const FX = 8, FY = 10
export const fogOf = i => G.S.fog[i] || '0'.repeat(FX * FY)
export const secrets = i => G.S.sec[i] || (G.S.sec[i] = [])
const setFog = (i, f) => { const o = fogOf(i); let n = ''; for (let k = 0; k < o.length; k++) n += o[k] === '1' || f(k % FX, Math.floor(k / FX)) ? '1' : '0'; if (n !== o) G.S.fog[i] = n }
export function explored(i) { const f = fogOf(i), s = secrets(i), c = W.chunk(i); const parts = [f.split('1').length - 1, s.includes('v') ? 12 : 0, G.S.cave[i] ? 12 : 0, ...c.digs.map(d => s.includes(d.id) ? 8 : 0)]; const max = FX * FY + (c.view ? 12 : 0) + (c.cave ? 12 : 0) + c.digs.length * 8; return Math.min(1, parts.reduce((a, b) => a + b, 0) / max) }
function checkDone(i) { if (G.S.expl[i] || explored(i) < 0.995) return; G.S.expl[i] = 1; G.S.scales += 5; G.derive(); sfx('level'); W.on.modal(`<h2>${area(i).name} erkundet!</h2><p>Du kennst hier jeden Winkel. Dein Volk und deine Funde sind ab jetzt 3 % stärker.</p><div class="loot">+5 Schuppen</div>`, 'Weiter') }

// ---------- Bewohner ----------
export const st = i => G.S.npc[i] || (G.S.npc[i] = { step: 0, on: 0, have: 0, got: [] })
export const task = i => resident(i).q[st(i).step]
export const active = () => Object.keys(G.S.npc).map(Number).filter(i => G.S.npc[i].on && i <= G.S.max)
export const taskText = i => { const q = task(i); return { fetch: () => `${q.icon} ${q.item} suchen`, catch: () => `${PREY[q.prey].name} fangen`, talk: () => `${resident(q.to).name} besuchen (${area(q.to).name})`, view: () => 'Auf den Aussichtspunkt steigen', cave: () => 'Truhe in der Höhle öffnen', foe: () => 'Gegner abschütteln' }[q.type]() }
export const wants = k => active().some(i => task(i)?.prey === k && st(i).have < task(i).n)
export function ev(type, arg) {
  for (const i of active()) { const q = task(i), s = st(i); if (!q || s.have >= q.n || q.type !== type) continue; if (type === 'catch' ? arg !== q.prey : type === 'foe' ? G.S.area !== i || (q.foe && q.foe !== arg) : type === 'talk' ? arg !== q.to : arg !== i) continue; if (++s.have >= q.n) { W.on.toast(`${resident(i).name} wartet auf dich!`, 'good'); sfx('level') } }
}
// Wohin zeigt der Aufgabenpfeil?
export function target() {
  const L = active(); if (!L.length) return null
  const i = L.includes(G.S.track) ? G.S.track : L[0], q = task(i), s = st(i), c = W.chunk(i); if (!q) return null
  if (s.have >= q.n) return c.npc
  if (q.type === 'fetch') return pickups(i).sort((a, b) => dist(a, w.hero) - dist(b, w.hero))[0] || null
  if (q.type === 'talk') return W.chunk(q.to).npc
  if (q.type === 'view') return c.view
  if (q.type === 'cave') return c.cave
  return G.S.area === i || (q.type === 'catch' && area(G.S.area).prey.includes(q.prey)) ? null : c.nest
}
// Pfeil für das laufende Ziel
export function goalTarget() {
  const g = GOALS[G.S.goal], h = w.hero; if (!g || G.S.stats[g.stat] >= g.n || w.ring) return null
  const foe = f => w.foes.filter(e => !e.dead && f(e)).sort((a, b) => dist(a, h) - dist(b, h))[0]
  if (g.stat === 'rescued') return Party.rescueSpot()
  if (g.stat === 'foes') return foe(e => !e.elite && e.L <= G.S.lvl + 3)
  if (g.stat === 'elites') return foe(e => e.elite && !e.champ)
  if (g.stat === 'champs') return W.chunk(0).lair
  if (g.stat === 'ring') { const n = W.chunk(0).nest; return { x: n.x + Land.HOME.ring[0], y: n.y + Land.HOME.ring[1] } }
  return null
}
// Was die Spürnase als Nächstes riecht
export function nearestSecret() { const L = []; for (const k of w.act) { if (k.cave1 || k.i > G.S.max) continue; const s = secrets(k.i); if (k.view && !s.includes('v')) L.push(k.view); if (k.cave && !caveIn(k.i)) L.push(k.cave); for (const d of k.digs) if (!s.includes(d.id)) L.push(d); if (k.lair && !G.S.tro[k.i]) L.push(k.lair) } return L.sort((a, b) => dist(a, w.hero) - dist(b, w.hero)).find(o => dist(o, w.hero) > 60) }
const pickups = i => { const q = task(i), s = G.S.npc[i]; return s?.on && q?.type === 'fetch' ? W.chunk(i).items.slice(0, q.n).map((p, k) => ({ ...p, k, icon: q.icon })).filter(p => !s.got.includes(p.k)) : [] }
export function reward(i) { const n = st(i).step; return { glitter: 34 * G.glitTier(Math.min(i, G.S.max)) * G.D.ownGlit + G.D.glitPs * 75, food: 50 * G.foodTier(i) * G.D.ownFood + G.D.foodPs * 75, scales: i >= 7 ? 4 : 2 + n * 2 } }
export function accept(i) { const s = st(i), q = task(i); s.on = 1; s.have = 0; s.got = []; G.S.track = i; if ((q.type === 'view' && secrets(i).includes('v')) || (q.type === 'cave' && G.S.cave[i])) s.have = 1 }
export function finish(i) { const r = reward(i), s = st(i); G.S.glitter += r.glitter; G.S.food += r.food; G.S.scales += r.scales; s.step++; s.on = 0; s.have = 0; s.got = []; if (G.S.track === i) G.S.track = null; r.rune = i < 7 && s.step === 3; G.derive(); return r }
export const npcMark = i => { const s = G.S.npc[i], q = task(i); if (active().some(j => { const t = task(j); return t?.type === 'talk' && t.to === i && !st(j).have })) return '?'; if (!q) return null; if (!s?.on) return '!'; return s.have >= q.n ? '?' : null }

// ---------- Höhlen ----------
let cave = null
export const caveIn = i => { const t = G.S.cave[i]; return t ? Math.max(0, t + DAY - Date.now()) / 1000 : 0 }
export function enterCave(i) {
  const L = Land.caveLayout(i); Object.assign(L, { A: area(i), bmp: null, live: 0, sunT: 1e9 }); cave = { i, L, open: caveIn(i) > 0, ready: false, n: 0, seq: [], pos: 0, showT: -3, st: 'show', last: -1 }
  if (cave.open) cave.ready = true
  W.load(i, { x: L.nest.x, y: L.nest.y - 60 }, L); sfx('call')
  const many = L.kind === 1 && !cave.open ? 20 : 6; for (let k = 0; k < many; k++) W.spawnPrey(k % 4 ? 'gluehwurm' : 'skarab', { x: L.ox + 120 + R() * 400, y: L.oy + 180 + R() * 420 }, L)
  if (L.kind === 2) { const a = [0, 1, 2, 3].sort(() => R() - 0.5); cave.seq = [...a.slice(0, 3), a[Math.floor(R() * 3)], a[3]].slice(0, 3 + (i > 4 ? 1 : 0)) }
  if (!cave.open) W.on.toast(['Zerbeiss alle Kristalle, dann öffnet sich die Truhe.', 'Fang zwölf Leuchttiere, dann öffnet sich die Truhe.', 'Merk dir die Reihenfolge und lauf über die Steine.'][L.kind], 'good')
}
export function leaveCave() { const i = cave.i, m = W.chunk(i).cave; cave = null; W.load(i, { x: m.x, y: m.y + 70 }) }
export function cavePrey() { if (cave && cave.L.kind === 1) cave.n++ }
function unlock() { cave.ready = true; w.shake = 7; sfx('win'); W.on.toast('Klick! Die Truhe ist offen.', 'gold') }
function updCave(dt) {
  const { L } = cave, h = w.hero
  if (L.kind === 0) { for (const k of L.crystals) { k.hurt = Math.max(0, (k.hurt || 0) - dt); if (dist(k, h) < 44 && w.biteT <= 0) { w.biteT = 0.36; h.bite = 1; k.hurt = 0.2; k.hp--; sfx('bite'); W.burst(k.x, k.y - 12, k.c, 7, 120); if (k.hp <= 0) { sfx('glitter'); for (let n = 0; n < 3; n++) W.drop(k.x, k.y, 0.6) } } } L.crystals = L.crystals.filter(k => k.hp > 0); if (!cave.ready && !L.crystals.length) unlock() }
  if (L.kind === 1 && !cave.ready && cave.n >= 12) unlock()
  if (L.kind === 2) {
    for (const s of L.stones) s.lit = Math.max(0, s.lit - dt)
    if (!cave.ready) {
      if (cave.st === 'show') { cave.showT += dt; const k = Math.floor(cave.showT / 0.75) - 1; if (k >= 0 && k !== cave.shown) { cave.shown = k; if (k < cave.seq.length) { L.stones[cave.seq[k]].lit = 0.55; sfx('eat', cave.seq[k] * 2) } else { cave.st = 'play'; cave.pos = 0; cave.shown = -1 } } }
      else { const on = L.stones.findIndex(s => dist(s, h) < 38); if (on >= 0 && on !== cave.last) { if (on === cave.seq[cave.pos]) { L.stones[on].lit = 0.8; sfx('eat', on * 2); if (++cave.pos >= cave.seq.length) unlock() } else { sfx('no'); W.on.toast('Falsch. Schau nochmals gut zu!'); cave.st = 'show'; cave.showT = -0.6; cave.shown = -1 } } cave.last = on }
    }
  }
  if (cave.ready && !cave.open && dist(L.chest, h) < 62) openChest()
}
function openChest() {
  const i = cave.i, first = !G.S.cave[i]; cave.open = true; G.S.cave[i] = Date.now(); let g = 0; for (let k = 0; k < (first ? 16 : 9); k++) g += G.spotValue(i); const sc = first ? 3 + Math.min(i, 9) : 2; G.S.glitter += g; G.S.scales += sc
  const f = G.rollFind(i, first ? 1e9 : 0.35); sfx('level'); W.burst(cave.L.chest.x, cave.L.chest.y, '#ffe27a', 40, 240); ev('cave', i)
  W.on.modal(`<h2>${first ? 'Schatz der Höhle!' : 'Die Truhe war wieder voll'}</h2><div class="loot">+${G.fmt(g)} Glitzer<br>+${sc} Schuppen</div>${f ? `<div class="fi">${f.icon}</div><p>${f.name}${f.isNew ? ' (neu!)' : ''}</p>` : ''}<p class="mut">In 20 Stunden liegt hier wieder etwas drin.</p>`, 'Toll!', () => checkDone(i))
}

// ---------- Laufend ----------
let fogT = 0, viewT = 0
export function update(dt) {
  const h = w.hero, c = W.here(), i = c.i
  if (c.ring) { w.near = null; return }
  if (c.cave1) { if (cave) updCave(dt); near(c); return }
  if ((fogT -= dt) < 0) { fogT = 0.25; setFog(i, (x, y) => Math.hypot(c.ox + (x + 0.5) * Land.CW / FX - h.x, c.oy + (y + 0.5) * Land.CH / FY - h.y) < 235); checkDone(i) }
  const s = secrets(i)
  if (c.view && !s.includes('v')) { if (dist({ x: c.view.x, y: c.view.y + 10 }, h) < 52) { viewT += dt; if (viewT > 0.5) { s.push('v'); setFog(i, () => true); w.look = 4.5; w.goal = null; sfx('sun'); W.on.toast('Was für eine Aussicht! Schätze sind jetzt auf der Karte markiert.', 'gold'); ev('view', i); checkDone(i) } } else viewT = 0 }
  for (const d of c.digs) if (!s.includes(d.id)) { if (dist(d, h) < 32) { d.p += dt / 1.6; h.bite = Math.max(h.bite, 0.3); if (R() < dt * 24) W.burst(d.x, d.y, '#8d6942', 2, 110); if (d.p >= 1) { s.push(d.id); sfx('win'); w.shake = 5; for (let k = 0; k < 11; k++) W.drop(d.x, d.y, 1); G.S.scales++; W.on.toast('Vergrabener Schatz! +1 Schuppe', 'gold'); const f = G.rollFind(i, 0.4); if (f) W.on.find(f); checkDone(i) } } else d.p = Math.max(0, d.p - dt) }
  for (const p of pickups(i)) if (dist(p, h) < 34) { const n = st(i); n.got.push(p.k); n.have++; sfx('glitter'); W.burst(p.x, p.y, '#ffe27a', 12, 120); const q = task(i); W.float(p.x, p.y - 16, `${p.icon} ${n.have}/${q.n}`, '#fff', 1); if (n.have >= q.n) W.on.toast(`Alles beisammen! ${resident(i).name} wartet.`, 'good') }
  near(c)
}
// Was steht gerade in Reichweite?
function near(c) {
  const h = w.hero, i = c.i; let n = null
  if (c.cave1) { if (dist(c.nest, h) < 62) n = { k: 'exit', label: 'Höhle verlassen' } }
  else {
    if (i === G.S.max && Land.dirTo(i, i + 1) >= 0 && dist(Land.guardPos(i), h) < 170) n = { k: 'guard', label: `${area(i).boss.name} herausfordern`, sub: `Deine Stärke reicht zu ${Math.min(999, Math.floor(G.D.bite * G.D.bossMul / G.rec(i) * 100))} %` }
    else if (c.npc && dist(c.npc, h) < 82) n = { k: 'npc', arg: i, label: `Mit ${resident(i).name} reden` }
    else if (c.cave && dist(c.cave, h) < 76) { const t = caveIn(i); n = { k: 'cave', arg: i, label: 'In die Höhle schlüpfen', sub: t ? `Truhe voll in ${G.dur(t)}` : '' } }
    else if (dist(c.nest, h) < 62) n = G.S.nests[i] ? { k: 'nest', label: 'Tunnel und Karte' } : { k: 'found', arg: i, label: 'Nest gründen', cur: 'glitter', cost: G.nestCost(i) }
    else if (i === 0 && G.S.stats.foes >= 1 && Math.hypot(c.nest.x + Land.HOME.ring[0] - h.x, c.nest.y + Land.HOME.ring[1] - h.y) < 74) n = { k: 'ring', label: 'Kampfring betreten', sub: G.S.stats.ring ? `Dein Rekord: Runde ${G.S.stats.ring}` : 'Runde um Runde stärkere Gegner' }
    else if (i === 0 && Math.hypot(c.nest.x + Land.HOME.board[0] - h.x, c.nest.y + Land.HOME.board[1] - h.y) < 62) n = { k: 'board', label: 'Steckbriefe ansehen', sub: 'Alles über deine Gegner' }
    if (!n) { const p = Party.talkable(); if (p) n = { k: 'pal', arg: p.id, label: `Mit ${p.l.name} reden` } }
  }
  w.near = n
}

// ---------- Zeichnen ----------
export function lights() { const c = W.here(), o = []; if (c.cave1) { o.push({ ...c.nest, r: 150 }, { ...c.chest, r: cave?.ready ? 150 : 80 }); for (const k of c.crystals) o.push({ ...k, r: 85 }); for (const s of c.stones) o.push({ ...s, r: s.lit > 0 ? 120 : 65 }) } else { if (c.npc) o.push({ ...c.npc, r: 100 }); if (c.i === G.S.max && Land.dirTo(c.i, c.i + 1) >= 0) o.push({ ...Land.guardPos(c.i), r: 170 }); for (const p of pickups(c.i)) o.push({ ...p, r: 60 }) } return o }
export function drawUnder(c, vis) {
  const t = w.t
  for (const k of w.act) {
    if (k.cave1) { for (const s of k.stones) V.runeStone(c, s, t); V.chest(c, k.chest, cave?.open, !cave?.ready, t); for (const s of k.crystals) V.crystal(c, s, t); continue }
    const s = secrets(k.i)
    if (vis(k.nest, 200)) V.nestDeco(c, k.nest, k.i ? G.S.nests[k.i] || 0 : 1 + Math.min(5, Math.floor(Object.values(G.S.build).reduce((a, b) => a + b, 0) / 3)), t, k.i === 0)
    if (k.lair && vis(k.lair, 130)) V.lair(c, k.lair, G.S.tro[k.i], G.champReady(k.i), t)
    if (k.i === 0 && vis(k.nest, 420)) { const H = Land.HOME, n = k.nest; V.eggNest(c, n.x + H.eggs[0], n.y + H.eggs[1]); if (G.S.eggs.length) V.eggs(c, G.S.eggs, n.x + H.eggs[0], n.y + H.eggs[1], t, RARITY.map(r => r.color)); V.hoard(c, n.x + H.gems[0], n.y + H.gems[1], G.bl('lager'), n.x + H.food[0], n.y + H.food[1], G.bl('vorrat')) }
    if (k.cave && vis(k.cave, 90)) V.caveMouth(c, k.cave, t)
    for (const d of k.digs) if (!s.includes(d.id) && vis(d, 40)) { V.digSpot(c, d, t); if (d.p > 0) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(d.x, d.y, 27, -1.57, -1.57 + 6.283 * d.p); c.stroke() } }
    for (const p of pickups(k.i)) if (vis(p, 40)) { const g = c.createRadialGradient(p.x, p.y, 2, p.x, p.y, 30); g.addColorStop(0, 'rgba(255,240,170,.8)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(p.x - 30, p.y - 30, 60, 60); c.font = '25px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(p.icon, p.x, p.y + 9 + Math.sin(t * 3 + p.k) * 3) }
  }
}
export function drawOver(c, vis) {
  const t = w.t
  for (const k of w.act) {
    if (k.cave1) continue
    if (k.view && vis(k.view, 130)) V.post(c, k.view, secrets(k.i).includes('v'), 0, t)
    if (k.npc && vis(k.npc, 110)) V.npc(c, resident(k.i).kind, k.npc.x, k.npc.y, t, npcMark(k.i))
    if (k.i === G.S.max && Land.dirTo(k.i, k.i + 1) >= 0) { const g = Land.guardPos(k.i); if (vis(g, 160)) { c.save(); c.translate(g.x, g.y); c.scale(0.78, 0.78); Art.drawBoss(c, { def: k.A.boss, x: 0, y: 0, st: 'idle', open: 0, hurt: 0 }, t * 0.5, { x: w.hero.x - g.x, y: w.hero.y - g.y }); c.restore() } }
    if (k.i === 0 && vis(k.nest, 420)) { const H = Land.HOME; V.ringGate(c, k.nest.x + H.ring[0], k.nest.y + H.ring[1], G.S.stats.ring, t); V.board(c, k.nest.x + H.board[0], k.nest.y + H.board[1], t) }
  }
}
