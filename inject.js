;(function() {
'use strict'

// ── helpers ──────────────────────────────────────────────────────────────────
function randomInt(min, max) {
    const arr = new Uint32Array(1)
    crypto.getRandomValues(arr)
    return min + (arr[0] % (max - min + 1))
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)) }

// ── session noise (new every execution) ──────────────────────────────────────
const NOISE = {
    r: randomInt(-5, 5),
    g: randomInt(-5, 5),
    b: randomInt(-5, 5)
}

// ── proxy helper ─────────────────────────────────────────────────────────────
function createProxy(original, handler) {
    const proxied = new Proxy(original, handler)
    try {
        Object.defineProperty(proxied, 'toString', {
            value: () => original.toString(),
            configurable: false
        })
    } catch(e) {}
    return proxied
}

function patchDescriptor(obj, prop, value) {
    Object.defineProperty(obj, prop, { get: () => value, configurable: true })
}

// ── stealth: hide extension in stack traces ───────────────────────────────────
;(function() {
    const PATTERNS = [
        'chrome-extension://', 'moz-extension://', 'extensions::',
        'inject.js', 'anonymous function'
    ]
    const origPrepare = Error.prepareStackTrace
    const origToString = Function.prototype.toString

    try {
        Error.prepareStackTrace = function(err, stack) {
            const clean = stack.filter(f => {
                try { return !PATTERNS.some(p => String(f).includes(p)) }
                catch(e) { return true }
            })
            if (typeof origPrepare === 'function') return origPrepare(err, clean)
            return clean.map(f => String(f)).join('\n')
        }
    } catch(e) {}

    try {
        const nativeStr = origToString.call(origToString)
        Function.prototype.toString = new Proxy(origToString, {
            apply(t, self, args) {
                if (self === Error.prepareStackTrace) return nativeStr
                return Reflect.apply(t, self, args)
            }
        })
    } catch(e) {}
})()

// ── canvas ────────────────────────────────────────────────────────────────────
;(function() {
    const STEP = 400
    const origToDataURL    = HTMLCanvasElement.prototype.toDataURL
    const origToBlob       = HTMLCanvasElement.prototype.toBlob
    const origGetImageData = CanvasRenderingContext2D.prototype.getImageData

    function cloneCanvas(canvas) {
        const c = document.createElement('canvas')
        c.width = canvas.width
        c.height = canvas.height
        c.getContext('2d').drawImage(canvas, 0, 0)
        return c
    }

    function applyNoise(canvas) {
        const clone = cloneCanvas(canvas)
        const ctx = clone.getContext('2d', { willReadFrequently: true })
        try {
            const id = origGetImageData.call(ctx, 0, 0, clone.width, clone.height)
            const d  = id.data
            for (let i = 0; i < d.length; i += STEP) {
                d[i]   = clamp(d[i]   + NOISE.r, 0, 255)
                d[i+1] = clamp(d[i+1] + NOISE.g, 0, 255)
                d[i+2] = clamp(d[i+2] + NOISE.b, 0, 255)
            }
            ctx.putImageData(id, 0, 0)
        } catch(e) {}
        return clone
    }

    HTMLCanvasElement.prototype.toDataURL = createProxy(origToDataURL, {
        apply(t, self, args) {
            try { return Reflect.apply(t, applyNoise(self), args) }
            catch(e) { return Reflect.apply(t, self, args) }
        }
    })

    HTMLCanvasElement.prototype.toBlob = createProxy(origToBlob, {
        apply(t, self, args) {
            try { return Reflect.apply(t, applyNoise(self), args) }
            catch(e) { return Reflect.apply(t, self, args) }
        }
    })

    CanvasRenderingContext2D.prototype.getImageData = createProxy(origGetImageData, {
        apply(t, self, args) {
            const result = Reflect.apply(t, self, args)
            try {
                const d = result.data
                for (let i = 0; i < d.length; i += STEP) {
                    d[i]   = clamp(d[i]   + NOISE.r, 0, 255)
                    d[i+1] = clamp(d[i+1] + NOISE.g, 0, 255)
                    d[i+2] = clamp(d[i+2] + NOISE.b, 0, 255)
                }
            } catch(e) {}
            return result
        }
    })
})()

// ── offscreen canvas ──────────────────────────────────────────────────────────
;(function() {
    if (!('OffscreenCanvas' in window)) return
    const orig = OffscreenCanvas.prototype.convertToBlob
    OffscreenCanvas.prototype.convertToBlob = createProxy(orig, {
        apply(t, self, args) {
            try {
                const clone = new OffscreenCanvas(self.width, self.height)
                const ctx   = clone.getContext('2d', { willReadFrequently: true })
                if (ctx) {
                    ctx.drawImage(self, 0, 0)
                    const id = ctx.getImageData(0, 0, self.width, self.height)
                    const d  = id.data
                    for (let i = 0; i < d.length; i += 400) {
                        d[i]   = clamp(d[i]   + NOISE.r, 0, 255)
                        d[i+1] = clamp(d[i+1] + NOISE.g, 0, 255)
                        d[i+2] = clamp(d[i+2] + NOISE.b, 0, 255)
                    }
                    ctx.putImageData(id, 0, 0)
                    return Reflect.apply(t, clone, args)
                }
            } catch(e) {}
            return Reflect.apply(t, self, args)
        }
    })
})()

