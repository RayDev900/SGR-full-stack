import { useMemo, useRef } from 'react'
import './hero.css'
import heroImg from '../../assets/hero-section-circle.webp'

const INFO = [
    { label: 'Hours', value: 'Tue to Sun, 6 pm – 11 pm' },
    { label: 'Address', value: '123 Main Street' },
    { label: 'Reservations', value: 'Recommended' },
]

function Hero() {
    const sectionRef = useRef(null)

    const scrollTo = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }

    const handleMove = (e) => {
        const el = sectionRef.current
        if (!el) return
        const { left, top, width, height } = el.getBoundingClientRect()
        const x = ((e.clientX - left) / width - 0.5) * 2
        const y = ((e.clientY - top) / height - 0.5) * 2
        el.style.setProperty('--mx', x.toFixed(3))
        el.style.setProperty('--my', y.toFixed(3))
    }

    const handleLeave = () => {
        const el = sectionRef.current
        if (!el) return
        el.style.setProperty('--mx', 0)
        el.style.setProperty('--my', 0)
    }

    const embers = useMemo(
        () =>
            Array.from({ length: 14 }, (_, i) => ({
                id: i,
                left: `${(i * 37 + 11) % 100}%`,
                size: 2 + ((i * 5) % 4),
                duration: 14 + ((i * 7) % 12),
                delay: -((i * 3) % 14),
                drift: ((i % 2 ? 1 : -1) * (20 + ((i * 11) % 40))),
            })),
        []
    )

    return (
        <section
            ref={sectionRef}
            className="hero-section"
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
        >
            <div className="hero-grain" aria-hidden="true" />

            <div className="hero-embers" aria-hidden="true">
                {embers.map((e) => (
                    <span
                        key={e.id}
                        style={{
                            left: e.left,
                            width: e.size,
                            height: e.size,
                            animationDuration: `${e.duration}s`,
                            animationDelay: `${e.delay}s`,
                            '--drift': `${e.drift}px`,
                        }}
                    />
                ))}
            </div>

            <span className="hero-watermark" aria-hidden="true">Bristo</span>

            <div className="hero-content">
                <p className="hero-eyebrow">Est. 2012</p>

                <h1 className="hero-title">
                    <span className="line"><span>Fire, patience</span></span>
                    <span className="line"><span>and a table</span></span>
                    <span className="line"><span>by the window</span></span>
                </h1>

                <p className="hero-text">
                    Wood-fired cuts, slow-cooked sauces and a dining room built for long evenings.
                </p>

                <div className="hero-actions">
                    <button className="btn1" onClick={() => scrollTo('booking')}>
                        <span>Reserve a table</span>
                    </button>
                    <button className="btn2" onClick={() => scrollTo('menu')}>
                        <span>View the menu</span>
                    </button>
                </div>
            </div>

            <div className="hero-image-parallax">
                <div className="hero-image">
                    <img src={heroImg} alt="Restaurant dining room at night" />
                </div>
                <div className="hero-image-frame" aria-hidden="true" />
            </div>

            <div className="hero-scroll" aria-hidden="true"><i /></div>

            <ul className="hero-info">
                {INFO.map((item) => (
                    <li key={item.label}>
                        <span className="info-label">{item.label}</span>
                        <span className="info-value">{item.value}</span>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default Hero