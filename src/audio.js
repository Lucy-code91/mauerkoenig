// Kleiner Synthesizer: Effekte und ruhige Zufallsmusik, ohne Dateien
import * as G from './state.js'
let ac, out, mus, next = 0, step = 0, mood = 0
export function unlock() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return
  ac = new A(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination)
  mus = ac.createGain(); mus.gain.value = 0.3; const d = ac.createDelay(), f = ac.createGain(); d.delayTime.value = 0.33; f.gain.value = 0.3; mus.connect(out); mus.connect(d); d.connect(f); f.connect(d); f.connect(out)
  setInterval(music, 120)
}
export const suspend = () => ac?.suspend()
export const resume = () => ac?.resume()
export const setMood = m => { mood = m }
function note(fr, dur, type = 'sine', vol = 0.2, slide = 1, at = 0, dest = out) {
  const t = Math.max(ac.currentTime, at || 0), o = ac.createOscillator(), g = ac.createGain()
  o.type = type; o.frequency.setValueAtTime(fr, t); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(Math.max(20, fr * slide), t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02)
}
const P = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28], hz = (n, b = 392) => b * Math.pow(2, n / 12)
const FX = {
  eat: n => { note(hz(P[Math.min(12, n | 0)]), 0.13, 'triangle', 0.24, 1.15); note(170, 0.06, 'square', 0.05, 0.5) },
  bite: () => note(150, 0.09, 'square', 0.1, 0.5),
  chomp: () => { note(210, 0.07, 'square', 0.13, 0.4); note(95, 0.1, 'triangle', 0.3, 0.5) },
  tock: () => { note(700, 0.05, 'triangle', 0.12, 0.6); note(240, 0.06, 'square', 0.05, 0.7) },
  down: () => { note(260, 0.28, 'triangle', 0.25, 0.3); [7, 12, 16].forEach((n, i) => note(hz(n, 523), 0.14, 'triangle', 0.17, 1, ac.currentTime + 0.05 + i * 0.05)) },
  spit: () => note(480, 0.14, 'sawtooth', 0.09, 0.35),
  glitter: () => [0, 7, 12].forEach((n, i) => note(hz(n, 988), 0.2, 'sine', 0.13, 1, ac.currentTime + i * 0.05)),
  buy: () => [0, 4, 7].forEach((n, i) => note(hz(n, 523), 0.16, 'triangle', 0.2, 1, ac.currentTime + i * 0.055)),
  no: () => note(150, 0.12, 'triangle', 0.15, 0.8),
  tap: () => note(620, 0.05, 'sine', 0.1, 0.8),
  level: () => [0, 4, 7, 12, 16].forEach((n, i) => note(hz(n, 523), 0.35, 'triangle', 0.22, 1, ac.currentTime + i * 0.08)),
  sun: () => [0, 7, 12, 19].forEach((n, i) => note(hz(n, 330), 0.5, 'sine', 0.16, 1, ac.currentTime + i * 0.07)),
  warn: () => { note(880, 0.09, 'square', 0.07); note(880, 0.09, 'square', 0.07, 1, ac.currentTime + 0.14) },
  hit: () => { note(300, 0.35, 'sawtooth', 0.2, 0.25); note(90, 0.3, 'square', 0.16, 0.5) },
  slam: () => note(95, 0.25, 'sine', 0.4, 0.4),
  dash: () => note(320, 0.2, 'sine', 0.2, 2.6),
  call: () => [0, 5, 0, 9].forEach((n, i) => note(hz(n, 440), 0.16, 'triangle', 0.2, 1.1, ac.currentTime + i * 0.1)),
  hatch: () => [12, 7, 12, 16, 19].forEach((n, i) => note(hz(n, 440), 0.25, 'sine', 0.2, 1.05, ac.currentTime + i * 0.09)),
  fund: () => { [0, 4, 7, 11, 14, 19].forEach((n, i) => note(hz(n, 523), 0.6, 'triangle', 0.2, 1, ac.currentTime + i * 0.07)); note(98, 0.9, 'sine', 0.3, 0.7) },
  win: () => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => note(hz(n, 392), 0.5, 'triangle', 0.24, 1, ac.currentTime + i * 0.13)),
}
export function sfx(n, a) { if (ac && ac.state === 'running' && G.S.set.sound) try { FX[n](a || 0) } catch {} }
function music() {
  if (ac.state !== 'running' || !G.S.set.music || document.hidden) return
  if (next < ac.currentTime) next = ac.currentTime + 0.05
  while (next < ac.currentTime + 0.3) {
    const bar = Math.floor(step / 8) % 4, root = (mood === 2 ? [0, 0, -4, -2] : [0, -3, 5, -5])[bar], b = mood === 2 ? 147 : mood === 1 ? 165 : 196
    if (step % 8 === 0) note(hz(root, b / 2 * (root < 0 ? 2 : 1)), 1.5, 'sine', 0.3, 1, next, mus)
    if (mood === 2 && step % 2 === 0) note(hz(root, b / 2), 0.16, 'triangle', 0.3, 0.9, next, mus)
    if (Math.random() < (mood === 2 ? 0.6 : 0.34)) note(hz(P[Math.floor(Math.random() * 8)], b * 2), 0.6, 'sine', 0.13, 1, next, mus)
    next += mood === 2 ? 0.17 : 0.27; step++
  }
}
