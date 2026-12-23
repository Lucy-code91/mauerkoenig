const { chromium, devices } = require('playwright')
module.exports = async (fn, o = {}) => {
  const b = await chromium.launch({ args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] }), d = { ...devices['Pixel 7'], defaultBrowserType: undefined }, cx = await b.newContext({ ...d, locale: 'de-CH', ...o }), p = await cx.newPage(), errs = []
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => m.text().startsWith('Stufe') ? console.log(m.text()) : m.type() === 'error' && errs.push('K ' + m.text()))
  try { await fn(p, cx) } catch (e) { console.log('TEST-ABBRUCH', e.message.slice(0, 600)) }
  console.log('Fehler:', [...new Set(errs)].slice(0, 8)); await b.close()
}
module.exports.U = 'http://127.0.0.1:5177/mauerkoenig/'
// fertiger Stand mitten im Spiel
module.exports.voll = p => p.evaluate(async () => {
  let s = 7; const R0 = Math.random; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647
  const S = G.S; Object.assign(S, { lvl: 26, sp: 3, food: 3.3e6, glitter: 1.2e7, scales: 63, max: 8, goal: 18 }); Object.assign(S.stats, { prey: 900, spots: 210, hatched: 50, bosses: 7, foes: 88, elites: 9, ring: 11, champs: 3, rescued: 1, time: 9000, combo: 22 }); S.seen = { offen: 1, v2: 1, tippen: 9, dizzy: 1, panzer: 1 }; for (let i = 0; i < 12; i++) S.seen['a' + i] = 1
  for (let i = 0; i < 10; i++) { const l = G.makeLiz(i % 6, ['jaeger', 'sammler', 'spaeher', 'bauer'][i % 4]); l.seed = i * 11; l.trait = ['mutig', 'gesellig', 'glueck', 'neugierig', 'sonnig', 'fleissig'][i % 6] }
  Object.assign(S.skills, { sprint: 2, wirbel: 2, zunge: 2, tarn: 1, ruf: 1, biss: 5 }); for (let i = 1; i < 8; i++) S.nests[i] = 2; S.build = { ritzen: 5, terrasse: 4, lager: 3 }; G.derive(); G.join(S.liz[0].id); G.join(S.liz[3].id); S.owned.push('helm', 'cape', 'dorn'); S.worn = { kopf: 'helm', ruecken: 'cape', krallen: 'dorn' }; G.derive(); U.refreshHero(); U.buildActs(); W.syncPals(); Math.random = R0
})
