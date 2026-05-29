import { createProxy } from '../hooks/proxyHook.js'

const originalBoundingRect =
    Element.prototype.getBoundingClientRect

const originalClientRects =
    Element.prototype.getClientRects

Element.prototype.getBoundingClientRect =
    createProxy(originalBoundingRect, {

        apply(target, self, args) {

            const rect = Reflect.apply(target, self, args)

            try {
                rect.x += 0.01
                rect.y += 0.01
                rect.left += 0.01
                rect.top += 0.01
                rect.right += 0.01
                rect.bottom += 0.01
            } catch (error) {}

            return rect
        }
    })

Element.prototype.getClientRects =
    createProxy(originalClientRects, {

        apply(target, self, args) {

            const rects = Reflect.apply(target, self, args)

            try {
                for (let i = 0; i < rects.length; i++) {
                    const rect = rects[i]

                    rect.x += 0.01
                    rect.y += 0.01
                    rect.left += 0.01
                    rect.top += 0.01
                    rect.right += 0.01
                    rect.bottom += 0.01
                }
            } catch (error) {}

            return rects
        }
    })