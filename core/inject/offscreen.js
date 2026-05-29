import { createProxy } from '../hooks/proxyHook.js'
import { sessionManager } from '../fingerprint/sessionManager.js'

if ('OffscreenCanvas' in window) {

    const original =
        OffscreenCanvas.prototype.convertToBlob

    OffscreenCanvas.prototype.convertToBlob =
        createProxy(original, {

            apply(target, self, args) {

                try {

                    if (
                        typeof self.width === 'number' &&
                        typeof self.height === 'number'
                    ) {

                        const clone =
                            new OffscreenCanvas(
                                self.width,
                                self.height
                            )

                        const context =
                            clone.getContext(
                                '2d',
                                {
                                    willReadFrequently: true
                                }
                            )

                        if (context) {
                            context.drawImage(self, 0, 0)

                            const imageData =
                                context.getImageData(
                                    0,
                                    0,
                                    self.width,
                                    self.height
                                )

                            const noise =
                                sessionManager.getNoise()

                            for (
                                let i = 0;
                                i < imageData.data.length;
                                i += 400
                            ) {
                                imageData.data[i] =
                                    Math.min(
                                        255,
                                        Math.max(
                                            0,
                                            imageData.data[i] +
                                            noise.r
                                        )
                                    )

                                imageData.data[i + 1] =
                                    Math.min(
                                        255,
                                        Math.max(
                                            0,
                                            imageData.data[i + 1] +
                                            noise.g
                                        )
                                    )

                                imageData.data[i + 2] =
                                    Math.min(
                                        255,
                                        Math.max(
                                            0,
                                            imageData.data[i + 2] +
                                            noise.b
                                        )
                                    )
                            }

                            context.putImageData(
                                imageData,
                                0,
                                0
                            )

                            return Reflect.apply(
                                target,
                                clone,
                                args
                            )
                        }
                    }
                } catch (error) {}

                return Reflect.apply(
                    target,
                    self,
                    args
                )
            }
        })
}