import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RxHamburgerMenu, RxCross1 } from 'react-icons/rx'
import { PiArrowUpRightLight, PiUserCircleLight } from 'react-icons/pi'
import { isAdmin } from '../utils/auth'
import './navbar.css'

const LINKS = [
    { label: 'Services', target: 'services' },
    { label: 'Areas', target: 'areas' },
    { label: 'Testimonials', target: 'testimonials' },
]

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    const navigate = useNavigate()

    const token = localStorage.getItem('token')
    const admin = isAdmin()

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24)
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    useEffect(() => {
        if (!menuOpen) return
        const previous = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const onKeyDown = (event) => {
            if (event.key === 'Escape') setMenuOpen(false)
        }
        window.addEventListener('keydown', onKeyDown)
        return () => {
            document.body.style.overflow = previous
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [menuOpen])

    const scrollTo = (id) => {
        setMenuOpen(false)
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    const goHome = () => {
        setMenuOpen(false)
        navigate('/')
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const go = (path) => {
        setMenuOpen(false)
        navigate(path)
    }

    return (
        <header className={`nav-bar${scrolled ? ' is-scrolled' : ''}`}>
            <nav className="nav-inner" aria-label="Main navigation">
                <button type="button" className="nav-brand" onClick={goHome} aria-label="Bristo home">
                    <span className="nav-brand-mark">B</span>
                    <span className="nav-brand-name">risto</span>
                </button>

                <ul className="nav-links">
                    <li><button type="button" onClick={goHome}>Home</button></li>
                    {LINKS.map(({ label, target }) => (
                        <li key={target}>
                            <button type="button" onClick={() => scrollTo(target)}>{label}</button>
                        </li>
                    ))}
                </ul>

                <div className="nav-actions">
                    {admin && (
                        <button type="button" className="nav-admin" onClick={() => go('/admin')}>
                            Dashboard <PiArrowUpRightLight aria-hidden="true" />
                        </button>
                    )}
                    {token ? (
                        <button type="button" className="nav-account" onClick={() => go('/profile')} aria-label="My profile">
                            <PiUserCircleLight aria-hidden="true" />
                        </button>
                    ) : (
                        <button type="button" className="nav-login" onClick={() => go('/auth')}>Sign in</button>
                    )}
                    <button type="button" className="nav-book" onClick={() => scrollTo('booking')}>
                        <span>Book a table</span>
                    </button>
                </div>

                <button
                    type="button"
                    className="nav-toggle"
                    onClick={() => setMenuOpen((open) => !open)}
                    aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                >
                    {menuOpen ? <RxCross1 size={22} /> : <RxHamburgerMenu size={22} />}
                </button>
            </nav>

            {menuOpen && (
                <div className="nav-overlay" id="mobile-navigation">
                    <div className="nav-overlay-head">
                        <span className="nav-overlay-brand">
                            <span className="nav-brand-mark">B</span>risto
                        </span>
                        <button
                            type="button"
                            className="nav-overlay-close"
                            onClick={() => setMenuOpen(false)}
                            aria-label="Close menu"
                        >
                            <RxCross1 size={22} />
                        </button>
                    </div>

                    <ul className="nav-overlay-links">
                        <li><button type="button" onClick={goHome}>Home</button></li>
                        {LINKS.map(({ label, target }) => (
                            <li key={target}>
                                <button type="button" onClick={() => scrollTo(target)}>{label}</button>
                            </li>
                        ))}
                        {admin && (
                            <li><button type="button" onClick={() => go('/admin')}>Dashboard</button></li>
                        )}
                    </ul>

                    <div className="nav-overlay-actions">
                        {token ? (
                            <button type="button" className="nav-overlay-login" onClick={() => go('/profile')}>
                                My profile
                            </button>
                        ) : (
                            <button type="button" className="nav-overlay-login" onClick={() => go('/auth')}>
                                Sign in
                            </button>
                        )}
                        <button type="button" className="nav-book" onClick={() => scrollTo('booking')}>
                            Book a table
                        </button>
                    </div>
                </div>
            )}
        </header>
    )
}

export default Navbar
