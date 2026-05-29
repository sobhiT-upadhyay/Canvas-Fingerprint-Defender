export const patchDescriptor = (
    object,
    property,
    value
) => {

    Object.defineProperty(object, property, {
        get: () => value,
        configurable: true
    })
}