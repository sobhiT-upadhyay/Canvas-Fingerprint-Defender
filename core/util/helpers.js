export const randomInt = (min, max) => {

    if (typeof crypto !== 'undefined' &&
        typeof crypto.getRandomValues === 'function') {

        const array = new Uint32Array(1)
        crypto.getRandomValues(array)

        return min +
            (array[0] % (max - min + 1))
    }

    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min
}

export const clamp = (value, min, max) => {

    return Math.max(min, Math.min(max, value))
}