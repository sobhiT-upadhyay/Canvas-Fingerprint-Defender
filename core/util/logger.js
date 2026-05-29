import { DEBUG } from './constants.js'

export const logger = {

    log(...args) {
        if (DEBUG) console.log('[CFD]', ...args)
    },

    error(...args) {
        console.error('[CFD]', ...args)
    }
}