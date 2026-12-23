const run = require('./lib.cjs')
run(async p => {
  await p.goto(run.U + '?slot=1'); await p.waitForTimeout(2500); await run.voll(p)
  const r = await p.evaluate(async () => {
    G.S.seen.bau = 1; U.ui.modal = false; document.querySelector('#modal').hidden = true
    const D = await import('/mauerkoenig/src/data.js'), M = await import('/mauerkoenig/src/macht.js')
    const w = W.w, out = {}
    const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 100))
    const feld = (dist = 45, n = 4) => { W.load(0); const c = W.chunk(0), x = c.ox + c.w / 2, y = c.oy + c.h * 0.6; w.eventT = 999; w.foes.length = 0; w.prey.length = 0; w.hero.teleport(x, y); w.hero.a = 0; w.hp = G.D.hp; w.joy = { x: 0, y: 0, m: 0 }; for (const k in w.cd) w.cd[k] = 0; w.sun = 0; w.tarn = 0; w.dash = 0; w.inv = 0; w.combo = 0; w.day = 60; M.clear()
      const E = []; for (let i = 0; i < n; i++) { const a = (i / n - 0.5) * 1.2; const e = F.make('laufk', 26, c, { x: x + Math.cos(a) * dist, y: y + Math.sin(a) * dist }); if (!e) continue; e.hp = e.max = 1e7; e.alpha = 1; if (!w.foes.includes(e)) w.foes.push(e); E.push(e) } return E }
    const step = (s, f) => { for (let t = 0; t < s; t += 1 / 60) { w.inv = Math.max(w.inv, 0.2); f?.(t); W.update(1 / 60) } }
    const lost = E => Math.round(E.reduce((a, e) => a + 1e7 - e.hp, 0))
    const G0 = { fund: { ...G.S.fund } }
    const mit = (leg, dir, boon, f) => { G.S.fund = {}; G.S.dir = dir || {}; if (leg) { const s = D.LEGS[leg].slot; G.S.fund[s] = { u: 1, t: 2, s, L: 26, p: [], x: leg, b: leg } } G.derive(); const v = f(); return v }
    const vgl = (name, L, f) => { const a = mit(null, L.base, null, f), b = mit(L.leg, L.dir || L.base, L.boon, f); out[name] = JSON.stringify(a) + ' → ' + JSON.stringify(b) }
    const bild = []
    const cast = (id, s = 2, d = 45) => () => { const E = feld(d); W.cast(id); step(s); return lost(E) }
    vgl('dir sprint weit', { dir: { sprint: 'weit' } }, () => { feld(500); const x = w.hero.x; W.cast('sprint'); step(1); return Math.round(w.hero.x - x) })
    vgl('dir sprint ramm', { dir: { sprint: 'ramm' } }, cast('sprint', 0.6, 60))
    vgl('dir zunge peitsche', { dir: { zunge: 'peitsche' } }, cast('zunge', 0.3, 215))
    vgl('dir zunge gift', { dir: { zunge: 'gift' } }, cast('zunge', 5, 120))
    vgl('dir wirbel wind', { dir: { wirbel: 'wind' } }, cast('wirbel', 2, 70))
    vgl('dir wirbel beben', { dir: { wirbel: 'beben' } }, () => { const E = feld(140); W.cast('wirbel'); W.update(1 / 60); return [lost(E), E.map(e => e.st)[0], +(E[0].t || 0).toFixed(1)] })
    vgl('dir tarn schatten', { dir: { tarn: 'schatten' } }, () => { feld(500, 0); w.hp = 50; W.cast('tarn'); const x = w.hero.x; step(2, () => w.joy = { x: -1, y: 0, m: 1 }); return [Math.round(x - w.hero.x), Math.round(w.hp)] })
    vgl('dir tarn hinterhalt', { dir: { tarn: 'hinterhalt' } }, () => [M.ambush(), (w.tarn = 3, M.ambush()), (w.tarn = 0)])
    vgl('dir ruf schutz', { dir: { ruf: 'schutz' } }, () => { feld(500, 0); w.hp = 50; W.cast('ruf'); return Math.round(w.hp) })
    vgl('dir ruf jagd', { dir: { ruf: 'jagd' } }, cast('ruf', 5, 200))
    vgl('leg glutfinger', { leg: 'glutfinger' }, () => { const E = feld(60); W.cast('sprint'); step(3); return lost(E) })
    vgl('leg frosch', { leg: 'frosch' }, () => { const E = feld(120); W.cast('zunge'); return E.map(e => Math.round(Math.hypot(e.x - w.hero.x, e.y - w.hero.y))) })
    vgl('leg kapuze', { leg: 'kapuze' }, () => { w.tarn = 3; const a = M.ambush(); w.tarn = 0; return a })
    vgl('leg sonne', { leg: 'sonne' }, () => { const E = feld(45, 1); w.hp = 50; w.sun = 1; M.killed(E[0]); return [Math.round(w.hp), w.sun] })
    vgl('leg klette', { leg: 'klette' }, () => { const E = feld(150); W.cast('wirbel'); return E.map(e => Math.round(Math.hypot(e.x - w.hero.x, e.y - w.hero.y))) })
    vgl('leg igel', { leg: 'igel' }, () => { const E = feld(45, 1); M.hurt(E[0]); return lost(E) })
    vgl('leg puste', { leg: 'puste' }, () => { feld(500, 0); w.cd.ruf = 10; M.dodged(); return w.cd.ruf })
    vgl('leg knall', { leg: 'knall' }, () => { const E = feld(60); M.tailBoom(w.hero.x, w.hero.y); return lost(E) })
    const bite5 = () => { const E = feld(60); for (let i = 0; i < 20; i++) M.bite(E[0]); return [lost(E.slice(1)), Math.round(1e7 - E[0].hp)] }
    vgl('leg bernstein', { leg: 'bernstein' }, bite5)
    vgl('leg rudel', { leg: 'rudel' }, () => { const E = feld(60); for (let i = 0; i < 10; i++) { M.bite(E[0]); step(0.3) } return lost(E) })
    vgl('leg reif', { leg: 'reif' }, () => { const E = feld(60); M.bite(E[0]); return Object.entries(E[0]).filter(([k, v]) => /slow|frost|reif|kalt/.test(k)).join() })
    vgl('leg stern', { leg: 'stern' }, () => { const E = feld(60); M.killed(E[0]); step(4); return lost(E) })
    // alles zusammen, Zeichnen inklusive
    window.requestAnimationFrame = raf
    return out
  }); console.log(Object.entries(r).map(([k, v]) => k + ': ' + v).join('\n'))
})
