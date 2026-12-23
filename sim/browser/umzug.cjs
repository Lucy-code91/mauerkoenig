const run = require('./lib.cjs'), fs = require('fs'), alt = fs.readFileSync('/tmp/v3/v2stand.json', 'utf8')
const T = lang => run(async (p, cx) => {
  const W8 = t => p.waitForTimeout(t), ev = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: `m/${lang}-${n}.png` })
  await p.addInitScript(([s, l]) => { if (!localStorage.getItem('da')) { localStorage.setItem('da', 1); localStorage.setItem('mk2-1', s); localStorage.setItem('mk2-sprache', l); localStorage.setItem('mk2-last', '1') } }, [alt, lang])
  await p.goto(run.U); await W8(3000); await shot('titel'); await p.click('[data-t=v2]'); await W8(2500); await shot('start')
  console.log(await ev(() => [G.S.lvl, G.S.v3, G.D.bite, G.D.hp, G.S.party, JSON.stringify(Object.keys(localStorage))]))
  for (let i = 0; i < 6; i++) { const b = await p.$('#modal:not([hidden]) [data-act=ok]'); if (!b) break; await W8(300); console.log('M', (await ev(() => document.querySelector('#card h2')?.textContent))); await b.click() } await W8(3500); console.log('Hinweis:', await ev(() => document.querySelector('#modal').hidden ? '' : document.querySelector('#card').innerText)); await shot('hinweis'); await ev(() => document.querySelector('#card [data-act=ok]')?.click())
  // Gespräch mit Stufe-5-Begleiter
  await ev(() => { G.S.liz[0].c.m = 0; for (const s of [1, 2, 3, 4, 5, 6]) { const r = P.talk(P.list[0]); (window.gs ||= []).push(r.txt); if (s === 3) G.S.liz[0].c.w.have = 9 } }); console.log(await ev(() => [gs, G.nameOf(G.S.liz[0])]))
  // Alle Szenen der Reihe nach
  const N = await ev(() => { performance.now = (q => () => q += 400)(0); G.S.bau.best = 10; G.S.bau.runs = 9; Object.assign(G.S.stats, { katze: 1, minis: 400, raub: 5, rare: 20, sun: 50, saved: 20 }); G.S.story.c = { quelle: 9 }; return St.SCENES.map(s => s.id) })
  for (const id of N.filter(i => /1$/.test(i) && i !== 'o1').concat(N.filter(i => !/1$/.test(i) && i !== 'o2'), ['o1', 'o2'])) { await ev(i => St.play(i), id); let n = 0; while (await ev(() => !!U.ui.scene) && n++ < 9) { if (id === 'o1' && n < 6) await p.waitForTimeout(n === 1 ? 250 : 0), n === 1 && await shot('olm'); await ev(() => document.querySelector('[data-sz=go]').click()) } }
  console.log(await ev(() => [Object.keys(G.S.story.seen).length, G.S.story.ende, G.S.frd.map(f => [f.name, f.r, f.tail, f.c.bond]), G.S.party]))
  await ev(() => U.open('album', 'story')); await W8(300); await shot('gesch'); await ev(() => U.open('held', 'skill')); await W8(300); await shot('skill'); await ev(() => { U.close(); save() })
  console.log('V2 unverändert:', await ev(s => localStorage.getItem('mk2-1') === s, alt)); await p.reload(); await W8(1500); console.log('Titel danach V2-Angebot:', !!(await p.$('[data-t=v2]'))); await p.click('[data-t=go]'); await W8(1500); console.log(await ev(() => [G.S.lvl, G.S.frd.length, G.S.story.ende]))
  // Codes
  console.log('Code:', await ev(async s => { const m = await import('/mauerkoenig/src/slots.js'); document.querySelector('#card [data-act=ok]')?.click(); U.open('album', 'set'); document.querySelector('#code').value = btoa(unescape(encodeURIComponent(s))); document.querySelector('[data-act=import]').click(); return 1 }, alt).catch(e => 'neu geladen')); await W8(2500); await p.click('[data-t=go]'); await W8(1500); console.log(await ev(() => [G.S.name, G.S.frd.length]))
  await ev(() => { document.querySelector('#card [data-act=ok]')?.click(); G.S.lvl = 12; U.open('album', 'set'); document.querySelector('[data-act=export]').click(); window.k = document.querySelector('#code').value; G.S.lvl = 3 }); console.log(await ev(() => k.slice(0, 8)))
}, { locale: lang === 'en' ? 'en-GB' : 'de-CH', viewport: lang === 'en' ? { width: 360, height: 640 } : { width: 390, height: 780 }, deviceScaleFactor: 1.5 })
T('de').then(() => T('en'))
