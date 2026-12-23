// Sprache: Deutsch (Quelle) oder britisches Englisch. Jeder Text steht im Programm auf Deutsch als tr('…'),
// die Übersetzung in en.js. Prüfen: node sim/texte.mjs
import { EN } from './en.js'
const KEY = 'mk3-sprache'
const pick = () => { try { const s = localStorage.getItem(KEY) || localStorage.getItem('mk2-sprache'); if (s === 'de' || s === 'en') return s } catch {} const n = globalThis.document && globalThis.navigator?.language; return !n || /^de/i.test(n) ? 'de' : 'en' }
export const lang = pick(), en = lang === 'en'
const fill = (s, a) => a.length ? s.replace(/\{(\d)\}/g, (_, i) => a[i]) : s
// «1 scales» wird zu «1 scale»
const one = s => s.replace(/(^|[^\d.,])1 (scale|lizard|find|place|quest|round|group|foe|spot)s\b/g, '$11 $2')
export const tr = (s, ...a) => en ? one(fill(EN[s] ?? s, a)) : fill(s, a)
export const quote = s => en ? `‘${s}’` : `«${s}»`
export const dec = s => en ? String(s) : String(s).replace('.', ',')
export function setLang(l) { try { localStorage.setItem(KEY, l) } catch {} location.reload() }
// Übersetzt alle Textfelder der Inhaltstabellen an Ort und Stelle
export const FIELDS = ['name', 'what', 'eff', 'tip', 'intro', 'win', 'act', 'ask', 'say', 'done', 'idle', 'item', 't', 'of']
export function localise(o, f = (v => tr(v))) { for (const k in o) { const v = o[k]; if (v && typeof v === 'object') localise(v, f); else if (typeof v === 'string' && (Array.isArray(o) || FIELDS.includes(k) )) o[k] = f(v) } }
