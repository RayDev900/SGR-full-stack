// Detecta peticiones lentas al backend (cold start del plan gratuito de Render)
// y avisa a la UI. Se instala una sola vez en main.jsx.
const EVENT = 'sgr:server-wake'
const DELAY_MS = 1200

let pending = 0
let timer = null

const emit = (waking) => {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { waking } }))
}

export function installServerWatcher() {
    if (window.__sgrFetchPatched) return
    window.__sgrFetchPatched = true

    const originalFetch = window.fetch.bind(window)
    window.fetch = (...args) => {
        pending += 1
        if (pending === 1) {
            timer = setTimeout(() => emit(true), DELAY_MS)
        }

        return Promise.resolve()
            .then(() => originalFetch(...args))
            .finally(() => {
                pending = Math.max(0, pending - 1)
                if (pending === 0) {
                    clearTimeout(timer)
                    timer = null
                    emit(false)
                }
            })
    }
}

export function subscribeServerWake(callback) {
    const handler = (event) => callback(event.detail.waking)
    window.addEventListener(EVENT, handler)
    return () => window.removeEventListener(EVENT, handler)
}
