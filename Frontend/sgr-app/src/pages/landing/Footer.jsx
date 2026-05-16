import { FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { HiOutlineMail, HiOutlineDocumentText } from 'react-icons/hi';
import { SiReact, SiExpress, SiPostgresql } from 'react-icons/si';
import './footer.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();
    return (
        <footer className="portfolio-footer">
            <div className="footer-container">
        <div className="footer-brand-section">
            <div className="brand-logo">
                <span className="by">By</span>
                <span className="name"> Raydev</span>
            </div>
            <div className="made-with">
                <span>Made with:</span>
                <div className="tech-icons-wrapper">
                    <SiReact className="tech-icon react" title="React" />
                    <SiExpress className="tech-icon express" title="Express.js" />
                    <SiPostgresql className="tech-icon postgres" title="PostgreSQL" />
                </div>
            </div>
        </div>

        <div className="footer-links-section">
            <div className="social-grid">
                <a href="https://github.com/tu-usuario" target="_blank" rel="noopener noreferrer" className="social-item">
                <FaGithub />
                </a>
                <a href="/cv.pdf" target="_blank" rel="noopener noreferrer" className="social-item">
                <HiOutlineDocumentText />
                </a>
                <a href="mailto:tu@email.com" className="social-item">
                <HiOutlineMail />
                </a>
                <a href="https://instagram.com/tu-usuario" target="_blank" rel="noopener noreferrer" className="social-item">
                <FaInstagram />
                </a>
                <a href="https://linkedin.com/in/tu-usuario" target="_blank" rel="noopener noreferrer" className="social-item">
                <FaLinkedin />
                </a>
            </div>
            <p className="copy-text">© {currentYear} — designed and developed for Raydevklk</p>
        </div>

        </div>
        <div className="footer-gradient-bar"></div>
    </footer>
    );
};

export default Footer;