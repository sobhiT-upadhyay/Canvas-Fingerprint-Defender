export const cleanStackTrace = () => {

    const original = Error.prepareStackTrace

    Error.prepareStackTrace = (
        error,
        stack
    ) => {

        return stack
            .filter(frame => {
                return !String(frame)
                    .includes('chrome-extension')
            })
            .join('\n')
    }

    return original
}