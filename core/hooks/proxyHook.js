import { maskAsNative } from './nativeMask.js'

export const createProxy = (
    original,
    handler
) => {

    const proxied = new Proxy(original, handler)

    maskAsNative(proxied, original)

    return proxied
}