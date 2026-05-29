import { SeedEngine } from './seedEngine.js'
import { RandomEngine } from './randomEngine.js'

class SessionManager {

    constructor() {

        this.seed = SeedEngine.generateSeed()

        this.noise = RandomEngine.noise()
    }

    getNoise() {
        return this.noise
    }

    refresh() {

        this.seed = SeedEngine.generateSeed()

        this.noise = RandomEngine.noise()
    }
}

export const sessionManager =
    new SessionManager()