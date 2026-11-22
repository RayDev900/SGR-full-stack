import { useEffect, useRef } from 'react'
import { PiWineBold } from 'react-icons/pi'
import { GiCook, GiCupcake } from 'react-icons/gi'
import { MdTableRestaurant } from 'react-icons/md'
import mainFood from '../../assets/main-food.jpg'
import pasta from '../../assets/pasta.png'
import wine from '../../assets/wine.jpg'
import './services.css'

const SERVICES = [
    {
        icon: PiWineBold,
        title: 'Wine pairing',
        text: 'Our sommelier selects a glass for every course, from rare labels to small family vineyards.',
    },
    {
        icon: GiCook,
        title: 'Show cooking',
        text: 'Watch the chefs work the fire a few steps from your table and taste each dish as it leaves the grill.',
    },
    {
        icon: MdTableRestaurant,
        title: "Chef's table",
        text: 'A private table beside the kitchen with a tasting menu designed for you and your guests.',
    },
    {
        icon: GiCupcake,
        title: 'Dessert ceremony',
        text: 'The evening ends at the table with desserts finished in front of you, served with tea or digestif.',
    },
]

function Services() {
    const sectionRef = useRef(null)

    // Activa las animaciones una sola vez, cuando la sección entra en pantalla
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

    return (
        <section className="services-section" id="services" ref={sectionRef}>
            <div className="services-content">
                <div className="services-images">
                    <div className="img-main">
                        <img src={mainFood} alt="Grilled steak with roasted potatoes" />
                    </div>
                    <div className="img-frame" aria-hidden="true" />
                    <div className="small-img small-img-top">
                        <img src={pasta} alt="Pasta with tomato sauce" />
                    </div>
                    <div className="small-img small-img-bottom">
                        <img src={wine} alt="Glass of red wine and a bottle" />
                    </div>
                </div>

                <div className="services-info">
                    <header className="services-header">
                        <h2 className="section-title">
                            <span className="title-mask"><span>Our services</span></span>
                        </h2>
                        <p className="section-intro">
                            Every evening is planned around you, from the first glass to the last dessert.
                        </p>
                    </header>

                    <div className="card-services-grid">
                        {SERVICES.map((service, i) => (
                            <article className="card-services" key={service.title} style={{ '--i': i }}>
                                <div className="card-services-header">
                                    <span className="card-icon"><service.icon size={28} /></span>
                                    <h3>{service.title}</h3>
                                </div>
                                <p>{service.text}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Services