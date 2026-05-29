import { createProxy } from '../hooks/proxyHook.js'

const original =
WebGLRenderingContext.prototype.getParameter

const GPU = {
    vendor: 'Intel Inc.',
    renderer: 'Intel Iris OpenGL Engine'
}

WebGLRenderingContext.prototype.getParameter =
createProxy(original, {

    apply(target, self, args) {

        const param = args[0]

        if (param === 37445)
            return GPU.vendor

        if (param === 37446)
            return GPU.renderer

        return Reflect.apply(target, self, args)
    }
})