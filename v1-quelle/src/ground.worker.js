import { layout } from './land.js'
import { makeGround } from './art.js'
onmessage = e => { const cv = makeGround(layout(e.data)), b = cv.transferToImageBitmap(); postMessage({ i: e.data, b }, [b]) }
