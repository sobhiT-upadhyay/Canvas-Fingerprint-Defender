'use strict'

// Inject as classic script (NOT module) — avoids ES module caching entirely
const script = document.createElement('script')
script.src = chrome.runtime.getURL('inject.js')
script.async = false
;(document.head || document.documentElement).appendChild(script)
script.onload = () => script.remove()
