import { useState } from 'react'
import { RxHamburgerMenu, RxCross1} from 'react-icons/rx'
import './navbar.css'

function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    return(
        <nav className="navbar">
            <h2 className="p-title"><span className='title-accent'>B</span><span className='title-text'>risto</span></h2>
            <div className="nav-links">
                <div className="desktop-menu">
                    <ul className='link-list'>
                        <li><a href="/">Home</a></li>
                        <li><a href="/menu">Menu</a></li>
                        <li><a href="/services">Services</a></li>
                        <li><a href="/about">About us</a></li>
                        <li><a href="/contact">Contact</a></li>
                    </ul>
                <div className='nav-buttons'>
                    <button className="btn-login">Login</button>
                    <button className="btn-book">Book a Table</button>
                </div>
            </div>
                <div className="mobile-menu">
                    {isMenuOpen ? <RxCross1 size={24} onClick={() => {setIsMenuOpen(!isMenuOpen)}}/> : <RxHamburgerMenu size={24} onClick={() => {setIsMenuOpen(!isMenuOpen)}}/>}
                    {isMenuOpen && (
                        <div className='mobile-dropdown'>
                            <RxCross1 size={24} onClick={() => {setIsMenuOpen(!isMenuOpen)}} className='close-icon'/>
                            <ul>
                                <li><a href="/">Home</a></li>
                                <li><a href="/menu">Menu</a></li>
                                <li><a href="/about">About</a></li>
                                <li><a href="/contact">Contact</a></li>
                            </ul>
                                <button className="btn-login">Login</button>
                                <button className="btn-book">Book a Table</button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    )
}

export default Navbar