// ── webgl ─────────────────────────────────────────────────────────────────────
;(function() {
    const GPU_POOL = [
        { vendor: 'Intel Inc.',          renderer: 'Intel Iris OpenGL Engine' },
        { vendor: 'Intel Inc.',          renderer: 'Intel HD Graphics 630' },
        { vendor: 'Intel Inc.',          renderer: 'Intel UHD Graphics 620' },
        { vendor: 'NVIDIA Corporation',  renderer: 'NVIDIA GeForce GTX 1050 OpenGL Engine' },
        { vendor: 'NVIDIA Corporation',  renderer: 'NVIDIA GeForce MX150 OpenGL Engine' },
        { vendor: 'Apple Inc.',          renderer: 'Apple M1' },
        { vendor: 'Google Inc. (Intel)', renderer: 'ANGLE (Intel, Mesa Intel UHD 620, OpenGL 4.6)' },
        { vendor: 'Qualcomm',            renderer: 'Adreno (TM) 650' },
    ]
    const gpu = GPU_POOL[Math.abs(NOISE.r + NOISE.g + 10) % GPU_POOL.length]
    const V = 37445, R = 37446

    function patch(Cls) {
        if (!Cls) return
        const orig = Cls.prototype.getParameter
        Cls.prototype.getParameter = createProxy(orig, {
            apply(t, self, args) {
                if (args[0] === V) return gpu.vendor
                if (args[0] === R) return gpu.renderer
                return Reflect.apply(t, self, args)
            }
        })
    }
    patch(WebGLRenderingContext)
    patch(window.WebGL2RenderingContext)
})()

// ── audio ─────────────────────────────────────────────────────────────────────
;(function() {
    const delta = (NOISE.r * 0.00001) + (NOISE.g * 0.000001)

    function addNoise(arr) {
        for (let i = 0; i < arr.length; i += 100) arr[i] += delta
    }

    const origFloat = AnalyserNode.prototype.getFloatFrequencyData
    const origByte  = AnalyserNode.prototype.getByteFrequencyData

    AnalyserNode.prototype.getFloatFrequencyData = createProxy(origFloat, {
        apply(t, self, args) { Reflect.apply(t, self, args); addNoise(args[0]) }
    })
    AnalyserNode.prototype.getByteFrequencyData = createProxy(origByte, {
        apply(t, self, args) { Reflect.apply(t, self, args); addNoise(args[0]) }
    })
})()

// ── clientRects ───────────────────────────────────────────────────────────────
;(function() {
    const dx = (NOISE.r / 5) * 0.03
    const dy = (NOISE.g / 5) * 0.03
    const origBR = Element.prototype.getBoundingClientRect
    const origCR = Element.prototype.getClientRects

    Element.prototype.getBoundingClientRect = createProxy(origBR, {
        apply(t, self, args) {
            const r = Reflect.apply(t, self, args)
            try { r.x+=dx; r.y+=dy; r.left+=dx; r.top+=dy; r.right+=dx; r.bottom+=dy } catch(e) {}
            return r
        }
    })
    Element.prototype.getClientRects = createProxy(origCR, {
        apply(t, self, args) {
            const rs = Reflect.apply(t, self, args)
            try { for (let i=0;i<rs.length;i++) {
                const r=rs[i]; r.x+=dx; r.y+=dy; r.left+=dx; r.top+=dy; r.right+=dx; r.bottom+=dy
            }} catch(e) {}
            return rs
        }
    })
})()

// ── navigator ─────────────────────────────────────────────────────────────────
;(function() {
    const CONC = [4,6,8,10,12,16]
    const MEM  = [4,8]
    const PLAT = ['Win32','Win32','Win32','MacIntel','Linux x86_64']
    const pick = (pool, n) => pool[Math.abs(n+5) % pool.length]

    patchDescriptor(navigator, 'hardwareConcurrency', pick(CONC, NOISE.r))
    patchDescriptor(navigator, 'deviceMemory',        pick(MEM,  NOISE.g))
    patchDescriptor(navigator, 'platform',            pick(PLAT, NOISE.b))
})()

// ── screen ────────────────────────────────────────────────────────────────────
patchDescriptor(screen, 'colorDepth', 24)
patchDescriptor(screen, 'pixelDepth', 24)

})();
