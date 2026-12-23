// Starke Figur im tiefen Bau: node tief.cjs [Starttiefe,…] [Läufe], geht weiter bis zum K. o. (oder bis 14000 Schritte)
const run = require('./lib.cjs')
run(async p => {
  await p.goto(run.U + '?slot=1'); await p.waitForTimeout(2500); await run.voll(p)
  await p.evaluate(() => {
    U.ui.modal = false; document.querySelector('#modal').hidden = true
    let q = 0; performance.now = () => q += 400; window.set = lvl => { const S = G.S; S.lvl = lvl; S.xp = 0; S.max = Math.floor(G.lvIdx(lvl)); S.slot = { kopf: 0, ruecken: 0, krallen: 0 }; S.skills = { sprint: 2, wirbel: 2, zunge: 2, leben: Math.floor(lvl / 5) }; S.fund = { kopf: null, ruecken: null, krallen: null }; S.bag = []; S.pity = 0; G.derive(); while (G.D.bite < G.biteAt(lvl) * 0.95) { S.slot.krallen++; G.derive() } W.syncPals() }
    window.bot = (d, stopRoom, stopT) => { // spielt bis Ende oder Halt
      const w = W.w; if (d) { B.start(d); w.log = [] } let n = 0, last = w.bau?.n, t0 = 0
      while (w.bau && n++ < 14000) {
        const Q = w.bau, h = w.hero; if (Q.n !== last) { last = Q.n } if (stopRoom && Q.kind === stopRoom && Q.t > stopT) return 'halt'
        if (U.ui.scene) { document.querySelector('[data-sz=skip]')?.click(); continue }
        const dg = F.danger(h), foes = w.foes.filter(e => !e.dead); let to = null
        const rock = w.rain.find(z => Math.hypot(z.x - h.x, z.y - h.y) < z.r + 14)
        if (dg !== null && Math.random() < 0.8) to = { x: h.x + Math.cos(dg) * 90, y: h.y + Math.sin(dg) * 90 }; else if (rock) to = { x: h.x + (h.x - rock.x || 1) * 5, y: h.y + (h.y - rock.y) * 5 }
        else if (Q.kind === 'katze' && Q.st === 'go') to = Q.L.bushes.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]
        else if (Q.dieb) to = Q.dieb.z; else if (Q.kind === 'schatz' && Q.st === 'go') to = Q.chest; else if (Q.kind === 'quelle' && Q.st === 'go') to = Q.spring
        else if (foes.length) { const e = foes.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0], dz = e.st === 'dizzy' || e.mini || w.t % 5 < 3.4; const a = Math.atan2(h.y - e.y, h.x - e.x); to = dz ? e : { x: e.x + Math.cos(a) * 150, y: e.y + Math.sin(a) * 150 }; if (Math.hypot(e.x - h.x, e.y - h.y) < 90) W.cast('wirbel') }
        else if (Q.kind === 'steine' && Q.st === 'go') { if (Q.seq.st === 'play') { const s = Q.L.stones[Q.seq.l[Q.seq.pos]]; h.teleport(s.x, s.y) } }
        else if (Q.st === 'exit') to = Q.up
        if (Q.guest?.liz && (Q.st !== 'go' || Q.kind === 'quelle')) to = Q.guest.liz
        if (to) { const d = Math.hypot(to.x - h.x, to.y - h.y) || 1; w.joy = d > 12 ? { x: (to.x - h.x) / d, y: (to.y - h.y) / d, m: 1 } : null } else w.joy = null
        w.stop = 0; const hp = w.hp; W.update(1 / 30); t0 += 1 / 30
        if (U.ui.modal) { const b = document.querySelector('[data-act=boon]'); if (b) { U.ui.modalAt = -999; b.click() } else { U.ui.modal = false; document.querySelector('#modal').hidden = true } }
        const N = w.near; if (N?.k === 'szene') { const q = Q.guest; W.on.use(); document.querySelector('[data-sz=skip]')?.click() } else if (N?.k === 'tiefer') { w.log.push('T' + Q.d + ' ' + Q.kind + ' ' + Math.round(Q.t) + 's ' + Math.round(w.hp / G.D.hp * 100) + '%'); if (Q.n === 7 && !window.weiter) { const r = B.end(0); return { t: Math.round(t0), log: w.log.join(', '), items: r.items.map(i => i.t).join(''), g: G.fmt(r.glitter) } } B.next() }
        if (!w.bau) return { tot: 1, t: Math.round(t0), log: w.log.join(', ') }
      } return { endlos: 1, kind: w.bau?.kind, st: w.bau?.st, foes: w.foes.length }
    }
  })
  for (const d of (process.argv[2] || '46').split(',').map(Number)) for (let i = 0; i < +(process.argv[3] || 3); i++) {
    const r = await p.evaluate(d => {
      window.weiter = 1; set(150); const S = G.S; Object.assign(S.skills, { leben: 25, panzer: 12, bund: 15, tempo: 10, wirbel: 5, sprint: 5, zunge: 5, doppel: 1 }); S.slot.krallen = 0; G.derive(); while (G.D.bite < G.biteAt(150) * 0.95) { S.slot.krallen++; G.derive() }
      B.start(d); W.w.log = []; const l = W.w.log, r = bot(0); document.querySelector('#modal').hidden = true; U.ui.modal = false; U.ui.scene = 0; return { r, l } }, d)
    const by = {}; for (const x of r.l) { const [t, , s, h] = x.split(' '); (by[t] ||= []).push([parseInt(s), parseInt(h)]) }
    console.log('Start', d, r.r.tot ? 'K. o.' : JSON.stringify(r.r), Object.entries(by).map(([t, a]) => `${t}: ${a.reduce((q, x) => q + x[0], 0)}s, tiefstes Leben ${Math.min(...a.map(x => x[1]))}% (${a.length} Räume)`).join(' | '))
  }
}, { deviceScaleFactor: 1.5 })
