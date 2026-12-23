const run = require('./lib.cjs')
run(async p => { await p.goto(run.U + '?slot=1'); await p.waitForTimeout(2500); await run.voll(p)
  for (const a of [0, 2, 5, 7]) console.log(a, JSON.stringify(await p.evaluate(async a => {
    const w = W.w, S = G.S; for (let i = 0; i < 12; i++) S.nests[i] = 1; S.max = 8; S.lvl = [12, 26, 48, 70][[0, 2, 5, 7].indexOf(a)]; G.derive(); W.load(a); w.hp = G.D.hp; const s0 = { foes: S.stats.foes, prey: S.stats.prey, loot: S.stats.loot }; let ko = 0, on = W.on.ko; const T0 = S.lvl
    for (let t = 0, tick = 0; t < 600; t += 1 / 30, tick++) { if (U.ui.modal || U.ui.scene) { U.ui.modal = false; document.querySelector('#modal').hidden = true; document.querySelector('[data-sz=skip]')?.click() }
      const h = w.hero, D = (q) => Math.hypot(q.x - h.x, q.y - h.y), foes = w.foes.filter(e => !e.dead && D(e) < 420).sort((x, y) => D(x) - D(y)), dg = F.danger?.(h); let to
      if (w.hp < 1 || w.dizzy > 0) ko++
      if (w.hp < G.D.hp * 0.3) to = W.chunk(a).nest; else if (foes[0]) { const e = foes[0], dz = e.st === 'dizzy' || t % 5 < 3; const q = Math.atan2(h.y - e.y, h.x - e.x); to = dz ? e : { x: e.x + Math.cos(q + .4) * 150, y: e.y + Math.sin(q + .4) * 150 } } else { const c = W.chunk(a); const z = Math.floor(t / 20); to = { x: c.ox + 200 + (z * 397) % (c.w - 400), y: c.oy + 200 + (z * 613) % (c.h - 400) } }
      const d = Math.hypot(to.x - h.x, to.y - h.y) || 1; w.joy = d > 12 ? { x: (to.x - h.x) / d, y: (to.y - h.y) / d, m: 1 } : null; for (const k of ['wirbel', 'zunge', 'sprint']) if (foes[0] && D(foes[0]) < 90 && Math.random() < .05) W.cast(k); w.stop = 0; W.update(1 / 30); if (tick % 900 === 0) await new Promise(r => setTimeout(r, 30)) }
    return { stufe: T0 + '→' + S.lvl, gegner: S.stats.foes - s0.foes, beute: S.stats.prey - s0.prey, funde: S.stats.loot - s0.loot, bag: S.bag.map(i => i.t).join('') , legs: Object.keys(S.legs) } }, a)))
  await p.screenshot({ path: 'm/garten.png' }) })
