import { sessionManager } from './sessionManager.js'
import { clamp } from '../util/helpers.js'

export class NoiseEngine {

    static apply(imageData) {

        const noise = sessionManager.getNoise()

        const data = imageData.data

        for (let i = 0; i < data.length; i += 400) {

            data[i] = clamp(data[i] + noise.r, 0, 255)
            data[i + 1] = clamp(data[i + 1] + noise.g, 0, 255)
            data[i + 2] = clamp(data[i + 2] + noise.b, 0, 255)
        }

        return imageData
    }
}