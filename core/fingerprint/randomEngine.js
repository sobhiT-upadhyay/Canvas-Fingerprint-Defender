import { randomInt } from '../util/helpers.js'

export class RandomEngine {

    static noise() {

        return {
            r: randomInt(-5, 5),
            g: randomInt(-5, 5),
            b: randomInt(-5, 5),
            a: 0
        }
    }
}