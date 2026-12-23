// Prüft die Übersetzung: Hat jeder deutsche Text ein englisches Gegenstück, stimmen die Platzhalter, bleibt etwas übrig?
// Aufruf: node sim/texte.mjs
import fs from 'node:fs'
import { parseAst } from 'vite'
import { EN } from '../src/en.js'
import { localise } from '../src/i18n.js'
import { TABLES } from '../src/data.js'
const dir = new URL('../src/', import.meta.url), used = new Set(), bad = []
const German = /[äöüßÄÖÜ«»]|\b(der|die|das|und|ein|eine|dein|du|bis|von|mit|nicht|ist|hier|neu|Stufe|alle|noch|kein|jetzt)\b|^[+−-]?\d+ % /
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && !['en.js', 'i18n.js'].includes(f))) {
  const src = fs.readFileSync(new URL(f, dir), 'utf8')
  const keys = n => n.type === 'Literal' ? [n.value] : n.type === 'ConditionalExpression' ? [...keys(n.consequent), ...keys(n.alternate)] : []
  const go = n => {
    if (Array.isArray(n)) return n.forEach(go); if (!n || typeof n !== 'object') return
    if (n.type === 'CallExpression' && n.callee.name === 'tr') { const k = keys(n.arguments[0]); if (!k.length) bad.push(`${f}: tr() ohne festen Text`); k.forEach(x => used.add(x)); return go(n.arguments.slice(1)) }
    const v = n.type === 'Literal' ? n.value : n.type === 'TemplateElement' ? n.value.cooked : null
    if (typeof v === 'string' && f !== 'data.js' && German.test(v.replace(/<[^>]*>/g, '')) && !['Züsi', 'Anzeige nicht erneuern'].includes(v)) bad.push(`${f}: nicht übersetzbar: ${v.slice(0, 80)}`)
    for (const k in n) if (typeof n[k] === 'object') go(n[k])
  }
  go(parseAst(src).body)
}
const id = /^(#|[a-z]+$)/ // Farben und Kennungen in Listen
localise(TABLES, (v) => { if (!id.test(v) || EN[v]) used.add(v); return v })
const slots = s => (s.match(/\{\d\}/g) || []).sort().join()
for (const k of used) if (!(k in EN)) bad.push('fehlt: ' + k); else if (slots(k) !== slots(EN[k])) bad.push('Platzhalter: ' + k)
for (const k in EN) if (!used.has(k)) bad.push('nicht mehr gebraucht: ' + k)
console.log(bad.length ? bad.join('\n') : `Alles übersetzt (${used.size} Texte).`); process.exit(bad.length ? 1 : 0)
