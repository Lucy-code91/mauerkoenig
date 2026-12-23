// Bau: Stufe frei wählbar, keine Verstärkungen, Schlussbild ohne Einzelkarten, Legendäre werden nie von selbst zerlegt
const run = require('./lib.cjs')
run(async p => {
  await p.goto(run.U + '?slot=1'); await p.waitForTimeout(2500); await run.voll(p)
  await p.evaluate(() => { U.ui.modal = false; document.querySelector('#modal').hidden = true; G.S.bag = []; G.S.seen.bau = 1; U.ui.depth = 0; const e = B.entrance(); W.w.hero.teleport(e.x, e.y + 20) }); await p.waitForTimeout(900); await p.evaluate(() => W.on.use()); await p.waitForTimeout(500)
  const t = () => p.evaluate(() => document.querySelector('.tiefe div').innerText.replace(/\n/g, ' / ')), tap = async a => { await p.click(`.tiefe [data-act=depth][data-arg="${a}"]`); await p.waitForTimeout(120) }
  console.log('Tür:', await t()); await p.screenshot({ path: '/tmp/v3/m/tuer.png' }); await tap(10); await tap(10); await tap(1); await tap(-1); console.log('+20:', await t()); await p.screenshot({ path: '/tmp/v3/m/tuer2.png' })
  await p.click('#card [data-act=bau]'); await p.waitForTimeout(1500); console.log('drin:', await p.evaluate(() => [W.w.bau.d, W.w.bau.Lv, 'Fenster ' + !!U.ui.modal, 'gemerkt ' + G.S.bau.wahl].join(', ')))
  console.log(await p.evaluate(() => { const w = W.w; for (let i = 0; i < 7; i++) B.next(); const o = 'nach 7 Räumen Tiefe ' + w.bau.d; for (let i = 0; i < 45; i++) w.bau.items.push(Lo.roll(i % 3 ? i % 2 : 2, 60)); B.end(0); return o }))
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/v3/m/ende.png' })
  console.log(await p.evaluate(() => `Beutel ${G.S.bag.length}, davon legendär ${G.S.bag.filter(i => i.x).length} (von 15), Rest ${Lo.filled()}, Karten ${Be.queue.length}`))
  await p.evaluate(() => { U.ui.modalAt = -999; document.querySelector('#modal [data-act=ok]').click(); U.open('held', 'gear') }); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('.bag').previousElementSibling.previousElementSibling.scrollIntoView()); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/v3/m/beutel.png' })
}, { deviceScaleFactor: 1 })
