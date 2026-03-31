import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RxHamburgerMenu, RxCross1} from 'react-icons/rx'
import { FaUserCircle } from 'react-icons/fa'
import { isAdmin } from '../utils/auth'
import './navbar.css'

function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const navigate = useNavigate()
    const token = localStorage.getItem('token')

    const scrollToBooking = () => {
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth' })
        setIsMenuOpen(false)
    }

    return(
        <nav className="navbar">
            <h2 className="p-title"><span className='title-accent'>B</span><span className='title-text'>risto</span></h2>
            <div className="nav-links">
                <div className="desktop-menu">
                    <ul className='link-list'>
                        <li><a href="/">Home</a></li>
                        <li><a href="#services">Services</a></li>
                        <li><a href="#areas">Areas</a></li>
                        <li><a href="#testimonials">testimonials</a></li>
                        <li><a href="contact">Contact</a></li>
                        {isAdmin() && (
                            <button className="btn-admin" onClick={() => navigate('/admin')}>Admin</button>
                        )}
                    </ul>
                    <div className='nav-buttons'>
                        {token ? (
                            <FaUserCircle 
                                size={32} 
                                className="profile-icon" 
                                onClick={() => navigate('/profile')}
                            />
                        ) : (
                            <button className="btn-login" onClick={() => navigate('/auth')}>Login</button>
                        )}
                        <button className="btn-book" onClick={scrollToBooking}>Book a Table</button>
                    </div>
                </div>
                <div className="mobile-menu">
                    {isMenuOpen ? <RxCross1 size={24} onClick={() => setIsMenuOpen(!isMenuOpen)}/> : <RxHamburgerMenu size={24} onClick={() => setIsMenuOpen(!isMenuOpen)}/>}
                    {isMenuOpen && (
                        <div className='mobile-dropdown'>
                            <RxCross1 size={24} onClick={() => setIsMenuOpen(!isMenuOpen)} className='close-icon'/>
                            <ul>
                                <li><a href="/" onClick={() => setIsMenuOpen(false)}>Home</a></li>
                                <li><a href="#services" onClick={() => setIsMenuOpen(false)}>Services</a></li>
                                <li><a href="#areas" onClick={() => setIsMenuOpen(false)}>Areas</a></li>
                                <li><a href="#testimonials" onClick={() => setIsMenuOpen(false)}>Testimonials</a></li>
                                <li><a href="/contact" onClick={() => setIsMenuOpen(false)}>Contact</a></li>
                                {isAdmin() && (
                                    <button className="btn-admin" onClick={() => { navigate('/admin'); setIsMenuOpen(false) }}>Admin</button>
                                )}
                            </ul>
                            {token ? (
                                <FaUserCircle 
                                    size={32} 
                                    className="profile-icon" 
                                    onClick={() => { navigate('/profile'); setIsMenuOpen(false) }}
                                />
                            ) : (
                                <button className="btn-login" onClick={() => { navigate('/auth'); setIsMenuOpen(false) }}>Login</button>
                            )}
                            <button className="btn-book" onClick={scrollToBooking}>Book a Table</button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    )
}

export default Navbar