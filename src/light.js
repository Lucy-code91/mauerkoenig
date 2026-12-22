// Tageslicht: gemeinsame Werte, damit alle Schatten in dieselbe Richtung fallen
export const DAY = 400, NIGHT = 310
export const sun = { x: 3, y: 5, warm: 0, night: 0 }
export function setDay(d) {
  const k = Math.min(1, d / NIGHT), n = Math.max(0, Math.min((d - NIGHT + 14) / 20, (DAY - d) / 14, 1))
  sun.night = n; sun.x = n > 0.5 ? 2 : -7 + k * 15; sun.y = n > 0.5 ? 5 : 3.4 + Math.pow(Math.abs(k - 0.45) * 2, 2) * 3.4; sun.warm = Math.max(0, (k - 0.72) / 0.28) * (1 - n) + Math.max(0, 1 - d / 45) * 0.6 * (1 - n)
}
