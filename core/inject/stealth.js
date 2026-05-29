'use strict'

const EXTENSION_PATTERNS = [

    'chrome-extension://',
    'moz-extension://',
    'extensions::',
    'anonymous function',
    'inject/index.js',
    'inject/canvas.js',
    'inject/webgl.js',
    'inject/audio.js'
]

const originalPrepareStackTrace =
    Error.prepareStackTrace

const originalToString =
    Function.prototype.toString

function shouldHideFrame(frame) {

    try {

        const text = String(frame)

        return EXTENSION_PATTERNS.some(
            pattern => text.includes(pattern)
        )

    } catch (error) {

        return false
    }
}

function cleanStack(stack) {

    try {

        return stack.filter(frame => {

            return !shouldHideFrame(frame)

        })

    } catch (error) {

        return stack
    }
}

function patchPrepareStackTrace() {

    try {

        Error.prepareStackTrace =
            function(error, stack) {

                const cleaned =
                    cleanStack(stack)

                if (
                    typeof originalPrepareStackTrace ===
                    'function'
                ) {

                    return originalPrepareStackTrace(
                        error,
                        cleaned
                    )
                }

                return cleaned
                    .map(frame => String(frame))
                    .join('\n')
            }

    } catch (error) {}
}

function patchFunctionToString() {

    try {

        const nativeString =
            originalToString.call(
                originalToString
            )

        Function.prototype.toString =
            new Proxy(originalToString, {

                apply(target, self, args) {

                    try {

                        if (
                            self === Error.prepareStackTrace
                        ) {

                            return nativeString
                        }

                        return Reflect.apply(
                            target,
                            self,
                            args
                        )

                    } catch (error) {

                        return nativeString
                    }
                }
            })

    } catch (error) {}
}

function protectDescriptors() {

    try {

        const original =
            Object.getOwnPropertyDescriptor

        Object.getOwnPropertyDescriptor =
            new Proxy(original, {

                apply(target, self, args) {

                    const result =
                        Reflect.apply(
                            target,
                            self,
                            args
                        )

                    if (
                        args[0] === Error &&
                        args[1] === 'prepareStackTrace'
                    ) {

                        if (result) {

                            result.configurable = false
                            result.enumerable = false
                        }
                    }

                    return result
                }
            })

    } catch (error) {}
}

function initializeStealth() {

    patchPrepareStackTrace()

    patchFunctionToString()

    protectDescriptors()
}

initializeStealth()