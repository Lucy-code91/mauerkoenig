// Übernahme der alten Stände am fertigen Build im Hub: node sim/browser/hauptversion.cjs
const run = require('./lib.cjs'), st = JSON.parse(require('fs').readFileSync(__dirname + '/v2stand.json', 'utf8')), H = 'http://127.0.0.1:5173/mauerkoenig/'
const alt = (n, name) => JSON.stringify({ ...st, name }), inh = p => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => /^mk[23]-(\d|last|geholt)$/.test(k)).sort().map(k => { const v = localStorage.getItem(k); try { const s = JSON.parse(v); return [k, s.name ? s.name + ' St.' + s.lvl : v] } catch { return [k, v] } })))
const test = (name, set, f) => run(async p => { await p.goto(H + 'icon-192.png'); await p.evaluate(s => { for (const k in s) localStorage.setItem(k, s[k]) }, set); await p.goto(H); await p.waitForTimeout(2000); console.log('\n' + name, JSON.stringify(await inh(p))); await f?.(p) })
;(async () => {
  const a = alt(1, 'Eins'), b = alt(3, 'Drei')
  await test('Kollege, nur V2:', { 'mk2-1': a, 'mk2-3': b, 'mk2-last': '3' }, async p => { await p.screenshot({ path: '/tmp/v3/m/hv.png' }); console.log('unverändert', await p.evaluate(([a, b]) => localStorage.getItem('mk2-1') === a && localStorage.getItem('mk2-3') === b, [a, b])); await p.locator('[data-t=go]').first().tap(); await p.waitForTimeout(3500); await p.screenshot({ path: '/tmp/v3/m/hv2.png' }); console.log('Karte:', (await p.locator('#card').innerText()).slice(0, 120).replace(/\n/g, ' ')); await p.evaluate(() => document.querySelector('#card [data-act=ok]').click()); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/v3/m/hv3.png' }); console.log((await p.locator('#card').innerText()).slice(0, 90).replace(/\n/g, ' ')) })
  const s3 = JSON.stringify({ ...st, name: 'Gross', v3: 1, aus: 1 }), klein = JSON.stringify({ ...st, name: 'Klein', lvl: 8, v3: 1 })
  await test('V3 schon benutzt:', { 'mk2-1': a, 'mk3-1': klein, 'mk3-2': s3, 'mk3-last': '2' }, async p => console.log('Angebot alter Stand:', await p.locator('.uv2').count()))
  await test('Neu:', {}, async p => { await p.goto('http://127.0.0.1:5173/mauerkoenig-v3/'); console.log('alte Adresse →', p.url()) })
})()
