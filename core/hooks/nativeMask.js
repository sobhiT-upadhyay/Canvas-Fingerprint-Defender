export const maskAsNative = (
    patched,
    original
) => {

    Object.defineProperty(
        patched,
        'toString',
        {
            value: () => original.toString(),
            configurable: false
        }
    )
}