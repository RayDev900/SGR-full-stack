import { useEffect, useRef, useState } from 'react'
import { PiStarFill, PiStarLight } from 'react-icons/pi'
import './testimonials.css'

const testimonialsData = [
    {
        id: 1,
        name: 'Alvaro Rodríguez',
        comment:
            'An unparalleled culinary experience. The wine pairing was perfect, and the attention to detail left us speechless.',
        rating: 5,
        avatar: 'https://i.pravatar.cc/150?u=elena',
    },
    {
        id: 2,
        name: 'Marco Valenti',
        comment:
            'The atmosphere is sophisticated yet welcoming. Definitely the best risotto I’ve had outside of Italy.',
        rating: 5,
        avatar: 'https://i.pravatar.cc/150?u=marco',
    },
    {
        id: 3,
        name: 'Sofía Méndez',
        comment:
            'Perfect for special occasions. The quality of the ingredients shines through in every bite. We’ll be back soon!',
        rating: 4,
        avatar: 'https://i.pravatar.cc/150?u=sofia',
    },
]

const getInitials = (name) =>
    name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()

/* Avatar con respaldo: si la imagen falla o no existe, muestra las iniciales */
function Avatar({ name, src }) {
    const [failed, setFailed] = useState(false)

    return (
        <span className="avatar">
            {src && !failed ? (
                <img src={src} alt="" onError={() => setFailed(true)} loading="lazy" />
            ) : (
                <span className="avatar-initials" aria-hidden="true">{getInitials(name)}</span>
            )}
        </span>
    )
}

function Stars({ rating }) {
    return (
        <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, i) =>
                i < rating ? <PiStarFill key={i} /> : <PiStarLight key={i} />
            )}
        </span>
    )
}

const Testimonials = () => {
    const sectionRef = useRef(null)
    const tabRefs = useRef([])
    const [active, setActive] = useState(0)
    const [paused, setPaused] = useState(false)

    const total = testimonialsData.length
    const current = testimonialsData[active]

    /* Animación de entrada, una sola vez */
    useEffect(() => {
        const el = sectionRef.current
        if (!el) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add('is-visible')
                    observer.disconnect()
                }
            },
            { threshold: 0.25 }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    const goTo = (index, focus = false) => {
        const next = (index + total) % total
        setActive(next)
        if (focus) tabRefs.current[next]?.focus()
    }

    /* Navegación con teclado entre pestañas */
    const handleKeyDown = (e) => {
        const keys = {
            ArrowDown: active + 1,
            ArrowRight: active + 1,
            ArrowUp: active - 1,
            ArrowLeft: active - 1,
            Home: 0,
            End: total - 1,
        }
        if (e.key in keys) {
            e.preventDefault()
            goTo(keys[e.key], true)
        }
    }

    return (
        <section className="testimonials-section" id="testimonials" ref={sectionRef}>
            <div
                className={`testimonials-inner${paused ? ' is-paused' : ''}`}
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
            >
                {/* ---------- Título y selector ---------- */}
                <div className="testimonials-side">
                    <h2 className="testimonials-title">
                        <span className="title-mask"><span>What our guests say</span></span>
                    </h2>

                    <div
                        className="testimonials-tabs"
                        role="tablist"
                        aria-label="Guest reviews"
                        aria-orientation="vertical"
                        onKeyDown={handleKeyDown}
                    >
                        {testimonialsData.map((t, i) => {
                            const isActive = i === active
                            return (
                                <button
                                    key={t.id}
                                    ref={(el) => (tabRefs.current[i] = el)}
                                    id={`review-tab-${t.id}`}
                                    role="tab"
                                    type="button"
                                    className={`testimonial-tab${isActive ? ' is-active' : ''}`}
                                    aria-selected={isActive}
                                    aria-controls="review-panel"
                                    tabIndex={isActive ? 0 : -1}
                                    onClick={() => goTo(i)}
                                    style={{ '--i': i }}
                                >
                                    <Avatar name={t.name} src={t.avatar} />
                                    <span className="tab-name">{t.name}</span>

                                    {/* La barra se llena y, al terminar, pasa a la siguiente reseña */}
                                    {isActive && (
                                        <span
                                            className="tab-progress"
                                            aria-hidden="true"
                                            onAnimationEnd={() => goTo(active + 1)}
                                        />
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* ---------- Reseña activa ---------- */}
                <div
                    className="testimonials-quote"
                    id="review-panel"
                    role="tabpanel"
                    aria-labelledby={`review-tab-${current.id}`}
                >
                    <span className="quote-mark" aria-hidden="true">“</span>

                    <div className="quote-content" key={current.id}>
                        <blockquote>{current.comment}</blockquote>
                        <footer>
                            <Stars rating={current.rating} />
                            <cite>{current.name}</cite>
                        </footer>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Testimonials