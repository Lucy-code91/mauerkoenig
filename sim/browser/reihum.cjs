const run = require('./lib.cjs') // nur laufen und stehen bleiben, ohne zu reden
run(async p => { const w = t => p.waitForTimeout(t); await p.goto(run.U + '?slot=1'); await w(2500); await run.voll(p)
  await p.evaluate(() => { G.S.seen.bau = 1; U.ui.modal = false; document.querySelector('#modal').hidden = true; W.load(0); const c = W.chunk(0); W.w.hero.teleport(c.nest.x + 20, c.nest.y + 330); W.w.eventT = 999; W.w.day = 60; W.syncPals(); setInterval(() => { W.w.foes.length = 0; W.w.prey.length = 0 }, 50) })
  const o = []; for (let i = 0; i < 8; i++) { await p.evaluate(i => { W.w.joy = { x: i % 2 ? 1 : -1, y: 0, m: 1 } }, i); await w(900); await p.evaluate(() => { W.w.joy = null }); const t = Date.now(); await p.waitForSelector('#ctx:not([hidden])', { timeout: 9000 }); const n = await p.locator('#ctx').innerText(), ms = Date.now() - t; await w(1500); o.push(n + ' (' + ms + ' ms)' + (n === await p.locator('#ctx').innerText() ? '' : ' WECHSELT!')) } console.log(o.join('\n'))
})
