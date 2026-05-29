import { sessionManager } from '../fingerprint/sessionManager.js'
import { createProxy } from '../hooks/proxyHook.js'
import { cloneCanvas } from '../util/clone.js'

const originalToDataURL =
    HTMLCanvasElement.prototype.toDataURL

const originalToBlob =
    HTMLCanvasElement.prototype.toBlob

const originalGetImageData =
    CanvasRenderingContext2D.prototype.getImageData

const NOISE_STEP = 400

function clamp(value) {

    if (value < 0) return 0
    if (value > 255) return 255

    return value
}

function getNoise() {

    return sessionManager.getNoise()
}

function applyNoise(canvas, context) {

    if (!canvas || !context) return

    const width = canvas.width
    const height = canvas.height

    if (!width || !height) return

    try {

        const imageData =
            originalGetImageData.call(
                context,
                0,
                0,
                width,
                height
            )

        const data = imageData.data

        const noise = getNoise()

        for (
            let i = 0;
            i < data.length;
            i += NOISE_STEP
        ) {

            data[i] = clamp(
                data[i] + noise.r
            )

            data[i + 1] = clamp(
                data[i + 1] + noise.g
            )

            data[i + 2] = clamp(
                data[i + 2] + noise.b
            )
        }

        context.putImageData(
            imageData,
            0,
            0
        )

    } catch (error) {}
}

function noisifyCanvas(canvas) {

    const cloned = cloneCanvas(canvas)

    const context =
        cloned.getContext(
            '2d',
            {
                willReadFrequently: true
            }
        )

    applyNoise(cloned, context)

    return cloned
}

HTMLCanvasElement.prototype.toDataURL =
createProxy(originalToDataURL, {

    apply(target, self, args) {

        try {

            const noisyCanvas =
                noisifyCanvas(self)

            return Reflect.apply(
                target,
                noisyCanvas,
                args
            )

        } catch (error) {

            return Reflect.apply(
                target,
                self,
                args
            )
        }
    }
})

HTMLCanvasElement.prototype.toBlob =
createProxy(originalToBlob, {

    apply(target, self, args) {

        try {

            const noisyCanvas =
                noisifyCanvas(self)

            return Reflect.apply(
                target,
                noisyCanvas,
                args
            )

        } catch (error) {

            return Reflect.apply(
                target,
                self,
                args
            )
        }
    }
})

CanvasRenderingContext2D.prototype.getImageData =
createProxy(originalGetImageData, {

    apply(target, self, args) {

        try {

            const result =
                Reflect.apply(
                    target,
                    self,
                    args
                )

            const data = result.data

            const noise = getNoise()

            for (
                let i = 0;
                i < data.length;
                i += NOISE_STEP
            ) {

                data[i] = clamp(
                    data[i] + noise.r
                )

                data[i + 1] = clamp(
                    data[i + 1] + noise.g
                )

                data[i + 2] = clamp(
                    data[i + 2] + noise.b
                )
            }

            return result

        } catch (error) {

            return Reflect.apply(
                target,
                self,
                args
            )
        }
    }
})