import './areasCard.css';

function AreasCard({ area }) {
    return (
        <div className="area-card">
            <img src={area.image} alt={area.name} className="area-image" />
            <h3 className="area-name">{area.name}</h3>
            <p className="area-description">{area.description}</p>
            <button className="btn btn-outline">More details</button>
            <button className="btn btn-primary"><a href="#booking">Book now</a></button>
        </div>
    );
}

export default AreasCard;