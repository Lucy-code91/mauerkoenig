// Gelände zeichnen lassen: im Hintergrund-Prozess, sonst hier
import { makeGround } from './art.js'
import { layout } from './land.js'
const wait = new Map(); let worker = null
const here = i => setTimeout(() => { const f = wait.get(i); wait.delete(i); f?.(makeGround(layout(i))) }, 0)
try { if (typeof OffscreenCanvas !== 'undefined') { worker = new Worker(new URL('./ground.worker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { const f = wait.get(e.data.i); wait.delete(e.data.i); f ? f(e.data.b) : e.data.b.close() }; worker.onerror = () => { worker = null; for (const i of wait.keys()) here(i) } } } catch { worker = null }
export function ground(i, done) { if (wait.has(i)) return; wait.set(i, done); worker ? worker.postMessage(i) : here(i) }
