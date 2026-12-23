// Am PC spielbar, aber fürs Handy gestaltet: nur Tasten, Zoom und schmalere Leisten sind anders (.pc in style.css)
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
export const pc = fine
export const wide = () => fine && innerWidth >= 700
const mark = () => document.documentElement.classList.toggle('pc', wide())
addEventListener('resize', mark); mark()
// Adresse als QR-Code (SVG) für das Startbild am PC
export async function code(url) {
  const { default: qrcode } = await import('qrcode-generator'), q = qrcode(0, 'M'); q.addData(url); q.make()
  const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`
  return `<svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path d="${d}"/></svg>`
}
