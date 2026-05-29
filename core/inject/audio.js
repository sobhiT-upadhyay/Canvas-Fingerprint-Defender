import { createProxy } from '../hooks/proxyHook.js'

const original =
AnalyserNode.prototype.getFloatFrequencyData

AnalyserNode.prototype.getFloatFrequencyData =
createProxy(original, {

    apply(target, self, args) {

        Reflect.apply(target, self, args)

        const array = args[0]

        for (let i = 0; i < array.length; i += 100) {
            array[i] += Math.random() * 0.1
        }
    }
})