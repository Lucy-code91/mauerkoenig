// Simuliert eine aktive Spielerin und zeigt, wann welches Gebiet fällt.
// Aufruf: node sim/balance.mjs [Aktivität 0..1] [Stunden]
// CAL=1: Bosse fallen zu festen Zielzeiten, gibt passende REC-Werte aus
import * as G from '../src/state.js'
import { BUILD, GEAR, SKILLS, HEIR, GOALS, ACHIEV, area } from '../src/data.js'
const TARGET = [0.28, 0.8, 1.55, 2.5, 3.6, 4.8, 6.2, 7.3, 8.4, 9.5, 10.6, 11.7, 12.8]
const act = +(process.argv[2] ?? 0.75), hours = +(process.argv[3] ?? 14)
G.setState(G.fresh())
const S = G.S; let last = 0, lastBuy = 0, gap = 0; const rows = []
for (let t = 0; t < hours * 3600; t++) {
  G.tick(1)
  const hit = Math.min(1, G.D.bite / G.preyHp(S.area))
  if (Math.random() < 0.42 * act * (0.35 + 0.65 * hit)) { const k = area(S.area).prey[Math.floor(Math.random() * area(S.area).prey.length)]; const v = G.eatValue(k, 1.7); S.food += v.food; G.gainXp(v.xp); S.stats.prey++; G.questEvent('prey', k) }
  if (Math.random() < 0.1 * act) { S.glitter += G.spotValue(); S.stats.spots++; G.questEvent('spots'); G.rollFind(S.area, 0.05) }
  // Kämpfe: gut zwei Gegner pro Minute, passend zur eigenen Stufe innerhalb des Gebiets
  if (t > 240 && Math.random() < 0.045 * act) { const [a, b] = G.lvRange(S.area), L = Math.max(a, Math.min(b, S.lvl)); G.gainXp(G.foeXp(L, Math.random() < 0.08 ? 85 : 22)); S.stats.foes++; for (let k = 0; k < 4; k++) S.glitter += G.spotValue() * 0.4 }
  if (S.stats.foes > 3) S.stats.rescued = 1; S.stats.ring = Math.floor(t / 300); if (S.stats.foes > 12) S.stats.elites = 1; if (S.stats.foes > 20) S.stats.champs = 1
  if (Math.random() < 0.02 * act) { S.stats.sun++; G.questEvent('sun') }
  if (Math.random() < 0.01) { G.questEvent('combo', 12 + Math.random() * 14); S.stats.combo = Math.max(S.stats.combo, 15) }
  if (t % 8) continue
  let b = false
  for (let i = 0; i < 3; i++) G.claimQuest(i)
  G.claimGoal(); for (const k in ACHIEV) G.claimAch(k)
  while (S.sp) { const c = ['biss', 'biss', 'leben', 'panzer', 'bund', 'vorbild', 'gourmet', 'nase', 'lehre', 'waerme', 'tempo'].filter(k => S.lvl >= SKILLS[k].lvl && G.sk(k) < SKILLS[k].max); if (!G.learn(c[Math.floor(Math.random() * c.length)])) break }
  if (G.room() > 0) b = G.buyEgg() || b
  if (S.liz.length >= G.cap() - 1 && S.eggs.length < 2 && S.liz.length > 4) {
    const f = S.liz.filter(l => !G.busy(l.id)).sort((a, c) => c.r - a.r)
    if (G.room() <= 0) { const w = f[f.length - 1]; if (w && S.food > G.breedCost() && f.length > 3) G.emigrate(w.id) }
    for (let i = 0; i + 1 < f.length; i++) if (f[i].r === f[i + 1].r && f[i].r < 5) { b = G.breed(f[i], f[i + 1]) || b; break }
  }
  for (const j of ['jaeger', 'sammler', 'bauer', 'spaeher']) if (G.D.n[j] && G.trainCost(j) < S.food * 0.6) b = G.train(j) || b
  for (const g in GEAR) if (!S.owned.includes(g) && GEAR[g].area <= S.max) b = G.buyGear(g) || b
  const opts = [...Object.keys(BUILD).filter(k => G.bl(k) < (BUILD[k].max ?? 1e9)).map(k => [G.buildCost(k), () => G.build(k)]), ...['kopf', 'ruecken', 'krallen'].map(s => [G.slotCost(s) * (s === 'krallen' ? 0.7 : 1), () => G.polish(s)])].sort((a, c) => a[0] - c[0])
  b = opts[0][1]() || b
  const h = Object.keys(HEIR).filter(k => k !== 'blut').sort((a, c) => G.hr(a) - G.hr(c))[0]; G.inherit(h)
  for (let i = S.trips.length; i--;) G.claimTrip(i)
  if (S.max > 0) G.startTrip(t / 3600 < 1 ? 0 : 1)
  if (b) { gap = Math.max(gap, t - lastBuy); lastBuy = t }
  if (process.env.CAL ? t / 3600 >= TARGET[S.max] : G.D.bite * G.D.bossMul >= G.rec(S.area) * 0.95) {
    rows.push({ Gebiet: S.area + 1, 'min hier': Math.round((t - last) / 60), total: (t / 3600).toFixed(2) + 'h', Lvl: S.lvl, Biss: +(G.D.bite * G.D.bossMul).toPrecision(3), 'Futter/s': G.fmt(G.D.foodPs), 'Glitzer/s': G.fmt(G.D.glitPs), Volk: S.liz.length, Seltenste: Math.max(...S.liz.map(l => l.r)), Polit: Object.values(S.slot).join('/'), Ausb: Object.values(S.train).join('/'), Schuppen: S.scales, Funde: Object.keys(S.finds).length, 'längste Pause s': gap })
    G.beatBoss(S.area); S.area = S.max; last = t; gap = 0
  }
}
console.table(rows); console.log('Ende', { lvl: S.lvl, bite: G.fmt(G.D.bite), brauche: G.fmt(G.rec(S.area)), bosses: S.max })
