const run = require('./lib.cjs')
run(async p => { const w = t => p.waitForTimeout(t); await p.goto(run.U + '?slot=1'); await w(2500); await run.voll(p); await p.evaluate(() => { G.S.seen.bau = 1; U.ui.modal = false; document.querySelector('#modal').hidden = true; W.load(0); const c = W.chunk(0); W.w.hero.teleport(c.nest.x + 20, c.nest.y + 330); W.w.eventT = 999; W.w.day = 60; W.syncPals(); setInterval(() => { W.w.foes.length = 0; W.w.prey.length = 0 }, 50) }); await w(3500)
  const zu = () => p.evaluate(() => { U.ui.modalAt = -999; document.querySelector('#card [data-act=ok]').click() }), titel = () => p.evaluate(() => U.ui.modal ? document.querySelector('#card h2').innerText : null)
  for (let i = 0; i < 5; i++) { await p.waitForSelector('#ctx:not([hidden])', { timeout: 15000 }); console.log(await p.locator('#ctx').innerText()); await p.locator('#ctx').tap(); await w(400); console.log('  →', await titel()); await zu(); await w(700) }
  for (const n of [0, 1]) { const q = await p.evaluate(n => { const q = P.list[n]; W.tap(q.x, q.y); return q.l.name }, n); await w(400); console.log('angetippt', q, '→', await titel()); if (await titel()) await zu(); await w(600) }
})
