import { layout } from './land.js'
import { makeGround } from './art.js'
onmessage = e => { const t = performance.now(), cv = makeGround(layout(e.data)), b = cv.transferToImageBitmap(); postMessage({ i: e.data, b, ms: performance.now() - t }, [b]) }
