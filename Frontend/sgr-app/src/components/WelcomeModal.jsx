import { useState } from 'react'
import './welcomeModal.css'

const SEEN_KEY = 'sgr_welcome_seen'

const steps = [
    {
        icon: '🍽️',
        title: 'Welcome to Bristo',
        desc: 'Your restaurant reservation system. Let us show you how it works.'
    },
    {
        icon: '🔍',
        title: 'Check Availability',
        desc: 'Select a date, time, area and number of people to check availability.'
    },
    {
        icon: '📅',
        title: 'Make a Reservation',
        desc: 'Once availability is confirmed, fill in your details and confirm your reservation.'
    },
    {
        icon: '👤',
        title: 'User Account',
        desc: 'Register or login to manage your reservations. You can view, track and cancel them from your profile.'
    },
    {
        icon: '🧑‍💼',
        title: 'Employee Access',
        desc: 'Employees can login to confirm or cancel reservations and create new ones manually.'
    },
    {
        icon: '👑',
        title: 'Admin Access',
        desc: 'The admin has full control: dashboard with stats, manage areas, tables, users and all reservations.'
    }
]

const WelcomeModal = () => {
    const [step, setStep] = useState(0)
    const [visible, setVisible] = useState(() => localStorage.getItem(SEEN_KEY) !== '1')

    const close = () => {
        localStorage.setItem(SEEN_KEY, '1')
        setVisible(false)
    }

    if (!visible) return null

    const isLast = step === steps.length - 1

    return (
        <div className="welcome-overlay">
            <div className="welcome-modal">
                <button className="welcome-close" onClick={close} aria-label="Close welcome">✕</button>

                <div className="welcome-icon">{steps[step].icon}</div>
                <h2 className="welcome-title">{steps[step].title}</h2>
                <p className="welcome-desc">{steps[step].desc}</p>

                <div className="welcome-dots">
                    {steps.map((_, i) => (
                        <div key={i} className={`dot ${i === step ? 'dot-active' : ''}`} />
                    ))}
                </div>

                <div className="welcome-buttons">
                    {step > 0 && (
                        <button className="btn-back" onClick={() => setStep(step - 1)}>Back</button>
                    )}
                    <button className="btn-confirm" onClick={() => isLast ? close() : setStep(step + 1)}>
                        {isLast ? "Let's go!" : 'Next'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default WelcomeModal