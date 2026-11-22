import { useEffect, useRef, useState } from 'react'
import { MdArrowBack, MdArrowForward } from 'react-icons/md'
import AreasCard from '../../components/AreasCard'
import salon from '../../assets/salon_principal.jpg'
import vip from '../../assets/area vip.jpg'
import terraza from '../../assets/terraza-area.jpg'
import bar from '../../assets/bar-area.jpg'
import privado from '../../assets/salonPV-area.jpg'
import eventos from '../../assets/eventos-area.jpg'
import './areas.css'

const areas = [
    { id: 1, name: 'Main hall', description: 'Warm wood, soft light and tables set for long dinners.', image: salon },
    { id: 2, name: 'VIP area', description: 'Velvet booths and marble floors, away from the main room.', image: vip },
    { id: 3, name: 'Outdoor terrace', description: 'Dine under the open sky with a view of the city at dusk.', image: terraza },
    { id: 4, name: 'Bar and lounge', description: 'Signature cocktails and rare spirits before or after dinner.', image: bar },
    { id: 5, name: 'Private room', description: 'A closed room for family dinners and business meetings.', image: privado },
    { id: 6, name: 'Event hall', description: 'A flexible space for weddings, birthdays and company events.', image: eventos },
]

function Areas() {
    const sectionRef = useRef(null)
    const sliderRef = useRef(null)
    const [progress, setProgress] = useState(0)
    const [canPrev, setCanPrev] = useState(false)
    const [canNext, setCanNext] = useState(true)

    // Revela la sección una sola vez al entrar en pantalla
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
            { threshold: 0.2 }
        )

        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    // Actualiza barra de progreso y estado de las flechas
    const updateState = () => {
        const el = sliderRef.current
        if (!el) return
        const max = el.scrollWidth - el.clientWidth
        setProgress(max > 0 ? el.scrollLeft / max : 1)
        setCanPrev(el.scrollLeft > 4)
        setCanNext(el.scrollLeft < max - 4)
    }

    useEffect(() => {
        const frame = requestAnimationFrame(updateState)
        window.addEventListener('resize', updateState)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('resize', updateState)
        }
    }, [])

    const scroll = (direction) => {
        const el = sliderRef.current
        if (!el) return
        const card = el.querySelector('.area-card')
        const gap = parseFloat(getComputedStyle(el).columnGap) || 24
        const amount = (card ? card.offsetWidth : 350) + gap
        el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' })
    }

    return (
        <section className="section-areas" id="areas" ref={sectionRef}>
            <div className="areas-inner">
                <div className="area-header">
                    <div className="area-heading">
                        <h2>
                            <span className="title-mask"><span>Our areas</span></span>
                        </h2>
                        <p>Choose the room that fits your evening, from an intimate table to a full celebration.</p>
                    </div>

                    <div className="area-controls">
                        <button
                            className="arrow"
                            onClick={() => scroll('left')}
                            disabled={!canPrev}
                            aria-label="Previous areas"
                        >
                            <MdArrowBack size={22} />
                        </button>
                        <button
                            className="arrow"
                            onClick={() => scroll('right')}
                            disabled={!canNext}
                            aria-label="Next areas"
                        >
                            <MdArrowForward size={22} />
                        </button>
                    </div>
                </div>

                <div className="area-cards" ref={sliderRef} onScroll={updateState}>
                    {areas.map((area, i) => (
                        <AreasCard key={area.id} area={area} index={i} />
                    ))}
                </div>

                <div className="area-progress" aria-hidden="true">
                    <span style={{ transform: `scaleX(${Math.max(progress, 0.08)})` }} />
                </div>
            </div>
        </section>
    )
}

export default Areas