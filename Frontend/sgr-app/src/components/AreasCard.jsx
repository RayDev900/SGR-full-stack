// Ubicación: src/components/AreasCard.jsx
// Los estilos de .area-card están en areas.css (se cargan desde Areas.jsx)

function AreasCard({ area, index = 0, onDetails }) {
    const handleBook = () => {
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
    }

    return (
        <article className="area-card" style={{ '--i': index }}>
            <div className="area-media">
                <img src={area.image} alt={area.name} loading="lazy" />
            </div>
            <div className="area-shade" aria-hidden="true" />

            <div className="area-body">
                <h3>{area.name}</h3>

                <div className="area-reveal">
                    <div className="area-reveal-inner">
                        <p>{area.description}</p>
                        <div className="area-actions">
                            <button className="area-book" onClick={handleBook}>
                                <span>Book now</span>
                            </button>
                            <button className="area-details" onClick={() => onDetails?.(area)}>
                                More details
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </article>
    )
}

export default AreasCard