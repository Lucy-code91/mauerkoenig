// Funde: würfeln, vergleichen, anlegen, zerlegen. Ohne DOM
import { tr } from './i18n.js'
import * as G from './state.js'
import { PROPS, SLOTP, LOOKS, LEGS } from './data.js'
const R = Math.random, pick = a => a[Math.floor(R() * a.length)]
export const BAG = 12, SCRAP = [1, 2, 8]
// t: 0 gewöhnlich, 1 selten, 2 legendär. L: Stufe des Gegners
export function roll(t, L, slot = pick(['kopf', 'ruecken', 'krallen'])) {
  const up = Math.min(1.6, 1 + G.lvIdx(L) * 0.05) * [1, 1.25, 1.6][t], val = k => [k, Math.max(0.01, Math.round(PROPS[k].v * up * (0.8 + R() * 0.45) * 100) / 100)], pool = [...SLOTP[slot]], it = { u: G.S.uid++, t, s: slot, L, p: [] }
  if (t === 2) { const all = Object.keys(LEGS), fresh = all.filter(x => !G.S.legs[x]), x = pick(R() < 0.75 && fresh.length ? fresh : all); it.x = it.b = x; it.s = LEGS[x].slot; it.p.push(val(LEGS[x].p)); it.p.push(val(pick(SLOTP[it.s].filter(k => k !== LEGS[x].p)))) }
  else { it.b = pick(Object.keys(LOOKS).filter(k => LOOKS[k].slot === slot)); for (let i = 0; i <= t; i++) it.p.push(val(pool.splice(Math.floor(R() * pool.length), 1)[0])) }
  return it
}
export const nameOf = it => it.x ? LEGS[it.x].name : LOOKS[it.b].name + (it.t ? ' ' + PROPS[it.p[0][0]].of : '')
export const props = it => it.p.map(([k, v]) => tr('{0} %', '+' + Math.round(v * 100)) + ' ' + PROPS[k].eff)
// Grober Vergleichswert: 1 Punkt = ein durchschnittlicher gewöhnlicher Fund
export const score = it => it ? it.p.reduce((a, [k, v]) => a + v / PROPS[k].v, 0) + (it.x ? 1.6 : 0) : 0
// Was lässt dieser Gegner fallen? Gibt einen Fund oder null zurück
export function drop(e) {
  const S = G.S; let q = e.champ ? 1 : e.elite ? 0.6 : e.mini ? 0.012 : 0.09; q *= (1 + Math.min(1, (G.D.find - 1) * 0.3)); if (!e.mini) S.pity++
  const forced = S.pity > 60; if (R() > q && !forced) return null
  const T = e.champ ? [0, 0.86] : e.elite ? [0.45, 0.96] : [0.75, 0.99], r = R(), t = forced ? 2 : r < T[0] ? 0 : r < T[1] ? 1 : 2; if (t === 2) S.pity = 0
  return roll(t, e.L)
}
// In den Beutel. Ist er voll, wird das schwächste Stück zu Schuppen. Legendäre brauchen keinen Platz und werden nie von selbst zerlegt. Gibt die Schuppen zurück
export const filled = () => G.S.bag.filter(o => o.t < 2).length
export function stow(it) {
  const S = G.S; it.neu = 1; S.bag.push(it); S.stats.loot++; if (it.t) S.stats.rare++; if (it.x) S.legs[it.x] = (S.legs[it.x] || 0) + 1
  if (filled() <= BAG) return 0
  const w = S.bag.filter(o => o.t < 2).sort((a, b) => a.t - b.t || score(a) - score(b))[0]; S.bag = S.bag.filter(o => o !== w); S.scales += SCRAP[w.t]; return SCRAP[w.t]
}
export const find = u => G.S.bag.find(o => o.u === u)
export function wear(u) {
  const S = G.S, it = find(u); if (!it) return false; const old = S.fund[it.s]; S.bag = S.bag.filter(o => o !== it); if (old) S.bag.push(old)
  delete it.neu; S.fund[it.s] = it; S.worn[it.s] = null; G.derive(); return true
}
export function doff(s) { const S = G.S; if (!S.fund[s]) return false; S.bag.push(S.fund[s]); S.fund[s] = null; G.derive(); return true }
export function scrap(u) { const it = find(u); if (!it) return 0; G.S.bag = G.S.bag.filter(o => o !== it); G.S.scales += SCRAP[it.t]; return SCRAP[it.t] }
export function scrapAll() { let n = 0; for (const it of [...G.S.bag]) if (!it.t) n += scrap(it.u); return n }
