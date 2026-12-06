import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    PiUserLight,
    PiEnvelopeSimpleLight,
    PiLockKeyLight,
    PiEyeLight,
    PiEyeSlashLight,
    PiXLight,
} from 'react-icons/pi'
import { registerUser, loginUser } from '../../api/authApi'
import { checkAvailability } from '../../api/reservationsApi'
import plate1 from '../../assets/plate1.png'
import plate2 from '../../assets/plate2.png'
import './auth.css'

// Cuentas demo del seed (Backend/src/Config/seed.js).
const DEMO_ACCOUNTS = [
    { label: 'Admin', user_name: 'admin', password: 'Admin12345' },
    { label: 'Employee', user_name: 'employer1', password: 'Employee123' },
    { label: 'User', user_name: 'demo_user', password: 'User12345' },
]

// Decodifica el payload del JWT (base64url)
const decodeToken = (token) => {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload))
}

function Auth() {
    const navigate = useNavigate()
    const [isLogin, setIsLogin] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [formData, setFormData] = useState({
        user_name: '',
        email: '',
        password: '',
    })

    // ¿Viene del formulario de reservas? (se guardó la selección antes de pedir sesión)
    const [hasPendingReservation] = useState(() => Boolean(sessionStorage.getItem('reservaTemp')))

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
        if (error) setError('')
    }

    const switchMode = (login) => {
        setIsLogin(login)
        setError('')
    }

    const fillDemo = ({ user_name, password }) => {
        setIsLogin(true)
        setError('')
        setFormData((prev) => ({ ...prev, user_name, password }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (submitting) return

        setSubmitting(true)
        setError('')

        try {
            const payload = isLogin
                ? { user_name: formData.user_name, password: formData.password }
                : formData

            const response = isLogin ? await loginUser(payload) : await registerUser(payload)
            const data = await response.json()

            if (!response.ok) {
                setError(data.message || 'Something went wrong. Please try again.')
                setSubmitting(false)
                return
            }

            localStorage.setItem('token', data.token)

            // Si venía de reservar, continúa con esa reserva
            const reservaTemp = sessionStorage.getItem('reservaTemp')
            if (reservaTemp) {
                const datosReserva = JSON.parse(reservaTemp)
                sessionStorage.removeItem('reservaTemp')
                try {
                    const res = await checkAvailability(datosReserva)
                    navigate('/reservation', { state: { ...datosReserva, disponible: res.ok } })
                } catch {
                    navigate('/reservation', { state: { ...datosReserva, disponible: false } })
                }
                return
            }

            const decoded = decodeToken(data.token)
            if (decoded.id_rol === 1) navigate('/admin')
            else if (decoded.id_rol === 2) navigate('/employee')
            else navigate('/profile')
        } catch (err) {
            console.error('Error in the operation', err)
            setError('We could not reach the server. Please check your connection and try again.')
            setSubmitting(false)
        }
    }

    return (
        <>
            <div className="auth-screen">
                <div className="auth-wrapper">
                    <img src={plate1} alt="" aria-hidden="true" className="decor-img steak" />
                    <img src={plate2} alt="" aria-hidden="true" className="decor-img pizza" />

                    <div className="auth-card">
                        <button
                            type="button"
                            className="close-btn"
                            onClick={() => navigate('/')}
                            aria-label="Back to home"
                        >
                            <PiXLight aria-hidden="true" />
                        </button>

                        <p className="auth-brand"><span>B</span>risto</p>

                        {/* Selector de modo */}
                        <div className="auth-tabs" role="group" aria-label="Account">
                            <span className={`auth-tab-indicator${isLogin ? '' : ' is-right'}`} aria-hidden="true" />
                            <button
                                type="button"
                                aria-pressed={isLogin}
                                className={isLogin ? 'is-active' : ''}
                                onClick={() => switchMode(true)}
                            >
                                Login
                            </button>
                            <button
                                type="button"
                                aria-pressed={!isLogin}
                                className={!isLogin ? 'is-active' : ''}
                                onClick={() => switchMode(false)}
                            >
                                Register
                            </button>
                        </div>

                        <h1 className="auth-title">{isLogin ? 'Welcome back' : 'Create your account'}</h1>
                        <p className="auth-subtitle">
                            {isLogin
                                ? 'Sign in to manage your reservations.'
                                : 'Join us to reserve your table in a few steps.'}
                        </p>

                        {hasPendingReservation && (
                            <p className="auth-notice">
                                Your reservation details are saved. Continue to check availability.
                            </p>
                        )}

                        <form className="auth-form" onSubmit={handleSubmit}>
                            {/* Usuario */}
                            <div className="auth-field">
                                <label htmlFor="auth-user">Username</label>
                                <div className="auth-control">
                                    <PiUserLight className="auth-icon" aria-hidden="true" />
                                    <input
                                        id="auth-user"
                                        type="text"
                                        name="user_name"
                                        placeholder="Your username"
                                        autoComplete="username"
                                        value={formData.user_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Correo: solo en registro, con apertura/cierre suave */}
                            <div className={`auth-collapse${isLogin ? ' is-collapsed' : ''}`} aria-hidden={isLogin}>
                                <div>
                                    <div className="auth-field">
                                        <label htmlFor="auth-email">Email</label>
                                        <div className="auth-control">
                                            <PiEnvelopeSimpleLight className="auth-icon" aria-hidden="true" />
                                            <input
                                                id="auth-email"
                                                type="email"
                                                name="email"
                                                placeholder="you@example.com"
                                                autoComplete="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required={!isLogin}
                                                disabled={isLogin}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Contraseña */}
                            <div className="auth-field">
                                <label htmlFor="auth-password">Password</label>
                                <div className="auth-control">
                                    <PiLockKeyLight className="auth-icon" aria-hidden="true" />
                                    <input
                                        id="auth-password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        placeholder="Your password"
                                        autoComplete={isLogin ? 'current-password' : 'new-password'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="auth-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        aria-pressed={showPassword}
                                    >
                                        {showPassword ? <PiEyeSlashLight /> : <PiEyeLight />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <p className="auth-error" role="alert">{error}</p>
                            )}

                            <button type="submit" className="auth-submit" disabled={submitting}>
                                <span>
                                    {submitting && <i className="auth-spinner" aria-hidden="true" />}
                                    {submitting
                                        ? (isLogin ? 'Signing in' : 'Creating account')
                                        : (isLogin ? 'Login' : 'Create account')}
                                </span>
                            </button>
                        </form>

                        {/* Acceso demo: visible pero no bloqueante */}
                        <details className="demo-access">
                            <summary>Demo accounts (click to fill)</summary>
                            <p className="demo-access-hint">
                                Portfolio preview: choose a role to sign in instantly.
                            </p>
                            <div className="demo-access-buttons">
                                {DEMO_ACCOUNTS.map((account) => (
                                    <button
                                        key={account.label}
                                        type="button"
                                        className="demo-access-btn"
                                        onClick={() => fillDemo(account)}
                                    >
                                        {account.label}
                                    </button>
                                ))}
                            </div>
                        </details>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Auth