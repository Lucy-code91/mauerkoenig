const run = require('./lib.cjs')
run(async (p, cx) => {
  const W8 = t => p.waitForTimeout(t); await p.goto(run.U + '?slot=1'); await W8(3000); await run.voll(p); await p.evaluate(() => { G.S.seen.bau = 1; U.ui.modal = false; document.querySelector('#modal').hidden = true })
  const s = await cx.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await s.send('Profiler.enable')
  for (const [i, d] of [[3, 60], [4, 60], [0, 300]]) { await p.evaluate(([i, d]) => { W.load(i); W.w.day = d; W.syncPals(); W.w.inv = 1e3; clearInterval(window.iv); let n = 0; window.iv = setInterval(() => { n++; W.w.joy = { x: Math.cos(n / 20), y: Math.sin(n / 20), m: 1 } }, 30) }, [i, d]); await W8(2000); await s.send('Profiler.start'); await W8(4000); const { profile: P } = await s.send('Profiler.stop')
    const self = {}, dt = P.timeDeltas, id = Object.fromEntries(P.nodes.map(n => [n.id, n])); P.samples.forEach((x, k) => { const n = id[x].callFrame, q = n.functionName + ' ' + n.url.split('/').pop().split('?')[0] + ':' + n.lineNumber; self[q] = (self[q] || 0) + dt[k] / 1000 })
    console.log('--', i, d); for (const [k, v] of Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 16)) console.log(Math.round(v) + ' ms', k) }
})
