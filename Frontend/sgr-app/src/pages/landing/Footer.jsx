import { useEffect, useRef } from 'react'
import { FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa'
import { HiOutlineMail, HiOutlineDocumentText } from 'react-icons/hi'
import { SiReact, SiExpress, SiPostgresql } from 'react-icons/si'
import './footer.css'

const SOCIAL_LINKS = [
    { label: 'GitHub', href: 'https://github.com/tu-usuario', icon: FaGithub, external: true },
    { label: 'Resume', href: '/cv.pdf', icon: HiOutlineDocumentText, external: true },
    { label: 'Email', href: 'mailto:tu@email.com', icon: HiOutlineMail },
    { label: 'Instagram', href: 'https://instagram.com/tu-usuario', icon: FaInstagram, external: true },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/tu-usuario', icon: FaLinkedin, external: true },
]

const Footer = () => {
    const footerRef = useRef(null)
    const currentYear = new Date().getFullYear()

    /* Animación de entrada, una sola vez */
    useEffect(() => {
        const el = footerRef.current
        if (!el) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add('is-visible')
                    observer.disconnect()
                }
            },
            { threshold: 0.3 }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    return (
        <footer className="portfolio-footer" ref={footerRef}>
            <div className="footer-gradient-bar" aria-hidden="true"></div>

            <div className="footer-container">
                <div className="footer-brand-section">
                    <div className="brand-logo">
                        <span className="by">By</span>
                        <span className="name">Raydev</span>
                    </div>

                    <div className="made-with">
                        <span>Made with:</span>
                        <div className="tech-icons-wrapper">
                            <SiReact className="tech-icon react" title="React" aria-label="React" />
                            <SiExpress className="tech-icon express" title="Express.js" aria-label="Express.js" />
                            <SiPostgresql className="tech-icon postgres" title="PostgreSQL" aria-label="PostgreSQL" />
                        </div>
                    </div>
                </div>

                <div className="footer-links-section">
                    <div className="social-grid">
                        {SOCIAL_LINKS.map((link) => (
                            <a
                                key={link.label}
                                href={link.href}
                                className="social-item"
                                aria-label={link.label}
                                data-label={link.label}
                                {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                            >
                                <link.icon aria-hidden="true" />
                            </a>
                        ))}
                    </div>

                    <p className="copy-text">© {currentYear} — designed and developed by Raydev</p>
                </div>
            </div>
        </footer>
    )
}

export default Footer