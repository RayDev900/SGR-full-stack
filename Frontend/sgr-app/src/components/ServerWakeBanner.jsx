import { useEffect, useState } from 'react'
import { subscribeServerWake } from '../utils/serverWake'
import './serverWakeBanner.css'

const ServerWakeBanner = () => {
    const [waking, setWaking] = useState(false)

    useEffect(() => subscribeServerWake(setWaking), [])

    if (!waking) return null

    return (
        <div className="wake-banner" role="status" aria-live="polite">
            <span className="wake-spinner" aria-hidden="true" />
            <span>Despertando el servidor (plan gratuito), un momento...</span>
        </div>
    )
}

export default ServerWakeBanner
