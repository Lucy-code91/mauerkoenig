const run = require('./lib.cjs')
const go = (loc, vp) => run(async p => { const w = t => p.waitForTimeout(t), st = () => p.evaluate(() => [G.S.bag.length, G.S.scales, U.ui.modal]), act = async a => { await p.locator(`[data-act=${a}]:visible`).first().click(); await w(500) }
  await p.goto(run.U + '?slot=1'); await w(2500); await run.voll(p); await p.evaluate(() => { G.S.seen.bau = 1; U.ui.modal = false; document.querySelector('#modal').hidden = true; for (const t of [0, 0, 1, 2, 0, 1]) Lo.stow(Lo.roll(t, 30)) })
  await p.locator('[data-tab]').first().click(); await w(300); await p.locator('[data-sub=gear]').click(); await w(400); await p.locator('.bag button.t2').click(); await w(300); console.log(loc, 'Start', await st())
  await act('scrap'); await p.screenshot({ path: `/tmp/v3/m/z1${loc}.png` }); await act('ok'); console.log('Behalten', await st())
  await act('scrap'); await act('scrap1'); console.log('Zerlegt', await st(), await p.locator('.bag button.t2').count())
  await act('scrapAll'); await p.screenshot({ path: `/tmp/v3/m/z2${loc}.png` }); await act('scrapAll1'); console.log('Alle', await st(), 'Menü offen', await p.locator('#sheet').isVisible())
}, { locale: loc, viewport: vp })
go('de-CH', { width: 412, height: 839 }).then(() => go('en-GB', { width: 360, height: 640 }))
