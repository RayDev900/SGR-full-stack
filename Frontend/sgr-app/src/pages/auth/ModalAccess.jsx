import { useState } from 'react'
import './modalAccess.css'

const steps = [
    {
        icon: '🍽️',
        title: 'Welcome to Bristo  AUTH',
    },
    {
        icon: '👤',
        title: 'User Account',
        desc: 'Register or login to manage your reservations from your profile.'
    },
    {
        icon: '🧑‍💼',
        title: 'Employee Access',
        desc: 'Employees can confirm, cancel and create reservations manually.',
        credentials: { username: 'employer1', password: '87654321' }
    },
    {
        icon: '👑',
        title: 'Admin Access',
        desc: 'Full control: dashboard, stats, areas, tables, users and reservations.',
        credentials: { username: 'admin', password: '12345678' }
    }
]

const ModalAccess = () => {
    const [step, setStep] = useState(0)
    const [visible, setVisible] = useState(true)

    if (!visible) return null

    const isLast = step === steps.length - 1

    return (
        <div className="welcome-overlay">
            <div className="welcome-modal">
                <button className="welcome-close" onClick={() => setVisible(false)}>✕</button>

                <div className="welcome-icon">{steps[step].icon}</div>
                <h2 className="welcome-title">{steps[step].title}</h2>
                <p className="welcome-desc">{steps[step].desc}</p>

                {steps[step].credentials && (
                    <div className="welcome-credentials">
                        <div className="credential-item">
                            <span className="credential-label">Username</span>
                            <span className="credential-value">{steps[step].credentials.username}</span>
                        </div>
                        <div className="credential-item">
                            <span className="credential-label">Password</span>
                            <span className="credential-value">{steps[step].credentials.password}</span>
                        </div>
                    </div>
                )}

                <div className="welcome-dots">
                    {steps.map((_, i) => (
                        <div key={i} className={`dot ${i === step ? 'dot-active' : ''}`} />
                    ))}
                </div>

                <div className="welcome-buttons">
                    {step > 0 && (
                        <button className="btn-back" onClick={() => setStep(step - 1)}>Back</button>
                    )}
                    <button className="btn-confirm" onClick={() => isLast ? setVisible(false) : setStep(step + 1)}>
                        {isLast ? "Let's go!" : 'Next'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ModalAccess
