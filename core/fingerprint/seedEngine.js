export class SeedEngine {

    static generateSeed() {

        return (
            Date.now() +
            Math.random().toString(36)
        )
    }
}